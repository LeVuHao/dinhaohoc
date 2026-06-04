import { Router } from "express";
import { authMiddleware } from "../middlewares/auth.js";
import {
  register,
  login,
  refresh,
  getMe,
  updateProfile,
  changePassword,
  logout,
  googleRedirect,
  googleCallback,
} from "../controllers/authController.js";

const router = Router();

// POST /api/auth/register - Đăng ký tài khoản mới
router.post("/register", register);

// POST /api/auth/login - Đăng nhập
router.post("/login", login);

// POST /api/auth/refresh - Làm mới access token
router.post("/refresh", refresh);

// GET /api/auth/google - Redirect đến Google OAuth
router.get("/google", googleRedirect);

// GET /api/auth/google/callback - Google OAuth callback
router.get("/google/callback", googleCallback);

// GET /api/auth/me - Lấy thông tin user hiện tại (cần đăng nhập)
router.get("/me", authMiddleware, getMe);

// PATCH /api/auth/profile - Cập nhật profile (cần đăng nhập)
router.patch("/profile", authMiddleware, updateProfile);

// POST /api/auth/change-password - Đổi mật khẩu (cần đăng nhập)
router.post("/change-password", authMiddleware, changePassword);

// POST /api/auth/logout - Đăng xuất (cần đăng nhập)
router.post("/logout", authMiddleware, logout);

export default router;
