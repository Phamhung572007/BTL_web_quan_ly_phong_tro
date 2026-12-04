# StaySync — Web quản lý phòng trọ

Ứng dụng hỗ trợ chủ trọ quản lý dãy trọ, phòng, người thuê, hợp đồng, hóa đơn và sửa chữa; người thuê có cổng riêng để theo dõi thông tin liên quan.

## Cấu trúc dự án

```text
client/   React + Vite
server/   Express API + MongoDB
```

## Yêu cầu

- Node.js 20.19 trở lên.
- MongoDB Atlas hoặc MongoDB tương thích.

## Cấu hình môi trường

Tại thư mục gốc, tạo file môi trường local từ file mẫu nếu các file này chưa có:

```powershell
if (-not (Test-Path server/.env)) { Copy-Item server/.env.example server/.env }
if (-not (Test-Path client/.env)) { Copy-Item client/.env.example client/.env }
```

Điền `MONGODB_URI`, `MONGODB_DATABASE` và `JWT_SECRET` trong `server/.env`. Để gửi mã xác minh email, cấu hình thêm `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD`, `SMTP_FROM` và `EMAIL_OTP_SECRET`. Tải ảnh lên Cloudinary cần `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY` và `CLOUDINARY_API_SECRET`.

Frontend mặc định gọi API ở `http://localhost:5000/api`. Nếu backend chạy ở địa chỉ khác, cập nhật `VITE_API_URL` trong `client/.env` theo mẫu `client/.env.example`.

Không commit `server/.env`, `client/.env` hoặc bất kỳ giá trị kết nối/mật khẩu/khóa bí mật nào. Chỉ commit các file mẫu `.env.example`.

## Cài đặt và chạy

Mở terminal thứ nhất tại thư mục gốc:

```powershell
cd server
npm ci
npm run dev
```

Mở terminal thứ hai tại thư mục gốc:

```powershell
cd client
npm ci
npm run dev
```

Mở URL Vite hiển thị trong terminal, thường là `http://localhost:5173`. Backend mặc định chạy tại `http://localhost:5000`; kiểm tra API bằng `http://localhost:5000/api/health`.

## Tài khoản demo

Nhóm chưa tạo và kiểm tra tài khoản demo, vì vậy email và mật khẩu được để trống. Bổ sung thông tin sau khi nhóm tạo tài khoản và xác nhận đăng nhập thành công. Không ghi tài khoản cá nhân hoặc thông tin database vào đây.

| Vai trò | Email | Mật khẩu |
|---|---|---|
| Chủ trọ (`CHU_TRO`) |  |  |
| Người thuê (`KHACH_THUE`) |  |  |
| Quản trị (`ADMIN`) |  |  |

Seed script chỉ tạo hoặc cập nhật tài khoản sau khi nhóm điền thông tin demo trong `server/.env.demo`; script không xóa dữ liệu. Để đăng nhập, backend đang chạy cũng cần trỏ tới cùng database `staysync_demo`.

## Nạp tài khoản demo (seed)

1. Tạo `server/.env.demo` từ mẫu:

   ```powershell
   Copy-Item server/.env.demo.example server/.env.demo
   ```

2. Mở `server/.env.demo`, điền URI MongoDB dành cho demo, đặt database và xác nhận seed:

   ```dotenv
   MONGODB_DATABASE=staysync_demo
   ALLOW_DEMO_SEED=YES
   ```

   Điền `DEMO_CHU_TRO_EMAIL`, `DEMO_CHU_TRO_PASSWORD`, `DEMO_CHU_TRO_PHONE` và các biến `DEMO_KHACH_THUE_*`, `DEMO_ADMIN_*` trong file đó. Seed script từ chối chạy nếu thiếu thông tin tài khoản, tên database không đúng `staysync_demo` hoặc chưa bật xác nhận. Không dùng URI trỏ đến database production/dữ liệu thật.

3. Tại thư mục gốc, chạy lệnh sau **sau khi đã tạo database demo và điền đủ các biến tài khoản**:

   ```powershell
   cd server
   npm ci
   npm run seed:demo
   ```

`server/.env.demo` bị Git bỏ qua. Không đưa URI MongoDB thật lên GitHub.

Để đăng nhập các tài khoản này trên bản chạy local, cấu hình `MONGODB_DATABASE=staysync_demo` trong `server/.env` và dùng cùng MongoDB cluster đã khai báo ở `server/.env.demo`. Backend đọc `server/.env`, còn seed script chỉ đọc `server/.env.demo`.

## Các chức năng chính

- Tìm phòng trọ và tìm bạn ở ghép.
- Chủ trọ quản lý dãy trọ, phòng, người thuê, hợp đồng, tin đăng và thu chi.
- Người thuê theo dõi thông tin thuê, hóa đơn, sửa chữa và bảng tin.
- Đăng ký tài khoản bằng xác minh email; các thao tác theo cổng được giới hạn theo vai trò.

Nếu thay `JWT_SECRET`, cần đăng nhập lại để nhận token mới; token cũ sẽ không còn hợp lệ.
