import {
  dangKy,
  dangNhap,
  refreshToken,
  layThongTin,
  capNhatProfile,
  doiMatKhau,
  revokeToken,
  googleLogin,
} from "../services/authService.js";
import {
  registerSchema,
  loginSchema,
  refreshTokenSchema,
  updateProfileSchema,
  changePasswordSchema,
} from "../utils/authValidation.js";
import { authMiddleware } from "../middlewares/auth.js";

async function register(req, res, next) {
  try {
    const parsed = registerSchema.safeParse(req.body);
    if (!parsed.success) {
      const error = new Error(
        parsed.error.issues
          .map((e) => `${e.path.join(".")}: ${e.message}`)
          .join(", "),
      );
      error.statusCode = 400;
      return next(error);
    }

    const result = await dangKy(parsed.data);

    res.status(201).json({
      success: true,
      message: "Đăng ký thành công",
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

async function login(req, res, next) {
  try {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      const error = new Error(
        parsed.error.issues
          .map((e) => `${e.path.join(".")}: ${e.message}`)
          .join(", "),
      );
      error.statusCode = 400;
      return next(error);
    }

    const { email, password } = parsed.data;
    const result = await dangNhap(email, password);

    res.status(200).json({
      success: true,
      message: "Đăng nhập thành công",
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

async function refresh(req, res, next) {
  try {
    const parsed = refreshTokenSchema.safeParse(req.body);
    if (!parsed.success) {
      const error = new Error(
        parsed.error.issues
          .map((e) => `${e.path.join(".")}: ${e.message}`)
          .join(", "),
      );
      error.statusCode = 400;
      return next(error);
    }

    const result = await refreshToken(parsed.data.refreshToken);

    res.status(200).json({
      success: true,
      message: "Token đã được làm mới",
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

async function getMe(req, res, next) {
  try {
    const user = await layThongTin(req.user.userId);

    res.status(200).json({
      success: true,
      message: "Lấy thông tin thành công",
      data: { user },
    });
  } catch (error) {
    next(error);
  }
}

async function updateProfile(req, res, next) {
  try {
    const parsed = updateProfileSchema.safeParse(req.body);
    if (!parsed.success) {
      const error = new Error(
        parsed.error.issues
          .map((e) => `${e.path.join(".")}: ${e.message}`)
          .join(", "),
      );
      error.statusCode = 400;
      return next(error);
    }

    const user = await capNhatProfile(req.user.userId, parsed.data);

    res.status(200).json({
      success: true,
      message: "Cập nhật profile thành công",
      data: { user },
    });
  } catch (error) {
    next(error);
  }
}

async function changePassword(req, res, next) {
  try {
    const parsed = changePasswordSchema.safeParse(req.body);
    if (!parsed.success) {
      const error = new Error(
        parsed.error.issues
          .map((e) => `${e.path.join(".")}: ${e.message}`)
          .join(", "),
      );
      error.statusCode = 400;
      return next(error);
    }

    const { currentPassword, newPassword } = parsed.data;
    await doiMatKhau(req.user.userId, currentPassword, newPassword);

    res.status(200).json({
      success: true,
      message: "Đổi mật khẩu thành công",
    });
  } catch (error) {
    next(error);
  }
}

async function logout(req, res, next) {
  try {
    await revokeToken(req.user.userId);

    res.status(200).json({
      success: true,
      message: "Đăng xuất thành công",
    });
  } catch (error) {
    next(error);
  }
}

// ─── Google OAuth ───────────────────────────────────────────────────────────────

/**
 * Redirect đến Google OAuth consent screen
 * GET /api/auth/google
 */
async function googleRedirect(req, res, next) {
  try {
    const { google } = await import("../config/index.js");

    if (!google.clientId) {
      const error = new Error("Google OAuth chưa được cấu hình");
      error.statusCode = 503;
      return next(error);
    }

    const params = new URLSearchParams({
      client_id: google.clientId,
      redirect_uri: google.callbackUrl,
      response_type: "code",
      scope: "email profile openid",
      access_type: "offline",
      prompt: "consent",
    });

    res.redirect(`https://accounts.google.com/o/oauth2/v2/auth?${params}`);
  } catch (error) {
    next(error);
  }
}

/**
 * Xử lý callback từ Google OAuth
 * GET /api/auth/google/callback
 *
 * Flow:
 * 1. Backend exchange code → get Google tokens
 * 2. Backend get user info from Google
 * 3. Backend findOrCreate user → issue JWT
 * 4. Redirect về frontend với user info trong URL
 * 5. Frontend login page nhận user → set Zustand → redirect
 */
async function googleCallback(req, res, next) {
  try {
    const { google } = await import("../config/index.js");
    const { code } = req.query;

    if (!code) {
      return res.redirect(`${process.env.FRONTEND_URL || 'http://localhost:3000'}/login?oauth_error=no_code`);
    }

    if (!google.clientId) {
      return res.redirect(`${process.env.FRONTEND_URL || 'http://localhost:3000'}/login?oauth_error=not_configured`);
    }

    // Exchange authorization code lấy access token từ Google
    const tokenResponse = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        client_id: google.clientId,
        client_secret: google.clientSecret,
        code,
        grant_type: "authorization_code",
        redirect_uri: google.callbackUrl,
      }),
    });

    if (!tokenResponse.ok) {
      console.error("Google token exchange failed:", await tokenResponse.text());
      return res.redirect(`${process.env.FRONTEND_URL || 'http://localhost:3000'}/login?oauth_error=token_exchange_failed`);
    }

    const tokenData = await tokenResponse.json();

    // Lấy thông tin user từ Google
    const userInfoResponse = await fetch("https://www.googleapis.com/oauth2/v2/userinfo", {
      headers: { Authorization: `Bearer ${tokenData.access_token}` },
    });

    if (!userInfoResponse.ok) {
      return res.redirect(`${process.env.FRONTEND_URL || 'http://localhost:3000'}/login?oauth_error=user_info_failed`);
    }

    const googleUser = await userInfoResponse.json();

    // Validate email từ Google
    if (!googleUser.email) {
      return res.redirect(`${process.env.FRONTEND_URL || 'http://localhost:3000'}/login?oauth_error=no_email`);
    }

    // Đăng nhập / đăng ký user trong database
    const result = await googleLogin(
      googleUser.id,
      googleUser.email,
      googleUser.name || googleUser.email.split('@')[0],
      googleUser.picture || '',
    );

    // Redirect về login page với user info + tokens
    // Frontend sẽ parse và lưu vào Zustand
    const baseUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
    const params = new URLSearchParams({
      oauth: 'success',
      name: result.user.name,
      email: result.user.email,
      role: result.user.role,
      avatar: result.user.avatar || '',
      accessToken: result.accessToken,
      refreshToken: result.refreshToken,
    });

    res.redirect(`${baseUrl}/login?${params.toString()}`);
  } catch (error) {
    console.error("Google OAuth error:", error);
    res.redirect(`${process.env.FRONTEND_URL || 'http://localhost:3000'}/login?oauth_error=server_error`);
  }
}

export {
  register,
  login,
  refresh,
  getMe,
  updateProfile,
  changePassword,
  logout,
  googleRedirect,
  googleCallback,
};
