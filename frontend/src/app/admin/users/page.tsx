"use client";

import { useState } from "react";
import { Card, CardContent } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import {
  Search,
  UserPlus,
  Download,
  MoreVertical,
  Mail,
  Shield,
  BookOpen,
  GraduationCap,
  Edit,
  Trash2,
  Eye,
  CheckCircle,
  XCircle,
} from "lucide-react";

const mockUsers = [
  {
    _id: "1",
    name: "Nguyễn Văn Minh",
    email: "minh.nguyen@example.com",
    avatar: null,
    role: "teacher",
    status: "active",
    createdAt: "2024-01-15",
    courses: 3,
    students: 3900,
  },
  {
    _id: "2",
    name: "Trần Thị Lan",
    email: "lan.tran@example.com",
    avatar: null,
    role: "teacher",
    status: "active",
    createdAt: "2024-02-10",
    courses: 2,
    students: 1560,
  },
  {
    _id: "3",
    name: "Lê Hoàng Nam",
    email: "nam.le@example.com",
    avatar: null,
    role: "teacher",
    status: "inactive",
    createdAt: "2024-01-20",
    courses: 1,
    students: 890,
  },
  {
    _id: "4",
    name: "Phạm Đức Anh",
    email: "anh.pham@example.com",
    avatar: null,
    role: "student",
    status: "active",
    createdAt: "2024-03-05",
    courses: 0,
    students: 0,
  },
  {
    _id: "5",
    name: "Admin User",
    email: "admin@dinhaohoc.com",
    avatar: null,
    role: "admin",
    status: "active",
    createdAt: "2024-01-01",
    courses: 0,
    students: 0,
  },
];

const roleConfig = {
  admin: { label: "Quản trị", color: "bg-error text-white", icon: Shield },
  teacher: { label: "Giảng viên", color: "bg-primary-600 text-white", icon: BookOpen },
  student: { label: "Học viên", color: "bg-secondary-600 text-white", icon: GraduationCap },
};

const statusConfig = {
  active: { label: "Hoạt động", color: "bg-success text-white" },
  inactive: { label: "Không hoạt động", color: "bg-muted text-white" },
  banned: { label: "Bị cấm", color: "bg-error text-white" },
};

const filterOptions = [
  { value: "all", label: "Tất cả vai trò" },
  { value: "admin", label: "Quản trị viên" },
  { value: "teacher", label: "Giảng viên" },
  { value: "student", label: "Học viên" },
];

const statusOptions = [
  { value: "all", label: "Tất cả trạng thái" },
  { value: "active", label: "Hoạt động" },
  { value: "inactive", label: "Không hoạt động" },
  { value: "banned", label: "Bị cấm" },
];

