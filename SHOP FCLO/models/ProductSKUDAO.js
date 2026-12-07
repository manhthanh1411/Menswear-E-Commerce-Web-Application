const { pool } = require('../config/database');

class ProductSKUDAO {
    /**
     * Lấy danh sách sản phẩm hiển thị trên trang chủ / cửa hàng có kèm bộ lọc
     */
    static async layDanhSachSanPham({ maDanhMuc, search, kieuDang, chatLieu, minGia, maxGia, sort = 'newest' } = {}) {
        let whereClauses = ['sp.isAvailable = 1'];
        let params = [];

        if (maDanhMuc) {
            whereClauses.push('sp.maDanhMuc = ?');
            params.push(maDanhMuc);
        }

        if (search) {
            whereClauses.push('(sp.tenSanPham LIKE ? OR sp.thuongHieu LIKE ? OR sp.chatLieu LIKE ?)');
            const term = `%${search}%`;
            params.push(term, term, term);
        }

        if (kieuDang) {
            whereClauses.push('sp.kieuDang = ?');
            params.push(kieuDang);
        }

        if (chatLieu) {
            whereClauses.push('sp.chatLieu LIKE ?');
            params.push(`%${chatLieu}%`);
        }

        let orderBy = 'sp.maSanPham DESC';
        if (sort === 'price_asc') orderBy = 'minGia ASC';
        else if (sort === 'price_desc') orderBy = 'minGia DESC';
        else if (sort === 'name_asc') orderBy = 'sp.tenSanPham ASC';

        const sql = `
            SELECT 
                sp.maSanPham, sp.maDanhMuc, dm.tenDanhMuc, sp.tenSanPham, 
                sp.thuongHieu, sp.chatLieu, sp.kieuDang, sp.hinhAnhChinh, sp.phanTramGiam,
                MIN(sku.giaBan) AS minGia,
                MAX(sku.giaBan) AS maxGia,
                SUM(sku.soLuongTon) AS tongTonKho,
                COUNT(sku.maSKU) AS soLuongSKU,
                GROUP_CONCAT(DISTINCT sku.mauSac SEPARATOR ', ') AS danhSachMau,
                GROUP_CONCAT(DISTINCT sku.kichCo ORDER BY FIELD(sku.kichCo, 'S','M','L','XL','XXL') SEPARATOR ', ') AS danhSachSize
            FROM SanPham sp
            JOIN DanhMuc dm ON sp.maDanhMuc = dm.maDanhMuc
            LEFT JOIN BienTheSanPham_SKU sku ON sp.maSanPham = sku.maSanPham
            WHERE ${whereClauses.join(' AND ')}
            GROUP BY sp.maSanPham, sp.maDanhMuc, dm.tenDanhMuc, sp.tenSanPham, 
                     sp.thuongHieu, sp.chatLieu, sp.kieuDang, sp.hinhAnhChinh, sp.phanTramGiam
            ${minGia ? `HAVING minGia >= ${parseFloat(minGia)}` : ''}
            ${maxGia ? `${minGia ? 'AND' : 'HAVING'} minGia <= ${parseFloat(maxGia)}` : ''}
            ORDER BY ${orderBy}
        `;

        const [rows] = await pool.query(sql, params);
        return rows;
    }

    /**
     * Lấy chi tiết 1 sản phẩm kèm toàn bộ danh sách biến thể SKU (Màu sắc x Size)
     */
    static async layChiTietSanPham(maSanPham) {
        // 1. Lấy thông tin chung của sản phẩm
        const [spRows] = await pool.query(`
            SELECT sp.*, dm.tenDanhMuc 
            FROM SanPham sp
            JOIN DanhMuc dm ON sp.maDanhMuc = dm.maDanhMuc
            WHERE sp.maSanPham = ?
        `, [maSanPham]);

        if (spRows.length === 0) return null;
        const sanPham = spRows[0];

        // 2. Lấy danh sách biến thể SKU
        const [skuRows] = await pool.query(`
            SELECT * FROM BienTheSanPham_SKU 
            WHERE maSanPham = ? 
            ORDER BY maSKU ASC, FIELD(kichCo, 'S', 'M', 'L', 'XL', 'XXL') ASC
        `, [maSanPham]);

        sanPham.danhSachBienThe = skuRows;

        // Tổng hợp danh sách màu duy nhất (ưu tiên màu của ảnh chính hoặc SKU đầu tiên)
        const mauSet = new Set();
        const sizeSet = new Set();
        
        // Nếu có SKU nào có ảnh trùng với ảnh chính của sản phẩm, đưa màu đó lên đầu
        const mainColorSKU = skuRows.find(s => s.hinhAnhMau && s.hinhAnhMau === sanPham.hinhAnhChinh);
        if (mainColorSKU) {
            mauSet.add(mainColorSKU.mauSac);
        }

        skuRows.forEach(sku => {
            mauSet.add(sku.mauSac);
            sizeSet.add(sku.kichCo);
        });
        sanPham.mauSacList = Array.from(mauSet);
        sanPham.kichCoList = Array.from(sizeSet);

        return sanPham;
    }

