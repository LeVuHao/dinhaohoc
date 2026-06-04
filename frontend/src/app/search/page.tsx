"use client";

import { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { Card, CardContent } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";
import { Select } from "@/components/ui/Select";
import { CourseCard } from "@/components/course/CourseCard";
import { formatPrice } from "@/lib/utils";
import {
  Search as SearchIcon,
  SlidersHorizontal,
  Grid3X3,
  List,
  X,
  Star,
  Users,
  BookOpen,
} from "lucide-react";
import { cn } from "@/lib/utils";

const mockSearchResults = [
  {
    _id: "1",
    title: "IELTS 7.0 Complete Course - Chiến lược luyện thi hiệu quả",
    slug: "ielts-70-complete-course",
    description: "Khóa học toàn diện giúp bạn đạt band điểm IELTS 7.0 với phương pháp học hiệu quả.",
    thumbnail: "https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=400&h=300&fit=crop",
    price: 1299000,
    estimatedPrice: 1999000,
    level: "intermediate" as const,
    status: "published" as const,
    category: { _id: "1", name: "IELTS", slug: "ielts" },
    instructor: { _id: "1", name: "Nguyễn Văn Minh", avatar: undefined },
    enrolledCount: 2340,
    totalLessons: 120,
    rating: 4.8,
    reviewCount: 456,
    isFeatured: true,
    isBestseller: true,
    tags: ["IELTS", "Chiến lược"],
    requirements: [],
    benefits: [],
    chapters: [],
    createdAt: "2024-01-15",
    updatedAt: "2024-03-01",
  },
  {
    _id: "2",
    title: "Tiếng Anh Giao Tiếp Cho Người Mới Bắt Đầu",
    slug: "english-conversation-beginners",
    description: "Khóa học giúp người mới bắt đầu tự tin giao tiếp tiếng Anh trong 90 ngày.",
    thumbnail: "https://images.unsplash.com/photo-1543269865-cbf427effbad?w=400&h=300&fit=crop",
    price: 699000,
    estimatedPrice: 999000,
    level: "beginner" as const,
    status: "published" as const,
    category: { _id: "3", name: "Giao tiếp", slug: "conversational" },
    instructor: { _id: "2", name: "Trần Thị Lan", avatar: undefined },
    enrolledCount: 5670,
    totalLessons: 80,
    rating: 4.9,
    reviewCount: 890,
    isFeatured: true,
    isBestseller: false,
    tags: ["Giao tiếp", "Người mới"],
    requirements: [],
    benefits: [],
    chapters: [],
    createdAt: "2024-02-10",
    updatedAt: "2024-03-05",
  },
  {
    _id: "3",
    title: "Luyện thi TOEIC 900+ - Complete Strategy",
    slug: "toeic-900-plus",
    description: "Phương pháp luyện thi TOEIC đạt 900+ điểm trong 3 tháng.",
    thumbnail: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=400&h=300&fit=crop",
    price: 1499000,
    estimatedPrice: 2499000,
    level: "intermediate" as const,
    status: "published" as const,
    category: { _id: "2", name: "TOEIC", slug: "toeic" },
    instructor: { _id: "3", name: "Lê Hoàng Nam", avatar: undefined },
    enrolledCount: 1890,
    totalLessons: 95,
    rating: 4.7,
    reviewCount: 345,
    isFeatured: false,
    isBestseller: true,
    tags: ["TOEIC", "Luyện thi"],
    requirements: [],
    benefits: [],
    chapters: [],
    createdAt: "2024-01-20",
    updatedAt: "2024-02-28",
  },
];

const sortOptions = [
  { value: "relevance", label: "Liên quan" },
  { value: "popular", label: "Phổ biến nhất" },
  { value: "rating", label: "Đánh giá cao" },
  { value: "price_asc", label: "Giá: Thấp đến cao" },
  { value: "price_desc", label: "Giá: Cao đến thấp" },
  { value: "newest", label: "Mới nhất" },
];

const categoryOptions = [
  { value: "all", label: "Tất cả danh mục" },
  { value: "ielts", label: "IELTS" },
  { value: "toeic", label: "TOEIC" },
  { value: "conversational", label: "Giao tiếp" },
  { value: "grammar", label: "Ngữ pháp" },
  { value: "vocabulary", label: "Từ vựng" },
  { value: "business", label: "Business" },
];

const levelOptions = [
  { value: "all", label: "Tất cả cấp độ" },
  { value: "beginner", label: "Người mới" },
  { value: "intermediate", label: "Trung cấp" },
  { value: "advanced", label: "Nâng cao" },
];

const ratingOptions = [
  { value: "all", label: "Tất cả đánh giá" },
  { value: "4.5", label: "4.5 sao trở lên" },
  { value: "4", label: "4 sao trở lên" },
  { value: "3.5", label: "3.5 sao trở lên" },
];

export default function SearchPage() {
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get("q") || "";
  
  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [sortBy, setSortBy] = useState("relevance");
  const [filterCategory, setFilterCategory] = useState("all");
  const [filterLevel, setFilterLevel] = useState("all");
  const [filterRating, setFilterRating] = useState("all");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    setSearchQuery(initialQuery);
  }, [initialQuery]);

  const filteredResults = mockSearchResults.filter((course) => {
    if (filterCategory !== "all" && course.category.slug !== filterCategory) return false;
    if (filterLevel !== "all" && course.level !== filterLevel) return false;
    if (filterRating !== "all" && course.rating < parseFloat(filterRating)) return false;
    if (searchQuery && !course.title.toLowerCase().includes(searchQuery.toLowerCase()) &&
        !course.description.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    return true;
  });

  const hasActiveFilters = filterCategory !== "all" || filterLevel !== "all" || filterRating !== "all";

  const clearFilters = () => {
    setFilterCategory("all");
    setFilterLevel("all");
    setFilterRating("all");
  };

  return (
    <div className="min-h-screen bg-surface py-8">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground">Tìm kiếm khóa học</h1>
          <p className="mt-2 text-muted-foreground">
            {searchQuery ? `Kết quả tìm kiếm cho "${searchQuery}"` : "Khám phá hàng trăm khóa học chất lượng"}
          </p>
        </div>

        {/* Search Bar */}
        <div className="mb-6">
          <form className="relative">
            <Input
              placeholder="Tìm kiếm khóa học..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              leftIcon={<SearchIcon className="h-5 w-5" />}
              className="h-12 text-base"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                <X className="h-5 w-5" />
              </button>
            )}
          </form>
        </div>

        {/* Filter Bar */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant={showFilters ? "default" : "outline"}
              size="sm"
              onClick={() => setShowFilters(!showFilters)}
              leftIcon={<SlidersHorizontal className="h-4 w-4" />}
            >
              Bộ lọc
            </Button>
            {hasActiveFilters && (
              <Button variant="ghost" size="sm" onClick={clearFilters}>
                <X className="mr-1 h-4 w-4" />
                Xóa bộ lọc
              </Button>
            )}
          </div>
          <div className="flex items-center gap-3">
            <p className="text-sm text-muted-foreground">
              {filteredResults.length} khóa học
            </p>
            <Select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              options={sortOptions}
              className="w-40"
            />
            <div className="flex rounded-lg border border-border">
              <button
                onClick={() => setViewMode("grid")}
                className={cn(
                  "p-2 transition-colors",
                  viewMode === "grid" ? "bg-primary-50 text-primary-600" : "text-muted-foreground hover:bg-surface"
                )}
              >
                <Grid3X3 className="h-5 w-5" />
              </button>
              <button
                onClick={() => setViewMode("list")}
                className={cn(
                  "p-2 transition-colors",
                  viewMode === "list" ? "bg-primary-50 text-primary-600" : "text-muted-foreground hover:bg-surface"
                )}
              >
                <List className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>

        {/* Expanded Filters */}
        {showFilters && (
          <Card className="mb-6 p-4">
            <div className="grid gap-4 md:grid-cols-3">
              <div>
                <label className="mb-2 block text-sm font-medium text-foreground">Danh mục</label>
                <Select
                  value={filterCategory}
                  onChange={(e) => setFilterCategory(e.target.value)}
                  options={categoryOptions}
                />
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium text-foreground">Cấp độ</label>
                <Select
                  value={filterLevel}
                  onChange={(e) => setFilterLevel(e.target.value)}
                  options={levelOptions}
                />
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium text-foreground">Đánh giá</label>
                <Select
                  value={filterRating}
                  onChange={(e) => setFilterRating(e.target.value)}
                  options={ratingOptions}
                />
              </div>
            </div>
          </Card>
        )}

        {/* Results */}
        {filteredResults.length === 0 ? (
          <Card className="p-12 text-center">
            <SearchIcon className="mx-auto h-12 w-12 text-muted-foreground" />
            <h3 className="mt-4 text-lg font-semibold text-foreground">Không tìm thấy kết quả</h3>
            <p className="mt-2 text-muted-foreground">
              Thử thay đổi từ khóa hoặc bộ lọc tìm kiếm
            </p>
            <Button variant="outline" className="mt-6" onClick={clearFilters}>
              Xóa bộ lọc
            </Button>
          </Card>
        ) : viewMode === "grid" ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredResults.map((course) => (
              <CourseCard key={course._id} course={course} />
            ))}
          </div>
        ) : (
          <div className="space-y-4">
            {filteredResults.map((course) => (
              <Card key={course._id} className="p-4">
                <div className="flex gap-4">
                  <div className="relative h-40 w-56 shrink-0 overflow-hidden rounded-lg">
                    <Image
                      src={course.thumbnail}
                      alt={course.title}
                      fill
                      className="object-cover"
                    />
                    {course.isBestseller && (
                      <Badge className="absolute left-2 top-2 bg-warning">Bán chạy</Badge>
                    )}
                  </div>
                  <div className="flex flex-1 flex-col justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <Badge variant="primary-light">{course.category.name}</Badge>
                        <Badge variant="outline">{course.level}</Badge>
                      </div>
                      <h3 className="mt-2 font-semibold text-foreground">
                        <Link href={`/courses/${course.slug}`} className="hover:text-primary-600">
                          {course.title}
                        </Link>
                      </h3>
                      <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
                        {course.description}
                      </p>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <Users className="h-4 w-4" />
                          {course.enrolledCount.toLocaleString()}
                        </span>
                        <span className="flex items-center gap-1">
                          <BookOpen className="h-4 w-4" />
                          {course.totalLessons} bài
                        </span>
                        <span className="flex items-center gap-1">
                          <Star className="h-4 w-4 fill-warning text-warning" />
                          {course.rating} ({course.reviewCount})
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-2xl font-bold text-primary-600">
                          {formatPrice(course.price)}
                        </span>
                        {course.estimatedPrice && (
                          <span className="text-muted-foreground line-through">
                            {formatPrice(course.estimatedPrice)}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