export default function AdminUsersPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [filterRole, setFilterRole] = useState("all");
  const [filterStatus, setFilterStatus] = useState("all");

  const filteredUsers = mockUsers.filter((user) => {
    if (filterRole !== "all" && user.role !== filterRole) return false;
    if (filterStatus !== "all" && user.status !== filterStatus) return false;
    if (searchQuery && !user.name.toLowerCase().includes(searchQuery.toLowerCase()) &&
        !user.email.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    return true;
  });

  const stats = {
    total: mockUsers.length,
    admins: mockUsers.filter((u) => u.role === "admin").length,
    teachers: mockUsers.filter((u) => u.role === "teacher").length,
    students: mockUsers.filter((u) => u.role === "student").length,
    active: mockUsers.filter((u) => u.status === "active").length,
  };

  return (
    <div className="min-h-screen bg-surface py-8">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Quản lý người dùng</h1>
            <p className="mt-2 text-muted-foreground">
              Quản lý tài khoản và phân quyền người dùng
            </p>
          </div>
          <Button leftIcon={<UserPlus className="h-4 w-4" />}>Thêm người dùng</Button>
        </div>

        {/* Stats */}
        <div className="mb-8 grid gap-4 md:grid-cols-5">
          <Card className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary-100">
                <GraduationCap className="h-6 w-6 text-primary-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">{stats.total}</p>
                <p className="text-sm text-muted-foreground">Tổng người dùng</p>
              </div>
            </div>
          </Card>
          <Card className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-error-light">
                <Shield className="h-6 w-6 text-error" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">{stats.admins}</p>
                <p className="text-sm text-muted-foreground">Quản trị</p>
              </div>
            </div>
          </Card>
          <Card className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-secondary-100">
                <BookOpen className="h-6 w-6 text-secondary-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">{stats.teachers}</p>
                <p className="text-sm text-muted-foreground">Giảng viên</p>
              </div>
            </div>
          </Card>
          <Card className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-warning-light">
                <GraduationCap className="h-6 w-6 text-warning" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">{stats.students}</p>
                <p className="text-sm text-muted-foreground">Học viên</p>
              </div>
            </div>
          </Card>
          <Card className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-success-light">
                <CheckCircle className="h-6 w-6 text-success" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">{stats.active}</p>
                <p className="text-sm text-muted-foreground">Hoạt động</p>
              </div>
            </div>
          </Card>
        </div>

        {/* Search & Filter */}
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-1 gap-4">
            <div className="relative flex-1 max-w-md">
              <Input
                placeholder="Tìm kiếm theo tên, email..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                leftIcon={<Search className="h-4 w-4" />}
              />
            </div>
            <Select
              value={filterRole}
              onChange={(e) => setFilterRole(e.target.value)}
              options={filterOptions}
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

        {/* User Table */}
        <Card>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">Người dùng</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">Vai trò</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">Trạng thái</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">Ngày tạo</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">Khóa học/Học viên</th>
                  <th className="px-4 py-3 text-right text-sm font-medium text-muted-foreground">Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map((user) => {
                  const RoleIcon = roleConfig[user.role as keyof typeof roleConfig].icon;
                  return (
                    <tr key={user._id} className="border-b border-border last:border-0 hover:bg-surface">
                      <td className="px-4 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-primary-500 to-secondary-500 text-sm font-bold text-white">
                            {user.name.split(" ").map((n) => n[0]).join("").slice(0, 2)}
                          </div>
                          <div>
                            <p className="font-medium text-foreground">{user.name}</p>
                            <p className="text-sm text-muted-foreground">{user.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <Badge className={roleConfig[user.role as keyof typeof roleConfig].color}>
                          <RoleIcon className="mr-1 h-3 w-3" />
                          {roleConfig[user.role as keyof typeof roleConfig].label}
                        </Badge>
                      </td>
                      <td className="px-4 py-4">
                        <Badge className={statusConfig[user.status as keyof typeof statusConfig].color}>
                          {statusConfig[user.status as keyof typeof statusConfig].label}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-sm text-muted-foreground">
                        {new Date(user.createdAt).toLocaleDateString("vi-VN")}
                      </td>
                      <td className="px-4 py-4 text-sm text-muted-foreground">
                        {user.role === "teacher" ? (
                          <span>{user.courses} khóa • {user.students.toLocaleString()} học viên</span>
                        ) : (
                          <span>—</span>
                        )}
                      </td>
                      <td className="px-4 py-4">
                        <div className="flex items-center justify-end gap-2">
                          <Button variant="ghost" size="icon" className="h-8 w-8">
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="icon" className="h-8 w-8">
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="icon" className="h-8 w-8 text-error hover:bg-error-light">
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {filteredUsers.length === 0 && (
            <div className="p-12 text-center">
              <GraduationCap className="mx-auto h-12 w-12 text-muted-foreground" />
              <h3 className="mt-4 text-lg font-semibold text-foreground">Không tìm thấy người dùng</h3>
              <p className="mt-2 text-muted-foreground">Không có người dùng nào phù hợp với điều kiện tìm kiếm</p>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
