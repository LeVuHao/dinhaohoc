"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Select } from "@/components/ui/Select";
import {
  Users,
  BookOpen,
  DollarSign,
  TrendingUp,
  Eye,
  Clock,
  Star,
  ArrowUpRight,
  ArrowDownRight,
  Calendar,
  BarChart3,
} from "lucide-react";

const timeRanges = [
  { value: "7d", label: "7 ngày qua" },
  { value: "30d", label: "30 ngày qua" },
  { value: "90d", label: "90 ngày qua" },
  { value: "1y", label: "1 năm qua" },
];

const mockOverviewStats = {
  totalStudents: 3900,
  studentsChange: 12.5,
  totalRevenue: 4443600000,
  revenueChange: 8.3,
  totalViews: 125000,
  viewsChange: 15.2,
  avgRating: 4.85,
  ratingChange: 0.1,
};

const mockRevenueData = [
  { month: "T1", revenue: 450000000 },
  { month: "T2", revenue: 520000000 },
  { month: "T3", revenue: 480000000 },
  { month: "T4", revenue: 610000000 },
  { month: "T5", revenue: 580000000 },
  { month: "T6", revenue: 720000000 },
];

const mockTopCourses = [
  {
    _id: "1",
    title: "IELTS 7.0 Complete Course",
    students: 2340,
    revenue: 3041160000,
    rating: 4.8,
    trend: 15.2,
  },
  {
    _id: "2",
    title: "IELTS Speaking",
    students: 1560,
    revenue: 1402440000,
    rating: 4.9,
    trend: 8.5,
  },
];

const mockRecentEnrollments = [
  { id: "1", studentName: "Nguyễn Văn A", course: "IELTS 7.0", date: "2 giờ trước" },
  { id: "2", studentName: "Trần Thị B", course: "IELTS Speaking", date: "3 giờ trước" },
  { id: "3", studentName: "Lê Văn C", course: "IELTS 7.0", date: "5 giờ trước" },
  { id: "4", studentName: "Phạm Thị D", course: "IELTS Speaking", date: "6 giờ trước" },
  { id: "5", studentName: "Hoàng Văn E", course: "IELTS 7.0", date: "8 giờ trước" },
];

const mockRatingDistribution = [
  { stars: 5, count: 456, percentage: 78 },
  { stars: 4, count: 98, percentage: 17 },
  { stars: 3, count: 23, percentage: 4 },
  { stars: 2, count: 8, percentage: 1 },
  { stars: 1, count: 2, percentage: 0 },
];

