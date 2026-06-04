"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Card, CardContent } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Avatar } from "@/components/ui/Avatar";
import { DashboardStatsSkeleton, Skeleton } from "@/components/ui/Skeleton";
import { useToast } from "@/components/ui/Toast";
import { useAuthStore } from "@/stores/auth";
import { courseApi, teacherDashboardApi } from "@/lib/teacherApi";
import { formatPrice } from "@/lib/utils";
import { useSocket } from "@/hooks/useSocket";
import {
  BookOpen,
  Users,
  DollarSign,
  TrendingUp,
  Edit,
  Plus,
  ArrowRight,
  AlertCircle,
  BarChart3,
  RefreshCw,
  Wifi,
} from "lucide-react";
import type { Course, Enrollment, CourseStatus } from "@/types";

const statusColors: Record<CourseStatus, string> = {
  draft: "bg-surface-2 text-muted-foreground",
  pending: "bg-warning-light text-warning",
  published: "bg-success-light text-success",
  rejected: "bg-error-light text-error",
  locked: "bg-surface-2 text-muted-foreground",
  banned: "bg-error-light text-error",
};

const statusLabels: Record<CourseStatus, string> = {
  draft: "Bản nháp",
  pending: "Chờ duyệt",
  published: "Đã xuất bản",
  rejected: "Bị từ chối",
  locked: "Đã khóa",
  banned: "Bị ban",
};

interface TeacherDashboardData {
  stats: {
    totalCourses: number;
    totalStudents: number;
    totalRevenue: number;
    pendingCourses: number;
  };
  recentEnrollments: Enrollment[];
  recentCourses: Course[];
}

