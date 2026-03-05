// server/api/orders/[id]/review.post.ts
import { pool } from '~/server/utils/db';

export default defineEventHandler(async (event) => {
  // 1. ดึง ID จาก URL (เช่น JOB-1772606182131)
  const orderId = getRouterParam(event, 'id');
  // 2. รับข้อมูลจาก Body
  const body = await readBody(event);

  try {
    // 3. ตรวจสอบว่าใน DB มีตารางชื่อ Reviews หรือยัง? 
    // ถ้ายังไม่มี ให้รัน SQL สร้างตารางก่อน (ดูข้อ 2 ด้านล่าง)
    const [result] = await pool.execute(
      `INSERT INTO Reviews (OrderID, Rating, Comment, CreatedAt) 
       VALUES (?, ?, ?, NOW())`,
      [orderId, body.rating, body.comment]
    );

    return { 
      status: 'success', 
      message: 'บันทึกรีวิวเรียบร้อยแล้ว',
      insertedId: (result as any).insertId 
    };

  } catch (error: any) {
    console.error('Database Save Error:', error);
    // ส่ง Error กลับไปบอก Frontend ว่าพลาดที่จุดไหน
    throw createError({
      statusCode: 500,
      statusMessage: `DB Error: ${error.message}`,
    });
  }
});