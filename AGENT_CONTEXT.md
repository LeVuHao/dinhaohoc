# AGENT_CONTEXT.md — DinHaoHoc Online English Learning Platform

> File này chứa toàn bộ ngữ cảnh nghiệp vụ, tiêu chí chấm điểm, gap analysis và hướng dẫn implementation cho agent Claude đọc và thực hiện đúng tuyệt đối các tiêu chí. KHÔNG bỏ qua bất kỳ mục nào.

---

## PHẦN 1: TỔNG QUAN ĐỀ TÀI

**Tên dự án:** DinHaoHoc — Nền tảng học tiếng Anh trực tuyến clone Udemy

**Mục tiêu:** Xây dựng hệ thống elearning hoàn chỉnh với 3 nhóm người dùng: Teacher (giảng viên), Student (học viên), Admin (quản trị viên).

**Stack công nghệ (bắt buộc theo đề tài):**
- Frontend: **NextJS 16.2.6 (App Router)** + React 19 + Tailwind CSS 4 + Zustand
- Backend: **NodeJS / Express 5** (ES Modules, `type: "module"`)
- Database: **MongoDB 7** (Mongoose 9.6)
- Container: **Docker Compose**
- Auth: **JWT + Refresh Token**
- Payments: **VNPay Sandbox**
- File Upload: **Cloudinary**
- AI: **OpenAI API** (mock mode khi không có API key)
- Email: **Nodemailer** (cần triển khai)

**Cấu trúc thư mục chính xác (QUAN TRỌNG):**
```
d:\dinhaohoc\
├── docs/
│   ├── nghipvu.md          # Chức năng nghiệp vụ
│   └── a.md                # Tiêu chí chấm điểm
├── frontend/               # NextJS App Router
│   ├── src/
│   │   ├── app/            # App Router pages
│   │   ├── components/     # UI components
│   │   ├── stores/         # Zustand stores
│   │   ├── lib/            # API clients, utilities
│   │   └── types/          # TypeScript types
│   ├── package.json
│   └── next.config.ts
├── backend/                # NodeJS/Express (ES Modules)
│   ├── src/
│   │   ├── index.js        # MAIN ENTRY POINT (KHÔNG phải server.js)
│   │   ├── config/
│   │   │   ├── index.js    # Environment config
│   │   │   └── database.js  # MongoDB connection
│   │   ├── models/         # Mongoose schemas (13 models)
│   │   ├── routes/         # Express routers (16 route files)
│   │   ├── services/       # Business logic (18 services)
│   │   ├── middlewares/    # Auth, error handling, validation
│   │   └── utils/          # Seed data, helpers
│   └── package.json
├── docker-compose.yml
└── .env.example
```

---

## PHẦN 2: NGHIỆP VỤ CHI TIẾT (trích nguyên từ `docs/nghiepvu.md`)

### 2.1. Chức năng cho USER (Teacher) — 5 mục

1. **Quản lý khoá học**
   - Thêm, sửa, xóa, xem danh sách khóa học
   - Thời gian kết thúc của khóa học tính từ lúc mua
   - Trạng thái: `draft` | `pending` | `published` | `rejected` | `locked` | `banned`

2. **Quản lý nội dung**
   - Chương (Chapter), bài học (Lesson)
   - Video, PDF, danh mục (Category), tag, level
   - Level: beginner | intermediate | advanced

3. **Quản lý trạng thái khóa học**
   - `draft` — bản nháp, chỉ giáo viên thấy
   - `pending` — đang chờ phê duyệt từ admin
   - `published` — đã xuất bản, ai cũng thấy
   - `rejected` — bị admin từ chối
   - `locked` — không còn bán nhưng học viên đã mua vẫn được học tiếp
   - `banned` — bị admin ban vì vi phạm khi đang published

4. **Quản lý bài tập (Exercise)**
   - Bài tập nằm trong bài học (Lesson)
   - Loại: trắc nghiệm (single-choice), chọn nhiều câu (multiple-choice), điền ô trống (fill-blank), viết câu (short-answer)
   - Chấm điểm tự động theo đáp án có sẵn

5. **Quản lý học viên**
   - Cấm học viên khỏi khóa học
   - Mời học viên theo tên để học miễn phí

