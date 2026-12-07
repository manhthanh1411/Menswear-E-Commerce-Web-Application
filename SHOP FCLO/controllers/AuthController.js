const UserDAO = require('../models/UserDAO');

class AuthController {
    /**
     * Giao diện Đăng nhập
     */
    static loginView(req, res) {
        if (req.session.user) return res.redirect('/');
        res.render('auth/login', {
            title: 'Đăng Nhập Tài Khoản',
            error: null,
            redirect: req.query.redirect || '/',
            user: null
        });
    }

    /**
     * Xử lý Đăng nhập
     */
    static async xuLyLogin(req, res) {
        try {
            const { email, matKhau, redirect } = req.body;
            const result = await UserDAO.dangNhap(email, matKhau);

            if (!result.success) {
                return res.render('auth/login', {
                    title: 'Đăng Nhập Tài Khoản',
                    error: result.message,
                    redirect: redirect || '/',
                    user: null
                });
            }

            // Lưu thông tin vào session
            req.session.user = result.user;

            if (result.user.vaiTro === 'ADMIN' || result.user.vaiTro === 'STAFF') {
                return res.redirect('/admin');
            }

            res.redirect(redirect || '/');
        } catch (error) {
            console.error('Lỗi đăng nhập:', error);
            res.render('auth/login', {
                title: 'Đăng Nhập',
                error: 'Lỗi máy chủ: ' + error.message,
                redirect: '/',
                user: null
            });
        }
    }

    /**
     * Giao diện Đăng ký
     */
    static registerView(req, res) {
        if (req.session.user) return res.redirect('/');
        res.render('auth/register', {
            title: 'Đăng Ký Tài Khoản Mới',
            error: null,
            user: null
        });
    }

    /**
     * Xử lý Đăng ký
     */
    static async xuLyRegister(req, res) {
        try {
            const { hoTen, email, matKhau, xacNhanMatKhau, soDienThoai, diaChi } = req.body;

            if (matKhau !== xacNhanMatKhau) {
                return res.render('auth/register', {
                    title: 'Đăng Ký Tài Khoản',
                    error: 'Mật khẩu xác nhận không khớp!',
                    user: null
                });
            }

            const result = await UserDAO.dangKy({ hoTen, email, matKhau, soDienThoai, diaChi });

            if (!result.success) {
                return res.render('auth/register', {
                    title: 'Đăng Ký Tài Khoản',
                    error: result.message,
                    user: null
                });
            }

            // Đăng nhập tự động sau khi đăng ký
            const loginRes = await UserDAO.dangNhap(email, matKhau);
            if (loginRes.success) {
                req.session.user = loginRes.user;
            }

            res.redirect('/');
        } catch (error) {
            console.error('Lỗi đăng ký:', error);
            res.render('auth/register', {
                title: 'Đăng Ký Tài Khoản',
                error: 'Lỗi: ' + error.message,
                user: null
            });
        }
    }

    /**
     * Đăng xuất
     */
    static logout(req, res) {
        req.session.destroy(() => {
            res.redirect('/');
        });
    }

    /**
     * Cập nhật thông tin cá nhân (Prompt 3)
     */
    static async capNhatThongTin(req, res) {
        try {
            if (!req.session.user) return res.status(401).json({ success: false, message: 'Chưa đăng nhập' });
            const { hoTen, soDienThoai, diaChi } = req.body;
            if (!hoTen || !soDienThoai) {
                return res.status(400).json({ success: false, message: 'Họ tên và số điện thoại không được để trống' });
            }
            await UserDAO.capNhatThongTin(req.session.user.maNguoiDung, { hoTen, soDienThoai, diaChi });
            
            // Đồng bộ dữ liệu trong session
            req.session.user.hoTen = hoTen;
            req.session.user.soDienThoai = soDienThoai;
            req.session.user.diaChi = diaChi;

            res.json({ success: true, message: 'Cập nhật thông tin cá nhân thành công!' });
        } catch (error) {
            res.status(500).json({ success: false, message: error.message });
        }
    }

    /**
     * Đổi mật khẩu tài khoản (Prompt 3)
     */
    static async doiMatKhau(req, res) {
        try {
            if (!req.session.user) return res.status(401).json({ success: false, message: 'Chưa đăng nhập' });
            const { matKhauCu, matKhauMoi, xacNhanMatKhauMoi } = req.body;
            if (!matKhauCu || !matKhauMoi) {
                return res.status(400).json({ success: false, message: 'Vui lòng nhập đầy đủ mật khẩu cũ và mới' });
            }
            if (matKhauMoi !== xacNhanMatKhauMoi) {
                return res.status(400).json({ success: false, message: 'Xác nhận mật khẩu mới không trùng khớp!' });
            }
            if (matKhauMoi.length < 6) {
                return res.status(400).json({ success: false, message: 'Mật khẩu mới phải có tối thiểu 6 ký tự!' });
            }

            const result = await UserDAO.doiMatKhau(req.session.user.maNguoiDung, matKhauCu, matKhauMoi);
            if (!result.success) {
                return res.status(400).json(result);
            }
            res.json(result);
        } catch (error) {
            res.status(500).json({ success: false, message: error.message });
        }
    }
}

module.exports = AuthController;
