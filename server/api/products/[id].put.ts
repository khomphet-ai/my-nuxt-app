import { pool } from '~/server/utils/db';

export default defineEventHandler(async (event) => {
    const id = getRouterParam(event, 'id');
    const body = await readBody(event);

    try {
        if (!body || !body.ProductName) {
            throw new Error('กรุณาระบุชื่อบริการ');
        }

        const sql = `
            UPDATE products 
            SET ProductName=?, CategoryID=?, Price=?, ImageURL=?
            WHERE ProductID=?
        `;

        const params = [
            body.ProductName,
            body.CategoryID || null,
            body.Price || 0,
            body.ImageURL || null,
            id
        ];

        await (pool as any).query(sql, params);
        return { success: true, message: 'Updated successfully' };

    } catch (error) {
        console.error('Update Error:', error);
        return { success: false, error: (error as any).message };
    }
});