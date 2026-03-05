export default defineEventHandler(async (event) => {
  const query = getQuery(event);
  const categoryId = query.category as string;

  // ข้อมูลสมมติ (ในงานจริงให้ดึงจาก Database)
  const allProducts = [
    // หมวด 1: แอร์
    { ProductID: 101, ProductName: 'บริการล้างแอร์ติดผนัง (9,000-18,000 BTU)', Price: 650, CategoryID: '1' },
    { ProductID: 102, ProductName: 'ติดตั้งแอร์ใหม่ พร้อมเดินท่อ', Price: 2500, CategoryID: '1' },
    
    // หมวด 2: เครื่องซักผ้า
    { ProductID: 201, ProductName: 'ล้างถังเครื่องซักผ้าฝาบน', Price: 890, CategoryID: '2' },
    { ProductID: 202, ProductName: 'ซ่อมบอร์ดควบคุมเครื่องซักผ้า', Price: 1500, CategoryID: '2' },

    // หมวด 3: ตู้เย็น
    { ProductID: 301, ProductName: 'เติมน้ำยาตู้เย็น 2 ประตู', Price: 1200, CategoryID: '3' },
    
    // ... เพิ่มสินค้าอื่นๆ ให้ครบทุกหมวด
  ];

  // กรองสินค้าตามหมวดหมู่ที่ได้รับมา
  const filteredProducts = allProducts.filter(p => p.CategoryID === categoryId);

  return {
    data: filteredProducts
  };
});