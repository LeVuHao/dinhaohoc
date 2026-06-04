# KẾ HOẠCH TRIỂN KHAI — DinHaoHoc

> File này chia nhỏ toàn bộ công việc còn thiếu thành từng giai đoạn rõ ràng, có thứ tự ưu tiên, giúp thực hiện hiệu quả nhất trước khi bảo vệ.

---

## TỔNG QUAN ĐIỂM SỐ

| Hạng mục | Điểm tối đa | Thực trạng |
|-----------|-------------|-----------|
| CLO1 — Frontend | 4.0 | Cần tối ưu FE3 (rendering) + FE1 (SEO) để đạt điểm cao |
| CLO1 — Backend | 4.0 | Cần BE9 (Server Actions) — bắt buộc thiếu duy nhất |
| CLO2 — Deploy | 2.0 | Cần DE4 (README + Swagger) — bắt buộc |
| Điểm cộng | +1.0 | Đã có +0.8, còn thiếu PWA +0.2 |
| **TỔNG** | **11.0** | **Giới hạn: 10.0đ** |

---

## XÁC ĐỊNH ƯU TIÊN

```
BẮT BUỘC (trừ nặng nếu thiếu)     ← Làm TRƯỚC
├── BE9: Server Actions             [1 tiêu chí]
├── DE4: README + Swagger           [1 tiêu chí]
└── DE1: Deployment verify          [cần verify link]

ĐIỂM CAO (chiếm 8.3/10đ)           ← Làm TIẾP
├── BE2: DB indexes + transaction   [0.5-1.0đ]
├── BE3: OAuth Google               [+0.2 điểm cộng]
├── FE3: Rendering Strategy         [0.5-0.8đ]
├── FE1: SEO + next/image           [điểm cộng]
└── BE4: Email Nodemailer           [điểm cộng]

ĐIỂM CỘNG THÊM (+0.6)              ← Làm CUỐI nếu còn thời gian
├── PWA: Service Worker             [+0.2]
├── Realtime: Socket.io              [điểm cộng]
└── CI/CD: GitHub Actions           [0.5đ DE1]
```

---

## GIAI ĐOẠN 1 — XỬ LÝ ĐIỂM BẮT BUỘC

> **Mục tiêu:** Không bị trừ điểm nặng. Xử lý 2 tiêu chí còn thiếu.

### 1.1. BE9 — Server Actions (BẮT BUỘC)

**Yêu cầu:** Dùng NextJS Server Actions thay REST API cho ít nhất 1 tính năng.

**Lý do phải làm:** Đây là tiêu chí DUY NHẤT trong 14 yêu cầu bắt buộc mà codebase chưa có. Không làm sẽ bị trừ nặng.

**Files cần tạo:**

```
frontend/src/app/student/my-courses/
└── actions.ts
    ├── enrollCourse(formData)      → POST /api/enrollments
    ├── unenrollCourse(courseId)    → DELETE /api/enrollments/:id
    └── refreshEnrollments()        → GET /api/enrollments/my

frontend/src/app/student/cart/
└── actions.ts
    ├── addToCart(formData)         → POST /api/cart/items
    └── removeFromCart(formData)     → DELETE /api/cart/items/:courseId

frontend/src/app/student/learn/[courseId]/[lessonId]/
└── actions.ts
    ├── markLessonComplete(formData) → POST /api/enrollments/progress
    └── saveNote(formData)           → POST /api/notes
```

**Cách triển khai:**

```typescript
// actions.ts
'use server'

import { cookies } from 'next/headers'
import api from '@/lib/api'

export async function enrollCourse(formData: FormData) {
  const courseId = formData.get('courseId')
  const cookieStore = await cookies()
  const token = cookieStore.get('accessToken')?.value

  const { data } = await api.post('/enrollments', { courseId }, {
    headers: { Authorization: `Bearer ${token}` }
  })
  return data
}
```

**Sau đó cập nhật component** — thay `await studentApi.enrollCourse()` bằng `await enrollCourse()`.

