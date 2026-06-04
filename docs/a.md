Công nghệ bắt buộc NextJS (App Router) + Tailwind CSS + NodeJS/ExpressJS + MongoDB/PostgreSQL + GitHub

Đề Tài:
2 🎓 Giáo dục & Elearning Nền tảng học trực tuyến mini: Upload bài
giảng, theo dõi tiến độ học viên, quiz tự
động chấm điểm Thanh toán học phí (Stripe/Momo mock), chứng chỉ hoàn thành tự động, phân tích học lực

III. YÊU CẦU KỸ THUẬT BẮT BUỘC

Mọi đề tài đều phải đáp ứng các yêu cầu kỹ thuật cốt lõi sau. Mục có dấu ✅ là bắt buộc, thiếu sẽ bị trừ điểm nặng. Mục ⭐ là khuyến khích và tính điểm cộng.

# Hạng mục Yêu cầu chi tiết Bắt buộc? Ghi chú

1 NextJS App Router Sử dụng App Router (Next.js 14+), có ít nhất 5 trang/route, Dynamic Route, Nested Layout ✅ Bắt buộc Không dùng Pages Router
2 Tailwind CSS Giao diện Responsive (Mobile, Tablet, Desktop), component tái sử dụng, dark mode (tuỳ chọn) ✅ Bắt buộc
3 Rendering Strategy Áp dụng đúng ít nhất 2 trong 3: SSR, SSG, ISR. Giải thích lý do chọn trong báo cáo ✅ Bắt buộc
4 State Management useState/useEffect cho component level, Context API hoặc Zustand cho global state ✅ Bắt buộc
5 Form & Validation React Hook Form + Zod hoặc tương đương. Ít nhất 2 form có validate phức tạp ✅ Bắt buộc
6 NodeJS/ExpressJS API Kiến trúc MVC/Router-Controller, ít nhất 4
entity, đầy đủ CRUD, trả về JSON chuẩn REST ✅ Bắt buộc
7 Database & ORM MongoDB (Mongoose) hoặc PostgreSQL (Prisma). Có migration/seed data mẫu ✅ Bắt buộc
8 Authentication JWT + Refresh Token hoặc NextAuth.js. Phân quyền ít nhất 2 role (Admin/User) ✅ Bắt buộc
9 Server Actions (Next.js) Ít nhất 1 tính năng sử dụng Server Actions thay thế REST API call ✅ Bắt buộc
10 Tính năng nâng cao (≥2) Chọn ≥2 trong số: (a) Realtime (Socket.io
/ SSE), (b) File upload (Cloudinary/S3),
(c) Gửi Email (Nodemailer/Resend),
(d) Xuất PDF/Excel, (e) Tích hợp AI API
(OpenAI/Gemini), (f) OAuth Social Login,
(g) Map integration, (h) Thanh toán mock, (i) PWA offline ✅ Bắt buộc Mỗi tính năng nâng cao thêm = điểm cộng
11 Deployment Frontend: Vercel | Backend:
Render/Railway | DB: Atlas/Supabase |
Domain custom (tuỳ chọn) ✅ Bắt buộc Link live phải hoạt động lúc bảo vệ
12 GitHub & DevOps Branching (feature/fix/hotfix), ≥20 commit meaningful mỗi thành viên, PR review,
README đầy đủ, .env.example ✅ Bắt buộc GitHub commit history chứng minh đóng góp cá nhân
13 SEO &
Performance Metadata động (generateMetadata),
Image Optimization (next/image), Core
Web Vitals cơ bản ⭐
Khuyến khích
14 Testing Unit test ít nhất 3 function backend
(Jest/Vitest), hoặc E2E cơ bản
(Playwright/Cypress) ⭐
Khuyến khích Điểm cộng

5.2. CLO1 – Phát triển Frontend (4.0 điểm)
Tiêu chí CLO1 – Frontend Fail (<4đ)
0–39% Beginning
(4–5.4đ) 40–
54% Developing
(5.5–6.9đ) 55–
69% Sufficient (7–8.4đ) 70–84% Điểm tối đa
FE1. Giao diện & Responsive Giao diện thô, vỡ layout trên mobile Responsive cơ
bản, còn lỗi UI nhỏ Responsive tốt, UI nhất quán, component rõ ràng UI chuyên nghiệp, dark mode hoặc theme, animation mượt 1.5
FE2. NextJS App Router & Routing Cấu trúc thư mục
sai, route không hoạt động Route hoạt động, thiếu dynamic route hoặc layout Có dynamic route, nested layout, navigation đúng Có loading.tsx, error.tsx,
parallel/intercepting route 1.0
FE3. Rendering
Strategy
(SSR/SSG/ISR) Không áp dụng hoặc áp dụng sai Áp dụng 1 strategy nhưng chưa giải thích Áp dụng đúng ≥2 strategy, giải thích trong báo cáo Tối ưu hóa chiến lược render theo từng route cụ thể 0.8
FE4. State Management Không quản lý state hoặc
prop drilling nhiều tầng useState cơ bản, chưa có global state Context API hoặc Zustand cho shared state State phức tạp: optimistic update, cache, revalidation 0.7
FE5. Form &
Validation
(Zod/RHF) Form không có validate hoặc validate sai Validate một số trường cơ bản Zod schema đầy đủ, error message rõ ràng, UX tốt Validate phức tạp: cross-field, async, custom rules 1.0

