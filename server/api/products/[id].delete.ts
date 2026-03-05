import { pool } from '~/server/utils/db';

export default defineEventHandler(async (event) => {
    const id = getRouterParam(event, 'id');
    const db = pool;

    try {
        await db.query('DELETE FROM products WHERE ProductID = ?', [id]);
        return { success: true, message: 'ลบสินค้าเรียบร้อยแล้ว' };
    } catch (error: any) {
        throw createError({
            statusCode: 500,
            statusMessage: error.message
        });
    }
});