"use client";

import Link from "next/link";
import Image from "next/image";
import { Card, CardContent } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { formatPrice, calculateDiscount, formatDuration, cn } from "@/lib/utils";
import { useCartStore, useWishlistStore } from "@/stores/wishlistStore";
import {
  Heart,
  ShoppingCart,
  Clock,
  Users,
  Star,
  BookOpen,
  PlayCircle,
  CheckCircle,
} from "lucide-react";
import type { Course } from "@/types";

interface CourseCardProps {
  course: Course;
  variant?: "default" | "compact" | "horizontal";
  className?: string;
}

const levelLabels = {
  beginner: "Người mới",
  intermediate: "Trung cấp",
  advanced: "Nâng cao",
};

const levelColors = {
  beginner: "bg-success-light text-success",
  intermediate: "bg-warning-light text-warning",
  advanced: "bg-error-light text-error",
};

export function CourseCard({ course, variant = "default", className }: CourseCardProps) {
  const { addItem: addToCart, isInCart } = useCartStore();
  const { addItem: addToWishlist, isInWishlist, removeItem: removeFromWishlist } = useWishlistStore();

  const isInCartState = isInCart(course._id);
  const isInWishlistState = isInWishlist(course._id);
  const discount = calculateDiscount(course.estimatedPrice || course.price * 1.3, course.price);

  const handleWishlistToggle = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (isInWishlistState) {
      removeFromWishlist(course._id);
    } else {
      addToWishlist(course);
    }
  };

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isInCartState) {
      addToCart(course);
    }
  };

  // Compact variant
  if (variant === "compact") {
    return (
      <Link href={`/courses/${course.slug}`}>
        <Card className={cn("overflow-hidden hover:shadow-lg transition-shadow", className)}>
          <div className="flex gap-4 p-3">
            <div className="relative h-20 w-28 shrink-0 overflow-hidden rounded-lg">
              <Image
                src={course.thumbnail || "/placeholder-course.jpg"}
                alt={course.title}
                fill
                className="object-cover"
              />
              {course.isBestseller && (
                <Badge className="absolute left-1 top-1 bg-warning">Bán chạy</Badge>
              )}
            </div>
            <div className="flex flex-1 flex-col justify-between">
              <div>
                <h3 className="line-clamp-2 text-sm font-medium leading-tight">
                  {course.title}
                </h3>
                <p className="mt-1 text-xs text-muted-foreground">
                  {(course.instructor as { name?: string })?.name || "Giảng viên"}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className="font-semibold text-primary-600">
                  {formatPrice(course.price)}
                </span>
                {discount > 0 && (
                  <span className="text-xs text-muted-foreground line-through">
                    {formatPrice(course.estimatedPrice || course.price * 1.3)}
                  </span>
                )}
              </div>
            </div>
          </div>
        </Card>
      </Link>
    );
  }

  // Horizontal variant
  if (variant === "horizontal") {
    return (
      <Link href={`/courses/${course.slug}`}>
        <Card className={cn("overflow-hidden hover:shadow-lg transition-shadow", className)}>
          <div className="flex gap-4 p-4">
            <div className="relative h-32 w-48 shrink-0 overflow-hidden rounded-lg">
              <Image
                src={course.thumbnail || "/placeholder-course.jpg"}
                alt={course.title}
                fill
                className="object-cover"
              />
              {course.isBestseller && (
                <Badge className="absolute left-2 top-2 bg-warning">Bán chạy</Badge>
              )}
              {course.isFeatured && (
                <Badge className="absolute left-2 top-2 bg-secondary-600" variant="secondary">
                  Nổi bật
                </Badge>
              )}
            </div>
            <div className="flex flex-1 flex-col justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <Badge className={cn("text-xs", levelColors[course.level])}>
                    {levelLabels[course.level]}
                  </Badge>
                </div>
                <h3 className="mt-2 line-clamp-2 text-lg font-semibold">
                  {course.title}
                </h3>
                <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
                  {course.description}
                </p>
                <div className="mt-2 flex items-center gap-2">
                  <Avatar
                    src={(course.instructor as { avatar?: string })?.avatar}
                    name={(course.instructor as { name?: string })?.name}
                    size="xs"
                  />
                  <span className="text-sm text-muted-foreground">
                    {(course.instructor as { name?: string })?.name || "Giảng viên"}
                  </span>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4 text-sm text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <Users className="h-4 w-4" />
                    {course.enrolledCount || 0}
                  </span>
                  <span className="flex items-center gap-1">
                    <BookOpen className="h-4 w-4" />
                    {course.totalLessons || 0} bài
                  </span>
                  {course.rating && (
                    <span className="flex items-center gap-1">
                      <Star className="h-4 w-4 fill-warning text-warning" />
                      {course.rating.toFixed(1)}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xl font-bold text-primary-600">
                    {formatPrice(course.price)}
                  </span>
                  {discount > 0 && (
                    <span className="text-sm text-muted-foreground line-through">
                      {formatPrice(course.estimatedPrice || course.price * 1.3)}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>
        </Card>
      </Link>
    );
  }

  // Default variant
  return (
    <Link href={`/courses/${course.slug}`}>
      <Card
        className={cn(
          "group overflow-hidden hover:shadow-lg transition-all duration-300",
          className
        )}
      >
        {/* Thumbnail */}
        <div className="relative aspect-video overflow-hidden">
          <Image
            src={course.thumbnail || "/placeholder-course.jpg"}
            alt={course.title}
            fill
            className="object-cover transition-transform duration-300 group-hover:scale-105"
          />
          {/* Overlay on hover */}
          <div className="absolute inset-0 flex items-center justify-center gap-2 bg-black/50 opacity-0 transition-opacity group-hover:opacity-100">
            <Button size="sm" variant="secondary" className="gap-1">
              <PlayCircle className="h-4 w-4" />
              Xem demo
            </Button>
          </div>
          {/* Badges */}
          <div className="absolute left-2 top-2 flex flex-col gap-1">
            {course.isBestseller && (
              <Badge className="bg-warning shadow-sm">Bán chạy</Badge>
            )}
            {course.isFeatured && (
              <Badge variant="secondary" className="shadow-sm">
                Nổi bật
              </Badge>
            )}
            {discount > 20 && (
              <Badge variant="error" className="shadow-sm">
                -{discount}%
              </Badge>
            )}
          </div>
          {/* Wishlist button */}
          <button
            onClick={handleWishlistToggle}
            className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 shadow-sm transition-transform hover:scale-110"
          >
            <Heart
              className={cn(
                "h-4 w-4 transition-colors",
                isInWishlistState
                  ? "fill-error text-error"
                  : "text-muted-foreground hover:text-error"
              )}
            />
          </button>
        </div>

        <CardContent className="p-4">
          {/* Level & Category */}
          <div className="flex items-center gap-2 text-xs">
            <Badge className={cn("text-xs", levelColors[course.level])}>
              {levelLabels[course.level]}
            </Badge>
            <span className="text-muted-foreground">
              {(course.category as { name?: string })?.name || "Khóa học"}
            </span>
          </div>

          {/* Title */}
          <h3 className="mt-2 line-clamp-2 text-base font-semibold leading-tight group-hover:text-primary-600 transition-colors">
            {course.title}
          </h3>

          {/* Instructor */}
          <div className="mt-2 flex items-center gap-2">
            <Avatar
              src={(course.instructor as { avatar?: string })?.avatar}
              name={(course.instructor as { name?: string })?.name}
              size="xs"
            />
            <span className="text-sm text-muted-foreground">
              {(course.instructor as { name?: string })?.name || "Giảng viên"}
            </span>
          </div>

          {/* Stats */}
          <div className="mt-3 flex items-center gap-3 text-xs text-muted-foreground">
            <span className="flex items-center gap-1">
              <Users className="h-3.5 w-3.5" />
              {course.enrolledCount || 0}
            </span>
            <span className="flex items-center gap-1">
              <BookOpen className="h-3.5 w-3.5" />
              {course.totalLessons || 0} bài
            </span>
            {course.rating && (
              <span className="flex items-center gap-1">
                <Star className="h-3.5 w-3.5 fill-warning text-warning" />
                {course.rating.toFixed(1)}
              </span>
            )}
          </div>

          {/* Price & CTA */}
          <div className="mt-4 flex items-center justify-between">
            <div className="flex flex-col">
              <span className="text-xl font-bold text-primary-600">
                {formatPrice(course.price)}
              </span>
              {discount > 0 && (
                <span className="text-xs text-muted-foreground line-through">
                  {formatPrice(course.estimatedPrice || course.price * 1.3)}
                </span>
              )}
            </div>
            <Button
              size="sm"
              variant={isInCartState ? "outline" : "default"}
              onClick={handleAddToCart}
              className="gap-1"
            >
              <ShoppingCart className="h-4 w-4" />
              {isInCartState ? "Đã thêm" : "Mua ngay"}
            </Button>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