6. **Thống kê số liệu**
   - Số bài học, số quiz, số học viên, tiến độ xuất bản

### 2.2. Chức năng cho User (Student) — 6 mục

1. **Quản lý khóa học cá nhân** — xem chi tiết khóa học đã đăng ký
2. **Quản lý giỏ hàng** — thêm, xóa khóa học khỏi giỏ hàng
3. **Học bài** — xem video / tài liệu PDF, lưu ghi chú trong video
4. **Làm bài tập** — làm các bài tập teacher cho sẵn, chấm điểm tự động
5. **Theo dõi tiến độ** — đánh dấu bài học hoàn thành, % tiến độ
6. **Quản lý bài tập** — giống teacher + dùng AI tạo bài tập (OpenAI API key)

### 2.3. Chức năng hệ thống — 5 mục

1. **Xác thực** — Đăng ký, đăng nhập, OAuth (Google), đăng xuất, JWT + Refresh Token
2. **Tìm kiếm và lọc** — Theo tên, danh mục, level, trạng thái, giá
3. **Recommend** — Gợi ý theo danh mục / level / lịch sử xem
4. **Thanh toán** — Thanh toán online VNPay (sandbox)
5. **Chứng chỉ** — Cấp chứng chỉ khi hoàn thành 100% khóa học

### 2.4. Quản trị viên (Admin) — 3 mục

1. **Quản lý khoá học** — duyệt, ban khóa học
2. **Quản lý tài khoản** — xem, cấm, phân quyền user
3. **Thống kê số liệu tổng quan** — dashboard admin

---

## PHẦN 3: TIÊU CHÍ CHẤM ĐIỂM CHI TIẾT (trích nguyên từ `docs/a.md`)

### 3.1. Yêu cầu kỹ thuật bắt buộc (14 mục)

| # | Yêu cầu | Chi tiết | Trạng thái hiện tại |
|---|----------|----------|----------------------|
| 1 | **NextJS App Router** | ≥5 trang/route, Dynamic Route, Nested Layout, loading.tsx, error.tsx | ✅ Có 15+ trang, có Nested Layout, có error.tsx |
| 2 | **Tailwind CSS** | Responsive (Mobile/Tablet/Desktop), component tái sử dụng, dark mode (tuỳ chọn) | ✅ |
| 3 | **Rendering Strategy** | Áp dụng đúng ≥2 trong 3: SSR, SSG, ISR. Giải thích trong báo cáo. | ⚠️ Chưa rõ ràng, cần kiểm tra từng route |
| 4 | **State Management** | useState/useEffect cấp component, Context API hoặc Zustand cho global state | ✅ Zustand (auth store, wishlist store) |
| 5 | **Form & Validation** | React Hook Form + Zod. ≥2 form phức tạp (cross-field, async, custom rules) | ✅ |
| 6 | **NodeJS/Express API** | Kiến trúc MVC/Router-Controller, ≥4 entity, đầy đủ CRUD, JSON REST | ✅ 13 entity, 16 routes, full CRUD |
| 7 | **Database & ORM** | MongoDB (Mongoose). Migration/seed data mẫu | ✅ 13 models, seed script tồn tại |
| 8 | **Authentication** | JWT + Refresh Token. Phân quyền ≥2 role (Admin/User). Middleware bảo vệ route | ✅ 3 role, middleware auth + role |
| 9 | **Server Actions (Next.js)** | ≥1 tính năng dùng Server Actions thay REST API call | ❌ CHƯA CÓ — **CẦN TRIỂN KHAI** |
| 10 | **Tính năng nâng cao (≥2)** | Realtime / File upload / Email / PDF-Excel / AI API / OAuth / Payment mock / PWA | ✅ Cloudinary upload + AI API + VNPay mock = 3 tính năng |
| 11 | **Deployment** | Frontend: Vercel, Backend: Render/Railway, DB: Atlas | ⚠️ Cần verify link live lúc bảo vệ |
| 12 | **GitHub & DevOps** | Branching (feature/fix/hotfix), ≥20 commit meaningful, PR review, README, .env.example | ✅ .env.example có, cần kiểm tra commit history |
| 13 | **SEO & Performance** | Metadata động (generateMetadata), next/image, Core Web Vitals | ⚠️ Cơ bản, cần tối ưu |
| 14 | **Testing** | Unit test ≥3 function backend (Jest/Vitest) hoặc E2E (Playwright) | ✅ 6 test files |

