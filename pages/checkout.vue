<script setup>
import { ref, computed } from 'vue';

const route = useRoute();

// ข้อมูลบริการที่ดึงมาจาก Query String
const product = {
  id: route.query.id || 0,
  name: route.query.name || 'บริการไม่ได้ระบุชื่อ',
  price: parseInt(route.query.price || 0),
  image: route.query.img || 'https://placehold.co/400x400?text=No+Image'
};

const quantity = ref(1);
const travelFee = 150; // เปลี่ยนจากค่าจัดส่ง เป็นค่าเดินทางช่าง

const productTotal = computed(() => product.price * quantity.value);
const total = computed(() => productTotal.value + travelFee);

const increaseQty = () => { quantity.value++; };
const decreaseQty = () => { if (quantity.value > 1) quantity.value--; };

// --- ฟังก์ชันยืนยันการจอง ---
const confirmPayment = () => {
  const newOrder = {
    id: product.id,
    name: product.name,
    price: Number(product.price),    
    quantity: Number(quantity.value), 
    img: product.image,
    date: new Date().toLocaleString('th-TH'),
    status: 'ship' // อาจจะเปลี่ยนเป็น 'pending' ในอนาคต
  };

  try {
    const existingOrders = JSON.parse(localStorage.getItem('my_orders') || '[]');
    existingOrders.push(newOrder);
    localStorage.setItem('my_orders', JSON.stringify(existingOrders));

    alert('✅ ยืนยันการจองบริการสำเร็จ! ช่างจะติดต่อกลับเพื่อคอนเฟิร์มเวลา');
    navigateTo('/orders'); 
  } catch (e) {
    alert('❌ เกิดข้อผิดพลาดในการบันทึกข้อมูล');
  }
};

const cancelOrder = () => {
  if (confirm('คุณต้องการยกเลิกการทำรายการใช่หรือไม่?')) {
    navigateTo('/'); // หรือกลับไปหน้า /crud
  }
};

const goBack = () => navigateTo('/crud');
</script>

<template>
  <div class="checkout-page">
    <div class="container">
      <header class="checkout-header">
        <div class="logo-area" @click="goBack">
          <h1 class="hp-logo">FIX IT <span>LOCAL</span></h1>
          <span class="sub-title">ยืนยันการซื้อ</span>
        </div>
      </header>

      <div class="checkout-grid">
        <div class="main-content">
          
          <div class="section-card">
            <h3 class="section-h">📍 สถานที่รับบริการ (ที่อยู่ลูกค้า)</h3>
            <div class="address-box">
              <p class="user-info"><strong>สมชาย ใจดี (+66) 81-234-5678</strong></p>
              <p class="address-text">123/45 หมู่บ้านสุขสันต์ ซอย 5 ถนนสุขุมวิท เขตพระโขนง กรุงเทพฯ 10260</p>
              <button class="btn-text">แก้ไขข้อมูลติดต่อ</button>
            </div>
          </div>

          <div class="section-card">
            <h3 class="section-h">🛠️ บริการที่เลือก</h3>
            <div class="product-row">
              <img :src="product.image" class="product-img" alt="service" />
              <div class="product-detail">
                <p class="product-name">{{ product.name }}</p>
                <p class="product-price-tag">ราคาประเมินเบื้องต้น: ฿{{ product.price.toLocaleString() }}</p>
              </div>

              <div class="quantity-control">
                <button class="btn-qty" @click="decreaseQty" :disabled="quantity <= 1">-</button>
                <span class="qty-num">{{ quantity }}</span>
                <button class="btn-qty" @click="increaseQty">+</button>
              </div>

              <div class="product-subtotal">฿{{ productTotal.toLocaleString() }}</div>
            </div>
          </div>
        </div>

        <div class="sidebar">
          <div class="section-card summary-card">
            <h3 class="section-h">📄 สรุปรายการ</h3>
            <div class="summary-line">
              <span>ค่าบริการ ({{ quantity }} รายการ)</span>
              <span>฿{{ productTotal.toLocaleString() }}</span>
            </div>
            <div class="summary-line">
              <span>🚙 ค่าเดินทาง/ประเมินหน้างาน</span>
              <span>฿{{ travelFee }}</span>
            </div>
            
            <div class="divider"></div>
            
            <div class="summary-line total-line">
              <span>ยอดรวมทั้งสิ้น</span>
              <span class="total-price">฿{{ total.toLocaleString() }}</span>
            </div>
            <p class="summary-note">*ราคานี้เป็นเพียงการประเมินเบื้องต้น อาจมีการเปลี่ยนแปลงตามหน้างานจริง</p>
            
            <button class="btn-hp-submit" @click="confirmPayment">ยืนยันการซื้อ</button>
            <button class="btn-hp-outline" @click="cancelOrder">ยกเลิกรายการ</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Kanit:wght@300;400;500;600;700;800&display=swap');

