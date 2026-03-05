import fs from 'node:fs';
import path from 'node:path';

export default defineEventHandler(async (event) => {
  try {
    // 1. รับข้อมูลที่ส่งมาแบบ FormData
    const formData = await readMultipartFormData(event);
    if (!formData) throw createError({ statusCode: 400, message: 'No data provided' });

    const orderData: any = {};
    let imageFile = null;

    // 2. แยกข้อมูลข้อความ กับ ข้อมูลไฟล์รูปภาพออกจากกัน
    for (const item of formData) {
      if (item.name === 'image') {
        imageFile = item;
      } else if (item.name) {
        orderData[item.name] = item.data.toString('utf-8');
      }
    }

    // 3. จัดการอัปโหลดไฟล์รูปลงโฟลเดอร์ public/uploads
    let imageUrl = orderData.ImageURL || '';
    if (imageFile && imageFile.filename) {
      const uploadDir = path.join(process.cwd(), 'public', 'uploads');
      // ถ้าไม่มีโฟลเดอร์ uploads ให้สร้างใหม่
      if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

      const fileName = `${Date.now()}-${imageFile.filename}`;
      const filePath = path.join(uploadDir, fileName);
      
      // บันทึกไฟล์ลงเครื่อง
      fs.writeFileSync(filePath, imageFile.data);
      imageUrl = `/uploads/${fileName}`; // เก็บ path ไว้เรียกดูในหน้าเว็บ
    }

    // 4. เตรียมข้อมูลออเดอร์สำหรับบันทึกลง JSON
    const newOrder = {
      OrderID: `JOB-${Date.now()}`, // สุ่มรหัสงานจากเวลา
      ...orderData,
      ImageURL: imageUrl,
      Status: 'Pending', // สถานะเริ่มต้นคือ "รอดำเนินการ"
      CreatedAt: new Date().toISOString()
    };

    // 5. บันทึกลงไฟล์ orders.json
    const dataDir = path.join(process.cwd(), 'server', 'data');
    if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });
    
    const jsonPath = path.join(dataDir, 'orders.json');
    let orders = [];
    
    // ดึงของเก่ามาอ่านก่อน (ถ้ามี)
    if (fs.existsSync(jsonPath)) {
      const fileData = fs.readFileSync(jsonPath, 'utf-8');
      if (fileData) orders = JSON.parse(fileData);
    }

    // เอาของใหม่ต่อท้าย แล้วเซฟทับ
    orders.push(newOrder);
    fs.writeFileSync(jsonPath, JSON.stringify(orders, null, 2));

    return { success: true, message: 'บันทึกสำเร็จ', data: newOrder };

  } catch (error) {
    console.error('Error in create order:', error);
    throw createError({ statusCode: 500, message: 'ไม่สามารถบันทึกข้อมูลได้' });
  }
});