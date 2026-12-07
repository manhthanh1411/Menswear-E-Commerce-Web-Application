const { pool } = require('../config/database');
const ProductSKUDAO = require('./ProductSKUDAO');
const CartDAO = require('./CartDAO');
const CouponDAO = require('./CouponDAO');

class OrderDAO {
    /**
     * THỰC HIỆN TOÀN BỘ QUY TRÌNH ĐẶT HÀNG & THANH TOÁN (TRANSACTION CÓ KHÓA SKU)
     * Thiết kế bám sát 100% Sequence Diagram 4.1 & 4.2 và Sơ đồ hoạt động 2.3
     */
    static async processOrder({
        maNguoiDung,
        hoTenNhan,
        soDienThoaiNhan,
        diaChiGiao,
        ghiChu,
        couponCode,
        phuongThucTT = 'COD'
    }) {
        const connection = await pool.getConnection();
        try {
            // 1. BẮT ĐẦU TRANSACTION
            await connection.beginTransaction();

            // 2. Lấy danh sách hàng hóa trong giỏ
            const [ghRows] = await connection.query(`SELECT maGioHang FROM GioHang WHERE maNguoiDung = ?`, [maNguoiDung]);
            if (ghRows.length === 0) {
                throw new Error('Giỏ hàng không tồn tại!');
            }
            const maGioHang = ghRows[0].maGioHang;

            const [items] = await connection.query(`
                SELECT ct.id, ct.maSKU, ct.soLuong, ROUND(sku.giaBan * (100 - IFNULL(sp.phanTramGiam, 0)) / 100) AS giaBan, sku.mauSac, sku.kichCo, sp.tenSanPham
                FROM ChiTietGioHang ct
                JOIN BienTheSanPham_SKU sku ON ct.maSKU = sku.maSKU
                JOIN SanPham sp ON sku.maSanPham = sp.maSanPham
                WHERE ct.maGioHang = ?
            `, [maGioHang]);

            if (items.length === 0) {
                throw new Error('Giỏ hàng đang trống! Vui lòng chọn sản phẩm trước khi đặt.');
            }

            // 3. KHÓA BẢN GHI SKU (SELECT ... FOR UPDATE) & KIỂM TRA TỒN KHO THỰC TẾ
            let tongTienHang = 0;
            for (const item of items) {
                const lockedSKU = await ProductSKUDAO.checkAndLockSKU(connection, item.maSKU);
                if (!lockedSKU) {
                    throw new Error(`Sản phẩm [${item.tenSanPham}] không còn tồn tại!`);
                }
                if (lockedSKU.soLuongTon < item.soLuong) {
                    // Hết hàng đột xuất hoặc bị người khác mua trước -> Rollback ngay
                    throw new Error(
                        `Rất tiếc! Mặt hàng "${item.tenSanPham}" (Màu: ${item.mauSac}, Size: ${item.kichCo}) chỉ còn ${lockedSKU.soLuongTon} cái trong kho, không đủ số lượng ${item.soLuong} bạn đặt.`
                    );
                }
                tongTienHang += parseFloat(item.giaBan) * item.soLuong;
            }

            // 4. KIỂM TRA MÃ GIẢM GIÁ (COUPON)
            let tienGiamGia = 0;
            let maCouponApDung = null;
            if (couponCode && couponCode.trim()) {
                const couponRes = await CouponDAO.kiemTraCoupon(couponCode, tongTienHang);
                if (couponRes.hopLe) {
                    tienGiamGia = couponRes.tienGiam;
                    maCouponApDung = couponRes.coupon.maCoupon;
                    // Giảm số lượt mã
                    await CouponDAO.giamSoLuot(connection, maCouponApDung);
                }
            }

            const thanhToanCuoi = Math.max(0, tongTienHang - tienGiamGia);
            const trangThaiDon = (phuongThucTT === 'VIETQR') ? 'CHO_THANH_TOAN' : 'CHO_XAC_NHAN';
            const trangThaiTT = 'CHUA_THANH_TOAN';

            // 5. TẠO BẢN GHI ĐƠN HÀNG (DonHang)
            const [orderResult] = await connection.query(`
                INSERT INTO DonHang (
                    maNguoiDung, maCoupon, tongTienHang, tienGiamGia, thanhToanCuoi,
                    hoTenNhan, soDienThoaiNhan, diaChiGiao, ghiChu, phuongThucTT, trangThaiDon, trangThaiTT
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            `, [
                maNguoiDung, maCouponApDung, tongTienHang, tienGiamGia, thanhToanCuoi,
                hoTenNhan, soDienThoaiNhan, diaChiGiao, ghiChu || null, phuongThucTT, trangThaiDon, trangThaiTT
            ]);

            const maDonHang = orderResult.insertId;

            // 6. THÊM CHI TIẾT ĐƠN HÀNG & TRỪ TỒN KHO TỪNG SKU
            for (const item of items) {
                // Thêm chi tiết đơn
                await connection.query(`
                    INSERT INTO ChiTietDonHang (maDonHang, maSKU, soLuong, donGiaLucMua)
                    VALUES (?, ?, ?, ?)
                `, [maDonHang, item.maSKU, item.soLuong, item.giaBan]);

                // Trừ tồn kho
                await ProductSKUDAO.truTonKhoSKU(connection, item.maSKU, item.soLuong);
            }

            // 7. XÓA SẠCH GIỎ HÀNG SAU KHI ĐẶT THÀNH CÔNG
            await CartDAO.xoaSachGioHang(connection, maNguoiDung);

            // 8. NẾU CHỌN THANH TOÁN VIETQR: KHỞI TẠO BẢN GHI THANH TOÁN
            let vietQRData = null;
            if (phuongThucTT === 'VIETQR') {
                await connection.query(`
                    INSERT INTO ThanhToan (maDonHang, phuongThuc, soTien, trangThaiTT)
                    VALUES (?, 'VIETQR', ?, 'CHO_XU_LY')
                `, [maDonHang, thanhToanCuoi]);

                // Sinh link ảnh VietQR động chuẩn NAPAS
                const bankId = process.env.BANK_ID || 'MB';
                const accountNo = process.env.ACCOUNT_NO || '329669696';
                const accountName = encodeURIComponent(process.env.ACCOUNT_NAME || 'NGUYEN MINH TUYEN');
                const content = `DH${maDonHang}`;
                const qrUrl = `https://img.vietqr.io/image/${bankId}-${accountNo}-compact2.png?amount=${Math.round(thanhToanCuoi)}&addInfo=${content}&accountName=${accountName}`;

                vietQRData = {
                    qrUrl,
                    bankId,
                    accountNo,
                    accountName: process.env.ACCOUNT_NAME || 'NGUYEN MINH TUYEN',
                    amount: thanhToanCuoi,
                    content
                };
            }

            // 9. COMMIT TRANSACTION THÀNH CÔNG
            await connection.commit();

            return {
                success: true,
                maDonHang,
                tongTienHang,
                tienGiamGia,
                thanhToanCuoi,
                phuongThucTT,
                trangThaiDon,
                vietQRData
            };
        } catch (error) {
            // ROLLBACK KHI CÓ BẤT KỲ LỖI NÀO (Hết hàng SKU, lỗi DB...)
            await connection.rollback();
            throw error;
        } finally {
            connection.release();
        }
    }

