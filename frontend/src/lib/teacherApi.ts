"use client";

import api from "./api";
import type {
  Course,
  Chapter,
  Lesson,
  Exercise,
  Enrollment,
  TeacherStats,
  CourseFormData,
  ApiResponse,
  PaginatedResponse,
} from "@/types";

// Course Management
export const courseApi = {
  getMyCourses: async () => {
    const response = await api.get<ApiResponse<Course[]>>("/teacher/courses");
    return response.data;
  },

  createCourse: async (data: CourseFormData) => {
    const response = await api.post<ApiResponse<Course>>("/teacher/courses", data);
    return response.data;
  },

  getCourse: async (courseId: string) => {
    const response = await api.get<ApiResponse<Course>>(`/teacher/courses/${courseId}`);
    return response.data;
  },

  updateCourse: async (courseId: string, data: Partial<CourseFormData>) => {
    const response = await api.put<ApiResponse<Course>>(
      `/teacher/courses/${courseId}`,
      data
    );
    return response.data;
  },

  deleteCourse: async (courseId: string) => {
    const response = await api.delete<ApiResponse<{ message: string }>>(
      `/teacher/courses/${courseId}`
    );
    return response.data;
  },

  publishCourse: async (courseId: string) => {
    const response = await api.post<ApiResponse<Course>>(
      `/teacher/courses/${courseId}/publish`
    );
    return response.data;
  },

  unpublishCourse: async (courseId: string) => {
    const response = await api.post<ApiResponse<Course>>(
      `/teacher/courses/${courseId}/unpublish`
    );
    return response.data;
  },

  getCourseStudents: async (
    courseId: string,
    page = 1,
    limit = 20
  ) => {
    const response = await api.get<PaginatedResponse<Enrollment>>(
      `/teacher/courses/${courseId}/students`,
      {
        params: { page, limit },
      }
    );
    return response.data;
  },

  removeStudent: async (courseId: string, studentId: string) => {
    const response = await api.delete<ApiResponse<{ message: string }>>(
      `/teacher/courses/${courseId}/students/${studentId}`
    );
    return response.data;
  },

  inviteStudent: async (courseId: string, email: string) => {
    const response = await api.post<ApiResponse<{ message: string }>>(
      `/teacher/courses/${courseId}/invite`,
      { email }
    );
    return response.data;
  },
};

// Chapter Management
export const chapterApi = {
  createChapter: async (courseId: string, title: string) => {
    const response = await api.post<ApiResponse<Chapter>>(
      `/teacher/courses/${courseId}/chapters`,
      { title }
    );
    return response.data;
  },

  updateChapter: async (
    courseId: string,
    chapterId: string,
    data: Partial<Chapter>
  ) => {
    const response = await api.put<ApiResponse<Chapter>>(
      `/teacher/courses/${courseId}/chapters/${chapterId}`,
      data
    );
    return response.data;
  },

  deleteChapter: async (courseId: string, chapterId: string) => {
    const response = await api.delete<ApiResponse<{ message: string }>>(
      `/teacher/courses/${courseId}/chapters/${chapterId}`
    );
    return response.data;
  },

  reorderChapters: async (courseId: string, chapterIds: string[]) => {
    const response = await api.put<ApiResponse<{ message: string }>>(
      `/teacher/courses/${courseId}/chapters/reorder`,
      { chapterIds }
    );
    return response.data;
  },
};

// Lesson Management
export const lessonApi = {
  createLesson: async (
    courseId: string,
    chapterId: string,
    data: Partial<Lesson>
  ) => {
    const response = await api.post<ApiResponse<Lesson>>(
      `/teacher/courses/${courseId}/chapters/${chapterId}/lessons`,
      data
    );
    return response.data;
  },

  updateLesson: async (
    courseId: string,
    chapterId: string,
    lessonId: string,
    data: Partial<Lesson>
  ) => {
    const response = await api.put<ApiResponse<Lesson>>(
      `/teacher/courses/${courseId}/chapters/${chapterId}/lessons/${lessonId}`,
      data
    );
    return response.data;
  },

  deleteLesson: async (
    courseId: string,
    chapterId: string,
    lessonId: string
  ) => {
    const response = await api.delete<ApiResponse<{ message: string }>>(
      `/teacher/courses/${courseId}/chapters/${chapterId}/lessons/${lessonId}`
    );
    return response.data;
  },

  reorderLessons: async (
    courseId: string,
    chapterId: string,
    lessonIds: string[]
  ) => {
    const response = await api.put<ApiResponse<{ message: string }>>(
      `/teacher/courses/${courseId}/chapters/${chapterId}/lessons/reorder`,
      { lessonIds }
    );
    return response.data;
  },
};

// Exercise Management
export const teacherExerciseApi = {
  createExercise: async (
    courseId: string,
    chapterId: string,
    lessonId: string,
    data: Partial<Exercise>
  ) => {
    const response = await api.post<ApiResponse<Exercise>>(
      `/teacher/courses/${courseId}/chapters/${chapterId}/lessons/${lessonId}/exercises`,
      data
    );
    return response.data;
  },

  updateExercise: async (
    courseId: string,
    chapterId: string,
    lessonId: string,
    exerciseId: string,
    data: Partial<Exercise>
  ) => {
    const response = await api.put<ApiResponse<Exercise>>(
      `/teacher/courses/${courseId}/chapters/${chapterId}/lessons/${lessonId}/exercises/${exerciseId}`,
      data
    );
    return response.data;
  },

  deleteExercise: async (
    courseId: string,
    chapterId: string,
    lessonId: string,
    exerciseId: string
  ) => {
    const response = await api.delete<ApiResponse<{ message: string }>>(
      `/teacher/courses/${courseId}/chapters/${chapterId}/lessons/${lessonId}/exercises/${exerciseId}`
    );
    return response.data;
  },

  generateExercises: async (
    courseId: string,
    chapterId: string,
    lessonId: string,
    count: number = 5
  ) => {
    const response = await api.post<ApiResponse<Exercise[]>>(
      `/teacher/courses/${courseId}/chapters/${chapterId}/lessons/${lessonId}/exercises/generate`,
      { count }
    );
    return response.data;
  },
};

// Dashboard
export const teacherDashboardApi = {
  getStats: async () => {
    const response = await api.get<ApiResponse<TeacherStats>>("/teacher/dashboard");
    return response.data;
  },

  getRecentEnrollments: async (limit = 10) => {
    const response = await api.get<ApiResponse<Enrollment[]>>(
      "/teacher/dashboard/enrollments",
      {
        params: { limit },
      }
    );
    return response.data;
  },
};

// Analytics
export const analyticsApi = {
  getCourseAnalytics: async (courseId: string) => {
    const response = await api.get<ApiResponse<{
      totalStudents: number;
      averageProgress: number;
      completionRate: number;
      averageRating: number;
      dailyEnrollments: { date: string; count: number }[];
      lessonCompletions: { lessonId: string; title: string; completions: number }[];
    }>>(`/teacher/courses/${courseId}/analytics`);
    return response.data;
  },

  getRevenueAnalytics: async (
    startDate?: string,
    endDate?: string
  ) => {
    const response = await api.get<ApiResponse<{
      totalRevenue: number;
      monthlyRevenue: { month: string; revenue: number }[];
      revenueByCourse: { courseId: string; title: string; revenue: number }[];
    }>>("/teacher/analytics/revenue", {
      params: { startDate, endDate },
    });
    return response.data;
  },
};
