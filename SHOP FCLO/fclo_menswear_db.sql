-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Máy chủ: 127.0.0.1
-- Thời gian đã tạo: Th12 23, 2026 lúc 04:52 AM
-- Phiên bản máy phục vụ: 10.4.32-MariaDB
-- Phiên bản PHP: 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Cơ sở dữ liệu: `fclo_menswear_db`
--

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `bienthesanpham_sku`
--

CREATE TABLE `bienthesanpham_sku` (
  `maSKU` int(11) NOT NULL,
  `maSanPham` int(11) NOT NULL,
  `maVachSKU` varchar(50) NOT NULL,
  `mauSac` varchar(50) NOT NULL,
  `kichCo` varchar(10) NOT NULL,
  `giaBan` decimal(12,2) NOT NULL,
  `soLuongTon` int(11) NOT NULL DEFAULT 0,
  `hinhAnhMau` varchar(255) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Đang đổ dữ liệu cho bảng `bienthesanpham_sku`
--

INSERT INTO `bienthesanpham_sku` (`maSKU`, `maSanPham`, `maVachSKU`, `mauSac`, `kichCo`, `giaBan`, `soLuongTon`, `hinhAnhMau`) VALUES
(1, 1, 'FCLO-POLO-DEN-S', 'Đen', 'S', 289000.00, 25, '/uploads/product-1795923321310-798665713.webp'),
(2, 1, 'FCLO-POLO-DEN-M', 'Đen', 'M', 289000.00, 39, '/uploads/product-1795923321310-798665713.webp'),
(3, 1, 'FCLO-POLO-DEN-L', 'Đen', 'L', 289000.00, 35, '/uploads/product-1795923321310-798665713.webp'),
(4, 1, 'FCLO-POLO-DEN-XL', 'Đen', 'XL', 289000.00, 20, '/uploads/product-1795923321310-798665713.webp'),
(5, 1, 'FCLO-POLO-NAVY-M', 'Xanh Navy', 'M', 289000.00, 30, 'https://images.unsplash.com/photo-1626497764746-6dc36546b388?auto=format&fit=crop&w=800&q=80'),
(6, 1, 'FCLO-POLO-NAVY-L', 'Xanh Navy', 'L', 289000.00, 28, 'https://images.unsplash.com/photo-1626497764746-6dc36546b388?auto=format&fit=crop&w=800&q=80'),
(7, 1, 'FCLO-POLO-NAVY-XL', 'Xanh Navy', 'XL', 289000.00, 15, 'https://images.unsplash.com/photo-1626497764746-6dc36546b388?auto=format&fit=crop&w=800&q=80'),
(8, 2, 'FCLO-POLO2-TRANG-M', 'Tím', 'M', 259000.00, 30, '/uploads/product-1795992622581-866600971.png'),
(9, 2, 'FCLO-POLO2-TRANG-L', 'Tím', 'L', 259000.00, 30, '/uploads/product-1795992622581-866600971.png'),
(10, 2, 'FCLO-POLO2-BE-L', 'Be', 'L', 259000.00, 19, 'https://images.unsplash.com/photo-1586363104862-3a5e2ab60d99?auto=format&fit=crop&w=800&q=80'),
(11, 3, 'FCLO-SOMI-XANH-S', 'Đen', 'S', 349000.00, 20, '/uploads/product-1796077566820-548149960.png'),
(12, 3, 'FCLO-SOMI-XANH-M', 'Đen', 'M', 349000.00, 35, '/uploads/product-1796077566820-548149960.png'),
(13, 3, 'FCLO-SOMI-XANH-L', 'Đen', 'L', 349000.00, 30, '/uploads/product-1796077566820-548149960.png'),
(14, 3, 'FCLO-SOMI-XANH-XL', 'Đen', 'XL', 349000.00, 18, '/uploads/product-1796077566820-548149960.png'),
(15, 4, 'FCLO-CUBA-BE-M', 'Vàng Sáng', 'M', 299000.00, 25, '/uploads/product-1796077506232-567981642.png'),
(16, 4, 'FCLO-CUBA-BE-L', 'Vàng Sáng', 'L', 299000.00, 22, '/uploads/product-1796077506232-567981642.png'),
(17, 5, 'FCLO-TSHIRT-XAM-M', 'Xám Đen', 'M', 189000.00, 50, '/uploads/product-1796077276009-697909193.png'),
(18, 5, 'FCLO-TSHIRT-XAM-L', 'Xám Đen', 'L', 189000.00, 45, '/uploads/product-1796077276009-697909193.png'),
(19, 5, 'FCLO-TSHIRT-DEN-L', 'Be Kaki', 'L', 189000.00, 60, '/uploads/product-1796077276011-652796988.png'),
(20, 6, 'FCLO-PANTS-DEN-29', 'Trắng', 'S', 399000.00, 20, '/uploads/product-1796077132334-41137680.png'),
(21, 6, 'FCLO-PANTS-DEN-30', 'Trắng', 'M', 399000.00, 30, '/uploads/product-1796077132334-41137680.png'),
(22, 6, 'FCLO-PANTS-DEN-31', 'Trắng', 'L', 399000.00, 25, '/uploads/product-1796077132334-41137680.png'),
(23, 6, 'FCLO-PANTS-DEN-32', 'Trắng', 'XL', 399000.00, 15, '/uploads/product-1796077132334-41137680.png'),
(24, 7, 'FCLO-SHORT-BE-M', 'Đen', 'M', 249000.00, 25, '/uploads/product-1796077056697-716112295.png'),
(25, 7, 'FCLO-SHORT-BE-L', 'Đen', 'L', 249000.00, 20, '/uploads/product-1796077056697-716112295.png'),
(26, 8, 'FCLO-JACKET-NAVY-L', 'Xanh Navy', 'L', 450000.00, 13, '/uploads/product-1796076936349-795939422.png'),
(27, 8, 'FCLO-JACKET-NAVY-XL', 'Xanh Navy', 'XL', 450000.00, 12, '/uploads/product-1796076936349-795939422.png'),
(28, 9, 'CM-1-XÁMT-M-75', 'Be', 'M', 299000.00, 30, '/uploads/product-1796076824212-666701435.png'),
(29, 9, 'CM-1-XÁMT-L-65', 'Be', 'L', 299000.00, 30, '/uploads/product-1796076824212-666701435.png'),
(30, 9, 'CM-1-XÁMT-XL-59', 'Be', 'XL', 299000.00, 30, '/uploads/product-1796076824212-666701435.png'),
(31, 9, 'CM-1-ĐEN-M-81', 'Be', 'M', 299000.00, 30, '/uploads/product-1796076824212-666701435.png'),
(32, 9, 'CM-1-ĐEN-L-18', 'Be', 'L', 299000.00, 30, '/uploads/product-1796076824212-666701435.png'),
(33, 9, 'CM-1-ĐEN-XL-75', 'Be', 'XL', 299000.00, 30, '/uploads/product-1796076824212-666701435.png'),
(34, 10, 'CM-2-TRẮN-M-93', 'Trắng', 'M', 199000.00, 30, '/uploads/product-1796076660131-168855229.png'),
(35, 10, 'CM-2-TRẮN-L-53', 'Trắng', 'L', 199000.00, 30, '/uploads/product-1796076660131-168855229.png'),
(36, 10, 'CM-2-TRẮN-XL-42', 'Trắng', 'XL', 199000.00, 30, '/uploads/product-1796076660131-168855229.png'),
(37, 10, 'CM-2-ĐEN-M-64', 'Đen', 'M', 199000.00, 30, '/uploads/product-1796076660132-515231420.png'),
(38, 10, 'CM-2-ĐEN-L-35', 'Đen', 'L', 199000.00, 30, '/uploads/product-1796076660132-515231420.png'),
(39, 10, 'CM-2-ĐEN-XL-58', 'Đen', 'XL', 199000.00, 30, '/uploads/product-1796076660132-515231420.png'),
(40, 11, 'CM-3-XANH-M-64', 'Đen', 'M', 389000.00, 30, '/uploads/product-1796076572116-914218888.png'),
(41, 11, 'CM-3-XANH-L-66', 'Đen', 'L', 389000.00, 29, '/uploads/product-1796076572116-914218888.png'),
(42, 11, 'CM-3-XANH-XL-34', 'Đen', 'XL', 389000.00, 30, '/uploads/product-1796076572116-914218888.png'),
(43, 11, 'CM-3-TRẮN-M-17', 'Xám Nhạt', 'M', 389000.00, 30, '/uploads/product-1796076572118-719545587.png'),
(44, 11, 'CM-3-TRẮN-L-75', 'Xám Nhạt', 'L', 389000.00, 30, '/uploads/product-1796076572118-719545587.png'),
(45, 11, 'CM-3-TRẮN-XL-92', 'Xám Nhạt', 'XL', 389000.00, 30, '/uploads/product-1796076572118-719545587.png'),
(46, 12, 'CM-4-ĐEN-M-61', 'Đen', 'M', 449000.00, 30, 'https://mcdn.coolmate.me/uploads/2026/11/06/quan-dai-the-thao-nam-tracksuit-knit-den_3.jpg'),
(47, 12, 'CM-4-ĐEN-L-98', 'Đen', 'L', 449000.00, 30, 'https://mcdn.coolmate.me/uploads/2026/11/06/quan-dai-the-thao-nam-tracksuit-knit-den_3.jpg'),
(48, 12, 'CM-4-ĐEN-XL-43', 'Đen', 'XL', 449000.00, 30, 'https://mcdn.coolmate.me/uploads/2026/11/06/quan-dai-the-thao-nam-tracksuit-knit-den_3.jpg'),
(49, 12, 'CM-4-BE-M-93', 'Xanh Navy', 'M', 449000.00, 30, '/uploads/product-1796076011752-82385509.png'),
(50, 12, 'CM-4-BE-L-59', 'Xanh Navy', 'L', 449000.00, 30, '/uploads/product-1796076011752-82385509.png'),
(51, 12, 'CM-4-BE-XL-79', 'Xanh Navy', 'XL', 449000.00, 30, '/uploads/product-1796076011752-82385509.png'),
(52, 13, 'CM-5-XANH-M-65', 'Xanh Navy', 'M', 499000.00, 29, '/uploads/product-1796073586313-330646900.png'),
(53, 13, 'CM-5-XANH-L-42', 'Xanh Navy', 'L', 499000.00, 30, '/uploads/product-1796073586313-330646900.png'),
(54, 13, 'CM-5-XANH-XL-53', 'Xanh Navy', 'XL', 499000.00, 30, '/uploads/product-1796073586313-330646900.png'),
(55, 13, 'FCLO-OKHOCT-XAMAM-M-26', 'Xám đậm', 'M', 499000.00, 20, '/uploads/product-1796073539733-162886667.png'),
(56, 13, 'FCLO-OKHOCT-XAMAM-L-17', 'Xám đậm', 'L', 499000.00, 20, '/uploads/product-1796073539733-162886667.png'),
(57, 13, 'FCLO-OKHOCT-XAMAM-XL-52', 'Xám đậm', 'XL', 499000.00, 20, '/uploads/product-1796073539733-162886667.png'),
(58, 9, 'FCLO-OPHAON-EN-M-38', 'Đen', 'M', 299000.00, 20, '/uploads/product-1796076837740-108245647.png'),
(59, 9, 'FCLO-OPHAON-EN-L-38', 'Đen', 'L', 299000.00, 20, '/uploads/product-1796076837740-108245647.png'),
(60, 9, 'FCLO-OPHAON-EN-XL-46', 'Đen', 'XL', 299000.00, 20, '/uploads/product-1796076837740-108245647.png');

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `chitietdonhang`
--

CREATE TABLE `chitietdonhang` (
  `maChiTietDH` int(11) NOT NULL,
  `maDonHang` int(11) NOT NULL,
  `maSKU` int(11) NOT NULL,
  `soLuong` int(11) NOT NULL,
  `donGiaLucMua` decimal(12,2) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Đang đổ dữ liệu cho bảng `chitietdonhang`
--

INSERT INTO `chitietdonhang` (`maChiTietDH`, `maDonHang`, `maSKU`, `soLuong`, `donGiaLucMua`) VALUES
(1, 1001, 2, 2, 289000.00),
(2, 1002, 12, 1, 349000.00),
(3, 1003, 26, 1, 450000.00),
(4, 1004, 10, 1, 259000.00),
(5, 1004, 26, 1, 450000.00),
(6, 1005, 2, 1, 245650.00),
(7, 1005, 41, 1, 389000.00),
(8, 1005, 52, 1, 424150.00),
(9, 1006, 17, 2, 189000.00),
(10, 1006, 39, 1, 199000.00),
(11, 1007, 39, 1, 199000.00),
(12, 1007, 9, 2, 259000.00),
(13, 1007, 50, 2, 449000.00),
(14, 1008, 39, 2, 199000.00),
(15, 1008, 56, 2, 424150.00),
(16, 1008, 21, 2, 399000.00),
(17, 1009, 27, 2, 450000.00),
(18, 1010, 45, 1, 389000.00),
(19, 1010, 52, 1, 424150.00),
(20, 1011, 28, 2, 299000.00),
(21, 1012, 23, 2, 399000.00),
(22, 1012, 39, 1, 199000.00),
(23, 1013, 16, 1, 299000.00),
(24, 1014, 44, 2, 389000.00),
(25, 1014, 34, 1, 199000.00),
(26, 1014, 48, 1, 449000.00),
(27, 1015, 19, 1, 189000.00),
(28, 1015, 12, 1, 349000.00),
(29, 1016, 35, 1, 199000.00),
(30, 1017, 17, 2, 189000.00),
(31, 1017, 22, 2, 399000.00),
(32, 1017, 26, 2, 450000.00),
(33, 1018, 4, 2, 245650.00),
(34, 1018, 22, 1, 399000.00),
(35, 1018, 29, 1, 299000.00),
(36, 1019, 46, 1, 449000.00),
(37, 1020, 46, 2, 449000.00),
(38, 1020, 1, 1, 245650.00),
(39, 1020, 26, 1, 450000.00),
(40, 1021, 7, 1, 245650.00),
(41, 1022, 19, 2, 189000.00),
(42, 1023, 44, 1, 389000.00),
(43, 1024, 35, 2, 199000.00),
(44, 1024, 9, 1, 259000.00),
(45, 1024, 1, 1, 245650.00),
(46, 1025, 8, 2, 259000.00),
(47, 1025, 34, 2, 199000.00),
(48, 1026, 11, 1, 349000.00),
(49, 1026, 29, 2, 299000.00),
(50, 1027, 44, 1, 389000.00),
(51, 1028, 1, 1, 245650.00),
(52, 1028, 3, 1, 245650.00),
(53, 1029, 51, 1, 449000.00),
(54, 1029, 21, 1, 399000.00),
(55, 1030, 50, 2, 449000.00),
(56, 1030, 29, 1, 299000.00),
(57, 1031, 6, 2, 245650.00),
(58, 1031, 57, 1, 424150.00),
(59, 1031, 30, 2, 299000.00),
(60, 1032, 29, 1, 299000.00),
(61, 1033, 35, 2, 199000.00),
(62, 1033, 49, 1, 449000.00),
(63, 1033, 44, 2, 389000.00),
(64, 1034, 1, 2, 245650.00),
(65, 1034, 47, 1, 449000.00),
(66, 1034, 27, 2, 450000.00),
(67, 1035, 50, 1, 449000.00),
(68, 1035, 28, 2, 299000.00),
(69, 1036, 23, 2, 399000.00),
(70, 1037, 35, 2, 199000.00),
(71, 1038, 35, 1, 199000.00),
(72, 1039, 32, 1, 299000.00),
(73, 1039, 28, 2, 299000.00),
(74, 1040, 40, 2, 389000.00),
(75, 1040, 6, 2, 245650.00),
(76, 1041, 44, 1, 389000.00),
(77, 1042, 46, 1, 449000.00),
(78, 1042, 33, 2, 299000.00),
(79, 1043, 57, 1, 424150.00),
(80, 1043, 39, 2, 199000.00),
(81, 1044, 56, 1, 424150.00),
(82, 1045, 41, 1, 389000.00),
(83, 1045, 20, 1, 399000.00),
(84, 1045, 30, 1, 299000.00),
(85, 1046, 21, 2, 399000.00),
(86, 1047, 5, 1, 245650.00),
(87, 1047, 11, 1, 349000.00),
(88, 1047, 3, 2, 245650.00),
(89, 1048, 21, 1, 399000.00),
(90, 1049, 37, 1, 199000.00),
(91, 1049, 54, 1, 424150.00),
(92, 1049, 18, 1, 189000.00),
(93, 1050, 23, 1, 399000.00),
(94, 1050, 13, 1, 349000.00),
(95, 1050, 23, 1, 399000.00),
(96, 1051, 1, 1, 245650.00),
(97, 1051, 6, 2, 245650.00),
(98, 1052, 22, 2, 399000.00),
(99, 1053, 41, 2, 389000.00),
(100, 1053, 50, 2, 449000.00),
(101, 1054, 6, 2, 245650.00),
(102, 1054, 34, 2, 199000.00),
(103, 1054, 42, 1, 389000.00),
(104, 1055, 45, 1, 389000.00),
(105, 1055, 20, 2, 399000.00),
(106, 1055, 54, 2, 424150.00),
(107, 1056, 44, 2, 389000.00),
(108, 1057, 33, 1, 299000.00),
(109, 1057, 15, 1, 299000.00),
(110, 1058, 27, 2, 450000.00),
(111, 1059, 57, 1, 424150.00),
(112, 1059, 44, 1, 389000.00),
(113, 1060, 32, 1, 299000.00),
(114, 1060, 12, 2, 349000.00),
(115, 1061, 16, 1, 299000.00),
(116, 1061, 46, 2, 449000.00),
(117, 1062, 44, 2, 389000.00),
(118, 1063, 23, 2, 399000.00),
(119, 1063, 29, 2, 299000.00),
(120, 1063, 37, 2, 199000.00),
(121, 1064, 33, 1, 299000.00),
(122, 1064, 33, 1, 299000.00),
(123, 1064, 8, 2, 259000.00),
(124, 1065, 9, 2, 259000.00),
(125, 1065, 45, 2, 389000.00),
(126, 1065, 38, 2, 199000.00),
(127, 1066, 53, 2, 424150.00),
(128, 1067, 11, 2, 349000.00),
(129, 1068, 11, 1, 349000.00),
(130, 1068, 52, 2, 424150.00),
(131, 1069, 51, 1, 449000.00),
(132, 1069, 17, 2, 189000.00),
(133, 1070, 53, 1, 424150.00),
(134, 1070, 8, 2, 259000.00),
(135, 1070, 13, 2, 349000.00),
(136, 1071, 43, 2, 389000.00),
(137, 1072, 56, 1, 424150.00),
(138, 1073, 43, 2, 389000.00),
(139, 1073, 15, 1, 299000.00),
(140, 1073, 18, 2, 189000.00),
(141, 1074, 18, 1, 189000.00),
(142, 1075, 14, 2, 349000.00),
(143, 1075, 24, 2, 249000.00),
(144, 1076, 56, 2, 424150.00),
(145, 1077, 37, 1, 199000.00),
(146, 1077, 12, 1, 349000.00),
(147, 1077, 15, 2, 299000.00),
(148, 1078, 8, 1, 259000.00),
(149, 1079, 51, 2, 449000.00),
(150, 1080, 1, 1, 245650.00),
(151, 1080, 49, 2, 449000.00),
(152, 1080, 40, 1, 389000.00),
(153, 1081, 52, 1, 424150.00),
(154, 1081, 5, 1, 245650.00),
(155, 1081, 22, 2, 399000.00),
(156, 1082, 27, 2, 450000.00),
(157, 1083, 26, 2, 450000.00),
(158, 1083, 36, 2, 199000.00),
(159, 1083, 22, 2, 399000.00),
(160, 1084, 24, 1, 249000.00),
(161, 1084, 53, 2, 424150.00),
(162, 1085, 45, 1, 389000.00),
(163, 1085, 25, 2, 249000.00),
(164, 1086, 21, 2, 399000.00),
(165, 1086, 54, 1, 424150.00),
(166, 1086, 55, 2, 424150.00),
(167, 1087, 35, 2, 199000.00),
(168, 1087, 19, 1, 189000.00),
(169, 1087, 41, 1, 389000.00),
(170, 1088, 41, 1, 389000.00),
(171, 1088, 54, 2, 424150.00),
(172, 1089, 2, 1, 245650.00),
(173, 1089, 22, 1, 399000.00),
(174, 1089, 55, 1, 424150.00),
(175, 1090, 54, 2, 424150.00),
(176, 1090, 5, 1, 245650.00),
(177, 1090, 33, 2, 299000.00),
(178, 1091, 36, 1, 199000.00),
(179, 1092, 36, 1, 199000.00),
(180, 1092, 36, 2, 199000.00),
(181, 1092, 16, 2, 299000.00),
(182, 1093, 44, 2, 389000.00),
(183, 1094, 8, 1, 259000.00),
(184, 1094, 14, 1, 349000.00),
(185, 1095, 11, 1, 349000.00),
(186, 1095, 38, 2, 199000.00),
(187, 1096, 32, 1, 299000.00),
(188, 1097, 27, 2, 450000.00),
(189, 1098, 51, 2, 449000.00),
(190, 1098, 10, 2, 259000.00),
(191, 1099, 7, 2, 245650.00),
(192, 1099, 1, 1, 245650.00),
(193, 1099, 16, 1, 299000.00),
(194, 1100, 35, 1, 199000.00),
(195, 1101, 42, 1, 389000.00),
(196, 1101, 27, 1, 450000.00),
(197, 1102, 22, 1, 399000.00),
(198, 1102, 46, 2, 449000.00),
(199, 1103, 15, 2, 299000.00),
(200, 1103, 32, 1, 299000.00),
(201, 1103, 31, 2, 299000.00),
(202, 1104, 36, 2, 199000.00),
(203, 1105, 24, 2, 249000.00),
(204, 1105, 17, 1, 189000.00);

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `chitietgiohang`
--

CREATE TABLE `chitietgiohang` (
  `id` int(11) NOT NULL,
  `maGioHang` int(11) NOT NULL,
  `maSKU` int(11) NOT NULL,
  `soLuong` int(11) NOT NULL DEFAULT 1
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Đang đổ dữ liệu cho bảng `chitietgiohang`
--

INSERT INTO `chitietgiohang` (`id`, `maGioHang`, `maSKU`, `soLuong`) VALUES
(4, 3, 52, 1),
(8, 1, 40, 1),
(9, 1, 17, 1),
(10, 1, 52, 1);

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `danhgia`
--

CREATE TABLE `danhgia` (
  `maDanhGia` int(11) NOT NULL,
  `maSanPham` int(11) NOT NULL,
  `maNguoiDung` int(11) NOT NULL,
  `maDonHang` int(11) NOT NULL,
  `soSao` int(11) NOT NULL CHECK (`soSao` between 1 and 5),
  `noiDung` text DEFAULT NULL,
  `danhGiaSize` enum('VUA_VAN','HOI_CHAT','HOI_RONG') DEFAULT 'VUA_VAN',
  `ngayTao` datetime DEFAULT current_timestamp(),
  `phanHoiCuaHang` text DEFAULT NULL,
  `ngayPhanHoi` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Đang đổ dữ liệu cho bảng `danhgia`
--

INSERT INTO `danhgia` (`maDanhGia`, `maSanPham`, `maNguoiDung`, `maDonHang`, `soSao`, `noiDung`, `danhGiaSize`, `ngayTao`, `phanHoiCuaHang`, `ngayPhanHoi`) VALUES
(1, 1, 3, 1001, 5, 'Chất vải thun cotton compact rất mịn mát, co giãn nhẹ và thấm hút mồ hôi tốt. Form áo chuẩn đẹp!', 'VUA_VAN', '2026-11-27 09:08:31', NULL, NULL),
(2, 2, 3, 1001, 5, 'Sơ mi Oxford đứng form, đường chỉ may kỹ càng, mặc đi làm rất sang trọng và lịch lãm.', 'VUA_VAN', '2026-11-28 09:08:31', NULL, NULL),
(3, 8, 3, 1003, 5, 'Tuyệt cú mèo mặc vào người yêu mê như điếu đổ', 'VUA_VAN', '2026-11-29 11:05:57', NULL, NULL),
(4, 7, 3, 1105, 5, '', 'VUA_VAN', '2026-12-21 15:03:49', NULL, NULL),
(5, 5, 3, 1105, 1, 'mặc không vừa tư vấn như cứt', 'HOI_CHAT', '2026-12-21 15:06:45', 'chật thì mang trả đây không cần thfi thôi', '2026-12-21 15:14:07');

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `danhmuc`
--

CREATE TABLE `danhmuc` (
  `maDanhMuc` int(11) NOT NULL,
  `tenDanhMuc` varchar(100) NOT NULL,
  `moTa` text DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Đang đổ dữ liệu cho bảng `danhmuc`
--

INSERT INTO `danhmuc` (`maDanhMuc`, `tenDanhMuc`, `moTa`) VALUES
(1, 'Áo Polo Nam', 'Áo polo phom dáng chuẩn, vải dệt cá sấu cao cấp, thoáng mát, lịch lãm'),
(2, 'Áo Sơ Mi Nam', 'Sơ mi công sở và dạo phố, chất liệu Oxford & Cotton chống nhăn'),
(3, 'Áo Thun T-Shirt', 'Áo thun trơn năng động, chất liệu 100% Cotton Compact 2 chiều mát lạnh'),
(4, 'Quần Tây & Kaki', 'Quần âu Slimfit phối đồ công sở sang trọng, quần kaki co giãn nhẹ'),
(5, 'Áo Khoác Nam', 'Áo khoác bomber, áo gió kháng nước thể thao'),
(6, 'Quần Dài Nam', ''),
(7, 'Áo Giữ Nhiệt', ''),
(8, 'Quần Short Nam', ''),
(9, 'Áo Thun', ''),
(10, 'Quần Jean', '');

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `donhang`
--

CREATE TABLE `donhang` (
  `maDonHang` int(11) NOT NULL,
  `maNguoiDung` int(11) NOT NULL,
  `maCoupon` int(11) DEFAULT NULL,
  `ngayDat` datetime DEFAULT current_timestamp(),
  `tongTienHang` decimal(12,2) NOT NULL,
  `tienGiamGia` decimal(12,2) DEFAULT 0.00,
  `thanhToanCuoi` decimal(12,2) NOT NULL,
  `hoTenNhan` varchar(100) NOT NULL,
  `soDienThoaiNhan` varchar(15) NOT NULL,
  `diaChiGiao` varchar(255) NOT NULL,
  `ghiChu` text DEFAULT NULL,
  `phuongThucTT` varchar(30) NOT NULL DEFAULT 'COD',
  `trangThaiDon` varchar(50) NOT NULL DEFAULT 'CHO_XAC_NHAN',
  `trangThaiTT` varchar(30) NOT NULL DEFAULT 'CHUA_THANH_TOAN'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Đang đổ dữ liệu cho bảng `donhang`
--

INSERT INTO `donhang` (`maDonHang`, `maNguoiDung`, `maCoupon`, `ngayDat`, `tongTienHang`, `tienGiamGia`, `thanhToanCuoi`, `hoTenNhan`, `soDienThoaiNhan`, `diaChiGiao`, `ghiChu`, `phuongThucTT`, `trangThaiDon`, `trangThaiTT`) VALUES
(1001, 3, 1, '2026-11-24 03:45:47', 578000.00, 57800.00, 520200.00, 'Nguyễn Văn Nam', '0987654321', 'Số 123 Đường Cầu Giấy, Hà Nội', NULL, 'VIETQR', 'HOAN_THANH', 'DA_THANH_TOAN'),
(1002, 3, NULL, '2026-11-27 03:45:47', 349000.00, 0.00, 349000.00, 'Nguyễn Văn Nam', '0987654321', 'Số 123 Đường Cầu Giấy, Hà Nội', NULL, 'COD', 'HOAN_THANH', 'DA_THANH_TOAN'),
(1003, 3, NULL, '2026-11-27 03:53:57', 450000.00, 0.00, 450000.00, 'Nguyễn Văn Nam', '0987654321', 'Số 123 Đường Cầu Giấy, Hà Nội', NULL, 'VIETQR', 'HOAN_THANH', 'DA_THANH_TOAN'),
(1004, 3, 2, '2026-11-27 04:10:41', 709000.00, 141800.00, 567200.00, 'Nguyễn Văn Nam', '0987654321', 'Số 123 Đường Cầu Giấy, Hà Nội', NULL, 'COD', 'HOAN_THANH', 'DA_THANH_TOAN'),
(1005, 3, 1, '2026-12-01 04:39:39', 1058800.00, 105880.00, 952920.00, 'Nguyễn Văn Nam', '0987654321', 'Số 123 Đường Cầu Giấy, Hà Nội', NULL, 'VIETQR', 'DANG_DONG_GOI', 'DA_THANH_TOAN'),
(1006, 4, NULL, '2026-11-17 06:44:07', 577000.00, 0.00, 577000.00, 'Vũ Thành Đạt', '0922891081', '210 Cách Mạng Tháng 8, Quận 3, TP.HCM', NULL, 'VIETQR', 'HOAN_THANH', 'DA_THANH_TOAN'),
(1007, 3, NULL, '2026-10-21 06:44:07', 1615000.00, 0.00, 1615000.00, 'Lê Văn Hùng', '0918706717', '45 Nguyễn Huệ, Quận 1, TP.HCM', NULL, 'VIETQR', 'HOAN_THANH', 'DA_THANH_TOAN'),
(1008, 3, NULL, '2026-10-21 02:44:07', 2044300.00, 0.00, 2044300.00, 'Bùi Tiến Dũng', '0985278591', '56 Lý Thường Kiệt, Hoàn Kiếm, Hà Nội', NULL, 'VIETQR', 'CHO_XAC_NHAN', 'DA_THANH_TOAN'),
(1009, 3, NULL, '2026-11-28 20:44:07', 900000.00, 0.00, 900000.00, 'Đỗ Gia Huy', '0983912521', '72 Nguyễn Văn Linh, Thanh Khê, Đà Nẵng', NULL, 'COD', 'DANG_GIAO', 'CHUA_THANH_TOAN'),
(1010, 3, NULL, '2026-11-28 06:44:07', 813150.00, 0.00, 813150.00, 'Lý Công Minh', '0990405136', 'Số 123 Cầu Giấy, Hà Nội', NULL, 'VIETQR', 'DANG_GIAO', 'DA_THANH_TOAN'),
(1011, 4, NULL, '2026-10-25 04:44:07', 598000.00, 0.00, 598000.00, 'Đỗ Gia Huy', '0942515124', '334 Hai Bà Trưng, Quận 1, TP.HCM', NULL, 'VIETQR', 'HOAN_THANH', 'DA_THANH_TOAN'),
(1012, 3, NULL, '2026-11-05 23:44:07', 997000.00, 0.00, 997000.00, 'Lý Công Minh', '0944672022', '45 Nguyễn Huệ, Quận 1, TP.HCM', NULL, 'COD', 'HOAN_THANH', 'DA_THANH_TOAN'),
(1013, 4, NULL, '2026-11-17 03:44:07', 299000.00, 0.00, 299000.00, 'Đặng Quang Huy', '0998927127', '56 Lý Thường Kiệt, Hoàn Kiếm, Hà Nội', NULL, 'COD', 'DA_HUY', 'CHUA_THANH_TOAN'),
(1014, 4, NULL, '2026-11-10 02:44:07', 1426000.00, 0.00, 1426000.00, 'Phạm Quốc Bảo', '0979281085', '88 Lê Duẩn, Hải Châu, Đà Nẵng', NULL, 'COD', 'HOAN_THANH', 'DA_THANH_TOAN'),
(1015, 4, NULL, '2026-11-22 11:44:07', 538000.00, 0.00, 538000.00, 'Nguyễn Văn An', '0986979487', '210 Cách Mạng Tháng 8, Quận 3, TP.HCM', NULL, 'VIETQR', 'HOAN_THANH', 'DA_THANH_TOAN'),
(1016, 3, NULL, '2026-11-15 08:44:07', 199000.00, 0.00, 199000.00, 'Lê Hoàng Nam', '0958021352', '88 Lê Duẩn, Hải Châu, Đà Nẵng', NULL, 'VIETQR', 'CHO_XAC_NHAN', 'DA_THANH_TOAN'),
(1017, 3, NULL, '2026-11-19 19:44:07', 2076000.00, 0.00, 2076000.00, 'Nguyễn Văn An', '0994858255', '72 Nguyễn Văn Linh, Thanh Khê, Đà Nẵng', NULL, 'COD', 'DANG_GIAO', 'CHUA_THANH_TOAN'),
(1018, 3, NULL, '2026-11-05 16:44:07', 1189300.00, 0.00, 1189300.00, 'Lê Hoàng Nam', '0956389681', '19 Trần Phú, Ba Đình, Hà Nội', NULL, 'COD', 'HOAN_THANH', 'DA_THANH_TOAN'),
(1019, 3, NULL, '2026-11-14 03:44:07', 449000.00, 0.00, 449000.00, 'Lê Hoàng Nam', '0916266179', '56 Lý Thường Kiệt, Hoàn Kiếm, Hà Nội', NULL, 'COD', 'DA_HUY', 'CHUA_THANH_TOAN'),
(1020, 4, NULL, '2026-11-13 13:44:07', 1593650.00, 0.00, 1593650.00, 'Nguyễn Văn An', '0970609225', '72 Nguyễn Văn Linh, Thanh Khê, Đà Nẵng', NULL, 'COD', 'CHO_XAC_NHAN', 'CHUA_THANH_TOAN'),
(1021, 4, NULL, '2026-11-09 17:44:07', 245650.00, 0.00, 245650.00, 'Bùi Tiến Dũng', '0949273599', 'Số 123 Cầu Giấy, Hà Nội', NULL, 'VIETQR', 'CHO_XAC_NHAN', 'DA_THANH_TOAN'),
(1022, 3, NULL, '2026-10-17 23:44:07', 378000.00, 0.00, 378000.00, 'Trần Minh Tuấn', '0930263694', '88 Lê Duẩn, Hải Châu, Đà Nẵng', NULL, 'VIETQR', 'DANG_DONG_GOI', 'DA_THANH_TOAN'),
(1023, 3, NULL, '2026-11-19 03:44:07', 389000.00, 0.00, 389000.00, 'Dương Trọng Nghĩa', '0982511764', '88 Lê Duẩn, Hải Châu, Đà Nẵng', NULL, 'COD', 'DANG_GIAO', 'CHUA_THANH_TOAN'),
(1024, 3, NULL, '2026-10-30 21:44:07', 902650.00, 0.00, 902650.00, 'Phạm Quốc Bảo', '0978701237', '45 Nguyễn Huệ, Quận 1, TP.HCM', NULL, 'COD', 'DA_HUY', 'CHUA_THANH_TOAN'),
(1025, 4, NULL, '2026-11-22 00:44:07', 916000.00, 0.00, 916000.00, 'Lê Văn Hùng', '0925856385', '45 Nguyễn Huệ, Quận 1, TP.HCM', NULL, 'COD', 'DA_HUY', 'CHUA_THANH_TOAN'),
(1026, 3, NULL, '2026-11-19 10:44:07', 947000.00, 0.00, 947000.00, 'Lý Công Minh', '0972195496', '72 Nguyễn Văn Linh, Thanh Khê, Đà Nẵng', NULL, 'VIETQR', 'CHO_XAC_NHAN', 'DA_THANH_TOAN'),
(1027, 3, NULL, '2026-10-29 07:44:07', 389000.00, 0.00, 389000.00, 'Đỗ Gia Huy', '0986955753', '88 Lê Duẩn, Hải Châu, Đà Nẵng', NULL, 'COD', 'DANG_GIAO', 'CHUA_THANH_TOAN'),
(1028, 3, NULL, '2026-10-29 00:44:07', 491300.00, 0.00, 491300.00, 'Nguyễn Thanh Tùng', '0934408721', '19 Trần Phú, Ba Đình, Hà Nội', NULL, 'COD', 'HOAN_THANH', 'DA_THANH_TOAN'),
(1029, 4, NULL, '2026-11-21 02:44:07', 848000.00, 0.00, 848000.00, 'Lê Văn Hùng', '0942371752', '72 Nguyễn Văn Linh, Thanh Khê, Đà Nẵng', NULL, 'VIETQR', 'DA_HUY', 'CHUA_THANH_TOAN'),
(1030, 3, NULL, '2026-11-10 21:44:07', 1197000.00, 0.00, 1197000.00, 'Trần Nhật Minh', '0940522150', '56 Lý Thường Kiệt, Hoàn Kiếm, Hà Nội', NULL, 'COD', 'CHO_XAC_NHAN', 'CHUA_THANH_TOAN'),
(1031, 3, NULL, '2026-11-01 10:44:07', 1513450.00, 0.00, 1513450.00, 'Nguyễn Văn An', '0919409451', '19 Trần Phú, Ba Đình, Hà Nội', NULL, 'VIETQR', 'HOAN_THANH', 'DA_THANH_TOAN'),
(1032, 3, NULL, '2026-11-17 01:44:07', 299000.00, 0.00, 299000.00, 'Trần Nhật Minh', '0911199707', '72 Nguyễn Văn Linh, Thanh Khê, Đà Nẵng', NULL, 'COD', 'HOAN_THANH', 'DA_THANH_TOAN'),
(1033, 3, NULL, '2026-10-29 04:44:07', 1625000.00, 0.00, 1625000.00, 'Bùi Tiến Dũng', '0946487972', '88 Lê Duẩn, Hải Châu, Đà Nẵng', NULL, 'COD', 'HOAN_THANH', 'DA_THANH_TOAN'),
(1034, 3, NULL, '2026-11-18 18:44:07', 1840300.00, 0.00, 1840300.00, 'Dương Trọng Nghĩa', '0923542373', 'Số 123 Cầu Giấy, Hà Nội', NULL, 'VIETQR', 'HOAN_THANH', 'DA_THANH_TOAN'),
(1035, 4, NULL, '2026-10-28 19:44:07', 1047000.00, 0.00, 1047000.00, 'Hoàng Đức Anh', '0925659718', '88 Lê Duẩn, Hải Châu, Đà Nẵng', NULL, 'VIETQR', 'HOAN_THANH', 'DA_THANH_TOAN'),
(1036, 4, NULL, '2026-11-23 17:44:07', 798000.00, 0.00, 798000.00, 'Vũ Thành Đạt', '0928491596', '72 Nguyễn Văn Linh, Thanh Khê, Đà Nẵng', NULL, 'COD', 'DANG_DONG_GOI', 'CHUA_THANH_TOAN'),
(1037, 3, NULL, '2026-10-31 00:44:07', 398000.00, 0.00, 398000.00, 'Nguyễn Văn An', '0974737044', '56 Lý Thường Kiệt, Hoàn Kiếm, Hà Nội', NULL, 'COD', 'CHO_XAC_NHAN', 'CHUA_THANH_TOAN'),
(1038, 4, NULL, '2026-10-19 22:44:07', 199000.00, 0.00, 199000.00, 'Trần Minh Tuấn', '0985507373', '210 Cách Mạng Tháng 8, Quận 3, TP.HCM', NULL, 'VIETQR', 'HOAN_THANH', 'DA_THANH_TOAN'),
(1039, 3, NULL, '2026-10-23 08:44:07', 897000.00, 0.00, 897000.00, 'Đỗ Gia Huy', '0929043981', '334 Hai Bà Trưng, Quận 1, TP.HCM', NULL, 'COD', 'DANG_GIAO', 'CHUA_THANH_TOAN'),
(1040, 4, NULL, '2026-10-24 17:44:07', 1269300.00, 0.00, 1269300.00, 'Dương Trọng Nghĩa', '0940101985', '56 Lý Thường Kiệt, Hoàn Kiếm, Hà Nội', NULL, 'VIETQR', 'HOAN_THANH', 'DA_THANH_TOAN'),
(1041, 3, NULL, '2026-11-01 11:44:07', 389000.00, 0.00, 389000.00, 'Ngô Hải Đăng', '0947337258', '56 Lý Thường Kiệt, Hoàn Kiếm, Hà Nội', NULL, 'VIETQR', 'HOAN_THANH', 'DA_THANH_TOAN'),
(1042, 4, NULL, '2026-11-24 16:44:07', 1047000.00, 0.00, 1047000.00, 'Lê Văn Hùng', '0910286160', 'Số 123 Cầu Giấy, Hà Nội', NULL, 'COD', 'CHO_XAC_NHAN', 'CHUA_THANH_TOAN'),
(1043, 4, NULL, '2026-11-28 08:44:07', 822150.00, 0.00, 822150.00, 'Nguyễn Văn An', '0922317739', '334 Hai Bà Trưng, Quận 1, TP.HCM', NULL, 'COD', 'DANG_DONG_GOI', 'CHUA_THANH_TOAN'),
(1044, 3, NULL, '2026-11-25 06:44:07', 424150.00, 0.00, 424150.00, 'Đỗ Gia Huy', '0986605894', '72 Nguyễn Văn Linh, Thanh Khê, Đà Nẵng', NULL, 'VIETQR', 'HOAN_THANH', 'DA_THANH_TOAN'),
(1045, 3, NULL, '2026-11-23 08:44:07', 1087000.00, 0.00, 1087000.00, 'Lê Văn Hùng', '0911550613', '210 Cách Mạng Tháng 8, Quận 3, TP.HCM', NULL, 'COD', 'DANG_DONG_GOI', 'CHUA_THANH_TOAN'),
(1046, 3, NULL, '2026-11-20 02:44:07', 798000.00, 0.00, 798000.00, 'Hoàng Đức Anh', '0981035693', '88 Lê Duẩn, Hải Châu, Đà Nẵng', NULL, 'VIETQR', 'HOAN_THANH', 'DA_THANH_TOAN'),
(1047, 4, NULL, '2026-10-28 18:44:07', 1085950.00, 0.00, 1085950.00, 'Đỗ Gia Huy', '0964461511', '210 Cách Mạng Tháng 8, Quận 3, TP.HCM', NULL, 'VIETQR', 'HOAN_THANH', 'DA_THANH_TOAN'),
(1048, 4, NULL, '2026-10-31 03:44:07', 399000.00, 0.00, 399000.00, 'Lê Hoàng Nam', '0916291989', '210 Cách Mạng Tháng 8, Quận 3, TP.HCM', NULL, 'COD', 'HOAN_THANH', 'DA_THANH_TOAN'),
(1049, 4, NULL, '2026-11-14 12:44:07', 812150.00, 0.00, 812150.00, 'Phạm Quốc Bảo', '0952016831', '45 Nguyễn Huệ, Quận 1, TP.HCM', NULL, 'VIETQR', 'HOAN_THANH', 'DA_THANH_TOAN'),
(1050, 3, NULL, '2026-11-03 19:44:07', 1147000.00, 0.00, 1147000.00, 'Đặng Quang Huy', '0966260853', '210 Cách Mạng Tháng 8, Quận 3, TP.HCM', NULL, 'COD', 'DANG_DONG_GOI', 'CHUA_THANH_TOAN'),
(1051, 3, NULL, '2026-10-24 03:44:07', 736950.00, 0.00, 736950.00, 'Nguyễn Thanh Tùng', '0942313791', '19 Trần Phú, Ba Đình, Hà Nội', NULL, 'COD', 'HOAN_THANH', 'DA_THANH_TOAN'),
(1052, 3, NULL, '2026-11-17 08:44:07', 798000.00, 0.00, 798000.00, 'Đỗ Gia Huy', '0960203560', 'Số 123 Cầu Giấy, Hà Nội', NULL, 'COD', 'HOAN_THANH', 'DA_THANH_TOAN'),
(1053, 3, NULL, '2026-10-21 14:44:07', 1676000.00, 0.00, 1676000.00, 'Lê Văn Hùng', '0988834912', '210 Cách Mạng Tháng 8, Quận 3, TP.HCM', NULL, 'COD', 'CHO_XAC_NHAN', 'CHUA_THANH_TOAN'),
(1054, 4, NULL, '2026-11-01 18:44:07', 1278300.00, 0.00, 1278300.00, 'Bùi Tiến Dũng', '0967473527', '45 Nguyễn Huệ, Quận 1, TP.HCM', NULL, 'COD', 'DA_HUY', 'CHUA_THANH_TOAN'),
(1055, 4, NULL, '2026-11-24 09:44:07', 2035300.00, 0.00, 2035300.00, 'Dương Trọng Nghĩa', '0973844383', 'Số 123 Cầu Giấy, Hà Nội', NULL, 'COD', 'CHO_XAC_NHAN', 'CHUA_THANH_TOAN'),
(1056, 4, NULL, '2026-10-31 04:44:07', 778000.00, 0.00, 778000.00, 'Đặng Quang Huy', '0997947651', '19 Trần Phú, Ba Đình, Hà Nội', NULL, 'COD', 'DANG_DONG_GOI', 'CHUA_THANH_TOAN'),
(1057, 3, NULL, '2026-11-04 11:44:07', 598000.00, 0.00, 598000.00, 'Lê Hoàng Nam', '0975658851', '210 Cách Mạng Tháng 8, Quận 3, TP.HCM', NULL, 'VIETQR', 'HOAN_THANH', 'DA_THANH_TOAN'),
(1058, 4, NULL, '2026-11-20 09:44:07', 900000.00, 0.00, 900000.00, 'Vũ Thành Đạt', '0958612950', '72 Nguyễn Văn Linh, Thanh Khê, Đà Nẵng', NULL, 'COD', 'HOAN_THANH', 'DA_THANH_TOAN'),
(1059, 4, NULL, '2026-10-26 08:44:07', 813150.00, 0.00, 813150.00, 'Lê Văn Hùng', '0935955880', '334 Hai Bà Trưng, Quận 1, TP.HCM', NULL, 'VIETQR', 'CHO_XAC_NHAN', 'DA_THANH_TOAN'),
(1060, 4, NULL, '2026-10-17 13:44:07', 997000.00, 0.00, 997000.00, 'Trần Nhật Minh', '0957499697', '45 Nguyễn Huệ, Quận 1, TP.HCM', NULL, 'COD', 'DA_HUY', 'CHUA_THANH_TOAN'),
(1061, 3, NULL, '2026-11-29 21:44:07', 1197000.00, 0.00, 1197000.00, 'Lê Văn Hùng', '0974892946', '72 Nguyễn Văn Linh, Thanh Khê, Đà Nẵng', NULL, 'VIETQR', 'CHO_XAC_NHAN', 'DA_THANH_TOAN'),
(1062, 4, NULL, '2026-11-29 18:44:07', 778000.00, 0.00, 778000.00, 'Ngô Hải Đăng', '0977808568', '210 Cách Mạng Tháng 8, Quận 3, TP.HCM', NULL, 'VIETQR', 'DANG_GIAO', 'DA_THANH_TOAN'),
(1063, 3, NULL, '2026-11-06 18:44:07', 1794000.00, 0.00, 1794000.00, 'Bùi Tiến Dũng', '0977918323', '334 Hai Bà Trưng, Quận 1, TP.HCM', NULL, 'VIETQR', 'HOAN_THANH', 'DA_THANH_TOAN'),
(1064, 4, NULL, '2026-11-18 02:44:07', 1116000.00, 0.00, 1116000.00, 'Trần Minh Tuấn', '0917521329', '210 Cách Mạng Tháng 8, Quận 3, TP.HCM', NULL, 'VIETQR', 'DA_HUY', 'CHUA_THANH_TOAN'),
(1065, 4, NULL, '2026-11-11 06:44:07', 1694000.00, 0.00, 1694000.00, 'Đặng Quang Huy', '0956591356', '210 Cách Mạng Tháng 8, Quận 3, TP.HCM', NULL, 'COD', 'CHO_XAC_NHAN', 'CHUA_THANH_TOAN'),
(1066, 4, NULL, '2026-11-12 23:44:07', 848300.00, 0.00, 848300.00, 'Lê Văn Hùng', '0934503976', '19 Trần Phú, Ba Đình, Hà Nội', NULL, 'COD', 'HOAN_THANH', 'DA_THANH_TOAN'),
(1067, 4, NULL, '2026-11-03 04:44:07', 698000.00, 0.00, 698000.00, 'Hoàng Đức Anh', '0981103540', '19 Trần Phú, Ba Đình, Hà Nội', NULL, 'COD', 'DA_HUY', 'CHUA_THANH_TOAN'),
(1068, 4, NULL, '2026-10-17 10:44:07', 1197300.00, 0.00, 1197300.00, 'Hoàng Đức Anh', '0959054611', '56 Lý Thường Kiệt, Hoàn Kiếm, Hà Nội', NULL, 'COD', 'DANG_GIAO', 'CHUA_THANH_TOAN'),
(1069, 4, NULL, '2026-11-27 19:44:07', 827000.00, 0.00, 827000.00, 'Ngô Hải Đăng', '0945770565', '56 Lý Thường Kiệt, Hoàn Kiếm, Hà Nội', NULL, 'COD', 'CHO_XAC_NHAN', 'CHUA_THANH_TOAN'),
(1070, 3, NULL, '2026-11-30 23:44:07', 1640150.00, 0.00, 1640150.00, 'Nguyễn Văn An', '0934878046', '334 Hai Bà Trưng, Quận 1, TP.HCM', NULL, 'COD', 'CHO_XAC_NHAN', 'CHUA_THANH_TOAN'),
(1071, 3, NULL, '2026-11-19 16:44:07', 778000.00, 0.00, 778000.00, 'Bùi Tiến Dũng', '0924644385', '72 Nguyễn Văn Linh, Thanh Khê, Đà Nẵng', NULL, 'COD', 'DA_HUY', 'CHUA_THANH_TOAN'),
(1072, 4, NULL, '2026-10-22 23:44:07', 424150.00, 0.00, 424150.00, 'Trần Nhật Minh', '0970363829', '19 Trần Phú, Ba Đình, Hà Nội', NULL, 'COD', 'HOAN_THANH', 'DA_THANH_TOAN'),
(1073, 4, NULL, '2026-10-20 19:44:07', 1455000.00, 0.00, 1455000.00, 'Hoàng Đức Anh', '0939008829', '56 Lý Thường Kiệt, Hoàn Kiếm, Hà Nội', NULL, 'COD', 'HOAN_THANH', 'DA_THANH_TOAN'),
(1074, 3, NULL, '2026-11-08 16:44:07', 189000.00, 0.00, 189000.00, 'Nguyễn Thanh Tùng', '0958503190', '56 Lý Thường Kiệt, Hoàn Kiếm, Hà Nội', NULL, 'VIETQR', 'HOAN_THANH', 'DA_THANH_TOAN'),
(1075, 3, NULL, '2026-11-02 18:44:07', 1196000.00, 0.00, 1196000.00, 'Vũ Thành Đạt', '0934185041', '210 Cách Mạng Tháng 8, Quận 3, TP.HCM', NULL, 'VIETQR', 'HOAN_THANH', 'DA_THANH_TOAN'),
(1076, 3, NULL, '2026-11-26 10:44:07', 848300.00, 0.00, 848300.00, 'Bùi Tiến Dũng', '0987225253', '210 Cách Mạng Tháng 8, Quận 3, TP.HCM', NULL, 'VIETQR', 'HOAN_THANH', 'DA_THANH_TOAN'),
(1077, 3, NULL, '2026-11-03 20:44:07', 1146000.00, 0.00, 1146000.00, 'Trần Nhật Minh', '0970391910', '210 Cách Mạng Tháng 8, Quận 3, TP.HCM', NULL, 'COD', 'HOAN_THANH', 'DA_THANH_TOAN'),
(1078, 3, NULL, '2026-11-09 14:44:07', 259000.00, 0.00, 259000.00, 'Đặng Quang Huy', '0993687406', '19 Trần Phú, Ba Đình, Hà Nội', NULL, 'COD', 'HOAN_THANH', 'DA_THANH_TOAN'),
(1079, 3, NULL, '2026-11-27 06:44:07', 898000.00, 0.00, 898000.00, 'Lê Hoàng Nam', '0913688264', '45 Nguyễn Huệ, Quận 1, TP.HCM', NULL, 'COD', 'HOAN_THANH', 'DA_THANH_TOAN'),
(1080, 3, NULL, '2026-10-28 01:44:07', 1532650.00, 0.00, 1532650.00, 'Hoàng Đức Anh', '0982070127', '334 Hai Bà Trưng, Quận 1, TP.HCM', NULL, 'VIETQR', 'DANG_GIAO', 'DA_THANH_TOAN'),
(1081, 3, NULL, '2026-11-20 20:44:07', 1467800.00, 0.00, 1467800.00, 'Bùi Tiến Dũng', '0956402226', '56 Lý Thường Kiệt, Hoàn Kiếm, Hà Nội', NULL, 'COD', 'DA_HUY', 'CHUA_THANH_TOAN'),
(1082, 3, NULL, '2026-11-29 19:44:07', 900000.00, 0.00, 900000.00, 'Bùi Tiến Dũng', '0985558554', '19 Trần Phú, Ba Đình, Hà Nội', NULL, 'COD', 'HOAN_THANH', 'DA_THANH_TOAN'),
(1083, 3, NULL, '2026-11-08 18:44:07', 2096000.00, 0.00, 2096000.00, 'Nguyễn Văn An', '0932963219', '88 Lê Duẩn, Hải Châu, Đà Nẵng', NULL, 'COD', 'HOAN_THANH', 'DA_THANH_TOAN'),
(1084, 3, NULL, '2026-10-24 00:44:07', 1097300.00, 0.00, 1097300.00, 'Nguyễn Thanh Tùng', '0968238045', 'Số 123 Cầu Giấy, Hà Nội', NULL, 'COD', 'HOAN_THANH', 'DA_THANH_TOAN'),
(1085, 3, NULL, '2026-10-23 09:44:07', 887000.00, 0.00, 887000.00, 'Lý Công Minh', '0998540245', '210 Cách Mạng Tháng 8, Quận 3, TP.HCM', NULL, 'VIETQR', 'HOAN_THANH', 'DA_THANH_TOAN'),
(1086, 3, NULL, '2026-11-02 12:44:07', 2070450.00, 0.00, 2070450.00, 'Đỗ Gia Huy', '0988878610', '45 Nguyễn Huệ, Quận 1, TP.HCM', NULL, 'VIETQR', 'HOAN_THANH', 'DA_THANH_TOAN'),
(1087, 3, NULL, '2026-10-22 22:44:07', 976000.00, 0.00, 976000.00, 'Lê Văn Hùng', '0977677844', '45 Nguyễn Huệ, Quận 1, TP.HCM', NULL, 'COD', 'HOAN_THANH', 'DA_THANH_TOAN'),
(1088, 3, NULL, '2026-11-16 23:44:07', 1237300.00, 0.00, 1237300.00, 'Ngô Hải Đăng', '0967738790', '56 Lý Thường Kiệt, Hoàn Kiếm, Hà Nội', NULL, 'COD', 'HOAN_THANH', 'DA_THANH_TOAN'),
(1089, 3, NULL, '2026-11-20 22:44:07', 1068800.00, 0.00, 1068800.00, 'Phạm Quốc Bảo', '0980535356', '45 Nguyễn Huệ, Quận 1, TP.HCM', NULL, 'VIETQR', 'DANG_GIAO', 'DA_THANH_TOAN'),
(1090, 3, NULL, '2026-11-04 13:44:07', 1691950.00, 0.00, 1691950.00, 'Phạm Quốc Bảo', '0911203962', '334 Hai Bà Trưng, Quận 1, TP.HCM', NULL, 'COD', 'HOAN_THANH', 'DA_THANH_TOAN'),
(1091, 3, NULL, '2026-11-28 15:44:07', 199000.00, 0.00, 199000.00, 'Bùi Tiến Dũng', '0940224220', '19 Trần Phú, Ba Đình, Hà Nội', NULL, 'COD', 'HOAN_THANH', 'DA_THANH_TOAN'),
(1092, 4, NULL, '2026-11-22 09:44:07', 1195000.00, 0.00, 1195000.00, 'Dương Trọng Nghĩa', '0957019527', '19 Trần Phú, Ba Đình, Hà Nội', NULL, 'VIETQR', 'DA_HUY', 'CHUA_THANH_TOAN'),
(1093, 4, NULL, '2026-10-20 02:44:07', 778000.00, 0.00, 778000.00, 'Bùi Tiến Dũng', '0971111521', '19 Trần Phú, Ba Đình, Hà Nội', NULL, 'COD', 'HOAN_THANH', 'DA_THANH_TOAN'),
(1094, 4, NULL, '2026-10-25 14:44:07', 608000.00, 0.00, 608000.00, 'Ngô Hải Đăng', '0984383895', '19 Trần Phú, Ba Đình, Hà Nội', NULL, 'COD', 'DANG_GIAO', 'CHUA_THANH_TOAN'),
(1095, 3, NULL, '2026-11-06 17:44:07', 747000.00, 0.00, 747000.00, 'Hoàng Đức Anh', '0967986921', '72 Nguyễn Văn Linh, Thanh Khê, Đà Nẵng', NULL, 'VIETQR', 'HOAN_THANH', 'DA_THANH_TOAN'),
(1096, 3, NULL, '2026-11-27 19:44:07', 299000.00, 0.00, 299000.00, 'Phạm Quốc Bảo', '0936653081', '45 Nguyễn Huệ, Quận 1, TP.HCM', NULL, 'COD', 'DANG_DONG_GOI', 'CHUA_THANH_TOAN'),
(1097, 4, NULL, '2026-11-10 14:44:07', 900000.00, 0.00, 900000.00, 'Bùi Tiến Dũng', '0989698451', '334 Hai Bà Trưng, Quận 1, TP.HCM', NULL, 'COD', 'CHO_XAC_NHAN', 'CHUA_THANH_TOAN'),
(1098, 3, NULL, '2026-10-19 07:44:07', 1416000.00, 0.00, 1416000.00, 'Vũ Thành Đạt', '0914169647', '210 Cách Mạng Tháng 8, Quận 3, TP.HCM', NULL, 'VIETQR', 'HOAN_THANH', 'DA_THANH_TOAN'),
(1099, 4, NULL, '2026-10-29 10:44:07', 1035950.00, 0.00, 1035950.00, 'Bùi Tiến Dũng', '0925484548', 'Số 123 Cầu Giấy, Hà Nội', NULL, 'COD', 'HOAN_THANH', 'DA_THANH_TOAN'),
(1100, 3, NULL, '2026-11-22 06:44:07', 199000.00, 0.00, 199000.00, 'Dương Trọng Nghĩa', '0950854138', '72 Nguyễn Văn Linh, Thanh Khê, Đà Nẵng', NULL, 'VIETQR', 'HOAN_THANH', 'DA_THANH_TOAN'),
(1101, 4, NULL, '2026-11-24 11:44:07', 839000.00, 0.00, 839000.00, 'Đặng Quang Huy', '0934123033', '72 Nguyễn Văn Linh, Thanh Khê, Đà Nẵng', NULL, 'COD', 'HOAN_THANH', 'DA_THANH_TOAN'),
(1102, 4, NULL, '2026-11-22 14:44:07', 1297000.00, 0.00, 1297000.00, 'Trần Nhật Minh', '0940687369', '19 Trần Phú, Ba Đình, Hà Nội', NULL, 'COD', 'CHO_XAC_NHAN', 'CHUA_THANH_TOAN'),
(1103, 4, NULL, '2026-11-18 04:44:07', 1495000.00, 0.00, 1495000.00, 'Nguyễn Văn An', '0945091572', '19 Trần Phú, Ba Đình, Hà Nội', NULL, 'COD', 'HOAN_THANH', 'DA_THANH_TOAN'),
(1104, 4, NULL, '2026-10-21 15:44:07', 398000.00, 0.00, 398000.00, 'Trần Nhật Minh', '0919739157', '334 Hai Bà Trưng, Quận 1, TP.HCM', NULL, 'COD', 'CHO_XAC_NHAN', 'CHUA_THANH_TOAN'),
(1105, 3, NULL, '2026-10-26 02:44:07', 687000.00, 0.00, 687000.00, 'Ngô Hải Đăng', '0962270926', 'Số 123 Cầu Giấy, Hà Nội', NULL, 'VIETQR', 'HOAN_THANH', 'DA_THANH_TOAN');

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `giohang`
--

CREATE TABLE `giohang` (
  `maGioHang` int(11) NOT NULL,
  `maNguoiDung` int(11) NOT NULL,
  `ngayCapNhat` datetime DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Đang đổ dữ liệu cho bảng `giohang`
--

INSERT INTO `giohang` (`maGioHang`, `maNguoiDung`, `ngayCapNhat`) VALUES
(1, 3, '2026-12-01 06:50:28'),
(2, 4, '2026-11-29 10:24:24'),
(3, 1, '2026-12-01 04:31:35');

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `magiamgia`
--

CREATE TABLE `magiamgia` (
  `maCoupon` int(11) NOT NULL,
  `code` varchar(30) NOT NULL,
  `phanTramGiam` decimal(5,2) NOT NULL,
  `donToiThieu` decimal(12,2) NOT NULL DEFAULT 0.00,
  `hanSuDung` date NOT NULL,
  `soLuotConLai` int(11) NOT NULL DEFAULT 100
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Đang đổ dữ liệu cho bảng `magiamgia`
--

INSERT INTO `magiamgia` (`maCoupon`, `code`, `phanTramGiam`, `donToiThieu`, `hanSuDung`, `soLuotConLai`) VALUES
(1, 'FCLO10', 10.00, 300000.00, '2027-12-31', 94),
(2, 'VIP20', 20.00, 500000.00, '2027-12-31', 49),
(3, 'FREESHIP', 5.00, 200000.00, '2027-12-31', 200);

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `nguoidung`
--

CREATE TABLE `nguoidung` (
  `maNguoiDung` int(11) NOT NULL,
  `hoTen` varchar(100) NOT NULL,
  `email` varchar(100) NOT NULL,
  `matKhau` varchar(255) NOT NULL,
  `soDienThoai` varchar(15) NOT NULL,
  `diaChi` varchar(255) DEFAULT NULL,
  `vaiTro` enum('ADMIN','STAFF','CUSTOMER') NOT NULL DEFAULT 'CUSTOMER',
  `ngayTao` datetime DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Đang đổ dữ liệu cho bảng `nguoidung`
--

INSERT INTO `nguoidung` (`maNguoiDung`, `hoTen`, `email`, `matKhau`, `soDienThoai`, `diaChi`, `vaiTro`, `ngayTao`) VALUES
(1, 'Quản Trị Viên (Admin)', 'admin@fclo.vn', '$2a$10$yjQpx5CeOmUJe3pWulvG3OoSpjokqk3B9ALURYpWrLJThydo0NEQG', '0901234567', 'Tòa nhà FCLO, Quận 1, TP.HCM', 'ADMIN', '2026-11-27 03:45:47'),
(2, 'Nhân Viên Kho & Đơn', 'staff@fclo.vn', '$2a$10$AH95bTRoVARWu62Nc9Arx.wGnZF5swtIZyOBR1AO9lskzdwpAwSKi', '0902345678', 'Kho FCLO Tân Bình, TP.HCM', 'STAFF', '2026-11-27 03:45:47'),
(3, 'Nguyễn Văn Nam', 'khachhang@gmail.com', '$2a$10$XufKle/NYwNps1lYJGQVU.rdqHR1BysFxEcNYr1UvxGBB2nCZmQEa', '0987654321', 'Số 123 Đường Cầu Giấy, Hà Nội', 'CUSTOMER', '2026-11-27 03:45:47'),
(4, 'Nguyễn Minh Tuyên', 'makibo456@gmail.com', '$2a$10$FRdxJOQpNdA9lOQG97yEM.B9lceLtfR3Af08LjR2Fj3XP4zNUUxsK', '0789046241', 'Nam Hoa Lư, Hoa Lư, Ninh Bình', 'CUSTOMER', '2026-11-29 10:24:24');

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `sanpham`
--

CREATE TABLE `sanpham` (
  `maSanPham` int(11) NOT NULL,
  `maDanhMuc` int(11) NOT NULL,
  `tenSanPham` varchar(200) NOT NULL,
  `thuongHieu` varchar(100) DEFAULT 'FCLO Menswear',
  `chatLieu` varchar(100) DEFAULT NULL,
  `kieuDang` varchar(50) DEFAULT 'Regular',
  `moTaChiTiet` text DEFAULT NULL,
  `hinhAnhChinh` varchar(255) DEFAULT NULL,
  `isAvailable` tinyint(1) DEFAULT 1,
  `phanTramGiam` int(11) NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Đang đổ dữ liệu cho bảng `sanpham`
--

INSERT INTO `sanpham` (`maSanPham`, `maDanhMuc`, `tenSanPham`, `thuongHieu`, `chatLieu`, `kieuDang`, `moTaChiTiet`, `hinhAnhChinh`, `isAvailable`, `phanTramGiam`) VALUES
(1, 1, 'Áo Polo Nam FCLO Pique Cotton Thoáng Khí', 'FCLO Menswear', 'Cotton Cá Sấu 95% + Spandex 5%', 'Slimfit', 'Áo Polo thiết kế cổ dệt bo viền tinh tế, vải cá sấu co giãn 4 chiều thấm hút mồ hôi tối đa, tôn vóc dáng nam tính.', '/uploads/product-1795923321310-798665713.webp', 1, 15),
(2, 3, 'Áo tshirt regular chạy bộ nam 360Reflect™ \"Run Safe In The Dark\"', 'FCLO Menswear', 'Cotton CVC Cao Cấp', 'Regular', 'Phom dáng Regular thoải mái, che khuyết điểm cơ thể, bền màu sau nhiều lần giặt.', '/uploads/product-1795992622581-866600971.png', 1, 0),
(3, 10, 'Quần Jeans Nam Basics dáng Slim fit', 'FCLO Menswear', '98% Cotton 2% Spandex', 'Slimfit', 'Chất vải dệt dày dặn, đứng phom, khả năng chống nhăn ưu việt, phù hợp môi trường văn phòng và sự kiện.', '/uploads/product-1796077566819-242330045.png', 1, 0),
(4, 10, 'Quần Jeans Nam Copper Denim Straight', 'FCLO Menswear', '100% cotton denim', 'Oversize', 'Quần Jeans Nam Copper Denim Straight sử dụng 100% cotton denim định lượng 12 Oz, tạo cảm giác đanh, chắc và đứng phom đặc trưng. Dáng straight thẳng từ hông xuống mắt cá mang lại sự thoải mái, trong khi kỹ thuật Laser Marking từ Jeanologia tái hiện hiệu ứng sờn và râu mèo mà không cần can thiệp hóa chất.', '/uploads/product-1796077506231-433595238.png', 1, 0),
(5, 4, 'Quần Dài Nam Kaki Excool', 'FCLO Menswear', '58% Polyester 42% Sorona', 'Regular', 'Định nghĩa lại sự thoải mái cho trang phục hàng ngày, Quần Dài Nam Kaki Excool là lựa chọn hoàn hảo cho quý ông hiện đại. Là một sản phẩm nổi bật trong bộ sưu tập quần kaki nam của Coolmate, chiếc quần này được dệt từ chất liệu đột phá với tỷ lệ cân bằng 58% Polyester và 42% sợi Sorona. Sợi Sorona có nguồn gốc thực vật không chỉ thân thiện với môi trường mà còn mang đến những tính năng ưu việt: co giãn tự nhiên, đàn hồi giữ form, siêu nhẹ và đặc biệt là khả năng chống tia UV đến SPF 50+. Sự kết hợp cùng Polyester cao cấp giúp quần thêm bền bỉ, nhanh khô và chống nhăn hiệu quả. Cảm giác khi mặc là sự mềm mại, thoáng mát và co giãn nhẹ theo từng cử động, giúp bạn luôn tự tin và thoải mái dù ở văn phòng hay khi xuống phố.', '/uploads/product-1796077276008-110462958.png', 1, 0),
(6, 1, 'Áo Polo thể thao nam Exdry jacquard', 'FCLO Menswear', '100% Polyester', 'Slimfit', 'Quần tây cạp chun thông minh bên sườn tạo sự thoải mái tuyệt đối khi ngồi làm việc hay di chuyển.', '/uploads/product-1796077132333-386172054.png', 1, 0),
(7, 9, 'Áo tanktop chạy bộ nam 360Reflect™ \"Run Safe In The Dark\"', 'FCLO Menswear', '100% polyester', 'Slimfit', 'Quần short ngang gối phong cách trẻ trung, khóa kéo YKK bền bỉ, 4 túi tiện dụng.', '/uploads/product-1796077056696-180791083.png', 1, 0),
(8, 5, 'Quần shorts thể thao nam Exdry jacquard ', 'FCLO Menswear', 'Polyester Chống Thấm', 'Regular', 'Áo khoác 2 lớp cản gió chống mưa phùn nhẹ, lót lưới thông thoáng không bí rít.', '/uploads/product-1796076936348-376551907.png', 1, 0),
(9, 5, 'Áo phao nhẹ Ultrawarm', 'FCLO x CoolStyle', '100% Polyamide', 'Regular', 'Áo Polo Nam sợi Cafe khử mùi tự nhiên, chống tia UV UPF 50+, bề mặt vải mềm mịn thoáng mát suốt ngày dài.', '/uploads/product-1796076803625-746847998.png', 1, 0),
(10, 1, 'Áo polo dài tay thể thao nam Active Motion', 'FCLO x CoolStyle', '100% Recycled Polyester', 'Regular', 'Áo thun nam tối giản định lượng 220GSM dày dặn, không xù lông, giữ form cổ áo bền bỉ sau nhiều lần giặt.', '/uploads/product-1796076660130-756932566.png', 1, 0),
(11, 7, 'Áo giữ nhiệt Nam ExWarm Cổ thấp', 'FCLO x CoolStyle', '97% Cotton + 3% Spandex', 'Slimfit', 'Sơ mi công sở thế hệ mới, co giãn 4 chiều, chống nhăn tự nhiên không cần ủi, mang lại cảm giác mát lạnh.', '/uploads/product-1796076178525-702517826.png', 1, 0),
(12, 6, 'Quần dài nam Daily Pants', 'FCLO x CoolStyle', '97% Cotton + 3% Spandex', 'Slimfit', 'Quần Kaki thiết kế Smart Casual lịch lãm, cạp chun ẩn co giãn thoải mái khi ngồi làm việc hoặc di chuyển.', '/uploads/product-1796075624212-711163187.png', 1, 0),
(13, 5, 'Áo khoác thể thao nam Tracksuit Knit', 'FCLO x CoolStyle', '100% Poly Taslan Trượt Nước', 'Regular', 'Chất liệu Polyester mềm mại, có độ co giãn linh hoạt theo từng chuyển động, mang lại cảm giác êm ái và thoải mái khi mặc hàng ngày.', '/uploads/product-1796073189928-318361195.png', 1, 15);

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `thanhtoan`
--

CREATE TABLE `thanhtoan` (
  `maThanhToan` int(11) NOT NULL,
  `maDonHang` int(11) NOT NULL,
  `phuongThuc` varchar(30) NOT NULL,
  `soTien` decimal(12,2) NOT NULL,
  `maGiaoDich` varchar(100) DEFAULT NULL,
  `trangThaiTT` varchar(50) NOT NULL DEFAULT 'CHO_XU_LY',
  `thoiGianTT` datetime DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Đang đổ dữ liệu cho bảng `thanhtoan`
--

INSERT INTO `thanhtoan` (`maThanhToan`, `maDonHang`, `phuongThuc`, `soTien`, `maGiaoDich`, `trangThaiTT`, `thoiGianTT`) VALUES
(1, 1003, 'VIETQR', 450000.00, 'MB_TXN_1795726773733', 'THANH_CONG', '2026-11-27 03:59:33'),
(2, 1005, 'VIETQR', 952920.00, 'MB_TXN_1796074783641', 'THANH_CONG', '2026-12-01 04:39:43');

-- --------------------------------------------------------

--
-- Cấu trúc bảng cho bảng `yeucaudoisize`
--

CREATE TABLE `yeucaudoisize` (
  `maYeuCau` int(11) NOT NULL,
  `maDonHang` int(11) NOT NULL,
  `maSKUCu` int(11) NOT NULL,
  `maSKUMoi` int(11) NOT NULL,
  `lyDoDoi` text DEFAULT NULL,
  `anhTemMac` varchar(255) DEFAULT NULL,
  `trangThai` varchar(50) NOT NULL DEFAULT 'CHO_DUYET',
  `ngayTao` datetime DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Đang đổ dữ liệu cho bảng `yeucaudoisize`
--

INSERT INTO `yeucaudoisize` (`maYeuCau`, `maDonHang`, `maSKUCu`, `maSKUMoi`, `lyDoDoi`, `anhTemMac`, `trangThai`, `ngayTao`) VALUES
(1, 1001, 2, 3, 'Áo mặc hơi kích vai, muốn đổi lên Size L cho thoải mái', 'tem_mac_sample.jpg', 'CHO_DUYET', '2026-11-27 03:45:47');

--
-- Chỉ mục cho các bảng đã đổ
--

--
-- Chỉ mục cho bảng `bienthesanpham_sku`
--
ALTER TABLE `bienthesanpham_sku`
  ADD PRIMARY KEY (`maSKU`),
  ADD UNIQUE KEY `maVachSKU` (`maVachSKU`),
  ADD KEY `fk_sku_sanpham` (`maSanPham`);

--
-- Chỉ mục cho bảng `chitietdonhang`
--
ALTER TABLE `chitietdonhang`
  ADD PRIMARY KEY (`maChiTietDH`),
  ADD KEY `fk_ctdh_donhang` (`maDonHang`),
  ADD KEY `fk_ctdh_sku` (`maSKU`);

--
-- Chỉ mục cho bảng `chitietgiohang`
--
ALTER TABLE `chitietgiohang`
  ADD PRIMARY KEY (`id`),
  ADD KEY `fk_ctgh_giohang` (`maGioHang`),
  ADD KEY `fk_ctgh_sku` (`maSKU`);

--
-- Chỉ mục cho bảng `danhgia`
--
ALTER TABLE `danhgia`
  ADD PRIMARY KEY (`maDanhGia`),
  ADD UNIQUE KEY `uq_donhang_sanpham` (`maDonHang`,`maSanPham`),
  ADD KEY `maSanPham` (`maSanPham`),
  ADD KEY `maNguoiDung` (`maNguoiDung`);

--
-- Chỉ mục cho bảng `danhmuc`
--
ALTER TABLE `danhmuc`
  ADD PRIMARY KEY (`maDanhMuc`);

--
-- Chỉ mục cho bảng `donhang`
--
ALTER TABLE `donhang`
  ADD PRIMARY KEY (`maDonHang`),
  ADD KEY `fk_donhang_nguoidung` (`maNguoiDung`),
  ADD KEY `fk_donhang_coupon` (`maCoupon`);

--
-- Chỉ mục cho bảng `giohang`
--
ALTER TABLE `giohang`
  ADD PRIMARY KEY (`maGioHang`),
  ADD UNIQUE KEY `maNguoiDung` (`maNguoiDung`);

--
-- Chỉ mục cho bảng `magiamgia`
--
ALTER TABLE `magiamgia`
  ADD PRIMARY KEY (`maCoupon`),
  ADD UNIQUE KEY `code` (`code`);

--
-- Chỉ mục cho bảng `nguoidung`
--
ALTER TABLE `nguoidung`
  ADD PRIMARY KEY (`maNguoiDung`),
  ADD UNIQUE KEY `email` (`email`);

--
-- Chỉ mục cho bảng `sanpham`
--
ALTER TABLE `sanpham`
  ADD PRIMARY KEY (`maSanPham`),
  ADD KEY `fk_sanpham_danhmuc` (`maDanhMuc`);

--
-- Chỉ mục cho bảng `thanhtoan`
--
ALTER TABLE `thanhtoan`
  ADD PRIMARY KEY (`maThanhToan`),
  ADD KEY `fk_thanhtoan_donhang` (`maDonHang`);

--
-- Chỉ mục cho bảng `yeucaudoisize`
--
ALTER TABLE `yeucaudoisize`
  ADD PRIMARY KEY (`maYeuCau`),
  ADD KEY `fk_doize_donhang` (`maDonHang`),
  ADD KEY `fk_doize_skucu` (`maSKUCu`),
  ADD KEY `fk_doize_skumoi` (`maSKUMoi`);

--
-- AUTO_INCREMENT cho các bảng đã đổ
--

--
-- AUTO_INCREMENT cho bảng `bienthesanpham_sku`
--
ALTER TABLE `bienthesanpham_sku`
  MODIFY `maSKU` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=61;

--
-- AUTO_INCREMENT cho bảng `chitietdonhang`
--
ALTER TABLE `chitietdonhang`
  MODIFY `maChiTietDH` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=205;

--
-- AUTO_INCREMENT cho bảng `chitietgiohang`
--
ALTER TABLE `chitietgiohang`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=11;

--
-- AUTO_INCREMENT cho bảng `danhgia`
--
ALTER TABLE `danhgia`
  MODIFY `maDanhGia` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT cho bảng `danhmuc`
--
ALTER TABLE `danhmuc`
  MODIFY `maDanhMuc` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=11;

--
-- AUTO_INCREMENT cho bảng `donhang`
--
ALTER TABLE `donhang`
  MODIFY `maDonHang` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=1106;

--
-- AUTO_INCREMENT cho bảng `giohang`
--
ALTER TABLE `giohang`
  MODIFY `maGioHang` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT cho bảng `magiamgia`
--
ALTER TABLE `magiamgia`
  MODIFY `maCoupon` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT cho bảng `nguoidung`
--
ALTER TABLE `nguoidung`
  MODIFY `maNguoiDung` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- AUTO_INCREMENT cho bảng `sanpham`
--
ALTER TABLE `sanpham`
  MODIFY `maSanPham` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=14;

--
-- AUTO_INCREMENT cho bảng `thanhtoan`
--
ALTER TABLE `thanhtoan`
  MODIFY `maThanhToan` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT cho bảng `yeucaudoisize`
--
ALTER TABLE `yeucaudoisize`
  MODIFY `maYeuCau` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- Các ràng buộc cho các bảng đã đổ
--

--
-- Các ràng buộc cho bảng `bienthesanpham_sku`
--
ALTER TABLE `bienthesanpham_sku`
  ADD CONSTRAINT `fk_sku_sanpham` FOREIGN KEY (`maSanPham`) REFERENCES `sanpham` (`maSanPham`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Các ràng buộc cho bảng `chitietdonhang`
--
ALTER TABLE `chitietdonhang`
  ADD CONSTRAINT `fk_ctdh_donhang` FOREIGN KEY (`maDonHang`) REFERENCES `donhang` (`maDonHang`) ON DELETE CASCADE,
  ADD CONSTRAINT `fk_ctdh_sku` FOREIGN KEY (`maSKU`) REFERENCES `bienthesanpham_sku` (`maSKU`);

--
-- Các ràng buộc cho bảng `chitietgiohang`
--
ALTER TABLE `chitietgiohang`
  ADD CONSTRAINT `fk_ctgh_giohang` FOREIGN KEY (`maGioHang`) REFERENCES `giohang` (`maGioHang`) ON DELETE CASCADE,
  ADD CONSTRAINT `fk_ctgh_sku` FOREIGN KEY (`maSKU`) REFERENCES `bienthesanpham_sku` (`maSKU`) ON DELETE CASCADE;

--
-- Các ràng buộc cho bảng `danhgia`
--
ALTER TABLE `danhgia`
  ADD CONSTRAINT `danhgia_ibfk_1` FOREIGN KEY (`maSanPham`) REFERENCES `sanpham` (`maSanPham`) ON DELETE CASCADE,
  ADD CONSTRAINT `danhgia_ibfk_2` FOREIGN KEY (`maNguoiDung`) REFERENCES `nguoidung` (`maNguoiDung`) ON DELETE CASCADE,
  ADD CONSTRAINT `danhgia_ibfk_3` FOREIGN KEY (`maDonHang`) REFERENCES `donhang` (`maDonHang`) ON DELETE CASCADE;

--
-- Các ràng buộc cho bảng `donhang`
--
ALTER TABLE `donhang`
  ADD CONSTRAINT `fk_donhang_coupon` FOREIGN KEY (`maCoupon`) REFERENCES `magiamgia` (`maCoupon`) ON DELETE SET NULL,
  ADD CONSTRAINT `fk_donhang_nguoidung` FOREIGN KEY (`maNguoiDung`) REFERENCES `nguoidung` (`maNguoiDung`);

--
-- Các ràng buộc cho bảng `giohang`
--
ALTER TABLE `giohang`
  ADD CONSTRAINT `fk_giohang_nguoidung` FOREIGN KEY (`maNguoiDung`) REFERENCES `nguoidung` (`maNguoiDung`) ON DELETE CASCADE;

--
-- Các ràng buộc cho bảng `sanpham`
--
ALTER TABLE `sanpham`
  ADD CONSTRAINT `fk_sanpham_danhmuc` FOREIGN KEY (`maDanhMuc`) REFERENCES `danhmuc` (`maDanhMuc`) ON UPDATE CASCADE;

--
-- Các ràng buộc cho bảng `thanhtoan`
--
ALTER TABLE `thanhtoan`
  ADD CONSTRAINT `fk_thanhtoan_donhang` FOREIGN KEY (`maDonHang`) REFERENCES `donhang` (`maDonHang`) ON DELETE CASCADE;

--
-- Các ràng buộc cho bảng `yeucaudoisize`
--
ALTER TABLE `yeucaudoisize`
  ADD CONSTRAINT `fk_doize_donhang` FOREIGN KEY (`maDonHang`) REFERENCES `donhang` (`maDonHang`) ON DELETE CASCADE,
  ADD CONSTRAINT `fk_doize_skucu` FOREIGN KEY (`maSKUCu`) REFERENCES `bienthesanpham_sku` (`maSKU`),
  ADD CONSTRAINT `fk_doize_skumoi` FOREIGN KEY (`maSKUMoi`) REFERENCES `bienthesanpham_sku` (`maSKU`);
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
