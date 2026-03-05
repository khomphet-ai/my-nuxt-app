<script setup>
import { ref, computed } from 'vue';

const route = useRoute();
const router = useRouter();

// 1. เชื่อมตัวแปรกับ URL Query
const searchQuery = ref(route.query.q || '');
const minPrice = ref(route.query.min || '');
const maxPrice = ref(route.query.max || '');

// 2. ดึงข้อมูลสินค้าพร้อมระบบ Watch URL
const { data: products, pending, refresh } = await useFetch('/api/products', {
  query: { 
    search: computed(() => route.query.q || ''), 
    minPrice: computed(() => route.query.min || 0),
    maxPrice: computed(() => route.query.max || 999999)
  },
  watch: [() => route.query.q, () => route.query.min, () => route.query.max]
});

// 3. ฟังก์ชันค้นหา
const handleSearch = () => {
  navigateTo({
    path: '/search',
    query: { 
      q: searchQuery.value || undefined, 
      min: minPrice.value || undefined, 
      max: maxPrice.value || undefined 
    }
  });
};

// 4. ฟังก์ชันจัดการรูปภาพ (เปลี่ยนรูปสุ่มให้เป็นงานช่าง)
const getPlaceHolder = (id) => `https://loremflickr.com/400/400/tools,repair?lock=${id}`;

// 5. นำทางไปหน้าชำระเงิน/ยืนยันการจอง
const goToCheckout = (product) => {
  navigateTo({
    path: '/checkout',
    query: { 
      id: product.ProductID,
      name: product.ProductName,
      price: product.Price,
      img: product.ImageURL || getPlaceHolder(product.ProductID)
    }
  });
};

// ปุ่มกลับหน้าหลัก
const goHome = () => navigateTo('/crud');
</script>

