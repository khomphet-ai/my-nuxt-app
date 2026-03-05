import { pool } from '~/server/utils/db';

export default defineEventHandler(async (event) => {
    // สมมติว่าคุณเก็บ ID ช่างไว้ใน Cookie ชื่อ 'auth_token' หรือ 'user_id'
    const userId = getCookie(event, 'user_id'); 

    if (!userId) {
        throw createError({ statusCode: 401, message: 'กรุณาล็อกอิน' });
    }

    try {
        const [rows]: any = await (pool as any).query(
            'SELECT * FROM technicians WHERE TechnicianID = ?', [userId]
        );
        return rows[0];
    } catch (error: any) {
        throw createError({ statusCode: 500, message: error.message });
    }
});