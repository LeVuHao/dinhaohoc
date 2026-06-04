"use client";

import Link from "next/link";
import Image from "next/image";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Avatar } from "@/components/ui/Avatar";
import { Progress } from "@/components/ui/Progress";
import { useAuthStore } from "@/stores/auth";
import { formatPrice } from "@/lib/utils";
import {
  BookOpen,
  Clock,
  Award,
  TrendingUp,
  ArrowRight,
  Play,
  Calendar,
} from "lucide-react";
import type { Course, Enrollment } from "@/types";

// Mock data
const mockEnrollments: (Enrollment & { course: Course })[] = [
  {
    _id: "e1",
    student: "user1",
    course: {
      _id: "c1",
      title: "IELTS 7.0 Complete Course",
      slug: "ielts-70-complete",
      description: "Khóa học IELTS",
      thumbnail: "https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=300&h=200&fit=crop",
      price: 1299000,
      level: "intermediate",
      status: "published",
      category: { _id: "1", name: "IELTS", slug: "ielts" },
      instructor: { _id: "1", name: "Nguyễn Văn Minh" },
      enrolledCount: 2340,
      totalLessons: 120,
      rating: 4.8,
      reviewCount: 456,
      tags: [],
      requirements: [],
      benefits: [],
      chapters: [],
      createdAt: "2024-01-15",
      updatedAt: "2024-03-01",
    },
    progress: 65,
    completedLessons: ["l1", "l2", "l3", "l4", "l5", "l6", "l7"],
    enrolledAt: "2024-01-20",
    isActive: true,
  },
  {
    _id: "e2",
    student: "user1",
    course: {
      _id: "c2",
      title: "Tiếng Anh Giao Tiếp Cho Người Mới",
      slug: "english-conversation-beginners",
      description: "Khóa học giao tiếp",
      thumbnail: "https://images.unsplash.com/photo-1543269865-cbf427effbad?w=300&h=200&fit=crop",
      price: 699000,
      level: "beginner",
      status: "published",
      category: { _id: "2", name: "Giao tiếp", slug: "conversational" },
      instructor: { _id: "2", name: "Trần Thị Lan" },
      enrolledCount: 5670,
      totalLessons: 80,
      rating: 4.9,
      reviewCount: 890,
      tags: [],
      requirements: [],
      benefits: [],
      chapters: [],
      createdAt: "2024-02-10",
      updatedAt: "2024-03-05",
    },
    progress: 30,
    completedLessons: ["l1", "l2", "l3", "l4"],
    enrolledAt: "2024-02-15",
    isActive: true,
  },
];

const mockStats = [
  { label: "Khóa học đã đăng ký", value: 2, icon: BookOpen, color: "text-primary-600" },
  { label: "Đang học", value: 2, icon: Play, color: "text-warning" },
  { label: "Hoàn thành", value: 0, icon: Award, color: "text-success" },
  { label: "Giờ học", value: 48, icon: Clock, color: "text-secondary-600" },
];