<template>
  <div class="search-page">
    <nav class="search-nav">
      <div class="container nav-box">
        <div class="logo-section" @click="goHome">
          <h1 class="hp-logo">FIX IT <span>LOCAL</span></h1>
        </div>
        
        <div class="search-engine">
          <div class="input-group">
            <input 
              v-model="searchQuery" 
              type="text" 
              placeholder="ค้นหาบริการซ่อม เช่น ซ่อมแอร์, ติดตั้งปั๊มน้ำ..." 
              @keyup.enter="handleSearch"
            />
            <button class="btn-search-main" @click="handleSearch">
              <span class="search-icon">🔍</span> ค้นหา
            </button>
          </div>
        </div>

        <div class="nav-actions">
          <button class="btn-icon-nav" @click="goHome" title="กลับหน้าหลัก">🏠</button>
          <div class="cart-box" @click="navigateTo('/orders')">
            📋 <span class="badge">0</span>
          </div>
        </div>
      </div>
    </nav>

    <div class="container main-content">
      <aside class="sidebar">
        <div class="filter-card">
          <div class="filter-header">
            <span class="icon">⚙️</span>
            <h3>ตัวกรองบริการ</h3>
          </div>
          
          <div class="filter-section">
            <label>หมวดหมู่งานซ่อม</label>
            <div class="cat-list">
              <span class="cat-item active">ทั้งหมด</span>
              <span class="cat-item">ซ่อมแอร์/ล้างแอร์</span>
              <span class="cat-item">ระบบประปา</span>
              <span class="cat-item">ระบบไฟฟ้า</span>
              <span class="cat-item">ซ่อมเครื่องใช้ไฟฟ้า</span>
            </div>
          </div>

          <div class="filter-section">
            <label>ช่วงราคาประเมิน (บาท)</label>
            <div class="price-input-wrapper">
              <input v-model="minPrice" type="number" placeholder="ต่ำสุด" />
              <div class="divider"></div>
              <input v-model="maxPrice" type="number" placeholder="สูงสุด" />
            </div>
            <button class="btn-filter-apply" @click="handleSearch">นำไปใช้</button>
          </div>

          <button class="btn-clear" @click="searchQuery=''; minPrice=''; maxPrice=''; handleSearch();">
            ล้างค่าทั้งหมด
          </button>
        </div>

        <button class="btn-back-home-sidebar" @click="goHome">
          ← กลับหน้าหลัก
        </button>
      </aside>

      <main class="results">
        <div class="results-toolbar">
          <div class="breadcrumb">
            <span @click="goHome">หน้าหลัก</span> / <span>ค้นหาบริการ</span>
          </div>
          <div class="sort-box">
            <span>เรียงตาม:</span>
            <select class="hp-select-small">
              <option>เกี่ยวข้องที่สุด</option>
              <option>ราคา: ต่ำไปสูง</option>
              <option>ราคา: สูงไปต่ำ</option>
              <option>ยอดนิยม (รีวิว)</option>
            </select>
          </div>
        </div>

        <div class="search-status">
          <h2 v-if="route.query.q">ผลการค้นหา: <span class="highlight">"{{ route.query.q }}"</span></h2>
          <h2 v-else>บริการแนะนำสำหรับคุณ</h2>
          <p class="count-tag">พบทั้งหมด {{ products?.data?.length || 0 }} รายการ</p>
        </div>

        <div v-if="pending" class="loading-state">
          <div class="spinner"></div>
          <p>กำลังค้นหาช่าง...</p>
        </div>

        <div v-else-if="products?.data?.length" class="product-grid">
          <div 
            v-for="product in products.data" 
            :key="product.ProductID" 
            class="p-card"
            @click="goToCheckout(product)"
          >
            <div class="p-img-box">
              <img :src="product.ImageURL || getPlaceHolder(product.ProductID)" alt="service" />
              <div class="hover-overlay">คลิกเพื่อดูรายละเอียด / จองคิว</div>
            </div>
            <div class="p-info">
              <h4 class="p-name">{{ product.ProductName }}</h4>
              <div class="p-price-row">
                <span class="price-label">เริ่มต้น</span>
                <span class="currency">฿</span>
                <span class="price-val">{{ Number(product.Price).toLocaleString() }}</span>
              </div>
              <div class="p-footer">
                <span class="p-location">📍 ช่างในพื้นที่</span>
                <span class="p-sold">⭐ 4.9 (จองแล้ว 1.2k)</span>
              </div>
            </div>
          </div>
        </div>

        <div v-else class="empty-state">
          <div class="empty-illustration">🛠️</div>
          <h3>ไม่พบบริการที่คุณต้องการ</h3>
          <p>ลองใช้คำค้นหาอื่น หรือปรับช่วงราคาใหม่ดูนะครับ</p>
          <div class="empty-actions">
            <button class="btn-retry" @click="searchQuery=''; handleSearch();">ล้างคำค้นหา</button>
            <button class="btn-back-main" @click="goHome">กลับสู่หน้าหลัก</button>
          </div>
        </div>
      </main>
    </div>
  </div>
</template>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Kanit:wght@300;400;500;600;700;800&display=swap');

