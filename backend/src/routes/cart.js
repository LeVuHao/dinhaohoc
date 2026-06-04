import { Router } from "express";
import { authMiddleware, roleMiddleware } from "../middlewares/auth.js";
import {
  getCart,
  addToCart,
  removeFromCart,
  clearCart,
} from "../controllers/cartController.js";

const router = Router();

router.use(authMiddleware);

router.get("/", getCart);
router.post("/items", roleMiddleware("student"), addToCart);
router.delete("/items/:courseId", roleMiddleware("student"), removeFromCart);
router.delete("/clear", roleMiddleware("student"), clearCart);

export default router;
