# 🎓 Lớp Học Trực Tuyến (LMS Platform)

Một nền tảng quản lý học tập và thi trắc nghiệm trực tuyến toàn diện, được thiết kế với giao diện hiện đại và thân thiện. Hệ thống hỗ trợ tổ chức các lớp học, kỳ thi, và theo dõi kết quả học tập một cách dễ dàng và trực quan.

## ✨ Tính năng nổi bật

### 👨‍🏫 Dành cho Giáo viên (Teacher / Admin)
- **Quản lý lớp học:** Tạo lớp học mới, cung cấp mã lớp, phê duyệt hoặc từ chối yêu cầu tham gia lớp của học sinh.
- **Ngân hàng đề thi:** Tạo, chỉnh sửa và quản lý các đề thi trắc nghiệm.
- **Tổ chức thi (Quiz Sessions):** Giao đề thi cho các lớp học cụ thể, thiết lập giới hạn thời gian làm bài, cũng như thời gian tự động Mở/Đóng ca thi.
- **Thống kê & Báo cáo:** Theo dõi kết quả làm bài của học sinh, tự động tính toán điểm trung bình, xem phổ điểm (Score Distribution) và bảng xếp hạng (Ranking) chi tiết.
- **Quản lý học sinh:** Quản lý danh sách, duyệt thành viên, xóa thành viên khỏi hệ thống.

### 👨‍🎓 Dành cho Học sinh (Student)
- **Tham gia lớp học:** Tìm kiếm và gửi yêu cầu tham gia lớp học, chờ giáo viên duyệt.
- **Làm bài thi:** Tham gia các bài kiểm tra trắc nghiệm trong thời gian quy định với giao diện làm bài tập trung, có đồng hồ đếm ngược.
- **Lịch sử học tập:** Xem lại điểm số và đánh giá mức độ hoàn thành bài tập của bản thân.

---

## 🚀 Tài khoản Demo Trải Nghiệm

Bạn có thể đăng nhập bằng các tài khoản dưới đây để trải nghiệm nhanh các tính năng của hệ thống trên môi trường Demo:

| Vai trò | Email | Mật khẩu |
| :--- | :--- | :--- |
| **Giáo viên** (Teacher) | `hauvuhdvn@gmil.com` | `Hauvu2468+` |
| **Học sinh** (Student) | `student_demo@gmail.com` | `Student123!` |

> **💡 Mẹo:** Khuyến khích bạn tự Đăng ký (Register) một tài khoản Học sinh mới hoàn toàn để trải nghiệm luồng thực tế (Đăng ký tài khoản -> Tìm lớp -> Xin gia nhập -> Đăng nhập tài khoản Giáo viên để duyệt -> Đăng nhập lại Học sinh để làm bài).

---

## 🛠 Công nghệ sử dụng
- **Framework:** [Next.js 15](https://nextjs.org/) (App Router, Turbopack)
- **UI Library:** [React 19](https://react.dev/)
- **Styling:** [Tailwind CSS v4](https://tailwindcss.com/)
- **Database & Authentication:** [Supabase](https://supabase.com/)
- **Deployment:** [Vercel](https://vercel.com/)

---

## 💻 Cài đặt & Chạy cục bộ (Local Development)

Nếu bạn muốn chạy dự án này trên máy tính cá nhân, hãy thực hiện các bước sau:

**1. Clone kho lưu trữ:**
```bash
git clone https://github.com/hauvuvan/lophoctructuyen.git
cd lophoctructuyen
```

**2. Cài đặt các gói phụ thuộc (Dependencies):**
```bash
npm install
```

**3. Cấu hình biến môi trường:**
Tạo file `.env.local` ở thư mục gốc của dự án và cung cấp các khóa API kết nối với dự án Supabase của bạn:
```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
```

**4. Khởi động môi trường phát triển:**
```bash
npm run dev
```
Truy cập `http://localhost:3000` trên trình duyệt để xem ứng dụng.

## 📄 Bản quyền
Dự án được phân phối dưới giấy phép MIT.
