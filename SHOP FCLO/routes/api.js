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
router.post('/chatbot', async (req, res) => {
    try {
        const { pool } = require('../config/database');
        const msg = (req.body.message || '').trim();
        const q = msg.toLowerCase();

        // 1. Tự động bắt chiều cao & cân nặng (VD: "1m72 65kg", "cao 170 nặng 62")
        const heightMatch = q.match(/(?:1m(\d{2})|(\d{3})\s*cm|cao\s*(\d{3}))/);
        const weightMatch = q.match(/(\d{2,3})\s*kg|nặng\s*(\d{2,3})/);
        if (heightMatch && weightMatch) {
            const hCm = heightMatch[1] ? parseInt('1' + heightMatch[1]) : parseInt(heightMatch[2] || heightMatch[3]);
            const wKg = parseInt(weightMatch[1] || weightMatch[2]);
            const bmi = (wKg / ((hCm / 100) ** 2)).toFixed(1);
            let size = 'M';
            if (wKg < 58 && hCm < 168) size = 'S';
            else if (wKg <= 66 && hCm <= 173) size = 'M';
            else if (wKg <= 75 && hCm <= 178) size = 'L';
            else if (wKg <= 85) size = 'XL';
            else size = 'XXL';
            return res.json({
                reply: `Với chiều cao <strong>${hCm}cm</strong>, cân nặng <strong>${wKg}kg</strong> (BMI: ${bmi}), bạn mặc chuẩn nhất là <span class="badge bg-warning text-dark fs-6">Size ${size}</span>. Bạn có thể bấm <a href="#" data-bs-toggle="modal" data-bs-target="#sizeAdvisorModal">Size Advisor</a> để chọn theo phom dáng Slimfit/Oversize!`
            });
        }

        // 2. Tra cứu đơn hàng thật của khách nếu đã đăng nhập
        if (q.includes('đơn hàng') || q.includes('tra cứu') || q.includes('vận đơn')) {
            if (!req.session.user) {
                return res.json({ reply: 'Bạn vui lòng <a href="/login">Đăng nhập</a> để tôi kiểm tra trạng thái đơn hàng gần nhất giúp bạn nhé!' });
            }
            const [orders] = await pool.query(
                'SELECT maDonHang, thanhToanCuoi, trangThaiDon FROM DonHang WHERE maNguoiDung = ? ORDER BY maDonHang DESC LIMIT 1',
                [req.session.user.maNguoiDung]
            );
            if (orders.length === 0) {
                return res.json({ reply: 'Bạn chưa có đơn hàng nào. Mời bạn dạo qua <a href="/products">Cửa hàng</a> nhé!' });
            }
            const o = orders[0];
            return res.json({
                reply: `Đơn hàng gần nhất của bạn là <a href="/order/${o.maDonHang}" class="fw-bold">#${o.maDonHang}</a> (${new Intl.NumberFormat('vi-VN').format(o.thanhToanCuoi)}đ) — Trạng thái: <span class="badge bg-primary">${o.trangThaiDon}</span>.`
            });
        }

        // 3. Hỏi sản phẩm đang giảm giá
        if (q.includes('giảm giá') || q.includes('khuyến mãi') || q.includes('sale')) {
            const [prods] = await pool.query(`
                SELECT sp.maSanPham, sp.tenSanPham, sp.hinhAnhChinh, sp.phanTramGiam, MIN(sku.giaBan) AS minGia
                FROM SanPham sp JOIN BienTheSanPham_SKU sku ON sp.maSanPham = sku.maSanPham
                WHERE sp.isAvailable = 1 AND sp.phanTramGiam > 0
                GROUP BY sp.maSanPham LIMIT 3
            `);
            if (prods.length > 0) {
                return res.json({ reply: 'Các mẫu đang có ưu đãi giảm giá cực tốt tại FCLO:', products: prods });
            }
        }

        // 4. Tìm kiếm sản phẩm thật từ Database theo từ khóa (polo, sơ mi, thun, quần, khoác...)
        const keywords = ['polo', 'sơ mi', 'thun', 'quần', 'kaki', 'tây', 'khoác', 'short', 'tracksuit', 'cafe'];
        const matchedKw = keywords.find(k => q.includes(k));
        if (matchedKw || q.includes('tìm') || q.includes('có áo') || q.includes('có quần') || q.includes('mẫu')) {
            const term = `%${matchedKw || ''}%`;
            const [prods] = await pool.query(`
                SELECT sp.maSanPham, sp.tenSanPham, sp.hinhAnhChinh, sp.phanTramGiam, MIN(sku.giaBan) AS minGia
                FROM SanPham sp JOIN BienTheSanPham_SKU sku ON sp.maSanPham = sku.maSanPham
                WHERE sp.isAvailable = 1 AND sp.tenSanPham LIKE ?
                GROUP BY sp.maSanPham ORDER BY sp.maSanPham DESC LIMIT 3
            `, [term]);
            if (prods.length > 0) {
                return res.json({ reply: `Tôi tìm thấy ${prods.length} sản phẩm phù hợp với nhu cầu của bạn:`, products: prods });
            }
        }

        // 5. Chính sách đổi size / ship / thanh toán
        if (q.includes('đổi')) {
            return res.json({ reply: 'FCLO hỗ trợ <strong>đổi size 2 chiều tận nhà trong 7 ngày</strong> miễn phí. Bạn vào mục <a href="/profile">Đơn hàng của tôi</a> để gửi yêu cầu nhé!' });
        }
        if (q.includes('ship') || q.includes('giao') || q.includes('qr') || q.includes('thanh toán')) {
            return res.json({ reply: 'FCLO <strong>miễn phí giao hàng</strong> đơn từ 500K, hỗ trợ COD (kiểm tra hàng trước) và quét mã <strong>VietQR</strong> tự động.' });
        }

        // 5b. Yêu cầu gặp nhân viên / tư vấn viên / liên hệ
        if (q.includes('nhân viên') || q.includes('tư vấn viên') || q.includes('người thật') || q.includes('liên hệ') || q.includes('hotline') || q.includes('zalo') || q.includes('admin')) {
            return res.json({
                reply: 'Để trò chuyện trực tiếp với nhân viên tư vấn của <strong>FCLO Menswear</strong>, bạn vui lòng liên hệ:<br>• 📞 Hotline: <strong>1900 6868</strong> (8:00 - 22:00)<br>• 📧 Email: <strong>hotro@fclo.vn</strong><br>Nhân viên sẽ hỗ trợ bạn ngay lập tức ạ!'
            });
        }

        // 6. Chào hỏi, cảm ơn & giao tiếp tự nhiên (alo, hi, hello, chào, ok, cảm ơn...)
        if (/^(alo|hi|hello|hey|chào|xin chào|shop ơi|ad ơi)/.test(q) || q === 'alo') {
            return res.json({ reply: 'Alo, <strong>FCLO Menswear</strong> nghe ạ! 👋 Bạn cần tìm áo quần, tư vấn size (VD: <em>1m72 65kg</em>) hay kiểm tra đơn hàng cứ nhắn mình nhé!' });
        }
        if (q.includes('cảm ơn') || q.includes('thank') || q === 'ok' || q === 'oke') {
            return res.json({ reply: 'Dạ không có gì ạ! Chúc bạn có trải nghiệm mua sắm thật ưng ý tại <strong>FCLO Menswear</strong> ✨' });
        }

        return res.json({
            reply: `Mình chưa hiểu rõ ý "<em>${msg.replace(/</g, '&lt;')}</em>" lắm 😅. Bạn thử nhắn:<br>• <strong>1m72 65kg mặc size gì</strong><br>• <strong>Tìm áo polo</strong> hoặc <strong>Sản phẩm giảm giá</strong><br>• <strong>Kiểm tra đơn hàng</strong>`
        });
    } catch (e) {
        res.status(500).json({ reply: 'Xin lỗi, hệ thống đang bận. Bạn vui lòng thử lại sau!' });
    }
});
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
