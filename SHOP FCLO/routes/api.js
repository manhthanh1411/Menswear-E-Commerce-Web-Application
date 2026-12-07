const express = require('express');
const router = express.Router();

const ProductController = require('../controllers/ProductController');
const CartController = require('../controllers/CartController');
const OrderController = require('../controllers/OrderController');
const AdminController = require('../controllers/AdminController');
const AuthController = require('../controllers/AuthController');
const ExchangeDAO = require('../models/ExchangeDAO');
const ReviewDAO = require('../models/ReviewDAO');
const { requireAdminOrStaff, requireAdmin } = require('../middleware/authMiddleware');

// API Khách hàng: Size Advisor, Giỏ hàng, Voucher, VietQR
router.get('/search/live', ProductController.timKiemGoiYAPI);
router.post('/size-advisor', ProductController.goiYSizeAPI);
router.post('/cart/add', CartController.themVaoGio);
router.post('/cart/update', CartController.capNhatSoLuong);
router.post('/cart/remove', CartController.xoaKhoiGio);

// API Khách hàng: Cập nhật thông tin & Đổi mật khẩu (Prompt 3)
router.post('/user/profile', AuthController.capNhatThongTin);
router.post('/user/change-password', AuthController.doiMatKhau);

router.post('/coupon/check', OrderController.kiemTraCouponAPI);
router.get('/payment/check-status/:id', OrderController.kiemTraTrangThaiThanhToanAPI);
router.post('/payment/confirm-vietqr', OrderController.xacNhanVietQRAPI);
router.post('/order/cancel', OrderController.huyDon);

// API Khách hàng: Tạo yêu cầu đổi size
router.post('/exchange/create', async (req, res) => {
    try {
        if (!req.session.user) return res.status(401).json({ success: false, message: 'Chưa đăng nhập' });
        const { maDonHang, maSKUCu, maSKUMoi, lyDoDoi } = req.body;
        const result = await ExchangeDAO.taoYeuCauDoiSize({
            maDonHang,
            maSKUCu,
            maSKUMoi,
            lyDoDoi,
            anhTemMac: 'tem_mac_customer.jpg'
        });
        res.json(result);
    } catch (e) {
        res.status(500).json({ success: false, message: e.message });
    }
});

// API Khách hàng: Gửi đánh giá 5 sao & độ vừa vặn size
router.post('/review/create', async (req, res) => {
    try {
        if (!req.session.user) {
            return res.status(401).json({ success: false, message: 'Vui lòng đăng nhập để đánh giá' });
        }
        const { maSanPham, maDonHang, soSao, noiDung, danhGiaSize } = req.body;
        const reviewId = await ReviewDAO.themDanhGia({
            maSanPham: parseInt(maSanPham),
            maNguoiDung: req.session.user.maNguoiDung,
            maDonHang: parseInt(maDonHang),
            soSao: parseInt(soSao),
            noiDung,
            danhGiaSize
        });
        res.json({ success: true, message: 'Đánh giá sản phẩm thành công! Cảm ơn bạn đã đóng góp ý kiến.', reviewId });
    } catch (e) {
        res.status(400).json({ success: false, message: e.message });
    }
});

// API ĐẶC QUYỀN ADMIN (STAFF BỊ CHẶN)
router.post('/admin/user/role', requireAdmin, AdminController.doiVaiTroAPI);
router.post('/admin/coupon/delete', requireAdmin, AdminController.xoaCouponAPI);

// API DÙNG CHUNG ADMIN & NHÂN VIÊN KHO
router.post('/admin/product/toggle', requireAdminOrStaff, AdminController.toggleSanPhamAPI);
router.post('/admin/category/add', requireAdminOrStaff, AdminController.themDanhMucAPI);
router.post('/admin/category/edit', requireAdminOrStaff, AdminController.suaDanhMucAPI);
router.post('/admin/category/delete', requireAdminOrStaff, AdminController.xoaDanhMucAPI);

router.post('/admin/sku/update', requireAdminOrStaff, AdminController.capNhatSKUAPI);
router.post('/admin/order/update-status', requireAdminOrStaff, AdminController.capNhatTrangThaiDon);
router.post('/admin/exchange/approve', requireAdminOrStaff, AdminController.duyetDoiSize);
router.post('/admin/exchange/reject', requireAdminOrStaff, AdminController.tuChoiDoiSize);
router.post('/admin/exchange/complete', requireAdminOrStaff, AdminController.hoanTatDoiSize);

module.exports = router;
