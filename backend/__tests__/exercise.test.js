import request from "supertest";
import { describe, test, expect, beforeAll, afterAll, afterEach } from "@jest/globals";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import createApp from "./setup/app.js";

let mongoServer;
let app;
let teacherToken;
let studentToken;
let courseId;
let chapterId;
let lessonId;
let exerciseId;

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  const uri = mongoServer.getUri();
  await mongoose.connect(uri);
  app = createApp();
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

afterEach(async () => {
  const collections = mongoose.connection.collections;
  for (const key in collections) {
    await collections[key].deleteMany({});
  }
});

async function setupExercise() {
  const teacherRes = await request(app)
    .post("/api/auth/register")
    .send({ name: "Teacher", email: `t${Date.now()}@test.com`, password: "test123", role: "teacher" });
  teacherToken = teacherRes.body.data.accessToken;

  const studentRes = await request(app)
    .post("/api/auth/register")
    .send({ name: "Student", email: `s${Date.now()}@test.com`, password: "test123", role: "student" });
  studentToken = studentRes.body.data.accessToken;

  const courseRes = await request(app)
    .post("/api/courses")
    .set("Authorization", `Bearer ${teacherToken}`)
    .send({
      title: "Grammar Course",
      description: "Learn grammar",
      price: 0,
      level: "beginner",
      category: "Grammar",
    });
  courseId = courseRes.body.data._id;

  const chapterRes = await request(app)
    .post(`/api/courses/${courseId}/chapters`)
    .set("Authorization", `Bearer ${teacherToken}`)
    .send({ title: "Chapter 1" });
  chapterId = chapterRes.body.data._id;

  const lessonRes = await request(app)
    .post(`/api/chapters/${chapterId}/lessons`)
    .set("Authorization", `Bearer ${teacherToken}`)
    .send({ title: "Lesson 1", type: "video" });
  lessonId = lessonRes.body.data._id;

  const exerciseRes = await request(app)
    .post(`/api/lessons/${lessonId}/exercises`)
    .set("Authorization", `Bearer ${teacherToken}`)
    .send({
      title: "Grammar Quiz",
      type: "single-choice",
      skill: "grammar",
      level: "beginner",
      questions: [
        {
          questionText: "What is the correct form?",
          options: ["She go", "She goes", "She going", "She went"],
          correctAnswers: ["She goes"],
          explanation: "Third person singular requires 's'.",
          points: 1,
        },
        {
          questionText: "Choose the correct sentence:",
          options: ["I am happy.", "I is happy.", "I are happy.", "I be happy."],
          correctAnswers: ["I am happy."],
          explanation: "'I' takes 'am'.",
          points: 1,
        },
        {
          questionText: "Which is correct?",
          options: ["He have a car.", "He has a car.", "He having a car.", "He to have a car."],
          correctAnswers: ["He has a car."],
          explanation: "Has is used with third person singular.",
          points: 1,
        },
      ],
    });
  exerciseId = exerciseRes.body.data._id;
}

describe("Exercise Auto-Grading Tests", () => {
  beforeAll(async () => {
    await setupExercise();
  });

  describe("GET /api/lessons/:lessonId/exercises", () => {
    test("200 - Can get exercises for a lesson", async () => {
      const res = await request(app)
        .get(`/api/lessons/${lessonId}/exercises`);

      expect(res.status).toBe(200);
      expect(res.body.data.exercises.length).toBeGreaterThan(0);
    });
  });

  describe("POST /api/exercises/:exerciseId/submit", () => {
    test("200 - Submit all correct answers - full score", async () => {
      const answers = [
        ["She goes"],
        ["I am happy."],
        ["He has a car."],
      ];

      const res = await request(app)
        .post(`/api/exercises/${exerciseId}/submit`)
        .set("Authorization", `Bearer ${studentToken}`)
        .send({ answers });

      expect(res.status).toBe(200);
      expect(res.body.data.result.passed).toBe(true);
      expect(res.body.data.result.score).toBe(100);
      expect(res.body.data.result.earnedPoints).toBe(3);
    });

    test("200 - Submit all wrong answers - zero score", async () => {
      const answers = [
        ["She go"],
        ["I is happy."],
        ["He have a car."],
      ];

      const res = await request(app)
        .post(`/api/exercises/${exerciseId}/submit`)
        .set("Authorization", `Bearer ${studentToken}`)
        .send({ answers });

      expect(res.status).toBe(200);
      expect(res.body.data.result.score).toBe(0);
      expect(res.body.data.result.passed).toBe(false);
    });

    test("200 - Submit partial correct - partial score", async () => {
      const answers = [
        ["She goes"],
        ["I is happy."],
        ["He have a car."],
      ];

      const res = await request(app)
        .post(`/api/exercises/${exerciseId}/submit`)
        .set("Authorization", `Bearer ${studentToken}`)
        .send({ answers });

      expect(res.status).toBe(200);
      expect(res.body.data.result.score).toBeGreaterThan(0);
      expect(res.body.data.result.score).toBeLessThan(100);
    });

    test("401 - Cannot submit without authentication", async () => {
      const res = await request(app)
        .post(`/api/exercises/${exerciseId}/submit`)
        .send({ answers: [["She goes"], ["I am happy."], ["He has a car."]] });

      expect(res.status).toBe(401);
    });

    test("200 - Each question shows correct/incorrect status", async () => {
      const answers = [
        ["She goes"],
        ["I am happy."],
        ["He have a car."],
      ];

      const res = await request(app)
        .post(`/api/exercises/${exerciseId}/submit`)
        .set("Authorization", `Bearer ${studentToken}`)
        .send({ answers });

      expect(res.status).toBe(200);
      expect(res.body.data.result.questions.length).toBe(3);
      expect(res.body.data.result.questions[0].isCorrect).toBe(true);
      expect(res.body.data.result.questions[1].isCorrect).toBe(true);
      expect(res.body.data.result.questions[2].isCorrect).toBe(false);
    });

    test("200 - Explanations are included in results", async () => {
      const answers = [["She goes"], ["I am happy."], ["He has a car."]];

      const res = await request(app)
        .post(`/api/exercises/${exerciseId}/submit`)
        .set("Authorization", `Bearer ${studentToken}`)
        .send({ answers });

      expect(res.status).toBe(200);
      expect(res.body.data.result.questions[0].explanation).toBeDefined();
    });
  });
});
