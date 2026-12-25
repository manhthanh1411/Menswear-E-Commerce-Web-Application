const express = require('express');
const router = express.Router();

const ProductController = require('../controllers/ProductController');
const CartController = require('../controllers/CartController');
const AuthController = require('../controllers/AuthController');
const OrderController = require('../controllers/OrderController');
const AdminController = require('../controllers/AdminController');

const { requireLogin, requireAdminOrStaff, requireAdmin } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

// 1. Trang chủ & Cửa hàng
router.get('/', ProductController.trangChu);
router.get('/products', ProductController.danhSachSanPham);
router.get('/product/:id', ProductController.chiTietSanPham);
router.get('/about', (req, res) => res.render('about', { title: 'Về chúng tôi', user: req.session.user || null, activeTab: 'about' }));
router.get('/policy', (req, res) => res.render('policy', { title: 'Chính sách đổi size 7 ngày', user: req.session.user || null, activeTab: 'policy' }));

// 2. Giỏ hàng
router.get('/cart', CartController.xemGioHang);

// 3. Đặt hàng & Thanh toán
router.get('/checkout', OrderController.checkoutView);
router.post('/checkout', OrderController.xuLyDatHang);
router.get('/payment/vietqr/:id', OrderController.vietQRView);
router.get('/order-success/:id', OrderController.orderSuccessView);

// 4. Quản lý đơn hàng cá nhân
router.get('/profile', OrderController.profileView);
router.get('/order/:id', OrderController.orderDetailView);

// 5. Đăng nhập / Đăng ký / Đăng xuất
router.get('/login', AuthController.loginView);
router.post('/login', AuthController.xuLyLogin);
router.get('/register', AuthController.registerView);
router.post('/register', AuthController.xuLyRegister);
router.get('/logout', AuthController.logout);

// 6. PHÂN HỆ QUẢN TRỊ ADMIN & NHÂN VIÊN (PHASE 5 & PROMPT 1)
router.get('/admin', requireAdminOrStaff, AdminController.dashboard);

// QUẢN TRỊ HỆ THỐNG (CHỈ DÀNH RIÊNG CHO ADMIN)
router.get('/admin/users', requireAdmin, AdminController.danhSachTaiKhoan);
router.get('/admin/coupons', requireAdmin, AdminController.danhSachCoupons);
router.post('/admin/coupons/add', requireAdmin, AdminController.themCoupon);
router.post('/admin/coupons/product-discount', requireAdmin, AdminController.capNhatGiamGiaSanPham);

// QUẢN LÝ SẢN PHẨM & TẢI ẢNH LÊN MÁY CHỦ (MULTER UPLOAD)
router.get('/admin/products', requireAdminOrStaff, AdminController.danhSachSanPham);
router.get('/admin/product/add', requireAdminOrStaff, AdminController.themSanPhamView);
router.post('/admin/product/add', requireAdminOrStaff, upload.any(), AdminController.xuLyThemSanPham);
router.get('/admin/product/edit/:id', requireAdminOrStaff, AdminController.suaSanPhamView);
router.post('/admin/product/edit/:id', requireAdminOrStaff, upload.any(), AdminController.xuLySuaSanPham);

// QUẢN LÝ DANH MỤC THỜI TRANG NAM
router.get('/admin/categories', requireAdminOrStaff, AdminController.danhSachDanhMuc);

// KHO SKU & XỬ LÝ ĐƠN HÀNG
router.get('/admin/inventory', requireAdminOrStaff, AdminController.quanLyKhoSKU);
router.get('/admin/orders', requireAdminOrStaff, AdminController.danhSachDonHang);
router.get('/admin/order/picklist/:id', requireAdminOrStaff, AdminController.inPhieuNhatHang);
router.get('/admin/exchanges', requireAdminOrStaff, AdminController.danhSachDoiSize);
router.get('/admin/reviews', requireAdminOrStaff, AdminController.danhSachDanhGia);
router.post('/admin/reviews/reply', requireAdminOrStaff, AdminController.phanHoiDanhGia);

// XUẤT BÁO CÁO DOANH THU & DÒNG TIỀN EXCEL (PROMPT 4)
router.get('/admin/reports', requireAdminOrStaff, AdminController.trangBaoCaoThongKe);
router.get('/admin/reports/export-excel', requireAdminOrStaff, AdminController.xuatBaoCaoExcel);

module.exports = router;