5.3. CLO1 – Phát triển Backend (4.0 điểm)
Tiêu chí CLO1 – Backend Fail
(<4đ) 0–
39% Beginning
(4–5.4đ)
40–54% Developing
(5.5–6.9đ) 55–
69% Sufficient (7–8.4đ) 70– 84% Điểm tối đa
BE1. REST API Design API không theo chuẩn REST, status code sai CRUD cơ bản
≥2 entity, thiếu validation Đầy đủ CRUD ≥4
entity, validate input, error handling Phân tầng rõ
(Router/Controller/Service), middleware tái sử dụng 1.2
BE2. Database& ORM Không kết nối
được DB hoặc
schema
sai Schema đơn giản, query
thô (không dùng ORM đúng) Schema quan hệ rõ ràng, có migration/seed, query tối ưu cơ bản Index, populate/join hiệu quả, transaction ít nhất 1 use case 1.0
BE3.
Authentication
& Authorization Không có xác thực Auth cơ bản (đăng nhập/đăng ký), chưa phân quyền JWT + Refresh token, phân quyền ≥2 role, middleware bảo vệ route OAuth social login, rate limiting, token blacklist/rotation 0.8
BE4. Tính năng nâng cao (≥2) Không có tính năng nâng cao 1 tính năng nâng cao hoạt động một phần ≥2 tính năng nâng cao hoạt động đầy đủ ≥3 tính năng nâng cao, tích hợp AI API hoặc Realtime 1.0

5.4. CLO2 – Triển khai & Vận hành (2.0 điểm)
Tiêu chí
CLO2 – Triển khai & Vận hành Fail (<4đ) 0– 39% Beginning
(4–5.4đ) 40–
54% Developing (5.5–
6.9đ) 55–69% Sufficient (7–8.4đ) 70–84% Điểm tối đa
DE1.
Deployment Frontend Không deploy hoặc link không hoạt động Deploy Vercel nhưng build error / tính năng thiếu Deploy Vercel hoạt động đầy đủ, biến môi trường đúng Custom domain,
CI/CD tự động (GitHub Actions → Vercel) 0.5
DE2.
Deployment
Backend &
DB Không deploy backend/DB Deploy nhưng không kết nối được DB từ production Backend + DB hoạt động ổn định, .env production đúng Health check endpoint, logging, auto-restart (PM2/Docker) 0.5
DE3. GitHub
Workflow &
Commit History < 5 commit / thành viên hoặc commit 1 lần duy nhất Commit đều nhau nhưng commit message không chuẩn ≥20 commit meaningful/người, có branch feature, có PR PR có review comment, issue tracking, semantic commit đầy đủ 1.0
DE4. Tài liệu & Vận hành Không có README
hoặc không chạy được theo README README có nhưng thiếu hướng dẫn cài đặt đầy đủ README đầy đủ:
setup local, deploy guide, .env.example Có sơ đồ kiến trúc,
API docs
(Swagger/Postman
collection) 0.5
DE5. Bảo vệ & Vấn đáp Không trình bày được hoặc demo lỗi hoàn toàn Demo được nhưng không trả lời được Demo mượt, trả lời
được ≥70% câu hỏi GV Giải thích sâu về kiến
trúc, trade-off, hướng mở rộng 1.0
câu hỏi kỹ thuật

5.5. Quy định điểm cộng (Extra Credit)
• Testing (Jest/Vitest unit test ≥5 test cases): +0.3 điểm
• PWA (Service Worker, offline mode): +0.2 điểm
• AI API thực sự (OpenAI/Gemini với tính năng hữu ích): +0.3 điểm
• Docker Compose (local dev): +0.2 điểm
• Đề tài kết hợp ≥2 domain (Y sinh + FinTech, v.v.): +0.2 điểm
⚠️ Điểm cộng tối đa +1.0, không làm điểm đồ án vượt quá 10.

6.6. Gợi ý Stack & Công cụ
Layer Công cụ / Thư viện gợi ý
UI Components shadcn/ui, Radix UI, Headless UI, Ant Design (nếu quen)
Charts Recharts, Chart.js, Victory, Nivo
Maps Leaflet.js (react-leaflet), Google Maps API, Mapbox
Realtime Socket.io, Pusher, Ably, SSE (EventSource)
File Upload Cloudinary SDK, AWS S3 (presigned URL), UploadThing
Email Nodemailer (SMTP), Resend, SendGrid
AI/LLM OpenAI SDK, Google Gemini API, Vercel AI SDK
PDF/Excel PDFKit, jsPDF, ExcelJS, react-pdf
Auth NextAuth.js v5, Jose (JWT manual), Passport.js
Testing Jest, Vitest, Supertest (API), Playwright (E2E)
Deploy Vercel (FE), Render/Railway (BE), MongoDB Atlas, Supabase, Neon (PostgreSQL)
