<script setup>
const route = useRoute();

// 1. รับข้อมูลที่ส่งมาจากหน้า Checkout
const purchasedProduct = {
  id: route.query.id || 0,
  name: route.query.name || 'สินค้าพรีเมียม',
  // ราคาต่อชิ้น
  price: parseInt(route.query.price || 0),
  // รับจำนวนสินค้าจากหน้า Checkout (ถ้าไม่มีให้เป็น 1)
  qty: parseInt(route.query.qty || 1),
  // รับยอดรวมสุทธิที่คำนวณมาแล้วจากหน้า Checkout
  totalWithShipping: parseInt(route.query.total || 0),
  image: route.query.img || 'https://placehold.co/400x400?text=No+Image',
  orderDate: new Date().toLocaleDateString('th-TH'),
  orderNo: 'ORD-' + Math.floor(100000 + Math.random() * 900000)
};

// 2. ฟังก์ชันกลับหน้าหลัก
const goToMainPage = () => {
  navigateTo('/crud');
};
</script>

<template>
  <div class="history-page">
    <div class="container">
      <header class="header">
        <h1>✅ สั่งซื้อสำเร็จ</h1>
        <p class="sub-status">ขอบคุณที่ใช้บริการ นี่คือรายละเอียดคำสั่งซื้อของคุณ</p>
      </header>

      <div class="order-card">
        <div class="order-header">
          <span class="order-id">หมายเลขคำสั่งซื้อ: {{ purchasedProduct.orderNo }}</span>
          <span class="order-tag">สำเร็จ</span>
        </div>
        
        <div class="product-detail-row">
          <img :src="purchasedProduct.image" class="p-img" />
          <div class="p-info">
            <h3 class="p-name">{{ purchasedProduct.name }}</h3>
            <p class="p-date">วันที่สั่งซื้อ: {{ purchasedProduct.orderDate }}</p>
            <p class="p-qty">จำนวน: {{ purchasedProduct.qty }} ชิ้น</p>
          </div>
          <div class="p-price-box">
            <span class="p-price">฿{{ purchasedProduct.price.toLocaleString() }}</span>
          </div>
        </div>

        <div class="order-footer">
          <div class="summary-details">
            <div class="summary-line">
              <span>ยอดรวมสินค้า ({{ purchasedProduct.qty }} ชิ้น):</span>
              <span>฿{{ (purchasedProduct.price * purchasedProduct.qty).toLocaleString() }}</span>
            </div>
            <div class="summary-line">
              <span>ค่าจัดส่ง:</span>
              <span>฿45</span>
            </div>
            <div class="total-bar">
              <span>ยอดเงินรวมทั้งสิ้น:</span>
              <span class="total-amt">฿{{ purchasedProduct.totalWithShipping.toLocaleString() }}</span>
            </div>
          </div>
        </div>
      </div>

      <div class="action-area">
        <button class="btn-home" @click="goToMainPage">
          🏠 กลับหน้าหลัก
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.history-page { background: #f5f5f5; min-height: 100vh; padding: 40px 0; font-family: sans-serif; }
.container { max-width: 800px; margin: 0 auto; padding: 0 15px; }

.header { text-align: center; margin-bottom: 30px; }
.header h1 { color: #26aa99; margin-bottom: 10px; }
.sub-status { color: #666; }

.order-card { background: white; border-radius: 4px; box-shadow: 0 1px 1px rgba(0,0,0,0.05); overflow: hidden; }
.order-header { padding: 15px 20px; border-bottom: 1px solid #f5f5f5; display: flex; justify-content: space-between; }
.order-id { font-size: 14px; font-weight: bold; }
.order-tag { color: #ee4d2d; font-size: 13px; font-weight: bold; }

.product-detail-row { display: flex; padding: 20px; gap: 20px; border-bottom: 1px dashed #eee; }
.p-img { width: 100px; height: 100px; object-fit: cover; border-radius: 4px; border: 1px solid #f0f0f0; }
.p-info { flex: 1; }
.p-name { font-size: 18px; margin: 0 0 10px 0; color: #333; }
.p-date, .p-qty { font-size: 14px; color: #888; margin: 4px 0; }
.p-price { color: #888; font-size: 16px; }

.order-footer { padding: 20px; background: #fffcfb; }
.summary-details { display: flex; flex-direction: column; align-items: flex-end; gap: 10px; }
.summary-line { font-size: 14px; color: #666; width: 250px; display: flex; justify-content: space-between; }
.total-bar { 
  display: flex; 
  justify-content: space-between; 
  width: 250px; 
  align-items: center; 
  border-top: 1px solid #eee; 
  padding-top: 10px; /* แก้จาก pt เป็น padding-top */
  margin-top: 5px; 
}
.total-amt { color: #ee4d2d; font-size: 24px; font-weight: bold; }

.action-area { margin-top: 30px; text-align: center; }
.btn-home { 
  background: #ee4d2d; color: white; border: none; padding: 15px 40px; 
  font-size: 18px; font-weight: bold; border-radius: 4px; cursor: pointer;
  transition: 0.2s;
}
.btn-home:hover { background: #d73211; transform: translateY(-2px); }
</style>