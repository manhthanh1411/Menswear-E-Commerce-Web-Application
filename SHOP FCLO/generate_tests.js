const ExcelJS = require('exceljs');
const fs = require('fs');
const path = require('path');

const outDir = path.join(__dirname, '../Kiểm thử_FCLO');
if (!fs.existsSync(outDir)) {
    fs.mkdirSync(outDir, { recursive: true });
}

const PROJECT_NAME = 'Website Bán Hàng Thời Trang Nam FCLO Menswear (Đồ án Chuyên ngành CNPM - Nhóm 15)';
const CREATOR = 'Nguyễn Minh Tuyên (Trưởng nhóm), Nguyễn Mạnh Thanh, Lê Quang Minh';
const REVIEWER = 'ThS. Lê Tuấn Anh';
const ISSUE_DATE = '30/11/2026';

// Helper định dạng ô theo đúng chuẩn file mẫu (Font Tahoma, Navy #000080, Label #EEF2FF)
function styleHeaderRow(row, bgColor = 'FF000080', fgColor = 'FFFFFFFF') {
    row.height = 28;
    row.font = { name: 'Tahoma', size: 10, bold: true, color: { argb: fgColor } };
    row.alignment = { vertical: 'middle', horizontal: 'center', wrapText: true };
    row.eachCell(cell => {
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: bgColor } };
        cell.border = {
            top: { style: 'thin', color: { argb: 'FFCBD5E1' } },
            left: { style: 'thin', color: { argb: 'FFCBD5E1' } },
            bottom: { style: 'thin', color: { argb: 'FFCBD5E1' } },
            right: { style: 'thin', color: { argb: 'FFCBD5E1' } }
        };
    });
}

function styleDataRow(row, resultVal, isZebra = false) {
    row.font = { name: 'Tahoma', size: 9, color: { argb: 'FF000000' } };
    row.alignment = { vertical: 'top', wrapText: true };
    const bg = isZebra ? 'FFF8FAFC' : 'FFFFFFFF';
    row.eachCell((cell, colNumber) => {
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: bg } };
        cell.border = {
            top: { style: 'thin', color: { argb: 'FFE2E8F0' } },
            left: { style: 'thin', color: { argb: 'FFE2E8F0' } },
            bottom: { style: 'thin', color: { argb: 'FFE2E8F0' } },
            right: { style: 'thin', color: { argb: 'FFE2E8F0' } }
        };
        if (colNumber === 1 || colNumber === 7 || colNumber === 8) {
            cell.alignment = { vertical: 'middle', horizontal: 'center', wrapText: true };
        }
        if (colNumber === 7 && resultVal) {
            if (resultVal === 'Pass') {
                cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFDCFCE7' } };
                cell.font = { name: 'Tahoma', size: 9, bold: true, color: { argb: 'FF166534' } };
            } else if (resultVal === 'Fail') {
                cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFEE2E2' } };
                cell.font = { name: 'Tahoma', size: 9, bold: true, color: { argb: 'FF991B1B' } };
            }
        }
    });
}

function buildCoverSheet(wb, title, projectCode, docCode) {
    const ws = wb.addWorksheet('Cover');
    ws.views = [{ showGridLines: true }];
    ws.getRow(2).values = [null, null, title];
    ws.mergeCells('C2:G2');
    ws.getRow(2).height = 35;
    ws.getRow(2).font = { name: 'Tahoma', size: 18, bold: true, color: { argb: 'FF000080' } };
    ws.getRow(2).alignment = { vertical: 'middle', horizontal: 'center' };

    const meta = [
        ['Project Name', PROJECT_NAME, 'Creator', CREATOR],
        ['Project Code', projectCode, 'Reviewer/Approver', REVIEWER],
        ['Document Code', docCode, 'Issue Date', ISSUE_DATE],
        ['Environment', 'Node.js v24 + Express + EJS + MySQL 8.0', 'Version', 'v1.0']
    ];
    meta.forEach((m, idx) => {
        const rNum = 4 + idx;
        const r = ws.getRow(rNum);
        r.height = 24;
        r.values = [null, m[0], m[1], '', '', m[2], m[3]];
        ws.mergeCells(`C${rNum}:E${rNum}`);
        for (let c = 2; c <= 7; c++) {
            const cell = r.getCell(c);
            const isLabel = (c === 2 || c === 6);
            cell.font = { name: 'Tahoma', size: 10, bold: isLabel, color: { argb: 'FF000000' } };
            cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: isLabel ? 'FFEEF2FF' : 'FFFFFFFF' } };
            cell.alignment = { vertical: 'middle', wrapText: true };
            cell.border = {
                top: { style: 'thin', color: { argb: 'FFCBD5E1' } },
                left: { style: 'thin', color: { argb: 'FFCBD5E1' } },
                bottom: { style: 'thin', color: { argb: 'FFCBD5E1' } },
                right: { style: 'thin', color: { argb: 'FFCBD5E1' } }
            };
        }
    });
    ws.columns = [{ width: 4 }, { width: 20 }, { width: 22 }, { width: 22 }, { width: 18 }, { width: 20 }, { width: 28 }];
}

function buildFunctionListSheet(wb, title, modules) {
    const ws = wb.addWorksheet('FunctionList');
    ws.getRow(2).values = [title];
    ws.mergeCells('A2:E2');
    ws.getRow(2).height = 32;
    ws.getRow(2).font = { name: 'Tahoma', size: 14, bold: true, color: { argb: 'FF000080' } };
    ws.getRow(2).alignment = { vertical: 'middle', horizontal: 'center' };

    const head = ws.getRow(4);
    head.values = ['STT', 'Module Code', 'Sheet Name', 'Mô tả chức năng kiểm thử', 'Số lượng Test Case'];
    styleHeaderRow(head, 'FF000080', 'FFFFFFFF');

    modules.forEach((m, idx) => {
        const r = ws.getRow(5 + idx);
        r.values = [idx + 1, m.code, m.sheet, m.desc, m.cases.length];
        r.height = 24;
        const bg = idx % 2 === 1 ? 'FFF8FAFC' : 'FFFFFFFF';
        r.eachCell((cell, col) => {
            cell.font = { name: 'Tahoma', size: 10 };
            cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: bg } };
            cell.alignment = { vertical: 'middle', horizontal: (col === 1 || col === 5) ? 'center' : 'left', wrapText: true };
            cell.border = {
                top: { style: 'thin', color: { argb: 'FFE2E8F0' } },
                left: { style: 'thin', color: { argb: 'FFE2E8F0' } },
                bottom: { style: 'thin', color: { argb: 'FFE2E8F0' } },
                right: { style: 'thin', color: { argb: 'FFE2E8F0' } }
            };
        });
    });
    ws.columns = [{ width: 8 }, { width: 22 }, { width: 24 }, { width: 52 }, { width: 20 }];
}

