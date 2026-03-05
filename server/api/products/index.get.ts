import { pool } from '~/server/utils/db';
import type { Pool } from 'mysql2/promise';

export default defineEventHandler(async (event) => {
    const query = getQuery(event);
    const page = parseInt(query.page as string) || 1;
    const limit = parseInt(query.limit as string) || 12;
    const offset = (page - 1) * limit;

    const db = pool as Pool;

    try {
        // แก้ไข SQL ตรงนี้: เปลี่ยน UnitPrice เป็น Price
        const sql = `
            SELECT ProductID, ProductName, Price, ImageURL 
            FROM products 
            ORDER BY ProductID DESC
            LIMIT ? OFFSET ?
        `;
        const [rows]: any = await db.query(sql, [limit, offset]);

        const [countResult]: any = await db.query('SELECT COUNT(*) as total FROM products');
        const totalItems = countResult[0].total;
        const totalPages = Math.ceil(totalItems / limit);

        return {
            success: true,
            data: rows,
            pagination: {
                totalItems,
                totalPages,
                currentPage: page
            }
        };
    } catch (error: any) {
        throw createError({
            statusCode: 500,
            statusMessage: `Database Error: ${error.message}`
        });
    }
});