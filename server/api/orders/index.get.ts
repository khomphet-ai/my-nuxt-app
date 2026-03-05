import fs from 'node:fs';
import path from 'node:path';

export default defineEventHandler((event) => {
  const jsonPath = path.join(process.cwd(), 'server', 'data', 'orders.json');
  
  if (!fs.existsSync(jsonPath)) {
    return [];
  }

  const fileData = fs.readFileSync(jsonPath, 'utf-8');
  const orders = fileData ? JSON.parse(fileData) : [];
  
  // เพิ่ม (a: any, b: any) เพื่อแก้ Error เส้นแดงของ TypeScript
  return orders.sort((a: any, b: any) => new Date(b.CreatedAt).getTime() - new Date(a.CreatedAt).getTime());
});