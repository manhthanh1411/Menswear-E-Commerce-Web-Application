/**
 * SIZE ADVISOR SERVICE (Tư vấn chọn Size thông minh)
 * Thiết kế theo Sơ đồ Hoạt động 2.2 & Class Diagram trong Đồ án
 * Thuật toán tính toán kích cỡ tối ưu dựa trên Chiều cao (cm), Cân nặng (kg) và Phom dáng (Slimfit / Regular / Oversize)
 */

class SizeAdvisorService {
    /**
     * Gợi ý kích cỡ dựa trên chỉ số nhân trắc học
     * @param {number} chieuCao - Chiều cao tính theo cm (VD: 172)
     * @param {number} canNang - Cân nặng tính theo kg (VD: 68)
     * @param {string} kieuDang - Phom dáng sản phẩm: 'Slimfit', 'Regular', 'Oversize'
     * @param {string} soThichMac - Sở thích: 'om_vua' (ôm body), 'vua_van' (chuẩn), 'rong_rai' (thoải mái)
     * @returns {Object} { sizeGoiY: string, lyDo: string, phuHop: string, cacSizeCoTheMac: Array }
     */
    static goiYChonSize(chieuCao, canNang, kieuDang = 'Regular', soThichMac = 'vua_van') {
        const height = parseFloat(chieuCao);
        const weight = parseFloat(canNang);

        if (isNaN(height) || isNaN(weight) || height <= 0 || weight <= 0) {
            return {
                sizeGoiY: 'M',
                lyDo: 'Thông số chiều cao/cân nặng không hợp lệ, mặc định chọn Size M.',
                phuHop: '70%'
            };
        }

        // Tính chỉ số BMI cơ bản
        const heightM = height / 100;
        const bmi = weight / (heightM * heightM);

        let size = 'M';
        let lyDo = '';

        // Ma trận size chuẩn nam giới Việt Nam
        if (weight < 53 && height < 165) {
            size = 'S';
            lyDo = 'Vóc dáng nhỏ gọn, Size S sẽ vừa vặn chiều dài lưng và vòng ngực.';
        } else if (weight <= 60 && height <= 168) {
            size = (soThichMac === 'rong_rai') ? 'M' : 'S';
            lyDo = 'Thân hình thanh mảnh, Size ' + size + ' mang lại cảm giác thoải mái nhất.';
        } else if (weight <= 68 && height <= 175) {
            size = (soThichMac === 'om_vua' && weight <= 62) ? 'S' : 'M';
            lyDo = 'Chỉ số chuẩn nam giới Việt Nam, Size ' + size + ' tôn dáng hoàn hảo.';
        } else if (weight <= 76 && height <= 180) {
            size = (soThichMac === 'om_vua' && weight <= 70) ? 'M' : 'L';
            lyDo = 'Vóc dáng cân đối/rắn rỏi, Size ' + size + ' giúp cử động vai và ngực thoải mái.';
        } else if (weight <= 85 && height <= 185) {
            size = (soThichMac === 'om_vua' && weight <= 78) ? 'L' : 'XL';
            lyDo = 'Thể hình cao to hoặc có bụng nhẹ, Size ' + size + ' là lựa chọn an toàn nhất.';
        } else {
            size = 'XXL';
            lyDo = 'Khuyên dùng Size XXL (hoặc XL phom rộng) để không bị kích ngực và bắp tay.';
        }

        // Tinh chỉnh theo kiểu dáng sản phẩm
        if (kieuDang === 'Slimfit') {
            if (bmi >= 23.5 && size !== 'XXL') {
                // Phom ôm mà người có da có thịt => khuyên tăng 1 size
                const sizes = ['S', 'M', 'L', 'XL', 'XXL'];
                const curIdx = sizes.indexOf(size);
                if (curIdx < sizes.length - 1 && soThichMac !== 'om_vua') {
                    size = sizes[curIdx + 1];
                    lyDo += ' Vì áo phom Slimfit ôm body, hệ thống tự động tăng 1 size (' + size + ') để bạn không bị bó cứng.';
                }
            }
        } else if (kieuDang === 'Oversize') {
            if (soThichMac === 'om_vua') {
                const sizes = ['S', 'M', 'L', 'XL', 'XXL'];
                const curIdx = sizes.indexOf(size);
                if (curIdx > 0) {
                    size = sizes[curIdx - 1];
                    lyDo += ' Vì sản phẩm thiết kế phom rộng Oversize, bạn có thể lùi 1 size (' + size + ') nếu thích gọn gàng.';
                }
            }
        }

        return {
            chieuCao: height,
            canNang: weight,
            bmi: bmi.toFixed(1),
            kieuDang,
            sizeGoiY: size,
            lyDo,
            doTinCay: '95%'
        };
    }
}

module.exports = SizeAdvisorService;