### 3.2. CLO1 — Frontend (tổng 4.0 điểm)

| Tiêu chí | Tên | Điểm tối đa | Yêu cầu đạt điểm cao nhất (70-84%) |
|----------|-----|-------------|--------------------------------------|
| FE1 | Giao diện & Responsive | 1.5 | UI chuyên nghiệp, dark mode/theme, animation mượt |
| FE2 | NextJS App Router & Routing | 1.0 | loading.tsx, error.tsx, parallel/intercepting route |
| FE3 | Rendering Strategy (SSR/SSG/ISR) | 0.8 | Tối ưu hóa chiến lược render theo từng route cụ thể |
| FE4 | State Management | 0.7 | Optimistic update, cache, revalidation |
| FE5 | Form & Validation (Zod/RHF) | 1.0 | Cross-field validation, async validation, custom rules |

### 3.3. CLO1 — Backend (tổng 4.0 điểm)

| Tiêu chí | Tên | Điểm tối đa | Yêu cầu đạt điểm cao nhất (70-84%) |
|----------|-----|-------------|--------------------------------------|
| BE1 | REST API Design | 1.2 | Phân tầng rõ (Router/Controller/Service), middleware tái sử dụng |
| BE2 | Database & ORM | 1.0 | Index, populate/join hiệu quả, transaction ít nhất 1 use case |
| BE3 | Authentication & Authorization | 0.8 | OAuth social login, rate limiting, token blacklist/rotation |
| BE4 | Tính năng nâng cao (≥2) | 1.0 | ≥3 tính năng nâng cao, tích hợp AI API hoặc Realtime |

### 3.4. CLO2 — Triển khai & Vận hành (tổng 2.0 điểm)

| Tiêu chí | Tên | Điểm tối đa | Yêu cầu đạt điểm cao nhất (70-84%) |
|----------|-----|-------------|--------------------------------------|
| DE1 | Deployment Frontend | 0.5 | CI/CD tự động (GitHub Actions → Vercel), custom domain |
| DE2 | Deployment Backend & DB | 0.5 | Health check endpoint, logging, auto-restart (PM2/Docker) |
| DE3 | GitHub Workflow & Commit | 1.0 | PR có review comment, issue tracking, semantic commit |
| DE4 | Tài liệu & Vận hành | 0.5 | Sơ đồ kiến trúc, API docs (Swagger/Postman collection) |
| DE5 | Bảo vệ & Vấn đáp | 1.0 | Giải thích sâu về kiến trúc, trade-off, hướng mở rộng |

### 3.5. Điểm cộng (Extra Credit, tối đa +1.0)

| Tính năng | Điểm | Ghi chú |
|-----------|------|---------|
| Testing (Jest ≥5 test cases) | +0.3 | ✅ Đã có |
| PWA (Service Worker, offline) | +0.2 | ❌ Chưa có |
| AI API thực sự (OpenAI/Gemini) | +0.3 | ✅ Đã có |
| Docker Compose | +0.2 | ✅ Đã có |

**Tổng điểm cộng đã đạt: +0.8** (Testing + AI + Docker). Chưa có PWA (+0.2).

---

## PHẦN 4: GAP ANALYSIS — THỰC TRẠNG VS YÊU CẦU

### 4.1. Đã hoàn thành tốt (không cần làm thêm)

| Tiêu chí | Kết quả |
|----------|---------|
| CRUD ≥4 entity | ✅ 13 entity (User, Course, Chapter, Lesson, Exercise, Enrollment, Cart, Payment, Certificate, Note, Review, WishlistItem, Category) |
| JWT + Refresh Token + ≥2 role | ✅ 3 role (student/teacher/admin) |
| Form validation Zod + RHF | ✅ |
| Zustand global state | ✅ auth.ts, wishlistStore.ts |
| File upload Cloudinary | ✅ |
| AI API cho bài tập | ✅ OpenAI integration, mock fallback |
| Payment mock VNPay | ✅ |
| Docker Compose | ✅ +0.2 điểm cộng |
| Unit tests | ✅ 6 test files +0.3 điểm cộng |
| 15+ route pages | ✅ |
| App Router structure | ✅ |