.checkout-page { 
  background: #f4f7f9; 
  min-height: 100vh; 
  padding-bottom: 50px; 
  font-family: 'Kanit', sans-serif; 
}
.container { max-width: 1100px; margin: 0 auto; padding: 0 15px; }

/* Header */
.checkout-header { padding: 30px 0; }
.logo-area { display: flex; align-items: center; cursor: pointer; }
.hp-logo { font-size: 32px; font-weight: 800; margin: 0; color: #003087; letter-spacing: -0.5px; }
.hp-logo span { color: #ffc20e; }
.sub-title { color: #666; font-size: 20px; font-weight: 500; margin-left: 15px; border-left: 2px solid #ddd; padding-left: 15px; }

/* Layout & Cards */
.checkout-grid { display: grid; grid-template-columns: 1fr 380px; gap: 25px; }
.section-card { 
  background: white; 
  border-radius: 12px; 
  padding: 25px; 
  margin-bottom: 20px; 
  box-shadow: 0 4px 20px rgba(0,48,135,0.05); 
  border: 1px solid #eee;
}
.section-h { 
  font-size: 18px; 
  font-weight: 700; 
  color: #003087; 
  margin-top: 0;
  margin-bottom: 20px; 
  border-bottom: 2px solid #f4f7f9; 
  padding-bottom: 15px; 
}

/* Address Box */
.address-box { background: #fafafa; padding: 15px 20px; border-radius: 8px; border: 1px dashed #ddd; }
.user-info { font-size: 15px; margin: 0 0 5px 0; color: #333; }
.address-text { color: #666; font-size: 14px; margin: 0 0 10px 0; line-height: 1.5; }
.btn-text { background: none; border: none; color: #003087; cursor: pointer; font-family: 'Kanit'; padding: 0; font-weight: 600; text-decoration: underline;}

/* Product Row */
.product-row { display: flex; align-items: center; background: #fff; border-radius: 8px; }
.product-img { width: 80px; height: 80px; object-fit: cover; border-radius: 8px; border: 1px solid #eee; margin-right: 20px; }
.product-detail { flex: 1; }
.product-name { font-size: 16px; margin: 0 0 5px 0; color: #333; font-weight: 600; }
.product-price-tag { color: #888; font-size: 14px; margin: 0;}

/* Quantity Control */
.quantity-control { display: flex; align-items: center; border: 1px solid #ddd; border-radius: 6px; margin: 0 20px; overflow: hidden; background: white;}
.btn-qty { background: #f9f9f9; border: none; width: 35px; height: 35px; cursor: pointer; font-size: 16px; color: #333; transition: 0.2s;}
.btn-qty:hover:not(:disabled) { background: #eef2f8; color: #003087; }
.btn-qty:disabled { opacity: 0.3; cursor: not-allowed; }
.qty-num { padding: 0 15px; font-size: 15px; font-weight: 600; min-width: 25px; text-align: center; }

.product-subtotal { font-weight: 700; color: #003087; min-width: 100px; text-align: right; font-size: 18px;}

/* Summary */
.summary-line { display: flex; justify-content: space-between; margin-bottom: 15px; font-size: 15px; color: #555; }
.divider { height: 1px; background: #eee; margin: 20px 0; }
.total-line { margin-top: 15px; align-items: center; }
.total-line span:first-child { font-weight: 600; color: #333; font-size: 16px;}
.total-price { color: #003087; font-size: 28px; font-weight: 800; }
.summary-note { font-size: 12px; color: #d32f2f; margin-top: 5px; margin-bottom: 25px; line-height: 1.4; text-align: right;}

/* Buttons */
.btn-hp-submit { 
  width: 100%; 
  background: #003087; 
  color: white; 
  border: none; 
  padding: 16px; 
  font-size: 16px; 
  font-weight: 700; 
  border-radius: 8px; 
  cursor: pointer; 
  transition: 0.3s; 
  box-shadow: 0 4px 15px rgba(0,48,135,0.2);
  margin-bottom: 12px;
}
.btn-hp-submit:hover { background: #002266; transform: translateY(-2px); }

.btn-hp-outline { 
  width: 100%; 
  background: white; 
  color: #003087; 
  border: 1px solid #003087; 
  padding: 14px; 
  font-size: 15px; 
  font-weight: 600; 
  border-radius: 8px; 
  cursor: pointer; 
  transition: 0.2s; 
}
.btn-hp-outline:hover { background: #eef2f8; }

/* Responsive */
@media (max-width: 900px) {
  .checkout-grid { grid-template-columns: 1fr; }
  .product-row { flex-direction: column; align-items: flex-start; gap: 15px; }
  .product-img { margin-right: 0; width: 100%; height: 150px; }
  .quantity-control { margin: 0; }
  .product-subtotal { text-align: left; margin-top: 10px; font-size: 20px;}
}
</style>