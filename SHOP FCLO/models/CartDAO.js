const { pool } = require('../config/database');

class CartDAO {
    /**
     * Lấy thông tin giỏ hàng của người dùng kèm chi tiết từng sản phẩm SKU
     */
    static async layGioHangCuaUser(maNguoiDung) {
        // Đảm bảo user có giỏ hàng
        let [gh] = await pool.query(`SELECT maGioHang FROM GioHang WHERE maNguoiDung = ?`, [maNguoiDung]);
        let maGioHang;
        if (gh.length === 0) {
            const [insert] = await pool.query(`INSERT INTO GioHang (maNguoiDung) VALUES (?)`, [maNguoiDung]);
            maGioHang = insert.insertId;
        } else {
            maGioHang = gh[0].maGioHang;
        }

        const sql = `
            SELECT 
                ct.id AS idChiTiet,
                ct.maGioHang,
                ct.maSKU,
                ct.soLuong,
                sku.maVachSKU,
                sku.mauSac,
                sku.kichCo,
                sku.giaBan AS giaGoc,
                ROUND(sku.giaBan * (100 - IFNULL(sp.phanTramGiam, 0)) / 100) AS giaBan,
                IFNULL(sp.phanTramGiam, 0) AS phanTramGiam,
                sku.soLuongTon,
                sku.hinhAnhMau,
                sp.maSanPham,
                sp.tenSanPham,
                sp.kieuDang,
                (ct.soLuong * ROUND(sku.giaBan * (100 - IFNULL(sp.phanTramGiam, 0)) / 100)) AS thanhTien
            FROM ChiTietGioHang ct
            JOIN BienTheSanPham_SKU sku ON ct.maSKU = sku.maSKU
            JOIN SanPham sp ON sku.maSanPham = sp.maSanPham
            WHERE ct.maGioHang = ?
            ORDER BY ct.id DESC
        `;
        const [items] = await pool.query(sql, [maGioHang]);

        // Tính tổng tiền tạm tính
        const tongTien = items.reduce((sum, item) => sum + parseFloat(item.thanhTien), 0);
        const tongSoLuong = items.reduce((sum, item) => sum + item.soLuong, 0);

        return {
            maGioHang,
            items,
            tongTien,
            tongSoLuong
        };
    }

    /**
     * Thêm biến thể SKU vào giỏ hàng (Kiểm tra tồn kho trước khi thêm)
     */
    static async themVaoGio(maNguoiDung, maSKU, soLuong = 1) {
        const qty = parseInt(soLuong, 10);
        if (isNaN(qty) || qty <= 0) {
            throw new Error('Số lượng sản phẩm phải lớn hơn hoặc bằng 1!');
        }
        soLuong = qty;
        const soLuongThem = parseInt(soLuong) || 1;

        // 1. Kiểm tra tồn kho của SKU
        const [skuRows] = await pool.query(
            `SELECT soLuongTon, giaBan FROM BienTheSanPham_SKU WHERE maSKU = ?`,
            [maSKU]
        );
        if (skuRows.length === 0) {
            return { success: false, message: 'Sản phẩm hoặc biến thể không tồn tại!' };
        }

        const soLuongTon = skuRows[0].soLuongTon;
        if (soLuongTon < soLuongThem) {
            return { success: false, message: `Kho chỉ còn ${soLuongTon} sản phẩm!` };
        }

        // 2. Lấy hoặc tạo giỏ hàng
        let [gh] = await pool.query(`SELECT maGioHang FROM GioHang WHERE maNguoiDung = ?`, [maNguoiDung]);
        let maGioHang = gh.length > 0 ? gh[0].maGioHang : (await pool.query(`INSERT INTO GioHang (maNguoiDung) VALUES (?)`, [maNguoiDung]))[0].insertId;

        // 3. Kiểm tra xem SKU này đã có trong giỏ chưa
        const [ctgh] = await pool.query(
            `SELECT id, soLuong FROM ChiTietGioHang WHERE maGioHang = ? AND maSKU = ?`,
            [maGioHang, maSKU]
        );

        if (ctgh.length > 0) {
            const soLuongMoi = ctgh[0].soLuong + soLuongThem;
            if (soLuongMoi > soLuongTon) {
                return { success: false, message: `Số lượng vượt quá tồn kho (Hiện có trong giỏ: ${ctgh[0].soLuong}, tồn kho: ${soLuongTon})` };
            }
            await pool.query(
                `UPDATE ChiTietGioHang SET soLuong = ? WHERE id = ?`,
                [soLuongMoi, ctgh[0].id]
            );
        } else {
            await pool.query(
                `INSERT INTO ChiTietGioHang (maGioHang, maSKU, soLuong) VALUES (?, ?, ?)`,
                [maGioHang, maSKU, soLuongThem]
            );
        }

        // Cập nhật ngày sửa đổi giỏ hàng
        await pool.query(`UPDATE GioHang SET ngayCapNhat = NOW() WHERE maGioHang = ?`, [maGioHang]);

        return { success: true, message: 'Đã thêm vào giỏ hàng thành công!' };
    }

    /**
     * Cập nhật số lượng mặt hàng trong giỏ
     */
    static async capNhatSoLuong(idChiTiet, soLuongMoi) {
        const qty = parseInt(soLuongMoi, 10);
        if (isNaN(qty) || qty <= 0) {
            throw new Error('Số lượng cập nhật phải lớn hơn hoặc bằng 1!');
        }
        if (qty <= 0) {
            await pool.query(`DELETE FROM ChiTietGioHang WHERE id = ?`, [idChiTiet]);
            return { success: true, message: 'Đã xóa sản phẩm khỏi giỏ hàng' };
        }

        // Kiểm tra tồn kho
        const [rows] = await pool.query(`
            SELECT sku.soLuongTon 
            FROM ChiTietGioHang ct
            JOIN BienTheSanPham_SKU sku ON ct.maSKU = sku.maSKU
            WHERE ct.id = ?
        `, [idChiTiet]);

        if (rows.length === 0) return { success: false, message: 'Không tìm thấy dòng chi tiết' };
        if (qty > rows[0].soLuongTon) {
            return { success: false, message: `Chỉ còn ${rows[0].soLuongTon} sản phẩm trong kho!` };
        }

        await pool.query(`UPDATE ChiTietGioHang SET soLuong = ? WHERE id = ?`, [qty, idChiTiet]);
        return { success: true, message: 'Cập nhật số lượng thành công' };
    }

    /**
     * Xóa 1 mặt hàng khỏi giỏ
     */
    static async xoaKhoiGio(idChiTiet) {
        const [result] = await pool.query(`DELETE FROM ChiTietGioHang WHERE id = ?`, [idChiTiet]);
        return result.affectedRows > 0;
    }

    /**
     * Xóa sạch các món trong giỏ hàng (Gọi trong Transaction sau khi đặt hàng thành công)
     */
    static async xoaSachGioHang(connection, maNguoiDung) {
        const [gh] = await connection.query(`SELECT maGioHang FROM GioHang WHERE maNguoiDung = ?`, [maNguoiDung]);
        if (gh.length > 0) {
            await connection.query(`DELETE FROM ChiTietGioHang WHERE maGioHang = ?`, [gh[0].maGioHang]);
        }
    }
}

module.exports = CartDAO;