.search-page { background: #f4f7f9; min-height: 100vh; font-family: 'Kanit', sans-serif; color: #333; }
.container { max-width: 1240px; margin: 0 auto; padding: 0 15px; }

/* Nav ฉบับ FIX IT LOCAL */
.search-nav { background: white; padding: 15px 0; position: sticky; top: 0; z-index: 1000; box-shadow: 0 2px 10px rgba(0,48,135,0.08); }
.nav-box { display: flex; align-items: center; gap: 30px; }
.logo-section { cursor: pointer; transition: transform 0.2s; }
.logo-section:hover { transform: scale(1.02); }
.hp-logo { font-size: 28px; font-weight: 800; margin: 0; color: #003087; letter-spacing: -0.5px; }
.hp-logo span { color: #ffc20e; }

.search-engine { flex: 1; }
.input-group { display: flex; background: #f9f9f9; border-radius: 8px; padding: 4px; border: 1px solid #eee; transition: 0.3s;}
.input-group:focus-within { border-color: #003087; box-shadow: 0 0 0 3px rgba(0,48,135,0.1); }
.input-group input { flex: 1; border: none; background: transparent; padding: 10px 15px; outline: none; font-size: 15px; font-family: 'Kanit'; }
.btn-search-main { background: #003087; color: white; border: none; padding: 0 25px; cursor: pointer; font-weight: 600; border-radius: 6px; transition: 0.3s; font-family: 'Kanit';}
.btn-search-main:hover { background: #ffc20e; color: #003087; }

.nav-actions { display: flex; align-items: center; gap: 20px; color: #003087; font-size: 22px; }
.btn-icon-nav { background: #f0f4f8; border: none; color: #003087; width: 42px; height: 42px; border-radius: 50%; cursor: pointer; transition: 0.3s; display: flex; align-items: center; justify-content: center;}
.btn-icon-nav:hover { background: #e0e8f0; transform: translateY(-2px);}
.cart-box { position: relative; cursor: pointer; background: #f0f4f8; width: 42px; height: 42px; border-radius: 50%; display: flex; align-items: center; justify-content: center; transition: 0.3s;}
.cart-box:hover { background: #e0e8f0; transform: translateY(-2px);}
.badge { position: absolute; top: -5px; right: -5px; background: #ed1c24; color: white; font-size: 11px; padding: 2px 6px; border-radius: 10px; font-weight: bold; border: 2px solid white;}

/* Layout */
.main-content { display: grid; grid-template-columns: 260px 1fr; gap: 30px; margin-top: 30px; padding-bottom: 60px; }

/* Sidebar & Filter */
.filter-card { background: white; padding: 25px; border-radius: 12px; box-shadow: 0 4px 15px rgba(0,48,135,0.05); border: 1px solid #eee; }
.filter-header { display: flex; align-items: center; gap: 10px; margin-bottom: 20px; border-bottom: 2px solid #f4f7f9; padding-bottom: 15px; }
.filter-header h3 { margin: 0; font-size: 18px; font-weight: 700; color: #003087;}
.filter-section { margin-bottom: 25px; }
.filter-section label { display: block; font-weight: 600; font-size: 15px; margin-bottom: 12px; color: #444;}

.cat-list { display: flex; flex-direction: column; gap: 10px; }
.cat-item { font-size: 14px; color: #666; cursor: pointer; transition: 0.2s; padding-left: 5px;}
.cat-item:hover, .cat-item.active { color: #003087; font-weight: 600; border-left: 3px solid #ffc20e; padding-left: 10px; }

.price-input-wrapper { display: flex; align-items: center; gap: 8px; }
.price-input-wrapper input { width: 100%; padding: 10px; border: 1px solid #ddd; border-radius: 6px; font-size: 14px; outline-color: #003087; font-family: 'Kanit';}
.divider { width: 15px; height: 2px; background: #ddd; }
.btn-filter-apply { width: 100%; background: #003087; color: white; border: none; padding: 12px; border-radius: 6px; margin-top: 15px; cursor: pointer; font-weight: 600; font-family: 'Kanit'; transition: 0.3s;}
.btn-filter-apply:hover { background: #ffc20e; color: #003087; }

.btn-clear { width: 100%; background: none; border: 1px dashed #ccc; color: #888; margin-top: 15px; padding: 8px; border-radius: 6px; cursor: pointer; font-size: 13px; transition: 0.2s; font-family: 'Kanit';}
.btn-clear:hover { background: #f9f9f9; color: #d32f2f; border-color: #d32f2f;}

.btn-back-home-sidebar { width: 100%; margin-top: 20px; background: white; border: 1px solid #003087; color: #003087; padding: 12px; border-radius: 8px; cursor: pointer; font-weight: 600; transition: 0.3s; font-family: 'Kanit';}
.btn-back-home-sidebar:hover { background: #eef2f8; }

/* Results Header */
.results-toolbar { display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; font-size: 14px; }
.breadcrumb span { color: #888; cursor: pointer; transition: 0.2s;}
.breadcrumb span:hover { color: #003087; font-weight: 500;}
.sort-box { display: flex; align-items: center; gap: 10px; color: #555;}
.hp-select-small { border: 1px solid #ddd; padding: 6px 10px; border-radius: 6px; outline: none; font-family: 'Kanit'; color: #333; cursor: pointer;}

.search-status { background: white; padding: 20px 25px; border-radius: 12px; margin-bottom: 25px; display: flex; justify-content: space-between; align-items: center; box-shadow: 0 4px 15px rgba(0,48,135,0.04); border: 1px solid #eee;}
.search-status h2 { font-size: 20px; margin: 0; font-weight: 600; color: #333;}
.highlight { color: #003087; font-weight: 700; }
.count-tag { margin: 0; font-size: 15px; color: #666; background: #f0f4f8; padding: 4px 12px; border-radius: 20px;}

/* Product Grid */
.product-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(230px, 1fr)); gap: 20px; }
.p-card { background: white; border-radius: 12px; overflow: hidden; transition: 0.3s; cursor: pointer; border: 1px solid #eee; box-shadow: 0 4px 10px rgba(0,0,0,0.03); display: flex; flex-direction: column;}
.p-card:hover { transform: translateY(-8px); box-shadow: 0 15px 30px rgba(0,48,135,0.1); border-color: #003087; }

.p-img-box { width: 100%; aspect-ratio: 4/3; position: relative; overflow: hidden; background: #f0f0f0;}
.p-img-box img { width: 100%; height: 100%; object-fit: cover; transition: transform 0.5s ease; }
.p-card:hover .p-img-box img { transform: scale(1.08); }

.hover-overlay { position: absolute; bottom: 0; width: 100%; background: rgba(0, 48, 135, 0.9); color: white; text-align: center; padding: 10px 0; font-size: 14px; font-weight: 500; transform: translateY(100%); transition: 0.3s ease; }
.p-card:hover .hover-overlay { transform: translateY(0); }

.p-info { padding: 18px; flex: 1; display: flex; flex-direction: column;}
.p-name { font-size: 15px; height: 44px; overflow: hidden; margin: 0 0 12px 0; line-height: 1.5; color: #333; font-weight: 500;}
.p-price-row { color: #003087; margin-bottom: 15px; display: flex; align-items: baseline; gap: 5px;}
.price-label { font-size: 12px; color: #888; }
.currency { font-size: 16px; font-weight: 600; }
.price-val { font-size: 24px; font-weight: 800; line-height: 1;}
.p-footer { display: flex; justify-content: space-between; font-size: 12px; color: #888; border-top: 1px solid #f4f7f9; padding-top: 12px; margin-top: auto;}
.p-sold { color: #ffc20e; font-weight: 600;}

/* Empty State */
.empty-state { text-align: center; background: white; padding: 100px 20px; border-radius: 12px; box-shadow: 0 4px 15px rgba(0,48,135,0.05); border: 1px dashed #ddd;}
.empty-illustration { font-size: 80px; margin-bottom: 20px; filter: grayscale(100%) opacity(0.4); }
.empty-state h3 { color: #003087; font-size: 22px; margin-bottom: 10px;}
.empty-actions { display: flex; gap: 15px; justify-content: center; margin-top: 30px; }
.btn-retry { background: white; border: 1px solid #ddd; padding: 12px 30px; border-radius: 6px; cursor: pointer; font-family: 'Kanit'; font-weight: 500; transition: 0.2s;}
.btn-retry:hover { background: #f9f9f9; border-color: #aaa;}
.btn-back-main { background: #003087; color: white; border: none; padding: 12px 30px; border-radius: 6px; cursor: pointer; font-weight: 600; font-family: 'Kanit'; transition: 0.3s;}
.btn-back-main:hover { background: #ffc20e; color: #003087; transform: translateY(-2px);}

/* Loading */
.loading-state { text-align: center; padding: 100px 0; color: #003087; font-weight: 500;}
.spinner { border: 4px solid #eef2f8; border-top: 4px solid #003087; border-radius: 50%; width: 50px; height: 50px; animation: spin 1s linear infinite; margin: 0 auto 20px; }
@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }

/* Mobile Responsive */
@media (max-width: 900px) {
  .main-content { grid-template-columns: 1fr; }
  .sidebar { display: none; }
}
@media (max-width: 600px) {
  .product-grid { grid-template-columns: repeat(2, 1fr); gap: 12px;}
  .hp-logo { font-size: 22px; }
  .search-status { flex-direction: column; align-items: flex-start; gap: 10px;}
}
</style>