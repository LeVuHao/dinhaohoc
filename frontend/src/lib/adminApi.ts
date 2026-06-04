"use client";

import api from "./api";
import type {
  Course,
  User,
  Enrollment,
  AdminStats,
  CourseStatus,
  ApiResponse,
  PaginatedResponse,
} from "@/types";

// Admin Dashboard
export const adminDashboardApi = {
  getStats: async () => {
    const response = await api.get<ApiResponse<AdminStats>>("/admin/stats");
    return response.data;
  },

  getRecentActivity: async (limit = 20) => {
    const response = await api.get<
      ApiResponse<{
        recentEnrollments: Enrollment[];
        recentUsers: User[];
        recentCourses: Course[];
      }>
    >("/admin/dashboard/recent", {
      params: { limit },
    });
    return response.data;
  },
};

// User Management
export const adminUserApi = {
  getAllUsers: async (
    page = 1,
    limit = 20,
    role?: string,
    search?: string
  ) => {
    const response = await api.get<PaginatedResponse<User>>("/admin/users", {
      params: { page, limit, role, search },
    });
    return response.data;
  },

  getUser: async (userId: string) => {
    const response = await api.get<ApiResponse<User>>(`/admin/users/${userId}`);
    return response.data;
  },

  updateUser: async (userId: string, data: Partial<User>) => {
    const response = await api.put<ApiResponse<User>>(`/admin/users/${userId}`, data);
    return response.data;
  },

  banUser: async (userId: string, reason?: string) => {
    const response = await api.patch<ApiResponse<User>>(`/admin/users/${userId}/lock`, {
      reason,
    });
    return response.data;
  },

  unbanUser: async (userId: string) => {
    const response = await api.patch<ApiResponse<User>>(`/admin/users/${userId}/unlock`);
    return response.data;
  },

  changeUserRole: async (userId: string, role: "student" | "teacher" | "admin") => {
    const endpoint = role === "admin" ? "make-admin" : "make-teacher";
    const response = await api.patch<ApiResponse<User>>(`/admin/users/${userId}/${endpoint}`);
    return response.data;
  },
};

// Course Management
export const adminCourseApi = {
  getAllCourses: async (
    page = 1,
    limit = 20,
    status?: CourseStatus,
    search?: string
  ) => {
    const response = await api.get<PaginatedResponse<Course>>("/admin/courses", {
      params: { page, limit, status, search },
    });
    return response.data;
  },

  getCourse: async (courseId: string) => {
    const response = await api.get<ApiResponse<Course>>(`/admin/courses/${courseId}`);
    return response.data;
  },

  approveCourse: async (courseId: string) => {
    const response = await api.patch<ApiResponse<Course>>(
      `/admin/courses/${courseId}/approve`
    );
    return response.data;
  },

  rejectCourse: async (courseId: string, reason: string) => {
    const response = await api.patch<ApiResponse<Course>>(
      `/admin/courses/${courseId}/reject`,
      { reason }
    );
    return response.data;
  },

  banCourse: async (courseId: string, reason: string) => {
    const response = await api.patch<ApiResponse<Course>>(`/admin/courses/${courseId}/ban`, {
      reason,
    });
    return response.data;
  },

  unbanCourse: async (courseId: string) => {
    const response = await api.patch<ApiResponse<Course>>(`/admin/courses/${courseId}/unlock`);
    return response.data;
  },

  featureCourse: async (courseId: string) => {
    const response = await api.post<ApiResponse<Course>>(
      `/admin/courses/${courseId}/feature`
    );
    return response.data;
  },

  unfeatureCourse: async (courseId: string) => {
    const response = await api.post<ApiResponse<Course>>(
      `/admin/courses/${courseId}/unfeature`
    );
    return response.data;
  },
};

// Category Management
export const adminCategoryApi = {
  getAllCategories: async () => {
    const response = await api.get<ApiResponse<import("@/types").Category[]>>(
      "/categories/admin/all"
    );
    return response.data;
  },

  createCategory: async (data: {
    name: string;
    slug?: string;
    description?: string;
    icon?: string;
  }) => {
    const response = await api.post<ApiResponse<import("@/types").Category>>(
      "/categories/admin",
      data
    );
    return response.data;
  },

  updateCategory: async (categoryId: string, data: {
    name?: string;
    slug?: string;
    description?: string;
    icon?: string;
    isActive?: boolean;
  }) => {
    const response = await api.patch<ApiResponse<import("@/types").Category>>(
      `/categories/admin/${categoryId}`,
      data
    );
    return response.data;
  },

  deleteCategory: async (categoryId: string) => {
    const response = await api.delete<ApiResponse<{ message: string }>>(
      `/categories/admin/${categoryId}`
    );
    return response.data;
  },
};

// Analytics
export const adminAnalyticsApi = {
  getOverview: async () => {
    const response = await api.get<ApiResponse<{
      totalUsers: number;
      totalCourses: number;
      totalEnrollments: number;
      totalRevenue: number;
      pendingCourses: number;
      userGrowth: { month: string; count: number }[];
      enrollmentGrowth: { month: string; count: number }[];
      topCourses: Course[];
      topInstructors: { user: User; courseCount: number; studentCount: number }[];
    }>>("/admin/analytics/overview");
    return response.data;
  },
};
