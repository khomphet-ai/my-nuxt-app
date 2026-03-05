import { pool } from '~/server/utils/db';

export default defineEventHandler(async (event) => {
    const id = getRouterParam(event, 'id');
    try {
        const sql = `SELECT ProductID, ProductName, Price, CategoryID, ImageURL FROM products WHERE ProductID = ?`;
        const [rows]: any = await (pool as any).query(sql, [id]);

        if (rows.length === 0) {
            throw createError({ statusCode: 404, message: 'ไม่พบข้อมูล' });
        }
        return rows[0]; // ส่งข้อมูลแถวแรกกลับไป
    } catch (error) {
        return createError({ statusCode: 500, message: (error as any).message });
    }
});