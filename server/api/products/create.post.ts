import { promises as fs } from 'node:fs';
import path from 'node:path';
import { pool } from '~/server/utils/db';

export default defineEventHandler(async (event) => {
  // อ่านข้อมูลแบบ Multipart
  const body = await readMultipartFormData(event);
  if (!body) throw createError({ statusCode: 400, message: 'ไม่มีข้อมูลส่งมา' });

  let productData: any = {};
  let imagePathInDB = '';

  // วนลูปเพื่อแยกไฟล์และข้อความ
  for (const field of body) {
    if (field.name === 'image' && field.filename) {
      // จัดการชื่อไฟล์และตำแหน่งเก็บ (public/uploads)
      const fileName = Date.now() + '-' + field.filename;
      const uploadDir = path.join(process.cwd(), 'public/uploads');
      
      // ตรวจสอบและสร้างโฟลเดอร์ถ้ายังไม่มี
      await fs.mkdir(uploadDir, { recursive: true });
      
      const fullPath = path.join(uploadDir, fileName);
      await fs.writeFile(fullPath, field.data); // เขียนไฟล์ลง disk
      
      imagePathInDB = `/uploads/${fileName}`; // เตรียม path ไปเก็บใน DB
    } else if (field.name) {
      // เก็บค่าที่เป็นข้อความธรรมดา
      productData[field.name] = field.data.toString();
    }
  }

  // บันทึกลง MySQL
  const sql = `INSERT INTO products (ProductName, SupplierID, CategoryID, Unit, Price, ImageURL) VALUES (?, ?, ?, ?, ?, ?)`;
  const values = [
    productData.ProductName,
    productData.SupplierID,
    productData.CategoryID,
    productData.Unit,
    productData.Price,
    imagePathInDB
  ];

  await (pool as any).query(sql, values);
  return { success: true };
});