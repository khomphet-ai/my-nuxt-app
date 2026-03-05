import fs from 'node:fs';
import path from 'node:path';

export default defineEventHandler(async (event) => {
  // ดึง ID จาก URL (เช่น /api/orders/JOB-1234/status)
  const orderId = getRouterParam(event, 'id');
  const body = await readBody(event); // รับสถานะใหม่ที่ส่งมา (เช่น InProgress)

  const jsonPath = path.join(process.cwd(), 'server', 'data', 'orders.json');
  
  if (!fs.existsSync(jsonPath)) {
    throw createError({ statusCode: 404, message: 'ไม่พบฐานข้อมูลออเดอร์' });
  }

  // ค้นหาและอัปเดตสถานะ
  let orders = JSON.parse(fs.readFileSync(jsonPath, 'utf-8'));
  const orderIndex = orders.findIndex((o: any) => o.OrderID === orderId);

  if (orderIndex === -1) {
    throw createError({ statusCode: 404, message: 'ไม่พบออเดอร์ที่ต้องการอัปเดต' });
  }

  // เปลี่ยนสถานะ และเซฟกลับลงไฟล์
  orders[orderIndex].Status = body.status;
  fs.writeFileSync(jsonPath, JSON.stringify(orders, null, 2));

  return { success: true, message: 'อัปเดตสถานะสำเร็จ', data: orders[orderIndex] };
});