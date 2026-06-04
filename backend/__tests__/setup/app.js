import express from "express";
import cors from "cors";
import helmet from "helmet";
import config from "../../src/config/index.js";
import errorHandler from "../../src/middlewares/errorHandler.js";
import notFound from "../../src/middlewares/notFound.js";
import healthRouter from "../../src/routes/health.js";
import authRouter from "../../src/routes/auth.js";
import teacherRouter from "../../src/routes/teacher.js";
import publicRouter from "../../src/routes/public.js";
import cartRouter from "../../src/routes/cart.js";
import enrollmentRouter from "../../src/routes/enrollment.js";
import noteRouter from "../../src/routes/note.js";
import exerciseRouter from "../../src/routes/exercise.js";
import paymentRouter from "../../src/routes/payment.js";
import adminRouter from "../../src/routes/admin.js";
import certificateRouter from "../../src/routes/certificate.js";
import recommendRouter from "../../src/routes/recommend.js";
import aiRouter from "../../src/routes/ai.js";

function createApp() {
  const app = express();

  app.use(helmet());
  app.use(
    cors({
      origin: config.cors.origin,
      credentials: true,
    }),
  );
  app.use(express.json({ limit: "10mb" }));
  app.use(express.urlencoded({ extended: true }));

  app.use("/api", healthRouter);
  app.use("/api/auth", authRouter);
  app.use("/api/teacher", teacherRouter);
  app.use("/api", publicRouter);
  app.use("/api/cart", cartRouter);
  app.use("/api/enrollments", enrollmentRouter);
  app.use("/api", noteRouter);
  app.use("/api/exercises", exerciseRouter);
  app.use("/api/payments", paymentRouter);
  app.use("/api/admin", adminRouter);
  app.use("/api/certificates", certificateRouter);
  app.use("/api", recommendRouter);
  app.use("/api/ai", aiRouter);

  app.use(notFound);
  app.use(errorHandler);

  return app;
}

export default createApp;