**Thứ tự triển khai:**
1. Tạo `actions.ts` cho `student/my-courses`
2. Cập nhật component `my-courses/page.tsx`
3. Tạo `actions.ts` cho `student/cart`
4. Cập nhật component `cart/page.tsx`
5. Tạo `actions.ts` cho `student/learn/[courseId]/[lessonId]`
6. Cập nhật component `learn/page.tsx`

---

### 1.2. DE4 — README + Swagger API Docs (BẮT BUỘC)

**Yêu cầu:** README đầy đủ + API docs (Swagger/OpenAPI).

**Files cần tạo:**

```
d:\dinhaohoc\README.md                      ← TẠO MỚI
backend/src/swagger-output.json              ← TẠO MỚI
backend/src/swagger.js                       ← TẠO MỚI
backend/src/routes/auth.js                   ← THÊM swagger tags
backend/src/routes/public.js                  ← THÊM swagger tags
backend/src/routes/cart.js                   ← THÊM swagger tags
backend/src/routes/enrollment.js              ← THÊM swagger tags
backend/src/routes/payment.js                ← THÊM swagger tags
backend/src/routes/certificate.js            ← THÊM swagger tags
backend/src/routes/teacher.js                 ← THÊM swagger tags
backend/src/routes/admin.js                  ← THÊM swagger tags
backend/src/routes/note.js                   ← THÊM swagger tags
backend/src/routes/exercise.js               ← THÊM swagger tags
backend/src/routes/ai.js                     ← THÊM swagger tags
backend/src/routes/review.js                 ← THÊM swagger tags
backend/src/routes/wishlist.js               ← THÊM swagger tags
backend/src/routes/category.js               ← THÊM swagger tags
backend/src/routes/search.js                  ← THÊM swagger tags
backend/src/routes/health.js                 ← THÊM swagger tags
backend/src/index.js                         ← THÊM swagger route
```

**README.md cần có 11 phần:**
1. Project overview + mô tả
2. Tech stack (logo/banner)
3. Sơ đồ kiến trúc (Mermaid diagram)
4. Prerequisites (Node 18+, Docker, MongoDB)
5. Setup local — từng bước chi tiết
6. Docker setup
7. API documentation (link Swagger: `/api-docs`)
8. Deployment guide (Vercel, Render, Atlas)
9. Environment variables reference
10. Contributing (branching, PR process)
11. License

**Swagger setup:** Cài `swagger-jsdoc` + `swagger-ui-express`, mount tại `/api-docs`.

---

### 1.3. DE1 — Verify Deployment

**Xác nhận:**
- [ ] Frontend Vercel: Link hoạt động, không build error
- [ ] Backend Render/Railway: Link hoạt động, kết nối DB
- [ ] MongoDB Atlas: Connection string đúng
- [ ] Health check endpoint `/api/health` trả về 200

---

## GIAI ĐOẠN 2 — TỐI ĐA ĐIỂM TỪNG TIÊU CHÍ

> **Mục tiêu:** Đạt 70-84% mỗi tiêu chí → tổng 8.3đ

### 2.1. BE2 — Database Optimization

**Yêu cầu:** Index, populate/join hiệu quả, transaction ít nhất 1 use case.

**Files cần sửa:**

```
backend/src/models/Course.js       ← THÊM indexes
backend/src/models/Enrollment.js   ← THÊM indexes + transaction
backend/src/models/User.js         ← THÊM index
backend/src/models/Review.js       ← THÊM index
backend/src/models/Category.js     ← THÊM index
backend/src/services/enrollmentService.js  ← THÊM transaction
backend/src/services/paymentService.js     ← THÊM transaction
```

**Indexes cần thêm:**

