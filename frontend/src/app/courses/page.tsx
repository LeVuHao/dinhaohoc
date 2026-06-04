"use client";

import { useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { CourseList } from "@/components/course/CourseList";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Select } from "@/components/ui/Select";
import { Badge } from "@/components/ui/Badge";
import { Search, SlidersHorizontal, X, Grid, List } from "lucide-react";
import type { Course, CourseLevel, Category } from "@/types";

const mockCategories: Category[] = [
  { _id: "1", name: "IELTS", slug: "ielts" },
  { _id: "2", name: "TOEIC", slug: "toeic" },
  { _id: "3", name: "Giao tiếp", slug: "conversational" },
  { _id: "4", name: "Ngữ pháp", slug: "grammar" },
  { _id: "5", name: "Từ vựng", slug: "vocabulary" },
  { _id: "6", name: "Business", slug: "business" },
];

const mockCourses: Course[] = [
  {
    _id: "1",
    title: "IELTS 7.0 Complete Course - Chiến lược luyện thi hiệu quả",
    slug: "ielts-70-complete-course",
    description: "Khóa học toàn diện giúp bạn đạt band điểm IELTS 7.0 với phương pháp học hiệu quả.",
    thumbnail: "https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=400&h=300&fit=crop",
    price: 1299000,
    estimatedPrice: 1999000,
    level: "intermediate",
    status: "published",
    category: mockCategories[0],
    instructor: { _id: "1", name: "Nguyễn Văn Minh" },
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
    level: "beginner",
    status: "published",
    category: mockCategories[2],
    instructor: { _id: "2", name: "Trần Thị Lan" },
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
    level: "intermediate",
    status: "published",
    category: mockCategories[1],
    instructor: { _id: "3", name: "Lê Hoàng Nam" },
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
  {
    _id: "4",
    title: "Business English - Giao tiếp chuyên nghiệp",
    slug: "business-english",
    description: "Khóa học Business English giúp bạn tự tin trong môi trường công sở quốc tế.",
    thumbnail: "https://images.unsplash.com/photo-1552664730-d307ca884978?w=400&h=300&fit=crop",
    price: 1999000,
    estimatedPrice: 2999000,
    level: "advanced",
    status: "published",
    category: mockCategories[5],
    instructor: { _id: "4", name: "Phạm Đức Anh" },
    enrolledCount: 890,
    totalLessons: 60,
    rating: 4.9,
    reviewCount: 167,
    isFeatured: true,
    isBestseller: false,
    tags: ["Business", "Chuyên nghiệp"],
    requirements: [],
    benefits: [],
    chapters: [],
    createdAt: "2024-02-05",
    updatedAt: "2024-03-10",
  },
  {
    _id: "5",
    title: "Ngữ pháp tiếng Anh từ A đến Z",
    slug: "english-grammar-a-z",
    description: "Hệ thống ngữ pháp tiếng Anh toàn diện từ cơ bản đến nâng cao.",
    thumbnail: "https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?w=400&h=300&fit=crop",
    price: 499000,
    estimatedPrice: 799000,
    level: "beginner",
    status: "published",
    category: mockCategories[3],
    instructor: { _id: "5", name: "Hoàng Minh Tuệ" },
    enrolledCount: 3450,
    totalLessons: 45,
    rating: 4.6,
    reviewCount: 567,
    isFeatured: false,
    isBestseller: false,
    tags: ["Ngữ pháp", "Cơ bản"],
    requirements: [],
    benefits: [],
    chapters: [],
    createdAt: "2024-01-08",
    updatedAt: "2024-02-20",
  },
  {
    _id: "6",
    title: "Từ vựng tiếng Anh qua hình ảnh",
    slug: "english-vocabulary-pictures",
    description: "Phương pháp học từ vựng hiệu quả qua hình ảnh.",
    thumbnail: "https://images.unsplash.com/photo-1546410531-bb4caa6b424d?w=400&h=300&fit=crop",
    price: 399000,
    estimatedPrice: 599000,
    level: "beginner",
    status: "published",
    category: mockCategories[4],
    instructor: { _id: "6", name: "Đỗ Thu Hà" },
    enrolledCount: 4120,
    totalLessons: 50,
    rating: 4.8,
    reviewCount: 678,
    isFeatured: false,
    isBestseller: true,
    tags: ["Từ vựng", "Hình ảnh"],
    requirements: [],
    benefits: [],
    chapters: [],
    createdAt: "2024-02-15",
    updatedAt: "2024-03-08",
  },
];

const levelOptions = [
  { value: "", label: "Tất cả level" },
  { value: "beginner", label: "Người mới bắt đầu" },
  { value: "intermediate", label: "Trung cấp" },
  { value: "advanced", label: "Nâng cao" },
];

const sortOptions = [
  { value: "popular", label: "Phổ biến nhất" },
  { value: "newest", label: "Mới nhất" },
  { value: "price_low", label: "Giá: Thấp đến cao" },
  { value: "price_high", label: "Giá: Cao đến thấp" },
  { value: "rating", label: "Đánh giá cao nhất" },
];

export default function CoursesPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [showFilters, setShowFilters] = useState(false);
  const [search, setSearch] = useState(searchParams.get("q") || "");
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get("category") || "");
  const [selectedLevel, setSelectedLevel] = useState(searchParams.get("level") || "");
  const [selectedSort, setSelectedSort] = useState(searchParams.get("sort") || "popular");

  const activeFilters = [
    selectedCategory && mockCategories.find(c => c._id === selectedCategory)?.name,
    selectedLevel && levelOptions.find(l => l.value === selectedLevel)?.label,
  ].filter(Boolean);

  const clearFilters = () => {
    setSelectedCategory("");
    setSelectedLevel("");
    setSearch("");
  };

  return (
    <main className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-gradient-to-r from-primary-50 to-secondary-50 py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h1 className="text-3xl font-bold text-foreground">Khóa học</h1>
          <p className="mt-2 text-muted-foreground">
            Khám phá {mockCourses.length} khóa học tiếng Anh chất lượng cao
          </p>

          {/* Search Bar */}
          <div className="mt-6 max-w-2xl">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
              <input
                type="search"
                placeholder="Tìm kiếm khóa học..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="h-12 w-full rounded-xl border border-border bg-background pl-12 pr-4 text-foreground transition-colors focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 lg:flex-row">
          {/* Sidebar Filters - Desktop */}
          <aside className="hidden w-64 shrink-0 lg:block">
            <div className="sticky top-24 rounded-xl border border-border bg-surface p-6">
              <h3 className="font-semibold text-foreground">Danh mục</h3>
              <div className="mt-4 space-y-2">
                <button
                  onClick={() => setSelectedCategory("")}
                  className={`block w-full rounded-lg px-3 py-2 text-left text-sm transition-colors ${
                    !selectedCategory
                      ? "bg-primary-50 text-primary-700"
                      : "text-muted-foreground hover:bg-surface-2"
                  }`}
                >
                  Tất cả danh mục
                </button>
                {mockCategories.map((cat) => (
                  <button
                    key={cat._id}
                    onClick={() => setSelectedCategory(cat._id)}
                    className={`block w-full rounded-lg px-3 py-2 text-left text-sm transition-colors ${
                      selectedCategory === cat._id
                        ? "bg-primary-50 text-primary-700"
                        : "text-muted-foreground hover:bg-surface-2"
                    }`}
                  >
                    {cat.name}
                  </button>
                ))}
              </div>

              <div className="mt-6 border-t border-border pt-6">
                <h3 className="font-semibold text-foreground">Level</h3>
                <div className="mt-4 space-y-2">
                  {levelOptions.map((level) => (
                    <button
                      key={level.value}
                      onClick={() => setSelectedLevel(level.value)}
                      className={`block w-full rounded-lg px-3 py-2 text-left text-sm transition-colors ${
                        selectedLevel === level.value
                          ? "bg-primary-50 text-primary-700"
                          : "text-muted-foreground hover:bg-surface-2"
                      }`}
                    >
                      {level.label}
                    </button>
                  ))}
                </div>
              </div>

              {(selectedCategory || selectedLevel) && (
                <button
                  onClick={clearFilters}
                  className="mt-6 w-full text-sm font-medium text-primary-600 hover:text-primary-700"
                >
                  Xóa bộ lọc
                </button>
              )}
            </div>
          </aside>

          {/* Main Content */}
          <div className="flex-1">
            {/* Toolbar */}
            <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-2">
                {/* Mobile Filter Toggle */}
                <Button
                  variant="outline"
                  size="sm"
                  className="lg:hidden gap-2"
                  onClick={() => setShowFilters(!showFilters)}
                >
                  <SlidersHorizontal className="h-4 w-4" />
                  Bộ lọc
                  {activeFilters.length > 0 && (
                    <Badge variant="default" size="sm">{activeFilters.length}</Badge>
                  )}
                </Button>

                {/* Active Filters */}
                {activeFilters.map((filter) => (
                  <Badge key={filter} variant="outline" className="gap-1">
                    {filter}
                    <button
                      onClick={() => {
                        if (selectedCategory) setSelectedCategory("");
                        if (selectedLevel) setSelectedLevel("");
                      }}
                      className="ml-1 rounded hover:bg-surface-2"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </Badge>
                ))}
              </div>

              <div className="flex items-center gap-3">
                <Select
                  options={sortOptions}
                  value={selectedSort}
                  onChange={setSelectedSort}
                  className="w-48"
                />
                <div className="hidden border border-border rounded-lg sm:flex">
                  <button
                    onClick={() => setViewMode("grid")}
                    className={`p-2 ${viewMode === "grid" ? "bg-surface text-foreground" : "text-muted-foreground"}`}
                  >
                    <Grid className="h-5 w-5" />
                  </button>
                  <button
                    onClick={() => setViewMode("list")}
                    className={`p-2 ${viewMode === "list" ? "bg-surface text-foreground" : "text-muted-foreground"}`}
                  >
                    <List className="h-5 w-5" />
                  </button>
                </div>
              </div>
            </div>

            {/* Mobile Filters */}
            {showFilters && (
              <div className="mb-6 rounded-xl border border-border bg-surface p-4 lg:hidden animate-slideIn">
                <div className="mb-4">
                  <h3 className="mb-2 font-medium text-foreground">Danh mục</h3>
                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={() => setSelectedCategory("")}
                      className={`rounded-lg px-3 py-1.5 text-sm ${
                        !selectedCategory
                          ? "bg-primary-600 text-white"
                          : "bg-surface-2 text-muted-foreground"
                      }`}
                    >
                      Tất cả
                    </button>
                    {mockCategories.map((cat) => (
                      <button
                        key={cat._id}
                        onClick={() => setSelectedCategory(cat._id)}
                        className={`rounded-lg px-3 py-1.5 text-sm ${
                          selectedCategory === cat._id
                            ? "bg-primary-600 text-white"
                            : "bg-surface-2 text-muted-foreground"
                        }`}
                      >
                        {cat.name}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <h3 className="mb-2 font-medium text-foreground">Level</h3>
                  <div className="flex flex-wrap gap-2">
                    {levelOptions.slice(1).map((level) => (
                      <button
                        key={level.value}
                        onClick={() => setSelectedLevel(level.value)}
                        className={`rounded-lg px-3 py-1.5 text-sm ${
                          selectedLevel === level.value
                            ? "bg-primary-600 text-white"
                            : "bg-surface-2 text-muted-foreground"
                        }`}
                      >
                        {level.label}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="mt-4 flex gap-2">
                  <Button variant="outline" size="sm" className="flex-1" onClick={clearFilters}>
                    Xóa bộ lọc
                  </Button>
                  <Button size="sm" className="flex-1" onClick={() => setShowFilters(false)}>
                    Áp dụng
                  </Button>
                </div>
              </div>
            )}

            {/* Course List */}
            <CourseList
              courses={mockCourses}
              variant={viewMode}
              emptyMessage="Không tìm thấy khóa học nào phù hợp với bộ lọc của bạn."
            />
          </div>
        </div>
      </div>
    </main>
  );
}
