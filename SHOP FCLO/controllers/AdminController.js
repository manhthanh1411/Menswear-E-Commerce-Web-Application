const { pool } = require('../config/database');
const ProductSKUDAO = require('../models/ProductSKUDAO');
const CategoryDAO = require('../models/CategoryDAO');
const OrderDAO = require('../models/OrderDAO');
const ExchangeDAO = require('../models/ExchangeDAO');
const ExcelJS = require('exceljs');

class AdminController {
    /**
     * BẢNG ĐIỀU KHIỂN QUẢN TRỊ (DASHBOARD) - Hỗ trợ lọc theo thời gian (Prompt 4)
     */
    static async dashboard(req, res) {
        try {
            const mocThoiGian = req.query.mocThoiGian || 'all';
            const tuNgay = req.query.tuNgay || '';
            const denNgay = req.query.denNgay || '';

            let timeWhere = '1=1';
            let timeParams = [];

            if (mocThoiGian === 'today') {
                timeWhere = 'DATE(ngayDat) = CURDATE()';
            } else if (mocThoiGian === '7days') {
                timeWhere = 'ngayDat >= DATE_SUB(CURDATE(), INTERVAL 7 DAY)';
            } else if (mocThoiGian === 'this_month') {
                timeWhere = 'YEAR(ngayDat) = YEAR(CURDATE()) AND MONTH(ngayDat) = MONTH(CURDATE())';
            } else if (tuNgay && denNgay) {
                timeWhere = 'DATE(ngayDat) BETWEEN ? AND ?';
                timeParams = [tuNgay, denNgay];
            }

            // 1. Thống kê tổng doanh thu theo mốc thời gian lọc
            const [revRows] = await pool.query(`
                SELECT IFNULL(SUM(thanhToanCuoi), 0) AS tongDoanhThu 
                FROM DonHang 
                WHERE (${timeWhere}) AND (trangThaiDon = 'HOAN_THANH' OR trangThaiTT = 'DA_THANH_TOAN')
            `, timeParams);
            const tongDoanhThu = revRows[0].tongDoanhThu;

            // 2. Thống kê số lượng đơn theo trạng thái và thời gian lọc
            const [orderStats] = await pool.query(`
                SELECT 
                    COUNT(*) AS tongDon,
                    SUM(CASE WHEN trangThaiDon = 'CHO_XAC_NHAN' OR trangThaiDon = 'CHO_THANH_TOAN' THEN 1 ELSE 0 END) AS choXuLy,
                    SUM(CASE WHEN trangThaiDon = 'DANG_DONG_GOI' THEN 1 ELSE 0 END) AS dangDongGoi,
                    SUM(CASE WHEN trangThaiDon = 'DANG_GIAO' THEN 1 ELSE 0 END) AS dangGiao,
                    SUM(CASE WHEN trangThaiDon = 'HOAN_THANH' THEN 1 ELSE 0 END) AS hoanThanh,
                    SUM(CASE WHEN trangThaiDon = 'DA_HUY' THEN 1 ELSE 0 END) AS daHuy
                FROM DonHang
                WHERE ${timeWhere}
            `, timeParams);

            // 3. Thống kê sản phẩm và cảnh báo kho
            const [prodStats] = await pool.query(`SELECT COUNT(*) as tongSP FROM SanPham`);
            const [skuWarning] = await pool.query(`
                SELECT sku.*, sp.tenSanPham 
                FROM BienTheSanPham_SKU sku
                JOIN SanPham sp ON sku.maSanPham = sp.maSanPham
                WHERE sku.soLuongTon <= 15
                ORDER BY sku.soLuongTon ASC
                LIMIT 5
            `);

            // 4. Số yêu cầu đổi size đang chờ duyệt
            const [exchangeStats] = await pool.query(`
                SELECT COUNT(*) as choDuyetDoiSize FROM YeuCauDoiSize WHERE trangThai = 'CHO_DUYET'
            `);

            // 5. Đơn hàng gần đây
            const recentOrders = await OrderDAO.layDanhSachDonHang();

            res.render('admin/dashboard', {
                title: req.session.user.vaiTro === 'ADMIN' ? 'Admin Dashboard - Tổng Quan Quản Trị' : 'Staff Dashboard - Phân Hệ Nhân Viên Kho',
                tongDoanhThu,
                orderStats: orderStats[0],
                tongSP: prodStats[0].tongSP,
                skuWarning,
                choDuyetDoiSize: exchangeStats[0].choDuyetDoiSize,
                recentOrders: recentOrders.slice(0, 6),
                filter: { mocThoiGian, tuNgay, denNgay },
                user: req.session.user,
                activeTab: 'dashboard'
            });
        } catch (error) {
            console.error('Lỗi dashboard:', error);
            res.status(500).send('Lỗi máy chủ Admin: ' + error.message);
        }
    }

    /**
     * ĐẶC QUYỀN ADMIN: QUẢN LÝ TÀI KHOẢN & PHÂN QUYỀN (USE CASE 1.3)
     */
    static async danhSachTaiKhoan(req, res) {
        try {
            const [users] = await pool.query(`
                SELECT maNguoiDung, hoTen, email, soDienThoai, diaChi, vaiTro, ngayTao 
                FROM NguoiDung 
                ORDER BY FIELD(vaiTro, 'ADMIN', 'STAFF', 'CUSTOMER'), maNguoiDung DESC
            `);
            res.render('admin/users', {
                title: 'Quản Lý Tài Khoản & Phân Quyền',
                users,
                user: req.session.user,
                activeTab: 'users'
            });
        } catch (error) {
            res.status(500).send('Lỗi tải danh sách tài khoản: ' + error.message);
        }
    }

    /**
     * API Admin cập nhật vai trò người dùng (ADMIN, STAFF, CUSTOMER)
     */
    static async doiVaiTroAPI(req, res) {
        try {
            const { maNguoiDung, vaiTroMoi } = req.body;
            // Không cho phép tự giáng chức chính mình nếu chỉ có 1 admin
            if (req.session.user.maNguoiDung === parseInt(maNguoiDung) && vaiTroMoi !== 'ADMIN') {
                return res.status(400).json({ success: false, message: 'Bạn không thể tự hạ quyền của chính tài khoản đang đăng nhập!' });
            }

            await pool.query(`UPDATE NguoiDung SET vaiTro = ? WHERE maNguoiDung = ?`, [vaiTroMoi, maNguoiDung]);
            res.json({ success: true, message: `Đã cập nhật vai trò của tài khoản thành "${vaiTroMoi}"!` });
        } catch (error) {
            res.status(500).json({ success: false, message: error.message });
        }
    }

