import request from "supertest";

let app;

export function setApp(appInstance) {
  app = appInstance;
}

export function getApp() {
  return app;
}

export async function registerUser(userData = {}) {
  const defaults = {
    name: "Test User",
    email: `test${Date.now()}@test.com`,
    password: "test123",
    role: "student",
  };
  const data = { ...defaults, ...userData };

  const res = await request(app)
    .post("/api/auth/register")
    .send(data);

  return {
    body: res.body,
    status: res.status,
    accessToken: res.headers["authorization"]?.replace("Bearer ", ""),
    userId: res.body?.data?.user?._id,
    ...(res.body?.data || {}),
  };
}

export async function loginUser(email, password) {
  const res = await request(app)
    .post("/api/auth/login")
    .send({ email, password });

  return {
    body: res.body,
    status: res.status,
    accessToken: res.headers["authorization"]?.replace("Bearer ", ""),
    userId: res.body?.data?.user?._id,
    ...(res.body?.data || {}),
  };
}

export async function createCourse(teacherToken, courseData = {}) {
  const defaults = {
    title: "Test Course",
    description: "Test course description",
    price: 100000,
    level: "beginner",
    category: "Grammar",
  };
  const res = await request(app)
    .post("/api/courses")
    .set("Authorization", `Bearer ${teacherToken}`)
    .send({ ...defaults, ...courseData });

  return {
    body: res.body,
    status: res.status,
    courseId: res.body?.data?._id,
    ...(res.body?.data || {}),
  };
}

export async function createChapter(teacherToken, courseId, chapterData = {}) {
  const defaults = {
    title: "Test Chapter",
    description: "Test chapter description",
  };
  const res = await request(app)
    .post(`/api/courses/${courseId}/chapters`)
    .set("Authorization", `Bearer ${teacherToken}`)
    .send({ ...defaults, ...chapterData });

  return {
    body: res.body,
    status: res.status,
    chapterId: res.body?.data?._id,
    ...(res.body?.data || {}),
  };
}

export async function createLesson(teacherToken, chapterId, lessonData = {}) {
  const defaults = {
    title: "Test Lesson",
    type: "video",
  };
  const res = await request(app)
    .post(`/api/chapters/${chapterId}/lessons`)
    .set("Authorization", `Bearer ${teacherToken}`)
    .send({ ...defaults, ...lessonData });

  return {
    body: res.body,
    status: res.status,
    lessonId: res.body?.data?._id,
    ...(res.body?.data || {}),
  };
}

export async function addToCart(studentToken, courseId) {
  const res = await request(app)
    .post("/api/cart/items")
    .set("Authorization", `Bearer ${studentToken}`)
    .send({ courseId });

  return { body: res.body, status: res.status };
}

export async function getCart(studentToken) {
  const res = await request(app)
    .get("/api/cart")
    .set("Authorization", `Bearer ${studentToken}`);

  return { body: res.body, status: res.status, data: res.body?.data };
}

export async function freeEnroll(studentToken, courseId) {
  const res = await request(app)
    .post(`/api/enrollments/${courseId}/free-enroll`)
    .set("Authorization", `Bearer ${studentToken}`);

  return { body: res.body, status: res.status };
}

export async function completeLesson(studentToken, courseId, lessonId) {
  const res = await request(app)
    .post(`/api/enrollments/${courseId}/lessons/${lessonId}/complete`)
    .set("Authorization", `Bearer ${studentToken}`);

  return { body: res.body, status: res.status };
}