export default function TeacherAnalyticsPage() {
  const [timeRange, setTimeRange] = useState("30d");

  const maxRevenue = Math.max(...mockRevenueData.map((d) => d.revenue));

  return (
    <div className="min-h-screen bg-surface py-8">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Thống kê</h1>
            <p className="mt-2 text-muted-foreground">
              Theo dõi hiệu suất và phân tích dữ liệu khóa học
            </p>
          </div>
          <Select
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value)}
            options={timeRanges}
            className="w-40"
          />
        </div>

        {/* Overview Stats */}
        <div className="mb-8 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary-100">
                <Users className="h-6 w-6 text-primary-600" />
              </div>
              <div className={`flex items-center gap-1 text-sm ${mockOverviewStats.studentsChange >= 0 ? "text-success" : "text-error"}`}>
                {mockOverviewStats.studentsChange >= 0 ? (
                  <ArrowUpRight className="h-4 w-4" />
                ) : (
                  <ArrowDownRight className="h-4 w-4" />
                )}
                {Math.abs(mockOverviewStats.studentsChange)}%
              </div>
            </div>
            <div className="mt-4">
              <p className="text-3xl font-bold text-foreground">
                {mockOverviewStats.totalStudents.toLocaleString()}
              </p>
              <p className="text-sm text-muted-foreground">Tổng học viên</p>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-success-light">
                <DollarSign className="h-6 w-6 text-success" />
              </div>
              <div className={`flex items-center gap-1 text-sm ${mockOverviewStats.revenueChange >= 0 ? "text-success" : "text-error"}`}>
                {mockOverviewStats.revenueChange >= 0 ? (
                  <ArrowUpRight className="h-4 w-4" />
                ) : (
                  <ArrowDownRight className="h-4 w-4" />
                )}
                {Math.abs(mockOverviewStats.revenueChange)}%
              </div>
            </div>
            <div className="mt-4">
              <p className="text-3xl font-bold text-foreground">
                {(mockOverviewStats.totalRevenue / 1000000).toFixed(0)}M
              </p>
              <p className="text-sm text-muted-foreground">Doanh thu (VNĐ)</p>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-secondary-100">
                <Eye className="h-6 w-6 text-secondary-600" />
              </div>
              <div className={`flex items-center gap-1 text-sm ${mockOverviewStats.viewsChange >= 0 ? "text-success" : "text-error"}`}>
                {mockOverviewStats.viewsChange >= 0 ? (
                  <ArrowUpRight className="h-4 w-4" />
                ) : (
                  <ArrowDownRight className="h-4 w-4" />
                )}
                {Math.abs(mockOverviewStats.viewsChange)}%
              </div>
            </div>
            <div className="mt-4">
              <p className="text-3xl font-bold text-foreground">
                {mockOverviewStats.totalViews.toLocaleString()}
              </p>
              <p className="text-sm text-muted-foreground">Lượt xem</p>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-warning-light">
                <Star className="h-6 w-6 text-warning" />
              </div>
              <div className={`flex items-center gap-1 text-sm ${mockOverviewStats.ratingChange >= 0 ? "text-success" : "text-error"}`}>
                {mockOverviewStats.ratingChange >= 0 ? (
                  <ArrowUpRight className="h-4 w-4" />
                ) : (
                  <ArrowDownRight className="h-4 w-4" />
                )}
                {Math.abs(mockOverviewStats.ratingChange)}
              </div>
            </div>
            <div className="mt-4">
              <p className="text-3xl font-bold text-foreground">
                {mockOverviewStats.avgRating.toFixed(2)}
              </p>
              <p className="text-sm text-muted-foreground">Đánh giá trung bình</p>
            </div>
          </Card>
        </div>

        {/* Charts Row */}
        <div className="mb-8 grid gap-6 lg:grid-cols-2">
          {/* Revenue Chart */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-primary-600" />
                Doanh thu theo tháng
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {mockRevenueData.map((data) => (
                  <div key={data.month} className="flex items-center gap-4">
                    <span className="w-8 text-sm font-medium text-muted-foreground">{data.month}</span>
                    <div className="flex-1 h-8 bg-surface rounded-lg overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-primary-500 to-secondary-500 rounded-lg transition-all duration-500"
                        style={{ width: `${(data.revenue / maxRevenue) * 100}%` }}
                      />
                    </div>
                    <span className="w-20 text-sm font-medium text-foreground text-right">
                      {(data.revenue / 1000000).toFixed(0)}M
                    </span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Rating Distribution */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Star className="h-5 w-5 text-warning" />
                Phân bố đánh giá
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {mockRatingDistribution.map((rating) => (
                  <div key={rating.stars} className="flex items-center gap-3">
                    <span className="flex items-center gap-1 w-16 text-sm">
                      {rating.stars}
                      <Star className="h-4 w-4 fill-warning text-warning" />
                    </span>
                    <div className="flex-1 h-3 bg-surface rounded-full overflow-hidden">
                      <div
                        className="h-full bg-warning rounded-full transition-all duration-500"
                        style={{ width: `${rating.percentage}%` }}
                      />
                    </div>
                    <span className="w-20 text-sm text-muted-foreground text-right">
                      {rating.count} ({rating.percentage}%)
                    </span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Bottom Row */}
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Top Courses */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BookOpen className="h-5 w-5 text-primary-600" />
                Khóa học nổi bật
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {mockTopCourses.map((course, index) => (
                  <div key={course._id} className="flex items-center gap-4">
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary-100 text-sm font-bold text-primary-600">
                      {index + 1}
                    </span>
                    <div className="flex-1">
                      <p className="font-medium text-foreground">{course.title}</p>
                      <p className="text-sm text-muted-foreground">
                        {course.students.toLocaleString()} học viên • {(course.revenue / 1000000).toFixed(0)}M VNĐ
                      </p>
                    </div>
                    <div className={`flex items-center gap-1 text-sm ${course.trend >= 0 ? "text-success" : "text-error"}`}>
                      {course.trend >= 0 ? <ArrowUpRight className="h-4 w-4" /> : <ArrowDownRight className="h-4 w-4" />}
                      {Math.abs(course.trend)}%
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Recent Enrollments */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="h-5 w-5 text-secondary-600" />
                Đăng ký gần đây
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {mockRecentEnrollments.map((enrollment) => (
                  <div key={enrollment.id} className="flex items-center gap-4">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-primary-500 to-secondary-500 text-sm font-bold text-white">
                      {enrollment.studentName.split(" ").pop()?.charAt(0)}
                    </div>
                    <div className="flex-1">
                      <p className="font-medium text-foreground">{enrollment.studentName}</p>
                      <p className="text-sm text-muted-foreground">{enrollment.course}</p>
                    </div>
                    <span className="text-sm text-muted-foreground">{enrollment.date}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