```javascript
// Course.js — thêm vào schema
courseSchema.index({ instructor: 1, status: 1 });
courseSchema.index({ category: 1, level: 1 });
courseSchema.index({ title: 'text', description: 'text' });  // full-text search
courseSchema.index({ price: 1 });
courseSchema.index({ isFeatured: 1, createdAt: -1 });
courseSchema.index({ 'chapters.lessons': 1 });  // denormalized count

// Enrollment.js — thêm vào schema
enrollmentSchema.index({ student: 1, course: 1 }, { unique: true });
enrollmentSchema.index({ course: 1, enrolledAt: -1 });
enrollmentSchema.index({ student: 1, enrolledAt: -1 });

// User.js — đã có email unique, thêm role index
userSchema.index({ role: 1, createdAt: -1 });
```

**Transaction cho enrollment:**

```javascript
// enrollmentService.js — sửa hàm enrollCourse
const session = await mongoose.startSession();
session.startTransaction();
try {
  const enrollment = await Enrollment.create([{ student, course }], { session });
  await Course.findByIdAndUpdate(course, { $inc: { enrolledCount: 1 } }, { session });
  await session.commitTransaction();
  return enrollment;
} catch (error) {
  await session.abortTransaction();
  throw error;
} finally {
  session.endSession();
}
```

---

### 2.2. BE3 — OAuth Google Login

**Yêu cầu:** Google OAuth login — điểm cộng BE3 +0.2.

**Files cần tạo/sửa:**

```
backend/src/routes/auth.js              ← THÊM 2 route mới
backend/src/services/authService.js     ← THÊM hàm googleLogin
frontend/src/app/login/page.tsx         ← THÊM nút Google
frontend/.env.local                     ← THÊM Google OAuth credentials
.env.example                            ← CẬP NHẬT
backend/src/config/index.js             ← THÊM google oauth config
```

**Flow OAuth 7 bước:**

```
1. User click "Đăng nhập với Google"
   → window.location.href = '/api/auth/google'

2. Backend redirect đến:
   https://accounts.google.com/o/oauth2/v2/auth?
     client_id=...&redirect_uri=...&response_type=code&scope=...

3. Google callback:
   GET /api/auth/google/callback?code=xxx

4. Backend exchange code → access_token:
   POST https://oauth2.googleapis.com/token

5. Backend get user info:
   GET https://www.googleapis.com/oauth2/v2/userinfo
   với header Authorization: Bearer {access_token}

6. Backend findOrCreate user by googleId:
   User.findOne({ googleId }) hoặc User.create({ googleId, email, name })

7. Backend redirect về frontend:
   /login?token={accessToken}&refresh={refreshToken}

8. Frontend login page parse token → lưu Zustand → redirect /dashboard
```

**Route cần thêm:**

```javascript
// backend/src/routes/auth.js
router.get('/google', (req, res) => {
  const redirectUri = `${process.env.BACKEND_URL}/api/auth/google/callback`;
  const url = `https://accounts.google.com/o/oauth2/v2/auth?${qs.stringify({
    client_id: process.env.GOOGLE_CLIENT_ID,
    redirect_uri: redirectUri,
    response_type: 'code',
    scope: 'email profile',
    access_type: 'offline',
  })}`;
  res.redirect(url);
});

router.get('/google/callback', async (req, res) => {
  const { code } = req.query;
  // ... exchange code, get user info, issue JWT
  // redirect về frontend
  res.redirect(`${process.env.FRONTEND_URL}/login?token=${accessToken}&refresh=${refreshToken}`);
});
```

---

### 2.3. FE3 — Rendering Strategy Tối Ưu

**Yêu cầu:** Áp dụng đúng ≥2 trong 3 (SSR, SSG, ISR), ghi rõ lý do trong báo cáo.

**Bảng phân tích từng route:**

