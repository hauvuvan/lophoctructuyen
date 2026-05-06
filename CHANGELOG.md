# Changelog — Hệ thống Thi Trắc Nghiệm

Tổng kết toàn bộ thay đổi thực hiện trong phiên làm việc này.

---

## 1. Sửa lỗi đăng nhập — Teacher vào nhầm Student dashboard

**Nguyên nhân gốc:** RLS policy trên bảng `profiles` bị infinite recursion → query trả lỗi → `profile` null → redirect sai.

**Giải pháp:**
- Đọc `role` từ `user.user_metadata.role` thay vì query `profiles`
- Cập nhật `user_metadata` của tài khoản teacher qua Admin API
- Áp dụng cho: `middleware.ts`, `app/page.tsx`, cả 2 layout, 2 API routes

**SQL fix đã chạy:**
```sql
-- Fix RLS profiles (không còn recursion)
CREATE POLICY profiles_select_own ON profiles FOR SELECT USING (id = auth.uid());
CREATE POLICY profiles_select_teacher ON profiles FOR SELECT
  USING ((auth.jwt()->'user_metadata'->>'role') = 'teacher');
```

---

## 2. Fix RLS bảng classes & class_students

**Nguyên nhân:** Tương tự profiles — policy đệ quy gây infinite recursion khi giáo viên tạo/xem lớp.

**SQL fix đã chạy:**
```sql
-- classes
CREATE POLICY classes_select ON classes FOR SELECT USING (
  teacher_id = auth.uid()
  OR (auth.jwt()->'user_metadata'->>'role') = 'teacher'
  OR EXISTS (SELECT 1 FROM class_students WHERE class_id = id AND student_id = auth.uid())
);
CREATE POLICY classes_insert ON classes FOR INSERT WITH CHECK (
  teacher_id = auth.uid() AND (auth.jwt()->'user_metadata'->>'role') = 'teacher'
);
CREATE POLICY classes_update ON classes FOR UPDATE USING (
  teacher_id = auth.uid() AND (auth.jwt()->'user_metadata'->>'role') = 'teacher'
);
CREATE POLICY classes_delete ON classes FOR DELETE USING (
  teacher_id = auth.uid() AND (auth.jwt()->'user_metadata'->>'role') = 'teacher'
);

-- class_students
CREATE POLICY cs_teacher ON class_students FOR ALL USING (
  (auth.jwt()->'user_metadata'->>'role') = 'teacher'
);
CREATE POLICY cs_student_view ON class_students FOR SELECT USING (student_id = auth.uid());
CREATE POLICY cs_student_join ON class_students FOR INSERT WITH CHECK (student_id = auth.uid());
```

---

## 3. Seed dữ liệu mẫu (`scripts/seed.mjs`)

Tạo dữ liệu test đầy đủ:

| Tài khoản | Email | Mật khẩu | Vai trò |
|---|---|---|---|
| hauvuhdvn | hauvuhdvn@gmail.com | (mật khẩu hiện tại) | teacher |
| Nguyễn Văn An | sv001@school.vn | 123456 | student |
| Trần Thị Bình | sv002@school.vn | 123456 | student |

- 1 lớp học: **12A1** (mã: `CCD816`)
- 2 đề thi: Toán 12 (24 câu), Vật Lý HK1 (15 câu)
- 1 bài kiểm tra: KT HK1 Toán 12A1

---

## 4. Tính năng Lớp học

### Mã lớp
- Tự động sinh từ UUID: `id.replace(/-/g,"").substring(0,6).toUpperCase()`
- Không cần thêm cột DB
- Hiển thị trên danh sách lớp và trang chi tiết
- Nút "Sao chép" mã lớp

### Quản lý học sinh trong lớp
| Thao tác | Cách thực hiện |
|---|---|
| Thêm | Giáo viên nhập email học sinh |
| Xóa | Nút xóa từng học sinh (có confirm modal) |
| Sửa thông tin lớp | Inline edit tên + mô tả |
| Xóa lớp | Có confirm modal, cascade xóa class_students |

### Học sinh tham gia lớp
- **Khi đăng ký:** nhập mã lớp ở trường tùy chọn
- **Trong dashboard:** widget "Tham gia lớp học" nhập mã
- API: `POST /api/student/join-class`

---

## 5. Cascade Delete đề thi

**File:** `app/api/teacher/exams/[id]/route.ts`

Xóa theo thứ tự: `submission_answers` → `submissions` → `quiz_sessions` → `exams` (dùng service role để bypass RLS).

---

## 6. Toggle trạng thái

| Component | Bảng | Cột |
|---|---|---|
| `ToggleExamButton` | exams | is_active |
| `ToggleSessionButton` | quiz_sessions | status |

