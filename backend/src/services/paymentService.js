import Payment from "../models/Payment.js";
import Cart from "../models/Cart.js";
import Enrollment from "../models/Enrollment.js";
import Course from "../models/Course.js";
import User from "../models/User.js";
import { createVNPayUrl, verifyVNPayReturn } from "./vnpayService.js";
import { layGioHang, xoaTatCa } from "./cartService.js";
import { sendPaymentConfirmationEmail } from "./emailService.js";
import config from "../config/index.js";

// Tạo thanh toán từ giỏ hàng
async function taoThanhToan(userId, method = "mock") {
  // Lấy giỏ hàng của người dùng
  const cart = await layGioHang(userId);

  if (!cart.items || cart.items.length === 0) {
    const err = new Error("Giỏ hàng trống");
    err.statusCode = 400;
    throw err;
  }

  // Lấy danh sách khóa học từ giỏ hàng
  const courseIds = cart.items.map((item) => item.course._id);

  // Kiểm tra khóa học đã được đăng ký chưa
  const paidCourses = await Enrollment.find({
    student: userId,
    course: { $in: courseIds },
    isActive: true,
  }).select("course");

  const alreadyEnrolled = new Set(paidCourses.map((e) => e.course.toString()));
  const unpaidItems = cart.items.filter(
    (item) => !alreadyEnrolled.has(item.course._id.toString()),
  );

  // Kiểm tra nếu tất cả khóa học đã được đăng ký
  if (unpaidItems.length === 0) {
    const err = new Error("Tất cả khóa học trong giỏ đã được đăng ký");
    err.statusCode = 409;
    throw err;
  }

  // Tính tổng tiền từ các khóa học chưa thanh toán
  const unpaidCourseIds = unpaidItems.map((item) => item.course._id);
  const totalAmount = unpaidItems.reduce((sum, item) => {
    const price =
      item.course.discountPrice && item.course.discountPrice > 0
        ? item.course.discountPrice
        : item.course.price;
    return sum + price;
  }, 0);

  if (totalAmount === 0) {
    const err = new Error("Tổng số tiền phải lớn hơn 0");
    err.statusCode = 400;
    throw err;
  }

  // Tạo mã đơn hàng
  const orderId = `DH${Date.now()}${Math.random().toString(36).substr(2, 6).toUpperCase()}`;

  // Tạo bản ghi thanh toán với trạng thái pending
  const payment = await Payment.create({
    user: userId,
    amount: totalAmount,
    currency: "VND",
    status: "pending",
    method,
    courses: unpaidCourseIds,
    transactionId: "",
  });

  return {
    payment,
    orderId,
    totalAmount,
    items: unpaidItems,
  };
}

// Tạo URL thanh toán VNPay
async function taoVNPayUrl(userId) {
  const { payment, orderId, totalAmount } = await taoThanhToan(userId, "vnpay");

  // Tạo URL callback cho VNPay
  const returnUrl = `${config.cors.origin}/checkout/result?paymentId=${payment._id}`;

  // Tạo URL thanh toán VNPay với các tham số cần thiết
  const vnpayUrl = createVNPayUrl(
    totalAmount,
    orderId,
    `Thanh toan don hang ${orderId}`,
    returnUrl,
  );

  // Cập nhật payment với transaction ID
  payment.transactionId = orderId;
  payment.paymentData = { vnpayOrderId: orderId };
  await payment.save();

  return { paymentId: payment._id, vnpayUrl, totalAmount };
}

// Xử lý kết quả trả về từ VNPay
async function xuLyVNPayReturn(query) {
  // Xác minh chữ ký từ VNPay
  const result = verifyVNPayReturn(query);

  if (!result.valid) {
    throw new Error(result.message);
  }

  // Tìm payment dựa trên order ID từ VNPay
  const paymentId = query.vnp_OrderId;
  const payment = await Payment.findOne({ transactionId: paymentId });

  if (!payment) {
    throw new Error("Không tìm thấy payment");
  }

  // Kiểm tra nếu payment đã được xử lý trước đó
  if (payment.status === "success") {
    return { success: true, payment, message: "Thanh toán đã được xử lý trước đó" };
  }

  // Xử lý khi VNPay trả về mã thành công (00)
  if (result.code === "00") {
    return await xuLyThanhToanThanhCong(payment._id.toString(), result.transactionId, {
      vnpay: query,
    });
  }

  // Cập nhật trạng thái thất bại
  payment.status = "failed";
  payment.paymentData = { ...payment.paymentData, vnpayReturn: query };
  await payment.save();

  return { success: false, payment, message: "Thanh toán thất bại" };
}