| Route | Chiến lược | Directive | Lý do |
|-------|-----------|-----------|-------|
| `/` (landing) | **SSG** | `export const revalidate = 3600` | Nội dung ít thay đổi, SEO tối đa, TTFB nhanh |
| `/courses` | **ISR** | `export const revalidate = 300` | Danh sách thay đổi khi có course mới |
| `/courses/[slug]` | **ISR** | `export const revalidate = 300` | Chi tiết động theo slug, cache được |
| `/categories/[slug]` | **ISR** | `export const revalidate = 600` | Danh mục ít thay đổi |
| `/search` | **SSR** | `export const dynamic = 'force-dynamic'` | Query params động theo filter, không cache được |
| `/student/*` | **SSR** | `export const dynamic = 'force-dynamic'` | Dữ liệu cá nhân riêng tư |
| `/teacher/*` | **SSR** | `export const dynamic = 'force-dynamic'` | Dashboard cá nhân giáo viên |
| `/admin/*` | **SSR** | `export const dynamic = 'force-dynamic'` | Dashboard cá nhân admin |

**Cách triển khai:**

```typescript
// frontend/src/app/page.tsx — thêm vào đầu file
export const revalidate = 3600; // ISR 1 giờ

// frontend/src/app/courses/[slug]/page.tsx — thêm
export const revalidate = 300; // ISR 5 phút

// frontend/src/app/search/page.tsx — thêm vào đầu file
export const dynamic = 'force-dynamic'; // SSR
```

**Lưu ý:** Sau khi thêm directive, cần verify bằng cách check header `Cache-Control` trong response bằng DevTools.

---

### 2.4. FE1 — SEO + next/image Tối Ưu

**Yêu cầu:** Metadata động + next/image + Core Web Vitals — điểm cộng.

**Files cần sửa:**

```
frontend/src/app/layout.tsx              ← Đổi Google Fonts → next/font
frontend/src/app/courses/[slug]/page.tsx  ← THÊM generateMetadata
frontend/src/app/courses/[slug]/CourseDetailClient.tsx  ← ĐỔI <img> → next/image
frontend/src/app/page.tsx                ← THÊM generateMetadata
frontend/src/app/categories/[slug]/page.tsx ← THÊM generateMetadata
frontend/src/components/layout/Hero.tsx   ← ĐỔI <img> → next/image
frontend/src/components/layout/Categories.tsx ← ĐỔI <img> → next/image
frontend/src/components/layout/FeaturedCourses.tsx ← ĐỔI <img> → next/image
frontend/src/components/course/CourseCard.tsx ← ĐỔI <img> → next/image
```

**Metadata động cho course detail:**

```typescript
// courses/[slug]/page.tsx
export async function generateMetadata({ params }) {
  const course = await getCourseBySlug(params.slug);
  if (!course) return { title: 'Không tìm thấy khóa học' };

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
    },
  };
}
```

**next/image thay thế img:**

```tsx
// Thay
<img src={thumbnail} alt={title} />

// Bằng
import Image from 'next/image';
<Image
  src={thumbnail}
  alt={title}
  width={800}
  height={450}
  className="rounded-xl"
  priority={index < 3}  // priority cho LCP images trên fold
/>
```

---

### 2.5. BE4 — Email với Nodemailer

**Yêu cầu:** Gửi email xác nhận thanh toán và chứng chỉ — điểm cộng.

**Files cần tạo:**

```
backend/src/config/email.js        ← TẠO MỚI — SMTP config
backend/src/services/emailService.js ← TẠO MỚI — Gửi email
backend/src/services/paymentService.js ← SỬA — gọi email sau payment
backend/src/services/certificateService.js ← SỬA — gọi email khi cấp chứng chỉ
backend/src/services/authService.js ← SỬA — gửi welcome email
backend/package.json                ← THÊM nodemailer
.env.example                       ← CẬP NHẬT SMTP config
```

**3 email template cần gửi:**

| Email | Trigger | Nội dung |
|-------|---------|----------|
| `welcome-email` | Đăng ký thành công | Chào mừng, tên user, bắt đầu khám phá |
| `payment-confirmation` | Thanh toán thành công | Mã giao dịch, tên khóa học, số tiền, ngày |
| `certificate-ready` | Hoàn thành 100% khóa học | Chúc mừng, tên khóa học, certificate ID, link tải |

---

## GIAI ĐOẠN 3 — ĐIỂM CỘNG THÊM

