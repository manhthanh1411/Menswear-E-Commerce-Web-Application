const { pool } = require('../config/database');

class ReviewDAO {
    /**
     * Lấy toàn bộ đánh giá của 1 sản phẩm kèm thống kê số sao & độ vừa vặn size
     */
    static async layDanhGiaTheoSanPham(maSanPham) {
        // 1. Danh sách chi tiết các đánh giá
        const [reviews] = await pool.query(`
            SELECT 
                dg.maDanhGia,
                dg.maSanPham,
                dg.maNguoiDung,
                dg.maDonHang,
                dg.soSao,
                dg.noiDung,
                dg.danhGiaSize,
                dg.phanHoiCuaHang,
                dg.ngayPhanHoi,
                dg.ngayTao,
                nd.hoTen,
                nd.email,
                -- Lấy kích cỡ & màu sắc khách đã mua trong đơn hàng này (nếu có)
                (
                    SELECT CONCAT(sku.mauSac, ' / ', sku.kichCo)
                    FROM ChiTietDonHang ctdh
                    JOIN BienTheSanPham_SKU sku ON ctdh.maSKU = sku.maSKU
                    WHERE ctdh.maDonHang = dg.maDonHang AND sku.maSanPham = dg.maSanPham
                    LIMIT 1
                ) AS phanLoaiDaMua
            FROM DanhGia dg
            JOIN NguoiDung nd ON dg.maNguoiDung = nd.maNguoiDung
            WHERE dg.maSanPham = ?
            ORDER BY dg.ngayTao DESC
        `, [maSanPham]);

        // 2. Tính toán thống kê
        const tongDanhGia = reviews.length;
        let tongDiem = 0;
        const starCounts = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
        const fitCounts = { VUA_VAN: 0, HOI_CHAT: 0, HOI_RONG: 0 };

        reviews.forEach(r => {
            tongDiem += r.soSao;
            if (starCounts[r.soSao] !== undefined) {
                starCounts[r.soSao]++;
            }
            if (fitCounts[r.danhGiaSize] !== undefined) {
                fitCounts[r.danhGiaSize]++;
            }
        });

        const diemTrungBinh = tongDanhGia > 0 ? (tongDiem / tongDanhGia).toFixed(1) : 0;

        // Tính tỷ lệ phần trăm sao
        const starPercentages = {};
        for (let i = 1; i <= 5; i++) {
            starPercentages[i] = tongDanhGia > 0 ? Math.round((starCounts[i] / tongDanhGia) * 100) : 0;
        }

        // Tính tỷ lệ phần trăm độ vừa vặn
        const fitPercentages = {
            vuaVan: tongDanhGia > 0 ? Math.round((fitCounts.VUA_VAN / tongDanhGia) * 100) : 0,
            hoiChat: tongDanhGia > 0 ? Math.round((fitCounts.HOI_CHAT / tongDanhGia) * 100) : 0,
            hoiRong: tongDanhGia > 0 ? Math.round((fitCounts.HOI_RONG / tongDanhGia) * 100) : 0,
            countVuaVan: fitCounts.VUA_VAN,
            countHoiChat: fitCounts.HOI_CHAT,
            countHoiRong: fitCounts.HOI_RONG
        };

        return {
            danhSach: reviews,
            tongDanhGia,
            diemTrungBinh: parseFloat(diemTrungBinh),
            starCounts,
            starPercentages,
            fitPercentages
        };
    }

    /**
     * Thêm đánh giá mới (Ràng buộc: Đơn hàng phải HOAN_THANH, thuộc khách hàng và chưa đánh giá sản phẩm này)
     */
    static async themDanhGia({ maSanPham, maNguoiDung, maDonHang, soSao, noiDung, danhGiaSize }) {
        // Kiểm tra hợp lệ đơn hàng
        const [donHang] = await pool.query(`
            SELECT trangThaiDon, maNguoiDung FROM DonHang WHERE maDonHang = ?
        `, [maDonHang]);

        if (donHang.length === 0) {
            throw new Error('Đơn hàng không tồn tại trong hệ thống.');
        }

        if (donHang[0].maNguoiDung !== parseInt(maNguoiDung)) {
            throw new Error('Bạn không có quyền đánh giá đơn hàng của người khác.');
        }

        if (donHang[0].trangThaiDon !== 'HOAN_THANH') {
            throw new Error('Chỉ có thể đánh giá sản phẩm sau khi đơn hàng đã giao thành công (Hoàn thành).');
        }

        // Kiểm tra sản phẩm có trong đơn hàng này không
        const [sanPhamTrongDon] = await pool.query(`
            SELECT ctdh.maChiTietDH
            FROM ChiTietDonHang ctdh
            JOIN BienTheSanPham_SKU sku ON ctdh.maSKU = sku.maSKU
            WHERE ctdh.maDonHang = ? AND sku.maSanPham = ?
            LIMIT 1
        `, [maDonHang, maSanPham]);

        if (sanPhamTrongDon.length === 0) {
            throw new Error('Sản phẩm này không nằm trong chi tiết đơn hàng đã mua.');
        }

        // Kiểm tra đã đánh giá trước đó chưa
        const [daDanhGia] = await pool.query(`
            SELECT maDanhGia FROM DanhGia WHERE maDonHang = ? AND maSanPham = ?
        `, [maDonHang, maSanPham]);

        if (daDanhGia.length > 0) {
            throw new Error('Bạn đã gửi đánh giá cho sản phẩm này trong đơn hàng rồi.');
        }

        // Validate số sao
        const stars = parseInt(soSao) || 5;
        if (stars < 1 || stars > 5) {
            throw new Error('Số sao đánh giá phải từ 1 đến 5 sao.');
        }

        // Validate fit size
        const validFit = ['VUA_VAN', 'HOI_CHAT', 'HOI_RONG'];
        const sizeRating = validFit.includes(danhGiaSize) ? danhGiaSize : 'VUA_VAN';

        const [result] = await pool.query(`
            INSERT INTO DanhGia (maSanPham, maNguoiDung, maDonHang, soSao, noiDung, danhGiaSize, ngayTao)
            VALUES (?, ?, ?, ?, ?, ?, NOW())
        `, [maSanPham, maNguoiDung, maDonHang, stars, noiDung ? noiDung.trim() : '', sizeRating]);

        return result.insertId;
    }

    /**
     * Lấy danh sách mã sản phẩm đã được đánh giá trong 1 đơn hàng cụ thể
     */
    static async laySanPhamDaDanhGiaTheoDonHang(maDonHang) {
        const [rows] = await pool.query(`
            SELECT maSanPham FROM DanhGia WHERE maDonHang = ?
        `, [maDonHang]);
        return rows.map(r => r.maSanPham);
    }
}

module.exports = ReviewDAO;
