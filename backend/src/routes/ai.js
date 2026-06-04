import { Router } from "express";
import { authMiddleware, roleMiddleware } from "../middlewares/auth.js";
import { generateExercises, saveAIExercise } from "../controllers/aiController.js";

const router = Router();

router.use(authMiddleware);
router.use(roleMiddleware("teacher", "student"));

router.post("/exercises/generate", generateExercises);
router.post("/exercises/save", roleMiddleware("teacher"), saveAIExercise);

export default router;
