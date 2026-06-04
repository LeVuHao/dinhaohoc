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
let courseId;

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  const uri = mongoServer.getUri();
  await mongoose.connect(uri);
  app = createApp();

  // Register teacher
  const teacherRes = await request(app)
    .post("/api/auth/register")
    .send({ name: "Teacher", email: "teacher@test.com", password: "test123", role: "teacher" });
  teacherToken = teacherRes.body.data.accessToken;
  teacherId = teacherRes.body.data.user._id;

  // Register student
  const studentRes = await request(app)
    .post("/api/auth/register")
    .send({ name: "Student", email: "student@test.com", password: "test123", role: "student" });
  studentToken = studentRes.body.data.accessToken;
  studentId = studentRes.body.data.user._id;

  // Create a course as teacher
  const courseRes = await request(app)
    .post("/api/courses")
    .set("Authorization", `Bearer ${teacherToken}`)
    .send({
      title: "Test Course",
      description: "A test course",
      price: 100000,
      level: "beginner",
      category: "Grammar",
    });
  courseId = courseRes.body.data._id;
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

describe("Course CRUD Authorization Tests", () => {
  beforeAll(async () => {
    // Recreate data after each test
    const teacherRes = await request(app)
      .post("/api/auth/register")
      .send({ name: "Teacher", email: "teacher@test.com", password: "test123", role: "teacher" });
    teacherToken = teacherRes.body.data.accessToken;
    teacherId = teacherRes.body.data.user._id;

    const studentRes = await request(app)
      .post("/api/auth/register")
      .send({ name: "Student", email: "student@test.com", password: "test123", role: "student" });
    studentToken = studentRes.body.data.accessToken;
    studentId = studentRes.body.data.user._id;

    const courseRes = await request(app)
      .post("/api/courses")
      .set("Authorization", `Bearer ${teacherToken}`)
      .send({
        title: "Test Course",
        description: "A test course",
        price: 100000,
        level: "beginner",
        category: "Grammar",
      });
    courseId = courseRes.body.data._id;
  });

  describe("POST /api/courses", () => {
    test("201 - Teacher can create a course", async () => {
      const res = await request(app)
        .post("/api/courses")
        .set("Authorization", `Bearer ${teacherToken}`)
        .send({
          title: "New Course",
          description: "Description",
          price: 200000,
          level: "intermediate",
          category: "Vocabulary",
        });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.title).toBe("New Course");
    });

    test("403 - Student cannot create a course", async () => {
      const res = await request(app)
        .post("/api/courses")
        .set("Authorization", `Bearer ${studentToken}`)
        .send({
          title: "Student Course",
          description: "Description",
          price: 100000,
          level: "beginner",
          category: "Grammar",
        });

      expect(res.status).toBe(403);
      expect(res.body.success).toBe(false);
    });

    test("401 - Unauthenticated cannot create a course", async () => {
      const res = await request(app)
        .post("/api/courses")
        .send({
          title: "No Auth Course",
          description: "Description",
          price: 100000,
          level: "beginner",
          category: "Grammar",
        });

      expect(res.status).toBe(401);
    });
  });

  describe("GET /api/courses/:id", () => {
    test("200 - Teacher can get their own course", async () => {
      const res = await request(app)
        .get(`/api/courses/${courseId}`)
        .set("Authorization", `Bearer ${teacherToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
    });

    test("403 - Teacher cannot edit another teacher's course", async () => {
      const teacher2Res = await request(app)
        .post("/api/auth/register")
        .send({ name: "Teacher 2", email: "teacher2@test.com", password: "test123", role: "teacher" });
      const teacher2Token = teacher2Res.body.data.accessToken;

      const res = await request(app)
        .patch(`/api/courses/${courseId}`)
        .set("Authorization", `Bearer ${teacher2Token}`)
        .send({ title: "Hacked Title" });

      expect(res.status).toBe(403);
    });
  });

  describe("PATCH /api/courses/:id", () => {
    test("200 - Teacher can update their own course", async () => {
      const res = await request(app)
        .patch(`/api/courses/${courseId}`)
        .set("Authorization", `Bearer ${teacherToken}`)
        .send({ title: "Updated Title" });

      expect(res.status).toBe(200);
      expect(res.body.data.title).toBe("Updated Title");
    });

    test("403 - Student cannot update a course", async () => {
      const res = await request(app)
        .patch(`/api/courses/${courseId}`)
        .set("Authorization", `Bearer ${studentToken}`)
        .send({ title: "Hacked" });

      expect(res.status).toBe(403);
    });
  });

  describe("DELETE /api/courses/:id", () => {
    test("200 - Teacher can delete their own empty course", async () => {
      const createRes = await request(app)
        .post("/api/courses")
        .set("Authorization", `Bearer ${teacherToken}`)
        .send({
          title: "To Delete",
          description: "Will be deleted",
          price: 0,
          level: "beginner",
          category: "Grammar",
        });
      const deleteId = createRes.body.data._id;

      const res = await request(app)
        .delete(`/api/courses/${deleteId}`)
        .set("Authorization", `Bearer ${teacherToken}`);

      expect(res.status).toBe(200);
    });

    test("403 - Student cannot delete a course", async () => {
      const res = await request(app)
        .delete(`/api/courses/${courseId}`)
        .set("Authorization", `Bearer ${studentToken}`);

      expect(res.status).toBe(403);
    });
  });

  describe("Chapter CRUD", () => {
    test("201 - Teacher can create a chapter", async () => {
      const res = await request(app)
        .post(`/api/courses/${courseId}/chapters`)
        .set("Authorization", `Bearer ${teacherToken}`)
        .send({ title: "Chapter 1", description: "First chapter" });

      expect(res.status).toBe(201);
      expect(res.body.data.title).toBe("Chapter 1");
    });

    test("403 - Student cannot create a chapter", async () => {
      const res = await request(app)
        .post(`/api/courses/${courseId}/chapters`)
        .set("Authorization", `Bearer ${studentToken}`)
        .send({ title: "Unauthorized Chapter" });

      expect(res.status).toBe(403);
    });
  });
});
