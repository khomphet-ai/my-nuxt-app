// server/utils/db.ts หรือไฟล์ที่คุณตั้งค่า pool ไว้
import mysql from 'mysql2/promise';

export const pool = mysql.createPool({
  host: 'localhost',
  user: 'root',
  password: '', // ใส่รหัสผ่านของคุณ
  database: 'northwind',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});