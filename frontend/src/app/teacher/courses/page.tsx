"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Input } from "@/components/ui/Input";
import {
  Search,
  Plus,
  Edit,
  Eye,
  Users,
  Star,
  MoreVertical,
  BarChart,
  BookOpen,
  DollarSign,
  TrendingUp,
} from "lucide-react";

const mockTeacherCourses = [
  {
    _id: "1",
    title: "IELTS 7.0 Complete Course - Chiến lược luyện thi hiệu quả",
    thumbnail: "https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=400&h=300&fit=crop",
    status: "published",
    price: 1299000,
    enrolledCount: 2340,
    rating: 4.8,
    reviewCount: 456,
    totalLessons: 120,
    createdAt: "2024-01-15",
    revenue: 3041160000,
  },
  {
    _id: "2",
    title: "IELTS Speaking - Nói lưu loát từ band 5.5 lên 8.0",
    thumbnail: "https://images.unsplash.com/photo-1573164713714-d95e436ab8d6?w=400&h=300&fit=crop",
    status: "published",
    price: 899000,
    enrolledCount: 1560,
    rating: 4.9,
    reviewCount: 234,
    totalLessons: 40,
    createdAt: "2024-02-01",
    revenue: 1402440000,
  },
  {
    _id: "3",
    title: "IELTS Writing - Cải thiện kỹ năng viết",
    thumbnail: "https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?w=400&h=300&fit=crop",
    status: "draft",
    price: 799000,
    enrolledCount: 0,
    rating: 0,
    reviewCount: 0,
    totalLessons: 35,
    createdAt: "2024-03-01",
    revenue: 0,
  },
  {
    _id: "4",
    title: "IELTS Listening - Luyện nghe hiệu quả",
    thumbnail: "https://images.unsplash.com/photo-1478737270239-2f02b77fc618?w=400&h=300&fit=crop",
    status: "pending",
    price: 699000,
    enrolledCount: 0,
    rating: 0,
    reviewCount: 0,
    totalLessons: 50,
    createdAt: "2024-03-10",
    revenue: 0,
  },
];

const statusConfig = {
  published: { label: "Đã xuất bản", color: "bg-success text-white" },
  draft: { label: "Bản nháp", color: "bg-muted text-white" },
  pending: { label: "Chờ duyệt", color: "bg-warning text-white" },
  rejected: { label: "Bị từ chối", color: "bg-error text-white" },
};

export default function TeacherCoursesPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");

  const filteredCourses = mockTeacherCourses.filter((course) => {
    if (filterStatus !== "all" && course.status !== filterStatus) return false;
    if (searchQuery && !course.title.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    return true;
  });

  const totalRevenue = mockTeacherCourses.reduce((sum, c) => sum + c.revenue, 0);
  const totalStudents = mockTeacherCourses.reduce((sum, c) => sum + c.enrolledCount, 0);
  const publishedCourses = mockTeacherCourses.filter((c) => c.status === "published").length;

  return (
    <div className="min-h-screen bg-surface py-8">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Quản lý khóa học</h1>
            <p className="mt-2 text-muted-foreground">
              Theo dõi và quản lý các khóa học của bạn
            </p>
          </div>
          <Link href="/teacher/courses/create">
            <Button leftIcon={<Plus className="h-4 w-4" />}>Tạo khóa học mới</Button>
          </Link>
        </div>

        {/* Stats */}
        <div className="mb-8 grid gap-4 md:grid-cols-4">
          <Card className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary-100">
                <BookOpen className="h-6 w-6 text-primary-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">{mockTeacherCourses.length}</p>
                <p className="text-sm text-muted-foreground">Tổng khóa học</p>
              </div>
            </div>
          </Card>
          <Card className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-success-light">
                <TrendingUp className="h-6 w-6 text-success" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">{publishedCourses}</p>
                <p className="text-sm text-muted-foreground">Đã xuất bản</p>
              </div>
            </div>
          </Card>
          <Card className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-secondary-100">
                <Users className="h-6 w-6 text-secondary-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">{totalStudents.toLocaleString()}</p>
                <p className="text-sm text-muted-foreground">Học viên</p>
              </div>
            </div>
          </Card>
          <Card className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-accent-100">
                <DollarSign className="h-6 w-6 text-accent-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">
                  {(totalRevenue / 1000000).toFixed(0)}M
                </p>
                <p className="text-sm text-muted-foreground">Doanh thu (VNĐ)</p>
              </div>
            </div>
          </Card>
        </div>

        {/* Search & Filter */}
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full sm:w-80">
            <Input
              placeholder="Tìm kiếm khóa học..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              leftIcon={<Search className="h-4 w-4" />}
            />
          </div>
          <div className="flex gap-2 flex-wrap">
            {["all", "published", "draft", "pending"].map((status) => (
              <Button
                key={status}
                variant={filterStatus === status ? "default" : "outline"}
                size="sm"
                onClick={() => setFilterStatus(status)}
              >
                {status === "all" ? "Tất cả" : statusConfig[status as keyof typeof statusConfig].label}
              </Button>
            ))}
          </div>
        </div>

        {/* Course List */}
        {filteredCourses.length === 0 ? (
          <Card className="p-12 text-center">
            <BookOpen className="mx-auto h-12 w-12 text-muted-foreground" />
            <h3 className="mt-4 text-lg font-semibold text-foreground">Không có khóa học</h3>
            <p className="mt-2 text-muted-foreground">
              {searchQuery ? "Không tìm thấy khóa học phù hợp" : "Bạn chưa tạo khóa học nào"}
            </p>
            <Link href="/teacher/courses/create" className="mt-6 inline-block">
              <Button>Tạo khóa học đầu tiên</Button>
            </Link>
          </Card>
        ) : (
          <div className="space-y-4">
            {filteredCourses.map((course) => (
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
                        <Badge className={statusConfig[course.status].color}>
                          {statusConfig[course.status].label}
                        </Badge>
                        <span className="text-sm text-muted-foreground">
                          {new Date(course.createdAt).toLocaleDateString("vi-VN")}
                        </span>
                      </div>
                      <h3 className="mt-2 font-semibold text-foreground">{course.title}</h3>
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
                        <span className="flex items-center gap-1">
                          <DollarSign className="h-4 w-4" />
                          {(course.revenue / 1000000).toFixed(0)}M VNĐ
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Link href={`/courses/${course._id}`}>
                        <Button variant="outline" size="sm" leftIcon={<Eye className="h-4 w-4" />}>
                          Xem
                        </Button>
                      </Link>
                      <Link href={`/teacher/courses/${course._id}/edit`}>
                        <Button variant="outline" size="sm" leftIcon={<Edit className="h-4 w-4" />}>
                          Sửa
                        </Button>
                      </Link>
                      <Link href={`/teacher/courses/${course._id}/students`}>
                        <Button variant="outline" size="sm" leftIcon={<Users className="h-4 w-4" />}>
                          Học viên
                        </Button>
                      </Link>
                      <Link href={`/teacher/courses/${course._id}/analytics`}>
                        <Button variant="outline" size="sm" leftIcon={<BarChart className="h-4 w-4" />}>
                          Thống kê
                        </Button>
                      </Link>
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
