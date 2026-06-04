import request from "supertest";
import { describe, test, expect, beforeAll, afterAll, afterEach } from "@jest/globals";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import createApp from "./setup/app.js";

let mongoServer;
let app;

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

describe("Auth API Tests", () => {
  describe("POST /api/auth/register", () => {
    test("201 - Register student successfully", async () => {
      const res = await request(app)
        .post("/api/auth/register")
        .send({
          name: "Nguyen Van A",
          email: "student@test.com",
          password: "test123",
          role: "student",
        });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.user.role).toBe("student");
      expect(res.body.data.accessToken).toBeDefined();
      expect(res.body.data.refreshToken).toBeDefined();
    });

    test("201 - Register teacher successfully", async () => {
      const res = await request(app)
        .post("/api/auth/register")
        .send({
          name: "Teacher Test",
          email: "teacher@test.com",
          password: "test123",
          role: "teacher",
        });

      expect(res.status).toBe(201);
      expect(res.body.data.user.role).toBe("teacher");
    });

    test("409 - Duplicate email registration", async () => {
      await request(app)
        .post("/api/auth/register")
        .send({ name: "User 1", email: "dup@test.com", password: "test123" });

      const res = await request(app)
        .post("/api/auth/register")
        .send({ name: "User 2", email: "dup@test.com", password: "test123" });

      expect(res.status).toBe(409);
      expect(res.body.success).toBe(false);
    });

    test("400 - Invalid email format", async () => {
      const res = await request(app)
        .post("/api/auth/register")
        .send({ name: "Test", email: "not-an-email", password: "test123" });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });

    test("400 - Password too short", async () => {
      const res = await request(app)
        .post("/api/auth/register")
        .send({ name: "Test", email: "pw@test.com", password: "123" });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });
  });

  describe("POST /api/auth/login", () => {
    beforeAll(async () => {
      await request(app)
        .post("/api/auth/register")
        .send({ name: "Login User", email: "login@test.com", password: "test123" });
    });

    test("200 - Login with correct credentials", async () => {
      const res = await request(app)
        .post("/api/auth/login")
        .send({ email: "login@test.com", password: "test123" });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.accessToken).toBeDefined();
      expect(res.body.data.user.email).toBe("login@test.com");
    });

    test("401 - Login with wrong password", async () => {
      const res = await request(app)
        .post("/api/auth/login")
        .send({ email: "login@test.com", password: "wrongpassword" });

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
    });

    test("401 - Login with non-existent email", async () => {
      const res = await request(app)
        .post("/api/auth/login")
        .send({ email: "notexist@test.com", password: "test123" });

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
    });
  });

  describe("GET /api/auth/me", () => {
    let token;

    beforeAll(async () => {
      const res = await request(app)
        .post("/api/auth/register")
        .send({ name: "Me Test", email: "me@test.com", password: "test123" });
      token = res.body.data.accessToken;
    });

    test("200 - Get current user with valid token", async () => {
      const res = await request(app)
        .get("/api/auth/me")
        .set("Authorization", `Bearer ${token}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.user.email).toBe("me@test.com");
    });

    test("401 - Get current user without token", async () => {
      const res = await request(app).get("/api/auth/me");
      expect(res.status).toBe(401);
    });

    test("401 - Get current user with invalid token", async () => {
      const res = await request(app)
        .get("/api/auth/me")
        .set("Authorization", "Bearer invalid-token");

      expect(res.status).toBe(401);
    });
  });
});
