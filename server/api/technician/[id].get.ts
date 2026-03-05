import { pool } from '~/server/utils/db';

export default defineEventHandler(async (event) => {
    // 1. รับ ID จาก URL Parameter
    const id = getRouterParam(event, 'id');

    try {
        // 2. ปรับ Query ให้มีฟิลด์ครบตามหน้า UI ที่ช่างต้องแก้ไข
        const sql = `
            SELECT 
                TechnicianID,
                FullName, 
                Expertise, 
                Phone, 
                Email, 
                Address, 
                ProfileImg,
                TrustScore, 
                Rating, 
                CompletedJobs, 
                JoinedDate
            FROM technicians 
            WHERE TechnicianID = ?
        `;
        
        const [rows]: any = await (pool as any).query(sql, [id]);

        // 3. ตรวจสอบว่าพบข้อมูลหรือไม่
        if (!rows || rows.length === 0) {
            throw createError({ 
                statusCode: 404, 
                message: 'ไม่พบข้อมูลช่างในระบบ' 
            });
        }

        // 4. ส่งข้อมูลแถวแรกกลับไป
        return rows[0];

    } catch (error: any) {
        // 5. ส่ง Error กลับไปให้หน้าบ้านจัดการ
        throw createError({ 
            statusCode: error.statusCode || 500, 
            message: error.message || 'Internal Server Error' 
        });
    }
});