### 4.2. Còn thiếu — Ưu tiên thực hiện

| Ưu tiên | Tiêu chí | Yêu cầu | Gap |
|---------|----------|---------|-----|
| **CAO** | BE9 — Server Actions | ≥1 tính năng dùng Server Actions thay REST API | ❌ CHƯA CÓ |
| **CAO** | BE3 bonus — OAuth | Google OAuth login | ⚠️ `googleId` có trong User model nhưng route chưa implement |
| **CAO** | DE4 — README | Sơ đồ kiến trúc + Swagger API docs | ❌ Không có README |
| **TRUNG BÌNH** | BE4 — Gửi Email | Nodemailer cho xác nhận thanh toán, chứng chỉ | ❌ Chưa có |
| **TRUNG BÌNH** | FE3 — Rendering Strategy | Đúng SSR/SSG/ISR cho từng route, ghi rõ trong báo cáo | ⚠️ Cần kiểm tra từng route |
| **TRUNG BÌNH** | CLO3 — SEO & Performance | Metadata động, next/image, Core Web Vitals | ⚠️ Cơ bản |
| **THẤP** | BE4 — Realtime | Socket.io cho thống kê live / chat | ❌ Chưa có |
| **THẤP** | DE1 — CI/CD | GitHub Actions → Vercel tự động | ⚠️ Cần thiết lập |
| **THẤP** | PWA offline | Service Worker, offline mode | ❌ +0.2 điểm cộng |

---

## PHẦN 5: HƯỚNG DẪN IMPLEMENTATION THEO TIÊU CHÍ

### 5.1. BE9 — Server Actions (BẮT BUỘC, chưa có)

**Yêu cầu:** Dùng NextJS Server Actions thay thế REST API call cho ít nhất 1 tính năng.

**Nên triển khai ở:**

```
frontend/src/app/student/my-courses/
├── actions.ts              # TẠO MỚI — Server Actions
│   ├── enrollCourse(courseId) → POST /api/enrollments
│   ├── markLessonComplete(courseId, lessonId) → POST /api/enrollments/progress
│   └── unenrollCourse(courseId) → DELETE /api/enrollments/:id

frontend/src/app/student/cart/
├── actions.ts             # TẠO MỚI — Server Actions
│   ├── addToCart(courseId) → POST /api/cart/items
│   └── removeFromCart(courseId) → DELETE /api/cart/items/:courseId
```

**Cách dùng trong component:**

```typescript
// Thay vì dùng fetch/axios:
await studentApi.enrollCourse(courseId);

// Dùng Server Action:
import { enrollCourse } from '@/app/student/my-courses/actions';

<form action={enrollCourse}>
  <input type="hidden" name="courseId" value={course._id} />
  <button type="submit">Đăng ký học</button>
</form>

// Hoặc gọi trực tiếp:
await enrollCourse({ courseId: course._id });
```

**Lưu ý quan trọng:**
- Server Actions cần `"use server"` directive ở đầu file
- Có thể gọi trực tiếp từ Server Components hoặc qua `startTransition` từ Client Components
- Cần parse cookies để lấy JWT token (dùng `cookies()` từ `next/headers`)

---

### 5.2. BE3 — OAuth Google Login (điểm cộng)

**Yêu cầu:** Implement Google OAuth login.

**Files cần tạo/sửa:**

```
backend/src/routes/auth.js
  + GET /auth/google         → Redirect to Google OAuth
  + GET /auth/google/callback → Handle callback, issue JWT

backend/src/services/authService.js
  + googleLogin(googleId, email, name) → findOrCreate user

frontend/src/app/login/page.tsx
  + Thêm nút "Đăng nhập với Google" (OAuth flow)

frontend/.env.local
  + GOOGLE_CLIENT_ID
  + GOOGLE_CLIENT_SECRET
```

**Flow:**
1. User click "Đăng nhập với Google" → frontend redirect `/api/auth/google`
2. Backend redirect đến Google OAuth consent screen
3. Google callback về `/api/auth/google/callback?code=xxx`
4. Backend exchange code → get access token → get user info
5. Backend find or create user by `googleId` → issue JWT
6. Backend redirect về frontend với token trong URL fragment (`#token=xxx`)
7. Frontend parse token → store in Zustand → redirect

---

### 5.3. BE4 — Gửi Email với Nodemailer

