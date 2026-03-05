<script setup>
import { ref, onMounted, computed } from 'vue';

const router = useRouter();
const orders = ref([]);
const currentTab = ref('all');

// 1. โหลดข้อมูลและบังคับแปลงค่าเป็นตัวเลข (Prevent String Bugs)
onMounted(() => {
  const savedOrders = localStorage.getItem('my_orders');
  if (savedOrders) {
    const parsedOrders = JSON.parse(savedOrders).reverse();
    
    // บังคับแปลงค่าให้เป็น Number เพื่อใช้คำนวณ
    orders.value = parsedOrders.map(order => ({
      ...order,
      price: Number(order.price) || 0,
      quantity: Number(order.quantity) || 1 // ถ้าไม่มีค่าส่งมา ให้ถือว่าเป็น 1
    }));
  }
});

// 2. จัดการ Tabs
const tabs = [
  { id: 'all', label: 'ทั้งหมด' },
  { id: 'pay', label: 'ที่ต้องชำระ' },
  { id: 'ship', label: 'ที่ต้องจัดส่ง/บริการ' },
  { id: 'complete', label: 'สำเร็จแล้ว' }
];

// 3. กรองรายการ
const filteredOrders = computed(() => {
  if (currentTab.value === 'all') return orders.value;
  return orders.value.filter(order => order.status === currentTab.value);
});

// ฟังก์ชันช่วยจัดรูปแบบตัวเลข (1,000)
const formatPrice = (value) => {
  return Number(value).toLocaleString();
};

// 4. ฟังก์ชันคำนวณราคา (Price * Quantity)
const calculateTotalItem = (price, qty) => {
  const p = Number(price) || 0;
  const q = Number(qty) || 1;
  return p * q;
};

// ฟังก์ชันล้างประวัติ
const clearHistory = () => {
  if(confirm('ต้องการลบประวัติทั้งหมดหรือไม่?')) {
    localStorage.removeItem('my_orders');
    orders.value = [];
  }
}
</script>

<template>
  <div class="hp-order-page">
    <header class="hp-order-header">
      <div class="container nav-flex">
        <div class="back-area" @click="navigateTo('/crud')">
          <span class="icon">⬅️</span>
          <h1 class="page-title">ประวัติงานซ่อม/จองบริการ</h1>
        </div>
        <button v-if="orders.length > 0" @click="clearHistory" class="btn-clear">ล้างประวัติ</button>
      </div>
    </header>

    <nav class="hp-order-tabs">
      <div class="container tab-list">
        <div 
          v-for="tab in tabs" 
          :key="tab.id"
          class="tab-item"
          :class="{ active: currentTab === tab.id }"
          @click="currentTab = tab.id"
        >
          {{ tab.label }}
        </div>
      </div>
    </nav>

    <main class="container order-content">
      <div v-if="orders.length === 0" class="empty-state">
        <div class="empty-icon">📋</div>
        <h3>ยังไม่มีรายการจองบริการของคุณ</h3>
        <p>ไปเลือกดูบริการที่น่าสนใจ แล้วทำการจองคิวช่างกันเลย!</p>
        <button class="btn-shop" @click="navigateTo('/crud')">ไปที่หน้าบริการ</button>
      </div>

      <div v-else class="order-list">
        <div v-for="(order, index) in filteredOrders" :key="index" class="order-card">
          <div class="card-header">
            <span class="shop-name">🛠️ HOME SERVICE</span>
            <span class="order-status">ชำระเงิน/ยืนยันสำเร็จ</span>
          </div>

          <div class="product-item">
            <img :src="order.img || 'https://placehold.co/200'" class="product-img" alt="product">
            <div class="product-details">
              <h3 class="product-name">{{ order.name }}</h3>
              
              <div class="price-calc-info">
                <span class="product-qty">จำนวน: {{ order.quantity }} รายการ</span>
                <span class="unit-price">฿{{ formatPrice(order.price) }} / รายการ</span>
              </div>
              
              <p class="order-date">วันที่ทำรายการ: {{ order.date }}</p>
            </div>
            
            <div class="product-price-total">
              ฿{{ formatPrice(calculateTotalItem(order.price, order.quantity)) }}
            </div>
          </div>

          <div class="card-footer">
            <div class="total-section">
              <span class="total-label">ยอดรวมการจอง:</span>
              <span class="total-price">
                ฿{{ formatPrice(calculateTotalItem(order.price, order.quantity)) }}
              </span>
            </div>
            <div class="action-buttons">
              <button class="btn-secondary" @click="navigateTo('/crud')">จองบริการอีกครั้ง</button>
              <button class="btn-primary">ติดตามสถานะช่าง</button>
            </div>
          </div>
        </div>
      </div>
    </main>
  </div>
</template>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Kanit:wght@300;400;500;600;700&display=swap');

