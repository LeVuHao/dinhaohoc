import mongoose from "mongoose";
import dotenv from "dotenv";
import bcrypt from "bcryptjs";

dotenv.config();

import User from "../models/User.js";
import Course from "../models/Course.js";
import Chapter from "../models/Chapter.js";
import Lesson from "../models/Lesson.js";
import Category from "../models/Category.js";
import connectDB from "../config/database.js";

// Seed categories
const categories = [
  { name: "IELTS", slug: "ielts", description: "Chuẩn bị cho kỳ thi IELTS", icon: "graduation-cap", order: 1 },
  { name: "TOEFL", slug: "toefl", description: "Luyện thi TOEFL iBT và PBT", icon: "file-text", order: 2 },
  { name: "Grammar", slug: "grammar", description: "Ngữ pháp tiếng Anh từ cơ bản đến nâng cao", icon: "book-open", order: 3 },
  { name: "Vocabulary", slug: "vocabulary", description: "Mở rộng vốn từ vựng tiếng Anh", icon: "abc", order: 4 },
  { name: "Speaking", slug: "speaking", description: "Kỹ năng giao tiếp và phát âm", icon: "mic", order: 5 },
  { name: "Listening", slug: "listening", description: "Luyện nghe hiểu tiếng Anh", icon: "headphones", order: 6 },
  { name: "Reading", slug: "reading", description: "Kỹ năng đọc hiểu", icon: "book", order: 7 },
  { name: "Writing", slug: "writing", description: "Kỹ năng viết tiếng Anh", icon: "pen-tool", order: 8 },
  { name: "Business English", slug: "business-english", description: "Tiếng Anh thương mại và giao tiếp công sở", icon: "briefcase", order: 9 },
  { name: "Kids English", slug: "kids-english", description: "Tiếng Anh cho trẻ em", icon: "smile", order: 10 },
];

