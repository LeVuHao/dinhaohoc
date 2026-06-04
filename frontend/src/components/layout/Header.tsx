"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useMemo, useRef, useState } from "react";
import { useAuthStore, useUserRole } from "@/stores/auth";
import { useCartStore, useToastStore, useWishlistStore } from "@/stores/wishlistStore";
import { Button } from "@/components/ui/Button";
import { Avatar } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { formatPrice, cn } from "@/lib/utils";
import {
  Search,
  ShoppingCart,
  Heart,
  Menu,
  X,
  User,
  LogOut,
  Settings,
  LayoutDashboard,
  BookOpen,
  GraduationCap,
  Shield,
  ChevronDown,
  Trash2,
  ArrowRight,
} from "lucide-react";

const publicNavLinks = [
  { href: "/courses", label: "Khóa học" },
  { href: "/categories", label: "Danh mục" },
  { href: "/about", label: "Giới thiệu" },
];

const studentNavLinks = [
  { href: "/student/my-courses", label: "Khóa học của tôi", icon: BookOpen },
  { href: "/student/wishlist", label: "Danh sách yêu thích", icon: Heart },
  { href: "/student/certificates", label: "Chứng chỉ", icon: GraduationCap },
];

const teacherNavLinks = [
  { href: "/teacher/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/teacher/courses", label: "Quản lý khóa học", icon: BookOpen },
  { href: "/teacher/analytics", label: "Thống kê", icon: User },
];

