# Kế hoạch: Phần mềm Thi Trắc Nghiệm

## Mục tiêu

Xây dựng ứng dụng thi trắc nghiệm trực tuyến. Đề thi lưu dưới dạng PDF trên Google Drive và được nhúng trực tiếp vào giao diện — không cần parse hay lưu nội dung câu hỏi. Học sinh xem PDF bên trái, chọn đáp án A/B/C/D bên phải, hệ thống chấm điểm tự động.

---

## Tech Stack

| Thành phần | Lựa chọn |
|---|---|
| Framework | Next.js 15 + TypeScript (App Router) |
| Styling | Tailwind CSS v4 |
| Fonts | Bricolage Grotesque (heading) + Geist (UI) |
| Auth | NextAuth.js v5 — Credentials Provider |
| Data | JSON file storage |
| PDF Embed | Google Drive iframe |

---

## Cấu trúc thư mục

```
thitracnghiem/
├── app/
│   ├── (auth)/login/page.tsx
│   ├── (student)/
│   │   ├── page.tsx                    # Dashboard học sinh
│   │   ├── exam/[id]/page.tsx          # Trang thi
│   │   └── results/[id]/page.tsx       # Kết quả
│   ├── (admin)/
│   │   ├── admin/page.tsx              # Dashboard admin
│   │   └── admin/exams/
│   │       ├── page.tsx
│   │       └── new/page.tsx
│   └── api/
│       ├── auth/[...nextauth]/route.ts
│       ├── exams/route.ts
│       ├── exams/[id]/route.ts
│       └── submissions/route.ts
├── components/
│   ├── exam/
│   │   ├── PDFEmbed.tsx
│   │   ├── AnswerPanel.tsx
│   │   ├── Timer.tsx
│   │   └── QuestionNav.tsx
│   └── ui/
├── data/
│   ├── exams.json
│   ├── users.json
│   └── submissions.json
├── lib/
│   ├── db.ts
│   ├── auth.ts
│   └── types.ts
└── middleware.ts
```

---

## Data Models

```typescript
interface Exam {
  id: string;
  title: string;
  subject: string;
  pdfUrl: string;           // Google Drive file ID
  questionCount: number;
  timeLimitMinutes: number;
  answerKey: string[];      // ["A","B","C",...] index 0 = câu 1
  createdAt: string;
  isActive: boolean;
}

interface User {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: "admin" | "student";
}

interface Submission {
  id: string;
  examId: string;
  userId: string;
  answers: (string | null)[];
  score: number;
  correctCount: number;
  timeSpentSeconds: number;
  submittedAt: string;
}
```

---

## Các trang

### Trang đăng nhập `/login`
- Form email + password
- Redirect: admin → `/admin`, student → `/`

### Dashboard học sinh `/`
- Danh sách đề thi active
- Lịch sử bài đã làm + điểm

### Trang thi `/exam/[id]` — Core feature
- **Trái (60%):** PDF Google Drive iframe
- **Phải (40%):**
  - Đồng hồ đếm ngược (đỏ khi < 5 phút)
  - Grid số câu (xanh = đã trả lời, xám = chưa)
  - 4 nút A / B / C / D
  - Nút "Nộp bài"
- Auto-submit khi hết giờ

### Kết quả `/results/[id]`
- Điểm tổng, số câu đúng/sai/bỏ trống
- Bảng: câu số | đáp án bạn | đáp án đúng | ✓/✗

### Admin dashboard `/admin`
- Danh sách đề, thống kê lượt thi, điểm TB

### Admin tạo đề `/admin/exams/new`
- Form: tiêu đề, môn, Google Drive URL, số câu, thời gian, đáp án

---

## Phases thực hiện

### Phase 1 — Setup
1. Tạo Next.js project
2. Cài: `next-auth@beta bcryptjs @types/bcryptjs uuid @types/uuid`
3. Cấu hình Tailwind v4 + design tokens
4. Import fonts

### Phase 2 — Data & Auth
5. Tạo JSON seed files
6. Viết `lib/types.ts`, `lib/db.ts`
7. Cấu hình NextAuth + middleware

### Phase 3 — UI Components
8. UI primitives (Button, Card, Input, Badge)
9. `Timer`, `QuestionNav`, `AnswerPanel`, `PDFEmbed`

### Phase 4 — Student pages
10. Layout + middleware bảo vệ route
11. Dashboard, trang thi, trang kết quả
12. API routes

### Phase 5 — Admin pages
13. Admin layout + guard
14. Danh sách đề, form tạo đề
15. API routes admin

### Phase 6 — Polish
16. Responsive, loading states, error handling

---

## Seed Data

| Role | Email | Password |
|---|---|---|
| Admin | admin@school.vn | admin123 |
| Student | sv001@school.vn | 123456 |

**Exam mẫu:** "Khảo sát Thống kê GFPT 2018" — 22 câu — 90 phút