    /**
     * ĐẶC QUYỀN ADMIN: QUẢN LÝ MÃ GIẢM GIÁ (COUPONS & FLASH SALE - USE CASE 1.3)
     */
    static async danhSachCoupons(req, res) {
        try {
            const [coupons] = await pool.query(`SELECT * FROM MaGiamGia ORDER BY maCoupon DESC`);
            const [products] = await pool.query(`SELECT maSanPham, tenSanPham, phanTramGiam FROM SanPham ORDER BY maSanPham DESC`);
            res.render('admin/coupons', {
                title: 'Quản Lý Khuyến Mãi & Voucher',
                coupons,
                products,
                user: req.session.user,
                activeTab: 'coupons',
                error: null
            });
        } catch (error) {
            res.status(500).send('Lỗi tải danh sách voucher: ' + error.message);
        }
    }

    /**
     * Admin tạo mã giảm giá mới
     */
    static async themCoupon(req, res) {
        try {
            const { code, phanTramGiam, donToiThieu, hanSuDung, soLuotConLai } = req.body;
            await pool.query(`
                INSERT INTO MaGiamGia (code, phanTramGiam, donToiThieu, hanSuDung, soLuotConLai)
                VALUES (?, ?, ?, ?, ?)
            `, [code.toUpperCase().trim(), phanTramGiam, donToiThieu || 0, hanSuDung, soLuotConLai || 100]);
            res.redirect('/admin/coupons');
        } catch (error) {
            const [coupons] = await pool.query(`SELECT * FROM MaGiamGia ORDER BY maCoupon DESC`);
            res.render('admin/coupons', {
                title: 'Quản Lý Khuyến Mãi & Voucher',
                coupons,
                user: req.session.user,
                activeTab: 'coupons',
                error: 'Lỗi: ' + error.message
            });
        }
    }

    /**
     * Admin cập nhật % giảm giá trực tiếp trên từng sản phẩm (Hiển thị nhãn -XX% bên ngoài)
     */
    static async capNhatGiamGiaSanPham(req, res) {
        try {
            const { maSanPham, phanTramGiam } = req.body;
            const pct = Math.max(0, Math.min(90, parseInt(phanTramGiam) || 0));
            if (maSanPham === 'ALL') {
                await pool.query('UPDATE SanPham SET phanTramGiam = ?', [pct]);
            } else {
                await pool.query('UPDATE SanPham SET phanTramGiam = ? WHERE maSanPham = ?', [pct, maSanPham]);
            }
            res.redirect('/admin/coupons');
        } catch (error) {
            res.status(500).send('Lỗi cập nhật giảm giá sản phẩm: ' + error.message);
        }
    }

    /**
     * Admin xóa mã giảm giá
     */
    static async xoaCouponAPI(req, res) {
        try {
            const { maCoupon } = req.body;
            await pool.query(`DELETE FROM MaGiamGia WHERE maCoupon = ?`, [maCoupon]);
            res.json({ success: true, message: 'Đã xóa mã giảm giá thành công!' });
        } catch (error) {
            res.status(500).json({ success: false, message: error.message });
        }
    }

    /**
     * QUẢN LÝ SẢN PHẨM
     */
    static async danhSachSanPham(req, res) {
        try {
            const products = await ProductSKUDAO.layDanhSachSanPhamAdmin();
            const categories = await CategoryDAO.layTatCaDanhMuc();
            res.render('admin/products', {
                title: 'Quản Lý Sản Phẩm & Biến Thể',
                products,
                categories,
                user: req.session.user,
                activeTab: 'products'
            });
        } catch (error) {
            res.status(500).send('Lỗi tải danh sách sản phẩm: ' + error.message);
        }
    }

    /**
     * Giao diện thêm sản phẩm mới
     */
    static async themSanPhamView(req, res) {
        try {
            const categories = await CategoryDAO.layTatCaDanhMuc();
            res.render('admin/product_add', {
                title: 'Thêm Sản Phẩm Mới & Ma Trận SKU',
                categories,
                user: req.session.user,
                activeTab: 'products',
                error: null
            });
        } catch (error) {
            res.status(500).send('Lỗi: ' + error.message);
        }
    }

