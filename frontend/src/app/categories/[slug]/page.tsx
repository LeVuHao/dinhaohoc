"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import api from "@/lib/api";
import { Card, CardContent } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { cn, formatPrice } from "@/lib/utils";
import { Search, ArrowLeft } from "lucide-react";
import type { ApiResponse, Category, Course, PaginatedResponse } from "@/types";
import Image from "next/image";

export default function CategoryDetailPage() {
  const params = useParams<{ slug: string }>();
  const slug = params.slug;

  const [isLoading, setIsLoading] = useState(true);
  const [category, setCategory] = useState<(Category & { subcategories?: Category[] }) | null>(null);
  const [courses, setCourses] = useState<Course[]>([]);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setIsLoading(true);
      try {
        const catRes = await api.get<ApiResponse<Category>>(`/categories/${slug}`);
        const cat = catRes.data.data;

        const courseRes = await api.get<PaginatedResponse<Course>>("/public/courses", {
          params: { category: cat.name, limit: 24 },
        });

        if (cancelled) return;
        setCategory(cat as any);
        setCourses(courseRes.data.courses ?? []);
      } catch {
        if (!cancelled) {
          setCategory(null);
          setCourses([]);
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    load();

    return () => {
      cancelled = true;
    };
  }, [slug]);

  const filteredCourses = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return courses;
    return courses.filter((c) => c.title.toLowerCase().includes(q));
  }, [courses, searchQuery]);

  if (isLoading) {
    return (
      <Card>
        <CardContent className="p-8 text-center text-muted-foreground">Đang tải...</CardContent>
      </Card>
    );
  }

  if (!category) {
    return (
      <Card>
        <CardContent className="p-8 text-center">
          <p className="text-muted-foreground">Không tìm thấy danh mục.</p>
          <Button asChild className="mt-4" leftIcon={<ArrowLeft className="h-4 w-4" />}>
            <Link href="/categories">Quay lại</Link>
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <Link href="/categories" className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Danh mục
          </Link>
          <h1 className="mt-2 text-3xl font-bold text-foreground">{category.name}</h1>
          {category.description && (
            <p className="mt-2 text-muted-foreground max-w-2xl">{category.description}</p>
          )}
        </div>
        <Badge variant="secondary">{category.courseCount ?? courses.length} khóa học</Badge>
      </div>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="w-full sm:w-96">
          <Input
            placeholder="Tìm kiếm khóa học trong danh mục..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            leftIcon={<Search className="h-4 w-4" />}
          />
        </div>
      </div>

      {filteredCourses.length === 0 ? (
        <Card>
          <CardContent className="p-12 text-center text-muted-foreground">
            Chưa có khóa học trong danh mục này.
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredCourses.map((course) => (
            <Card key={course._id} className="overflow-hidden group">
              <div className="relative aspect-video">
                <Image
                  src={course.thumbnail}
                  alt={course.title}
                  fill
                  className="object-cover transition-transform group-hover:scale-105"
                />
              </div>
              <CardContent className="p-4">
                <Badge variant="primary-light" className="mb-2">
                  {typeof course.category === "string" ? course.category : course.category.name}
                </Badge>
                <h3 className="font-semibold text-foreground hover:text-primary-600 transition-colors line-clamp-2">
                  <Link href={`/courses/${course.slug}`}>{course.title}</Link>
                </h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  {typeof course.instructor === "string" ? "" : course.instructor.name}
                </p>
                <div className="mt-3 flex items-center justify-between">
                  <span className="font-bold text-primary-600">{formatPrice(course.price)}</span>
                  <Button asChild size="sm" variant="outline">
                    <Link href={`/courses/${course.slug}`}>Xem chi tiết</Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
