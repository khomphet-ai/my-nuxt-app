import { pool } from '~/server/utils/db';

export default defineEventHandler(async (event) => {
    try {
        // แก้ไข SQL: เปลี่ยนจาก CompanyName กลับเป็น SupplierName
        const sql = 'SELECT SupplierID, SupplierName FROM suppliers ORDER BY SupplierName ASC';
        
        // อย่าลืม (pool as any) เพื่อกัน Error เรื่อง Type
        const [rows] = await (pool as any).query(sql);

        return { success: true, data: rows };
    } catch (error) {
        return { success: false, error: (error as any).message };
    }
});