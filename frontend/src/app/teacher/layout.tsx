"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { useUserRole } from "@/stores/auth";
import {
  LayoutDashboard,
  BookOpen,
  Users,
  BarChart3,
  Bell,
  Settings,
  HelpCircle,
  ChevronRight,
  Plus,
} from "lucide-react";
import { Button } from "@/components/ui/Button";

const teacherNavItems = [
  { href: "/teacher/dashboard", label: "Tổng quan", icon: LayoutDashboard },
  { href: "/teacher/courses", label: "Quản lý khóa học", icon: BookOpen },
  { href: "/teacher/students", label: "Học viên", icon: Users },
  { href: "/teacher/analytics", label: "Thống kê", icon: BarChart3 },
];

export default function TeacherLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  return (
    <div className="min-h-screen bg-surface">
      {/* Teacher Header */}
      <div className="bg-background border-b border-border">
        <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Link href="/" className="hover:text-foreground transition-colors">
                Trang chủ
              </Link>
              <ChevronRight className="h-4 w-4" />
              <span className="text-foreground">Giảng viên</span>
              {pathname !== "/teacher/dashboard" && (
                <>
                  <ChevronRight className="h-4 w-4" />
                  <span className="text-foreground">
                    {teacherNavItems.find((item) => pathname.startsWith(item.href))?.label || "Trang"}
                  </span>
                </>
              )}
            </div>
            <Link href="/teacher/courses/create">
              <Button size="sm" className="gap-2">
                <Plus className="h-4 w-4" />
                Tạo khóa học
              </Button>
            </Link>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-8 lg:flex-row">
          {/* Sidebar */}
          <aside className="w-full shrink-0 lg:w-64">
            <nav className="rounded-xl border border-border bg-background p-4 sticky top-24">
              <h2 className="mb-4 px-3 text-sm font-semibold text-muted-foreground uppercase tracking-wider">
                Quản lý
              </h2>
              <div className="space-y-1">
                {teacherNavItems.map((item) => {
                  const isActive = pathname === item.href || pathname.startsWith(item.href + "/");
                  const Icon = item.icon;

                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={cn(
                        "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all",
                        isActive
                          ? "bg-primary-50 text-primary-700"
                          : "text-muted-foreground hover:bg-surface hover:text-foreground"
                      )}
                    >
                      <Icon className={cn("h-5 w-5", isActive && "text-primary-600")} />
                      {item.label}
                    </Link>
                  );
                })}
              </div>

              <div className="mt-6 border-t border-border pt-6 space-y-1">
                <Link
                  href="/settings"
                  className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-muted-foreground hover:bg-surface hover:text-foreground transition-all"
                >
                  <Settings className="h-5 w-5" />
                  Cài đặt
                </Link>
                <Link
                  href="/help"
                  className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-muted-foreground hover:bg-surface hover:text-foreground transition-all"
                >
                  <HelpCircle className="h-5 w-5" />
                  Trợ giúp
                </Link>
              </div>
            </nav>
          </aside>

          {/* Main Content */}
          <main className="flex-1">{children}</main>
        </div>
      </div>
    </div>
  );
}