export default function StudentDashboard() {
  const user = useAuthStore((state) => state.user);

  return (
    <div className="space-y-8">
      {/* Welcome Section */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">
            Xin chào, {user?.name || "Học viên"}!
          </h1>
          <p className="mt-1 text-muted-foreground">
            Chào mừng bạn quay trở lại. Tiếp tục hành trình học tập của bạn nhé.
          </p>
        </div>
        <Link href="/courses">
          <Button className="gap-2">
            Khám phá khóa học
            <ArrowRight className="h-4 w-4" />
          </Button>
        </Link>
      </div>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {mockStats.map((stat) => (
          <Card key={stat.label}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">{stat.label}</p>
                  <p className="mt-1 text-3xl font-bold text-foreground">{stat.value}</p>
                </div>
                <div className={`rounded-full bg-surface-2 p-3 ${stat.color}`}>
                  <stat.icon className="h-6 w-6" />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Continue Learning */}
      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-foreground">Tiếp tục học</h2>
          <Link
            href="/student/my-courses"
            className="text-sm font-medium text-primary-600 hover:text-primary-700"
          >
            Xem tất cả
          </Link>
        </div>

        {mockEnrollments.length > 0 ? (
          <div className="grid gap-6 md:grid-cols-2">
            {mockEnrollments.map((enrollment) => (
              <Card key={enrollment._id} className="overflow-hidden hover:shadow-lg transition-shadow">
                <div className="flex flex-col sm:flex-row">
                  <div className="relative h-32 w-full sm:h-auto sm:w-48 shrink-0">
                    <Image
                      src={enrollment.course.thumbnail}
                      alt={enrollment.course.title}
                      fill
                      className="object-cover"
                    />
                    <div className="absolute inset-0 flex items-center justify-center bg-black/30 opacity-0 hover:opacity-100 transition-opacity">
                      <Link href={`/student/learn/${enrollment.course._id}/${enrollment.completedLessons[enrollment.completedLessons.length - 1] || "l1"}`}>
                        <Button size="icon" variant="secondary" className="rounded-full">
                          <Play className="h-6 w-6" />
                        </Button>
                      </Link>
                    </div>
                  </div>
                  <CardContent className="flex-1 p-4">
                    <Badge variant="secondary" size="sm" className="mb-2">
                      {typeof enrollment.course.category === 'string' ? enrollment.course.category : enrollment.course.category.name}
                    </Badge>
                    <h3 className="font-semibold text-foreground line-clamp-1">
                      {enrollment.course.title}
                    </h3>
                    <div className="mt-2 flex items-center gap-2 text-sm text-muted-foreground">
                      <Avatar
                        src={(enrollment.course.instructor as { avatar?: string })?.avatar}
                        name={(enrollment.course.instructor as { name?: string })?.name}
                        size="xs"
                      />
                      <span>{(enrollment.course.instructor as { name?: string })?.name}</span>
                    </div>

                    {/* Progress */}
                    <div className="mt-4">
                      <div className="flex items-center justify-between text-sm mb-1">
                        <span className="text-muted-foreground">Tiến độ</span>
                        <span className="font-medium text-primary-600">{enrollment.progress}%</span>
                      </div>
                      <div className="h-2 rounded-full bg-surface-2">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-primary-500 to-secondary-500 transition-all"
                          style={{ width: `${enrollment.progress}%` }}
                        />
                      </div>
                    </div>

                    <Link
                      href={`/student/learn/${enrollment.course._id}/${enrollment.completedLessons[enrollment.completedLessons.length - 1] || "l1"}`}
                      className="mt-4 block"
                    >
                      <Button variant="outline" size="sm" className="w-full gap-2">
                        <Play className="h-4 w-4" />
                        Tiếp tục học
                      </Button>
                    </Link>
                  </CardContent>
                </div>
              </Card>
            ))}
          </div>
        ) : (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <BookOpen className="h-12 w-12 text-muted-foreground/50" />
              <p className="mt-4 text-lg font-medium text-muted-foreground">
                Bạn chưa có khóa học nào
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                Hãy đăng ký khóa học để bắt đầu học tập
              </p>
              <Link href="/courses" className="mt-4">
                <Button className="gap-2">
                  Khám phá khóa học
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </CardContent>
          </Card>
        )}
      </section>

      {/* Recent Activity */}
      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-foreground">Hoạt động gần đây</h2>
        </div>

        <Card>
          <CardContent className="divide-y divide-border p-0">
            {[
              { title: "Hoàn thành bài học", desc: "IELTS 7.0 - Chiến lược nghe phần 1", time: "2 giờ trước", icon: BookOpen },
              { title: "Bắt đầu khóa học", desc: "Tiếng Anh Giao Tiếp Cho Người Mới", time: "3 ngày trước", icon: Play },
              { title: "Đăng ký khóa học", desc: "IELTS 7.0 Complete Course", time: "1 tuần trước", icon: Calendar },
            ].map((activity, index) => (
              <div key={index} className="flex items-center gap-4 p-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary-100">
                  <activity.icon className="h-5 w-5 text-primary-600" />
                </div>
                <div className="flex-1">
                  <p className="font-medium text-foreground">{activity.title}</p>
                  <p className="text-sm text-muted-foreground">{activity.desc}</p>
                </div>
                <span className="text-sm text-muted-foreground">{activity.time}</span>
              </div>
            ))}
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
