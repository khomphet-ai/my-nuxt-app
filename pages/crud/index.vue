<script setup>
import { ref, computed } from 'vue';

const route = useRoute();
const router = useRouter();
const searchQuery = ref('');

// --- 1. ตั้งค่า Pagination และ Category Filter ---
const currentPage = ref(parseInt(route.query.page || '1'));
const selectedCategory = ref(route.query.cat ? parseInt(route.query.cat) : null);
const limit = 12;

// --- 2. ดึงข้อมูลบริการจาก API ---
const { data: products, pending, error, refresh } = await useFetch('/api/products', {
  query: { 
    page: currentPage, 
    limit: limit,
    category: selectedCategory
  },
  watch: [currentPage, selectedCategory] 
});

// --- 3. ฟังก์ชันหมวดหมู่ ---
const categories = [
  { id: 1, name: 'แอร์และเครื่องฟอก', icon: '🌬️' },
  { id: 2, name: 'เครื่องซักผ้า', icon: '🧺' },
  { id: 3, name: 'ตู้เย็นและตู้แช่', icon: '🧊' },
  { id: 4, name: 'ทีวีและเครื่องเสียง', icon: '📺' },
  { id: 5, name: 'เครื่องครัวไฟฟ้า', icon: '🍳' },
  { id: 6, name: 'ปั๊มน้ำ/เครื่องทำน้ำอุ่น', icon: '🚿' },
  { id: 7, name: 'ระบบไฟฟ้า', icon: '💡' },
  { id: 8, name: 'บริการติดตั้งอื่นๆ', icon: '🔧' }
];

const toggleCategory = (id) => {
  if (selectedCategory.value === id) {
    selectedCategory.value = null;
  } else {
    selectedCategory.value = id;
  }
  currentPage.value = 1;
  router.push({ query: { ...route.query, cat: selectedCategory.value, page: 1 } });
};

const handleSearch = () => {
  if (!searchQuery.value.trim()) return; 
  navigateTo({ path: '/search', query: { q: searchQuery.value } });
};

const getPlaceHolder = (id) => {
  const keywords = ['aircon', 'washing', 'fridge', 'tv', 'kitchen', 'waterheater', 'electric', 'tools'];
  const word = keywords[id % keywords.length];
  return `https://loremflickr.com/400/400/${word}?lock=${id}`;
};

const goToCheckout = (product) => {
  const finalImage = product.ImageURL || getPlaceHolder(product.ProductID);
  navigateTo({
    path: '/checkout',
    query: { id: product.ProductID, name: product.ProductName, price: product.Price, img: finalImage }
  });
};

const nextPage = () => {
  const totalPages = products.value?.pagination?.totalPages || 1;
  if (currentPage.value < totalPages) {
    currentPage.value++;
    router.push({ query: { ...route.query, page: currentPage.value } });
    window.scrollTo({ top: 400, behavior: 'smooth' });
  }
};

const goHome = () => {
    selectedCategory.value = null;
    currentPage.value = 1;
    navigateTo('/crud');
};
</script>

<template>
  <div class="hp-layout">
    <div class="top-bar">
      <div class="container flex-between">
        <div class="top-links">
          <span>ความช่วยเหลือ</span> | <span>เช็คสถานะงานซ่อม</span> | <span>บทความน่ารู้</span>
        </div>
        <div class="top-contact">
          <span class="hotline-tag">Hotline</span>
          <strong class="hotline-num">093-782-0040</strong>
        </div>
      </div>
    </div>

    <header class="hp-header">
      <div class="container header-flex">
        <div class="logo-area" @click="goHome">
          <h1 class="hp-logo">FIX IT <span>LOCAL</span></h1>
        </div>

        <div class="hp-search">
          <input 
            v-model="searchQuery" 
            type="text" 
            placeholder="ค้นหาบริการซ่อม เช่น ซ่อมแอร์, ติดตั้งปั๊มน้ำ..." 
            @keyup.enter="handleSearch"
          />
          <button @click="handleSearch">🔍</button>
        </div>

        <div class="header-actions">
  <div class="action-item" @click="navigateTo('/crud/review')">
    <span class="icon">⭐</span>
    <span>รีวิว</span>
  </div>

  <div class="action-item" @click="navigateTo('/orders')">
    <span class="icon">📋</span>
    <span>ประวัติการซ่อม</span>
  </div>

  <button class="btn-create-job" @click="navigateTo('/crud/create')">
    แจ้งซ่อมด่วน
  </button>
