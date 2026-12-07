const { pool } = require('../config/database');
const ProductSKUDAO = require('./ProductSKUDAO');

class ExchangeDAO {
    /**
     * KHÁCH HÀNG TẠO PHIẾU YÊU CẦU ĐỔI SIZE
     * Thiết kế bám sát Biểu đồ Trạng thái Đối tượng "Yêu cầu Đổi Size" (State Machine 5.2)
     */
    static async taoYeuCauDoiSize({ maDonHang, maSKUCu, maSKUMoi, lyDoDoi, anhTemMac }) {
        // 1. Kiểm tra đơn hàng có đủ điều kiện đổi trong 7 ngày không
        const [orderRows] = await pool.query(`
            SELECT maDonHang, trangThaiDon, ngayDat, 
                   DATEDIFF(NOW(), ngayDat) AS soNgayKeTuDat
            FROM DonHang WHERE maDonHang = ?
        `, [maDonHang]);

        if (orderRows.length === 0) {
            return { success: false, message: 'Đơn hàng không tồn tại!' };
        }

        const donHang = orderRows[0];
        if (donHang.trangThaiDon !== 'HOAN_THANH') {
            return { success: false, message: 'Chỉ đơn hàng đã giao thành công mới được yêu cầu đổi size!' };
        }

        if (donHang.soNgayKeTuDat > 7) {
            return { success: false, message: 'Đã quá thời hạn 7 ngày theo chính sách đổi trả!' };
        }

        // 2. Kiểm tra tồn kho của SKU Size mới muốn đổi sang
        const [skuMoiRows] = await pool.query(
            `SELECT soLuongTon, mauSac, kichCo FROM BienTheSanPham_SKU WHERE maSKU = ?`,
            [maSKUMoi]
        );
        if (skuMoiRows.length === 0 || skuMoiRows[0].soLuongTon <= 0) {
            return { success: false, message: 'Rất tiếc, size mới bạn muốn đổi hiện đã hết hàng trong kho!' };
        }

        // 3. Tạo yêu cầu đổi size
        const [result] = await pool.query(`
            INSERT INTO YeuCauDoiSize (maDonHang, maSKUCu, maSKUMoi, lyDoDoi, anhTemMac, trangThai)
            VALUES (?, ?, ?, ?, ?, 'CHO_DUYET')
        `, [maDonHang, maSKUCu, maSKUMoi, lyDoDoi, anhTemMac || null]);

        return {
            success: true,
            maYeuCau: result.insertId,
            message: 'Đã gửi yêu cầu đổi size thành công! Cửa hàng sẽ thẩm định tem mác trong vòng 24h.'
        };
    }

    /**
     * Lấy danh sách yêu cầu đổi size cho Quản trị viên / Nhân viên
     */
    static async layDanhSachYeuCau({ trangThai } = {}) {
        let where = '1=1';
        let params = [];
        if (trangThai && trangThai !== 'ALL') {
            where += ' AND yc.trangThai = ?';
            params.push(trangThai);
        }

        const sql = `
            SELECT 
                yc.*,
                dh.hoTenNhan, dh.soDienThoaiNhan, dh.diaChiGiao,
                sp.tenSanPham,
                skuCu.mauSac AS mauCu, skuCu.kichCo AS sizeCu,
                skuMoi.mauSac AS mauMoi, skuMoi.kichCo AS sizeMoi, skuMoi.soLuongTon AS tonKhoMoi
            FROM YeuCauDoiSize yc
            JOIN DonHang dh ON yc.maDonHang = dh.maDonHang
            JOIN BienTheSanPham_SKU skuCu ON yc.maSKUCu = skuCu.maSKU
            JOIN BienTheSanPham_SKU skuMoi ON yc.maSKUMoi = skuMoi.maSKU
            JOIN SanPham sp ON skuCu.maSanPham = sp.maSanPham
            WHERE ${where}
            ORDER BY yc.maYeuCau DESC
        `;
        const [rows] = await pool.query(sql, params);
        return rows;
    }

