import User from "../models/User.js";
import {
  taoAccessToken,
  taoRefreshToken,
  verifyRefreshToken,
} from "../utils/jwt.js";
import { sendWelcomeEmail } from "./emailService.js";

// Đăng ký tài khoản mới
async function dangKy(data) {
  // Kiểm tra email đã tồn tại chưa
  const tonTai = await User.findOne({ email: data.email });
  if (tonTai) {
    const error = new Error("Email đã được sử dụng");
    error.statusCode = 409;
    throw error;
  }

  // Tạo user mới
  const user = await User.create({
    name: data.name,
    email: data.email,
    password: data.password,
    role: data.role || "student",
  });

  // Gửi email chào mừng (không blocking)
  sendWelcomeEmail(user).catch(err => console.error("[Email] Welcome email failed:", err.message));

  // Tạo tokens
  const accessToken = taoAccessToken(user);
  const refreshToken = taoRefreshToken(user);

  return {
    user: user.toJSON(),
    accessToken,
    refreshToken,
  };
}

// Đăng nhập
async function dangNhap(email, password) {
  // Tìm user và lấy luôn password (mặc dù select: false)
  const user = await User.findOne({ email }).select("+password");
  if (!user) {
    const error = new Error("Email hoặc mật khẩu không đúng");
    error.statusCode = 401;
    throw error;
  }

  // Kiểm tra tài khoản có active không
  if (!user.isActive) {
    const error = new Error("Tài khoản đã bị vô hiệu hóa");
    error.statusCode = 403;
    throw error;
  }

  // So sánh password
  const hopLe = await user.comparePassword(password);
  if (!hopLe) {
    const error = new Error("Email hoặc mật khẩu không đúng");
    error.statusCode = 401;
    throw error;
  }

  // Tạo tokens
  const accessToken = taoAccessToken(user);
  const refreshToken = taoRefreshToken(user);

  return {
    user: user.toJSON(),
    accessToken,
    refreshToken,
  };
}

// Refresh token
async function refreshToken(token) {
  const decoded = verifyRefreshToken(token);
  if (!decoded) {
    const error = new Error("Refresh token không hợp lệ hoặc đã hết hạn");
    error.statusCode = 401;
    throw error;
  }

  // Tìm user và kiểm tra version
  const user = await User.findById(decoded.userId).select(
    "+refreshTokenVersion",
  );
  if (!user) {
    const error = new Error("Không tìm thấy người dùng");
    error.statusCode = 404;
    throw error;
  }

  // Kiểm tra version để revoke old tokens
  if (user.refreshTokenVersion !== decoded.version) {
    const error = new Error("Token đã bị revoke. Vui lòng đăng nhập lại.");
    error.statusCode = 401;
    throw error;
  }

  if (!user.isActive) {
    const error = new Error("Tài khoản đã bị vô hiệu hóa");
    error.statusCode = 403;
    throw error;
  }

  // Tạo tokens mới
  const accessToken = taoAccessToken(user);
  const refreshToken = taoRefreshToken(user);

  return {
    user: user.toJSON(),
    accessToken,
    refreshToken,
  };
}

// Lấy thông tin user hiện tại
async function layThongTin(userId) {
  const user = await User.findById(userId);
  if (!user) {
    const error = new Error("Không tìm thấy người dùng");
    error.statusCode = 404;
    throw error;
  }
  return user.toJSON();
}

// Cập nhật profile
async function capNhatProfile(userId, data) {
  const user = await User.findById(userId);
  if (!user) {
    const error = new Error("Không tìm thấy người dùng");
    error.statusCode = 404;
    throw error;
  }

  if (data.name !== undefined) user.name = data.name;
  if (data.bio !== undefined) user.bio = data.bio;
  if (data.avatar !== undefined) user.avatar = data.avatar;

  await user.save();
  return user.toJSON();
}

// Đổi mật khẩu
async function doiMatKhau(userId, currentPassword, newPassword) {
  const user = await User.findById(userId).select("+password");
  if (!user) {
    const error = new Error("Không tìm thấy người dùng");
    error.statusCode = 404;
    throw error;
  }

  const hopLe = await user.comparePassword(currentPassword);
  if (!hopLe) {
    const error = new Error("Mật khẩu hiện tại không đúng");
    error.statusCode = 400;
    throw error;
  }

  user.password = newPassword;
  // Tăng version để revoke all old refresh tokens
  user.refreshTokenVersion += 1;
  await user.save();

  return { message: "Đổi mật khẩu thành công" };
}

// Revoke refresh token (logout)
async function revokeToken(userId) {
  await User.findByIdAndUpdate(userId, { $inc: { refreshTokenVersion: 1 } });
  return { message: "Đăng xuất thành công" };
}

// Đăng nhập / đăng ký bằng Google OAuth
async function googleLogin(googleId, email, name, avatar) {
  // Tìm user theo googleId hoặc email
  let user = await User.findOne({ googleId });

  if (!user) {
    // Thử tìm theo email (nếu user đã có tài khoản thường)
    user = await User.findOne({ email });

    if (user) {
      // Liên kết googleId với tài khoản hiện có
      user.googleId = googleId;
      if (avatar && !user.avatar) user.avatar = avatar;
      if (name && user.name === email.split('@')[0]) user.name = name;
      await user.save();
    } else {
      // Tạo tài khoản mới
      user = await User.create({
        name: name || email.split('@')[0],
        email,
        googleId,
        avatar: avatar || '',
        role: "student",
        // Không set password → user không thể đăng nhập thường
      });
      // Gửi email chào mừng (không blocking)
      sendWelcomeEmail(user).catch(err => console.error("[Email] Welcome email failed:", err.message));
    }
  }

  // Kiểm tra tài khoản có active không
  if (!user.isActive) {
    const error = new Error("Tài khoản đã bị vô hiệu hóa");
    error.statusCode = 403;
    throw error;
  }

  // Tạo tokens
  const accessToken = taoAccessToken(user);
  const refreshToken = taoRefreshToken(user);

  return {
    user: user.toJSON(),
    accessToken,
    refreshToken,
  };
}

export {
  dangKy,
  dangNhap,
  refreshToken,
  layThongTin,
  capNhatProfile,
  doiMatKhau,
  revokeToken,
  googleLogin,
};
