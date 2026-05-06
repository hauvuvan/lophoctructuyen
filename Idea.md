
## Công nghệ
- Frontend: React
- Backend: FastAPI
- Database: Supabase (đã tích hợp PostgreSQL)
- UI Framework: Tailwind CSS
- Authentication: Supabase Auth
- File Storage: Supabase Storage
- Realtime: Supabase Realtime
- Deploy: Vercel

# Tính năng chính
## Với giáo viên
- Tạo đề thi trắc nghiệm dạng 1 bên hiển thị file đề PDF (nhúng PDF đã được lưu trên Google Drive); 1 bên bấm tích đáp án. Minh hoạ: /Users/hauvu/Desktop/CLAUDE-AI/thitracnghiem/Idea.md
- Quản lý đề thi: upload file PDF, chỉnh sửa đáp án, xóa đề thi
- Tạo bài kiểm tra: chọn đề thi, chọn thời gian, chọn chế độ thi, chọn chế độ làm bài
- Xem thống kê bài kiểm tra: điểm trung bình, số lượng học sinh làm bài, thời gian làm bài trung bình
- Quản lý lớp: thêm, sửa, xoá học sinh

## Với học sinh
- Làm bài kiểm tra: chọn đề thi, nộp bài, xem kết quả
- Xem kết quả: xem điểm, xem đáp án, xem lời giải (file PDF chứa lời giải chi tiết)
- Lịch sử làm bài: xem lại các bài đã làm

## Yêu cầu về đề thi
- Các dạng câu hỏi: trắc nghiệm 4 đáp án chọn 1; trắc nghiệm đúng sai (cho bảng nhiều mệnh đề và chọn xem mệnh đề đó đúng hay sai - với mỗi câu hỏi; tính điểm cho từng mệnh đề đúng/sai); dạng điền đáp án số (số nguyên dương ví dụ 3, số nguyên âm dạng -4; số thập phân dạng 1,2 hoặc 1.2; điền các dạng khác là sai; không điền đơn vị)
- Cấu trúc đề thi môn toán: 12 câu trắc nghiệm 4 đáp án chọn 1; 4 câu trắc nghiệm đúng sai (1 câu 4 mệnh đề, mỗi mệnh đề đúng/sai, tính điểm mỗi mệnh đề); 6 câu điền đáp án số
- Cách tính điểm đề thi môn toán: 1 câu trắc nghiệm 4 đáp án chọn 1 mỗi câu đúng được 0,25 điểm; 1 câu đúng sai (4 ý nhỏ), 1 ý đúng 0,1đ; 2 ý 0,25đ; 3 ý 0,5đ; đúng cả 4 ý được 1,0 điểm; 1 câu điền đáp án số 0,5 điểm. Đề thi tối đa 10 điểm.
- Thời gian làm bài: 90 phút với môn toán
- Flow làm bài: bấm làm bào -> tính giờ -> nộp bài/hết giờ thu bài

## Yêu cầu giao diện 
- Giao diện người dùng: thân thiện, dễ sử dụng, giao diện đẹp
- Áp dụng nguyên tắc thiết kế cho toàn bộ giao diện theo /Users/hauvu/Desktop/CLAUDE-AI/thitracnghiem/DESIGN.md
- Font chữ tiếng việt
- Gồm 2 giao diện: giao diện quản lý cho giáo viên; giao diện cho học sinh
- Các trang: trang chủ, trang đăng nhập, trang quản lý đề thi, trang quản lý bài kiểm tra, trang quản lý lớp, trang làm bài kiểm tra, trang kết quả, trang lịch sử làm bài và các trang cần thiết khác
- Sử dụng thư viện pdf.js để hiển thị file PDF
- Sử dụng thư viện jsPDF để tạo file PDF chứa lời giải chi tiết

## Yêu cầu về database
- Bảng lớp: chứa các lớp
- Bảng học sinh: chứa các học sinh
- Bảng kết quả: chứa các kết quả làm bài kiểm tra
- Bảng lịch sử làm bài: chứa lịch sử làm bài kiểm tra
- Bảng thống kê: chứa thống kê bài kiểm tra
- Bảng người dùng (thêm vai trò giáo viên/học sinh)
- Các bảng khác cần thiết