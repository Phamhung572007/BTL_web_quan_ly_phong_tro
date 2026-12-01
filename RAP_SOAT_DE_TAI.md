# Rà soát đề tài cuối kỳ

Đối chiếu với `DeTai_BTL_CuoiKy_LTW.pdf` và kiểm tra source hiện tại trong project. Không kết nối hoặc ghi dữ liệu lên MongoDB Atlas khi rà soát.

## Kết quả tổng quát

Các yêu cầu chức năng chính của project đã có code tương ứng; những lỗi tích hợp và bảo mật phát hiện trong lượt rà soát đã được sửa. Lint, build production và cú pháp JavaScript backend đều qua. Hồ sơ bàn giao vẫn chưa đủ để kết luận hoàn thành toàn bộ đề tài: thiếu tài khoản demo/seed script đã xác nhận, báo cáo PDF và video demo.

## Đối chiếu yêu cầu

| Hạng mục | Trạng thái | Ghi chú |
| --- | --- | --- |
| Frontend React, ES6, giao diện responsive | Đã có; cần nghiệm thu trực quan | Có nhiều màn hình, CSS responsive và thành phần dùng chung. Chưa chạy kiểm thử accessibility/viewport tự động. |
| Tối thiểu 15 component React | Đạt về số lượng; tiêu chí “tái sử dụng” cần đối chiếu cách chấm | Source có hơn 15 component React. Sáu tiện ích dùng chung nằm trong `WorkspaceUI.jsx`; nếu giảng viên yêu cầu 15 component dùng lại độc lập, cần tách thêm thành phần giao diện và dẫn chứng nơi tái sử dụng. |
| Tối thiểu 2 custom hook | Đạt | `useAuth` và `useDebounce`. |
| React Router, trang động, bảo vệ route, 404 | Đạt | Có route lồng nhau, `:id`, `useNavigate`, route phân quyền và màn không tìm thấy trang cho cả khu chủ trọ/người thuê. |
| Context và Redux Toolkit | Đạt | AuthContext quản lý phiên; Redux Toolkit quản lý quy trình nhập chỉ số hàng loạt. |
| REST API, xác thực, phân quyền, validation | Đã có; cần kiểm thử tích hợp | JWT lấy từ `.env`, bcrypt, xác thực theo vai trò/sở hữu dữ liệu và kiểm tra dữ liệu đầu vào ở các luồng chính. |
| MongoDB, CRUD, tìm kiếm, lọc, phân trang | Đạt ở các module chính | Có các collection liên quan và truy vấn phân trang; giới hạn kết quả ở một số endpoint để tránh truy vấn quá lớn. |
| Aggregation | Đạt | Thống kê doanh thu theo tháng và nhóm công nợ theo phòng dùng MongoDB Aggregation. |
| Nghiệp vụ phòng, hợp đồng, điện nước, hóa đơn, thanh toán | Đã có | Có kiểm tra trạng thái phòng/hợp đồng, ghi chỉ số, tính hóa đơn và ghi nhận thanh toán. |
| Sửa chữa, ảnh và trạng thái | Đạt sau sửa | API gắn phòng/chủ trọ từ hợp đồng hiệu lực; schema trạng thái/ưu tiên đồng bộ với form; khách thuê có thể gửi ảnh. |
| Khách xem phòng và gửi lịch hẹn | Đạt sau sửa | Khách vãng lai gửi tên/số điện thoại; xem danh sách và xử lý lịch hẹn vẫn cần đăng nhập. |
| Người thuê chỉ xem hóa đơn của mình | Đạt sau sửa | API lọc theo hồ sơ/hợp đồng/phòng và trả 403 khi truy cập hóa đơn phòng khác. |
| Nhập chỉ số hàng loạt và báo lỗi từng dòng | Đạt sau sửa | Có validate từng phòng, phát hiện số mới nhỏ hơn số cũ/trùng kỳ và phản hồi lỗi theo dòng trước khi ghi. |
| Dữ liệu tọa độ bản đồ | Đã sửa cho dữ liệu mới | Bỏ tọa độ mặc định Hà Nội gây định vị sai; nhập cả vĩ độ và kinh độ hoặc để trống. Dữ liệu Atlas cũ không bị di trú trong lượt này. |

## Lỗi đã sửa trong lượt này

- Bỏ JWT secret mặc định trong source; backend từ chối khởi động khi secret thiếu/yếu. Secret cục bộ đã được thay mới, vì vậy cần đăng nhập lại sau khi khởi động backend.
- Health check báo trạng thái MongoDB thực tế thay vì luôn trả “connected”.
- Đồng bộ enum/field sửa chữa giữa form, controller và schema; xác định phòng và chủ trọ phía server từ hợp đồng hiệu lực.
- Cho phép khách chưa đăng nhập gửi lịch xem với thông tin liên hệ; bảo vệ danh sách và thao tác quản lý lịch.
- Chuyển thống kê doanh thu/công nợ cần tổng hợp sang MongoDB Aggregation.
- Thêm Redux Toolkit cho nhập chỉ số hàng loạt và hiển thị lỗi theo phòng.
- Thêm bản đồ và tìm kiếm có debounce; bỏ tọa độ mặc định giả cho dãy trọ/tin mới và hồ sơ ở ghép.
- Thêm chi tiết hóa đơn trong cổng người thuê, kiểm tra quyền sở hữu hóa đơn và route 404.
- Tách mã theo route để giảm kích thước bundle chính.
- Giới hạn kích thước danh sách/từ khóa, escape regex tìm kiếm; không cho tự đặt phòng thành “Đang ở” khi chưa có hợp đồng; kiểm tra ngày kết thúc hợp đồng và giữ nguyên liên kết hồ sơ thuê khi chỉ gia hạn.
- Sửa nhập công tơ hàng loạt để cả số phòng sai, phòng trùng, kỳ đã có dữ liệu và lỗi phát sinh đồng thời đều trả lỗi gắn với từng dòng.

## Kiểm tra đã chạy

- `npm run lint` — qua, không còn lỗi lint.
- `npm run build` — qua; bundle JavaScript chính khoảng 435 KB, thấp hơn ngưỡng cảnh báo 500 KB.
- `node --check` — cú pháp 72 file JavaScript backend hợp lệ.
- Nạp 70 module backend để kiểm tra lỗi import — qua, không kết nối cơ sở dữ liệu.
- `git diff --check` — không có lỗi whitespace.
- `npm audit --omit=dev` — frontend và backend đều báo 0 lỗ hổng trong dependency production.

Chưa chạy luồng với Atlas hoặc ghi dữ liệu thật; kết quả trên xác nhận lint/build/cú pháp, không thay thế kiểm thử tích hợp với MongoDB.

## Việc còn thiếu trước khi nộp

1. Xác nhận tài khoản demo cho từng vai trò và bổ sung hướng dẫn seed an toàn. Project hiện không có seed script; không tự tạo tài khoản hoặc ghi dữ liệu demo vào Atlas.
2. Tạo báo cáo PDF đúng giới hạn tối đa 20 trang theo các mục đề yêu cầu.
3. Quay video demo dài 5–10 phút, trình bày các luồng chính.
4. Kiểm thử trực tiếp trên Atlas với tài khoản demo, gồm đăng nhập hai vai trò, tạo hợp đồng/hóa đơn, gửi yêu cầu sửa chữa, đặt lịch khách vãng lai và quyền xem hóa đơn.
5. Nghiệm thu giao diện trên desktop/mobile và kiểm tra accessibility trước khi chốt.

Các mục deploy/link demo chỉ là tùy chọn nếu nhóm chưa triển khai.
