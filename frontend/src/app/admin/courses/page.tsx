"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { adminCourseApi } from "@/lib/adminApi";
import api from "@/lib/api";
import {
  Search,
  Plus,
  Eye,
  Edit,
  Trash2,
  CheckCircle,
  XCircle,
  Clock,
  BookOpen,
  Users,
  Star,
  Download,
} from "lucide-react";
import type { ApiResponse, Category, Course, PaginatedResponse } from "@/types";

const statusConfig = {
  published: { label: "Đã duyệt", color: "bg-success text-white", icon: CheckCircle },
  pending: { label: "Chờ duyệt", color: "bg-warning text-white", icon: Clock },
  draft: { label: "Bản nháp", color: "bg-muted text-white", icon: Clock },
  rejected: { label: "Bị từ chối", color: "bg-error text-white", icon: XCircle },
};

const statusOptions = [
  { value: "all", label: "Tất cả trạng thái" },
  { value: "published", label: "Đã duyệt" },
  { value: "pending", label: "Chờ duyệt" },
  { value: "draft", label: "Bản nháp" },
  { value: "rejected", label: "Bị từ chối" },
];

type UiCourse = {
  _id: string;
  title: string;
  thumbnail: string;
  instructor: { name: string };
  status: string;
  category: { name: string };
  price: number;
  enrolledCount: number;
  rating: number;
  reviewCount: number;
  totalLessons: number;
  createdAt: string;
  rejectionReason?: string;
};

