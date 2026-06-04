import { Router } from "express";
import { authMiddleware, roleMiddleware } from "../middlewares/auth.js";
import { validateRequest } from "../middlewares/validateRequest.js";
import {
  getCategories,
  getCategoryBySlug,
  createCategory,
  updateCategory,
  deleteCategory,
  getAllCategoriesAdmin,
  createCategorySchema,
  updateCategorySchema,
} from "../controllers/categoryController.js";

const router = Router();

// ============ PUBLIC ROUTES ============

// Lấy danh sách categories (public)
router.get("/", getCategories);

// Lấy category theo slug (public)
router.get("/:slug", getCategoryBySlug);

// ============ ADMIN ROUTES ============

// Lấy tất cả categories kể cả inactive (Admin)
router.get(
  "/admin/all",
  authMiddleware,
  roleMiddleware("admin"),
  getAllCategoriesAdmin
);

// Tạo category (Admin)
router.post(
  "/admin",
  authMiddleware,
  roleMiddleware("admin"),
  validateRequest(createCategorySchema),
  createCategory
);

// Cập nhật category (Admin)
router.patch(
  "/admin/:id",
  authMiddleware,
  roleMiddleware("admin"),
  validateRequest(updateCategorySchema),
  updateCategory
);

// Xóa category (Admin)
router.delete(
  "/admin/:id",
  authMiddleware,
  roleMiddleware("admin"),
  deleteCategory
);

export default router;
