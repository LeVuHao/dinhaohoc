"use client";

import api from "./api";
import type {
  Course,
  Enrollment,
  Cart,
  Note,
  Review,
  Exercise,
  Certificate,
  CourseFilters,
  PaginatedResponse,
  ApiResponse,
} from "@/types";

// Public courses
export const courseApi = {
  getCourses: async (filters?: CourseFilters) => {
    const response = await api.get<PaginatedResponse<Course>>("/public/courses", {
      params: filters,
    });
    return response.data;
  },

  getCourseBySlug: async (slug: string) => {
    const response = await api.get<ApiResponse<{ course: Course }>>(
      `/public/courses/slug/${slug}`
    );
    return response.data;
  },
};

// Enrollments
export const enrollmentApi = {
  getMyEnrollments: async (page = 1, limit = 10) => {
    const response = await api.get<ApiResponse<{ enrollments: Enrollment[] }>>(
      "/enrollments/my-courses",
      { params: { page, limit } }
    );
    return response.data;
  },

  enrollCourse: async (courseId: string) => {
    const response = await api.post<ApiResponse<{ enrollment: Enrollment }>>(
      `/enrollments/${courseId}/free-enroll`
    );
    return response.data;
  },

  getProgress: async (courseId: string) => {
    const response = await api.get<ApiResponse<{ progress: Enrollment }>>(
      `/enrollments/${courseId}/progress`
    );
    return response.data;
  },

  markLessonComplete: async (courseId: string, lessonId: string) => {
    const response = await api.post<
      ApiResponse<{ progress: { progress: number; completedLessons: string[] } }>
    >(`/enrollments/${courseId}/lessons/${lessonId}/complete`);
    return response.data;
  },
};

// Cart
export const cartApi = {
  getMyCart: async () => {
    const response = await api.get<ApiResponse<Cart>>("/cart");
    return response.data;
  },

  addToCart: async (courseId: string) => {
    const response = await api.post<ApiResponse<Cart>>("/cart/items", {
      courseId,
    });
    return response.data;
  },

  removeFromCart: async (courseId: string) => {
    const response = await api.delete<ApiResponse<Cart>>(`/cart/items/${courseId}`);
    return response.data;
  },

  clearCart: async () => {
    const response = await api.delete<ApiResponse<Cart>>("/cart/clear");
    return response.data;
  },
};

// Notes
export const noteApi = {
  getNotesByLesson: async (lessonId: string) => {
    const response = await api.get<ApiResponse<Note[]>>(`/notes/lesson/${lessonId}`);
    return response.data;
  },

  createNote: async (lessonId: string, content: string, timestamp?: number) => {
    const response = await api.post<ApiResponse<Note>>("/notes", {
      lessonId,
      content,
      timestamp,
    });
    return response.data;
  },

  updateNote: async (noteId: string, content: string) => {
    const response = await api.put<ApiResponse<Note>>(`/notes/${noteId}`, {
      content,
    });
    return response.data;
  },

  deleteNote: async (noteId: string) => {
    const response = await api.delete<ApiResponse<{ message: string }>>(
      `/notes/${noteId}`
    );
    return response.data;
  },
};

// Reviews
export const reviewApi = {
  getReviewsByCourse: async (
    courseId: string,
    page = 1,
    limit = 10
  ) => {
    const response = await api.get<PaginatedResponse<Review>>(
      `/reviews/course/${courseId}`,
      {
        params: { page, limit },
      }
    );
    return response.data;
  },

  createReview: async (
    courseId: string,
    rating: number,
    comment: string
  ) => {
    const response = await api.post<ApiResponse<Review>>("/reviews", {
      courseId,
      rating,
      comment,
    });
    return response.data;
  },

  updateReview: async (
    reviewId: string,
    rating: number,
    comment: string
  ) => {
    const response = await api.put<ApiResponse<Review>>(`/reviews/${reviewId}`, {
      rating,
      comment,
    });
    return response.data;
  },

  deleteReview: async (reviewId: string) => {
    const response = await api.delete<ApiResponse<{ message: string }>>(
      `/reviews/${reviewId}`
    );
    return response.data;
  },
};

// Exercises
export const exerciseApi = {
  getExercisesByLesson: async (lessonId: string) => {
    const response = await api.get<ApiResponse<Exercise[]>>(
      `/exercises/lesson/${lessonId}`
    );
    return response.data;
  },

  submitExercise: async (
    exerciseId: string,
    answer: string | string[]
  ) => {
    const response = await api.post<ApiResponse<{
      isCorrect: boolean;
      correctAnswer: string | string[];
      explanation?: string;
      points: number;
    }>>(`/exercises/${exerciseId}/submit`, {
      answer,
    });
    return response.data;
  },
};

// Certificates
export const certificateApi = {
  getMyCertificates: async () => {
    const response = await api.get<ApiResponse<Certificate[]>>("/certificates/my");
    return response.data;
  },

  getCertificate: async (certificateId: string) => {
    const response = await api.get<ApiResponse<Certificate>>(
      `/certificates/${certificateId}`
    );
    return response.data;
  },

  verifyCertificate: async (certificateId: string) => {
    const response = await api.get<ApiResponse<Certificate>>(
      `/certificates/verify/${certificateId}`
    );
    return response.data;
  },
};

// Search
export const searchApi = {
  search: async (filters: CourseFilters) => {
    const response = await api.get<PaginatedResponse<Course>>("/search", {
      params: filters,
    });
    return response.data;
  },

  getRecommendations: async (limit = 10) => {
    const response = await api.get<ApiResponse<Course[]>>("/search/recommendations", {
      params: { limit },
    });
    return response.data;
  },

  getTrending: async (limit = 10) => {
    const response = await api.get<ApiResponse<Course[]>>("/search/trending", {
      params: { limit },
    });
    return response.data;
  },
};
