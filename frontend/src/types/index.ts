// User Types
export interface User {
  _id: string;
  name: string;
  email: string;
  role: "student" | "teacher" | "admin";
  avatar?: string;
  bio?: string;
  createdAt: string;
  updatedAt: string;
}

export interface AuthResponse {
  user: User;
  accessToken: string;
  refreshToken: string;
}

// Course Types
export type CourseLevel = "beginner" | "intermediate" | "advanced";
export type CourseStatus = "draft" | "pending" | "published" | "rejected" | "locked" | "banned";

export interface Category {
  _id: string;
  name: string;
  slug: string;
  description?: string;
  icon?: string;
  courseCount?: number;
}

export interface Instructor {
  _id: string;
  name: string;
  avatar?: string;
  bio?: string;
}

export interface Course {
  _id: string;
  title: string;
  slug: string;
  description: string;
  thumbnail: string;
  price: number;
  estimatedPrice?: number;
  level: CourseLevel;
  status: CourseStatus;
  category: Category | string;
  instructor: Instructor | User;
  totalDuration?: number;
  totalLessons?: number;
  enrolledCount?: number;
  rating?: number;
  reviewCount?: number;
  isFeatured?: boolean;
  isBestseller?: boolean;
  tags?: string[];
  requirements?: string[];
  benefits?: string[];
  chapters?: Chapter[];
  createdAt: string;
  updatedAt: string;
}

export interface Chapter {
  _id: string;
  title: string;
  description?: string;
  order: number;
  lessons: Lesson[];
  isFree?: boolean;
}

export interface Lesson {
  _id: string;
  title: string;
  description?: string;
  type: "video" | "pdf" | "text";
  videoUrl?: string;
  pdfUrl?: string;
  content?: string;
  duration?: number;
  order: number;
  isFree?: boolean;
}

// Exercise Types
export type ExerciseType = "single-choice" | "multiple-choice" | "fill-blank" | "short-answer";

export interface ExerciseOption {
  id: string;
  text: string;
  isCorrect: boolean;
}

export interface Exercise {
  _id: string;
  lesson: string;
  question: string;
  type: ExerciseType;
  options?: ExerciseOption[];
  correctAnswer?: string | string[];
  explanation?: string;
  points: number;
}

// Enrollment Types
export interface Enrollment {
  _id: string;
  student: User | string;
  course: Course | string;
  progress: number;
  completedLessons: string[];
  enrolledAt: string;
  completedAt?: string;
  certificateId?: string;
  isActive: boolean;
}

// Cart Types
export interface CartItem {
  _id: string;
  course: Course | string;
  addedAt: string;
}

export interface Cart {
  _id: string;
  user: string;
  items: CartItem[];
  totalPrice: number;
}

// Payment Types
export interface Payment {
  _id: string;
  user: User | string;
  course: Course | string;
  amount: number;
  currency: string;
  status: "pending" | "success" | "failed" | "refunded";
  paymentMethod: string;
  transactionId?: string;
  vnpTransactionNo?: string;
  vnpResponseCode?: string;
  paidAt?: string;
  createdAt: string;
}

// Review Types
export interface Review {
  _id: string;
  course: Course | string;
  user: User | string;
  rating: number;
  comment: string;
  createdAt: string;
}

// Wishlist Types
export interface WishlistItem {
  _id: string;
  course: Course | string;
  addedAt: string;
}

// Note Types
export interface Note {
  _id: string;
  lesson: string;
  user: string;
  content: string;
  timestamp?: number;
  createdAt: string;
  updatedAt: string;
}

// Certificate Types
export interface Certificate {
  _id: string;
  student: User | string;
  course: Course | string;
  certificateId: string;
  issuedAt: string;
  certificateUrl?: string;
}

// API Response Types
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

export interface PaginatedResponse<T> {
  success: boolean;
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// Search & Filter Types
export interface CourseFilters {
  search?: string;
  category?: string;
  level?: CourseLevel;
  minPrice?: number;
  maxPrice?: number;
  sortBy?: "price" | "rating" | "enrolledCount" | "createdAt";
  sortOrder?: "asc" | "desc";
  page?: number;
  limit?: number;
}

// Dashboard Types
export interface TeacherStats {
  totalCourses: number;
  totalStudents: number;
  totalRevenue: number;
  pendingCourses: number;
  publishedCourses: number;
  recentEnrollments: Enrollment[];
}

export interface AdminStats {
  totalUsers: number;
  totalCourses: number;
  totalEnrollments: number;
  totalRevenue: number;
  pendingCourses: number;
  recentUsers: User[];
  recentEnrollments: Enrollment[];
}

// Form Types
export interface LoginFormData {
  email: string;
  password: string;
}

export interface RegisterFormData {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
  role?: "student" | "teacher";
}

export interface CourseFormData {
  title: string;
  description: string;
  category: string;
  level: CourseLevel;
  price: number;
  thumbnail?: string;
  isFeatured?: boolean;
  tags?: string[];
  requirements?: string[];
  benefits?: string[];
}

// Toast/Notification Types
export interface Toast {
  id: string;
  type: "success" | "error" | "warning" | "info";
  message: string;
  duration?: number;
}
