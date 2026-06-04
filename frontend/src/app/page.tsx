import Hero, { Features, Testimonials, CTASection } from "@/components/home/Hero";
import { Categories } from "@/components/home/Categories";
import { CourseSection } from "@/components/course/CourseList";
import { Button } from "@/components/ui/Button";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "DinHaoHoc - Học tiếng Anh trực tuyến hàng đầu Việt Nam",
  description: "Nền tảng học tiếng Anh trực tuyến với các khóa học chất lượng cao từ cơ bản đến nâng cao. IELTS, TOEIC, giao tiếp, ngữ pháp và từ vựng.",
  keywords: "học tiếng Anh, khóa học tiếng Anh online, IELTS, TOEIC, giao tiếp tiếng Anh",
  openGraph: {
    title: "DinHaoHoc - Học tiếng Anh trực tuyến",
    description: "Nền tảng học tiếng Anh trực tuyến hàng đầu Việt Nam",
    type: "website",
  },
};

// Mock data for demo purposes
const mockCategories = [
  { _id: "1", name: "IELTS", slug: "ielts", courseCount: 45 },
  { _id: "2", name: "TOEIC", slug: "toeic", courseCount: 38 },
  { _id: "3", name: "Giao tiếp", slug: "conversational", courseCount: 62 },
  { _id: "4", name: "Ngữ pháp", slug: "grammar", courseCount: 28 },
  { _id: "5", name: "Từ vựng", slug: "vocabulary", courseCount: 35 },
  { _id: "6", name: "Business", slug: "business", courseCount: 24 },
];

const mockFeaturedCourses = [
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
    description: "Phương pháp luyện thi TOEIC đạt 900+ điểm trong 3 tháng với các tips và tricks hiệu quả.",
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
  {
    _id: "4",
    title: "Business English - Giao tiếp chuyên nghiệp",
    slug: "business-english",
    description: "Khóa học Business English giúp bạn tự tin trong môi trường công sở quốc tế.",
    thumbnail: "https://images.unsplash.com/photo-1552664730-d307ca884978?w=400&h=300&fit=crop",
    price: 1999000,
    estimatedPrice: 2999000,
    level: "advanced" as const,
    status: "published" as const,
    category: { _id: "6", name: "Business", slug: "business" },
    instructor: { _id: "4", name: "Phạm Đức Anh", avatar: undefined },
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
];

const mockTrendingCourses = [
  {
    _id: "5",
    title: "Ngữ pháp tiếng Anh từ A đến Z",
    slug: "english-grammar-a-z",
    description: "Hệ thống ngữ pháp tiếng Anh toàn diện từ cơ bản đến nâng cao.",
    thumbnail: "https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?w=400&h=300&fit=crop",
    price: 499000,
    estimatedPrice: 799000,
    level: "beginner" as const,
    status: "published" as const,
    category: { _id: "4", name: "Ngữ pháp", slug: "grammar" },
    instructor: { _id: "5", name: "Hoàng Minh Tuệ", avatar: undefined },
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
    description: "Phương pháp học từ vựng hiệu quả qua hình ảnh và gắn kết với cuộc sống hàng ngày.",
    thumbnail: "https://images.unsplash.com/photo-1546410531-bb4caa6b424d?w=400&h=300&fit=crop",
    price: 399000,
    estimatedPrice: 599000,
    level: "beginner" as const,
    status: "published" as const,
    category: { _id: "5", name: "Từ vựng", slug: "vocabulary" },
    instructor: { _id: "6", name: "Đỗ Thu Hà", avatar: undefined },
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
  {
    _id: "7",
    title: "IELTS Speaking - Nói lưu loát từ band 5.5 lên 8.0",
    slug: "ielts-speaking-tips",
    description: "Chiến lược và kỹ năng nói IELTS giúp bạn cải thiện điểm Speaking đáng kể.",
    thumbnail: "https://images.unsplash.com/photo-1573164713714-d95e436ab8d6?w=400&h=300&fit=crop",
    price: 899000,
    estimatedPrice: 1299000,
    level: "intermediate" as const,
    status: "published" as const,
    category: { _id: "1", name: "IELTS", slug: "ielts" },
    instructor: { _id: "1", name: "Nguyễn Văn Minh", avatar: undefined },
    enrolledCount: 1560,
    totalLessons: 40,
    rating: 4.9,
    reviewCount: 234,
    isFeatured: true,
    isBestseller: false,
    tags: ["IELTS", "Speaking"],
    requirements: [],
    benefits: [],
    chapters: [],
    createdAt: "2024-02-01",
    updatedAt: "2024-03-12",
  },
  {
    _id: "8",
    title: "Phát âm chuẩn American English",
    slug: "american-english-pronunciation",
    description: "Khóa học giúp bạn phát âm chuẩn American English như người bản xứ.",
    thumbnail: "https://images.unsplash.com/photo-1478737270239-2f02b77fc618?w=400&h=300&fit=crop",
    price: 599000,
    estimatedPrice: 899000,
    level: "beginner" as const,
    status: "published" as const,
    category: { _id: "3", name: "Giao tiếp", slug: "conversational" },
    instructor: { _id: "7", name: "Michael Johnson", avatar: undefined },
    enrolledCount: 2780,
    totalLessons: 35,
    rating: 4.8,
    reviewCount: 456,
    isFeatured: false,
    isBestseller: true,
    tags: ["Phát âm", "American"],
    requirements: [],
    benefits: [],
    chapters: [],
    createdAt: "2024-01-25",
    updatedAt: "2024-02-25",
  },
];

export default function HomePage() {
  return (
    <main className="min-h-screen">
      {/* Hero Section */}
      <Hero />

      {/* Categories Section */}
      <Categories categories={mockCategories} />

      {/* Featured Courses */}
      <CourseSection
        title="Khóa học nổi bật"
        subtitle="Những khóa học được yêu thích nhất"
        courses={mockFeaturedCourses}
        viewAllHref="/courses?featured=true"
      />

      {/* Features */}
      <Features />

      {/* Trending Courses */}
      <CourseSection
        title="Xu hướng học tập"
        subtitle="Khóa học được quan tâm nhiều nhất tuần này"
        courses={mockTrendingCourses}
        viewAllHref="/courses?sort=trending"
      />

      {/* Testimonials */}
      <Testimonials />

      {/* CTA Section */}
      <CTASection />
    </main>
  );
}
