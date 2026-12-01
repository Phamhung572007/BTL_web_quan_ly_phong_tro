# BTL Web quản lý phòng trọ

Project hợp nhất phần quản lý của Thành viên 2 với backend, đăng nhập, trang chủ và các module đang có của Thành viên 1 và 3.

## Yêu cầu

- Node.js 20.19 trở lên.
- MongoDB Atlas hoặc MongoDB tương thích.

## Cấu hình

Backend đọc cấu hình từ `backend/.env`. Tạo file này từ `backend/.env.example` rồi điền `MONGODB_URI` và `JWT_SECRET`. Bản làm việc hiện tại đã có file `backend/.env` cục bộ trỏ tới Atlas; file này bị Git bỏ qua và không được commit.

Để gửi mã xác minh email khi đăng ký, cấu hình `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD`, `SMTP_FROM` và `EMAIL_OTP_SECRET` trong `backend/.env`. Dùng địa chỉ gửi đã xác minh ở nhà cung cấp SMTP; `EMAIL_OTP_SECRET` cần dài tối thiểu 32 ký tự. Không đưa thông tin SMTP thật lên GitHub.

Frontend mặc định gọi API tại `http://localhost:5000/api`. Nếu backend chạy địa chỉ khác, đặt `VITE_API_URL` trong `frontend/.env` theo mẫu `frontend/.env.example`.

## Cài đặt

Mở terminal tại thư mục project:

```powershell
cd backend
npm ci
```

Mở terminal thứ hai:

```powershell
cd frontend
npm ci
```

## Chạy

Ở terminal backend:

```powershell
npm run dev
```

Ở terminal frontend:

```powershell
npm run dev
```

Mở URL Vite in ra trong terminal, thường là `http://localhost:5173`. Backend mặc định chạy tại `http://localhost:5000`; kiểm tra kết nối bằng `http://localhost:5000/api/health`.

## Các màn hình

Sidebar dùng chung giữ các nhóm điều hướng của project. Các màn Dãy trọ, Phòng trọ, Hợp đồng và Tin đăng phòng đã được nối vào route và API tương ứng. Trang Người thuê, Sửa chữa, đăng nhập, trang công khai và các module thu chi tiếp tục dùng route/code của project đích.

Luồng tìm phòng và tìm người ở ghép xem được khi chưa đăng nhập. Đặt lịch, gửi đánh giá, đăng hồ sơ ở ghép, sửa chữa, tài khoản và cổng người thuê yêu cầu đăng nhập phù hợp vai trò.

## Chuẩn bị hồ sơ nộp

Theo đề tài, README cuối cùng cần có tài khoản demo cho từng vai trò cùng hướng dẫn nạp dữ liệu. Không ghi thông tin đăng nhập Atlas vào Git: nhóm cần xác nhận tài khoản demo và cách cấp dữ liệu an toàn trước khi bổ sung. Xem [RAP_SOAT_DE_TAI.md](./RAP_SOAT_DE_TAI.md) để biết các mục bàn giao còn thiếu.

Nếu thay `JWT_SECRET`, đăng nhập lại để cấp token mới; token cũ sẽ không còn hợp lệ.
