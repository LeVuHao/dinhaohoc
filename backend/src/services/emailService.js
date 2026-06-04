import nodemailer from "nodemailer";
import emailConfig from "../config/email.js";

// Tạo transporter — reuse nếu đã có credentials
let transporter = null;

async function getTransporter() {
  if (!emailConfig.enabled) return null;

  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: emailConfig.smtp.host,
      port: emailConfig.smtp.port,
      secure: emailConfig.smtp.secure,
      auth: {
        user: emailConfig.smtp.user,
        pass: emailConfig.smtp.pass,
      },
    });
  }
  return transporter;
}

/**
 * Gửi email — không throw error nếu SMTP không được cấu hình
 */
async function sendEmail({ to, subject, html, text }) {
  if (!emailConfig.enabled) {
    console.log(`[Email Mock] To: ${to}, Subject: ${subject}`);
    return { mock: true };
  }

  try {
    const transport = await getTransporter();
    const result = await transport.sendMail({
      from: emailConfig.from,
      to,
      subject,
      html,
      text,
    });
    return result;
  } catch (error) {
    console.error("[Email] Send failed:", error.message);
    // Không throw — email không được coi là critical
    return { error: error.message };
  }
}

// ─── Email Templates ──────────────────────────────────────────────────────────

function wrapTemplate(content) {
  return `<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <style>
    body { font-family: 'Be Vietnam Pro', 'Segoe UI', sans-serif; margin: 0; padding: 0; background: #f5f5f5; }
    .container { max-width: 600px; margin: 0 auto; background: #ffffff; border-radius: 12px; overflow: hidden; box-shadow: 0 2px 8px rgba(0,0,0,0.08); }
    .header { background: linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%); padding: 32px 24px; text-align: center; }
    .header h1 { color: #ffffff; margin: 0; font-size: 24px; font-weight: 800; }
    .header p { color: rgba(255,255,255,0.8); margin: 8px 0 0; font-size: 14px; }
    .body { padding: 32px 24px; }
    .body h2 { color: #1e293b; margin: 0 0 16px; font-size: 20px; }
    .body p { color: #475569; line-height: 1.6; margin: 0 0 16px; }
    .highlight { background: #eff6ff; border-left: 4px solid #2563eb; padding: 16px; border-radius: 0 8px 8px 0; margin: 20px 0; }
    .highlight strong { color: #2563eb; }
    .btn { display: inline-block; background: #2563eb; color: #ffffff; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-weight: 600; margin: 8px 4px; }
    .btn-outline { display: inline-block; background: transparent; color: #2563eb; padding: 12px 24px; border-radius: 8px; border: 2px solid #2563eb; text-decoration: none; font-weight: 600; margin: 8px 4px; }
    .footer { background: #f8fafc; padding: 20px 24px; text-align: center; border-top: 1px solid #e2e8f0; }
    .footer p { color: #94a3b8; font-size: 12px; margin: 0; }
    .cert-box { border: 2px solid #2563eb; border-radius: 12px; padding: 24px; text-align: center; margin: 20px 0; background: #f8fafc; }
    .cert-id { font-family: monospace; color: #2563eb; font-size: 16px; font-weight: 700; }
    .divider { border: none; border-top: 1px solid #e2e8f0; margin: 24px 0; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>DinHaoHoc</h1>
      <p>Nền tảng học tiếng Anh trực tuyến</p>
    </div>
    <div class="body">
      ${content}
    </div>
    <div class="footer">
      <p>© ${new Date().getFullYear()} DinHaoHoc. Tất cả quyền được bảo lưu.</p>
      <p>Email này được gửi tự động. Vui lòng không trả lời.</p>
    </div>
  </div>
</body>
</html>`;
}

// ─── Welcome Email ────────────────────────────────────────────────────────────

function welcomeTemplate({ name, email }) {
  return wrapTemplate(`
    <h2>Xin chào, ${name}! 👋</h2>
    <p>Chào mừng bạn đến với <strong>DinHaoHoc</strong> — nền tảng học tiếng Anh trực tuyến hàng đầu Việt Nam.</p>
    <div class="highlight">
      <p style="margin:0"><strong>Tài khoản của bạn:</strong></p>
      <p style="margin:4px 0 0">📧 Email: ${email}</p>
      <p style="margin:4px 0 0">🎯 Vai trò: Học viên</p>
    </div>
    <p>Bạn có thể bắt đầu hành trình học tiếng Anh ngay hôm nay bằng cách:</p>
    <div style="text-align:center">
      <a href="https://dinhaohoc.com/courses" class="btn">Khám phá khóa học</a>
    </div>
    <hr class="divider" />
    <p style="font-size:13px; color:#94a3b8">Nếu bạn không đăng ký tài khoản này, vui lòng bỏ qua email này hoặc liên hệ với chúng tôi.</p>
  `);
}

