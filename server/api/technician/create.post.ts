import { pool } from '~/server/utils/db';

export default defineEventHandler(async (event) => {
    try {
        const body = await readBody(event);
        const sql = `
            INSERT INTO technicians 
            (FullName, Expertise, Phone, Email, Address, ProfileImg, TrustScore, Rating, CompletedJobs) 
            VALUES (?, ?, ?, ?, ?, ?, 100, 5.0, 0)
        `;

        const [result]: any = await (pool as any).query(sql, [
            body.FullName, body.Expertise, body.Phone, 
            body.Email, body.Address, body.ProfileImg
        ]);

        // ✅ สำคัญมาก: ต้องส่ง id กลับไปแบบนี้
        return { 
            success: true, 
            id: result.insertId, 
            message: 'สร้างบัญชีสำเร็จ' 
        };
    } catch (error: any) {
        throw createError({ statusCode: 500, message: error.message });
    }
});