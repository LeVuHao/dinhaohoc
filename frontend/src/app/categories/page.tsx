"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";
import api from "@/lib/api";
import { Search, Grid3X3, List, ArrowRight, BookOpen } from "lucide-react";
import type { ApiResponse, Category } from "@/types";

const categoryColors = [
  "from-blue-500 to-blue-600",
  "from-green-500 to-green-600",
  "from-purple-500 to-purple-600",
  "from-orange-500 to-orange-600",
  "from-pink-500 to-pink-600",
  "from-gray-600 to-gray-700",
  "from-indigo-500 to-indigo-600",
  "from-cyan-500 to-cyan-600",
];

export default function CategoriesPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [isLoading, setIsLoading] = useState(true);
  const [categories, setCategories] = useState<Category[]>([]);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setIsLoading(true);
      try {
        const res = await api.get<ApiResponse<Category[]>>("/categories");
        if (!cancelled) setCategories(res.data.data ?? []);
      } catch {
        if (!cancelled) setCategories([]);
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    load();

    return () => {
      cancelled = true;
    };
  }, []);

  const filteredCategories = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return categories;
    return categories.filter((cat) => cat.name.toLowerCase().includes(q));
  }, [categories, searchQuery]);

  return (
    <div className="min-h-screen bg-surface">
      <section className="bg-gradient-to-br from-primary-50 to-secondary-50 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="text-4xl font-bold text-foreground sm:text-5xl">Danh mục khóa học</h1>
            <p className="mx-auto mt-4 max-w-2xl text-lg text-muted-foreground">
              Khám phá các danh mục khóa học đa dạng
            </p>
          </div>

          <div className="mt-8 max-w-xl mx-auto">
            <Input
              placeholder="Tìm kiếm danh mục..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              leftIcon={<Search className="h-5 w-5" />}
              className="h-12"
            />
          </div>
        </div>
      </section>

      <section className="py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl font-bold text-foreground">
              Tất cả danh mục ({filteredCategories.length})
            </h2>
            <div className="flex gap-2">
              <button
                onClick={() => setViewMode("grid")}
                className={cn(
                  "p-2 rounded-lg transition-colors",
                  viewMode === "grid"
                    ? "bg-primary-100 text-primary-600"
                    : "text-muted-foreground hover:bg-surface"
                )}
              >
                <Grid3X3 className="h-5 w-5" />
              </button>
              <button
                onClick={() => setViewMode("list")}
                className={cn(
                  "p-2 rounded-lg transition-colors",
                  viewMode === "list"
                    ? "bg-primary-100 text-primary-600"
                    : "text-muted-foreground hover:bg-surface"
                )}
              >
                <List className="h-5 w-5" />
              </button>
            </div>
          </div>

          {isLoading ? (
            <Card className="p-12 text-center">
              <CardContent className="text-muted-foreground">Đang tải...</CardContent>
            </Card>
          ) : filteredCategories.length === 0 ? (
            <Card className="p-12 text-center">
              <CardContent className="text-muted-foreground">Chưa có danh mục.</CardContent>
            </Card>
          ) : viewMode === "grid" ? (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {filteredCategories.map((category, idx) => (
                <Link key={category._id} href={`/categories/${category.slug}`}>
                  <Card className="overflow-hidden transition-all hover:shadow-lg hover:-translate-y-1">
                    <div
                      className={cn(
                        "h-2 bg-gradient-to-r",
                        categoryColors[idx % categoryColors.length]
                      )}
                    />
                    <CardContent className="p-6">
                      <div className="flex items-start gap-4">
                        <span className="text-4xl">{category.icon || "📚"}</span>
                        <div className="flex-1">
                          <h3 className="text-xl font-semibold text-foreground hover:text-primary-600 transition-colors">
                            {category.name}
                          </h3>
                          {category.description && (
                            <p className="mt-2 text-sm text-muted-foreground">{category.description}</p>
                          )}
                          <div className="mt-4 flex items-center gap-4 text-sm text-muted-foreground">
                            <span className="flex items-center gap-1">
                              <BookOpen className="h-4 w-4" />
                              {category.courseCount ?? 0} khóa
                            </span>
                          </div>
                        </div>
                        <ArrowRight className="h-5 w-5 text-muted-foreground" />
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          ) : (
            <div className="space-y-4">
              {filteredCategories.map((category, idx) => (
                <Link key={category._id} href={`/categories/${category.slug}`}>
                  <Card className="transition-all hover:shadow-lg">
                    <CardContent className="flex items-center gap-6 p-6">
                      <div
                        className={cn(
                          "flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br text-white",
                          categoryColors[idx % categoryColors.length]
                        )}
                      >
                        <span className="text-3xl">{category.icon || "📚"}</span>
                      </div>
                      <div className="flex-1">
                        <h3 className="text-xl font-semibold text-foreground hover:text-primary-600 transition-colors">
                          {category.name}
                        </h3>
                        {category.description && (
                          <p className="mt-1 text-sm text-muted-foreground">{category.description}</p>
                        )}
                        <div className="mt-2">
                          <Badge variant="secondary" size="sm">
                            {category.courseCount ?? 0} khóa học
                          </Badge>
                        </div>
                      </div>
                      <Button variant="outline" size="sm">
                        Xem
                        <ArrowRight className="ml-2 h-4 w-4" />
                      </Button>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="bg-gradient-to-br from-primary-600 to-secondary-600 py-16">
        <div className="mx-auto max-w-4xl px-4 text-center text-white sm:px-6">
          <h2 className="text-3xl font-bold sm:text-4xl">Tìm khóa học theo nhu cầu</h2>
          <p className="mt-4 text-lg text-white/80">
            Duyệt danh mục để khám phá những khóa học phù hợp.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Link href="/courses">
              <Button
                size="lg"
                variant="secondary"
                className="bg-white text-primary-700 hover:bg-white/90"
              >
                Xem tất cả khóa học
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