    /**
     * Lấy danh sách đơn hàng của người dùng (Customer) hoặc toàn bộ hệ thống (Admin/Staff)
     */
    static async layDanhSachDonHang({ maNguoiDung, trangThai, search } = {}) {
        let whereClauses = ['1=1'];
        let params = [];

        if (maNguoiDung) {
            whereClauses.push('dh.maNguoiDung = ?');
            params.push(maNguoiDung);
        }

        if (trangThai && trangThai !== 'ALL') {
            whereClauses.push('dh.trangThaiDon = ?');
            params.push(trangThai);
        }

        if (search) {
            whereClauses.push('(dh.maDonHang LIKE ? OR dh.hoTenNhan LIKE ? OR dh.soDienThoaiNhan LIKE ?)');
            const s = `%${search}%`;
            params.push(s, s, s);
        }

        const sql = `
            SELECT dh.*, nd.hoTen AS tenTaiKhoan, nd.email,
                   COUNT(ct.maChiTietDH) AS tongSoMatHang
            FROM DonHang dh
            JOIN NguoiDung nd ON dh.maNguoiDung = nd.maNguoiDung
            LEFT JOIN ChiTietDonHang ct ON dh.maDonHang = ct.maDonHang
            WHERE ${whereClauses.join(' AND ')}
            GROUP BY dh.maDonHang
            ORDER BY dh.maDonHang DESC
        `;

        const [rows] = await pool.query(sql, params);
        return rows;
    }

