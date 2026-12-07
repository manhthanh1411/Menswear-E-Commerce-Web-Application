const OrderDAO = require('../models/OrderDAO');
const CartDAO = require('../models/CartDAO');
const CouponDAO = require('../models/CouponDAO');
const UserDAO = require('../models/UserDAO');
const ReviewDAO = require('../models/ReviewDAO');

class OrderController {
    /**
     * Giao diện Đặt hàng (Checkout)
     */
    static async checkoutView(req, res) {
        try {
            if (!req.session.user) {
                return res.redirect('/login?redirect=/checkout');
            }

            const cart = await CartDAO.layGioHangCuaUser(req.session.user.maNguoiDung);
            if (!cart || cart.items.length === 0) {
                return res.redirect('/cart');
            }

            const userInfo = await UserDAO.findById(req.session.user.maNguoiDung);

            res.render('checkout', {
                title: 'Thanh Toán Đặt Hàng',
                cart,
                userInfo,
                user: req.session.user,
                error: null
            });
        } catch (error) {
            console.error('Lỗi tải trang checkout:', error);
            res.status(500).send('Lỗi máy chủ: ' + error.message);
        }
    }

    /**
     * API Kiểm tra mã giảm giá (Coupon)
     */
    static async kiemTraCouponAPI(req, res) {
        try {
            const { code, tongTienHang } = req.body;
            const result = await CouponDAO.kiemTraCoupon(code, tongTienHang);
            res.json(result);
        } catch (error) {
            res.status(500).json({ hopLe: false, message: error.message });
        }
    }

    /**
     * Xử lý Đặt hàng (Transaction + Lock SKU + Trừ kho)
     */
    static async xuLyDatHang(req, res) {
        try {
            if (!req.session.user) {
                return res.redirect('/login?redirect=/checkout');
            }

            const { hoTenNhan, soDienThoaiNhan, diaChiGiao, ghiChu, couponCode, phuongThucTT } = req.body;

            const orderResult = await OrderDAO.processOrder({
                maNguoiDung: req.session.user.maNguoiDung,
                hoTenNhan,
                soDienThoaiNhan,
                diaChiGiao,
                ghiChu,
                couponCode,
                phuongThucTT: phuongThucTT || 'COD'
            });

            // Nếu thanh toán VietQR -> Chuyển hướng sang trang quét mã QR
            if (orderResult.phuongThucTT === 'VIETQR') {
                return res.redirect(`/payment/vietqr/${orderResult.maDonHang}`);
            }

            // Nếu thanh toán COD -> Chuyển hướng sang trang hoàn tất
            res.redirect(`/order-success/${orderResult.maDonHang}`);
        } catch (error) {
            console.error('Lỗi khi đặt hàng:', error);
            // Render lại trang checkout kèm thông báo lỗi chi tiết (vd: hết hàng SKU)
            const cart = await CartDAO.layGioHangCuaUser(req.session.user.maNguoiDung);
            const userInfo = await UserDAO.findById(req.session.user.maNguoiDung);
            res.render('checkout', {
                title: 'Thanh Toán Đặt Hàng',
                cart,
                userInfo,
                user: req.session.user,
                error: error.message
            });
        }
    }

    /**
     * Giao diện Quét mã thanh toán VietQR
     */
    static async vietQRView(req, res) {
        try {
            const maDonHang = req.params.id;
            const donHang = await OrderDAO.layChiTietDonHang(maDonHang);

            if (!donHang) {
                return res.status(404).render('404', { title: 'Không tìm thấy đơn hàng' });
            }

            // Sinh dữ liệu VietQR
            const bankId = process.env.BANK_ID || 'MB';
            const accountNo = process.env.ACCOUNT_NO || '329669696';
            const accountName = process.env.ACCOUNT_NAME || 'NGUYEN MINH TUYEN';
            const amount = Math.round(donHang.thanhToanCuoi);
            const content = `DH${donHang.maDonHang}`;
            const qrUrl = `https://img.vietqr.io/image/${bankId}-${accountNo}-compact2.png?amount=${amount}&addInfo=${content}&accountName=${encodeURIComponent(accountName)}`;

            res.render('vietqr', {
                title: `Thanh Toán VietQR Đơn Hàng #${donHang.maDonHang}`,
                donHang,
                vietQR: { qrUrl, bankId, accountNo, accountName, amount, content },
                user: req.session.user || null
            });
        } catch (error) {
            console.error('Lỗi hiển thị VietQR:', error);
            res.status(500).send('Lỗi máy chủ: ' + error.message);
        }
    }