> **Mục tiêu:** Đẩy tổng điểm lên sát 10.0đ

### 3.1. PWA Offline Mode (+0.2 điểm cộng)

**Files cần tạo:**

```
frontend/public/manifest.json        ← TẠO MỚI
frontend/public/sw.js                 ← TẠO MỚI — Service Worker
frontend/src/components/OfflineIndicator.tsx ← TẠO MỚI
frontend/src/app/layout.tsx          ← SỬA — đăng ký SW
frontend/next.config.ts              ← SỬA — header config
```

**Service Worker cần handle:**
- Precache: JS bundles, CSS, fonts, icons
- Runtime cache: course thumbnails (Cache First)
- Offline fallback: hiển thị khi không có mạng
- Background sync: queue note saving khi offline

**manifest.json:**

```json
{
  "name": "DinHaoHoc",
  "short_name": "DinHaoHoc",
  "start_url": "/",
  "display": "standalone",
  "background_color": "#ffffff",
  "theme_color": "#2563eb",
  "icons": [
    { "src": "/icons/icon-192.png", "sizes": "192x192", "type": "image/png" },
    { "src": "/icons/icon-512.png", "sizes": "512x512", "type": "image/png" }
  ]
}
```

---

### 3.2. Realtime với Socket.io

**Files cần tạo:**

```
backend/src/socket/index.js         ← TẠO MỚI — Socket.io setup
backend/src/services/socketService.js ← TẠO MỚI — Socket events
backend/package.json                 ← THÊM socket.io
backend/src/index.js                ← SỬA — mount socket.io
frontend/src/lib/socket.ts         ← TẠO MỚI — Socket client
frontend/src/hooks/useSocket.ts    ← TẠO MỚI — Socket hook
frontend/src/app/teacher/dashboard/page.tsx ← SỬA — kết nối socket
```

**Socket.io events:**

| Event | Direction | Trigger | Payload |
|-------|-----------|---------|---------|
| `teacher:stats-update` | Server → Client | enroll mới / progress update | `{ totalStudents, totalRevenue, newEnrollments }` |
| `student:progress-update` | Server → Client | hoàn thành lesson | `{ courseId, progress, completedLessons }` |
| `admin:notification` | Server → Client | course pending approval | `{ courseId, title, instructor }` |
| `join:teacher-room` | Client → Server | teacher login | `{ teacherId }` |
| `join:student-room` | Client → Server | student enroll | `{ studentId, courseId }` |

---

### 3.3. CI/CD với GitHub Actions

**Files cần tạo:**

```
.github/
├── workflows/
│   ├── frontend.yml        ← TẠO MỚI — Vercel deploy
│   └── backend.yml        ← TẠO MỚI — Render/Railway deploy
```

**frontend.yml:**

```yaml
name: Frontend Deploy
on:
  push:
    branches: [main]
    paths: ['frontend/**']
jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: amondnet/vercel-action@v25
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
          vercel-org-id: ${{ secrets.VERCEL_ORG_ID }}
          vercel-project-id: ${{ secrets.VERCEL_PROJECT_ID }}
          working-directory: frontend
```

**backend.yml:**

```yaml
name: Backend Deploy
on:
  push:
    branches: [main]
    paths: ['backend/**']
jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: Deploy to Render
        env:
          RENDER_API_KEY: ${{ secrets.RENDER_API_KEY }}
        run: |
          curl -X POST https://api.render.com/v1/services/${{ secrets.RENDER_SERVICE_ID }}/deploys
```

---

## BẢNG TỔNG HỢP FILES