    /**
     * Lấy thông tin chi tiết 1 đơn hàng kèm danh sách sản phẩm SKU đã mua
     */
    static async layChiTietDonHang(maDonHang) {
        const [orderRows] = await pool.query(`
            SELECT dh.*, nd.hoTen AS tenTaiKhoan, nd.email, mg.code AS maVoucherCode
            FROM DonHang dh
            JOIN NguoiDung nd ON dh.maNguoiDung = nd.maNguoiDung
            LEFT JOIN MaGiamGia mg ON dh.maCoupon = mg.maCoupon
            WHERE dh.maDonHang = ?
        `, [maDonHang]);

        if (orderRows.length === 0) return null;
        const donHang = orderRows[0];

        const [items] = await pool.query(`
            SELECT ct.*, sku.maVachSKU, sku.mauSac, sku.kichCo, sku.hinhAnhMau,
                   sp.maSanPham, sp.tenSanPham, sp.kieuDang,
                   (ct.soLuong * ct.donGiaLucMua) AS thanhTien
            FROM ChiTietDonHang ct
            JOIN BienTheSanPham_SKU sku ON ct.maSKU = sku.maSKU
            JOIN SanPham sp ON sku.maSanPham = sp.maSanPham
            WHERE ct.maDonHang = ?
        `, [maDonHang]);

        donHang.danhSachMatHang = items;

        // Lấy thông tin thanh toán nếu có
        const [ttRows] = await pool.query(`SELECT * FROM ThanhToan WHERE maDonHang = ?`, [maDonHang]);
        donHang.thongTinThanhToan = ttRows[0] || null;

        return donHang;
    }

    /**
     * CẬP NHẬT TRẠNG THÁI ĐƠN HÀNG (THEO BIỂU ĐỒ TRẠNG THÁI STATE MACHINE 5.1 & SƠ ĐỒ HOẠT ĐỘNG 2.5)
     * Nếu trạng thái chuyển sang 'DA_HUY' hoặc 'GIAO_THAT_BAI' => Tự động hoàn lại kho SKU!
     */
    static async capNhatTrangThaiDon(maDonHang, trangThaiMoi, lyDoHuy = '') {
        const connection = await pool.getConnection();
        try {
            await connection.beginTransaction();

            const [orderRows] = await connection.query(`SELECT * FROM DonHang WHERE maDonHang = ?`, [maDonHang]);
            if (orderRows.length === 0) throw new Error('Đơn hàng không tồn tại');
            const donHang = orderRows[0];

            // Nếu đơn đã hủy hoặc hoàn thành thì không cho đổi bừa bãi
            if (donHang.trangThaiDon === 'DA_HUY' || donHang.trangThaiDon === 'HOAN_THANH') {
                throw new Error(`Đơn hàng đã ở trạng thái ${donHang.trangThaiDon}, không thể thay đổi.`);
            }

            // Nếu chuyển sang ĐÃ HỦY hoặc GIAO THẤT BẠI: HOÀN TỒN KHO LẠI CHO CÁC MÃ SKU
            if (trangThaiMoi === 'DA_HUY' || trangThaiMoi === 'GIAO_THAT_BAI') {
                const [items] = await connection.query(`SELECT maSKU, soLuong FROM ChiTietDonHang WHERE maDonHang = ?`, [maDonHang]);
                for (const item of items) {
                    await ProductSKUDAO.hoanTonKhoSKU(connection, item.maSKU, item.soLuong);
                }
            }

            let extraSql = '';
            let params = [trangThaiMoi];

            if (trangThaiMoi === 'HOAN_THANH') {
                extraSql = ', trangThaiTT = "DA_THANH_TOAN"';
            }

            params.push(maDonHang);

            await connection.query(
                `UPDATE DonHang SET trangThaiDon = ? ${extraSql} WHERE maDonHang = ?`,
                params
            );

            await connection.commit();
            return { success: true, message: `Đã cập nhật trạng thái đơn #${maDonHang} thành công!` };
        } catch (error) {
            await connection.rollback();
            throw error;
        } finally {
            connection.release();
        }
    }

    /**
     * Xác nhận thanh toán VietQR thành công (Webhook hoặc Mô phỏng bấm nút thanh toán)
     */
    static async xacNhanThanhToanVietQR(maDonHang, maGiaoDich = 'MB_TXN_' + Date.now()) {
        const connection = await pool.getConnection();
        try {
            await connection.beginTransaction();

            await connection.query(`
                UPDATE DonHang 
                SET trangThaiTT = 'DA_THANH_TOAN', trangThaiDon = 'DANG_DONG_GOI' 
                WHERE maDonHang = ?
            `, [maDonHang]);

            await connection.query(`
                UPDATE ThanhToan 
                SET trangThaiTT = 'THANH_CONG', maGiaoDich = ?, thoiGianTT = NOW() 
                WHERE maDonHang = ?
            `, [maGiaoDich, maDonHang]);

            await connection.commit();
            return { success: true, message: 'Xác nhận thanh toán VietQR thành công! Đơn hàng đã chuyển sang Đang đóng gói.' };
        } catch (error) {
            await connection.rollback();
            throw error;
        } finally {
            connection.release();
        }
    }