---

## 7. Đăng ký / Đăng nhập

- **Đăng ký:** Chỉ còn vai trò `student` (bỏ option teacher)
- **Trigger Supabase:** Tự động tạo row trong `profiles` khi signup
- **Đăng nhập:** Redirect đúng theo `user_metadata.role`
- **Đăng xuất:** Có trong cả TeacherNav và StudentNav

---

## 8. Toast thông báo (`lib/toast.ts` + `components/ui/Toaster.tsx`)

Hệ thống toast dùng `CustomEvent` trên `window`:

```ts
import { toast } from "@/lib/toast";
toast("Thành công!", "success");  // xanh
toast("Có lỗi xảy ra.", "error"); // đỏ
toast("Thông tin.", "info");       // trắng
```

- Hiển thị góc dưới phải, tự đóng sau 3.5s
- Có nút đóng thủ công
- Áp dụng cho mọi thao tác: tạo/xóa/sửa lớp, học sinh, đề thi, bài kiểm tra

---

## 9. Confirm Modal (`components/ui/ConfirmModal.tsx`)

Thay toàn bộ `confirm()` và `alert()` của browser bằng popup:

- Backdrop mờ, đóng bằng `Escape` hoặc click ngoài
- Variant `danger` (nút đỏ) cho thao tác xóa
- Áp dụng: `DeleteExamButton`, `DeleteClassButton`, `RemoveStudentButton`

---

## 10. Mobile Responsive

### Navbar (TeacherNav + StudentNav)
- Desktop: horizontal nav links
- Mobile (`< md` / `< sm`): hamburger menu với animation, dropdown

### Layout
- `px-4 sm:px-6` — padding nhỏ hơn trên mobile
- `pt-8 pb-12 sm:pt-12 sm:pb-16` — vertical spacing thoải mái hơn

---

## 11. UI tối ưu — Giảm card effect

**Nguyên tắc:** Card shadow chỉ dùng cho form container. List/table dùng bordered container với row divider.

| Trước | Sau |
|---|---|
| 4 stat card riêng lẻ có shadow | 1 bordered container, chia divider dọc |
| Mỗi session/class là 1 card | Bordered list container với row divider |
| Header `text-[32px] mb-8` | `text-[28px] mb-6` — gọn hơn |
| Button `px-5 py-2.5` | `px-4 py-2` — nhất quán hơn |
| Stats mini card nền xám | Flat divider border style |

---

## File thay đổi / tạo mới

### Mới tạo
```
lib/toast.ts
components/ui/Toaster.tsx
components/ui/ConfirmModal.tsx
app/api/teacher/exams/[id]/route.ts          — cascade delete
app/api/student/join-class/route.ts          — tham gia lớp bằng mã
app/(teacher)/teacher/classes/[id]/CopyCodeButton.tsx
app/(teacher)/teacher/classes/[id]/EditClassForm.tsx
app/(teacher)/teacher/classes/[id]/DeleteClassButton.tsx
app/(student)/dashboard/JoinClassForm.tsx
app/(teacher)/teacher/sessions/[id]/ToggleSessionButton.tsx
scripts/seed.mjs
```

### Sửa đổi
```
middleware.ts                          — đọc role từ user_metadata
app/page.tsx                           — đọc role từ user_metadata
app/layout.tsx                         — thêm <Toaster />
app/(teacher)/layout.tsx               — role check từ metadata
app/(student)/layout.tsx               — role từ metadata
components/layout/TeacherNav.tsx       — mobile hamburger
components/layout/StudentNav.tsx       — mobile hamburger
app/(auth)/register/page.tsx           — chỉ student, thêm class code
app/(teacher)/teacher/page.tsx         — flat stat style
app/(teacher)/teacher/exams/page.tsx   — border container
app/(teacher)/teacher/sessions/page.tsx — border list
app/(teacher)/teacher/sessions/[id]/page.tsx — flat stats + border table
app/(teacher)/teacher/classes/page.tsx — border list + mã lớp
app/(teacher)/teacher/classes/[id]/page.tsx — redesign
app/(teacher)/teacher/classes/[id]/AddStudentForm.tsx — toast
app/(teacher)/teacher/classes/[id]/RemoveStudentButton.tsx — modal + toast
app/(teacher)/teacher/classes/new/page.tsx — toast
app/(teacher)/teacher/exams/DeleteExamButton.tsx — modal + toast
app/(teacher)/teacher/exams/ToggleExamButton.tsx — toast
app/(teacher)/teacher/sessions/[id]/ToggleSessionButton.tsx — toast
app/(student)/dashboard/JoinClassForm.tsx — toast
```