</div>
      </div>
    </header>

    <main class="container py-4">
      <section class="hp-hero">
        <div class="hero-main" @click="navigateTo('/flash-sale')">
          <div class="hero-content">
            <span class="badge">Special Offer</span>
            <h2>อะไหล่มือสอง สภาพดี</h2>
            <p>สภาพดี 90%</p>
            <button class="btn-yellow-sm">ซื้อเลย</button>
          </div>
        </div>
        <div class="hero-side">
           <div class="side-item bg-blue-light">
             <h4>ช่างมืออาชีพ</h4>
             <p>คัดสรรช่างคุณภาพมาตรฐาน</p>
           </div>
           <div class="side-item bg-blue-dark">
             <h4>รับประกันงานซ่อม</h4>
             <p>อุ่นใจด้วยประกันสูงสุด 180 วัน*</p>
           </div>
        </div>
      </section>

      <section class="hp-categories">
        <div class="cat-grid">
          <div 
            v-for="cat in categories" 
            :key="cat.id" 
            class="cat-card" 
            :class="{ 'active-cat': selectedCategory === cat.id }"
            @click="toggleCategory(cat.id)"
          >
            <div class="cat-icon">{{ cat.icon }}</div>
            <span class="cat-name">{{ cat.name }}</span>
          </div>
        </div>
      </section>

      <div class="section-header">
        <h2 class="title-main">
            {{ selectedCategory ? categories.find(c => c.id === selectedCategory)?.name : 'บริการยอดนิยม' }}
        </h2>
        <span class="title-sub">Professional Home Repair Solutions</span>
      </div>

      <div v-if="pending" class="loading-box">
        <div class="hp-spinner"></div>
      </div>

      <div v-else class="hp-grid">
        <div 
          v-for="product in products?.data" 
          :key="product.ProductID" 
          class="hp-service-card" 
          @click="goToCheckout(product)"
        >

          <div class="hp-img-wrap">
            <img :src="product.ImageURL || getPlaceHolder(product.ProductID)" alt="Repair Service" loading="lazy" />
            <div class="hp-card-badge">ช่างแนะนำ</div>
          </div>

          <div class="hp-info">
            <h4 class="hp-p-name">{{ product.ProductName }}</h4>
            <div class="hp-p-rating">⭐⭐⭐⭐⭐ (4.9)</div>
            <div class="hp-p-price-row">
              <div class="price-label">เริ่มต้น</div>
              <div class="price-val">฿{{ Number(product.Price || 0).toLocaleString() }}</div>
            </div>
            <button class="btn-hp-action">จองบริการ</button>
          </div>
        </div>
      </div>

      <div class="pagination-area" v-if="products?.data?.length">
        <button 
          class="btn-pagination" 
          @click="nextPage" 
          :disabled="pending || currentPage >= (products?.pagination?.totalPages || 1)"
        >
          {{ currentPage >= (products?.pagination?.totalPages || 1) ? 'สิ้นสุดรายการ' : 'โหลดบริการเพิ่มเติม' }}
        </button>
      </div>
    </main>
  </div>
</template>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Kanit:wght@300;400;500;700;800&display=swap');

.header-actions {
  display: flex;
  align-items: center;
  gap: 20px; /* ระยะห่างระหว่างปุ่ม */
}

.action-item {
  text-align: center;
  cursor: pointer;
  color: white;
  transition: 0.3s;
  min-width: 70px;
}

.action-item:hover {
  color: #ffc20e; /* เปลี่ยนเป็นสีเหลืองเมื่อเอาเมาส์วาง */
}

.action-item .icon {
  display: block;
  font-size: 20px;
  margin-bottom: 2px;
}

.action-item span {
  font-size: 12px;
  display: block;
  font-weight: 400;
}

.btn-create-job {
  background: #ffc20e;
  color: #003087;
  border: none;
  padding: 10px 20px;
  border-radius: 6px;
  font-weight: 700;
  cursor: pointer;
  margin-left: 10px;
}

