import request from "supertest";
import { describe, test, expect, beforeAll, afterAll, afterEach } from "@jest/globals";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import createApp from "./setup/app.js";

let mongoServer;
let app;
let teacherToken;
let studentToken;
let teacherId;
let studentId;
let freeCourseId;
let paidCourseId;
let lessonId1;
let lessonId2;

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

async function setupData() {
  const teacherRes = await request(app)
    .post("/api/auth/register")
    .send({ name: "Teacher", email: `t${Date.now()}@test.com`, password: "test123", role: "teacher" });
  teacherToken = teacherRes.body.data.accessToken;
  teacherId = teacherRes.body.data.user._id;

  const studentRes = await request(app)
    .post("/api/auth/register")
    .send({ name: "Student", email: `s${Date.now()}@test.com`, password: "test123", role: "student" });
  studentToken = studentRes.body.data.accessToken;
  studentId = studentRes.body.data.user._id;

  const freeCourse = await request(app)
    .post("/api/courses")
    .set("Authorization", `Bearer ${teacherToken}`)
    .send({
      title: "Free Course",
      description: "Free course description",
      price: 0,
      level: "beginner",
      category: "Grammar",
      isFree: true,
    });
  freeCourseId = freeCourse.body.data._id;

  const paidCourse = await request(app)
    .post("/api/courses")
    .set("Authorization", `Bearer ${teacherToken}`)
    .send({
      title: "Paid Course",
      description: "Paid course description",
      price: 100000,
      level: "intermediate",
      category: "Vocabulary",
      isFree: false,
    });
  paidCourseId = paidCourse.body.data._id;

  const chapter = await request(app)
    .post(`/api/courses/${freeCourseId}/chapters`)
    .set("Authorization", `Bearer ${teacherToken}`)
    .send({ title: "Chapter 1" });

  const lesson1 = await request(app)
    .post(`/api/chapters/${chapter.body.data._id}/lessons`)
    .set("Authorization", `Bearer ${teacherToken}`)
    .send({ title: "Lesson 1", type: "video" });
  lessonId1 = lesson1.body.data._id;

  const lesson2 = await request(app)
    .post(`/api/chapters/${chapter.body.data._id}/lessons`)
    .set("Authorization", `Bearer ${teacherToken}`)
    .send({ title: "Lesson 2", type: "video" });
  lessonId2 = lesson2.body.data._id;
}

describe("Enrollment & Progress Tests", () => {
  beforeAll(async () => {
    await setupData();
  });

  describe("POST /api/enrollments/:courseId/free-enroll", () => {
    test("201 - Student can enroll in a free course", async () => {
      const res = await request(app)
        .post(`/api/enrollments/${freeCourseId}/free-enroll`)
        .set("Authorization", `Bearer ${studentToken}`);

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.enrollment.progress).toBe(0);
    });

    test("400 - Cannot enroll twice in the same free course", async () => {
      await request(app)
        .post(`/api/enrollments/${freeCourseId}/free-enroll`)
        .set("Authorization", `Bearer ${studentToken}`);

      const res = await request(app)
        .post(`/api/enrollments/${freeCourseId}/free-enroll`)
        .set("Authorization", `Bearer ${studentToken}`);

      expect(res.status).toBe(409);
    });

    test("400 - Cannot free enroll in a paid course", async () => {
      const res = await request(app)
        .post(`/api/enrollments/${paidCourseId}/free-enroll`)
        .set("Authorization", `Bearer ${studentToken}`);

      expect(res.status).toBe(400);
    });

    test("401 - Cannot enroll without authentication", async () => {
      const res = await request(app)
        .post(`/api/enrollments/${freeCourseId}/free-enroll`);

      expect(res.status).toBe(401);
    });
  });

  describe("GET /api/enrollments/my-courses", () => {
    test("200 - Student can get their enrolled courses", async () => {
      await request(app)
        .post(`/api/enrollments/${freeCourseId}/free-enroll`)
        .set("Authorization", `Bearer ${studentToken}`);

      const res = await request(app)
        .get("/api/enrollments/my-courses")
        .set("Authorization", `Bearer ${studentToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.enrollments.length).toBeGreaterThan(0);
    });

    test("200 - Empty list for student with no enrollments", async () => {
      const newStudentRes = await request(app)
        .post("/api/auth/register")
        .send({ name: "New Student", email: `ns${Date.now()}@test.com`, password: "test123", role: "student" });
      const newToken = newStudentRes.body.data.accessToken;

      const res = await request(app)
        .get("/api/enrollments/my-courses")
        .set("Authorization", `Bearer ${newToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.enrollments.length).toBe(0);
    });
  });

  describe("POST /api/enrollments/:courseId/lessons/:lessonId/complete", () => {
    test("200 - Student can mark lesson as complete", async () => {
      const newStudentRes = await request(app)
        .post("/api/auth/register")
        .send({ name: "Progress Student", email: `ps${Date.now()}@test.com`, password: "test123", role: "student" });
      const newToken = newStudentRes.body.data.accessToken;

      await request(app)
        .post(`/api/enrollments/${freeCourseId}/free-enroll`)
        .set("Authorization", `Bearer ${newToken}`);

      const res = await request(app)
        .post(`/api/enrollments/${freeCourseId}/lessons/${lessonId1}/complete`)
        .set("Authorization", `Bearer ${newToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.progress.progress).toBeGreaterThan(0);
    });

    test("200 - Re-completing same lesson returns same progress", async () => {
      const newStudentRes = await request(app)
        .post("/api/auth/register")
        .send({ name: "ReTest Student", email: `rt${Date.now()}@test.com`, password: "test123", role: "student" });
      const newToken = newStudentRes.body.data.accessToken;

      await request(app)
        .post(`/api/enrollments/${freeCourseId}/free-enroll`)
        .set("Authorization", `Bearer ${newToken}`);

      await request(app)
        .post(`/api/enrollments/${freeCourseId}/lessons/${lessonId1}/complete`)
        .set("Authorization", `Bearer ${newToken}`);

      const res2 = await request(app)
        .post(`/api/enrollments/${freeCourseId}/lessons/${lessonId1}/complete`)
        .set("Authorization", `Bearer ${newToken}`);

      expect(res2.status).toBe(200);
      expect(res2.body.data.progress.lessonMarked).toBe(false);
    });

    test("200 - Progress reaches 100% when all lessons complete", async () => {
      const newStudentRes = await request(app)
        .post("/api/auth/register")
        .send({ name: "Cert Student", email: `cs${Date.now()}@test.com`, password: "test123", role: "student" });
      const newToken = newStudentRes.body.data.accessToken;

      await request(app)
        .post(`/api/enrollments/${freeCourseId}/free-enroll`)
        .set("Authorization", `Bearer ${newToken}`);

      await request(app)
        .post(`/api/enrollments/${freeCourseId}/lessons/${lessonId1}/complete`)
        .set("Authorization", `Bearer ${newToken}`);

      const res2 = await request(app)
        .post(`/api/enrollments/${freeCourseId}/lessons/${lessonId2}/complete`)
        .set("Authorization", `Bearer ${newToken}`);

      expect(res2.status).toBe(200);
      expect(res2.body.data.progress.progress).toBe(100);
      expect(res2.body.data.progress.completedAt).toBeDefined();
    });
  });
});
