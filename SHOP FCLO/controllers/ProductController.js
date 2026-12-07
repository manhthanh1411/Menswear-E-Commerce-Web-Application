const ProductSKUDAO = require('../models/ProductSKUDAO');
const CategoryDAO = require('../models/CategoryDAO');
const SizeAdvisorService = require('../models/SizeAdvisorService');
const ReviewDAO = require('../models/ReviewDAO');

class ProductController {
    /**
     * Trang chủ (Home Page)
     */
    static async trangChu(req, res) {
        try {
            const categories = await CategoryDAO.layTatCaDanhMuc();
            const featuredProducts = await ProductSKUDAO.layDanhSachSanPham({ sort: 'newest' });
            
            res.render('index', {
                title: 'FCLO Menswear - Thời Trang Nam Đẳng Cấp',
                activeTab: 'home',
                categories,
                products: featuredProducts.slice(0, 8),
                user: req.session.user || null
            });
        } catch (error) {
            console.error('Lỗi tải trang chủ:', error);
            res.status(500).send('Lỗi máy chủ khi tải trang chủ: ' + error.message);
        }
    }

    /**
     * Trang danh sách sản phẩm / Cửa hàng (Shop Page) có bộ lọc
     */
    static async danhSachSanPham(req, res) {
        try {
            const { category, search, kieuDang, chatLieu, minGia, maxGia, sort } = req.query;

            const categories = await CategoryDAO.layTatCaDanhMuc();
            const products = await ProductSKUDAO.layDanhSachSanPham({
                maDanhMuc: category,
                search,
                kieuDang,
                chatLieu,
                minGia,
                maxGia,
                sort
            });

            res.render('products', {
                title: 'Cửa Hàng Thời Trang Nam',
                activeTab: 'shop',
                categories,
                products,
                query: req.query,
                user: req.session.user || null
            });
        } catch (error) {
            console.error('Lỗi tải danh sách sản phẩm:', error);
            res.status(500).send('Lỗi máy chủ: ' + error.message);
        }
    }

    /**
     * Trang chi tiết sản phẩm và chọn biến thể SKU
     */
    static async chiTietSanPham(req, res) {
        try {
            const maSanPham = req.params.id;
            const sanPham = await ProductSKUDAO.layChiTietSanPham(maSanPham);

            if (!sanPham) {
                return res.status(404).render('404', { title: 'Không tìm thấy sản phẩm' });
            }

            // Gợi ý sản phẩm liên quan cùng danh mục
            const relatedProducts = await ProductSKUDAO.layDanhSachSanPham({ maDanhMuc: sanPham.maDanhMuc });

            // Lấy danh sách đánh giá & thống kê độ vừa vặn size
            const reviewsData = await ReviewDAO.layDanhGiaTheoSanPham(maSanPham);

            // Gợi ý phối đồ (Mix & Match) thực tế từ Database (khác danh mục hiện tại, ưu tiên Quần & Áo khoác/Áo)
            const allProducts = await ProductSKUDAO.layDanhSachSanPham({});
            const { pool } = require('../config/database');
            const targetCats = sanPham.maDanhMuc === 4 ? [1, 5] : (sanPham.maDanhMuc === 5 ? [1, 4] : [4, 5]);
            const mixMatchProducts = [];
            for (const catId of targetCats) {
                const found = allProducts.find(p => p.maDanhMuc === catId && p.maSanPham !== sanPham.maSanPham && p.tongTonKho > 0);
                if (found) {
                    const [skuRows] = await pool.query('SELECT maSKU FROM BienTheSanPham_SKU WHERE maSanPham = ? AND soLuongTon > 0 LIMIT 1', [found.maSanPham]);
                    if (skuRows.length > 0) {
                        found.firstSKU = skuRows[0].maSKU;
                        mixMatchProducts.push(found);
                    }
                }
            }

            res.render('product_detail', {
                title: sanPham.tenSanPham,
                activeTab: 'shop',
                sanPham,
                reviewsData,
                mixMatchProducts,
                relatedProducts: relatedProducts.filter(p => p.maSanPham !== sanPham.maSanPham).slice(0, 4),
                user: req.session.user || null
            });
        } catch (error) {
            console.error('Lỗi tải chi tiết sản phẩm:', error);
            res.status(500).send('Lỗi máy chủ: ' + error.message);
        }
    }

    /**
     * API Tư vấn chọn size thông minh (Size Advisor API)
     */
    static async goiYSizeAPI(req, res) {
        try {
            const { height, weight, form, fit } = req.body;
            const result = SizeAdvisorService.goiYChonSize(height, weight, form, fit);
            res.json({ success: true, result });
        } catch (error) {
            res.status(500).json({ success: false, message: error.message });
        }
    }

    /**
     * API Gợi ý tìm kiếm nhanh (Live Search Autocomplete)
     */
    static async timKiemGoiYAPI(req, res) {
        try {
            const query = req.query.q || '';
            const results = await ProductSKUDAO.timKiemGoiY(query, 5);
            res.json({ success: true, results });
        } catch (error) {
            console.error('Lỗi Live Search:', error);
            res.status(500).json({ success: false, message: error.message });
        }
    }
}

module.exports = ProductController;
