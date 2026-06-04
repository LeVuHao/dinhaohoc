import { Router } from "express";
import { authMiddleware, roleMiddleware } from "../middlewares/auth.js";
import {
  getExercisesByLesson,
  getExercise,
  submitExercise,
} from "../controllers/exerciseController.js";

const router = Router();

router.use(authMiddleware);

router.get(
  "/lessons/:lessonId/exercises",
  roleMiddleware("student"),
  getExercisesByLesson,
);
router.get("/:exerciseId", roleMiddleware("student"), getExercise);
router.post("/:exerciseId/submit", roleMiddleware("student"), submitExercise);

export default router;