// ─── Payment Confirmation ───────────────────────────────────────────────────────

function paymentTemplate({ studentName, courseName, amount, transactionId, date }) {
  const formattedAmount = new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
    minimumFractionDigits: 0,
  }).format(amount);

  return wrapTemplate(`
    <h2>Thanh toán thành công! 🎉</h2>
    <p>Xin chào <strong>${studentName}</strong>,</p>
    <p>Chúng tôi đã nhận được thanh toán của bạn cho khóa học <strong>${courseName}</strong>.</p>
    <div class="highlight">
      <p style="margin:0"><strong>Chi tiết giao dịch:</strong></p>
      <p style="margin:4px 0 0">📚 Khóa học: ${courseName}</p>
      <p style="margin:4px 0 0">💰 Số tiền: <strong style="color:#2563eb">${formattedAmount}</strong></p>
      <p style="margin:4px 0 0">🔖 Mã giao dịch: ${transactionId}</p>
      <p style="margin:4px 0 0">📅 Ngày: ${date}</p>
    </div>
    <p>Bạn có thể bắt đầu học ngay bây giờ!</p>
    <div style="text-align:center">
      <a href="https://dinhaohoc.com/student/my-courses" class="btn">Xem khóa học của tôi</a>
    </div>
  `);
}

// ─── Certificate Ready ─────────────────────────────────────────────────────────

function certificateTemplate({ studentName, courseName, certificateId, date, instructorName }) {
  return wrapTemplate(`
    <h2>Chúc mừng bạn! 🎓</h2>
    <p>Xin chúc mừng <strong>${studentName}</strong> — bạn đã hoàn thành xuất sắc khóa học <strong>${courseName}</strong>!</p>
    <div class="cert-box">
      <p style="color:#64748b; font-size:12px; margin:0 0 8px; text-transform:uppercase; letter-spacing:1px">Chứng chỉ hoàn thành</p>
      <p style="font-size:18px; font-weight:700; color:#1e293b; margin:0 0 8px">${courseName}</p>
      <p style="color:#64748b; font-size:13px; margin:0 0 16px">Giảng viên: ${instructorName || "DinHaoHoc"}</p>
      <p class="cert-id">${certificateId}</p>
      <p style="color:#64748b; font-size:12px; margin:8px 0 0">Ngày cấp: ${date}</p>
    </div>
    <p>Bạn có thể xem và tải chứng chỉ của mình bất kỳ lúc nào.</p>
    <div style="text-align:center">
      <a href="https://dinhaohoc.com/student/certificates" class="btn">Xem chứng chỉ</a>
    </div>
  `);
}

// ─── Course Approved ───────────────────────────────────────────────────────────

function courseApprovedTemplate({ teacherName, courseName }) {
  return wrapTemplate(`
    <h2>Khóa học đã được duyệt! ✅</h2>
    <p>Xin chào <strong>${teacherName}</strong>,</p>
    <p>Chúng tôi vui mừng thông báo rằng khóa học <strong>${courseName}</strong> của bạn đã được duyệt và xuất bản thành công trên DinHaoHoc.</p>
    <div style="text-align:center">
      <a href="https://dinhaohoc.com/teacher/dashboard" class="btn">Xem Dashboard</a>
      <a href="https://dinhaohoc.com/courses" class="btn-outline">Xem khóa học</a>
    </div>
  `);
}

// ─── Public API ────────────────────────────────────────────────────────────────

export async function sendWelcomeEmail(user) {
  return sendEmail({
    to: user.email,
    subject: "Chào mừng đến với DinHaoHoc! 🎓",
    html: welcomeTemplate({ name: user.name, email: user.email }),
  });
}

export async function sendPaymentConfirmationEmail({ student, course, payment }) {
  return sendEmail({
    to: student.email,
    subject: `Thanh toán thành công cho khóa học ${course.title} 💳`,
    html: paymentTemplate({
      studentName: student.name,
      courseName: course.title,
      amount: payment.amount,
      transactionId: payment.transactionId || payment._id,
      date: new Date(payment.createdAt || Date.now()).toLocaleDateString("vi-VN"),
    }),
  });
}

export async function sendCertificateEmail({ student, course, certificate, instructor }) {
  return sendEmail({
    to: student.email,
    subject: `Chúc mừng bạn đã hoàn thành khóa học ${course.title}! 🎓`,
    html: certificateTemplate({
      studentName: student.name,
      courseName: course.title,
      certificateId: certificate.certificateId,
      date: new Date(certificate.issuedAt).toLocaleDateString("vi-VN"),
      instructorName: instructor?.name,
    }),
  });
}

export async function sendCourseApprovedEmail({ teacher, course }) {
  return sendEmail({
    to: teacher.email,
    subject: `Khóa học "${course.title}" đã được duyệt! ✅`,
    html: courseApprovedTemplate({ teacherName: teacher.name, courseName: course.title }),
  });
}