    /**
     * Lấy thông tin 1 biến thể SKU cụ thể
     */
    static async laySKUTheoId(maSKU) {
        const sql = `
            SELECT sku.*, sp.tenSanPham, sp.kieuDang, sp.hinhAnhChinh, dm.tenDanhMuc
            FROM BienTheSanPham_SKU sku
            JOIN SanPham sp ON sku.maSanPham = sp.maSanPham
            JOIN DanhMuc dm ON sp.maDanhMuc = dm.maDanhMuc
            WHERE sku.maSKU = ?
        `;
        const [rows] = await pool.query(sql, [maSKU]);
        return rows[0] || null;
    }

    /**
     * CỰC KỲ QUAN TRỌNG THEO SEQUENCE DIAGRAM 4.2 & SƠ ĐỒ HOẠT ĐỘNG 2.3:
     * Khóa dòng SKU (Pessimistic Locking với SELECT ... FOR UPDATE)
     * Ngăn chặn tình trạng Race Condition khi nhiều khách hàng cùng thanh toán SKU cuối cùng.
     */
    static async checkAndLockSKU(connection, maSKU) {
        const sql = `
            SELECT sku.maSKU, sku.maSanPham, sku.mauSac, sku.kichCo, sku.giaBan, sku.soLuongTon, sp.tenSanPham
            FROM BienTheSanPham_SKU sku
            JOIN SanPham sp ON sku.maSanPham = sp.maSanPham
            WHERE sku.maSKU = ? 
            FOR UPDATE
        `;
        const [rows] = await connection.query(sql, [maSKU]);
        return rows[0] || null;
    }

    /**
     * Trừ tồn kho biến thể SKU khi hoàn tất đặt hàng
     */
    static async truTonKhoSKU(connection, maSKU, soLuong) {
        const sql = `
            UPDATE BienTheSanPham_SKU 
            SET soLuongTon = soLuongTon - ? 
            WHERE maSKU = ? AND soLuongTon >= ?
        `;
        const [result] = await connection.query(sql, [soLuong, maSKU, soLuong]);
        if (result.affectedRows === 0) {
            throw new Error(`Mã biến thể SKU #${maSKU} không đủ số lượng tồn kho để xuất bán!`);
        }
        return true;
    }

    /**
     * Hoàn lại số lượng tồn kho khi đơn hàng bị HỦY hoặc ĐỔI SIZE
     */
    static async hoanTonKhoSKU(connection, maSKU, soLuong) {
        const sql = `
            UPDATE BienTheSanPham_SKU 
            SET soLuongTon = soLuongTon + ? 
            WHERE maSKU = ?
        `;
        const [result] = await connection.query(sql, [soLuong, maSKU]);
        return result.affectedRows > 0;
    }

    /**
     * Dành cho Admin: Thêm sản phẩm mới và tự động sinh ma trận biến thể SKU
     */
    static async themSanPhamMoi(sanPhamData, danhSachSKU) {
        const connection = await pool.getConnection();
        try {
            await connection.beginTransaction();

            const [spResult] = await connection.query(`
                INSERT INTO SanPham (maDanhMuc, tenSanPham, thuongHieu, chatLieu, kieuDang, moTaChiTiet, hinhAnhChinh)
                VALUES (?, ?, ?, ?, ?, ?, ?)
            `, [
                sanPhamData.maDanhMuc,
                sanPhamData.tenSanPham,
                sanPhamData.thuongHieu || 'FCLO Menswear',
                sanPhamData.chatLieu,
                sanPhamData.kieuDang || 'Regular',
                sanPhamData.moTaChiTiet,
                sanPhamData.hinhAnhChinh
            ]);

            const maSanPham = spResult.insertId;

            // Thêm các biến thể SKU
            for (const sku of danhSachSKU) {
                await connection.query(`
                    INSERT INTO BienTheSanPham_SKU (maSanPham, maVachSKU, mauSac, kichCo, giaBan, soLuongTon, hinhAnhMau)
                    VALUES (?, ?, ?, ?, ?, ?, ?)
                `, [
                    maSanPham,
                    sku.maVachSKU,
                    sku.mauSac,
                    sku.kichCo,
                    sku.giaBan,
                    sku.soLuongTon || 0,
                    sku.hinhAnhMau || sanPhamData.hinhAnhChinh
                ]);
            }

            await connection.commit();
            return { success: true, maSanPham };
        } catch (error) {
            await connection.rollback();
            throw error;
        } finally {
            connection.release();
        }
    }

    /**
     * Cập nhật tồn kho hoặc giá của 1 SKU cụ thể (Dành cho nhân viên kho)
     */
    static async capNhatSKU(maSKU, giaBan, soLuongTon) {
        const [result] = await pool.query(`
            UPDATE BienTheSanPham_SKU 
            SET giaBan = ?, soLuongTon = ? 
            WHERE maSKU = ?
        `, [giaBan, soLuongTon, maSKU]);
        return result.affectedRows > 0;
    }