| Giai đoạn | Files mới | Files sửa |
|-----------|-----------|-----------|
| GĐ1.1 BE9 Server Actions | 3 `actions.ts` | 3 page component |
| GĐ1.2 DE4 README+Swagger | `README.md`, `swagger-output.json`, `swagger.js` | 16 route files, `index.js` |
| GĐ1.3 Deployment verify | — | Chỉ verify |
| GĐ2.1 BE2 DB Optimization | — | 5 model files, 2 service files |
| GĐ2.2 BE3 OAuth Google | 1 service | `auth.js`, `authService.js`, `login/page.tsx`, `.env.local` |
| GĐ2.3 FE3 Rendering | — | 5 page files |
| GĐ2.4 FE1 SEO | — | 8 component/page files |
| GĐ2.5 BE4 Email | `email.js`, `emailService.js` | 3 service files, `package.json` |
| GĐ3.1 PWA | `manifest.json`, `sw.js`, `OfflineIndicator.tsx`, `useSocket.ts` | `layout.tsx`, `next.config.ts` |
| GĐ3.2 Realtime | `socket/index.js`, `socketService.js`, `socket.ts` | `backend/index.js`, `package.json` |
| GĐ3.3 CI/CD | `.github/workflows/frontend.yml`, `.github/workflows/backend.yml` | — |

---

## CHECKLIST THEO GIAI ĐOẠN

### Giai đoạn 1

- [ ] `student/my-courses/actions.ts` — enrollCourse, unenrollCourse
- [ ] `student/cart/actions.ts` — addToCart, removeFromCart
- [ ] `student/learn/*/actions.ts` — markLessonComplete
- [ ] `README.md` — đầy đủ 11 phần
- [ ] `swagger-output.json` — đầy đủ 16 routes
- [ ] `swagger.js` — setup + mount
- [ ] Verify Vercel link hoạt động
- [ ] Verify Backend link hoạt động

### Giai đoạn 2

- [ ] Course model — thêm 6 indexes
- [ ] Enrollment model — thêm 3 indexes
- [ ] User model — thêm role index
- [ ] enrollmentService.js — thêm transaction
- [ ] paymentService.js — thêm transaction
- [ ] auth.js — thêm `/google` + `/google/callback`
- [ ] authService.js — thêm `googleLogin()`
- [ ] login/page.tsx — thêm nút Google OAuth
- [ ] 5 page files — thêm rendering directive
- [ ] 3 page files — thêm `generateMetadata`
- [ ] 5 component files — thay `<img>` → `next/image`
- [ ] layout.tsx — đổi Google Fonts → `next/font`
- [ ] email.js — SMTP config
- [ ] emailService.js — 3 email templates
- [ ] paymentService.js — gọi `sendPaymentEmail()`
- [ ] certificateService.js — gọi `sendCertificateEmail()`
- [ ] authService.js — gọi `sendWelcomeEmail()`

### Giai đoạn 3

- [ ] `manifest.json`
- [ ] `sw.js` — Service Worker
- [ ] `OfflineIndicator.tsx`
- [ ] `layout.tsx` — đăng ký Service Worker
- [ ] `socket/index.js`
- [ ] `socketService.js`
- [ ] `frontend/src/lib/socket.ts`
- [ ] `useSocket.ts`
- [ ] teacher dashboard — kết nối socket
- [ ] `.github/workflows/frontend.yml`
- [ ] `.github/workflows/backend.yml`

---

## THỨ TỰ THỰC HIỆN ĐỀ XUẤT

```
Tuần 1 (4-6 giờ/ngày)
├── Ngày 1-2: GĐ1.1 Server Actions + GĐ1.2 README
├── Ngày 3:   GĐ2.1 DB Optimization + GĐ2.2 OAuth
├── Ngày 4-5: GĐ2.3 Rendering + GĐ2.4 SEO + GĐ2.5 Email
└── Ngày 6-7: GĐ3 (PWA, Socket, CI/CD) + Test toàn bộ

Trước bảo vệ:
├── Verify deployment links
├── Chạy full test suite
└── Tự demo toàn bộ tính năng
```

---

> **Lưu ý:** Nếu thời gian hạn chế, ưu tiên theo thứ tự: **GĐ1.1 → GĐ1.2 → GĐ2.1 → GĐ2.3 → GĐ2.4**. Đây là những phần chiếm nhiều điểm nhất và dễ đánh giá nhất khi bảo vệ.