    /**
     * API Xác nhận đã chuyển khoản VietQR thành công (Mô phỏng Webhook Ngân hàng)
     */
    static async xacNhanVietQRAPI(req, res) {
        try {
            const { maDonHang } = req.body;
            const result = await OrderDAO.xacNhanThanhToanVietQR(maDonHang);
            res.json(result);
        } catch (error) {
            res.status(500).json({ success: false, message: error.message });
        }
    }

    /**
     * API Tự động thăm dò trạng thái thanh toán (Auto-polling mỗi 3s từ màn hình VietQR)
     */
    static async kiemTraTrangThaiThanhToanAPI(req, res) {
        try {
            const maDonHang = req.params.id;
            const donHang = await OrderDAO.layChiTietDonHang(maDonHang);

            if (!donHang) {
                return res.status(404).json({ success: false, message: 'Không tìm thấy đơn' });
            }

            const daThanhToan = (donHang.trangThaiTT === 'DA_THANH_TOAN' || donHang.trangThaiDon === 'DANG_DONG_GOI' || donHang.trangThaiDon === 'HOAN_THANH');

            res.json({
                success: true,
                maDonHang: donHang.maDonHang,
                trangThaiDon: donHang.trangThaiDon,
                trangThaiTT: donHang.trangThaiTT,
                daThanhToan
            });
        } catch (error) {
            res.status(500).json({ success: false, message: error.message });
        }
    }

    /**
     * Giao diện Đặt hàng thành công
     */
    static async orderSuccessView(req, res) {
        try {
            const maDonHang = req.params.id;
            const donHang = await OrderDAO.layChiTietDonHang(maDonHang);

            if (!donHang) {
                return res.redirect('/');
            }

            res.render('order_success', {
                title: 'Đặt Hàng Thành Công',
                donHang,
                user: req.session.user || null
            });
        } catch (error) {
            console.error('Lỗi trang thành công:', error);
            res.redirect('/');
        }
    }

    /**
     * Trang Thông tin tài khoản & Lịch sử đơn hàng của khách
     */
    static async profileView(req, res) {
        try {
            if (!req.session.user) {
                return res.redirect('/login');
            }

            const userInfo = await UserDAO.findById(req.session.user.maNguoiDung);
            const orders = await OrderDAO.layDanhSachDonHang({ maNguoiDung: req.session.user.maNguoiDung });

            res.render('profile', {
                title: 'Đơn Hàng Của Tôi',
                userInfo,
                orders,
                user: req.session.user
            });
        } catch (error) {
            console.error('Lỗi profile:', error);
            res.status(500).send('Lỗi máy chủ: ' + error.message);
        }
    }

    /**
     * Trang Chi tiết Đơn hàng của khách
     */
    static async orderDetailView(req, res) {
        try {
            if (!req.session.user) {
                return res.redirect('/login');
            }

            const maDonHang = req.params.id;
            const donHang = await OrderDAO.layChiTietDonHang(maDonHang);

            if (!donHang || (donHang.maNguoiDung !== req.session.user.maNguoiDung && req.session.user.vaiTro === 'CUSTOMER')) {
                return res.status(403).send('Bạn không có quyền xem đơn hàng này!');
            }

            const reviewedProductIds = await ReviewDAO.laySanPhamDaDanhGiaTheoDonHang(maDonHang);

            res.render('order_detail', {
                title: `Chi Tiết Đơn Hàng #${donHang.maDonHang}`,
                donHang,
                reviewedProductIds,
                user: req.session.user
            });
        } catch (error) {
            console.error('Lỗi tải chi tiết đơn hàng:', error);
            res.status(500).send('Lỗi máy chủ: ' + error.message);
        }
    }

    /**
     * Khách hàng bấm Hủy đơn (khi đơn chưa đóng gói)
     */
    static async huyDon(req, res) {
        try {
            if (!req.session.user) return res.redirect('/login');

            const { maDonHang, lyDo } = req.body;
            const donHang = await OrderDAO.layChiTietDonHang(maDonHang);

            if (!donHang || donHang.maNguoiDung !== req.session.user.maNguoiDung) {
                return res.status(403).json({ success: false, message: 'Không hợp lệ!' });
            }

            if (donHang.trangThaiDon !== 'CHO_XAC_NHAN' && donHang.trangThaiDon !== 'CHO_THANH_TOAN') {
                return res.status(400).json({ success: false, message: 'Đơn hàng đang được đóng gói hoặc vận chuyển, không thể tự hủy!' });
            }

            const result = await OrderDAO.capNhatTrangThaiDon(maDonHang, 'DA_HUY', lyDo || 'Khách tự hủy');
            res.json(result);
        } catch (error) {
            res.status(500).json({ success: false, message: error.message });
        }
    }
}

module.exports = OrderController;
