const mysql = require('mysql2/promise');
require('dotenv').config();

// Khởi tạo Connection Pool kết nối MySQL
// Phục vụ xử lý đồng thời (Concurrent Request) và Transaction theo đúng sơ đồ Sequence
const pool = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'fclo_menswear_db',
    port: process.env.DB_PORT || 3306,
    waitForConnections: true,
    connectionLimit: 15,
    queueLimit: 0,
    decimalNumbers: true
});

// Hàm kiểm tra kết nối CSDL khi khởi động server
async function testConnection() {
    try {
        const connection = await pool.getConnection();
        console.log('✅ Kết nối MySQL Database (fclo_menswear_db) thành công!');
        connection.release();
    } catch (error) {
        console.error('❌ Lỗi kết nối MySQL Database:', error.message);
        console.error('👉 Vui lòng kiểm tra file .env và chắc chắn bạn đã import file "fclo_database.sql" vào MySQL.');
    }
}

module.exports = {
    pool,
    testConnection
};