.hp-order-page { background: #f4f7f9; min-height: 100vh; font-family: 'Kanit', sans-serif; padding-bottom: 60px; }
.container { max-width: 800px; margin: 0 auto; padding: 0 15px; }

/* Header */
.hp-order-header { background: white; padding: 18px 0; position: sticky; top: 0; z-index: 100; box-shadow: 0 2px 10px rgba(0,48,135,0.05); }
.nav-flex { display: flex; justify-content: space-between; align-items: center; }
.back-area { display: flex; align-items: center; gap: 12px; cursor: pointer; color: #003087; transition: 0.2s;}
.back-area:hover { color: #ffc20e; }
.page-title { font-size: 20px; font-weight: 700; margin: 0; }
.btn-clear { background: none; border: none; color: #888; cursor: pointer; font-size: 14px; font-weight: 500; transition: 0.2s;}
.btn-clear:hover { color: #d32f2f; }

/* Tabs */
.hp-order-tabs { background: white; border-top: 1px solid #f0f0f0; border-bottom: 1px solid #eee; position: sticky; top: 66px; z-index: 90; box-shadow: 0 4px 6px rgba(0,0,0,0.02);}
.tab-list { display: flex; justify-content: space-between; }
.tab-item { padding: 15px 5px; cursor: pointer; font-size: 15px; color: #666; border-bottom: 3px solid transparent; flex: 1; text-align: center; font-weight: 500; transition: 0.3s;}
.tab-item.active { color: #003087; border-bottom-color: #ffc20e; font-weight: 700; }
.tab-item:hover:not(.active) { color: #003087; }

/* Order Content */
.order-content { margin-top: 20px; }

/* Empty State */
.empty-state { text-align: center; padding: 80px 20px; background: white; border-radius: 12px; box-shadow: 0 4px 15px rgba(0,48,135,0.05); border: 1px dashed #ccc; }
.empty-icon { font-size: 64px; margin-bottom: 15px; filter: grayscale(100%) opacity(0.5); }
.empty-state h3 { color: #333; margin: 0 0 10px 0; }
.empty-state p { color: #777; margin-bottom: 25px; }
.btn-shop { background: #003087; color: white; border: none; padding: 12px 40px; border-radius: 8px; font-weight: 700; cursor: pointer; transition: 0.3s; font-size: 16px; box-shadow: 0 4px 12px rgba(0,48,135,0.2);}
.btn-shop:hover { background: #002266; transform: translateY(-2px); }

/* Order Card */
.order-card { background: white; border-radius: 12px; margin-bottom: 20px; padding: 20px; box-shadow: 0 4px 15px rgba(0,48,135,0.04); border: 1px solid #eee; transition: 0.3s;}
.order-card:hover { border-color: #cce0ff; box-shadow: 0 6px 20px rgba(0,48,135,0.08); }

.card-header { display: flex; justify-content: space-between; border-bottom: 1px solid #f4f7f9; padding-bottom: 12px; margin-bottom: 15px; }
.shop-name { font-weight: 700; font-size: 15px; color: #003087; }
.order-status { color: #003087; font-size: 12px; font-weight: 700; background: #eef2f8; padding: 4px 12px; border-radius: 20px; }

.product-item { display: flex; gap: 20px; align-items: flex-start; }
.product-img { width: 90px; height: 90px; object-fit: cover; background: #fafafa; border: 1px solid #eee; border-radius: 8px; }
.product-details { flex: 1; }
.product-name { font-size: 16px; color: #333; margin: 0 0 8px 0; font-weight: 600; line-height: 1.4; display: -webkit-box; line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }

.price-calc-info { display: flex; align-items: center; gap: 15px; margin-bottom: 8px; }
.product-qty { color: #666; font-size: 13px; font-weight: 500;}
.unit-price { color: #999; font-size: 13px; }
.order-date { color: #aaa; font-size: 12px; margin: 0;}

.product-price-total { color: #003087; font-weight: 800; font-size: 18px; white-space: nowrap; }

/* Footer & Total */
.card-footer { border-top: 1px dashed #eee; padding-top: 18px; margin-top: 18px; }
.total-section { margin-bottom: 18px; display: flex; align-items: center; justify-content: flex-end; }
.total-label { font-size: 15px; color: #555; font-weight: 500;}
.total-price { font-size: 26px; color: #003087; font-weight: 800; margin-left: 12px; }

.action-buttons { display: flex; justify-content: flex-end; gap: 12px; }
button { padding: 10px 24px; border-radius: 6px; cursor: pointer; font-size: 14px; transition: 0.2s; font-family: 'Kanit'; font-weight: 600;}
.btn-primary { background: #003087; color: white; border: 1px solid #003087; box-shadow: 0 2px 8px rgba(0,48,135,0.15);}
.btn-primary:hover { background: #002266; transform: translateY(-2px); box-shadow: 0 4px 12px rgba(0,48,135,0.25);}
.btn-secondary { background: white; color: #003087; border: 1px solid #003087; }
.btn-secondary:hover { background: #eef2f8; }

@media (max-width: 600px) {
  .product-item { flex-direction: column; gap: 12px;}
  .product-img { width: 100%; height: 160px;}
  .product-price-total { text-align: left; width: 100%; font-size: 20px;}
  .action-buttons { flex-direction: column; }
  .btn-primary, .btn-secondary { width: 100%; }
}
</style>