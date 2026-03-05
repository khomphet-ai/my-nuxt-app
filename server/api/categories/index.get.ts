import { pool } from '~/server/utils/db';

export default defineEventHandler(async (event) => {
    try {
        // เพิ่ม (pool as any) เพื่อแก้ Error TypeScript
        const sql = 'SELECT CategoryID, CategoryName FROM categories ORDER BY CategoryName ASC';
        const [rows] = await (pool as any).query(sql);

        return { success: true, data: rows };
    } catch (error) {
        return { success: false, message: (error as any).message };
    }
});