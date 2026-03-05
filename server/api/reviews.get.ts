// server/api/reviews.get.ts
import { pool } from '~/server/utils/db';

export default defineEventHandler(async (event) => {
  try {
    // ดึงข้อมูลจากตาราง Reviews 
    // หากคุณ JOIN กับ Orders ต้องมั่นใจว่า OrderID ในทั้งสองตารางตรงกัน
    const [rows] = await pool.query(`
      SELECT 
        r.OrderID, 
        r.Rating as rating, 
        r.Comment as comment, 
        r.CreatedAt as createdAt
      FROM Reviews r
      ORDER BY r.CreatedAt DESC
    `);

    return rows; // ส่งกลับเป็น Array ของรีวิว
  } catch (error: any) {
    console.error('API Error:', error.message);
    return []; // ถ้า Error ให้ส่ง Array ว่างกลับไปก่อน หน้าจอจะได้ไม่ค้าง
  }
});