const adminNavLinks = [
  { href: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/users", label: "Quản lý người dùng", icon: User },
  { href: "/admin/courses", label: "Quản lý khóa học", icon: BookOpen },
];

function useOnClickOutside(ref: React.RefObject<HTMLElement>, handler: () => void) {
  useEffect(() => {
    const listener = (event: MouseEvent | TouchEvent) => {
      const el = ref.current;
      if (!el) return;
      if (event.target instanceof Node && el.contains(event.target)) return;
      handler();
    };

    document.addEventListener("mousedown", listener);
    document.addEventListener("touchstart", listener);

    return () => {
      document.removeEventListener("mousedown", listener);
      document.removeEventListener("touchstart", listener);
    };
  }, [ref, handler]);
}

export function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isCartPopoverOpen, setIsCartPopoverOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const { user, isAuthenticated, logout } = useAuthStore();
  const userRole = useUserRole();

  const cartItems = useCartStore((state) => state.items);
  const removeCartItem = useCartStore((s) => s.removeItem);
  const getTotalPrice = useCartStore((s) => s.getTotalPrice);

  const wishlistItems = useWishlistStore((state) => state.items);
  const addToast = useToastStore((s) => s.addToast);

  const cartRef = useRef<HTMLDivElement>(null);
  useOnClickOutside(cartRef, () => setIsCartPopoverOpen(false));

  const handleLogout = () => {
    logout();
    setIsUserMenuOpen(false);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      window.location.href = `/search?q=${encodeURIComponent(searchQuery)}`;
    }
  };

  const getRoleBasedLinks = () => {
    switch (userRole) {
      case "teacher":
        return teacherNavLinks;
      case "admin":
        return adminNavLinks;
      default:
        return studentNavLinks;
    }
  };

  const previewCartItems = useMemo(() => {
    return cartItems.slice(0, 5);
  }, [cartItems]);

  const cartTotal = getTotalPrice();

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Logo */}
        <div className="flex items-center gap-8">
          <Link href="/" className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-primary-600 to-secondary-600">
              <BookOpen className="h-5 w-5 text-white" />
            </div>
            <span className="hidden text-xl font-bold sm:block">
              <span className="text-primary-600">Din</span>
              <span className="text-secondary-600">HaoHoc</span>
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-1">
            {publicNavLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-surface hover:text-foreground"
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>

        {/* Search Bar - Desktop */}
        <form
          onSubmit={handleSearch}
          className="hidden flex-1 items-center justify-center px-8 md:flex"
        >
          <div className="relative w-full max-w-md">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="search"
              placeholder="Tìm kiếm khóa học..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="h-10 w-full rounded-full border border-border bg-surface pl-10 pr-4 text-sm transition-colors focus:border-primary-500 focus:bg-background focus:outline-none focus:ring-2 focus:ring-primary-500/20"
            />
          </div>
        </form>

          {/* Right Section */}
        <div className="flex items-center gap-2">
          {/* Search Button - Mobile */}
          <Button
            variant="ghost"
            size="icon"
            className="lg:hidden"
            onClick={() => setIsSearchOpen(!isSearchOpen)}
          >
            <Search className="h-5 w-5" />
          </Button>

          {/* Public wishlist/cart: keep categories usable without login */}
          {!isAuthenticated && (
            <>
              <Link href="/student/wishlist" className="relative">
                <Button variant="ghost" size="icon" className="relative">
                  <Heart className="h-5 w-5" />
                </Button>
              </Link>

              <Link href="/student/cart" className="relative">
                <Button variant="ghost" size="icon" className="relative">
                  <ShoppingCart className="h-5 w-5" />
                </Button>
              </Link>
            </>
          )}

          {isAuthenticated ? (
            <>
              {/* Wishlist */}
              <Link href="/student/wishlist" className="relative">
                <Button variant="ghost" size="icon" className="relative">
                  <Heart className="h-5 w-5" />
                  {wishlistItems.length > 0 && (
                    <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-secondary-600 text-[10px] font-bold text-white">
                      {wishlistItems.length}
                    </span>
                  )}
                </Button>
              </Link>

              {/* Cart + mini popup */}
              <div className="relative" ref={cartRef}>
                <Button
                  variant="ghost"
                  size="icon"
                  className="relative"
                  onClick={() => setIsCartPopoverOpen((v) => !v)}
                  aria-expanded={isCartPopoverOpen}
                  aria-haspopup="dialog"
                >
                  <ShoppingCart className="h-5 w-5" />
                  {cartItems.length > 0 && (
                    <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-primary-600 text-[10px] font-bold text-white">
                      {cartItems.length}
                    </span>
                  )}
                </Button>

                {isCartPopoverOpen && (
                  <div className="absolute right-0 top-full mt-2 w-96 max-w-[calc(100vw-2rem)] animate-scaleIn rounded-xl border border-border bg-background shadow-xl">
                    <div className="border-b border-border px-4 py-3">
                      <p className="font-semibold text-foreground">Giỏ hàng</p>
                      <p className="text-sm text-muted-foreground">{cartItems.length} khóa học</p>
                    </div>

                    <div className="max-h-80 overflow-auto p-2">
                      {cartItems.length === 0 ? (
                        <div className="p-6 text-center text-sm text-muted-foreground">
                          Giỏ hàng đang trống.
                        </div>
                      ) : (
                        <div className="space-y-2">
                          {previewCartItems.map((item) => (
                            <div
                              key={item._id}
                              className="flex items-center gap-3 rounded-lg border border-border p-2"
                            >
                              <div className="relative h-12 w-20 shrink-0 overflow-hidden rounded-md">
                                <Image
                                  src={item.thumbnail}
                                  alt={item.title}
                                  fill
                                  className="object-cover"
                                />
                              </div>
                              <div className="min-w-0 flex-1">
                                <p className="truncate text-sm font-medium text-foreground">{item.title}</p>
                                <p className="text-sm font-semibold text-primary-600">
                                  {formatPrice(item.price)}
                                </p>
                              </div>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="text-muted-foreground hover:text-error"
                                onClick={() => {
                                  removeCartItem(item._id);
                                  addToast({ type: "info", message: "Đã xóa khỏi giỏ hàng" });
                                }}
                                aria-label="Xóa khỏi giỏ hàng"
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          ))}

                          {cartItems.length > previewCartItems.length && (
                            <p className="px-2 py-1 text-xs text-muted-foreground">
                              Và {cartItems.length - previewCartItems.length} khóa học khác...
                            </p>
                          )}
                        </div>
                      )}
                    </div>

                    <div className="border-t border-border px-4 py-3 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-muted-foreground">Tổng cộng</span>
                        <span className="font-semibold text-foreground">{formatPrice(cartTotal)}</span>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          className="flex-1"
                          asChild
                          onClick={() => setIsCartPopoverOpen(false)}
                        >
                          <Link href="/student/cart">Xem giỏ hàng</Link>
                        </Button>
                        <Button
                          className="flex-1"
                          asChild
                          onClick={() => setIsCartPopoverOpen(false)}
                          rightIcon={<ArrowRight className="h-4 w-4" />}
                        >
                          <Link href="/student/cart">Thanh toán</Link>
                        </Button>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* User Menu */}
              <div className="relative">
                <button
                  onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                  className="flex items-center gap-2 rounded-lg p-1 transition-colors hover:bg-surface"
                >
                  <Avatar src={user?.avatar} name={user?.name} size="sm" />
                  <ChevronDown
                    className={cn(
                      "h-4 w-4 text-muted-foreground transition-transform hidden sm:block",
                      isUserMenuOpen && "rotate-180"
                    )}
                  />
                </button>

                {isUserMenuOpen && (
                  <div className="absolute right-0 top-full mt-2 w-64 animate-scaleIn rounded-xl border border-border bg-background py-2 shadow-xl">
                    <div className="border-b border-border px-4 pb-3">
                      <p className="font-medium text-foreground">{user?.name}</p>
                      <p className="text-sm text-muted-foreground">{user?.email}</p>
                      <Badge
                        variant={
                          userRole === "admin"
                            ? "secondary"
                            : userRole === "teacher"
                              ? "primary-light"
                              : "info"
                        }
                        className="mt-2"
                      >
                        {userRole === "admin" && <Shield className="mr-1 h-3 w-3" />}
                        {userRole === "teacher" && <BookOpen className="mr-1 h-3 w-3" />}
                        {userRole === "student" && <GraduationCap className="mr-1 h-3 w-3" />}
                        {userRole === "admin"
                          ? "Quản trị viên"
                          : userRole === "teacher"
                            ? "Giảng viên"
                            : "Học viên"}
                      </Badge>
                    </div>

                    <div className="py-2">
                      {getRoleBasedLinks().map((link) => (
                        <Link
                          key={link.href}
                          href={link.href}
                          onClick={() => setIsUserMenuOpen(false)}
                          className="flex items-center gap-3 px-4 py-2 text-sm text-muted-foreground transition-colors hover:bg-surface hover:text-foreground"
                        >
                          <link.icon className="h-4 w-4" />
                          {link.label}
                        </Link>
                      ))}
                    </div>

                    <div className="border-t border-border py-2">
                      <Link
                        href="/settings"
                        onClick={() => setIsUserMenuOpen(false)}
                        className="flex items-center gap-3 px-4 py-2 text-sm text-muted-foreground transition-colors hover:bg-surface hover:text-foreground"
                      >
                        <Settings className="h-4 w-4" />
                        Cài đặt
                      </Link>
                      <button
                        onClick={handleLogout}
                        className="flex w-full items-center gap-3 px-4 py-2 text-sm text-error transition-colors hover:bg-error-light"
                      >
                        <LogOut className="h-4 w-4" />
                        Đăng xuất
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              <Link href="/login">
                <Button variant="ghost" size="sm">
                  Đăng nhập
                </Button>
              </Link>
              <Link href="/register">
                <Button variant="default" size="sm">
                  Đăng ký
                </Button>
              </Link>
            </>
          )}

          {/* Mobile Menu Button */}
          <Button
            variant="ghost"
            size="icon"
            className="lg:hidden"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            {isMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
        </div>
      </div>
    </header>
  );
}
