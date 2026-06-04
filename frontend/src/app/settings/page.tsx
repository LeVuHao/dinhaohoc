"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { useAuthStore } from "@/stores/auth";
import {
  User,
  Mail,
  Lock,
  Bell,
  Shield,
  CreditCard,
  Globe,
  Smartphone,
  Eye,
  EyeOff,
  Save,
  Upload,
} from "lucide-react";

const tabs = [
  { id: "profile", label: "Hồ sơ", icon: User },
  { id: "account", label: "Tài khoản", icon: Shield },
  { id: "notifications", label: "Thông báo", icon: Bell },
  { id: "billing", label: "Thanh toán", icon: CreditCard },
  { id: "security", label: "Bảo mật", icon: Lock },
];

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState("profile");
  const { user } = useAuthStore();

  return (
    <div className="min-h-screen bg-surface py-8">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground">Cài đặt</h1>
          <p className="mt-2 text-muted-foreground">
            Quản lý tài khoản và cài đặt của bạn
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-4">
          {/* Sidebar */}
          <Card className="h-fit">
            <CardContent className="p-4">
              <nav className="space-y-1">
                {tabs.map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                      activeTab === tab.id
                        ? "bg-primary-50 text-primary-600"
                        : "text-muted-foreground hover:bg-surface hover:text-foreground"
                    }`}
                  >
                    <tab.icon className="h-5 w-5" />
                    {tab.label}
                  </button>
                ))}
              </nav>
            </CardContent>
          </Card>

          {/* Content */}
          <div className="lg:col-span-3">
            {activeTab === "profile" && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <User className="h-5 w-5 text-primary-600" />
                    Hồ sơ cá nhân
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Avatar */}
                  <div className="flex items-center gap-6">
                    <Avatar
                      src={user?.avatar}
                      name={user?.name || "User"}
                      size="lg"
                    />
                    <div>
                      <Button variant="outline" size="sm" leftIcon={<Upload className="h-4 w-4" />}>
                        Đổi ảnh
                      </Button>
                      <p className="mt-2 text-xs text-muted-foreground">JPG, PNG. Tối đa 2MB</p>
                    </div>
                  </div>

                  {/* Form */}
                  <div className="grid gap-4 md:grid-cols-2">
                    <Input
                      label="Họ và tên"
                      defaultValue={user?.name || "Nguyễn Văn A"}
                      placeholder="Nhập họ và tên"
                    />
                    <Input
                      label="Số điện thoại"
                      type="tel"
                      defaultValue="0912345678"
                      placeholder="Nhập số điện thoại"
                    />
                    <Input
                      label="Email"
                      type="email"
                      defaultValue={user?.email || "user@example.com"}
                      placeholder="Nhập email"
                      disabled
                    />
                    <Input
                      label="Ngày sinh"
                      type="date"
                      defaultValue="2000-01-01"
                    />
                    <div>
                      <label className="mb-1.5 block text-sm font-medium text-foreground">
                        Giới tính
                      </label>
                      <select className="h-10 w-full rounded-lg border border-border bg-background px-3 text-sm">
                        <option>Nam</option>
                        <option>Nữ</option>
                        <option>Khác</option>
                      </select>
                    </div>
                    <div>
                      <label className="mb-1.5 block text-sm font-medium text-foreground">
                        Quốc gia
                      </label>
                      <select className="h-10 w-full rounded-lg border border-border bg-background px-3 text-sm">
                        <option>Việt Nam</option>
                        <option>Khác</option>
                      </select>
                    </div>
                  </div>

                  <div className="flex justify-end">
                    <Button leftIcon={<Save className="h-4 w-4" />}>Lưu thay đổi</Button>
                  </div>
                </CardContent>
              </Card>
            )}

            {activeTab === "account" && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Shield className="h-5 w-5 text-primary-600" />
                    Cài đặt tài khoản
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="flex items-center justify-between p-4 rounded-lg border border-border">
                    <div>
                      <p className="font-medium text-foreground">Trạng thái tài khoản</p>
                      <p className="text-sm text-muted-foreground">Tài khoản của bạn đang hoạt động</p>
                    </div>
                    <Badge className="bg-success">Đã xác minh</Badge>
                  </div>

                  <div className="flex items-center justify-between p-4 rounded-lg border border-border">
                    <div>
                      <p className="font-medium text-foreground">Vai trò</p>
                      <p className="text-sm text-muted-foreground">Học viên</p>
                    </div>
                    <Badge variant="primary-light">Học viên</Badge>
                  </div>

                  <div className="flex items-center justify-between p-4 rounded-lg border border-border">
                    <div>
                      <p className="font-medium text-foreground">Tham gia</p>
                      <p className="text-sm text-muted-foreground">15/01/2024</p>
                    </div>
                  </div>

                  <div className="border-t border-border pt-4">
                    <h4 className="font-medium text-foreground mb-3">Ngôn ngữ</h4>
                    <select className="h-10 w-full rounded-lg border border-border bg-background px-3 text-sm">
                      <option>Tiếng Việt</option>
                      <option>English</option>
                    </select>
                  </div>
                </CardContent>
              </Card>
            )}

            {activeTab === "notifications" && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Bell className="h-5 w-5 text-primary-600" />
                    Cài đặt thông báo
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  {[
                    { label: "Email thông báo khóa học mới", desc: "Nhận email khi có khóa học mới", enabled: true },
                    { label: "Thông báo khuyến mãi", desc: "Nhận thông báo về ưu đãi và giảm giá", enabled: true },
                    { label: "Nhắc nhở học tập", desc: "Nhận lời nhắc hàng ngày về việc học", enabled: false },
                    { label: "Thông báo từ giảng viên", desc: "Nhận tin nhắn từ giảng viên", enabled: true },
                    { label: "Bản tin hàng tuần", desc: "Nhận bản tin tổng hợp hàng tuần", enabled: false },
                  ].map((item, index) => (
                    <div key={index} className="flex items-center justify-between py-3 border-b border-border last:border-0">
                      <div>
                        <p className="font-medium text-foreground">{item.label}</p>
                        <p className="text-sm text-muted-foreground">{item.desc}</p>
                      </div>
                      <label className="relative inline-flex cursor-pointer items-center">
                        <input type="checkbox" className="peer sr-only" defaultChecked={item.enabled} />
                        <div className="peer h-6 w-11 rounded-full bg-muted after:absolute after:left-[2px] after:top-[2px] after:h-5 after:w-5 after:rounded-full after:border after:border-gray-300 after:bg-white after:transition-all after:content-[''] peer-checked:bg-primary-600 peer-checked:after:translate-x-full peer-checked:after:border-white"></div>
                      </label>
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}

            {activeTab === "billing" && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <CreditCard className="h-5 w-5 text-primary-600" />
                    Thông tin thanh toán
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="p-4 rounded-lg border border-border">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-16 rounded bg-gradient-to-r from-blue-600 to-blue-800 flex items-center justify-center text-white font-bold text-xs">
                          VISA
                        </div>
                        <div>
                          <p className="font-medium text-foreground">•••• •••• •••• 4242</p>
                          <p className="text-sm text-muted-foreground">Hết hạn 12/2025</p>
                        </div>
                      </div>
                      <Badge className="bg-success">Mặc định</Badge>
                    </div>
                  </div>

                  <Button variant="outline" leftIcon={<CreditCard className="h-4 w-4" />}>
                    Thêm thẻ mới
                  </Button>

                  <div className="border-t border-border pt-4">
                    <h4 className="font-medium text-foreground mb-3">Lịch sử giao dịch</h4>
                    <div className="space-y-3">
                      {[
                        { date: "15/03/2024", amount: 699000, course: "Tiếng Anh Giao Tiếp" },
                        { date: "10/03/2024", amount: 1299000, course: "IELTS 7.0" },
                        { date: "05/03/2024", amount: 399000, course: "Từ vựng qua hình ảnh" },
                      ].map((tx, index) => (
                        <div key={index} className="flex items-center justify-between py-2 border-b border-border last:border-0">
                          <div>
                            <p className="font-medium text-foreground">{tx.course}</p>
                            <p className="text-sm text-muted-foreground">{tx.date}</p>
                          </div>
                          <p className="font-medium text-foreground">{tx.amount.toLocaleString()}đ</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {activeTab === "security" && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Lock className="h-5 w-5 text-primary-600" />
                    Bảo mật
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="flex items-center justify-between p-4 rounded-lg border border-border">
                    <div>
                      <p className="font-medium text-foreground">Đổi mật khẩu</p>
                      <p className="text-sm text-muted-foreground">Cập nhật mật khẩu định kỳ để bảo vệ tài khoản</p>
                    </div>
                    <Button variant="outline" size="sm">Đổi mật khẩu</Button>
                  </div>

                  <div className="flex items-center justify-between p-4 rounded-lg border border-border">
                    <div>
                      <p className="font-medium text-foreground">Xác thực hai yếu tố</p>
                      <p className="text-sm text-muted-foreground">Thêm lớp bảo mật cho tài khoản của bạn</p>
                    </div>
                    <Button variant="outline" size="sm">Bật 2FA</Button>
                  </div>

                  <div className="flex items-center justify-between p-4 rounded-lg border border-border">
                    <div>
                      <p className="font-medium text-foreground">Phiên đăng nhập</p>
                      <p className="text-sm text-muted-foreground">Quản lý các thiết bị đã đăng nhập</p>
                    </div>
                    <Button variant="outline" size="sm">Xem phiên</Button>
                  </div>

                  <div className="border-t border-border pt-4">
                    <h4 className="font-medium text-error mb-3">Vùng nguy hiểm</h4>
                    <Button variant="destructive" size="sm">Xóa tài khoản</Button>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