**Yêu cầu:** Gửi email xác nhận thanh toán và cấp chứng chỉ.

**Files cần tạo:**

```
backend/src/services/emailService.js      # TẠO MỚI
backend/src/config/email.js                # TẠO MỚI
backend/src/routes/auth.js (thêm /auth/forgot-password) # TÙY CHỌN
backend/src/services/paymentService.js     # SỬA — gọi email sau payment
backend/src/services/certificateService.js # SỬA — gọi email khi có chứng chỉ
backend/.env.example (thêm SMTP config)
```

**Email templates:**
- `payment-confirmation`: Gửi khi thanh toán thành công (mã giao dịch, khóa học, số tiền)
- `certificate-ready`: Gửi khi hoàn thành 100% khóa học (tên học viên, khóa học, certificate ID)
- `welcome-email`: Gửi khi đăng ký tài khoản mới

---

### 5.4. FE3 — Rendering Strategy (SSR/SSG/ISR)

**Yêu cầu:** Áp dụng đúng ≥2 trong 3 chiến lược, ghi rõ lý do trong báo cáo.

**Phân tích từng route:**

| Route | Nên dùng | Lý do |
|-------|----------|-------|
| `/` (Landing page) | **SSG** (`generateStaticParams` + `revalidate: 3600`) | Nội dung ít thay đổi, cần SEO tốt |
| `/courses` | **ISR** (`revalidate: 300`) | Danh sách course thay đổi khi có course mới |
| `/courses/[slug]` | **ISR** (`revalidate: 300`) | Chi tiết course động theo slug |
| `/search` | **SSR** (default) | Query params động theo filter |
| `/student/learn/[courseId]/[lessonId]` | **SSR** (dynamic) | Dữ liệu cá nhân, cần auth |
| `/student/my-courses` | **SSR** (dynamic) | Dữ liệu enrollment cá nhân |
| `/admin/dashboard` | **SSR** (dynamic) | Dashboard admin, dữ liệu thay đổi |
| `/teacher/dashboard` | **SSR** (dynamic) | Dashboard teacher, dữ liệu thay đổi |

**Cách khai báo trong NextJS 15:**

```typescript
// SSG + ISR: dùng generateStaticParams + revalidate
// Đặt ở đầu page.tsx
export const revalidate = 3600; // ISR: revalidate mỗi giờ

// SSR rõ ràng:
export const dynamic = 'force-dynamic';

// Hoặc dùng cache():
const data = await fetch('...', { cache: 'no-store' });
```

---

### 5.5. FE1/FE2 — SEO & Performance

**Yêu cầu (điểm cộng):** Metadata động, next/image, Core Web Vitals cơ bản.

**Cần cải thiện:**

```typescript
// frontend/src/app/courses/[slug]/page.tsx — Metadata động
export async function generateMetadata({ params }: { params: { slug: string } }) {
  const course = await fetchCourseBySlug(params.slug);
  return {
    title: `${course.title} | DinHaoHoc`,
    description: course.description,
    openGraph: {
      title: course.title,
      description: course.description,
      images: [{ url: course.thumbnail, width: 1200, height: 630 }],
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title: course.title,
      description: course.description,
      images: [course.thumbnail],
    },
  };
}
```

**next/image optimization:**
- Thay tất cả `<img>` bằng `next/image`
- Cấu hình `remotePatterns` cho Cloudinary trong `next.config.ts`
- Dùng `priority` cho LCP images (hero image, featured course thumbnails)

**Core Web Vitals:**
- `next/script` với `strategy="afterInteractive"` cho third-party scripts
- Font optimization: `next/font` thay vì Google Fonts `<link>`
- Lazy loading cho images dưới fold

---

### 5.6. DE4 — README & Swagger API Docs

**Yêu cầu:** README đầy đủ (setup local, deploy guide, .env.example) + API docs (Swagger).

**Files cần tạo:**

```
README.md                        # TẠO MỚI — README chính tại root
backend/src/
├── swagger.js                   # TẠO MỚI — Swagger/OpenAPI setup
├── swagger-output.json          # TẠO MỚI — Auto-generated OpenAPI spec
└── src/routes/*.js              # Thêm JSDoc comments cho Swagger
```

