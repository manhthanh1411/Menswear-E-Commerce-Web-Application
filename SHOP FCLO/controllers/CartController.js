const CartDAO = require('../models/CartDAO');

class CartController {
    /**
     * Xem giỏ hàng
     */
    static async xemGioHang(req, res) {
        try {
            if (!req.session.user) {
                return res.redirect('/login?redirect=/cart');
            }

            const cart = await CartDAO.layGioHangCuaUser(req.session.user.maNguoiDung);

            res.render('cart', {
                title: 'Giỏ Hàng Của Bạn',
                cart,
                user: req.session.user
            });
        } catch (error) {
            console.error('Lỗi tải giỏ hàng:', error);
            res.status(500).send('Lỗi máy chủ khi tải giỏ hàng: ' + error.message);
        }
    }

    /**
     * API Thêm vào giỏ hàng
     */
    static async themVaoGio(req, res) {
        try {
            if (!req.session.user) {
                return res.status(401).json({ success: false, message: 'Vui lòng đăng nhập để thêm sản phẩm vào giỏ hàng!' });
            }

            const { maSKU, soLuong } = req.body;
            if (!maSKU) {
                return res.status(400).json({ success: false, message: 'Vui lòng chọn màu sắc và kích cỡ (SKU)!' });
            }

            const result = await CartDAO.themVaoGio(req.session.user.maNguoiDung, maSKU, soLuong || 1);
            res.json(result);
        } catch (error) {
            res.status(500).json({ success: false, message: error.message });
        }
    }

    /**
     * API Cập nhật số lượng
     */
    static async capNhatSoLuong(req, res) {
        try {
            if (!req.session.user) {
                return res.status(401).json({ success: false, message: 'Chưa đăng nhập' });
            }

            const { idChiTiet, soLuong } = req.body;
            const result = await CartDAO.capNhatSoLuong(idChiTiet, soLuong);
            res.json(result);
        } catch (error) {
            res.status(500).json({ success: false, message: error.message });
        }
    }

    /**
     * API Xóa khỏi giỏ hàng
     */
    static async xoaKhoiGio(req, res) {
        try {
            if (!req.session.user) {
                return res.status(401).json({ success: false, message: 'Chưa đăng nhập' });
            }

            const { idChiTiet } = req.body;
            await CartDAO.xoaKhoiGio(idChiTiet);
            res.json({ success: true, message: 'Đã xóa sản phẩm khỏi giỏ hàng!' });
        } catch (error) {
            res.status(500).json({ success: false, message: error.message });
        }
    }
}

module.exports = CartController;