// Xử lý thanh toán mock (cho môi trường development)
async function mockThanhToanThanhCong(userId, paymentId) {
  const payment = await Payment.findOne({
    _id: paymentId,
    user: userId,
    status: "pending",
  });

  if (!payment) {
    const err = new Error("Không tìm thấy payment hợp lệ");
    err.statusCode = 404;
    throw err;
  }

  return await xuLyThanhToanThanhCong(
    paymentId,
    `MOCK-${Date.now()}`,
    { mock: true },
  );
}

// Xử lý thanh toán thành công - tạo enrollment cho các khóa học
async function xuLyThanhToanThanhCong(paymentId, transactionId, extraData = {}) {
  const payment = await Payment.findById(paymentId);

  if (!payment) {
    throw new Error("Không tìm thấy payment");
  }

  // Kiểm tra nếu payment đã được xử lý
  if (payment.status === "success") {
    return { success: true, payment, enrollments: [] };
  }

  // Cập nhật trạng thái payment thành công
  payment.status = "success";
  payment.transactionId = transactionId;
  payment.paidAt = new Date();
  payment.paymentData = { ...payment.paymentData, ...extraData };
  await payment.save();

  // Tạo enrollment cho từng khóa học trong payment
  const enrollments = [];
  for (const courseId of payment.courses) {
    const existing = await Enrollment.findOne({
      student: payment.user,
      course: courseId,
    });

    if (existing) {
      // Nếu enrollment tồn tại nhưng bị vô hiệu hóa, kích hoạt lại
      if (!existing.isActive) {
        existing.isActive = true;
        existing.progress = 0;
        existing.completedLessons = [];
        existing.source = "purchase";
        existing.enrolledAt = new Date();
        existing.completedAt = null;
        await existing.save();
      }
    } else {
      // Tạo enrollment mới cho khóa học
      const enrollment = await Enrollment.create({
        student: payment.user,
        course: courseId,
        source: "purchase",
        progress: 0,
        completedLessons: [],
      });
      enrollments.push(enrollment);
    }

    // Tăng số lượng học viên của khóa học
    await Course.findByIdAndUpdate(courseId, { $inc: { totalStudents: 1 } });
  }

  // Xóa các khóa học đã thanh toán khỏi giỏ hàng
  await Cart.findOneAndUpdate(
    { user: payment.user },
    { $pull: { items: { course: { $in: payment.courses } } } },
  );

  // Gửi email xác nhận thanh toán (không blocking)
  const user = await User.findById(payment.user);
  if (user) {
    const courseDocs = await Course.find({ _id: { $in: payment.courses } }).select("title");
    courseDocs.forEach(course => {
      sendPaymentConfirmationEmail({
        student: user,
        course,
        payment: { ...payment.toObject(), transactionId, amount: payment.amount },
      }).catch(err => console.error("[Email] Payment confirmation failed:", err.message));
    });
  }

  return { success: true, payment, enrollments };
}

// Lấy lịch sử thanh toán của người dùng
async function layLichSuThanhToan(userId, options = {}) {
  const { page = 1, limit = 10 } = options;

  // Đếm tổng số payment của user
  const total = await Payment.countDocuments({ user: userId });
  
  // Lấy danh sách payment với phân trang
  const payments = await Payment.find({ user: userId })
    .populate({
      path: "courses",
      select: "title slug thumbnail",
    })
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(limit)
    .lean();

  return {
    payments,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
}

export {
  taoThanhToan,
  taoVNPayUrl,
  xuLyVNPayReturn,
  mockThanhToanThanhCong,
  xuLyThanhToanThanhCong,
  layLichSuThanhToan,
};