function TeacherDashboardLoading() {
  return (
    <div className="space-y-8">
      <DashboardStatsSkeleton />
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardContent className="space-y-4 p-6">
            {Array.from({ length: 3 }).map((_, idx) => (
              <div key={idx} className="flex items-center gap-4">
                <Skeleton className="h-10 w-10 rounded-full" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-40" />
                  <Skeleton className="h-3 w-28" />
                </div>
                <Skeleton className="h-4 w-16" />
              </div>
            ))}
          </CardContent>
        </Card>
        <Card>
          <CardContent className="space-y-4 p-6">
            {Array.from({ length: 3 }).map((_, idx) => (
              <div key={idx} className="flex gap-4">
                <Skeleton className="h-20 w-32 rounded-lg" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-3 w-1/2" />
                  <Skeleton className="h-4 w-20" />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default function TeacherDashboard() {
  const user = useAuthStore((state) => state.user);
  const toast = useToast();
  const { socket, isConnected } = useSocket();

  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<TeacherDashboardData>({
    stats: {
      totalCourses: 0,
      totalStudents: 0,
      totalRevenue: 0,
      pendingCourses: 0,
    },
    recentEnrollments: [],
    recentCourses: [],
  });

  const loadDashboard = useCallback(async (silent = false) => {
    if (silent) {
      setIsRefreshing(true);
    } else {
      setIsLoading(true);
    }
    setError(null);

    try {
      const [statsRes, enrollmentsRes, coursesRes] = await Promise.all([
        teacherDashboardApi.getStats(),
        teacherDashboardApi.getRecentEnrollments(5),
        courseApi.getMyCourses(),
      ]);

      const statsData = statsRes.data as {
        totalCourses?: number;
        totalStudents?: number;
        totalRevenue?: number;
        pendingCourses?: number;
        recentCourses?: Course[];
      } | undefined;

      const enrollmentData = enrollmentsRes.data ?? [];
      const courseData = (coursesRes.data ?? []) as Course[];
      const recentCourses =
        statsData?.recentCourses?.length
          ? statsData.recentCourses
          : [...courseData].sort((a, b) => {
              return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
            }).slice(0, 5);

      setData({
        stats: {
          totalCourses: statsData?.totalCourses ?? courseData.length,
          totalStudents: statsData?.totalStudents ?? 0,
          totalRevenue: statsData?.totalRevenue ?? 0,
          pendingCourses: statsData?.pendingCourses ?? courseData.filter((course) => course.status === "pending").length,
        },
        recentEnrollments: enrollmentData,
        recentCourses,
      });
    } catch {
      setError("Không thể tải dashboard giảng viên lúc này.");
      if (!silent) {
        toast.error("Không thể tải dashboard giảng viên. Vui lòng thử lại.");
      }
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, [toast]);

  useEffect(() => {
    void loadDashboard();
  }, [loadDashboard]);

  useEffect(() => {
    if (!socket) return;

    const handleStatsUpdate = (payload?: { type?: string }) => {
      if (payload?.type !== "connected") {
        toast.info("Dashboard đã được cập nhật dữ liệu mới.");
      }
      loadDashboard(true);
    };

    socket.on("teacher:stats-update", handleStatsUpdate);
    return () => {
      socket.off("teacher:stats-update", handleStatsUpdate);
    };
  }, [socket, loadDashboard, toast]);

  const stats = useMemo(
    () => [
      { label: "Tổng khóa học", value: data.stats.totalCourses, icon: BookOpen, color: "bg-primary-100 text-primary-600" },
      { label: "Tổng học viên", value: data.stats.totalStudents, icon: Users, color: "bg-secondary-100 text-secondary-600" },
      { label: "Doanh thu", value: data.stats.totalRevenue, icon: DollarSign, color: "bg-success-light text-success" },
      { label: "Đang chờ duyệt", value: data.stats.pendingCourses, icon: AlertCircle, color: "bg-warning-light text-warning" },
    ],
    [data.stats]
  );

  if (isLoading) {
    return <TeacherDashboardLoading />;
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Xin chào, {user?.name || "Giảng viên"}!</h1>
          <div className="mt-1 flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
            <span>Đây là tổng quan về hoạt động của bạn trên DinHaoHoc</span>
            <span className="inline-flex items-center gap-1 rounded-full border border-border px-2 py-0.5 text-xs">
              <Wifi className={`h-3.5 w-3.5 ${isConnected ? "text-success" : "text-warning"}`} />
              {isConnected ? "Realtime đang bật" : "Realtime đang ngắt"}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={() => loadDashboard(true)} isLoading={isRefreshing}>
            <RefreshCw className="h-4 w-4" />
            Làm mới
          </Button>
          <Link href="/teacher/courses/create">
            <Button className="gap-2">
              <Plus className="h-4 w-4" />
              Tạo khóa học mới
            </Button>
          </Link>
        </div>
      </div>

      {error ? (
        <Card className="border-error/30">
          <CardContent className="flex flex-col items-center gap-4 p-8 text-center">
            <AlertCircle className="h-10 w-10 text-error" />
            <div>
              <p className="font-semibold text-foreground">Không tải được dữ liệu dashboard</p>
              <p className="mt-1 text-sm text-muted-foreground">{error}</p>
            </div>
            <Button onClick={() => loadDashboard()}>Thử lại</Button>
          </CardContent>
        </Card>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.label}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">{stat.label}</p>
                  <p className="mt-1 text-3xl font-bold text-foreground">
                    {stat.label.includes("Doanh thu") ? formatPrice(stat.value) : stat.value.toLocaleString("vi-VN")}
                  </p>
                </div>
                <div className={`rounded-full p-3 ${stat.color}`}>
                  <stat.icon className="h-6 w-6" />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-foreground">Học viên mới</h2>
            <Link href="/teacher/students" className="flex items-center gap-1 text-sm font-medium text-primary-600 hover:text-primary-700">
              Xem tất cả
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <Card>
            <CardContent className="p-0">
              {data.recentEnrollments.length > 0 ? (
                <div className="divide-y divide-border">
                  {data.recentEnrollments.map((enrollment) => {
                    const student = typeof enrollment.student === "string" ? null : enrollment.student;
                    const course = typeof enrollment.course === "string" ? null : enrollment.course;
                    return (
                      <div key={enrollment._id} className="flex items-center gap-4 p-4">
                        <Avatar src={student?.avatar} name={student?.name || "Học viên"} size="sm" />
                        <div className="min-w-0 flex-1">
                          <p className="truncate font-medium text-foreground">{student?.name || "Học viên"}</p>
                          <p className="truncate text-sm text-muted-foreground">{course?.title || "Khóa học"}</p>
                        </div>
                        <span className="whitespace-nowrap text-xs text-muted-foreground">
                          {new Date(enrollment.enrolledAt).toLocaleDateString("vi-VN")}
                        </span>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="p-8 text-center">
                  <Users className="mx-auto h-10 w-10 text-muted-foreground" />
                  <p className="mt-3 font-medium text-foreground">Chưa có học viên mới</p>
                  <p className="mt-1 text-sm text-muted-foreground">Khi có lượt ghi danh mới, danh sách này sẽ cập nhật tại đây.</p>
                </div>
              )}
            </CardContent>
          </Card>
        </section>

        <section>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-foreground">Khóa học của bạn</h2>
            <Link href="/teacher/courses" className="flex items-center gap-1 text-sm font-medium text-primary-600 hover:text-primary-700">
              Quản lý
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="space-y-4">
            {data.recentCourses.length > 0 ? (
              data.recentCourses.map((course) => (
                <Card key={course._id} className="overflow-hidden">
                  <div className="flex">
                    <div className="relative h-20 w-32 shrink-0">
                      <Image src={course.thumbnail} alt={course.title} fill className="object-cover" />
                    </div>
                    <CardContent className="flex-1 p-3">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <h3 className="truncate font-medium text-foreground">{course.title}</h3>
                            <Badge size="sm" className={statusColors[course.status]}>
                              {statusLabels[course.status]}
                            </Badge>
                          </div>
                          <div className="mt-1 flex items-center gap-3 text-xs text-muted-foreground">
                            <span className="flex items-center gap-1">
                              <Users className="h-3 w-3" />
                              {(course.enrolledCount ?? 0).toLocaleString("vi-VN")}
                            </span>
                            {(course.rating ?? 0) > 0 ? (
                              <span className="flex items-center gap-1">
                                <TrendingUp className="h-3 w-3" />
                                {(course.rating ?? 0).toFixed(1)}
                              </span>
                            ) : null}
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="font-semibold text-primary-600">{formatPrice(course.price)}</p>
                        </div>
                      </div>
                    </CardContent>
                  </div>
                </Card>
              ))
            ) : (
              <Card>
                <CardContent className="p-8 text-center">
                  <BookOpen className="mx-auto h-10 w-10 text-muted-foreground" />
                  <p className="mt-3 font-medium text-foreground">Bạn chưa có khóa học nào</p>
                  <p className="mt-1 text-sm text-muted-foreground">Hãy tạo khóa học đầu tiên để bắt đầu bán và theo dõi hiệu suất.</p>
                  <Link href="/teacher/courses/create" className="mt-4 inline-block">
                    <Button>Tạo khóa học</Button>
                  </Link>
                </CardContent>
              </Card>
            )}
          </div>
        </section>
      </div>

      <section>
        <h2 className="mb-4 text-lg font-semibold text-foreground">Thao tác nhanh</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Link href="/teacher/courses/create">
            <Card className="cursor-pointer transition-all hover:border-primary-200 hover:shadow-lg">
              <CardContent className="flex flex-col items-center justify-center py-6">
                <div className="rounded-full bg-primary-100 p-4">
                  <Plus className="h-6 w-6 text-primary-600" />
                </div>
                <p className="mt-3 font-medium text-foreground">Tạo khóa học</p>
                <p className="mt-1 text-center text-xs text-muted-foreground">Tạo khóa học mới</p>
              </CardContent>
            </Card>
          </Link>

          <Link href="/teacher/courses">
            <Card className="cursor-pointer transition-all hover:border-primary-200 hover:shadow-lg">
              <CardContent className="flex flex-col items-center justify-center py-6">
                <div className="rounded-full bg-secondary-100 p-4">
                  <Edit className="h-6 w-6 text-secondary-600" />
                </div>
                <p className="mt-3 font-medium text-foreground">Chỉnh sửa khóa học</p>
                <p className="mt-1 text-center text-xs text-muted-foreground">Cập nhật nội dung</p>
              </CardContent>
            </Card>
          </Link>

          <Link href="/teacher/analytics">
            <Card className="cursor-pointer transition-all hover:border-primary-200 hover:shadow-lg">
              <CardContent className="flex flex-col items-center justify-center py-6">
                <div className="rounded-full bg-success-light p-4">
                  <BarChart3 className="h-6 w-6 text-success" />
                </div>
                <p className="mt-3 font-medium text-foreground">Xem thống kê</p>
                <p className="mt-1 text-center text-xs text-muted-foreground">Phân tích hiệu suất</p>
              </CardContent>
            </Card>
          </Link>

          <Link href="/teacher/students">
            <Card className="cursor-pointer transition-all hover:border-primary-200 hover:shadow-lg">
              <CardContent className="flex flex-col items-center justify-center py-6">
                <div className="rounded-full bg-warning-light p-4">
                  <Users className="h-6 w-6 text-warning" />
                </div>
                <p className="mt-3 font-medium text-foreground">Quản lý học viên</p>
                <p className="mt-1 text-center text-xs text-muted-foreground">Theo dõi tiến độ</p>
              </CardContent>
            </Card>
          </Link>
        </div>
      </section>
    </div>
  );
}
