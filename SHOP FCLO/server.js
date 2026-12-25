 const express = require('express');
const path = require('path');
const session = require('express-session');
const cors = require('cors');
require('dotenv').config();

const { testConnection, pool } = require('./config/database');
const webRoutes = require('./routes/web');
const apiRoutes = require('./routes/api');

const app = express();
const PORT = process.env.PORT || 3000;

// Cấu hình Middleware cơ bản
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// Cấu hình Session
app.use(session({
    secret: process.env.SESSION_SECRET || 'fclo_secret_2026',
    resave: false,
    saveUninitialized: false,
    cookie: { maxAge: 24 * 60 * 60 * 1000 } // 1 ngày
}));

// Cấu hình View Engine EJS
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Middleware toàn cục: Cung cấp user và số lượng giỏ hàng cho mọi view EJS
app.use(async (req, res, next) => {
    res.locals.user = req.session.user || null;
    res.locals.cartCount = 0;

    if (req.session.user) {
        try {
            const [rows] = await pool.query(`
                SELECT SUM(ct.soLuong) AS total 
                FROM ChiTietGioHang ct
                JOIN GioHang gh ON ct.maGioHang = gh.maGioHang
                WHERE gh.maNguoiDung = ?
            `, [req.session.user.maNguoiDung]);
            res.locals.cartCount = rows[0].total || 0;
        } catch (e) {
            // bỏ qua nếu db chưa kết nối
        }
    }
    next();
});

// Gắn Routers
app.use('/', webRoutes);
app.use('/api', apiRoutes);

// Xử lý 404
app.use((req, res) => {
    res.status(404).render('404', {
        title: '404 - Không tìm thấy trang',
        user: req.session.user || null
    });
});

// Khởi chạy server và kiểm tra CSDL
app.listen(PORT, () => {
    console.log(`\n======================================================`);
    console.log(`🚀 SHOP FCLO MENSWEAR SERVER ĐANG CHẠY!`);
    console.log(`👉 Truy cập website: http://localhost:${PORT}`);
    console.log(`======================================================\n`);
    testConnection();
});
