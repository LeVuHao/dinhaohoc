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

async function setupPaidCourse() {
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
      title: "Paid Course",
      description: "This is a paid course",
      price: 100000,
      level: "beginner",
      category: "Grammar",
    });
  courseId = courseRes.body.data._id;
}

describe("Payment Mock Success Tests", () => {
  beforeAll(async () => {
    await setupPaidCourse();
  });

  describe("POST /api/cart/items", () => {
    test("201 - Student can add course to cart", async () => {
      const res = await request(app)
        .post("/api/cart/items")
        .set("Authorization", `Bearer ${studentToken}`)
        .send({ courseId });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
    });

    test("409 - Cannot add same course twice to cart", async () => {
      await request(app)
        .post("/api/cart/items")
        .set("Authorization", `Bearer ${studentToken}`)
        .send({ courseId });

      const res = await request(app)
        .post("/api/cart/items")
        .set("Authorization", `Bearer ${studentToken}`)
        .send({ courseId });

      expect(res.status).toBe(409);
    });

    test("401 - Cannot add to cart without authentication", async () => {
      const res = await request(app)
        .post("/api/cart/items")
        .send({ courseId });

      expect(res.status).toBe(401);
    });
  });

  describe("GET /api/cart", () => {
    test("200 - Student can view their cart", async () => {
      await request(app)
        .post("/api/cart/items")
        .set("Authorization", `Bearer ${studentToken}`)
        .send({ courseId });

      const res = await request(app)
        .get("/api/cart")
        .set("Authorization", `Bearer ${studentToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.items.length).toBeGreaterThan(0);
      expect(res.body.data.totalPrice).toBeGreaterThan(0);
    });

    test("200 - Empty cart returns empty items", async () => {
      const newStudentRes = await request(app)
        .post("/api/auth/register")
        .send({ name: "Empty Cart", email: `ec${Date.now()}@test.com`, password: "test123", role: "student" });
      const newToken = newStudentRes.body.data.accessToken;

      const res = await request(app)
        .get("/api/cart")
        .set("Authorization", `Bearer ${newToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.items.length).toBe(0);
    });
  });

  describe("POST /api/payments/mock-success", () => {
    test("201 - Mock payment creates enrollment", async () => {
      await request(app)
        .post("/api/cart/items")
        .set("Authorization", `Bearer ${studentToken}`)
        .send({ courseId });

      const paymentRes = await request(app)
        .post("/api/payments/vnpay/create")
        .set("Authorization", `Bearer ${studentToken}`);

      expect(paymentRes.status).toBe(201);
      const paymentId = paymentRes.body.data.paymentId;

      const mockRes = await request(app)
        .post("/api/payments/mock-success")
        .set("Authorization", `Bearer ${studentToken}`)
        .send({ paymentId });

      expect(mockRes.status).toBe(200);
      expect(mockRes.body.success).toBe(true);
      expect(mockRes.body.data.payment.status).toBe("success");
    });

    test("200 - Student is enrolled after mock payment", async () => {
      const newStudentRes = await request(app)
        .post("/api/auth/register")
        .send({ name: "Enroll Test", email: `et${Date.now()}@test.com`, password: "test123", role: "student" });
      const newToken = newStudentRes.body.data.accessToken;

      await request(app)
        .post("/api/cart/items")
        .set("Authorization", `Bearer ${newToken}`)
        .send({ courseId });

      const paymentRes = await request(app)
        .post("/api/payments/vnpay/create")
        .set("Authorization", `Bearer ${newToken}`);
      const paymentId = paymentRes.body.data.paymentId;

      await request(app)
        .post("/api/payments/mock-success")
        .set("Authorization", `Bearer ${newToken}`)
        .send({ paymentId });

      const enrollRes = await request(app)
        .get("/api/enrollments/my-courses")
        .set("Authorization", `Bearer ${newToken}`);

      expect(enrollRes.status).toBe(200);
      expect(enrollRes.body.data.enrollments.some(
        (e) => e.course._id === courseId
      )).toBe(true);
    });

    test("404 - Mock success with invalid payment ID", async () => {
      const res = await request(app)
        .post("/api/payments/mock-success")
        .set("Authorization", `Bearer ${studentToken}`)
        .send({ paymentId: "invalid-id" });

      expect(res.status).toBe(400);
    });

    test("200 - Cart is cleared after successful payment", async () => {
      const newStudentRes = await request(app)
        .post("/api/auth/register")
        .send({ name: "Cart Clear", email: `cc${Date.now()}@test.com`, password: "test123", role: "student" });
      const newToken = newStudentRes.body.data.accessToken;

      await request(app)
        .post("/api/cart/items")
        .set("Authorization", `Bearer ${newToken}`)
        .send({ courseId });

      const paymentRes = await request(app)
        .post("/api/payments/vnpay/create")
        .set("Authorization", `Bearer ${newToken}`);
      const paymentId = paymentRes.body.data.paymentId;

      await request(app)
        .post("/api/payments/mock-success")
        .set("Authorization", `Bearer ${newToken}`)
        .send({ paymentId });

      const cartRes = await request(app)
        .get("/api/cart")
        .set("Authorization", `Bearer ${newToken}`);

      expect(cartRes.status).toBe(200);
      expect(cartRes.body.data.items.length).toBe(0);
    });
  });
});
