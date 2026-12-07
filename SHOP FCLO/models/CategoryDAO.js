const { pool } = require('../config/database');

class CategoryDAO {
    /**
     * Lấy toàn bộ danh mục sản phẩm kèm số lượng sản phẩm đang có
     */
    static async layTatCaDanhMuc() {
        const sql = `
            SELECT dm.maDanhMuc, dm.tenDanhMuc, dm.moTa, 
                   COUNT(sp.maSanPham) AS soLuongSanPham
            FROM DanhMuc dm
            LEFT JOIN SanPham sp ON dm.maDanhMuc = sp.maDanhMuc AND sp.isAvailable = 1
            GROUP BY dm.maDanhMuc, dm.tenDanhMuc, dm.moTa
            ORDER BY dm.maDanhMuc ASC
        `;
        const [rows] = await pool.query(sql);
        return rows;
    }

    /**
     * Lấy chi tiết 1 danh mục theo ID
     */
    static async layTheoId(maDanhMuc) {
        const [rows] = await pool.query(`SELECT * FROM DanhMuc WHERE maDanhMuc = ?`, [maDanhMuc]);
        return rows[0] || null;
    }

    /**
     * Thêm danh mục mới (Admin)
     */
    static async themDanhMuc(tenDanhMuc, moTa) {
        const [result] = await pool.query(
            `INSERT INTO DanhMuc (tenDanhMuc, moTa) VALUES (?, ?)`,
            [tenDanhMuc, moTa]
        );
        return result.insertId;
    }

    /**
     * Cập nhật danh mục (Admin)
     */
    static async capNhatDanhMuc(maDanhMuc, tenDanhMuc, moTa) {
        const [result] = await pool.query(
            `UPDATE DanhMuc SET tenDanhMuc = ?, moTa = ? WHERE maDanhMuc = ?`,
            [tenDanhMuc, moTa, maDanhMuc]
        );
        return result.affectedRows > 0;
    }

    /**
     * Xóa danh mục (kiểm tra nếu còn sản phẩm thì chặn)
     */
    static async xoaDanhMuc(maDanhMuc) {
        const [check] = await pool.query(`SELECT COUNT(*) as count FROM SanPham WHERE maDanhMuc = ?`, [maDanhMuc]);
        if (check[0].count > 0) {
            return { success: false, message: 'Không thể xóa danh mục đang có chứa sản phẩm!' };
        }
        await pool.query(`DELETE FROM DanhMuc WHERE maDanhMuc = ?`, [maDanhMuc]);
        return { success: true, message: 'Xóa danh mục thành công!' };
    }
}

module.exports = CategoryDAO;
