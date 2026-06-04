"use client";

import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { ArrowRight, Play, Users, BookOpen, Award, Star, CheckCircle, Zap, Globe, Headphones } from "lucide-react";

const stats = [
  { icon: Users, value: "50,000+", label: "Học viên" },
  { icon: BookOpen, value: "500+", label: "Khóa học" },
  { icon: Award, value: "10,000+", label: "Chứng chỉ" },
  { icon: Star, value: "4.8/5", label: "Đánh giá" },
];

const features = [
  {
    icon: Globe,
    title: "Học mọi lúc, mọi nơi",
    description: "Truy cập khóa học trên mọi thiết bị: máy tính, tablet, điện thoại.",
  },
  {
    icon: Play,
    title: "Học qua video chất lượng cao",
    description: "Nội dung bài giảng được ghi hình chuyên nghiệp với hình ảnh sắc nét.",
  },
  {
    icon: Award,
    title: "Chứng chỉ có giá trị",
    description: "Nhận chứng chỉ hoàn thành khóa học được công nhận.",
  },
  {
    icon: Headphones,
    title: "Hỗ trợ 24/7",
    description: "Đội ngũ hỗ trợ luôn sẵn sàng giải đáp thắc mắc của bạn.",
  },
];

const testimonials = [
  {
    name: "Nguyễn Thị Lan",
    role: "Học viên IELTS 7.5",
    avatar: "NTL",
    content: "Khóa học IELTS của DinHaoHoc giúp mình đạt được điểm số mong muốn chỉ trong 3 tháng. Giáo viên rất nhiệt tình và nội dung bài giảng rất dễ hiểu.",
    rating: 5,
  },
  {
    name: "Trần Minh Tuấn",
    role: "Học viên Tiếng Anh giao tiếp",
    avatar: "TMT",
    content: "Sau khi hoàn thành khóa học giao tiếp, mình tự tin giao tiếp tiếng Anh trong công việc. Phương pháp học rất thực tế và hiệu quả.",
    rating: 5,
  },
  {
    name: "Lê Hoàng Nam",
    role: "Học viên TOEIC 900+",
    avatar: "LHN",
    content: "Điểm TOEIC của mình tăng từ 550 lên 920 sau khóa học. Các bài tập luyện nghe và đọc rất sát với đề thi thật.",
    rating: 5,
  },
];