    /**
     * Dành cho nhân viên kho: Xuất thông tin Phiếu Nhặt Hàng (Pick-list) theo Size/Màu
     */
    static async xuatPhieuNhatHang(maDonHang) {
        const donHang = await this.layChiTietDonHang(maDonHang);
        if (!donHang) return null;

        // Cập nhật trạng thái sang ĐANG_DONG_GOI nếu đang ở CHO_XAC_NHAN
        if (donHang.trangThaiDon === 'CHO_XAC_NHAN') {
            await pool.query(`UPDATE DonHang SET trangThaiDon = 'DANG_DONG_GOI' WHERE maDonHang = ?`, [maDonHang]);
            donHang.trangThaiDon = 'DANG_DONG_GOI';
        }

        return donHang;
    }

    /**
     * Dành cho Admin: Lấy báo cáo dòng tiền và chi tiết SKU xuất bán (Prompt 4)
     */
    static async layBaoCaoDoanhThuChiTiet({ tuNgay, denNgay, mocThoiGian = 'all' } = {}) {
        let whereClauses = ['1=1'];
        let params = [];

        if (mocThoiGian === 'today') {
            whereClauses.push('DATE(dh.ngayDat) = CURDATE()');
        } else if (mocThoiGian === '7days') {
            whereClauses.push('dh.ngayDat >= DATE_SUB(CURDATE(), INTERVAL 7 DAY)');
        } else if (mocThoiGian === 'this_month') {
            whereClauses.push('YEAR(dh.ngayDat) = YEAR(CURDATE()) AND MONTH(dh.ngayDat) = MONTH(CURDATE())');
        } else if (tuNgay && denNgay) {
            whereClauses.push('DATE(dh.ngayDat) BETWEEN ? AND ?');
            params.push(tuNgay, denNgay);
        }

        // 1. Danh sách đơn hàng
        const orderSql = `
            SELECT 
                dh.maDonHang, dh.ngayDat, dh.hoTenNhan, dh.soDienThoaiNhan, dh.diaChiGiao,
                dh.phuongThucTT, dh.trangThaiDon, dh.trangThaiTT,
                IFNULL(mg.code, 'Không áp dụng') AS maVoucherCode,
                dh.tongTienHang, dh.tienGiamGia, dh.thanhToanCuoi,
                nd.hoTen AS tenTaiKhoan, nd.email
            FROM DonHang dh
            JOIN NguoiDung nd ON dh.maNguoiDung = nd.maNguoiDung
            LEFT JOIN MaGiamGia mg ON dh.maCoupon = mg.maCoupon
            WHERE ${whereClauses.join(' AND ')}
            ORDER BY dh.maDonHang DESC
        `;
        const [orders] = await pool.query(orderSql, params);

        // 2. Chi tiết từng SKU xuất bán trong các đơn hàng này
        const itemSql = `
            SELECT 
                dh.maDonHang, dh.ngayDat, dh.trangThaiDon,
                sp.tenSanPham, sp.kieuDang,
                sku.maVachSKU, sku.mauSac, sku.kichCo,
                ct.soLuong, ct.donGiaLucMua,
                (ct.soLuong * ct.donGiaLucMua) AS thanhTien
            FROM DonHang dh
            JOIN ChiTietDonHang ct ON dh.maDonHang = ct.maDonHang
            JOIN BienTheSanPham_SKU sku ON ct.maSKU = sku.maSKU
            JOIN SanPham sp ON sku.maSanPham = sp.maSanPham
            WHERE ${whereClauses.join(' AND ')}
            ORDER BY dh.maDonHang DESC, ct.maChiTietDH ASC
        `;
        const [items] = await pool.query(itemSql, params);

        // 3. Thống kê tổng hợp số liệu
        let tongDoanhThuThucNhan = 0; // Chỉ tính đơn HOAN_THANH hoặc DA_THANH_TOAN
        let tongTienHang = 0;
        let tongTienGiamGia = 0;
        let tongSoSKUBan = 0;

        orders.forEach(o => {
            tongTienHang += parseFloat(o.tongTienHang || 0);
            tongTienGiamGia += parseFloat(o.tienGiamGia || 0);
            if (o.trangThaiTT === 'DA_THANH_TOAN' || o.trangThaiDon === 'HOAN_THANH') {
                tongDoanhThuThucNhan += parseFloat(o.thanhToanCuoi || 0);
            }
        });

        items.forEach(it => {
            if (it.trangThaiDon !== 'DA_HUY') {
                tongSoSKUBan += it.soLuong;
            }
        });

        return {
            orders,
            items,
            summary: {
                tongSoDon: orders.length,
                tongTienHang,
                tongTienGiamGia,
                tongDoanhThuThucNhan,
                tongSoSKUBan
            }
        };
    }
}

module.exports = OrderDAO;
