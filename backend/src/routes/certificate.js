import { Router } from "express";
import { authMiddleware, roleMiddleware } from "../middlewares/auth.js";
import {
  getCertificate,
  getMyCertificates,
  checkEligibility,
} from "../controllers/certificateController.js";

const router = Router();

router.use(authMiddleware);

router.get("/my-certificates", roleMiddleware("student"), getMyCertificates);
router.get("/:courseId/check", roleMiddleware("student"), checkEligibility);
router.get("/:courseId", roleMiddleware("student"), getCertificate);

export default router;
