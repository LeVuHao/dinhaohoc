import { z } from "zod";

// Validate dữ liệu đăng ký
const registerSchema = z.object({
  name: z
    .string()
    .min(2, "Tên phải có ít nhất 2 ký tự")
    .max(100, "Tên không được vượt quá 100 ký tự")
    .trim(),
  email: z.string().email("Email không hợp lệ").toLowerCase().trim(),
  password: z
    .string()
    .min(6, "Mật khẩu phải có ít nhất 6 ký tự")
    .max(100, "Mật khẩu không được vượt quá 100 ký tự"),
  role: z.enum(["student", "teacher"]).optional().default("student"),
});

// Validate dữ liệu đăng nhập
const loginSchema = z.object({
  email: z.string().email("Email không hợp lệ").toLowerCase().trim(),
  password: z.string().min(1, "Mật khẩu là bắt buộc"),
});

// Validate refresh token
const refreshTokenSchema = z.object({
  refreshToken: z.string().min(1, "Refresh token là bắt buộc"),
});

// Validate cập nhật profile
const updateProfileSchema = z.object({
  name: z
    .string()
    .min(2, "Tên phải có ít nhất 2 ký tự")
    .max(100, "Tên không được vượt quá 100 ký tự")
    .optional(),
  bio: z.string().max(500, "Bio không được vượt quá 500 ký tự").optional(),
  avatar: z
    .string()
    .url("Avatar phải là URL hợp lệ")
    .optional()
    .or(z.literal("")),
});

// Validate đổi mật khẩu
const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, "Mật khẩu hiện tại là bắt buộc"),
  newPassword: z
    .string()
    .min(6, "Mật khẩu mới phải có ít nhất 6 ký tự")
    .max(100, "Mật khẩu mới không được vượt quá 100 ký tự"),
});

export {
  registerSchema,
  loginSchema,
  refreshTokenSchema,
  updateProfileSchema,
  changePasswordSchema,
};
