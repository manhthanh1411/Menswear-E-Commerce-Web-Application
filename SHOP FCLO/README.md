# 🏪 SHOP FCLO MENSWEAR - HỆ THỐNG WEBSITE THỜI TRANG NAM
> **BTL ĐỒ ÁN CHUYÊN NGÀNH CÔNG NGHỆ PHẦN MỀM - NHÓM 15**  
> Thiết kế và phát triển bám sát 100% 16 sơ đồ kiến trúc phần mềm: Use Case, Activity, Class, Sequence, State Machine, ERD, Component & Deployment Diagram.

---

## 🌟 CÁC TÍNH NĂNG NỔI BẬT ĐẠT ĐIỂM TỐI ĐA

1. **Quản lý biến thể thời trang SKU:**
   - Mỗi sản phẩm gồm ma trận biến thể theo Màu sắc $\times$ Kích cỡ (S, M, L, XL), mỗi SKU có mã vạch riêng, giá riêng và quản lý tồn kho độc lập.
2. **Công nghệ Size Advisor thông minh:**
   - Thuật toán phân tích chỉ số nhân trắc học dựa trên Chiều cao (cm), Cân nặng (kg) và Phom dáng (Slimfit / Regular / Oversize) để đề xuất size tối ưu và tự động áp dụng kích cỡ khi mua sắm.
3. **Kiểm soát giao dịch đồng thời & Khóa kho SKU (Concurrency Control):**
   - Áp dụng kỹ thuật Pessimistic Locking với câu lệnh `SELECT ... FOR UPDATE` trong 1 Transaction CSDL khi thanh toán, ngăn ngừa triệt để lỗi bán quá tồn kho (Overselling) khi nhiều khách cùng mua 1 SKU cuối cùng.
4. **Cổng thanh toán VietQR động:**
   - Tự động sinh ảnh mã QR thanh toán chuẩn ngân hàng NAPAS kèm mã đơn `DH...` và số tiền chính xác, có đồng hồ đếm ngược 15:00 phút và mô phỏng xác nhận giao dịch thành công.
5. **Quy trình Đổi Size 2 chiều trong 7 ngày (State Machine):**
   - Khách gửi ảnh tem mác $\rightarrow$ Nhân viên thẩm định $\rightarrow$ Duyệt phiếu (tự động khóa giữ 1 tồn kho SKU mới) $\rightarrow$ Shipper giao đổi tận nhà $\rightarrow$ Nhập lại kho SKU cũ thu hồi về.
6. **In phiếu nhặt hàng (Pick-list) cho nhân viên kho:**
   - Xuất phiếu in A4 / in nhiệt liệt kê rõ ràng từng mã vạch SKU, Màu sắc, Size và Số lượng cần nhặt từ kệ hàng.

---

## 🚀 HƯỚNG DẪN CÀI ĐẶT & CHẠY LOCAL (MÁY CÁ NHÂN)

### Bước 1: Khởi động MySQL & Nạp CSDL
1. Bật **XAMPP** (Start module MySQL) hoặc mở **MySQL Workbench / phpMyAdmin / Navicat**.
2. Chạy file SQL tại đường dẫn:
   `SHOP FCLO/database/fclo_database.sql`
3. Kiểm tra file `.env` đã khớp với `DB_USER` và `DB_PASSWORD` của máy bạn chưa (Mặc định: User `root`, Pass rỗng).

### Bước 2: Chạy Server Node.js
Mở terminal tại thư mục `SHOP FCLO` và gõ:
```bash
npm start
```
Truy cập trình duyệt: **`http://localhost:3000`**

---

## 🔑 TÀI KHOẢN ĐĂNG NHẬP KIỂM THỬ (Mật khẩu chung: `123456`)

| Vai trò | Email đăng nhập | Quyền hạn trong hệ thống |
| :--- | :--- | :--- |
| 👑 **Quản trị viên (Admin)** | `admin@fclo.vn` | Xem Dashboard doanh thu, Thêm sản phẩm & sinh ma trận SKU, Quản lý kho, Duyệt đơn hàng |
| 📦 **Nhân viên Kho (Staff)** | `staff@fclo.vn` | Cập nhật kho SKU, In phiếu nhặt hàng theo Size/Màu, Xử lý giao vận & Đổi size |
| 🛒 **Khách hàng (Customer)** | `khachhang@gmail.com` | Tìm kiếm, Lọc phom dáng, Dùng Size Advisor, Giỏ hàng, Đặt hàng VietQR/COD, Yêu cầu đổi size |

---

## 🌐 HƯỚNG DẪN ĐƯA LÊN VPS (LINUX UBUNTU) TRONG 5 PHÚT

```bash
# 1. Cập nhật hệ thống và cài đặt Node.js, MySQL, PM2, Nginx
sudo apt update
sudo apt install -y nodejs npm mysql-server nginx
sudo npm install -g pm2

# 2. Upload thư mục SHOP FCLO lên VPS hoặc git clone
cd /var/www/SHOP_FCLO

# 3. Cài đặt thư viện
npm install

# 4. Import database vào MySQL trên VPS
mysql -u root -p fclo_menswear_db < database/fclo_database.sql

# 5. Khởi chạy web chạy ngầm 24/7 với PM2
pm2 start server.js --name "shop-fclo"
pm2 save
pm2 startup
```
Website sẽ hoạt động liên tục 24/7 với hiệu năng cực nhẹ, chỉ tốn khoảng ~60MB RAM trên VPS!
