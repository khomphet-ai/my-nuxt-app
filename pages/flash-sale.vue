<script setup>
import { ref, computed } from 'vue';

const router = useRouter();

// ฟังก์ชันสำหรับกลับหน้าหลัก
const goBack = () => {
  navigateTo('/crud');
};

// ฟังก์ชันกดสั่งซื้ออะไหล่
const buyPart = (product) => {
  navigateTo({
    path: '/checkout',
    query: {
      id: product.id,
      name: product.name,
      price: product.price,
      img: product.image
    }
  });
};

// 1. ข้อมูลจำลองสำหรับ "อะไหล่มือสอง" โดยเฉพาะ (จะได้ไม่ซ้ำกับหน้าหลัก)
const mockParts = ref([
  { id: 201, name: 'คอมเพรสเซอร์แอร์ 12000 BTU (ถอดแท้)', price: 1500, category: 'aircon', image: 'https://loremflickr.com/320/320/compressor,aircon?lock=201' },
  { id: 202, name: 'แผงวงจรเครื่องซักผ้า LG ฝาบน สภาพดี', price: 850, category: 'board', image: 'https://loremflickr.com/320/320/circuit,board?lock=202' },
  { id: 203, name: 'มอเตอร์ปั๊มน้ำออโต้ Hitachi 250W', price: 1200, category: 'motor', image: 'https://loremflickr.com/320/320/motor,pump?lock=203' },
  { id: 204, name: 'สว่านกระแทกไร้สาย 12V (มือสองพร้อมแบต)', price: 990, category: 'tools', image: 'https://loremflickr.com/320/320/drill,tools?lock=204' },
  { id: 205, name: 'ใบพัดลมคอยล์ร้อน แอร์ Daikin แท้', price: 350, category: 'aircon', image: 'https://loremflickr.com/320/320/fan,aircon?lock=205' },
  { id: 206, name: 'แผงเมนบอร์ดตู้เย็น Samsung Inverter', price: 1100, category: 'board', image: 'https://loremflickr.com/320/320/motherboard?lock=206' },
  { id: 207, name: 'มอเตอร์เดรนน้ำทิ้ง เครื่องซักผ้า Samsung', price: 250, category: 'motor', image: 'https://loremflickr.com/320/320/motor,washing?lock=207' },
  { id: 208, name: 'ชุดประแจบล็อก 112 ชิ้น (สภาพ 95%)', price: 750, category: 'tools', image: 'https://loremflickr.com/320/320/wrench,tools?lock=208' },
  { id: 209, name: 'คาปาซิเตอร์ (Capacitor) 50uF แอร์บ้าน', price: 120, category: 'aircon', image: 'https://loremflickr.com/320/320/capacitor?lock=209' },
  { id: 210, name: 'ปั๊มแรงดันสูงฉีดล้างแอร์ Zinsano (ใช้งานปกติ)', price: 1800, category: 'tools', image: 'https://loremflickr.com/320/320/washer,pump?lock=210' },
  { id: 211, name: 'แผงบอร์ดแอร์ Mitsubishi Mr.Slim', price: 950, category: 'board', image: 'https://loremflickr.com/320/320/circuit,green?lock=211' },
  { id: 212, name: 'มอเตอร์สวิงแอร์ คละรุ่น (ชิ้นละ)', price: 100, category: 'motor', image: 'https://loremflickr.com/320/320/motor,small?lock=212' }
]);

// 2. หมวดหมู่อะไหล่
const activeCategory = ref('all');
const partCategories = [
  { id: 'all', name: 'ทั้งหมด' },
  { id: 'aircon', name: 'อะไหล่แอร์' },
  { id: 'board', name: 'แผงวงจร (Board)' },
  { id: 'motor', name: 'มอเตอร์ / ปั๊ม' },
  { id: 'tools', name: 'เครื่องมือช่าง' }
];

// 3. ระบบกรองข้อมูลตามหมวดหมู่ที่เลือก
const filteredParts = computed(() => {
  if (activeCategory.value === 'all') return mockParts.value;
  return mockParts.value.filter(part => part.category === activeCategory.value);
});

const setCategory = (catId) => {
  activeCategory.value = catId;
};
</script>

<template>
  <div class="parts-market-page">
    <header class="fs-header">
      <div class="container header-content">
        <div class="logo-area" @click="goBack">
          <h1 class="hp-logo">FIX IT <span>LOCAL</span></h1>
          <span class="divider">|</span>
          <span class="page-title">ตลาดอะไหล่มือสอง</span>
        </div>
        
        <button class="btn-back-home" @click="goBack">
          🏠 กลับหน้าหลัก
        </button>
      </div>
    </header>

    <section class="banner-parts">
      <div class="container timer-flex">
        <div class="timer-text">⚙️ ศูนย์รวมอะไหล่ช่างมือสอง ของแท้ สภาพดี พร้อมใช้งาน</div>
      </div>
    </section>

    <main class="container content">
      <div class="part-tabs">
        <div 
          v-for="cat in partCategories" 
          :key="cat.id" 
          class="tab" 
          :class="{ active: activeCategory === cat.id }"
          @click="setCategory(cat.id)"
        >
          {{ cat.name }}
        </div>
      </div>

      <div class="product-grid" v-if="filteredParts.length > 0">
        <div v-for="product in filteredParts" :key="product.id" class="fs-card">
          <div class="img-wrap">
            <img :src="product.image" alt="spare part" />
            <div class="condition-badge">สภาพ 90%</div>
          </div>
          <div class="p-info">
            <div class="p-name">{{ product.name }}</div>
            <div class="price-section">
              <span class="fs-price">฿{{ Number(product.price).toLocaleString() }}</span>
              <span class="old-price">มือหนึ่ง ฿{{ (product.price * 2).toLocaleString() }}</span>
            </div>
            
            <div class="stock-status">
              <span class="dot"></span> พร้อมส่ง (เหลือ 1 ชิ้น)
            </div>

            <button class="btn-buy" @click="buyPart(product)">🛒 สั่งซื้ออะไหล่</button>
          </div>
        </div>
      </div>
      
      <div v-else class="empty-state">
        <p>📭 ยังไม่มีสินค้าในหมวดหมู่นี้</p>
      </div>
    </main>
  </div>
