# CLAUDE.md — Phần mềm Thi Trắc Nghiệm

## Mô tả dự án

Ứng dụng thi trắc nghiệm trực tuyến. Đề thi là PDF trên Google Drive, nhúng qua iframe. Học sinh chọn đáp án A/B/C/D trên UI. Không parse hay lưu nội dung câu hỏi.

Xem chi tiết: `PLAN.md` | Design system: `DESIGN.md` | UI tham khảo: `demo.png`

---

## Tech Stack

- **Next.js 15** — App Router, TypeScript
- **Tailwind CSS v4** — dùng `@theme` block trong CSS
- **NextAuth.js v5** — Credentials Provider, JWT sessions
- **JSON files** — data storage (`data/exams.json`, `data/users.json`, `data/submissions.json`)
- **bcryptjs** — hash password
- **uuid** — generate IDs

---

## Design System (Humble — Precise White Lab)

Tham khảo đầy đủ tại `DESIGN.md`. Tóm tắt nhanh:

```
Canvas White:    #fafafa  (nền chính)
Obsidian Text:   #1c1c1c  (text chính)
Granite Gray:    #6e6e6e  (text phụ)
Electric Orange: #ff4000  (accent — CHỈ dùng cho highlight, không dùng làm nền button)
Ghost White:     #f1f1f1
Alabaster Gray:  #ecebe8
Ink Black:       #000000  (button chính, border)
```

**Fonts:**
- Headings: `Bricolage Grotesque` weight 500/600, letter-spacing tight
- UI/body: `Geist` weight 500/600
- Fallback: `Inter`

**Border radius:**
- Cards: 30px
- Buttons: 100px (pill shape)
- Controls/inputs: 6px
- Images: 40px

**Shadows (cards):** `rgba(0,0,0,0.03) 0px 30px 30px -2.5px`

---

## Conventions

### File structure
```
app/              Next.js App Router pages
components/exam/  Exam-specific components
components/ui/    Shared UI primitives
lib/              Utilities (db, auth, types)
data/             JSON storage files
```

### API routes
- `GET /api/exams` — danh sách đề (student: active only, admin: all)
- `POST /api/exams` — tạo đề (admin only)
- `GET /api/exams/[id]` — chi tiết đề (answerKey bị ẩn với student)
- `POST /api/submissions` — nộp bài
- `GET /api/submissions?examId=&userId=` — lịch sử

### Auth
- Session chứa `{ id, email, name, role }`
- Middleware: `/admin/*` chỉ role=admin, `/exam/*` + `/results/*` cần đăng nhập
- `answerKey` KHÔNG trả về trong API cho student — chỉ trả về sau khi submission tồn tại

### Google Drive PDF embed
```
URL format: https://drive.google.com/file/d/{FILE_ID}/preview
```
Khi admin nhập URL Google Drive bất kỳ, extract FILE_ID và lưu ID đó.

### Scoring
```
score = (correctCount / questionCount) * 10  // thang điểm 10
```

---

## Seed accounts

| Role | Email | Password |
|---|---|---|
| admin | admin@school.vn | admin123 |
| student | sv001@school.vn | 123456 |
| student | sv002@school.vn | 123456 |
