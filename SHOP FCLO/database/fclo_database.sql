-- ====================================================================
-- HỆ THỐNG WEBSITE BÁN HÀNG THỜI TRANG NAM - FCLO MENSWEAR
-- Đề tài BTL Đồ án chuyên ngành Công nghệ Phần mềm
-- Cơ sở dữ liệu: MySQL 8.0+
-- Thiết kế ánh xạ 100% theo Biểu đồ ERD và Biểu đồ Lớp (Class Diagram)
-- ====================================================================

DROP DATABASE IF EXISTS `fclo_menswear_db`;
CREATE DATABASE `fclo_menswear_db` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `fclo_menswear_db`;

-- 1. BẢNG NGƯỜI DÙNG (NguoiDung)
CREATE TABLE `NguoiDung` (
    `maNguoiDung` INT AUTO_INCREMENT PRIMARY KEY,
    `hoTen` VARCHAR(100) NOT NULL,
    `email` VARCHAR(100) NOT NULL UNIQUE,
    `matKhau` VARCHAR(255) NOT NULL,
    `soDienThoai` VARCHAR(15) NOT NULL,
    `diaChi` VARCHAR(255) DEFAULT NULL,
    `vaiTro` ENUM('ADMIN', 'STAFF', 'CUSTOMER') NOT NULL DEFAULT 'CUSTOMER',
    `ngayTao` DATETIME DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. BẢNG DANH MỤC SẢN PHẨM (DanhMuc)
CREATE TABLE `DanhMuc` (
    `maDanhMuc` INT AUTO_INCREMENT PRIMARY KEY,
    `tenDanhMuc` VARCHAR(100) NOT NULL,
    `moTa` TEXT DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. BẢNG SẢN PHẨM CHÍNH (SanPham)
CREATE TABLE `SanPham` (
    `maSanPham` INT AUTO_INCREMENT PRIMARY KEY,
    `maDanhMuc` INT NOT NULL,
    `tenSanPham` VARCHAR(200) NOT NULL,
    `thuongHieu` VARCHAR(100) DEFAULT 'FCLO Menswear',
    `chatLieu` VARCHAR(100) DEFAULT NULL,
    `kieuDang` VARCHAR(50) DEFAULT 'Regular', -- Slimfit, Regular, Oversize
    `moTaChiTiet` TEXT DEFAULT NULL,
    `hinhAnhChinh` VARCHAR(255) DEFAULT NULL,
    `isAvailable` TINYINT(1) DEFAULT 1,
    CONSTRAINT `fk_sanpham_danhmuc` FOREIGN KEY (`maDanhMuc`) REFERENCES `DanhMuc` (`maDanhMuc`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. BẢNG BIẾN THỂ SẢN PHẨM SKU (BienTheSanPham_SKU)
-- Quản lý ma trận kích thước x màu sắc theo đúng bài toán thời trang
CREATE TABLE `BienTheSanPham_SKU` (
    `maSKU` INT AUTO_INCREMENT PRIMARY KEY,
    `maSanPham` INT NOT NULL,
    `maVachSKU` VARCHAR(50) NOT NULL UNIQUE,
    `mauSac` VARCHAR(50) NOT NULL,
    `kichCo` VARCHAR(10) NOT NULL, -- S, M, L, XL, XXL
    `giaBan` DECIMAL(12, 2) NOT NULL,
    `soLuongTon` INT NOT NULL DEFAULT 0,
    `hinhAnhMau` VARCHAR(255) DEFAULT NULL,
    CONSTRAINT `fk_sku_sanpham` FOREIGN KEY (`maSanPham`) REFERENCES `SanPham` (`maSanPham`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 5. BẢNG GIỎ HÀNG (GioHang)
CREATE TABLE `GioHang` (
    `maGioHang` INT AUTO_INCREMENT PRIMARY KEY,
    `maNguoiDung` INT NOT NULL UNIQUE,
    `ngayCapNhat` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT `fk_giohang_nguoidung` FOREIGN KEY (`maNguoiDung`) REFERENCES `NguoiDung` (`maNguoiDung`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 6. BẢNG CHI TIẾT GIỎ HÀNG (ChiTietGioHang)
CREATE TABLE `ChiTietGioHang` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `maGioHang` INT NOT NULL,
    `maSKU` INT NOT NULL,
    `soLuong` INT NOT NULL DEFAULT 1,
    CONSTRAINT `fk_ctgh_giohang` FOREIGN KEY (`maGioHang`) REFERENCES `GioHang` (`maGioHang`) ON DELETE CASCADE,
    CONSTRAINT `fk_ctgh_sku` FOREIGN KEY (`maSKU`) REFERENCES `BienTheSanPham_SKU` (`maSKU`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 7. BẢNG MÃ GIẢM GIÁ (MaGiamGia)
CREATE TABLE `MaGiamGia` (
    `maCoupon` INT AUTO_INCREMENT PRIMARY KEY,
    `code` VARCHAR(30) NOT NULL UNIQUE,
    `phanTramGiam` DECIMAL(5, 2) NOT NULL,
    `donToiThieu` DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
    `hanSuDung` DATE NOT NULL,
    `soLuotConLai` INT NOT NULL DEFAULT 100
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 8. BẢNG ĐƠN HÀNG (DonHang)
CREATE TABLE `DonHang` (
    `maDonHang` INT AUTO_INCREMENT PRIMARY KEY,
    `maNguoiDung` INT NOT NULL,
    `maCoupon` INT DEFAULT NULL,
    `ngayDat` DATETIME DEFAULT CURRENT_TIMESTAMP,
    `tongTienHang` DECIMAL(12, 2) NOT NULL,
    `tienGiamGia` DECIMAL(12, 2) DEFAULT 0.00,
    `thanhToanCuoi` DECIMAL(12, 2) NOT NULL,
    `hoTenNhan` VARCHAR(100) NOT NULL,
    `soDienThoaiNhan` VARCHAR(15) NOT NULL,
    `diaChiGiao` VARCHAR(255) NOT NULL,
    `ghiChu` TEXT DEFAULT NULL,
    `phuongThucTT` VARCHAR(30) NOT NULL DEFAULT 'COD', -- COD, VIETQR
    `trangThaiDon` VARCHAR(50) NOT NULL DEFAULT 'CHO_XAC_NHAN', -- CHO_XAC_NHAN, CHO_THANH_TOAN, DANG_DONG_GOI, DANG_GIAO, HOAN_THANH, DA_HUY, GIAO_THAT_BAI
    `trangThaiTT` VARCHAR(30) NOT NULL DEFAULT 'CHUA_THANH_TOAN', -- CHUA_THANH_TOAN, DA_THANH_TOAN
    CONSTRAINT `fk_donhang_nguoidung` FOREIGN KEY (`maNguoiDung`) REFERENCES `NguoiDung` (`maNguoiDung`),
    CONSTRAINT `fk_donhang_coupon` FOREIGN KEY (`maCoupon`) REFERENCES `MaGiamGia` (`maCoupon`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 9. BẢNG CHI TIẾT ĐƠN HÀNG (ChiTietDonHang)
CREATE TABLE `ChiTietDonHang` (
    `maChiTietDH` INT AUTO_INCREMENT PRIMARY KEY,
    `maDonHang` INT NOT NULL,
    `maSKU` INT NOT NULL,
    `soLuong` INT NOT NULL,
    `donGiaLucMua` DECIMAL(12, 2) NOT NULL,
    CONSTRAINT `fk_ctdh_donhang` FOREIGN KEY (`maDonHang`) REFERENCES `DonHang` (`maDonHang`) ON DELETE CASCADE,
    CONSTRAINT `fk_ctdh_sku` FOREIGN KEY (`maSKU`) REFERENCES `BienTheSanPham_SKU` (`maSKU`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 10. BẢNG YÊU CẦU ĐỔI SIZE (YeuCauDoiSize)
-- Đặc thù thời trang: Đổi size trong vòng 7 ngày, thẩm định ảnh tem mác
CREATE TABLE `YeuCauDoiSize` (
    `maYeuCau` INT AUTO_INCREMENT PRIMARY KEY,
    `maDonHang` INT NOT NULL,
    `maSKUCu` INT NOT NULL,
    `maSKUMoi` INT NOT NULL,
    `lyDoDoi` TEXT DEFAULT NULL,
    `anhTemMac` VARCHAR(255) DEFAULT NULL,
    `trangThai` VARCHAR(50) NOT NULL DEFAULT 'CHO_DUYET', -- CHO_DUYET, DA_DUYET, DANG_DOI, HOAN_THANH, TU_CHOI
    `ngayTao` DATETIME DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT `fk_doize_donhang` FOREIGN KEY (`maDonHang`) REFERENCES `DonHang` (`maDonHang`) ON DELETE CASCADE,
    CONSTRAINT `fk_doize_skucu` FOREIGN KEY (`maSKUCu`) REFERENCES `BienTheSanPham_SKU` (`maSKU`),
    CONSTRAINT `fk_doize_skumoi` FOREIGN KEY (`maSKUMoi`) REFERENCES `BienTheSanPham_SKU` (`maSKU`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 11. BẢNG GIAO DỊCH THANH TOÁN (ThanhToan)
CREATE TABLE `ThanhToan` (
    `maThanhToan` INT AUTO_INCREMENT PRIMARY KEY,
    `maDonHang` INT NOT NULL,
    `phuongThuc` VARCHAR(30) NOT NULL,
    `soTien` DECIMAL(12, 2) NOT NULL,
    `maGiaoDich` VARCHAR(100) DEFAULT NULL,
    `trangThaiTT` VARCHAR(50) NOT NULL DEFAULT 'CHO_XU_LY', -- CHO_XU_LY, THANH_CONG, THAT_BAI
    `thoiGianTT` DATETIME DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT `fk_thanhtoan_donhang` FOREIGN KEY (`maDonHang`) REFERENCES `DonHang` (`maDonHang`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ====================================================================
-- DỮ LIỆU MẪU (SEEDING DATA)
-- ====================================================================

-- Mật khẩu mặc định: '123456' đã được mã hóa bằng bcryptjs ($2a$10$PFi/IgWFSf7kTDrnqcaYcO.Wim6MK1YKQSYlXCNfEdcMQdAgJdRl6 tương đương 123456)
INSERT INTO `NguoiDung` (`maNguoiDung`, `hoTen`, `email`, `matKhau`, `soDienThoai`, `diaChi`, `vaiTro`) VALUES
(1, 'Quản Trị Viên (Admin)', 'admin@fclo.vn', '$2a$10$PFi/IgWFSf7kTDrnqcaYcO.Wim6MK1YKQSYlXCNfEdcMQdAgJdRl6', '0901234567', 'Tòa nhà FCLO, Quận 1, TP.HCM', 'ADMIN'),
(2, 'Nhân Viên Kho & Đơn', 'staff@fclo.vn', '$2a$10$PFi/IgWFSf7kTDrnqcaYcO.Wim6MK1YKQSYlXCNfEdcMQdAgJdRl6', '0902345678', 'Kho FCLO Tân Bình, TP.HCM', 'STAFF'),
(3, 'Nguyễn Văn Nam', 'khachhang@gmail.com', '$2a$10$PFi/IgWFSf7kTDrnqcaYcO.Wim6MK1YKQSYlXCNfEdcMQdAgJdRl6', '0987654321', 'Số 123 Đường Cầu Giấy, Hà Nội', 'CUSTOMER');

-- Tạo giỏ hàng khởi tạo cho khách hàng
INSERT INTO `GioHang` (`maGioHang`, `maNguoiDung`) VALUES (1, 3);

-- Danh mục thời trang nam
INSERT INTO `DanhMuc` (`maDanhMuc`, `tenDanhMuc`, `moTa`) VALUES
(1, 'Áo Polo Nam', 'Áo polo phom dáng chuẩn, vải dệt cá sấu cao cấp, thoáng mát, lịch lãm'),
(2, 'Áo Sơ Mi Nam', 'Sơ mi công sở và dạo phố, chất liệu Oxford & Cotton chống nhăn'),
(3, 'Áo Thun T-Shirt', 'Áo thun trơn năng động, chất liệu 100% Cotton Compact 2 chiều mát lạnh'),
(4, 'Quần Tây & Kaki', 'Quần âu Slimfit phối đồ công sở sang trọng, quần kaki co giãn nhẹ'),
(5, 'Áo Khoác Nam', 'Áo khoác bomber, áo gió kháng nước thể thao');

-- Sản phẩm
INSERT INTO `SanPham` (`maSanPham`, `maDanhMuc`, `tenSanPham`, `thuongHieu`, `chatLieu`, `kieuDang`, `moTaChiTiet`, `hinhAnhChinh`) VALUES
(1, 1, 'Áo Polo Nam FCLO Pique Cotton Thoáng Khí', 'FCLO Menswear', 'Cotton Cá Sấu 95% + Spandex 5%', 'Slimfit', 'Áo Polo thiết kế cổ dệt bo viền tinh tế, vải cá sấu co giãn 4 chiều thấm hút mồ hôi tối đa, tôn vóc dáng nam tính.', 'polo_den.png'),
(2, 1, 'Áo Polo Phối Bo Cổ Cổ Điển FCLO Classic', 'FCLO Menswear', 'Cotton CVC Cao Cấp', 'Regular', 'Phom dáng Regular thoải mái, che khuyết điểm cơ thể, bền màu sau nhiều lần giặt.', 'polo_trang.png'),
(3, 2, 'Áo Sơ Mi Dài Tay FCLO Oxford Chống Nhăn', 'FCLO Menswear', 'Cotton Oxford 100%', 'Slimfit', 'Chất vải dệt dày dặn, đứng phom, khả năng chống nhăn ưu việt, phù hợp môi trường văn phòng và sự kiện.', 'somi_xanh.png'),
(4, 2, 'Áo Sơ Mi Cộc Tay Cuba Shirt Đi Biển / Dạo Phố', 'FCLO Menswear', 'Linen Lụa Tự Nhiên', 'Oversize', 'Thiết kế cổ áo mở Cuba hiện đại, chất vải lanh mát lạnh thấm hút cực nhanh cho mùa hè.', 'somi_be.png'),
(5, 3, 'Áo Thun Nam FCLO Basic Cotton 250GSM', 'FCLO Menswear', '100% Cotton Compact', 'Regular', 'Áo phông trơn quốc dân định lượng 250GSM không bai dão, cổ áo bo rib dày dặn giặt máy thoải mái.', 'tshirt_xam.png'),
(6, 4, 'Quần Tây Nam FCLO Smart Pants Co Giãn', 'FCLO Menswear', 'Vải Tuýt-si Hàn Quốc', 'Slimfit', 'Quần tây cạp chun thông minh bên sườn tạo sự thoải mái tuyệt đối khi ngồi làm việc hay di chuyển.', 'quantay_den.png'),
(7, 4, 'Quần Short Kaki FCLO Dạo Phố Co Giãn', 'FCLO Menswear', 'Kaki Cotton Chống Xước', 'Regular', 'Quần short ngang gối phong cách trẻ trung, khóa kéo YKK bền bỉ, 4 túi tiện dụng.', 'short_be.png'),
(8, 5, 'Áo Khoác Gió FCLO Windbreaker Kháng Nước', 'FCLO Menswear', 'Polyester Chống Thấm', 'Regular', 'Áo khoác 2 lớp cản gió chống mưa phùn nhẹ, lót lưới thông thoáng không bí rít.', 'jacket_navy.png');

-- Ma trận biến thể SKU (Màu sắc x Size: S, M, L, XL)
INSERT INTO `BienTheSanPham_SKU` (`maSKU`, `maSanPham`, `maVachSKU`, `mauSac`, `kichCo`, `giaBan`, `soLuongTon`, `hinhAnhMau`) VALUES
-- SP 1: Polo FCLO Pique Cotton (Màu Đen & Xanh Navy)
(1, 1, 'FCLO-POLO-DEN-S', 'Đen', 'S', 289000, 25, 'polo_den.png'),
(2, 1, 'FCLO-POLO-DEN-M', 'Đen', 'M', 289000, 40, 'polo_den.png'),
(3, 1, 'FCLO-POLO-DEN-L', 'Đen', 'L', 289000, 35, 'polo_den.png'),
(4, 1, 'FCLO-POLO-DEN-XL', 'Đen', 'XL', 289000, 20, 'polo_den.png'),
(5, 1, 'FCLO-POLO-NAVY-M', 'Xanh Navy', 'M', 289000, 30, 'polo_navy.png'),
(6, 1, 'FCLO-POLO-NAVY-L', 'Xanh Navy', 'L', 289000, 28, 'polo_navy.png'),
(7, 1, 'FCLO-POLO-NAVY-XL', 'Xanh Navy', 'XL', 289000, 15, 'polo_navy.png'),

-- SP 2: Polo Cổ Điển (Màu Trắng & Be)
(8, 2, 'FCLO-POLO2-TRANG-M', 'Trắng', 'M', 259000, 30, 'polo_trang.png'),
(9, 2, 'FCLO-POLO2-TRANG-L', 'Trắng', 'L', 259000, 30, 'polo_trang.png'),
(10, 2, 'FCLO-POLO2-BE-L', 'Be', 'L', 259000, 20, 'polo_be.png'),

-- SP 3: Sơ mi Oxford (Xanh Da Trời & Trắng)
(11, 3, 'FCLO-SOMI-XANH-S', 'Xanh Nhạt', 'S', 349000, 20, 'somi_xanh.png'),
(12, 3, 'FCLO-SOMI-XANH-M', 'Xanh Nhạt', 'M', 349000, 35, 'somi_xanh.png'),
(13, 3, 'FCLO-SOMI-XANH-L', 'Xanh Nhạt', 'L', 349000, 30, 'somi_xanh.png'),
(14, 3, 'FCLO-SOMI-XANH-XL', 'Xanh Nhạt', 'XL', 349000, 18, 'somi_xanh.png'),

-- SP 4: Sơ mi Cuba Shirt
(15, 4, 'FCLO-CUBA-BE-M', 'Màu Be', 'M', 299000, 25, 'somi_be.png'),
(16, 4, 'FCLO-CUBA-BE-L', 'Màu Be', 'L', 299000, 22, 'somi_be.png'),

-- SP 5: Áo Thun Basic 250GSM (Xám & Đen)
(17, 5, 'FCLO-TSHIRT-XAM-M', 'Xám Tiêu', 'M', 189000, 50, 'tshirt_xam.png'),
(18, 5, 'FCLO-TSHIRT-XAM-L', 'Xám Tiêu', 'L', 189000, 45, 'tshirt_xam.png'),
(19, 5, 'FCLO-TSHIRT-DEN-L', 'Đen', 'L', 189000, 60, 'tshirt_den.png'),

-- SP 6: Quần Tây Nam Smart Pants (Đen & Ghi Xám)
(20, 6, 'FCLO-PANTS-DEN-29', 'Đen', 'S', 399000, 20, 'quantay_den.png'),
(21, 6, 'FCLO-PANTS-DEN-30', 'Đen', 'M', 399000, 30, 'quantay_den.png'),
(22, 6, 'FCLO-PANTS-DEN-31', 'Đen', 'L', 399000, 25, 'quantay_den.png'),
(23, 6, 'FCLO-PANTS-DEN-32', 'Đen', 'XL', 399000, 15, 'quantay_den.png'),

-- SP 7: Quần Short Kaki
(24, 7, 'FCLO-SHORT-BE-M', 'Be Sữa', 'M', 249000, 25, 'short_be.png'),
(25, 7, 'FCLO-SHORT-BE-L', 'Be Sữa', 'L', 249000, 20, 'short_be.png'),

-- SP 8: Áo khoác Windbreaker
(26, 8, 'FCLO-JACKET-NAVY-L', 'Xanh Navy', 'L', 450000, 15, 'jacket_navy.png'),
(27, 8, 'FCLO-JACKET-NAVY-XL', 'Xanh Navy', 'XL', 450000, 12, 'jacket_navy.png');

-- Mã giảm giá
INSERT INTO `MaGiamGia` (`maCoupon`, `code`, `phanTramGiam`, `donToiThieu`, `hanSuDung`, `soLuotConLai`) VALUES
(1, 'FCLO10', 10.00, 300000.00, '2027-12-31', 95),
(2, 'VIP20', 20.00, 500000.00, '2027-12-31', 50),
(3, 'FREESHIP', 5.00, 200000.00, '2027-12-31', 200);

-- Đơn hàng mẫu để kiểm thử phân hệ nhân viên và đổi size
INSERT INTO `DonHang` (`maDonHang`, `maNguoiDung`, `maCoupon`, `ngayDat`, `tongTienHang`, `tienGiamGia`, `thanhToanCuoi`, `hoTenNhan`, `soDienThoaiNhan`, `diaChiGiao`, `phuongThucTT`, `trangThaiDon`, `trangThaiTT`) VALUES
(1001, 3, 1, DATE_SUB(NOW(), INTERVAL 3 DAY), 578000.00, 57800.00, 520200.00, 'Nguyễn Văn Nam', '0987654321', 'Số 123 Đường Cầu Giấy, Hà Nội', 'VIETQR', 'HOAN_THANH', 'DA_THANH_TOAN'),
(1002, 3, NULL, NOW(), 349000.00, 0.00, 349000.00, 'Nguyễn Văn Nam', '0987654321', 'Số 123 Đường Cầu Giấy, Hà Nội', 'COD', 'CHO_XAC_NHAN', 'CHUA_THANH_TOAN');

-- Chi tiết đơn hàng mẫu
INSERT INTO `ChiTietDonHang` (`maChiTietDH`, `maDonHang`, `maSKU`, `soLuong`, `donGiaLucMua`) VALUES
(1, 1001, 2, 2, 289000.00), -- Khách mua 2 áo Polo đen size M
(2, 1002, 12, 1, 349000.00); -- Khách mua 1 sơ mi xanh size M

-- Yêu cầu đổi size mẫu phát sinh từ đơn 1001 (Đổi từ Size M sang Size L)
INSERT INTO `YeuCauDoiSize` (`maYeuCau`, `maDonHang`, `maSKUCu`, `maSKUMoi`, `lyDoDoi`, `anhTemMac`, `trangThai`) VALUES
(1, 1001, 2, 3, 'Áo mặc hơi kích vai, muốn đổi lên Size L cho thoải mái', 'tem_mac_sample.jpg', 'CHO_DUYET');

-- ====================================================================
-- 12. BẢNG ĐÁNH GIÁ SẢN PHẨM & ĐỘ VỪA VẶN SIZE (PROMPT 2)
-- ====================================================================
CREATE TABLE IF NOT EXISTS `DanhGia` (
    `maDanhGia` INT AUTO_INCREMENT PRIMARY KEY,
    `maSanPham` INT NOT NULL,
    `maNguoiDung` INT NOT NULL,
    `maDonHang` INT NOT NULL,
    `soSao` INT NOT NULL CHECK (`soSao` BETWEEN 1 AND 5),
    `noiDung` TEXT,
    `danhGiaSize` ENUM('VUA_VAN', 'HOI_CHAT', 'HOI_RONG') DEFAULT 'VUA_VAN',
    `ngayTao` DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (`maSanPham`) REFERENCES `SanPham`(`maSanPham`) ON DELETE CASCADE,
    FOREIGN KEY (`maNguoiDung`) REFERENCES `NguoiDung`(`maNguoiDung`) ON DELETE CASCADE,
    FOREIGN KEY (`maDonHang`) REFERENCES `DonHang`(`maDonHang`) ON DELETE CASCADE,
    UNIQUE KEY `uq_donhang_sanpham` (`maDonHang`, `maSanPham`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Đánh giá mẫu
INSERT INTO `DanhGia` (`maSanPham`, `maNguoiDung`, `maDonHang`, `soSao`, `noiDung`, `danhGiaSize`, `ngayTao`) VALUES
(1, 3, 1001, 5, 'Chất vải thun cotton compact rất mịn mát, co giãn nhẹ và thấm hút mồ hôi tốt. Form áo chuẩn đẹp!', 'VUA_VAN', DATE_SUB(NOW(), INTERVAL 2 DAY));