const seedData = async () => {
  try {
    await connectDB();
    console.log("Đang kết nối MongoDB...");

    // Xóa dữ liệu cũ
    await mongoose.connection.dropDatabase();
    console.log("Đã xóa database cũ");

    // Seed categories
    await Category.insertMany(categories);
    console.log(`Đã tạo ${categories.length} danh mục`);

    // Tạo tài khoản admin
    const admin = await User.create({
      name: "Admin User",
      email: "admin@dinhaohoc.com",
      password: "admin123",
      role: "admin",
      bio: "Quản trị viên hệ thống",
    });
    console.log("Đã tạo admin:", admin.email);

    // Tạo tài khoản teacher
    const teacher = await User.create({
      name: "Teacher John",
      email: "teacher@dinhaohoc.com",
      password: "teacher123",
      role: "teacher",
      bio: "Giảng viên tiếng Anh với 10 năm kinh nghiệm giảng dạy TOEIC và IELTS.",
    });
    console.log("Đã tạo teacher:", teacher.email);

    // Tạo tài khoản student
    const student = await User.create({
      name: "Student Alice",
      email: "student@dinhaohoc.com",
      password: "student123",
      role: "student",
      bio: "Học viên đang học tiếng Anh giao tiếp.",
    });
    console.log("Đã tạo student:", student.email);

    // Tạo khóa học mẫu (đã xuất bản)
    const course1 = await Course.create({
      title: "English Grammar Masterclass",
      description:
        "Khóa học ngữ pháp tiếng Anh toàn diện dành cho người đi làm và sinh viên. Bạn sẽ nắm vững các cấu trúc ngữ pháp từ cơ bản đến nâng cao, cải thiện kỹ năng viết và nói một cách tự tin.",
      shortDescription:
        "Ngữ pháp tiếng Anh từ cơ bản đến nâng cao cho người đi làm.",
      price: 499000,
      discountPrice: 299000,
      level: "intermediate",
      category: "Grammar",
      language: "English",
      requirements: [
        "Có kiến thức tiếng Anh cơ bản",
        "Máy tính hoặc điện thoại có kết nối internet",
      ],
      outcomes: [
        "Sử dụng thành thạo 12 thì trong tiếng Anh",
        "Viết câu phức tạp không lỗi",
        "Tự tin giao tiếp trong công việc",
      ],
      status: "published",
      instructor: teacher._id,
      totalStudents: 156,
      totalLessons: 3,
      totalDuration: 2220,
      rating: 4.7,
      totalRatings: 89,
      isFree: false,
      isFeatured: true,
    });

    // Tạo khóa học nháp (draft)
    const course2 = await Course.create({
      title: "IELTS Speaking Band 7+",
      description:
        "Khóa học luyện thi IELTS Speaking từ cơ bản đến nâng cao. Học cách trả lời các dạng câu hỏi Part 1, Part 2 và Part 3 một cách hiệu quả để đạt band điểm 7.0 trở lên.",
      shortDescription: "Luyện thi IELTS Speaking đạt Band 7+",
      price: 799000,
      level: "advanced",
      category: "IELTS",
      language: "English",
      requirements: [
        "IELTS target score 6.5+",
        "Máy tính có micro để luyện nói",
      ],
      outcomes: [
        "Trả lời fluently không gian đợi",
        "Sử dụng vocabulary và grammar nâng cao",
        "Đạt Band 7.0+ Speaking",
      ],
      status: "draft",
      instructor: teacher._id,
      totalStudents: 0,
      totalLessons: 0,
      totalDuration: 0,
      isFree: false,
      isFeatured: false,
    });

    // Tạo khóa học chờ duyệt (pending)
    const course3 = await Course.create({
      title: "Business English for Meetings",
      description:
        "Khóa học tiếng Anh thương mại dành cho người đi làm. Học cách tham gia các cuộc họp, thuyết trình và đàm phán bằng tiếng Anh một cách chuyên nghiệp.",
      shortDescription: "Tiếng Anh thương mại cho người đi làm",
      price: 699000,
      level: "intermediate",
      category: "Business English",
      language: "English",
      status: "pending",
      instructor: teacher._id,
      totalStudents: 0,
      totalLessons: 0,
      totalDuration: 0,
      isFree: false,
    });

    // Tạo khóa học miễn phí
    const course4 = await Course.create({
      title: "500 Essential English Vocabulary",
      description:
        "Learn 500 most common English vocabulary words for daily communication. Each word comes with pronunciation, meaning, examples, and illustrations for easy memorization.",
      shortDescription: "500 common vocabulary words for beginners",
      price: 0,
      level: "beginner",
      category: "Vocabulary",
      language: "English",
      status: "published",
      instructor: teacher._id,
      totalStudents: 234,
      totalLessons: 10,
      totalDuration: 3600,
      rating: 4.5,
      totalRatings: 45,
      isFree: true,
    });

    // Tạo thêm khóa học nổi bật
    const course5 = await Course.create({
      title: "Complete IELTS Preparation Course",
      description:
        "Khóa học luyện thi IELTS toàn diện, bao gồm cả 4 kỹ năng: Listening, Reading, Writing, Speaking. Đạt điểm cao với phương pháp giảng dạy hiệu quả.",
      shortDescription: "Luyện thi IELTS toàn diện - Band 7+",
      price: 1299000,
      discountPrice: 899000,
      level: "intermediate",
      category: "IELTS",
      language: "English",
      status: "published",
      instructor: teacher._id,
      totalStudents: 512,
      totalLessons: 25,
      totalDuration: 18000,
      rating: 4.8,
      totalRatings: 156,
      isFree: false,
      isFeatured: true,
    });

    console.log("Đã tạo khóa học:", course1.title);
    console.log("Đã tạo khóa học:", course2.title);
    console.log("Đã tạo khóa học:", course3.title);
    console.log("Đã tạo khóa học:", course4.title);
    console.log("Đã tạo khóa học:", course5.title);

    // Tạo chapters cho course1 (published)
    const chapter1 = await Chapter.create({
      title: "Basic Tenses - Thì cơ bản",
      description:
        "Học các thì cơ bản: Hiện tại đơn, Quá khứ đơn, Tương lai đơn",
      order: 1,
      course: course1._id,
    });

    const chapter2 = await Chapter.create({
      title: "Progressive Tenses - Thì tiếp diễn",
      description:
        "Các thì tiếp diễn: Hiện tại tiếp diễn, Quá khứ tiếp diễn, Tương lai tiếp diễn",
      order: 2,
      course: course1._id,
    });

    // Tạo lessons cho chapter 1
    await Lesson.create({
      title: "Present Simple - Hiện tại đơn",
      description: "Cách thành lập và sử dụng thì Hiện tại đơn",
      content:
        "Thì Hiện tại đơn (Present Simple) được dùng để diễn tả thói quen, sự thật chung, và các sự kiện lặp đi lặp lại.",
      videoUrl: "",
      videoDuration: 900,
      documentUrl: "",
      documentType: "none",
      order: 1,
      chapter: chapter1._id,
      course: course1._id,
      isFree: true,
      type: "video",
    });

    await Lesson.create({
      title: "Past Simple - Quá khứ đơn",
      description: "Cách thành lập và sử dụng thì Quá khứ đơn",
      content:
        "Thì Quá khứ đơn (Past Simple) được dùng để diễn tả các sự kiện đã xảy ra và kết thúc trong quá khứ.",
      videoUrl: "",
      videoDuration: 720,
      documentUrl: "",
      documentType: "none",
      order: 2,
      chapter: chapter1._id,
      course: course1._id,
      isFree: false,
      type: "video",
    });

    // Tạo lesson cho chapter 2
    await Lesson.create({
      title: "Present Continuous - Hiện tại tiếp diễn",
      description: "Cách thành lập và sử dụng thì Hiện tại tiếp diễn",
      content:
        "Thì Hiện tại tiếp diễn (Present Continuous) được dùng để diễn tả hành động đang xảy ra tại thời điểm nói.",
      videoUrl: "",
      videoDuration: 600,
      documentUrl: "",
      documentType: "none",
      order: 1,
      chapter: chapter2._id,
      course: course1._id,
      isFree: false,
      type: "video",
    });

    console.log("Đã tạo chapters và lessons");

    console.log("\n=== Seed hoàn tất ===");
    console.log("Tài khoản demo:");
    console.log("  Admin:   admin@dinhaohoc.com / admin123");
    console.log("  Teacher: teacher@dinhaohoc.com / teacher123");
    console.log("  Student: student@dinhaohoc.com / student123");

    process.exit(0);
  } catch (error) {
    console.error("Seed thất bại:", error);
    process.exit(1);
  }
};

seedData();
