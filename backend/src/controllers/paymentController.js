import {
  taoThanhToan,
  taoVNPayUrl,
  xuLyVNPayReturn,
  mockThanhToanThanhCong,
  layLichSuThanhToan,
} from "../services/paymentService.js";

async function createPayment(req, res, next) {
  try {
    const { method = "mock" } = req.body;
    const result = await taoThanhToan(req.user.userId, method);
    res.status(201).json({
      success: true,
      message: "Tạo thanh toán thành công",
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

async function createVNPayPayment(req, res, next) {
  try {
    const result = await taoVNPayUrl(req.user.userId);
    res.status(201).json({
      success: true,
      message: "Tạo URL thanh toán VNPay thành công",
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

async function vnpayReturn(req, res, next) {
  try {
    const result = await xuLyVNPayReturn(req.query);
    if (result.success) {
      return res.redirect(
        `${process.env.FRONTEND_URL || "http://localhost:3000"}/checkout/result?success=true&paymentId=${result.payment._id}`,
      );
    }
    return res.redirect(
      `${process.env.FRONTEND_URL || "http://localhost:3000"}/checkout/result?success=false&message=${encodeURIComponent(result.message)}`,
    );
  } catch (error) {
    next(error);
  }
}

async function mockSuccess(req, res, next) {
  try {
    const { paymentId } = req.body;
    const result = await mockThanhToanThanhCong(req.user.userId, paymentId);
    res.json({
      success: true,
      message: "Thanh toán mock thành công",
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

async function getPaymentHistory(req, res, next) {
  try {
    const result = await layLichSuThanhToan(req.user.userId, req.validatedQuery);
    res.json({
      success: true,
      message: "Lấy lịch sử thanh toán thành công",
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

export {
  createPayment,
  createVNPayPayment,
  vnpayReturn,
  mockSuccess,
  getPaymentHistory,
};