    /**
     * Cập nhật thông tin chung của sản phẩm (Admin)
     */
    static async capNhatThongTinSanPham(maSanPham, { maDanhMuc, tenSanPham, thuongHieu, chatLieu, kieuDang, moTaChiTiet, hinhAnhChinh }) {
        let sql = `
            UPDATE SanPham 
            SET maDanhMuc = ?, tenSanPham = ?, thuongHieu = ?, chatLieu = ?, kieuDang = ?, moTaChiTiet = ?
        `;
        let params = [maDanhMuc, tenSanPham, thuongHieu || 'FCLO Menswear', chatLieu, kieuDang || 'Regular', moTaChiTiet];

        if (hinhAnhChinh) {
            sql += `, hinhAnhChinh = ?`;
            params.push(hinhAnhChinh);
        }

        sql += ` WHERE maSanPham = ?`;
        params.push(maSanPham);

        const [result] = await pool.query(sql, params);
        return result.affectedRows > 0;
    }

    /**
     * Bật / Tắt trạng thái hiển thị sản phẩm (Ẩn/Hiện sản phẩm trên web khách)
     */
    static async toggleTrangThaiSanPham(maSanPham) {
        const [result] = await pool.query(`
            UPDATE SanPham 
            SET isAvailable = 1 - isAvailable 
            WHERE maSanPham = ?
        `, [maSanPham]);
        return result.affectedRows > 0;
    }

    /**
     * Cập nhật danh sách các SKU con khi sửa sản phẩm
     */
    static async capNhatNhieuSKU(danhSachSKU) {
        for (const sku of danhSachSKU) {
            await pool.query(`
                UPDATE BienTheSanPham_SKU 
                SET giaBan = ?, soLuongTon = ? 
                WHERE maSKU = ?
            `, [sku.giaBan, sku.soLuongTon, sku.maSKU]);
        }
        return true;
    }

    /**
     * Dành cho Admin: Lấy danh sách sản phẩm gồm cả sản phẩm đang ẩn (isAvailable = 0)
     */
    static async layDanhSachSanPhamAdmin() {
        const sql = `
            SELECT 
                sp.maSanPham, sp.maDanhMuc, dm.tenDanhMuc, sp.tenSanPham, 
                sp.thuongHieu, sp.chatLieu, sp.kieuDang, sp.hinhAnhChinh, sp.phanTramGiam, sp.isAvailable,
                MIN(sku.giaBan) AS minGia,
                MAX(sku.giaBan) AS maxGia,
                SUM(sku.soLuongTon) AS tongTonKho,
                COUNT(sku.maSKU) AS soLuongSKU,
                GROUP_CONCAT(DISTINCT sku.mauSac SEPARATOR ', ') AS danhSachMau,
                GROUP_CONCAT(DISTINCT sku.kichCo ORDER BY FIELD(sku.kichCo, 'S','M','L','XL','XXL') SEPARATOR ', ') AS danhSachSize
            FROM SanPham sp
            JOIN DanhMuc dm ON sp.maDanhMuc = dm.maDanhMuc
            LEFT JOIN BienTheSanPham_SKU sku ON sp.maSanPham = sku.maSanPham
            GROUP BY sp.maSanPham, sp.maDanhMuc, dm.tenDanhMuc, sp.tenSanPham, 
                     sp.thuongHieu, sp.chatLieu, sp.kieuDang, sp.hinhAnhChinh, sp.phanTramGiam, sp.isAvailable
            ORDER BY sp.maSanPham DESC
        `;
        const [rows] = await pool.query(sql);
        return rows;
    }

    /**
     * Tìm kiếm nhanh cho Live Search Autocomplete (Gợi ý 5 kết quả đầu tiên)
     */
    static async timKiemGoiY(keyword, limit = 5) {
        if (!keyword || keyword.trim() === '') return [];
        const term = `%${keyword.trim()}%`;
        const [rows] = await pool.query(`
            SELECT 
                sp.maSanPham, sp.tenSanPham, sp.hinhAnhChinh, sp.kieuDang, dm.tenDanhMuc,
                ROUND(MIN(sku.giaBan) * (100 - IFNULL(sp.phanTramGiam, 0)) / 100) AS minGia
            FROM SanPham sp
            LEFT JOIN DanhMuc dm ON sp.maDanhMuc = dm.maDanhMuc
            LEFT JOIN BienTheSanPham_SKU sku ON sp.maSanPham = sku.maSanPham
            WHERE sp.isAvailable = 1 AND (sp.tenSanPham LIKE ? OR sp.thuongHieu LIKE ? OR sp.chatLieu LIKE ?)
            GROUP BY sp.maSanPham, sp.tenSanPham, sp.hinhAnhChinh, sp.kieuDang, dm.tenDanhMuc
            ORDER BY sp.maSanPham DESC
            LIMIT ?
        `, [term, term, term, parseInt(limit)]);
        return rows;
    }
}

module.exports = ProductSKUDAO;
