# Nhật ký dùng AI (dữ liệu cho mục 9 của báo cáo)

| # | Công cụ | Mục đích | Nội dung hỏi | AI làm gì | Đã kiểm chứng, chỉnh sửa gì | File / commit |
|---|---|---|---|---|---|---|
| 1 | Claude Code | Sinh khung dự án | Tạo khung theo đề | Cấu trúc thư mục, `server.js` cơ bản, file rỗng có TODO, `index.html` với component rỗng, Postman collection T01–T24, README | | commit khởi tạo |
| 2 | Claude Code | Chép code tham khảo của đề | Chép nguyên văn code mẫu trong đề (mục 1.5, 1.6, 1.8, 1.9, 2.1 đến 2.4, 2.7) vào `utils/`, `middleware/`, `routes/auth.js`, `routes/users.js`, `server.js` | Giữ nguyên các TODO của đề | | |
| 3 | Claude Code | Viết các đoạn lặp lại cùng khuôn | `loadRole` (giống `loadUser`), `GET /users/:userId/roles`, `GET /permissions`, `GET /roles`, `GET /roles/:roleId`, `GET /roles/:roleId/permissions` | Chỉ các endpoint đọc; phần có quy tắc nghiệp vụ (BR-02 đến BR-06) để sinh viên tự viết | | |
| 4 | Claude Code | Hướng dẫn và review từng bước | Giải thích cú pháp Mongoose/Express, review và chạy thử code sinh viên tự viết: models, seed, `ACCOUNT_LOCKED`, validate `roleId`/`q` trong `GET /users`, `DELETE /users/:userId/roles/:roleId`, `DELETE /users/:userId`, `PATCH /users/:userId` | Chỉ ra lỗi (typo, `req.user_id`, thiếu kiểm tra leo thang, truyền sai tham số `isLastSuperAdmin`, dùng `req.role` khi không có `loadRole`), đưa khung có chỗ trống; sinh viên tự viết logic | | |
| 5 | Claude Code | Viết đoạn lặp lại cùng khuôn | `POST /users`: kiểm tra `roleIds` là mảng ObjectId (cùng khuôn kiểm tra trong `GET /users`) và chống leo thang `PRIVILEGE_ESCALATION` (cùng khuôn `PUT`/`DELETE` role, thêm `flatMap` gom quyền của nhiều role) | Viết 2 đoạn code theo yêu cầu của sinh viên; chạy thử 7 trường hợp | | `backend/routes/users.js` |