</template>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Kanit:wght@300;400;500;700;800&display=swap');

.parts-market-page { 
  background: #f4f7f9; 
  min-height: 100vh; 
  font-family: 'Kanit', sans-serif; 
}
.container { max-width: 1200px; margin: 0 auto; padding: 0 15px; }

/* Header */
.fs-header { background: white; padding: 15px 0; position: sticky; top: 0; z-index: 100; box-shadow: 0 2px 10px rgba(0,48,135,0.08); }
.header-content { display: flex; justify-content: space-between; align-items: center; }
.logo-area { display: flex; align-items: center; gap: 15px; cursor: pointer; }
.hp-logo { font-size: 28px; font-weight: 800; margin: 0; color: #003087; letter-spacing: -0.5px; }
.hp-logo span { color: #ffc20e; }
.divider { color: #ccc; font-size: 24px; font-weight: 300; }
.page-title { color: #003087; font-size: 20px; font-weight: 700; letter-spacing: 0.5px;}

.btn-back-home {
  background: white;
  border: 1px solid #003087;
  color: #003087;
  padding: 8px 20px;
  border-radius: 6px;
  cursor: pointer;
  font-weight: 600;
  transition: 0.3s;
}
.btn-back-home:hover {
  background: #003087;
  color: white;
}

/* Banner */
.banner-parts { background: linear-gradient(90deg, #003087, #004ba0); color: white; padding: 25px 0; }
.timer-flex { display: flex; align-items: center; justify-content: center; text-align: center;}
.timer-text { font-size: 24px; font-weight: 700; text-shadow: 1px 1px 2px rgba(0,0,0,0.2);}

/* Part Categories Tabs */
.part-tabs { display: flex; background: white; margin-top: 20px; border-radius: 8px; overflow: hidden; box-shadow: 0 2px 8px rgba(0,0,0,0.04); flex-wrap: wrap;}
.tab { flex: 1; text-align: center; padding: 16px 10px; cursor: pointer; border-bottom: 4px solid transparent; transition: 0.2s; background: #fafafa; font-weight: 500; color: #666; font-size: 15px; min-width: 120px;}
.tab.active { border-bottom-color: #ffc20e; color: #003087; font-weight: 700; background: white;}
.tab:hover:not(.active) { color: #003087; }

/* Product Grid */
.product-grid { display: grid; grid-template-columns: repeat(6, 1fr); gap: 15px; margin-top: 25px; padding-bottom: 60px; }
.fs-card { background: white; border-radius: 8px; overflow: hidden; transition: 0.3s; border: 1px solid #eee; position: relative; display: flex; flex-direction: column;}
.fs-card:hover { border-color: #003087; transform: translateY(-5px); box-shadow: 0 10px 20px rgba(0,48,135,0.1); }

.img-wrap { position: relative; aspect-ratio: 1; background: #f9f9f9;}
.img-wrap img { width: 100%; height: 100%; object-fit: cover; }

/* ป้ายบอกสภาพอะไหล่ */
.condition-badge { position: absolute; top: 0; right: 0; background: #003087; color: white; padding: 4px 10px; font-size: 12px; font-weight: 700; border-bottom-left-radius: 8px; }

.p-info { padding: 15px; display: flex; flex-direction: column; flex: 1;}
.p-name { font-size: 14px; height: 42px; overflow: hidden; margin-bottom: 10px; color: #333; line-height: 1.5; font-weight: 500;}
.price-section { display: flex; align-items: baseline; gap: 8px; margin-bottom: auto;}
.fs-price { color: #003087; font-size: 22px; font-weight: 800; }
.old-price { color: #aaa; text-decoration: line-through; font-size: 12px; }

/* Stock Status */
.stock-status { font-size: 13px; color: #2e7d32; font-weight: 600; margin: 12px 0; display: flex; align-items: center; gap: 6px;}
.dot { width: 8px; height: 8px; background: #4caf50; border-radius: 50%; display: inline-block; animation: pulse 2s infinite;}

@keyframes pulse {
  0% { box-shadow: 0 0 0 0 rgba(76, 175, 80, 0.4); }
  70% { box-shadow: 0 0 0 6px rgba(76, 175, 80, 0); }
  100% { box-shadow: 0 0 0 0 rgba(76, 175, 80, 0); }
}

.btn-buy { width: 100%; background: #ffc20e; color: #003087; border: none; padding: 10px; border-radius: 6px; cursor: pointer; font-weight: 700; transition: 0.3s; font-size: 15px;}
.btn-buy:hover { background: #003087; color: white; }

.empty-state { grid-column: 1 / -1; text-align: center; padding: 60px; color: #888; font-size: 18px; background: white; border-radius: 8px; margin-top: 20px;}

/* Responsive Grid */
@media (max-width: 1200px) { .product-grid { grid-template-columns: repeat(4, 1fr); } }
@media (max-width: 850px) { .product-grid { grid-template-columns: repeat(3, 1fr); } }
@media (max-width: 500px) { .product-grid { grid-template-columns: repeat(2, 1fr); } .header-content { flex-direction: column; gap: 15px; } .timer-text { font-size: 18px;} }
</style>