**README.md cần có:**
1. Project overview (mô tả, screenshot/gif)
2. Tech stack
3. Sơ đồ kiến trúc (ASCII hoặc Mermaid)
4. Prerequisites (Node 18+, Docker, MongoDB)
5. Setup local (từng bước: clone, install, env, run)
6. Setup Docker
7. API documentation (Swagger link)
8. Deployment guide (Vercel, Render)
9. Environment variables reference
10. Contributing guidelines
11. License

**Swagger setup:**

```javascript
// backend/src/swagger-output.json
{
  "swagger": "2.0",
  "info": {
    "title": "DinHaoHoc API",
    "version": "1.0.0",
    "description": "REST API for DinHaoHoc Online Learning Platform"
  },
  "host": "localhost:5000",
  "basePath": "/api",
  "paths": {
    "/auth/register": {
      "post": {
        "tags": ["Authentication"],
        "summary": "Register new account",
        "parameters": [...],
        "responses": {...}
      }
    }
    // ... all routes
  }
}
```

---

### 5.7. BE2 — Database Optimization (Index, Transaction)

**Yêu cầu:** Index, populate/join hiệu quả, transaction ít nhất 1 use case.

**Index cần tạo trong models:**

```javascript
// Course model — thêm indexes
courseSchema.index({ instructor: 1, status: 1 });
courseSchema.index({ category: 1, level: 1 });
courseSchema.index({ title: 'text', description: 'text' }); // full-text search
courseSchema.index({ price: 1 });
courseSchema.index({ createdAt: -1 });

// Enrollment model
enrollmentSchema.index({ student: 1, course: 1 }, { unique: true });
enrollmentSchema.index({ course: 1, enrolledAt: -1 });

// User model
userSchema.index({ email: 1 }, { unique: true });
userSchema.index({ role: 1 });
```

**Transaction cho enrollment + payment:**

```javascript
// enrollmentService.js
const session = await mongoose.startSession();
session.startTransaction();
try {
  const enrollment = await Enrollment.create([{ student, course }], { session });
  await Payment.create([{ user: student, course, amount, status: 'success' }], { session });
  await session.commitTransaction();
} catch (error) {
  await session.abortTransaction();
  throw error;
} finally {
  session.endSession();
}
```

---

### 5.8. BE4 — Realtime với Socket.io (điểm cộng thêm)

**Yêu cầu:** Socket.io cho thống kê live của teacher dashboard.

**Files cần tạo:**

```
backend/src/socket/index.js              # TẠO MỚI — Socket.io setup
backend/src/services/socketService.js    # TẠO MỚI — Socket event handlers
backend/package.json (thêm socket.io)
frontend/src/lib/socket.ts               # TẠO MỚI — Socket.io client
frontend/src/hooks/useSocket.ts          # TẠO MỚI — Socket hook
```

**Events cần implement:**
- `teacher:stats-update` — Gửi khi có học viên mới enroll, hoàn thành bài
- `student:progress-update` — Gửi khi progress thay đổi
- `admin:notification` — Gửi khi có khóa học mới pending approval

---

### 5.9. PWA Offline Mode (+0.2 điểm cộng)

**Files cần tạo:**

```
frontend/public/manifest.json     # TẠO MỚI
frontend/public/sw.js             # TẠO MỚI — Service Worker
frontend/next.config.ts (thêm)    # SỬA — next-pwa config
frontend/src/components/
├── OfflineIndicator.tsx          # TẠO MỚI — Hiển thị offline
frontend/src/app/layout.tsx       # SỬA — Đăng ký Service Worker
```

**Service Worker cần handle:**
- Cache static assets (JS, CSS, fonts, icons)
- Cache course thumbnails (first 5 featured courses)
- Offline fallback page
- Background sync cho note saving

---

## PHẦN 6: CÁC FILE QUAN TRỌNG CẦN THAM KHẢO

### 6.1. Frontend Key Files

| File | Mục đích |
|------|----------|
| `frontend/src/stores/auth.ts` | Zustand auth store — login, register, logout, token management |
| `frontend/src/lib/api.ts` | Axios instance với auth interceptor + auto refresh token |
| `frontend/src/lib/studentApi.ts` | Student API calls (enrollment, progress, notes) |
| `frontend/src/types/index.ts` | TypeScript interfaces |
| `frontend/src/MUIProvider.tsx` | MUI theme provider |
| `frontend/src/app/student/learn/[courseId]/[lessonId]/page.tsx` | Trang học chính (rất quan trọng — 750 dòng) |