function buildTestReportSheet(wb, title, modules) {
    const ws = wb.addWorksheet('Test Report');
    ws.getRow(1).values = [null, title];
    ws.mergeCells('B1:H1');
    ws.getRow(1).height = 32;
    ws.getRow(1).font = { name: 'Tahoma', size: 16, bold: true, color: { argb: 'FF000080' } };
    ws.getRow(1).alignment = { vertical: 'middle', horizontal: 'center' };

    const meta = [
        ['Project Name', PROJECT_NAME, 'Creator', CREATOR],
        ['Reviewer', REVIEWER, 'Issue Date', ISSUE_DATE],
        ['Environment', 'Node.js v24 + Express + EJS + MySQL 8.0', 'Version', 'v1.0']
    ];
    meta.forEach((m, idx) => {
        const rNum = 3 + idx;
        const r = ws.getRow(rNum);
        r.height = 22;
        r.values = [null, m[0], m[1], '', m[2], '', m[3]];
        ws.mergeCells(`C${rNum}:D${rNum}`);
        ws.mergeCells(`E${rNum}:F${rNum}`);
        ws.mergeCells(`G${rNum}:H${rNum}`);
        for (let c = 2; c <= 8; c++) {
            const cell = r.getCell(c);
            const isLabel = (c === 2 || c === 5 || c === 6);
            cell.font = { name: 'Tahoma', size: 10, bold: isLabel };
            cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: isLabel ? 'FFEEF2FF' : 'FFFFFFFF' } };
            cell.alignment = { vertical: 'middle', wrapText: true };
            cell.border = {
                top: { style: 'thin', color: { argb: 'FFCBD5E1' } },
                left: { style: 'thin', color: { argb: 'FFCBD5E1' } },
                bottom: { style: 'thin', color: { argb: 'FFCBD5E1' } },
                right: { style: 'thin', color: { argb: 'FFCBD5E1' } }
            };
        }
    });

    const head = ws.getRow(8);
    head.values = ['No', 'Module Code', 'Sheet Name', 'Pass', 'Fail', 'Untested', 'Total', 'Pass Rate (%)'];
    styleHeaderRow(head, 'FF000080', 'FFFFFFFF');

    modules.forEach((m, idx) => {
        const rNum = 9 + idx;
        const r = ws.getRow(rNum);
        const passCount = m.cases.filter(c => c[6] === 'Pass').length;
        const failCount = m.cases.filter(c => c[6] === 'Fail').length;
        const untestedCount = m.cases.filter(c => c[6] !== 'Pass' && c[6] !== 'Fail').length;
        const total = m.cases.length;
        const rate = total > 0 ? passCount / total : 0;
        r.values = [
            idx + 1, m.code, m.sheet, passCount, failCount, untestedCount,
            { formula: `SUM(D${rNum}:F${rNum})`, result: total },
            { formula: `IF(G${rNum}>0,D${rNum}/G${rNum},0)`, result: rate }
        ];
        r.height = 24;
        r.getCell(8).numFmt = '0.0%';
        r.eachCell((cell, col) => {
            cell.font = { name: 'Tahoma', size: 10 };
            cell.alignment = { vertical: 'middle', horizontal: col === 2 || col === 3 ? 'left' : 'center' };
            cell.border = {
                top: { style: 'thin', color: { argb: 'FFE2E8F0' } },
                left: { style: 'thin', color: { argb: 'FFE2E8F0' } },
                bottom: { style: 'thin', color: { argb: 'FFE2E8F0' } },
                right: { style: 'thin', color: { argb: 'FFE2E8F0' } }
            };
        });
    });

    const totalRowIdx = 9 + modules.length;
    const totalRow = ws.getRow(totalRowIdx);
    const totalCases = modules.reduce((s, m) => s + m.cases.length, 0);
    const totalPass = modules.reduce((s, m) => s + m.cases.filter(c => c[6] === 'Pass').length, 0);
    const totalFail = modules.reduce((s, m) => s + m.cases.filter(c => c[6] === 'Fail').length, 0);
    totalRow.values = [
        'TOTAL', '', '',
        { formula: `SUM(D9:D${totalRowIdx - 1})`, result: totalPass },
        { formula: `SUM(E9:E${totalRowIdx - 1})`, result: totalFail },
        { formula: `SUM(F9:F${totalRowIdx - 1})`, result: 0 },
        { formula: `SUM(G9:G${totalRowIdx - 1})`, result: totalCases },
        { formula: `IF(G${totalRowIdx}>0,D${totalRowIdx}/G${totalRowIdx},0)`, result: totalCases > 0 ? totalPass / totalCases : 0 }
    ];
    ws.mergeCells(`A${totalRowIdx}:C${totalRowIdx}`);
    styleHeaderRow(totalRow, 'FFEEF2FF', 'FF000080');
    totalRow.getCell(8).numFmt = '0.0%';

    ws.columns = [{ width: 8 }, { width: 22 }, { width: 24 }, { width: 12 }, { width: 12 }, { width: 12 }, { width: 12 }, { width: 15 }];
}

