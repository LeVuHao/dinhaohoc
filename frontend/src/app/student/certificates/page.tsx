"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Input } from "@/components/ui/Input";
import {
  Search,
  Award,
  Download,
  Share2,
  Calendar,
  BookOpen,
  CheckCircle,
  ExternalLink,
} from "lucide-react";

const mockCertificates = [
  {
    _id: "1",
    title: "Chứng chỉ hoàn thành khóa học Tiếng Anh Giao Tiếp",
    course: "Tiếng Anh Giao Tiếp Cho Người Mới Bắt Đầu",
    studentName: "Nguyễn Văn A",
    issueDate: "2024-03-15",
    expiryDate: "2027-03-15",
    certificateId: "DH-2024-001234",
    score: 95,
    thumbnail: "https://images.unsplash.com/photo-1543269865-cbf427effbad?w=400&h=300&fit=crop",
    status: "valid",
  },
  {
    _id: "2",
    title: "Chứng chỉ hoàn thành khóa học IELTS Foundation",
    course: "IELTS Foundation Course",
    studentName: "Nguyễn Văn A",
    issueDate: "2024-01-20",
    expiryDate: "2027-01-20",
    certificateId: "DH-2024-000891",
    score: 88,
    thumbnail: "https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=400&h=300&fit=crop",
    status: "valid",
  },
];

const statusConfig = {
  valid: { label: "Còn hạn", color: "bg-success text-white", icon: CheckCircle },
  expiring: { label: "Sắp hết hạn", color: "bg-warning text-white", icon: Calendar },
  expired: { label: "Đã hết hạn", color: "bg-error text-white", icon: Calendar },
};

export default function CertificatesPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");

  const filteredCertificates = mockCertificates.filter((cert) => {
    if (filterStatus !== "all" && cert.status !== filterStatus) return false;
    if (searchQuery && !cert.title.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    return true;
  });

  const handleDownload = (certId: string) => {
    console.log("Download certificate:", certId);
  };

  const handleShare = (certId: string) => {
    console.log("Share certificate:", certId);
  };

  return (
    <div className="min-h-screen bg-surface py-8">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground">Chứng chỉ của tôi</h1>
          <p className="mt-2 text-muted-foreground">
            Xem và tải về các chứng chỉ hoàn thành khóa học
          </p>
        </div>

        {/* Stats */}
        <div className="mb-8 grid grid-cols-2 gap-4 md:grid-cols-4">
          <Card className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary-100">
                <Award className="h-6 w-6 text-primary-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">{mockCertificates.length}</p>
                <p className="text-sm text-muted-foreground">Tổng chứng chỉ</p>
              </div>
            </div>
          </Card>
          <Card className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-success-light">
                <CheckCircle className="h-6 w-6 text-success" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">
                  {mockCertificates.filter((c) => c.status === "valid").length}
                </p>
                <p className="text-sm text-muted-foreground">Còn hạn</p>
              </div>
            </div>
          </Card>
          <Card className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-warning-light">
                <Calendar className="h-6 w-6 text-warning" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">
                  {mockCertificates.filter((c) => c.status === "expiring").length}
                </p>
                <p className="text-sm text-muted-foreground">Sắp hết hạn</p>
              </div>
            </div>
          </Card>
          <Card className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-accent-100">
                <BookOpen className="h-6 w-6 text-accent-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">95%</p>
                <p className="text-sm text-muted-foreground">Điểm trung bình</p>
              </div>
            </div>
          </Card>
        </div>

        {/* Search & Filter */}
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full sm:w-80">
            <Input
              placeholder="Tìm kiếm chứng chỉ..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              leftIcon={<Search className="h-4 w-4" />}
            />
          </div>
          <div className="flex gap-2">
            {["all", "valid", "expiring", "expired"].map((status) => (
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

        {/* Certificate List */}
        {filteredCertificates.length === 0 ? (
          <Card className="p-12 text-center">
            <Award className="mx-auto h-12 w-12 text-muted-foreground" />
            <h3 className="mt-4 text-lg font-semibold text-foreground">Không có chứng chỉ</h3>
            <p className="mt-2 text-muted-foreground">
              {searchQuery
                ? "Không tìm thấy chứng chỉ phù hợp"
                : "Bạn chưa có chứng chỉ nào. Hoàn thành khóa học để nhận chứng chỉ!"}
            </p>
            <Link href="/courses" className="mt-6 inline-block">
              <Button>Khám phá khóa học</Button>
            </Link>
          </Card>
        ) : (
          <div className="grid gap-6 md:grid-cols-2">
            {filteredCertificates.map((cert) => {
              const StatusIcon = statusConfig[cert.status as keyof typeof statusConfig].icon;
              return (
                <Card key={cert._id} className="overflow-hidden">
                  {/* Certificate Preview */}
                  <div className="relative bg-gradient-to-br from-primary-50 to-secondary-50 p-6">
                    <div className="rounded-lg border-2 border-primary-200 bg-white p-6 text-center shadow-sm">
                      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-primary-500 to-secondary-500">
                        <Award className="h-8 w-8 text-white" />
                      </div>
                      <h3 className="mt-4 text-lg font-bold text-foreground">CHỨNG CHỈ HOÀN THÀNH</h3>
                      <p className="mt-2 text-sm text-muted-foreground">{cert.title}</p>
                      <div className="mt-4 border-t border-dashed border-gray-200 pt-4">
                        <p className="text-sm text-muted-foreground">Học viên</p>
                        <p className="font-semibold text-foreground">{cert.studentName}</p>
                      </div>
                    </div>
                    <Badge className={`absolute right-4 top-4 ${statusConfig[cert.status].color}`}>
                      <StatusIcon className="mr-1 h-3 w-3" />
                      {statusConfig[cert.status].label}
                    </Badge>
                  </div>

                  <CardContent className="p-4">
                    <div className="mb-4 grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <p className="text-muted-foreground">Khóa học</p>
                        <p className="font-medium text-foreground">{cert.course}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Mã chứng chỉ</p>
                        <p className="font-mono text-foreground">{cert.certificateId}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Ngày cấp</p>
                        <p className="font-medium text-foreground">
                          {new Date(cert.issueDate).toLocaleDateString("vi-VN")}
                        </p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Điểm số</p>
                        <p className="font-bold text-primary-600">{cert.score}/100</p>
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <Button
                        className="flex-1"
                        size="sm"
                        onClick={() => handleDownload(cert._id)}
                        leftIcon={<Download className="h-4 w-4" />}
                      >
                        Tải về
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleShare(cert._id)}
                        leftIcon={<Share2 className="h-4 w-4" />}
                      >
                        Chia sẻ
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="text-muted-foreground"
                      >
                        <ExternalLink className="h-4 w-4" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