### 6.2. Backend Key Files

| File | Mục đích |
|------|----------|
| `backend/src/index.js` | **MAIN ENTRY** — Express app, route registration |
| `backend/src/models/User.js` | User schema — có `googleId` field cho OAuth |
| `backend/src/middlewares/auth.js` | JWT auth middleware + role middleware |
| `backend/src/services/authService.js` | Register, login, refresh token logic |
| `backend/src/services/enrollmentService.js` | Enrollment + progress tracking |
| `backend/src/services/paymentService.js` | VNPay + mock payment |
| `backend/src/services/aiService.js` | AI exercise generation (OpenAI + mock) |

---

## PHẦN 7: CHECKLIST TRƯỚC KHI BẢO VỆ

### Bắt buộc phải đạt (mất điểm nặng nếu thiếu)

- [ ] NextJS App Router với ≥5 trang, Dynamic Route, Nested Layout
- [ ] Tailwind CSS responsive (Mobile/Tablet/Desktop)
- [ ] Áp dụng đúng ≥2 rendering strategy (SSR, SSG, ISR), ghi rõ trong báo cáo
- [ ] State Management: Zustand cho global state
- [ ] Form validation: React Hook Form + Zod cho ≥2 form phức tạp
- [ ] Backend MVC: Router → Controller → Service, ≥4 entity, full CRUD
- [ ] MongoDB + Mongoose, có seed data
- [ ] JWT + Refresh Token, ≥2 role, middleware bảo vệ
- [ ] **Server Actions (BE9)** — Ít nhất 1 tính năng dùng Server Actions
- [ ] ≥2 tính năng nâng cao (AI API, file upload, payment mock)
- [ ] Deployment: Frontend Vercel + Backend Render/Railway + DB Atlas hoạt động
- [ ] GitHub: branching strategy, ≥20 commit meaningful, PR review, .env.example
- [ ] README đầy đủ

### Điểm cộng

- [ ] Testing: Jest unit test ≥5 test cases ✅ Đã có
- [ ] AI API thực sự (OpenAI) ✅ Đã có
- [ ] Docker Compose ✅ Đã có
- [ ] PWA (Service Worker, offline mode) ❌ Chưa có — **+0.2 điểm cộng**
- [ ] OAuth Google Login — **+0.2 điểm cộng (BE3 bonus)**
- [ ] Gửi Email (Nodemailer) — điểm cộng thêm
- [ ] Realtime (Socket.io) — điểm cộng thêm
- [ ] SEO metadata động + next/image — **điểm cộng CLO3**

### Điểm tối đa lý thuyết

```
Frontend: 4.0đ
Backend:  4.0đ
Deploy:   2.0đ
Extra:   +1.0đ
─────────────────
TỔNG:   11.0đ (giới hạn 10.0đ)
```

---

## PHẦN 8: THỨ TỰ ƯU TIÊN THỰC HIỆN

### Giai đoạn 1 — Đạt điểm bắt buộc (BE9 Server Actions)
1. **Server Actions** cho student enrollment + lesson completion + cart

### Giai đoạn 2 — Đạt điểm cao nhất từng tiêu chí
2. OAuth Google Login (BE3 bonus +0.2)
3. README đầy đủ + Swagger API docs (DE4)
4. Database indexes + transactions (BE2)
5. Rendering Strategy tối ưu + ghi rõ báo cáo (FE3)
6. SEO metadata động + next/image (FE1 + CLO3 bonus)

### Giai đoạn 3 — Điểm cộng thêm
7. Email notification với Nodemailer
8. Realtime với Socket.io (teacher dashboard live stats)
9. PWA offline mode (+0.2)
10. CI/CD với GitHub Actions

---

> **Lưu ý quan trọng cho agent:** Khi implement, LUÔN đọc file context trước khi code. KHÔNG tự ý thêm thư viện không có trong tech stack (NextJS, Express, MongoDB, JWT, VNPay, Cloudinary, OpenAI). Mọi thay đổi phải ghi rõ trong commit message theo semantic format (`feat:`, `fix:`, `docs:`, `refactor:`).
