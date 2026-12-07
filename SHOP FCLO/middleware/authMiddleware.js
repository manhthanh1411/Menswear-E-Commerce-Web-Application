// Middleware xác thực và phân quyền tài khoản

function requireLogin(req, res, next) {
    if (!req.session.user) {
        return res.redirect('/login?redirect=' + encodeURIComponent(req.originalUrl));
    }
    next();
}

function requireAdminOrStaff(req, res, next) {
    if (!req.session.user) {
        return res.redirect('/login?redirect=' + encodeURIComponent(req.originalUrl));
    }
    const role = req.session.user.vaiTro;
    if (role !== 'ADMIN' && role !== 'STAFF') {
        return res.status(403).send(`
            <div style="font-family: Arial, sans-serif; text-align: center; padding: 50px;">
                <h2 style="color: #b91c1c;">🚫 TRUY CẬP BỊ TỪ CHỐI (403 FORBIDDEN)</h2>
                <p>Khu vực này chỉ dành riêng cho <strong>Quản trị viên (Admin)</strong> và <strong>Nhân viên (Staff)</strong>.</p>
                <a href="/" style="color: #0f172a; text-decoration: underline;">Quay lại Trang chủ</a>
            </div>
        `);
    }
    next();
}

function requireAdmin(req, res, next) {
    if (!req.session.user || req.session.user.vaiTro !== 'ADMIN') {
        return res.status(403).send('Chức năng này chỉ dành riêng cho Admin tối cao!');
    }
    next();
}

module.exports = {
    requireLogin,
    requireAdminOrStaff,
    requireAdmin
};
