const { pool } = require('../config/database');

class CouponDAO {
    /**
     * Kiểm tra tính hợp lệ của mã giảm giá
     * @param {string} code - Mã voucher nhập vào
     * @param {number} tongTienHang - Tổng giá trị đơn hàng trước giảm
     */
    static async kiemTraCoupon(code, tongTienHang) {
        if (!code || code.trim() === '') {
            return { hopLe: false, tienGiam: 0, message: '' };
        }

        const sql = `
            SELECT * FROM MaGiamGia 
            WHERE code = ? AND hanSuDung >= CURDATE() AND soLuotConLai > 0
            LIMIT 1
        `;
        const [rows] = await pool.query(sql, [code.trim().toUpperCase()]);

        if (rows.length === 0) {
            return {
                hopLe: false,
                tienGiam: 0,
                message: 'Mã giảm giá không hợp lệ hoặc đã hết lượt sử dụng/hết hạn!'
            };
        }

        const coupon = rows[0];
        const tongDon = parseFloat(tongTienHang) || 0;

        if (tongDon < parseFloat(coupon.donToiThieu)) {
            return {
                hopLe: false,
                tienGiam: 0,
                message: `Mã này chỉ áp dụng cho đơn hàng từ ${new Intl.NumberFormat('vi-VN').format(coupon.donToiThieu)}đ trở lên!`
            };
        }

        // Tính số tiền giảm giá
        const phanTram = parseFloat(coupon.phanTramGiam);
        const tienGiam = (tongDon * phanTram) / 100;

        return {
            hopLe: true,
            coupon,
            phanTramGiam: phanTram,
            tienGiam,
            message: `Áp dụng thành công! Giảm ${phanTram}% (${new Intl.NumberFormat('vi-VN').format(tienGiam)}đ)`
        };
    }

    /**
     * Giảm số lượt còn lại của mã giảm giá khi thanh toán (Chạy trong Transaction)
     */
    static async giamSoLuot(connection, maCoupon) {
        if (!maCoupon) return;
        await connection.query(
            `UPDATE MaGiamGia SET soLuotConLai = soLuotConLai - 1 WHERE maCoupon = ? AND soLuotConLai > 0`,
            [maCoupon]
        );
    }
}

module.exports = CouponDAO;