export default function Hero() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-primary-50 via-background to-secondary-50">
      {/* Background decoration */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 h-80 w-80 rounded-full bg-primary-200/30 blur-3xl" />
        <div className="absolute -bottom-40 -left-40 h-80 w-80 rounded-full bg-secondary-200/30 blur-3xl" />
      </div>

      <div className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-24 lg:px-8 lg:py-32">
        <div className="grid gap-12 lg:grid-cols-2 lg:gap-8 items-center">
          {/* Left - Content */}
          <div className="animate-fadeIn">
            <Badge variant="primary-light" className="mb-4">
              <Zap className="mr-1 h-3 w-3" />
              Nền tảng học tiếng Anh hàng đầu Việt Nam
            </Badge>

            <h1 className="text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
              <span className="text-foreground">Học tiếng Anh </span>
              <span className="bg-gradient-to-r from-primary-600 to-secondary-600 bg-clip-text text-transparent">
                hiệu quả
              </span>
              <br />
              <span className="text-foreground">mỗi ngày</span>
            </h1>

            <p className="mt-6 text-lg text-muted-foreground max-w-xl">
              DinHaoHoc cung cấp các khóa học tiếng Anh chất lượng cao từ cơ bản đến nâng cao,
              giúp bạn tự tin giao tiếp và đạt được mục tiêu học tập của mình.
            </p>

            {/* CTA Buttons */}
            <div className="mt-8 flex flex-wrap gap-4">
              <Link href="/courses">
                <Button size="xl" className="gap-2 shadow-lg shadow-primary-500/25">
                  Khám phá khóa học
                  <ArrowRight className="h-5 w-5" />
                </Button>
              </Link>
              <Link href="/about">
                <Button variant="outline" size="xl">
                  Tìm hiểu thêm
                </Button>
              </Link>
            </div>

            {/* Stats */}
            <div className="mt-10 grid grid-cols-2 gap-6 sm:grid-cols-4">
              {stats.map((stat, index) => (
                <div
                  key={stat.label}
                  className="animate-fadeIn text-center"
                  style={{ animationDelay: `${index * 100}ms` }}
                >
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-primary-100">
                    <stat.icon className="h-6 w-6 text-primary-600" />
                  </div>
                  <div className="mt-2 text-2xl font-bold text-foreground">{stat.value}</div>
                  <div className="text-sm text-muted-foreground">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Right - Image */}
          <div className="relative animate-fadeIn" style={{ animationDelay: "200ms" }}>
            <div className="relative aspect-square max-w-lg mx-auto">
              {/* Main image */}
              <div className="absolute inset-0 rounded-3xl bg-gradient-to-br from-primary-500 to-secondary-500 p-1 shadow-2xl">
                <div className="relative h-full w-full overflow-hidden rounded-3xl bg-background">
                  <Image
                    src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=800&h=800&fit=crop"
                    alt="Học viên đang học tiếng Anh"
                    fill
                    className="object-cover"
                    priority
                  />
                </div>
              </div>

              {/* Floating cards */}
              <div className="absolute -left-8 top-1/4 rounded-xl border border-border bg-background/95 p-4 shadow-lg backdrop-blur animate-slideIn">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-success-light">
                    <CheckCircle className="h-5 w-5 text-success" />
                  </div>
                  <div>
                    <p className="text-sm font-medium">Bài học hoàn thành</p>
                    <p className="text-lg font-bold text-success">+1</p>
                  </div>
                </div>
              </div>

              <div className="absolute -right-4 bottom-1/4 rounded-xl border border-border bg-background/95 p-4 shadow-lg backdrop-blur animate-slideIn">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary-100">
                    <Award className="h-5 w-5 text-primary-600" />
                  </div>
                  <div>
                    <p className="text-sm font-medium">Chứng chỉ mới</p>
                    <p className="text-lg font-bold text-primary-600">IELTS 7.5</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function Features() {
  return (
    <section className="bg-surface py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <h2 className="text-3xl font-bold text-foreground sm:text-4xl">
            Tại sao chọn DinHaoHoc?
          </h2>
          <p className="mt-4 text-lg text-muted-foreground">
            Chúng tôi mang đến trải nghiệm học tập tốt nhất cho bạn
          </p>
        </div>

        <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((feature, index) => (
            <div
              key={feature.title}
              className="animate-fadeIn rounded-2xl border border-border bg-background p-6 text-center transition-all hover:shadow-lg"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-xl bg-gradient-to-br from-primary-100 to-secondary-100">
                <feature.icon className="h-7 w-7 text-primary-600" />
              </div>
              <h3 className="mt-4 text-lg font-semibold text-foreground">
                {feature.title}
              </h3>
              <p className="mt-2 text-sm text-muted-foreground">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Testimonials() {
  return (
    <section className="bg-background py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <h2 className="text-3xl font-bold text-foreground sm:text-4xl">
            Học viên nói gì về chúng tôi
          </h2>
          <p className="mt-4 text-lg text-muted-foreground">
            Những câu chuyện thành công từ học viên của DinHaoHoc
          </p>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {testimonials.map((testimonial, index) => (
            <div
              key={testimonial.name}
              className="animate-fadeIn rounded-2xl border border-border bg-surface p-6 transition-all hover:shadow-lg"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              {/* Stars */}
              <div className="flex gap-1">
                {Array.from({ length: testimonial.rating }).map((_, i) => (
                  <Star
                    key={i}
                    className="h-5 w-5 fill-warning text-warning"
                  />
                ))}
              </div>

              {/* Content */}
              <p className="mt-4 text-muted-foreground">&ldquo;{testimonial.content}&rdquo;</p>

              {/* Author */}
              <div className="mt-6 flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-primary-500 to-secondary-500 font-semibold text-white">
                  {testimonial.avatar}
                </div>
                <div>
                  <p className="font-medium text-foreground">{testimonial.name}</p>
                  <p className="text-sm text-muted-foreground">{testimonial.role}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function CTASection() {
  return (
    <section className="bg-gradient-to-br from-primary-600 to-secondary-600 py-16 sm:py-24">
      <div className="mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
        <h2 className="text-3xl font-bold text-white sm:text-4xl">
          Sẵn sàng bắt đầu hành trình học tiếng Anh?
        </h2>
        <p className="mt-4 text-lg text-white/80">
          Đăng ký ngay hôm nay và nhận ưu đãi giảm giá 20% cho khóa học đầu tiên của bạn!
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-4">
          <Link href="/register">
            <Button
              size="xl"
              variant="secondary"
              className="gap-2 bg-white text-primary-700 hover:bg-white/90"
            >
              Đăng ký miễn phí
              <ArrowRight className="h-5 w-5" />
            </Button>
          </Link>
          <Link href="/courses">
            <Button
              size="xl"
              variant="outline"
              className="border-white text-white hover:bg-white/10"
            >
              Xem khóa học
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
}