export default function AdminCoursesPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [filterCategory, setFilterCategory] = useState("all");
  const [filterStatus, setFilterStatus] = useState("all");
  const [isLoading, setIsLoading] = useState(true);

  const [courses, setCourses] = useState<UiCourse[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);

  useEffect(() => {
    let cancelled = false;

    async function loadCategories() {
      try {
        const res = await api.get<ApiResponse<Category[]>>("/categories");
        if (!cancelled) setCategories(res.data.data ?? []);
      } catch {
        if (!cancelled) setCategories([]);
      }
    }

    loadCategories();

    return () => {
      cancelled = true;
    };
  }, []);

  const categoryOptions = useMemo(() => {
    return [
      { value: "all", label: "Tất cả danh mục" },
      ...categories.map((c) => ({ value: c.name, label: c.name })),
    ];
  }, [categories]);

  useEffect(() => {
    let cancelled = false;

    async function loadCourses() {
      setIsLoading(true);
      try {
        const status = filterStatus === "all" ? undefined : (filterStatus as any);
        const search = searchQuery.trim() || undefined;

        const res = await adminCourseApi.getAllCourses(1, 50, status, search);
        const raw = res.courses ?? [];

        const mapped: UiCourse[] = raw.map((c: any) => ({
          _id: c._id,
          title: c.title,
          thumbnail: c.thumbnail,
          instructor: { name: c.instructor?.name ?? "" },
          status: c.status,
          category: { name: c.category ?? "" },
          price: c.price ?? 0,
          enrolledCount: c.totalStudents ?? 0,
          rating: c.rating ?? 0,
          reviewCount: c.totalRatings ?? 0,
          totalLessons: c.totalLessons ?? 0,
          createdAt: c.createdAt,
          rejectionReason: c.rejectionReason,
        }));

        const finalList =
          filterCategory === "all"
            ? mapped
            : mapped.filter((c) => c.category.name === filterCategory);

        if (!cancelled) setCourses(finalList);
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    loadCourses();

    return () => {
      cancelled = true;
    };
  }, [filterStatus, searchQuery, filterCategory]);

  const stats = useMemo(() => {
    return {
      total: courses.length,
      published: courses.filter((c) => c.status === "published").length,
      pending: courses.filter((c) => c.status === "pending").length,
      totalStudents: courses.reduce((sum, c) => sum + (c.enrolledCount || 0), 0),
      totalRevenue: courses.reduce((sum, c) => sum + (c.price || 0) * (c.enrolledCount || 0), 0),
    };
  }, [courses]);

  const filteredCourses = courses;

  return (
    <div className="min-h-screen bg-surface py-8">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Quản lý khóa học</h1>
            <p className="mt-2 text-muted-foreground">
              Quản lý và duyệt khóa học trên nền tảng
            </p>
          </div>
          <Button leftIcon={<Plus className="h-4 w-4" />}>Thêm khóa học</Button>
        </div>

        {/* Stats */}
        <div className="mb-8 grid gap-4 md:grid-cols-5">
          <Card className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary-100">
                <BookOpen className="h-6 w-6 text-primary-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">{stats.total}</p>
                <p className="text-sm text-muted-foreground">Tổng khóa học</p>
              </div>
            </div>
          </Card>
          <Card className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-success-light">
                <CheckCircle className="h-6 w-6 text-success" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">{stats.published}</p>
                <p className="text-sm text-muted-foreground">Đã duyệt</p>
              </div>
            </div>
          </Card>
          <Card className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-warning-light">
                <Clock className="h-6 w-6 text-warning" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">{stats.pending}</p>
                <p className="text-sm text-muted-foreground">Chờ duyệt</p>
              </div>
            </div>
          </Card>
          <Card className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-secondary-100">
                <Users className="h-6 w-6 text-secondary-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">{stats.totalStudents.toLocaleString()}</p>
                <p className="text-sm text-muted-foreground">Học viên</p>
              </div>
            </div>
          </Card>
          <Card className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-accent-100">
                <BookOpen className="h-6 w-6 text-accent-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">
                  {(stats.totalRevenue / 1000000).toFixed(0)}M
                </p>
                <p className="text-sm text-muted-foreground">Doanh thu (VNĐ)</p>
              </div>
            </div>
          </Card>
        </div>

        {/* Search & Filter */}
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-1 gap-4">
            <div className="relative flex-1 max-w-md">
              <Input
                placeholder="Tìm kiếm khóa học..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                leftIcon={<Search className="h-4 w-4" />}
              />
            </div>
            <Select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              options={categoryOptions}
              className="w-40"
            />
            <Select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              options={statusOptions}
              className="w-40"
            />
          </div>
          <Button variant="outline" leftIcon={<Download className="h-4 w-4" />}>
            Xuất Excel
          </Button>
        </div>

        {/* Course List */}
        <div className="space-y-4">
          {filteredCourses.map((course) => {
            const StatusIcon = statusConfig[course.status as keyof typeof statusConfig].icon;
            return (
              <Card key={course._id} className="p-4">
                <div className="flex gap-4">
                  <div className="relative h-32 w-48 shrink-0 overflow-hidden rounded-lg">
                    <Image
                      src={course.thumbnail}
                      alt={course.title}
                      fill
                      className="object-cover"
                    />
                  </div>
                  <div className="flex flex-1 flex-col justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <Badge className={statusConfig[course.status as keyof typeof statusConfig].color}>
                          <StatusIcon className="mr-1 h-3 w-3" />
                          {statusConfig[course.status as keyof typeof statusConfig].label}
                        </Badge>
                        <Badge variant="primary-light">{course.category.name}</Badge>
                        <span className="text-sm text-muted-foreground">
                          {new Date(course.createdAt).toLocaleDateString("vi-VN")}
                        </span>
                      </div>
                      <h3 className="mt-2 font-semibold text-foreground">{course.title}</h3>
                      <p className="mt-1 text-sm text-muted-foreground">
                        Giảng viên: {course.instructor.name}
                      </p>
                      {course.status === "rejected" && course.rejectionReason && (
                        <p className="mt-2 text-sm text-error">
                          Lý do từ chối: {course.rejectionReason}
                        </p>
                      )}
                      <div className="mt-2 flex flex-wrap gap-4 text-sm text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <Users className="h-4 w-4" />
                          {course.enrolledCount.toLocaleString()} học viên
                        </span>
                        <span className="flex items-center gap-1">
                          <BookOpen className="h-4 w-4" />
                          {course.totalLessons} bài học
                        </span>
                        {course.rating > 0 && (
                          <span className="flex items-center gap-1">
                            <Star className="h-4 w-4 fill-warning text-warning" />
                            {course.rating} ({course.reviewCount})
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Link href={`/courses/${course._id}`}>
                        <Button variant="outline" size="sm" leftIcon={<Eye className="h-4 w-4" />}>
                          Xem
                        </Button>
                      </Link>
                      <Button variant="outline" size="sm" leftIcon={<Edit className="h-4 w-4" />}>
                        Sửa
                      </Button>
                      {course.status === "pending" && (
                        <>
                          <Button variant="default" size="sm" className="bg-success hover:bg-success/90">
                            <CheckCircle className="mr-1 h-4 w-4" />
                            Duyệt
                          </Button>
                          <Button variant="destructive" size="sm">
                            <XCircle className="mr-1 h-4 w-4" />
                            Từ chối
                          </Button>
                        </>
                      )}
                      <Button variant="ghost" size="icon" className="text-error hover:bg-error-light">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>

        {filteredCourses.length === 0 && (
          <Card className="p-12 text-center">
            <BookOpen className="mx-auto h-12 w-12 text-muted-foreground" />
            <h3 className="mt-4 text-lg font-semibold text-foreground">Không tìm thấy khóa học</h3>
            <p className="mt-2 text-muted-foreground">Không có khóa học nào phù hợp với điều kiện tìm kiếm</p>
          </Card>
        )}
      </div>
    </div>
  );
}