    /**
     * Xử lý Thêm Sản phẩm (Tích hợp Multer Upload ảnh & sinh ma trận SKU theo từng màu)
     */
    static async xuLyThemSanPham(req, res) {
        try {
            const { tenSanPham, maDanhMuc, thuongHieu, chatLieu, kieuDang, moTaChiTiet, mauSac, kichCo, giaBan, soLuongNhap } = req.body;

            // Xử lý các file ảnh được gửi lên (upload.any())
            const uploadedFiles = req.files || [];
            let hinhAnhChinh = 'https://images.unsplash.com/photo-1625910513413-7ec532f8fc71?auto=format&fit=crop&w=800&q=80';
            
            const fileMain = uploadedFiles.find(f => f.fieldname === 'hinhAnhChinh');
            if (fileMain) {
                hinhAnhChinh = '/uploads/' + fileMain.filename;
            }

            // Bản đồ lưu ảnh của từng màu sắc: { 'Đen': '/uploads/...', 'Trắng': '/uploads/...' }
            const colorImageMap = {};
            uploadedFiles.forEach(f => {
                if (f.fieldname.startsWith('hinhAnhMau_')) {
                    const colorName = f.fieldname.replace('hinhAnhMau_', '');
                    colorImageMap[colorName] = '/uploads/' + f.filename;
                }
            });

            // Nếu chưa có ảnh chính nhưng có ảnh của màu đầu tiên thì lấy làm ảnh chính
            const mauArr = Array.isArray(mauSac) ? mauSac : [mauSac];
            if (!fileMain && mauArr.length > 0 && colorImageMap[mauArr[0]]) {
                hinhAnhChinh = colorImageMap[mauArr[0]];
            }

            // Xử lý mảng màu sắc và kích cỡ
            const sizeArr = Array.isArray(kichCo) ? kichCo : [kichCo];
            const gia = parseFloat(giaBan) || 299000;
            const ton = parseInt(soLuongNhap) || 20;

            // Tạo danh sách SKU biến thể tự động
            const danhSachSKU = [];
            const slug = tenSanPham.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 8);

            for (const m of mauArr) {
                // Ảnh của SKU này là ảnh upload riêng cho màu m, nếu không có thì lấy ảnh chính
                const anhCuaMau = colorImageMap[m] || hinhAnhChinh;
                for (const s of sizeArr) {
                    const skuCode = `FCLO-${slug.toUpperCase()}-${m.toUpperCase()}-${s}`;
                    danhSachSKU.push({
                        maVachSKU: skuCode,
                        mauSac: m,
                        kichCo: s,
                        giaBan: gia,
                        soLuongTon: ton,
                        hinhAnhMau: anhCuaMau
                    });
                }
            }

            await ProductSKUDAO.themSanPhamMoi({
                tenSanPham,
                maDanhMuc,
                thuongHieu: thuongHieu || 'FCLO Menswear',
                chatLieu,
                kieuDang,
                moTaChiTiet,
                hinhAnhChinh
            }, danhSachSKU);

            res.redirect('/admin/products');
        } catch (error) {
            console.error('Lỗi thêm sản phẩm:', error);
            const categories = await CategoryDAO.layTatCaDanhMuc();
            res.render('admin/product_add', {
                title: 'Thêm Sản Phẩm Mới',
                categories,
                user: req.session.user,
                activeTab: 'products',
                error: error.message
            });
        }
    }

    /**
     * Giao diện chỉnh sửa sản phẩm (Edit Product)
     */
    static async suaSanPhamView(req, res) {
        try {
            const maSanPham = req.params.id;
            const sanPham = await ProductSKUDAO.layChiTietSanPham(maSanPham);
            const categories = await CategoryDAO.layTatCaDanhMuc();

            if (!sanPham) {
                return res.status(404).send('Không tìm thấy sản phẩm');
            }

            res.render('admin/product_edit', {
                title: `Chỉnh Sửa Sản Phẩm: ${sanPham.tenSanPham}`,
                sanPham,
                categories,
                user: req.session.user,
                activeTab: 'products',
                error: null
            });
        } catch (error) {
            res.status(500).send('Lỗi tải trang sửa sản phẩm: ' + error.message);
        }
    }

    /**
     * Xử lý Cập nhật sản phẩm & Cập nhật ảnh theo từng màu cho các biến thể SKU
     */
    static async xuLySuaSanPham(req, res) {
        try {
            const maSanPham = req.params.id;
            const { maDanhMuc, tenSanPham, thuongHieu, chatLieu, kieuDang, moTaChiTiet, skuIds, skuPrices, skuStocks } = req.body;

            // Xử lý các file upload (upload.any())
            const uploadedFiles = req.files || [];
            let hinhAnhChinh = null;
            const fileMain = uploadedFiles.find(f => f.fieldname === 'hinhAnhChinh');
            if (fileMain) {
                hinhAnhChinh = '/uploads/' + fileMain.filename;
            }

            // 1. Cập nhật thông tin chung sản phẩm
            await ProductSKUDAO.capNhatThongTinSanPham(maSanPham, {
                maDanhMuc,
                tenSanPham,
                thuongHieu,
                chatLieu,
                kieuDang,
                moTaChiTiet,
                hinhAnhChinh
            });

            // 2. Cập nhật ảnh riêng theo từng màu sắc nếu có upload file mới (dùng index để tránh lỗi dấu cách/tiếng Việt)
            const oldArr = req.body.oldColorNames ? (Array.isArray(req.body.oldColorNames) ? req.body.oldColorNames : [req.body.oldColorNames]) : [];
            const newArr = req.body.newColorNames ? (Array.isArray(req.body.newColorNames) ? req.body.newColorNames : [req.body.newColorNames]) : [];

            for (const file of uploadedFiles) {
                if (file.fieldname.startsWith('hinhAnhMau_')) {
                    const idx = parseInt(file.fieldname.replace('hinhAnhMau_', ''), 10);
                    const targetColor = !isNaN(idx) && oldArr[idx] ? oldArr[idx].trim() : file.fieldname.replace('hinhAnhMau_', '');
                    const colorImagePath = '/uploads/' + file.filename;
                    await pool.query(
                        'UPDATE BienTheSanPham_SKU SET hinhAnhMau = ? WHERE maSanPham = ? AND mauSac = ?',
                        [colorImagePath, maSanPham, targetColor]
                    );
                }
            }

            // 2b. Cập nhật tên màu nếu quản trị viên sửa tên màu hiện có
            for (let i = 0; i < oldArr.length; i++) {
                const oldC = (oldArr[i] || '').trim();
                const newC = (newArr[i] || '').trim();
                if (oldC && newC && oldC !== newC) {
                    await pool.query(
                        'UPDATE BienTheSanPham_SKU SET mauSac = ? WHERE maSanPham = ? AND mauSac = ?',
                        [newC, maSanPham, oldC]
                    );
                }
            }

            // Nếu có upload ảnh đại diện chính mới, cập nhật cho các SKU chưa có ảnh riêng
            if (hinhAnhChinh) {
                await pool.query(
                    'UPDATE BienTheSanPham_SKU SET hinhAnhMau = ? WHERE maSanPham = ? AND (hinhAnhMau IS NULL OR hinhAnhMau = "")',
                    [hinhAnhChinh, maSanPham]
                );
            }

            // 3. Cập nhật giá và tồn kho từng SKU con
            if (skuIds) {
                const idArr = Array.isArray(skuIds) ? skuIds : [skuIds];
                const priceArr = Array.isArray(skuPrices) ? skuPrices : [skuPrices];
                const stockArr = Array.isArray(skuStocks) ? skuStocks : [skuStocks];

                const danhSachSKU = idArr.map((id, idx) => ({
                    maSKU: id,
                    giaBan: parseFloat(priceArr[idx]) || 0,
                    soLuongTon: parseInt(stockArr[idx]) || 0
                }));

                await ProductSKUDAO.capNhatNhieuSKU(danhSachSKU);
            }

            // 4. Thêm màu sắc mới & ảnh riêng cho màu đó nếu quản trị viên nhập thêm
            const { newColorName, newColorSizes, newColorPrice, newColorStock } = req.body;
            if (newColorName && newColorName.trim() !== '') {
                const colorClean = newColorName.trim();
                const fileNewColor = uploadedFiles.find(f => f.fieldname === 'newColorImage');
                let newColorImgPath = hinhAnhChinh;
                if (fileNewColor) {
                    newColorImgPath = '/uploads/' + fileNewColor.filename;
                } else if (!newColorImgPath) {
                    const [spRow] = await pool.query('SELECT hinhAnhChinh FROM SanPham WHERE maSanPham = ?', [maSanPham]);
                    newColorImgPath = spRow.length > 0 ? spRow[0].hinhAnhChinh : '';
                }

                const sizeList = newColorSizes ? (Array.isArray(newColorSizes) ? newColorSizes : [newColorSizes]) : ['M', 'L'];
                const giaMoi = parseFloat(newColorPrice) || 299000;
                const tonMoi = parseInt(newColorStock) || 20;
                const slug = (tenSanPham || 'SP').toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 6).toUpperCase();
                const colorCode = colorClean.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-zA-Z0-9]/g, '').toUpperCase().slice(0, 5);

                for (const sz of sizeList) {
                    const skuCode = `FCLO-${slug}-${colorCode}-${sz}-${Math.floor(Math.random() * 90 + 10)}`;
                    await pool.query(
                        `INSERT INTO BienTheSanPham_SKU (maSanPham, maVachSKU, mauSac, kichCo, giaBan, soLuongTon, hinhAnhMau) VALUES (?, ?, ?, ?, ?, ?, ?)`,
                        [maSanPham, skuCode, colorClean, sz, giaMoi, tonMoi, newColorImgPath]
                    );
                }
            }

            res.redirect('/admin/products');
        } catch (error) {
            console.error('Lỗi cập nhật sản phẩm:', error);
            res.status(500).send('Lỗi cập nhật: ' + error.message);
        }
    }

    /**
     * API Bật / Tắt trạng thái hiển thị sản phẩm (Ẩn / Hiện)
     */
    static async toggleSanPhamAPI(req, res) {
        try {
            const { maSanPham } = req.body;
            await ProductSKUDAO.toggleTrangThaiSanPham(maSanPham);
            res.json({ success: true, message: 'Đã thay đổi trạng thái hiển thị sản phẩm!' });
        } catch (error) {
            res.status(500).json({ success: false, message: error.message });
        }
    }

    /**
     * QUẢN LÝ DANH MỤC THỜI TRANG (CATEGORIES CRUD)
     */
    static async danhSachDanhMuc(req, res) {
        try {
            const categories = await CategoryDAO.layTatCaDanhMuc();
            res.render('admin/categories', {
                title: 'Quản Lý Danh Mục Thời Trang Nam',
                categories,
                user: req.session.user,
                activeTab: 'categories',
                error: null
            });
        } catch (error) {
            res.status(500).send('Lỗi tải danh mục: ' + error.message);
        }
    }

    static async themDanhMucAPI(req, res) {
        try {
            const { tenDanhMuc, moTa } = req.body;
            if (!tenDanhMuc || !tenDanhMuc.trim()) {
                return res.status(400).json({ success: false, message: 'Vui lòng nhập tên danh mục!' });
            }
            await CategoryDAO.themDanhMuc(tenDanhMuc.trim(), moTa);
            res.json({ success: true, message: 'Thêm danh mục mới thành công!' });
        } catch (error) {
            res.status(500).json({ success: false, message: error.message });
        }
    }

    static async suaDanhMucAPI(req, res) {
        try {
            const { maDanhMuc, tenDanhMuc, moTa } = req.body;
            await CategoryDAO.capNhatDanhMuc(maDanhMuc, tenDanhMuc.trim(), moTa);
            res.json({ success: true, message: 'Cập nhật danh mục thành công!' });
        } catch (error) {
            res.status(500).json({ success: false, message: error.message });
        }
    }

    static async xoaDanhMucAPI(req, res) {
        try {
            const { maDanhMuc } = req.body;
            const result = await CategoryDAO.xoaDanhMuc(maDanhMuc);
            res.json(result);
        } catch (error) {
            res.status(500).json({ success: false, message: error.message });
        }
    }

    /**
     * QUẢN LÝ TỒN KHO BIẾN THỂ SKU
     */
    static async quanLyKhoSKU(req, res) {
        try {
            const [skuList] = await pool.query(`
                SELECT sku.*, sp.tenSanPham, dm.tenDanhMuc
                FROM BienTheSanPham_SKU sku
                JOIN SanPham sp ON sku.maSanPham = sp.maSanPham
                JOIN DanhMuc dm ON sp.maDanhMuc = dm.maDanhMuc
                ORDER BY sku.soLuongTon ASC, sp.maSanPham DESC
            `);

            res.render('admin/inventory', {
                title: 'Quản Lý Kho Biến Thể SKU',
                skuList,
                user: req.session.user,
                activeTab: 'inventory'
            });
        } catch (error) {
            res.status(500).send('Lỗi kho: ' + error.message);
        }
    }

    /**
     * Cập nhật nhanh số lượng tồn kho & giá của 1 SKU
     */
    static async capNhatSKUAPI(req, res) {
        try {
            const { maSKU, giaBan, soLuongTon } = req.body;
            await ProductSKUDAO.capNhatSKU(maSKU, giaBan, soLuongTon);
            res.json({ success: true, message: 'Đã cập nhật SKU thành công!' });
        } catch (error) {
            res.status(500).json({ success: false, message: error.message });
        }
    }

    /**
     * QUẢN LÝ ĐƠN HÀNG (SƠ ĐỒ HOẠT ĐỘNG 2.5)
     */
    static async danhSachDonHang(req, res) {
        try {
            const { trangThai, search } = req.query;
            const orders = await OrderDAO.layDanhSachDonHang({ trangThai, search });

            res.render('admin/orders', {
                title: 'Xử Lý Đơn Hàng & Vận Đơn',
                orders,
                query: req.query,
                user: req.session.user,
                activeTab: 'orders'
            });
        } catch (error) {
            res.status(500).send('Lỗi đơn hàng: ' + error.message);
        }
    }

    /**
     * Cập nhật trạng thái đơn hàng (Có hoàn kho nếu Hủy)
     */
    static async capNhatTrangThaiDon(req, res) {
        try {
            const { maDonHang, trangThaiMoi, lyDoHuy } = req.body;
            const result = await OrderDAO.capNhatTrangThaiDon(maDonHang, trangThaiMoi, lyDoHuy);
            res.json(result);
        } catch (error) {
            res.status(500).json({ success: false, message: error.message });
        }
    }

    /**
     * XUẤT PHIẾU NHẶT HÀNG (PICK-LIST THEO SIZE/MÀU)
     */
    static async inPhieuNhatHang(req, res) {
        try {
            const maDonHang = req.params.id;
            const donHang = await OrderDAO.xuatPhieuNhatHang(maDonHang);

            if (!donHang) {
                return res.status(404).send('Không tìm thấy đơn hàng!');
            }

            res.render('admin/pick_list', {
                title: `Phiếu Nhặt Hàng SKU - Đơn #${donHang.maDonHang}`,
                donHang,
                user: req.session.user
            });
        } catch (error) {
            res.status(500).send('Lỗi phiếu nhặt hàng: ' + error.message);
        }
    }

    /**
     * QUY TRÌNH DUYỆT ĐỔI SIZE 2 CHIỀU (STATE MACHINE 5.2)
     */
    static async danhSachDoiSize(req, res) {
        try {
            const { trangThai } = req.query;
            const exchanges = await ExchangeDAO.layDanhSachYeuCau({ trangThai });

            res.render('admin/exchanges', {
                title: 'Xử Lý Yêu Cầu Đổi Size 2 Chiều',
                exchanges,
                query: req.query,
                user: req.session.user,
                activeTab: 'exchanges'
            });
        } catch (error) {
            res.status(500).send('Lỗi đổi size: ' + error.message);
        }
    }

    static async duyetDoiSize(req, res) {
        try {
            const { maYeuCau } = req.body;
            const result = await ExchangeDAO.duyetYeuCau(maYeuCau);
            res.json(result);
        } catch (error) {
            res.status(500).json({ success: false, message: error.message });
        }
    }

    static async tuChoiDoiSize(req, res) {
        try {
            const { maYeuCau, lyDoTuChoi } = req.body;
            const result = await ExchangeDAO.tuChoiYeuCau(maYeuCau, lyDoTuChoi);
            res.json(result);
        } catch (error) {
            res.status(500).json({ success: false, message: error.message });
        }
    }

    static async hoanTatDoiSize(req, res) {
        try {
            const { maYeuCau } = req.body;
            const result = await ExchangeDAO.hoanTatDoiSize(maYeuCau);
            res.json(result);
        } catch (error) {
            res.status(500).json({ success: false, message: error.message });
        }
    }

    /**
     * Xuất báo cáo Doanh thu & Chi tiết SKU ra file Excel (.xlsx) chuẩn chỉnh (Prompt 4)
     */
    static async xuatBaoCaoExcel(req, res) {
        try {
            const { mocThoiGian = 'all', tuNgay, denNgay } = req.query;
            const data = await OrderDAO.layBaoCaoDoanhThuChiTiet({ mocThoiGian, tuNgay, denNgay });

            const workbook = new ExcelJS.Workbook();
            workbook.creator = 'FCLO Menswear System';
            workbook.lastModifiedBy = req.session.user ? req.session.user.hoTen : 'Admin';
            workbook.created = new Date();

            let timeLabel = 'Tất cả thời gian';
            if (mocThoiGian === 'today') timeLabel = 'Hôm nay';
            else if (mocThoiGian === '7days') timeLabel = '7 ngày qua';
            else if (mocThoiGian === 'this_month') timeLabel = 'Tháng này';
            else if (tuNgay && denNgay) timeLabel = `Từ ${tuNgay} đến ${denNgay}`;

            // ==========================================
            // SHEET 1: TỔNG HỢP ĐƠN HÀNG & DÒNG TIỀN
            // ==========================================
            const sheet1 = workbook.addWorksheet('Tổng hợp Đơn hàng', {
                views: [{ showGridLines: true }]
            });

            // Tiêu đề lớn
            sheet1.mergeCells('A1:L1');
            const titleRow1 = sheet1.getCell('A1');
            titleRow1.value = 'BÁO CÁO DOANH THU & DÒNG TIỀN - FCLO MENSWEAR';
            titleRow1.font = { name: 'Arial', size: 16, bold: true, color: { argb: 'FFFFFFFF' } };
            titleRow1.alignment = { vertical: 'middle', horizontal: 'center' };
            titleRow1.fill = {
                type: 'pattern',
                pattern: 'solid',
                fgColor: { argb: 'FF1E293B' } // Dark Navy
            };
            sheet1.getRow(1).height = 35;

            // Thông tin báo cáo
            sheet1.mergeCells('A2:L2');
            const subRow1 = sheet1.getCell('A2');
            subRow1.value = `Thời gian xuất: ${new Date().toLocaleString('vi-VN')} | Kỳ báo cáo: ${timeLabel} | Người xuất: ${req.session.user ? req.session.user.hoTen : 'Admin'}`;
            subRow1.font = { name: 'Arial', size: 10, italic: true, color: { argb: 'FF475569' } };
            subRow1.alignment = { vertical: 'middle', horizontal: 'center' };
            sheet1.getRow(2).height = 22;

            // Header columns
            sheet1.getRow(4).values = [
                'Mã Đơn', 'Ngày Đặt', 'Khách Hàng', 'SĐT Nhận', 'Địa Chỉ Giao',
                'Phương Thức TT', 'Trạng Thái Đơn', 'Trạng Thái TT', 'Voucher',
                'Tiền Hàng (VNĐ)', 'Giảm Giá (VNĐ)', 'Thực Thu (VNĐ)'
            ];
            sheet1.getRow(4).height = 28;
            sheet1.getRow(4).font = { name: 'Arial', size: 10, bold: true, color: { argb: 'FFFFFFFF' } };
            sheet1.getRow(4).alignment = { vertical: 'middle', horizontal: 'center' };
            sheet1.getRow(4).eachCell(cell => {
                cell.fill = {
                    type: 'pattern',
                    pattern: 'solid',
                    fgColor: { argb: 'FF334155' }
                };
                cell.border = {
                    top: { style: 'thin' },
                    left: { style: 'thin' },
                    bottom: { style: 'thin' },
                    right: { style: 'thin' }
                };
            });

            // Đổ dữ liệu các đơn hàng
            let currentRow = 5;
            data.orders.forEach(order => {
                const row = sheet1.getRow(currentRow);
                row.values = [
                    order.maDonHang,
                    new Date(order.ngayDat).toLocaleString('vi-VN'),
                    order.hoTenNhan,
                    order.soDienThoaiNhan,
                    order.diaChiGiao,
                    order.phuongThucTT,
                    order.trangThaiDon,
                    order.trangThaiTT,
                    order.maVoucherCode,
                    parseFloat(order.tongTienHang || 0),
                    parseFloat(order.tienGiamGia || 0),
                    parseFloat(order.thanhToanCuoi || 0)
                ];

                row.getCell(1).alignment = { horizontal: 'center' };
                row.getCell(2).alignment = { horizontal: 'center' };
                row.getCell(4).alignment = { horizontal: 'center' };
                row.getCell(6).alignment = { horizontal: 'center' };
                row.getCell(7).alignment = { horizontal: 'center' };
                row.getCell(8).alignment = { horizontal: 'center' };
                row.getCell(9).alignment = { horizontal: 'center' };

                row.getCell(10).numFmt = '#,##0';
                row.getCell(11).numFmt = '#,##0';
                row.getCell(12).numFmt = '#,##0';

                row.eachCell(cell => {
                    cell.border = {
                        top: { style: 'thin', color: { argb: 'FFE2E8F0' } },
                        left: { style: 'thin', color: { argb: 'FFE2E8F0' } },
                        bottom: { style: 'thin', color: { argb: 'FFE2E8F0' } },
                        right: { style: 'thin', color: { argb: 'FFE2E8F0' } }
                    };
                });
                currentRow++;
            });

            // Dòng Tổng cộng Sheet 1
            const sumRow1 = sheet1.getRow(currentRow);
            sumRow1.values = [
                'TỔNG CỘNG', '', '', '', '', '', '', '', '',
                data.summary.tongTienHang,
                data.summary.tongTienGiamGia,
                data.summary.tongDoanhThuThucNhan
            ];
            sheet1.mergeCells(`A${currentRow}:I${currentRow}`);
            sumRow1.height = 25;
            sumRow1.font = { name: 'Arial', size: 10, bold: true };
            sumRow1.alignment = { vertical: 'middle' };
            sumRow1.getCell(1).alignment = { horizontal: 'center', vertical: 'middle' };
            sumRow1.getCell(10).numFmt = '#,##0';
            sumRow1.getCell(11).numFmt = '#,##0';
            sumRow1.getCell(12).numFmt = '#,##0';
            sumRow1.eachCell(cell => {
                cell.fill = {
                    type: 'pattern',
                    pattern: 'solid',
                    fgColor: { argb: 'FFF1F5F9' }
                };
                cell.border = {
                    top: { style: 'medium' },
                    bottom: { style: 'double' }
                };
            });

            sheet1.columns = [
                { width: 12 }, { width: 20 }, { width: 22 }, { width: 16 }, { width: 35 },
                { width: 16 }, { width: 18 }, { width: 18 }, { width: 16 }, { width: 18 },
                { width: 18 }, { width: 18 }
            ];

            // ==========================================
            // SHEET 2: CHI TIẾT SKU XUẤT BÁN
            // ==========================================
            const sheet2 = workbook.addWorksheet('Chi tiết SKU Xuất bán', {
                views: [{ showGridLines: true }]
            });

            sheet2.mergeCells('A1:K1');
            const titleRow2 = sheet2.getCell('A1');
            titleRow2.value = 'CHI TIẾT MẶT HÀNG SKU XUẤT BÁN THEO ĐƠN - FCLO MENSWEAR';
            titleRow2.font = { name: 'Arial', size: 16, bold: true, color: { argb: 'FFFFFFFF' } };
            titleRow2.alignment = { vertical: 'middle', horizontal: 'center' };
            titleRow2.fill = {
                type: 'pattern',
                pattern: 'solid',
                fgColor: { argb: 'FF0F172A' }
            };
            sheet2.getRow(1).height = 35;

            sheet2.mergeCells('A2:K2');
            const subRow2 = sheet2.getCell('A2');
            subRow2.value = `Thời gian xuất: ${new Date().toLocaleString('vi-VN')} | Tổng số SKU đã bán: ${data.summary.tongSoSKUBan}`;
            subRow2.font = { name: 'Arial', size: 10, italic: true, color: { argb: 'FF475569' } };
            subRow2.alignment = { vertical: 'middle', horizontal: 'center' };
            sheet2.getRow(2).height = 22;

            sheet2.getRow(4).values = [
                'Mã Đơn', 'Ngày Đặt', 'Mã Vạch SKU', 'Tên Sản Phẩm', 'Kiểu Dáng',
                'Màu Sắc', 'Kích Cỡ', 'Số Lượng', 'Đơn Giá (VNĐ)', 'Thành Tiền (VNĐ)', 'Trạng Thái Đơn'
            ];
            sheet2.getRow(4).height = 28;
            sheet2.getRow(4).font = { name: 'Arial', size: 10, bold: true, color: { argb: 'FFFFFFFF' } };
            sheet2.getRow(4).alignment = { vertical: 'middle', horizontal: 'center' };
            sheet2.getRow(4).eachCell(cell => {
                cell.fill = {
                    type: 'pattern',
                    pattern: 'solid',
                    fgColor: { argb: 'FF334155' }
                };
                cell.border = {
                    top: { style: 'thin' },
                    left: { style: 'thin' },
                    bottom: { style: 'thin' },
                    right: { style: 'thin' }
                };
            });

            let currentItemRow = 5;
            let sumItemThanhTien = 0;
            data.items.forEach(it => {
                const row = sheet2.getRow(currentItemRow);
                sumItemThanhTien += parseFloat(it.thanhTien || 0);

                row.values = [
                    it.maDonHang,
                    new Date(it.ngayDat).toLocaleDateString('vi-VN'),
                    it.maVachSKU,
                    it.tenSanPham,
                    it.kieuDang,
                    it.mauSac,
                    it.kichCo,
                    it.soLuong,
                    parseFloat(it.donGiaLucMua || 0),
                    parseFloat(it.thanhTien || 0),
                    it.trangThaiDon
                ];

                row.getCell(1).alignment = { horizontal: 'center' };
                row.getCell(2).alignment = { horizontal: 'center' };
                row.getCell(3).alignment = { horizontal: 'center' };
                row.getCell(6).alignment = { horizontal: 'center' };
                row.getCell(7).alignment = { horizontal: 'center' };
                row.getCell(8).alignment = { horizontal: 'center' };
                row.getCell(11).alignment = { horizontal: 'center' };

                row.getCell(9).numFmt = '#,##0';
                row.getCell(10).numFmt = '#,##0';

                row.eachCell(cell => {
                    cell.border = {
                        top: { style: 'thin', color: { argb: 'FFE2E8F0' } },
                        left: { style: 'thin', color: { argb: 'FFE2E8F0' } },
                        bottom: { style: 'thin', color: { argb: 'FFE2E8F0' } },
                        right: { style: 'thin', color: { argb: 'FFE2E8F0' } }
                    };
                });
                currentItemRow++;
            });

            // Tổng cộng Sheet 2
            const sumRow2 = sheet2.getRow(currentItemRow);
            sumRow2.values = [
                'TỔNG CỘNG', '', '', '', '', '', '',
                data.summary.tongSoSKUBan,
                '',
                sumItemThanhTien,
                ''
            ];
            sheet2.mergeCells(`A${currentItemRow}:G${currentItemRow}`);
            sumRow2.height = 25;
            sumRow2.font = { name: 'Arial', size: 10, bold: true };
            sumRow2.getCell(1).alignment = { horizontal: 'center', vertical: 'middle' };
            sumRow2.getCell(8).alignment = { horizontal: 'center', vertical: 'middle' };
            sumRow2.getCell(10).numFmt = '#,##0';
            sumRow2.eachCell(cell => {
                cell.fill = {
                    type: 'pattern',
                    pattern: 'solid',
                    fgColor: { argb: 'FFF1F5F9' }
                };
                cell.border = {
                    top: { style: 'medium' },
                    bottom: { style: 'double' }
                };
            });

            sheet2.columns = [
                { width: 12 }, { width: 16 }, { width: 22 }, { width: 30 }, { width: 16 },
                { width: 14 }, { width: 10 }, { width: 12 }, { width: 16 }, { width: 18 },
                { width: 18 }
            ];

            // Gửi file về client
            res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
            res.setHeader('Content-Disposition', `attachment; filename=BaoCaoDoanhThu_FCLO_${Date.now()}.xlsx`);

            await workbook.xlsx.write(res);
            res.end();
        } catch (error) {
            console.error('Lỗi xuất báo cáo Excel:', error);
            res.status(500).send('Lỗi khi xuất file Excel: ' + error.message);
        }
    }

    /**
     * TRANG CHUYÊN SÂU: BÁO CÁO THỐNG KÊ CHI TIẾT (BẢNG BIỂU & BIỂU ĐỒ SƠ ĐỒ)
     */
    static async trangBaoCaoThongKe(req, res) {
        try {
            const mocThoiGian = req.query.mocThoiGian || '30days';
            const tuNgay = req.query.tuNgay || '';
            const denNgay = req.query.denNgay || '';

            let timeWhere = '1=1';
            let timeParams = [];

            if (mocThoiGian === 'today') {
                timeWhere = 'DATE(dh.ngayDat) = CURDATE()';
            } else if (mocThoiGian === '7days') {
                timeWhere = 'dh.ngayDat >= DATE_SUB(CURDATE(), INTERVAL 7 DAY)';
            } else if (mocThoiGian === '30days') {
                timeWhere = 'dh.ngayDat >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)';
            } else if (mocThoiGian === 'this_month') {
                timeWhere = 'YEAR(dh.ngayDat) = YEAR(CURDATE()) AND MONTH(dh.ngayDat) = MONTH(CURDATE())';
            } else if (mocThoiGian === 'this_year') {
                timeWhere = 'YEAR(dh.ngayDat) = YEAR(CURDATE())';
            } else if (tuNgay && denNgay) {
                timeWhere = 'DATE(dh.ngayDat) BETWEEN ? AND ?';
                timeParams = [tuNgay, denNgay];
            }

            // 1. Tổng quan số liệu (KPIs)
            const [kpiRows] = await pool.query(`
                SELECT 
                    COUNT(*) as tongDon,
                    IFNULL(SUM(CASE WHEN dh.trangThaiDon = 'HOAN_THANH' OR dh.trangThaiTT = 'DA_THANH_TOAN' THEN dh.thanhToanCuoi ELSE 0 END), 0) as tongDoanhThu,
                    IFNULL(SUM(CASE WHEN dh.trangThaiDon = 'HOAN_THANH' THEN 1 ELSE 0 END), 0) as donThanhCong,
                    IFNULL(SUM(CASE WHEN dh.trangThaiDon = 'DA_HUY' THEN 1 ELSE 0 END), 0) as donHuy,
                    IFNULL(AVG(CASE WHEN dh.trangThaiDon = 'HOAN_THANH' OR dh.trangThaiTT = 'DA_THANH_TOAN' THEN dh.thanhToanCuoi ELSE NULL END), 0) as aovTrungBinh
                FROM DonHang dh
                WHERE ${timeWhere}
            `, timeParams);
            const kpi = kpiRows[0];

            // 2. Doanh thu theo từng ngày (Dùng cho Biểu đồ đường Line Chart)
            const [trendRows] = await pool.query(`
                SELECT 
                    DATE_FORMAT(dh.ngayDat, '%d/%m/%Y') as ngay,
                    DATE(dh.ngayDat) as ngaySort,
                    COUNT(*) as soDon,
                    IFNULL(SUM(CASE WHEN dh.trangThaiDon = 'HOAN_THANH' OR dh.trangThaiTT = 'DA_THANH_TOAN' THEN dh.thanhToanCuoi ELSE 0 END), 0) as doanhThu
                FROM DonHang dh
                WHERE ${timeWhere}
                GROUP BY DATE(dh.ngayDat), DATE_FORMAT(dh.ngayDat, '%d/%m/%Y')
                ORDER BY ngaySort ASC
            `, timeParams);

            // 3. Cơ cấu doanh thu theo Danh mục sản phẩm (Dùng cho Biểu đồ tròn Doughnut Chart)
            const [categoryRows] = await pool.query(`
                SELECT 
                    dm.tenDanhMuc,
                    COUNT(DISTINCT dh.maDonHang) as soDon,
                    IFNULL(SUM(ct.soLuong), 0) as soLuongBan,
                    IFNULL(SUM(ct.soLuong * ct.donGiaLucMua), 0) as doanhThu
                FROM ChiTietDonHang ct
                JOIN DonHang dh ON ct.maDonHang = dh.maDonHang
                JOIN BienTheSanPham_SKU sku ON ct.maSKU = sku.maSKU
                JOIN SanPham sp ON sku.maSanPham = sp.maSanPham
                JOIN DanhMuc dm ON sp.maDanhMuc = dm.maDanhMuc
                WHERE (${timeWhere}) AND (dh.trangThaiDon = 'HOAN_THANH' OR dh.trangThaiTT = 'DA_THANH_TOAN')
                GROUP BY dm.maDanhMuc, dm.tenDanhMuc
                ORDER BY doanhThu DESC
            `, timeParams);

            // 4. Phân bổ phương thức thanh toán (COD vs VietQR)
            const [paymentRows] = await pool.query(`
                SELECT 
                    dh.phuongThucTT,
                    COUNT(*) as soDon,
                    IFNULL(SUM(dh.thanhToanCuoi), 0) as doanhThu
                FROM DonHang dh
                WHERE ${timeWhere}
                GROUP BY dh.phuongThucTT
            `, timeParams);

            // 5. Top 10 Sản phẩm bán chạy nhất (Bảng xếp hạng & Bar Chart)
            const [topProducts] = await pool.query(`
                SELECT 
                    sp.maSanPham,
                    sp.tenSanPham,
                    sp.hinhAnhChinh,
                    dm.tenDanhMuc,
                    SUM(ct.soLuong) as tongSoLuong,
                    SUM(ct.soLuong * ct.donGiaLucMua) as tongTien
                FROM ChiTietDonHang ct
                JOIN DonHang dh ON ct.maDonHang = dh.maDonHang
                JOIN BienTheSanPham_SKU sku ON ct.maSKU = sku.maSKU
                JOIN SanPham sp ON sku.maSanPham = sp.maSanPham
                JOIN DanhMuc dm ON sp.maDanhMuc = dm.maDanhMuc
                WHERE (${timeWhere}) AND (dh.trangThaiDon = 'HOAN_THANH' OR dh.trangThaiTT = 'DA_THANH_TOAN')
                GROUP BY sp.maSanPham, sp.tenSanPham, sp.hinhAnhChinh, dm.tenDanhMuc
                ORDER BY tongSoLuong DESC
                LIMIT 10
            `, timeParams);

            // 6. Tỷ lệ hoàn thành / Đổi hàng / Hủy đơn
            const [rateRows] = await pool.query(`
                SELECT 
                    dh.trangThaiDon,
                    COUNT(*) as soLuong
                FROM DonHang dh
                WHERE ${timeWhere}
                GROUP BY dh.trangThaiDon
            `, timeParams);

            res.render('admin/reports', {
                title: 'Báo cáo & Thống kê Hoạt động Kinh doanh',
                user: req.session.user,
                activeTab: 'reports',
                query: { mocThoiGian, tuNgay, denNgay },
                kpi,
                trendRows,
                categoryRows,
                paymentRows,
                topProducts,
                rateRows
            });
        } catch (error) {
            console.error('Lỗi tải trang báo cáo thống kê:', error);
            res.status(500).send('Lỗi máy chủ khi tạo báo cáo thống kê: ' + error.message);
        }
    }

    /**
     * NHÂN VIÊN / ADMIN: DANH SÁCH ĐÁNH GIÁ & PHẢN HỒI KHÁCH HÀNG
     */
    static async danhSachDanhGia(req, res) {
        try {
            const [reviews] = await pool.query(`
                SELECT dg.*, sp.tenSanPham, sp.hinhAnhChinh, nd.hoTen, nd.email
                FROM DanhGia dg
                JOIN SanPham sp ON dg.maSanPham = sp.maSanPham
                JOIN NguoiDung nd ON dg.maNguoiDung = nd.maNguoiDung
                ORDER BY dg.ngayTao DESC
            `);
            res.render('admin/reviews', {
                title: 'Quản Lý & Phản Hồi Đánh Giá Khách Hàng',
                reviews,
                user: req.session.user,
                activeTab: 'reviews'
            });
        } catch (error) {
            res.status(500).send('Lỗi tải danh sách đánh giá: ' + error.message);
        }
    }

    static async phanHoiDanhGia(req, res) {
        try {
            const { maDanhGia, phanHoiCuaHang } = req.body;
            await pool.query(
                'UPDATE DanhGia SET phanHoiCuaHang = ?, ngayPhanHoi = NOW() WHERE maDanhGia = ?',
                [(phanHoiCuaHang || '').trim(), maDanhGia]
            );
            res.redirect('/admin/reviews');
        } catch (error) {
            res.status(500).send('Lỗi gửi phản hồi đánh giá: ' + error.message);
        }
    }
}

module.exports = AdminController;
