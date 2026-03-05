import { pool } from '~/server/utils/db';

export default defineEventHandler(async (event) => {
    try {
        const body = await readBody(event);
        
        // ตรวจสอบว่ามี ID ส่งมาไหม (สำคัญมาก)
        if (!body.TechnicianID) {
            throw createError({ statusCode: 400, message: 'ไม่พบ ID ช่าง' });
        }

        const sql = `
            UPDATE technicians 
            SET FullName = ?, Expertise = ?, Phone = ?, Email = ?, Address = ?, ProfileImg = ?
            WHERE TechnicianID = ?
        `;
        
        await (pool as any).query(sql, [
            body.FullName, 
            body.Expertise, 
            body.Phone, 
            body.Email, 
            body.Address, 
            body.ProfileImg, 
            body.TechnicianID
        ]);

        return { success: true };
    } catch (error: any) {
        throw createError({ 
            statusCode: 500, 
            message: error.sqlMessage || 'บันทึกลงฐานข้อมูลไม่ได้' 
        });
    }
});