/* ส่วน CSS หลักแบบเดิม */
.hp-layout { background: #f9f9f9; min-height: 100vh; font-family: 'Kanit', sans-serif; }
.container { max-width: 1200px; margin: 0 auto; padding: 0 15px; }
.flex-between { display: flex; justify-content: space-between; align-items: center; }
.py-4 { padding-top: 2rem; padding-bottom: 2rem; }

/* Top Bar */
.top-bar { background: #f0f0f0; padding: 8px 0; font-size: 13px; color: #666; border-bottom: 1px solid #ddd; }
.hotline-tag { background: #003087; color: white; padding: 2px 8px; border-radius: 4px; margin-right: 5px; font-weight: bold; }
.hotline-num { color: #003087; font-size: 15px; }

/* Header */
.hp-header { background: #003087; color: white; padding: 15px 0; position: sticky; top: 0; z-index: 100; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
.header-flex { display: flex; align-items: center; gap: 30px; }
.hp-logo { font-size: 32px; font-weight: 800; margin: 0; cursor: pointer; letter-spacing: -0.5px; line-height: 1; }
.hp-logo span { color: #ffc20e; }
.hp-search { flex: 1; display: flex; background: white; border-radius: 4px; overflow: hidden; padding: 2px; }
.hp-search input { flex: 1; border: none; padding: 10px 15px; outline: none; font-size: 14px; color: #333; }
.hp-search button { background: #ffc20e; border: none; padding: 0 20px; cursor: pointer; font-size: 18px; }

.header-actions { display: flex; align-items: center; gap: 20px; }
.action-item { text-align: center; cursor: pointer; font-size: 13px; opacity: 0.9; transition: 0.2s; }
.action-item:hover { opacity: 1; color: #ffc20e; }
.action-item .icon { display: block; font-size: 20px; margin-bottom: 2px; }
.btn-create-job { background: #ffc20e; color: #003087; border: none; padding: 10px 22px; border-radius: 4px; font-weight: 700; cursor: pointer; }

/* Hero */
.hp-hero { display: grid; grid-template-columns: 2fr 1fr; gap: 15px; margin-bottom: 30px; height: 300px; }
.hero-main { background: linear-gradient(to right, rgba(0,48,135,0.9), rgba(0,48,135,0.2)), url('https://images.unsplash.com/photo-1581092921461-eab62e92c839?auto=format&fit=crop&q=80&w=1000'); background-size: cover; background-position: center; border-radius: 12px; display: flex; align-items: center; padding: 40px; color: white; cursor: pointer; }
.hero-content h2 { font-size: 34px; margin: 12px 0; font-weight: 700; }
.badge { background: #ffc20e; color: #003087; padding: 5px 14px; border-radius: 4px; font-size: 12px; font-weight: 800; text-transform: uppercase; }
.btn-yellow-sm { background: #ffc20e; color: #003087; border: none; padding: 10px 25px; border-radius: 4px; font-weight: 800; cursor: pointer; margin-top: 15px; }
.hero-side { display: grid; grid-template-rows: 1fr 1fr; gap: 15px; }
.side-item { padding: 25px; border-radius: 12px; color: white; display: flex; flex-direction: column; justify-content: center; }
.bg-blue-light { background: #0056b3; }
.bg-blue-dark { background: #003087; border-left: 6px solid #ffc20e; }

/* Categories */
.cat-grid { display: grid; grid-template-columns: repeat(8, 1fr); gap: 12px; margin-bottom: 40px; }
.cat-card { background: white; padding: 20px 10px; border-radius: 10px; text-align: center; cursor: pointer; border: 1px solid #eee; transition: 0.3s; }
.cat-card:hover, .active-cat { border-color: #003087; transform: translateY(-5px); box-shadow: 0 5px 15px rgba(0, 48, 135, 0.1); }
.active-cat { background-color: #e6f0ff !important; border-width: 2px; }
.active-cat .cat-name { color: #003087; font-weight: 700; }
.cat-icon { font-size: 32px; margin-bottom: 10px; }
.cat-name { font-size: 13px; font-weight: 500; color: #333; display: block; line-height: 1.3; }

/* Grid & Cards */
.section-header { margin-bottom: 25px; border-left: 6px solid #ffc20e; padding-left: 18px; }
.title-main { font-size: 26px; color: #003087; margin: 0; font-weight: 700; }
.hp-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 20px; }
.hp-service-card { background: white; border-radius: 12px; overflow: hidden; border: 1px solid #eee; transition: 0.3s; cursor: pointer; position: relative; }
.hp-service-card:hover { transform: translateY(-8px); box-shadow: 0 15px 30px rgba(0,0,0,0.12); }
.hp-btn-delete { position: absolute; top: 12px; right: 12px; z-index: 10; background: white; border: 1px solid #ddd; border-radius: 50%; width: 32px; height: 32px; opacity: 0; transition: 0.2s; }
.hp-service-card:hover .hp-btn-delete { opacity: 1; }
.hp-img-wrap { position: relative; width: 100%; aspect-ratio: 4/3; }
.hp-img-wrap img { width: 100%; height: 100%; object-fit: cover; }
.hp-card-badge { position: absolute; top: 12px; left: 12px; background: #ed1c24; color: white; font-size: 11px; padding: 4px 10px; border-radius: 4px; font-weight: bold; }
.hp-info { padding: 18px; }
.hp-p-name { font-size: 16px; font-weight: 600; height: 48px; overflow: hidden; margin-bottom: 10px; color: #333; }
.hp-p-price-row { display: flex; align-items: flex-end; gap: 5px; margin-bottom: 15px; }
.price-val { font-size: 24px; color: #003087; font-weight: 800; }
.btn-hp-action { width: 100%; background: #003087; color: white; border: none; padding: 12px; border-radius: 8px; font-weight: 700; cursor: pointer; }

/* Spinner */
.hp-spinner { border: 4px solid #f3f3f3; border-top: 4px solid #003087; border-radius: 50%; width: 40px; height: 40px; animation: spin 1s linear infinite; margin: 50px auto; }
@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }

@media (max-width: 1024px) { .hp-grid { grid-template-columns: repeat(3, 1fr); } .cat-grid { grid-template-columns: repeat(4, 1fr); } }
@media (max-width: 768px) { .hp-grid { grid-template-columns: repeat(2, 1fr); } .hp-hero { grid-template-columns: 1fr; height: auto; } }
</style>