    /**
     * NHÂN VIÊN DUYỆT PHIẾU ĐỔI SIZE:
     * Chuyển trạng thái sang 'DA_DUYET' và TẠM TRỪ 1 TỒN KHO SKU MỚI để giữ hàng cho khách
     */
    static async duyetYeuCau(maYeuCau) {
        const connection = await pool.getConnection();
        try {
            await connection.beginTransaction();

            const [rows] = await connection.query(`SELECT * FROM YeuCauDoiSize WHERE maYeuCau = ? FOR UPDATE`, [maYeuCau]);
            if (rows.length === 0) throw new Error('Không tìm thấy phiếu đổi');
            const yc = rows[0];

            if (yc.trangThai !== 'CHO_DUYET') {
                throw new Error('Phiếu này đã được xử lý trước đó');
            }

            // Tạm trừ 1 tồn kho SKU mới để giữ hàng giao cho khách
            await ProductSKUDAO.truTonKhoSKU(connection, yc.maSKUMoi, 1);

            // Cập nhật trạng thái
            await connection.query(`
                UPDATE YeuCauDoiSize 
                SET trangThai = 'DA_DUYET' 
                WHERE maYeuCau = ?
            `, [maYeuCau]);

            await connection.commit();
            return { success: true, message: 'Đã duyệt phiếu đổi size và giữ 1 suất tồn kho size mới cho khách!' };
        } catch (error) {
            await connection.rollback();
            throw error;
        } finally {
            connection.release();
        }
    }

    /**
     * NHÂN VIÊN TỪ CHỐI ĐỔI SIZE (Ví dụ rách tem, đã qua sử dụng)
     */
    static async tuChoiYeuCau(maYeuCau, lyDoTuChoi = '') {
        const [result] = await pool.query(`
            UPDATE YeuCauDoiSize 
            SET trangThai = 'TU_CHOI', lyDoDoi = CONCAT(IFNULL(lyDoDoi, ''), ' | Lý do từ chối: ', ?) 
            WHERE maYeuCau = ? AND trangThai = 'CHO_DUYET'
        `, [lyDoTuChoi, maYeuCau]);

        if (result.affectedRows === 0) {
            return { success: false, message: 'Không thể từ chối phiếu này!' };
        }
        return { success: true, message: 'Đã từ chối yêu cầu đổi size.' };
    }

    /**
     * HOÀN TẤT ĐỔI SIZE 2 CHIỀU:
     * Shipper giao size mới thành công và thu hồi size cũ về kho -> CỘNG LẠI 1 TỒN KHO CHO SKU CŨ
     */
    static async hoanTatDoiSize(maYeuCau) {
        const connection = await pool.getConnection();
        try {
            await connection.beginTransaction();

            const [rows] = await connection.query(`SELECT * FROM YeuCauDoiSize WHERE maYeuCau = ? FOR UPDATE`, [maYeuCau]);
            if (rows.length === 0) throw new Error('Không tìm thấy phiếu đổi');
            const yc = rows[0];

            // Cộng lại 1 tồn kho cho SKU cũ thu hồi được
            await ProductSKUDAO.hoanTonKhoSKU(connection, yc.maSKUCu, 1);

            // Cập nhật trạng thái thành HOÀN THÀNH
            await connection.query(`UPDATE YeuCauDoiSize SET trangThai = 'HOAN_THANH' WHERE maYeuCau = ?`, [maYeuCau]);

            await connection.commit();
            return { success: true, message: 'Đổi hàng 2 chiều hoàn tất! Đã nhập lại 1 sản phẩm size cũ vào kho.' };
        } catch (error) {
            await connection.rollback();
            throw error;
        } finally {
            connection.release();
        }
    }
}

module.exports = ExchangeDAO;
