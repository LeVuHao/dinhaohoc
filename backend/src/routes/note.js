import { Router } from "express";
import { authMiddleware, roleMiddleware } from "../middlewares/auth.js";
import {
  getNotes,
  createNote,
  updateNote,
  deleteNote,
} from "../controllers/noteController.js";

const router = Router();

router.use(authMiddleware);

router.get("/lessons/:lessonId/notes", roleMiddleware("student"), getNotes);
router.post("/lessons/:lessonId/notes", roleMiddleware("student"), createNote);
router.patch("/notes/:noteId", roleMiddleware("student"), updateNote);
router.delete("/notes/:noteId", roleMiddleware("student"), deleteNote);

export default router;
