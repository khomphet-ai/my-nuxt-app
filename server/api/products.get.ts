import { pool } from '~/server/utils/db';

export default defineEventHandler(async (event) => {
  // 1. ดึง Query Parameters ทั้งหมดจาก URL
  const query = getQuery(event);
  
  // จัดการค่า Parameters ต่างๆ
  const searchText = query.search ? String(query.search).trim() : '';
  const categoryId = query.category ? Number(query.category) : null; // รับค่า Category ID
  const minPrice = Number(query.minPrice) || 0;
  const maxPrice = Number(query.maxPrice) || 9999999;
  const limit = Number(query.limit) || 100; // กำหนดจำนวนต่อหน้า

  try {
    /**
     * 2. สร้างคำสั่ง SQL พื้นฐาน
     */
    let sql = `
      SELECT 
        ProductID, 
        ProductName, 
        SupplierID, 
        CategoryID, 
        Unit, 
        Price, 
        ImageURL 
      FROM Products 
      WHERE Price >= ? AND Price <= ?
    `;
    
    // เตรียมตัวแปร Parameter สำหรับ SQL (ป้องกัน SQL Injection)
    const params: (string | number)[] = [minPrice, maxPrice];

    // 3. เพิ่มเงื่อนไข: กรองตามหมวดหมู่ (จุดสำคัญที่ทำให้สินค้าแต่ละหน้าไม่เหมือนกัน)
    if (categoryId) {
      sql += " AND CategoryID = ?";
      params.push(categoryId);
    }

    // 4. เพิ่มเงื่อนไข: ค้นหาชื่อสินค้า (ถ้ามี)
    if (searchText !== '') {
      sql += " AND ProductName LIKE ?";
      params.push(`%${searchText}%`);
    }

    // 5. จัดเรียงข้อมูล และกำหนดจำนวนการดึง
    sql += " ORDER BY ProductID DESC LIMIT ?";
    params.push(limit);

    // 6. ประมวลผล Query
    const [rows]: any = await (pool as any).query(sql, params);

    // 7. ส่งข้อมูลกลับ
    return {
      success: true,
      data: rows,
      count: rows.length,
      currentCategory: categoryId
    };

  } catch (error: any) {
    console.error("Database Error:", error.message);
    
    return {
      success: false,
      message: "เกิดข้อผิดพลาดในการดึงข้อมูล",
      error: error.message,
      data: []
    };
  }
});