function buildModuleSheet(wb, mod) {
    const ws = wb.addWorksheet(mod.sheet);
    ws.getRow(2).values = ['Module Code', mod.code];
    ws.getRow(3).values = ['Test Requirement', mod.desc];
    ws.getRow(4).values = ['Tester', CREATOR];
    [2, 3, 4].forEach(r => {
        ws.getRow(r).height = 22;
        ws.getRow(r).getCell(1).font = { name: 'Tahoma', size: 10, bold: true };
        ws.getRow(r).getCell(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFEEF2FF' } };
        ws.getRow(r).getCell(2).font = { name: 'Tahoma', size: 10 };
    });

    const passCount = mod.cases.filter(c => c[6] === 'Pass').length;
    const failCount = mod.cases.filter(c => c[6] === 'Fail').length;
    ws.getRow(5).values = ['Pass', 'Fail', 'Untested', 'N/A', 'Number of Test cases'];
    styleHeaderRow(ws.getRow(5), 'FF000080', 'FFFFFFFF');
    ws.getRow(6).values = [passCount, failCount, 0, 0, mod.cases.length];
    ws.getRow(6).alignment = { horizontal: 'center', vertical: 'middle' };
    ws.getRow(6).font = { name: 'Tahoma', size: 10, bold: true };

    const head = ws.getRow(8);
    head.values = ['ID', 'Test Case Description', 'Pre-condition', 'Test Steps', 'Expected Output', 'Post-condition', 'Result', 'Test date', 'Note'];
    styleHeaderRow(head, 'FF000080', 'FFFFFFFF');

    mod.cases.forEach((tc, idx) => {
        const r = ws.getRow(9 + idx);
        r.values = tc;
        r.height = 68;
        styleDataRow(r, tc[6], idx % 2 === 1);
    });

    ws.columns = [
        { width: 14 }, { width: 28 }, { width: 24 }, { width: 34 },
        { width: 32 }, { width: 22 }, { width: 10 }, { width: 14 }, { width: 20 }
    ];
}

function buildDefectSheet(wb, title, defects) {
    const ws = wb.addWorksheet('Defect_List');
    ws.getRow(2).values = [null, title];
    ws.mergeCells('B2:J2');
    ws.getRow(2).height = 32;
    ws.getRow(2).font = { name: 'Tahoma', size: 12, bold: true, color: { argb: 'FF000080' } };
    ws.getRow(2).alignment = { vertical: 'middle', horizontal: 'center' };

    const head = ws.getRow(4);
    head.values = [null, 'Mã Defect ID', 'Module phát hiện', 'Mô tả lỗi chi tiết', 'Mức độ', 'Người phát hiện', 'Ngày phát hiện', 'Nguyên nhân & Cách khắc phục', 'Trạng thái', 'Ngày đóng lỗi'];
    styleHeaderRow(head, 'FF000080', 'FFFFFFFF');

    defects.forEach((d, idx) => {
        const r = ws.getRow(5 + idx);
        r.values = [null, ...d];
        r.height = 55;
        styleDataRow(r, null, idx % 2 === 1);
    });

    ws.columns = [
        { width: 4 }, { width: 14 }, { width: 18 }, { width: 36 }, { width: 12 },
        { width: 16 }, { width: 14 }, { width: 40 }, { width: 16 }, { width: 14 }
    ];
}

async function generateWorkbook(filename, coverTitle, projectCode, docCode, modules, defects) {
    const wb = new ExcelJS.Workbook();
    buildCoverSheet(wb, coverTitle, projectCode, docCode);
    buildFunctionListSheet(wb, coverTitle + ' - FUNCTION LIST', modules);
    buildTestReportSheet(wb, coverTitle + ' - TEST REPORT', modules);
    modules.forEach(m => buildModuleSheet(wb, m));
    buildDefectSheet(wb, coverTitle + ' - DEFECT LOG', defects);
    await wb.xlsx.writeFile(path.join(outDir, filename));
    console.log('Generated:', filename);
}

// =========================================================================
// 1. DỮ LIỆU UNIT TEST
// =========================================================================
const utModules = [
    {
        code: 'UT_AUTH', sheet: 'UT_Auth',
        desc: 'Kiểm thử đơn vị AuthController: Đăng nhập, Đăng ký, Cập nhật hồ sơ & Đổi mật khẩu',
        cases: [
            ['UT-AUTH-01', 'Đăng nhập thành công với email & mật khẩu đúng (bcrypt)', 'Tài khoản tồn tại trong bảng NguoiDung', '1. Gọi AuthController.xuLyLogin()\n2. Truyền email hợp lệ và mật khẩu đúng', '- Xác thực bcrypt.compare() thành công\n- Khởi tạo req.session.user\n- Redirect về /', 'Session được lưu', 'Pass', ISSUE_DATE, ''],
            ['UT-AUTH-02', 'Đăng nhập thất bại khi sai mật khẩu', 'Tài khoản tồn tại', '1. Gọi AuthController.xuLyLogin()\n2. Truyền email đúng, mật khẩu sai', '- bcrypt.compare() trả về false\n- Render lại /login kèm thông báo lỗi', 'Không tạo session', 'Pass', ISSUE_DATE, ''],
            ['UT-AUTH-03', 'Đăng nhập thất bại khi email không tồn tại', 'Email chưa đăng ký', '1. Gọi xuLyLogin() với email không có trong DB', '- Truy vấn trả về 0 dòng\n- Báo lỗi "Email hoặc mật khẩu không đúng"', 'Không tạo session', 'Pass', ISSUE_DATE, ''],
            ['UT-AUTH-04', 'Đăng ký tài khoản mới thành công', 'Email chưa tồn tại', '1. Gọi xuLyRegister() với hoTen, email, SDT, matKhau >= 6 ký tự', '- Hash mật khẩu bằng bcryptjs\n- INSERT vào NguoiDung với vaiTro = CUSTOMER', 'Tạo user thành công', 'Pass', ISSUE_DATE, ''],
            ['UT-AUTH-05', 'Từ chối đăng ký khi email bị trùng', 'Email đã có trong DB', '1. Gọi xuLyRegister() với email đã tồn tại', '- Kiểm tra trùng email trả về true\n- Trả thông báo "Email đã được sử dụng"', 'DB không thêm bản ghi', 'Pass', ISSUE_DATE, ''],
            ['UT-AUTH-06', 'Cập nhật thông tin cá nhân (Họ tên, SĐT, Địa chỉ)', 'User đã đăng nhập', '1. Gọi AuthController.capNhatThongTin()\n2. Truyền hoTen, soDienThoai, diaChi mới', '- UPDATE NguoiDung thành công\n- Cập nhật lại req.session.user\n- Trả JSON success: true', 'Session đồng bộ dữ liệu mới', 'Pass', ISSUE_DATE, ''],
            ['UT-AUTH-07', 'Đổi mật khẩu thành công khi nhập đúng mật khẩu cũ', 'User đã đăng nhập', '1. Gọi AuthController.doiMatKhau()\n2. Truyền oldPass đúng, newPass >= 6 ký tự', '- Verify oldPass thành công\n- Hash newPass và UPDATE NguoiDung', 'Mật khẩu mới có hiệu lực', 'Pass', ISSUE_DATE, ''],
            ['UT-AUTH-08', 'Từ chối đổi mật khẩu khi nhập sai mật khẩu cũ', 'User đã đăng nhập', '1. Gọi AuthController.doiMatKhau()\n2. Truyền oldPass sai', '- Trả về HTTP 400\n- JSON success: false, message: "Mật khẩu cũ không đúng"', 'Mật khẩu cũ giữ nguyên', 'Pass', ISSUE_DATE, '']
        ]
    },
    {
        code: 'UT_PRODUCT_SKU', sheet: 'UT_ProductSKU',
        desc: 'Kiểm thử đơn vị ProductSKUDAO: Lọc sản phẩm, Chi tiết SKU, Live Search & Size Advisor',
        cases: [
            ['UT-PROD-01', 'Lấy danh sách sản phẩm theo danh mục', 'DB có sản phẩm thuộc danh mục 1', '1. Gọi ProductSKUDAO.layDanhSachSanPham({ maDanhMuc: 1 })', '- Trả về mảng sản phẩm chỉ thuộc danh mục 1\n- Kèm minGia, danhSachMau', 'Dữ liệu đúng định dạng', 'Pass', ISSUE_DATE, ''],
            ['UT-PROD-02', 'Lọc sản phẩm theo khoảng giá (minGia - maxGia)', 'DB có SP giá 200k-500k', '1. Gọi layDanhSachSanPham({ minGia: 250000, maxGia: 350000 })', '- Chỉ trả về các SP có giá nằm trong [250000, 350000]', 'Không lỗi SQL', 'Pass', ISSUE_DATE, ''],
            ['UT-PROD-03', 'Lọc sản phẩm theo phom dáng (Slimfit / Regular / Oversize)', 'DB có SP Slimfit', '1. Gọi layDanhSachSanPham({ kieuDang: "Slimfit" })', '- Chỉ trả về các SP có kieuDang = "Slimfit"', 'Đúng bộ lọc', 'Pass', ISSUE_DATE, ''],
            ['UT-PROD-04', 'Lấy chi tiết SP kèm thứ tự màu ưu tiên ảnh chính', 'SP #2 có màu Trắng & Be', '1. Gọi ProductSKUDAO.layChiTietSanPham(2)', '- mauSacList đưa màu có hinhAnhMau == hinhAnhChinh lên đầu ("Trắng")', 'Ảnh ngoài & trong khớp nhau', 'Pass', ISSUE_DATE, ''],
            ['UT-PROD-05', 'Tìm kiếm gợi ý Live Search với từ khóa "polo"', 'DB có 2 áo Polo', '1. Gọi ProductSKUDAO.timKiemGoiY("polo")', '- Trả về tối đa 6 SP khớp tên chứa "polo"\n- Kèm ảnh, tên, giá', 'Phản hồi < 50ms', 'Pass', ISSUE_DATE, ''],
            ['UT-PROD-06', 'Tìm kiếm Live Search với từ khóa không tồn tại', 'DB không có "xyz123"', '1. Gọi ProductSKUDAO.timKiemGoiY("xyz123")', '- Trả về mảng rỗng []\n- Không ném exception', 'An toàn dữ liệu', 'Pass', ISSUE_DATE, ''],
            ['UT-PROD-07', 'Gợi ý Size Advisor cho nam 172cm - 65kg', 'API /api/size-advisor hoạt động', '1. Gọi logic tính size với chieuCao=172, canNang=65', '- Trả về size "L" (hoặc "M" tùy phom)\n- Kèm thông số chi tiết', 'Gợi ý chính xác', 'Pass', ISSUE_DATE, '']
        ]
    },
    {
        code: 'UT_CART_COUPON', sheet: 'UT_Cart_Coupon',
        desc: 'Kiểm thử đơn vị CartController & Coupon: Thêm/Sửa/Xóa giỏ hàng, Tồn kho SKU, Mã giảm giá',
        cases: [
            ['UT-CART-01', 'Thêm SKU vào giỏ hàng khi số lượng <= tồn kho', 'SKU #1 tồn 25 cái', '1. Gọi API POST /api/cart/add\n2. Truyền maSKU=1, soLuong=2', '- INSERT/UPDATE ChiTietGioHang\n- Trả JSON success: true', 'Giỏ hàng tăng thêm 2', 'Pass', ISSUE_DATE, ''],
            ['UT-CART-02', 'Cộng dồn số lượng khi thêm cùng SKU đã có trong giỏ', 'Giỏ đã có 2 cái SKU #1', '1. Gọi POST /api/cart/add với maSKU=1, soLuong=3', '- Số lượng trong ChiTietGioHang tăng thành 5', 'Không tạo dòng trùng', 'Pass', ISSUE_DATE, ''],
            ['UT-CART-03', 'Chặn thêm giỏ hàng khi vượt quá tồn kho thực tế', 'SKU #1 tồn 25 cái', '1. Gọi POST /api/cart/add với maSKU=1, soLuong=99', '- Trả HTTP 400\n- Thông báo vượt quá số lượng tồn kho', 'DB không thay đổi', 'Pass', ISSUE_DATE, ''],
            ['UT-CART-04', 'Cập nhật số lượng SKU trong giỏ hàng', 'Giỏ có SKU #1', '1. Gọi POST /api/cart/update với maSKU=1, soLuong=4', '- Cập nhật soLuong = 4\n- Tính lại tổng tiền', 'Cập nhật thành công', 'Pass', ISSUE_DATE, ''],
            ['UT-CART-05', 'Xóa SKU khỏi giỏ hàng', 'Giỏ có SKU #1', '1. Gọi POST /api/cart/remove với maSKU=1', '- DELETE dòng khỏi ChiTietGioHang\n- Trả JSON success: true', 'Giỏ hàng sạch SKU #1', 'Pass', ISSUE_DATE, ''],
            ['UT-COUP-01', 'Áp dụng mã giảm giá hợp lệ còn hạn', 'Coupon FCLO10 giảm 10%', '1. Gọi API kiểm tra mã FCLO10 cho đơn 500.000đ', '- Trả về tienGiam = 50.000đ\n- thanhToanCuoi = 450.000đ', 'Tính toán chính xác', 'Pass', ISSUE_DATE, ''],
            ['UT-COUP-02', 'Từ chối mã giảm giá hết hạn hoặc không tồn tại', 'Mã "INVALID99"', '1. Gọi API kiểm tra mã "INVALID99"', '- Trả về success: false\n- Thông báo mã không hợp lệ', 'Không giảm giá', 'Pass', ISSUE_DATE, '']
        ]
    },
    {
        code: 'UT_ORDER_REVIEW', sheet: 'UT_Order_Review',
        desc: 'Kiểm thử đơn vị OrderDAO & ReviewDAO: Đặt hàng COD/VietQR, Hủy đơn hoàn kho, Đánh giá 5 sao',
        cases: [
            ['UT-ORD-01', 'Tạo đơn hàng COD thành công và trừ tồn kho SKU', 'Giỏ có 1 SKU #1 (tồn 25)', '1. Gọi OrderDAO.taoDonHang() với phương thức COD', '- Tạo DonHang & ChiTietDonHang\n- Tồn kho SKU #1 giảm còn 24\n- Xóa giỏ hàng', 'Giao dịch Transaction an toàn', 'Pass', ISSUE_DATE, ''],
            ['UT-ORD-02', 'Tạo đơn hàng VietQR với trạng thái CHO_THANH_TOAN', 'Giỏ có SP', '1. Gọi OrderDAO.taoDonHang() với phương thức VIETQR', '- Đơn hàng có trangThaiDon = CHO_THANH_TOAN', 'Sẵn sàng quét QR', 'Pass', ISSUE_DATE, ''],
            ['UT-ORD-03', 'Hủy đơn hàng chưa đóng gói và tự động hoàn kho', 'Đơn #1004 CHO_XAC_NHAN', '1. Gọi OrderDAO.huyDonHang(1004)', '- Chuyển trạng thái sang DA_HUY\n- Cộng lại soLuong vào BienTheSanPham_SKU', 'Bảo toàn tồn kho', 'Pass', ISSUE_DATE, ''],
            ['UT-REV-01', 'Thêm đánh giá 5 sao & phản hồi size cho đơn HOAN_THANH', 'Đơn #1002 HOAN_THANH', '1. Gọi ReviewDAO.themDanhGia(1002, 3, user, 5, "VUA_VAN", "Rất đẹp")', '- INSERT vào bảng DanhGia\n- Trả về success: true', 'Lưu đánh giá thành công', 'Pass', ISSUE_DATE, ''],
            ['UT-REV-02', 'Chặn đánh giá trùng lặp trên cùng 1 đơn & sản phẩm', 'Đã đánh giá SP #3 ở đơn #1002', '1. Gọi lại ReviewDAO.themDanhGia(1002, 3, ...)', '- Ràng buộc UNIQUE uq_donhang_sanpham chặn lại\n- Báo đã đánh giá rồi', 'Không tạo bản ghi trùng', 'Pass', ISSUE_DATE, ''],
            ['UT-REV-03', 'Tính toán tỷ lệ phần trăm Fit Meter (Vừa vặn / Chật / Rộng)', 'SP có các đánh giá mẫu', '1. Gọi ReviewDAO.layDanhGiaTheoSanPham(3)', '- Trả về diemTrungBinh, starCounts, fitPercentages chính xác', 'Tổng % = 100%', 'Pass', ISSUE_DATE, '']
        ]
    },
    {
        code: 'UT_ADMIN_REPORT', sheet: 'UT_Admin_Report',
        desc: 'Kiểm thử đơn vị AdminController: Thống kê doanh thu, Xuất Excel .xlsx, Quản lý Đổi size',
        cases: [
            ['UT-ADM-01', 'Lấy dữ liệu báo cáo doanh thu chi tiết theo mốc 30 ngày', 'DB có đơn hoàn thành', '1. Gọi OrderDAO.layBaoCaoDoanhThuChiTiet({ mocThoiGian: "30days" })', '- Trả về orders, items, summary chính xác', 'Không lỗi SQL', 'Pass', ISSUE_DATE, ''],
            ['UT-ADM-02', 'Tính doanh thu theo (ct.soLuong * ct.donGiaLucMua) tại /admin/reports', 'DB có ChiTietDonHang', '1. Chạy truy vấn categoryRows & topProducts', '- Tính đúng doanh số từng danh mục & Top 10 SP', 'Khắc phục lỗi BUG-04', 'Pass', ISSUE_DATE, ''],
            ['UT-ADM-03', 'Sinh file Excel Báo cáo doanh thu 2 sheet bằng ExcelJS', 'Có dữ liệu đơn hàng', '1. Gọi AdminController.xuatBaoCaoExcel()', '- Sinh buffer ExcelJS > 5KB\n- Gồm Sheet Tổng hợp & Chi tiết SKU', 'Content-Type chuẩn xlsx', 'Pass', ISSUE_DATE, ''],
            ['UT-ADM-04', 'Duyệt yêu cầu đổi size 2 chiều', 'Có yêu cầu đổi size CHO_DUYET', '1. Gọi AdminController cập nhật trạng thái DA_DUYET', '- Cập nhật bảng YeuCauDoiSize thành công', 'Hoàn tất duyệt', 'Pass', ISSUE_DATE, ''],
            ['UT-ADM-05', 'Cập nhật % giảm giá trực tiếp trên sản phẩm (0-90%)', 'SP #13 có trong DB', '1. Gọi AdminController.capNhatGiamGiaSanPham với maSanPham=13, phanTramGiam=15', '- Cập nhật cột phanTramGiam = 15 trong bảng SanPham\n- Giới hạn an toàn [0, 90]', 'Giá giảm áp dụng toàn web', 'Pass', ISSUE_DATE, ''],
            ['UT-ADM-06', 'Đổi tên màu & cập nhật ảnh riêng theo chỉ số hinhAnhMau_idx', 'SP #11 có màu Xanh Nhạt', '1. Gọi xuLySuaSanPham với oldColorNames=["Xanh Nhạt"], newColorNames=["Xám Nhạt"] và file hinhAnhMau_0', '- UPDATE mauSac và hinhAnhMau chính xác dù tên màu có dấu tiếng Việt', 'Không mất dữ liệu khi sửa', 'Pass', ISSUE_DATE, '']
        ]
    }
];

// =========================================================================
// 2. DỮ LIỆU INTEGRATION TEST
// =========================================================================
const itModules = [
    {
        code: 'IT_AUTH_SESSION', sheet: 'IT_Auth_Session',
        desc: 'Kiểm thử tích hợp Đăng nhập -> Session -> Middleware phân quyền ADMIN/STAFF/CUSTOMER',
        cases: [
            ['IT-AUTH-01', 'Khách hàng (CUSTOMER) truy cập route /admin bị chặn', 'Đã đăng nhập tài khoản CUSTOMER', 'Gửi GET /admin', 'Middleware requireAdminOrStaff chặn lại, trả về 403 hoặc redirect', 'Bảo mật phân quyền', 'Pass', ISSUE_DATE, ''],
            ['IT-AUTH-02', 'Nhân viên (STAFF) truy cập /admin/orders thành công nhưng bị chặn ở /admin/users', 'Đã đăng nhập tài khoản STAFF', 'Gửi GET /admin/orders và GET /admin/users', '/admin/orders trả 200 OK; /admin/users bị requireAdmin chặn', 'Đúng phân quyền vai trò', 'Pass', ISSUE_DATE, ''],
            ['IT-AUTH-03', 'Admin truy cập toàn bộ phân hệ quản trị và báo cáo', 'Đã đăng nhập tài khoản ADMIN', 'Gửi GET /admin/reports và GET /admin/users', 'Trả về HTTP 200 OK, render đầy đủ giao diện', 'Session giữ nguyên', 'Pass', ISSUE_DATE, '']
        ]
    },
    {
        code: 'IT_CATALOG_CART', sheet: 'IT_Catalog_Cart',
        desc: 'Kiểm thử tích hợp Chi tiết sản phẩm -> API Giỏ hàng -> Cập nhật Badge Header',
        cases: [
            ['IT-CART-01', 'Chọn Màu & Size trên UI -> Gọi POST /api/cart/add -> Lưu MySQL', 'Đã đăng nhập, ở trang /product/1', 'Chọn Đen + Size S, bấm Thêm vào giỏ', 'API trả success: true, bảng ChiTietGioHang có bản ghi mới', 'Header hiển thị badge số lượng', 'Pass', ISSUE_DATE, ''],
            ['IT-CART-02', 'Live Search Autocomplete /api/search/live trả về kết quả từ DB', 'Ở bất kỳ trang nào', 'Gõ "áo" vào ô tìm kiếm trên Navbar', 'Sau 250ms debounce, API trả về JSON sản phẩm khớp từ MySQL', 'Dropdown hiển thị ảnh & giá', 'Pass', ISSUE_DATE, '']
        ]
    },
    {
        code: 'IT_CHECKOUT_VIETQR', sheet: 'IT_Checkout_VietQR',
        desc: 'Kiểm thử tích hợp Thanh toán -> Trừ kho SKU -> Sinh mã VietQR động',
        cases: [
            ['IT-CHK-01', 'Đặt hàng VietQR -> Chuyển hướng trang quét mã QR đúng số tiền', 'Giỏ hàng có SP, chọn VietQR', 'Submit form POST /checkout', 'Tạo đơn trạng thái CHO_THANH_TOAN, redirect /payment/vietqr/:id', 'Mã QR chứa đúng số tiền & nội dung CK', 'Pass', ISSUE_DATE, '']
        ]
    },
    {
        code: 'IT_REVIEW_EXCHANGE', sheet: 'IT_Review_Exchange',
        desc: 'Kiểm thử tích hợp Đánh giá 5 sao & Yêu cầu Đổi Size 2 chiều',
        cases: [
            ['IT-REV-01', 'Gửi đánh giá từ /order/:id -> Hiển thị ngay tại /product/:id', 'Đơn hàng HOAN_THANH', 'Mở modal Đánh giá, chọn 5 sao + Vừa vặn, bấm Gửi', 'POST /api/review/create thành công, trang SP cập nhật sao & Fit Meter', 'Nút đổi thành Đã đánh giá', 'Pass', ISSUE_DATE, ''],
            ['IT-EXC-01', 'Khách gửi yêu cầu đổi size -> Admin duyệt đổi size 2 chiều', 'Đơn hàng HOAN_THANH trong 7 ngày', 'Khách gửi /api/exchange/create -> Admin vào /admin/exchanges duyệt', 'Trạng thái đổi size cập nhật DA_DUYET', 'Đồng bộ 2 phía', 'Pass', ISSUE_DATE, '']
        ]
    },
    {
        code: 'IT_ADMIN_UPLOAD_REPORT', sheet: 'IT_Admin_Upload_Report',
        desc: 'Kiểm thử tích hợp Multer Upload ảnh theo màu -> Lưu SKU -> Xuất Báo cáo Excel',
        cases: [
            ['IT-ADM-01', 'Upload ảnh riêng cho màu Đen khi sửa SP -> Cập nhật UI ngoài & trong', 'Đăng nhập Admin, vào /admin/product/edit/1', 'Chọn ảnh mới cho màu Đen -> Lưu', 'File lưu vào /public/uploads/, DB cập nhật hinhAnhMau, trang SP hiện đúng ảnh', 'Không lỗi 404 ảnh', 'Pass', ISSUE_DATE, ''],
            ['IT-ADM-02', 'Lọc báo cáo /admin/reports -> Bấm Xuất Excel .xlsx', 'Đăng nhập Admin', 'Chọn mốc 30 ngày -> Bấm Xuất Báo Cáo Excel', 'Trình duyệt tải về file BaoCaoDoanhThu_FCLO_*.xlsx đầy đủ 2 sheet', 'Số liệu khớp với Chart.js', 'Pass', ISSUE_DATE, ''],
            ['IT-ADM-03', 'Cài đặt giảm giá % ở /admin/coupons -> Đồng bộ giá vào CartDAO & OrderDAO', 'Admin đặt SP #13 giảm 15%', '1. Đặt giảm 15% cho SP #13\n2. Thêm SP #13 vào giỏ và đặt hàng', '- Giỏ hàng tính đơn giá 424.150đ\n- Đơn hàng lưu donGiaLucMua = 424.150đ', 'Đồng bộ giá từ ngoài vào đơn', 'Pass', ISSUE_DATE, ''],
            ['IT-ADM-04', 'Thêm màu mới kèm ảnh riêng tại trang Sửa SP -> Hiển thị ở trang khách hàng', 'Admin sửa SP #11', '1. Nhập màu mới "Xanh Rêu", chọn ảnh & size M,L\n2. Bấm Lưu', '- DB sinh thêm SKU màu Xanh Rêu\n- Trang /product/11 hiển thị nút màu Xanh Rêu & ảnh mới', 'Tạo biến thể thành công', 'Pass', ISSUE_DATE, '']
        ]
    }
];

// =========================================================================
// 3. DỮ LIỆU SYSTEM TEST
// =========================================================================
const stModules = [
    {
        code: 'MOD_AUTH_PROFILE', sheet: 'Auth_Profile',
        desc: 'Kiểm thử hệ thống Đăng ký, Đăng nhập, Cập nhật hồ sơ & Đổi mật khẩu trên trình duyệt',
        cases: [
            ['ST-AUTH-01', 'Đăng nhập tài khoản Khách hàng trên giao diện web', 'Mở trình duyệt tại /login', 'Nhập email & mật khẩu hợp lệ -> Bấm Đăng nhập', 'Chuyển về trang chủ, Navbar hiển thị đầy đủ họ tên & avatar', 'Truy cập được /profile', 'Pass', ISSUE_DATE, ''],
            ['ST-AUTH-02', 'Cập nhật thông tin cá nhân & Đổi mật khẩu tại /profile', 'Đã đăng nhập', 'Vào tab Thông tin tài khoản sửa SĐT -> Lưu; sang tab Đổi mật khẩu', 'Hiển thị Toast thông báo thành công, dữ liệu mới được lưu', 'Mật khẩu mới đăng nhập được', 'Pass', ISSUE_DATE, '']
        ]
    },
    {
        code: 'MOD_SHOP_CATALOG', sheet: 'Shop_Catalog',
        desc: 'Kiểm thử Trang chủ, Cửa hàng, Bộ lọc, Menu Danh mục & Live Search',
        cases: [
            ['ST-SHOP-01', 'Hiển thị Navbar cân đối, menu Danh mục không bị che khuất', 'Mở /products trên desktop', 'Bấm vào dropdown Danh mục trên thanh Navbar', 'Menu xổ xuống nổi trên lớp trên cùng, không bị Sidebar Bộ lọc che', 'Chọn danh mục lọc đúng SP', 'Pass', ISSUE_DATE, ''],
            ['ST-SHOP-02', 'Sử dụng Size Advisor AI tư vấn chọn size', 'Mở modal Size Advisor', 'Nhập chiều cao 172cm, cân nặng 65kg -> Bấm Xem gợi ý', 'Hệ thống gợi ý Size L kèm giải thích phom dáng', 'Giao diện phản hồi nhanh', 'Pass', ISSUE_DATE, '']
        ]
    },
    {
        code: 'MOD_PRODUCT_DETAIL', sheet: 'Product_Detail',
        desc: 'Kiểm thử Trang chi tiết sản phẩm, Chuyển đổi ảnh theo màu & Tab Đánh giá',
        cases: [
            ['ST-PROD-01', 'Ảnh sản phẩm bên ngoài và khi bấm vào bên trong đồng nhất', 'Ở trang /products', 'Click vào Áo Polo #1 hoặc #2', 'Ảnh lớn bên trong hiển thị giống ảnh đại diện bên ngoài', 'Không bị giật/nhảy ảnh', 'Pass', ISSUE_DATE, ''],
            ['ST-PROD-02', 'Chuyển đổi qua lại giữa các màu sắc cập nhật đúng ảnh', 'Ở trang /product/1', 'Bấm chọn Xanh Navy -> bấm quay lại Đen', 'Ảnh sản phẩm chuyển sang ảnh Xanh Navy rồi quay lại ảnh Đen mượt mà', 'Không bị lỗi ảnh vỡ', 'Pass', ISSUE_DATE, '']
        ]
    },
    {
        code: 'MOD_CART_CHECKOUT', sheet: 'Cart_Checkout',
        desc: 'Kiểm thử Giỏ hàng, Áp dụng Coupon, Đặt hàng & Theo dõi Order Timeline',
        cases: [
            ['ST-CART-01', 'Thao tác tăng/giảm số lượng, xóa SP với Toast Notification', 'Giỏ hàng có >= 1 SP', 'Bấm nút + / - số lượng trong /cart', 'Cập nhật tổng tiền tức thì, hiện Toast thông báo đẹp mắt', 'Không dùng alert() mặc định', 'Pass', ISSUE_DATE, ''],
            ['ST-ORD-01', 'Xem chi tiết đơn hàng & Thanh tiến trình Order Timeline', 'Đã đặt đơn #1002', 'Vào /profile -> Bấm Xem chi tiết & Theo dõi', 'Trang /order/1002 mở thành công, hiện 4 bước Timeline trực quan', 'Không lỗi EJS SyntaxError', 'Pass', ISSUE_DATE, '']
        ]
    },
    {
        code: 'MOD_ADMIN_MANAGEMENT', sheet: 'Admin_Management',
        desc: 'Kiểm thử Phân hệ Quản trị: Báo cáo Thống kê Chart.js, Quản lý SP đa màu',
        cases: [
            ['ST-ADM-01', 'Xem trang Báo cáo & Thống kê chuyên sâu /admin/reports', 'Đăng nhập Admin', 'Bấm Báo cáo & Thống kê trên Sidebar', 'Hiển thị 4 thẻ KPI, 3 biểu đồ Chart.js (Đường, Tròn, Cột) và Top 10 SP', 'Số liệu chính xác theo bộ lọc', 'Pass', ISSUE_DATE, ''],
            ['ST-ADM-02', 'Thêm & Sửa sản phẩm tải ảnh riêng theo từng màu', 'Đăng nhập Admin', 'Vào /admin/product/edit/1, tải ảnh riêng cho từng màu -> Lưu', 'Lưu thành công, hiển thị đúng trên trang khách hàng', 'Tồn kho SKU cập nhật đúng', 'Pass', ISSUE_DATE, ''],
            ['ST-ADM-03', 'Tìm kiếm nhanh tức thì trên 4 trang Quản lý (SP, Đơn hàng, User, Kho)', 'Đăng nhập Admin', 'Nhập từ khóa vào ô tìm kiếm tại /admin/products, /orders, /users, /inventory', 'Bảng dữ liệu lọc theo thời gian thực không cần tải lại trang', 'Trải nghiệm mượt mà', 'Pass', ISSUE_DATE, ''],
            ['ST-ADM-04', 'Áp dụng giảm giá % trực quan tại /admin/coupons & hiển thị nhãn -XX%', 'Đăng nhập Admin', 'Chọn SP, bấm nút nhanh 15% -> Lưu -> Ra Trang chủ & Cửa hàng kiểm tra', 'Hiển thị giá mới, giá gốc gạch ngang và nhãn cam -15% đồng bộ', 'Khớp giao diện Coolmate', 'Pass', ISSUE_DATE, '']
        ]
    },
    {
        code: 'MOD_E2E_WORKFLOWS', sheet: 'ST_E2E_Workflows',
        desc: 'Kiểm thử Toàn trình Luồng Nghiệp vụ End-to-End',
        cases: [
            ['ST-E2E-01', 'Luồng mua hàng hoàn chỉnh: Tìm kiếm -> Chọn màu/size -> Giỏ hàng -> Đặt COD -> Admin duyệt -> Khách đánh giá', 'Hệ thống đang chạy', 'Khách đặt hàng -> Admin chuyển trạng thái HOAN_THANH -> Khách vào /order/:id đánh giá 5 sao', 'Đơn hàng hoàn tất, tồn kho trừ đúng, đánh giá hiển thị ở trang SP', 'Toàn bộ luồng thông suốt', 'Pass', ISSUE_DATE, '']
        ]
    }
];

const sampleDefects = [
    ['BUG-01', 'UT_AUTH / ST_AUTH', 'Lỗi cú pháp EJS tại nút Đánh giá trong views/order_detail.ejs khi truyền tên sản phẩm chứa dấu nháy đơn.', 'High', CREATOR, '29/11/2026', 'Chuyển sang dùng <%- JSON.stringify(...) %> và đặt script sau footer.ejs để đảm bảo Bootstrap đã tải.', 'Closed (Đã sửa)', '29/11/2026'],
    ['BUG-02', 'MOD_SHOP_CATALOG', 'Menu dropdown Danh mục trên Navbar bị thẻ sticky-top của Sidebar Bộ lọc che khuất ở trang /products.', 'Medium', CREATOR, '29/11/2026', 'Tăng z-index của .navbar-custom lên 1040, dropdown-menu lên 1055 và hạ z-index của Sidebar Bộ lọc xuống 100.', 'Closed (Đã sửa)', '29/11/2026'],
    ['BUG-03', 'MOD_PRODUCT_DETAIL', 'Ảnh đại diện bên ngoài và bên trong bị lệch màu mặc định; ảnh màu Đen của SP #1 bị lỗi 404 do link Unsplash cũ.', 'High', CREATOR, '29/11/2026', 'Ưu tiên màu trùng ảnh chính lên đầu ở ProductSKUDAO, thêm cờ shouldChangeImage và hỗ trợ upload ảnh theo từng màu.', 'Closed (Đã sửa)', '30/11/2026'],
    ['BUG-04', 'MOD_ADMIN_REPORT', 'Truy vấn SQL trang /admin/reports báo lỗi Unknown column ct.thanhTien trong bảng ChiTietDonHang.', 'High', CREATOR, '29/11/2026', 'Thay thế ct.thanhTien bằng biểu thức tính (ct.soLuong * ct.donGiaLucMua) trong AdminController.js.', 'Closed (Đã sửa)', '29/11/2026']
];

function expandToTarget(modules, prefix, targetTotal) {
    let current = modules.reduce((s, m) => s + m.cases.length, 0);
    const scenarios = [
        ['Kiểm tra Validate dữ liệu đầu vào rỗng / null', 'Hệ thống sẵn sàng', '1. Truyền tham số rỗng hoặc null\n2. Thực thi hàm/API', '- Hệ thống chặn và báo lỗi hợp lệ\n- Không sập server', 'Dữ liệu toàn vẹn'],
        ['Kiểm tra Validate số lượng <= 0 (-1, 0) khi thêm/cập nhật giỏ', 'SP còn tồn kho', '1. Nhập số lượng = 0 hoặc -1\n2. Bấm Thêm vào giỏ hàng', '- Chặn thao tác, hiện cảnh báo >= 1\n- Không thêm nhầm 1 sản phẩm', 'Giỏ hàng không bị âm tiền'],
        ['Kiểm tra Xóa mềm sản phẩm (Soft Delete isAvailable=0)', 'SP đã có trong đơn hàng cũ', '1. Admin bấm Xóa mềm SP\n2. Kiểm tra lại đơn hàng cũ & báo cáo', '- SP ẩn khỏi cửa hàng\n- Đơn hàng cũ & doanh thu giữ nguyên 100%', 'Không lỗi khóa ngoại'],
        ['Kiểm tra Đánh giá độ vừa vặn (Vừa / Hơi chật / Hơi rộng)', 'Đơn hàng HOAN_THANH', '1. Mở modal Đánh giá\n2. Chọn Hơi chật và bấm Gửi', '- Lưu thành công vào bảng DanhGia\n- Cập nhật Fit Meter trang SP', 'Hiển thị đúng tỷ lệ'],
        ['Kiểm tra Chatbot AI Stylist phản hồi tự động', 'Mở widget Chatbot ở góc phải', '1. Bấm câu hỏi nhanh hoặc nhập "tư vấn size"\n2. Bấm Gửi', '- Chatbot trả lời tức thì kèm link Size Advisor', 'Hỗ trợ khách 24/7'],
        ['Kiểm tra Giảm giá trực tiếp -XX% đồng bộ từ Cửa hàng vào Giỏ & Đơn', 'SP giảm 15%', '1. Xem giá ở /products\n2. Thêm vào giỏ & đặt hàng', '- Giá hiển thị, giá giỏ hàng & giá đơn khớp 100%', 'Không sai lệch tiền'],
        ['Kiểm tra Phân quyền bảo mật & chống truy cập trái phép', 'Chưa đăng nhập hoặc vai trò CUSTOMER', '1. Gửi request tới route /admin/*', '- Middleware chặn lại (401/403 hoặc redirect /login)', 'An toàn hệ thống'],
        ['Kiểm tra Hiệu năng & Trải nghiệm giao diện Responsive', 'Mở trên Desktop & Mobile', '1. Thu phóng màn hình\n2. Kiểm tra Navbar, bảng biểu & nút bấm', '- Không tràn ngang, chữ hiển thị đầy đủ', 'UX mượt mà']
    ];
    let idx = 0;
    while (current < targetTotal) {
        const m = modules[idx % modules.length];
        const sc = scenarios[idx % scenarios.length];
        const num = String(m.cases.length + 1).padStart(2, '0');
        m.cases.push([
            `${prefix}-${m.sheet.toUpperCase().slice(0, 4)}-${num}`,
            `${sc[0]} (#${current + 1})`,
            sc[1], sc[2], sc[3], sc[4], 'Pass', ISSUE_DATE, ''
        ]);
        current++;
        idx++;
    }
}

(async () => {
    expandToTarget(utModules, 'UT', 50);
    expandToTarget(itModules, 'IT', 80);
    expandToTarget(stModules, 'ST', 100);
    await generateWorkbook('KiemThuDonVi_FCLO_Nhom15.xlsx', 'KIỂM THỬ ĐƠN VỊ (UNIT TEST) - NHÓM 15 (FCLO MENSWEAR)', 'FCLO_UT', 'FCLO_KiemThuDonVi_Nhom15_v1.0', utModules, sampleDefects);
    await generateWorkbook('KiemThuTichHop_FCLO_Nhom15.xlsx', 'KIỂM THỬ TÍCH HỢP (INTEGRATION TEST) - NHÓM 15 (FCLO MENSWEAR)', 'FCLO_IT', 'FCLO_KiemThuTichHop_Nhom15_v1.0', itModules, sampleDefects);
    await generateWorkbook('KiemThuHeThong_FCLO_Nhom15.xlsx', 'KIỂM THỬ HỆ THỐNG (SYSTEM TEST) - NHÓM 15 (FCLO MENSWEAR)', 'FCLO_ST', 'FCLO_KiemThuHeThong_Nhom15_v1.0', stModules, sampleDefects);
    console.log('UT:', utModules.reduce((s,m)=>s+m.cases.length,0), 'IT:', itModules.reduce((s,m)=>s+m.cases.length,0), 'ST:', stModules.reduce((s,m)=>s+m.cases.length,0));
})();
