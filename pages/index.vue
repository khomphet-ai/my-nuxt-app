<script setup>
import { ref } from 'vue';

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

// --- 3. ข้อมูลหมวดหมู่ ---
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

// --- 4. ฟังก์ชันจัดการ Logic ---
const toggleCategory = (id) => {
  selectedCategory.value = selectedCategory.value === id ? null : id;
  currentPage.value = 1;
  router.push({ query: { ...route.query, cat: selectedCategory.value, page: 1 } });
};

const handleSearch = () => {
  if (!searchQuery.value.trim()) return; 
  navigateTo({ path: '/search', query: { q: searchQuery.value } });
};

const editProduct = (id) => {
  navigateTo(`/crud/edit/${id}`);
};

const goToAccount = () => {
  navigateTo('/account/technician');
};

const deleteProduct = async (id, name) => {
  if (confirm(`⚠️ ยืนยันการลบรายการ: "${name}"?`)) {
    try {
      const response = await $fetch(`/api/products/${id}`, { method: 'DELETE' });
      if (response.success) {
        alert('✅ ลบรายการสำเร็จ');
        await refresh(); 
      }
    } catch (err) {
      alert('❌ เกิดข้อผิดพลาดในการลบ');
    }
  }
};

const goToCheckout = (product) => {
  const finalImage = product.ImageURL || getPlaceHolder(product.ProductID);
  navigateTo({
    path: '/checkout',
    query: { id: product.ProductID, name: product.ProductName, price: product.Price, img: finalImage }
  });
};

const goHome = () => {
  selectedCategory.value = null;
  currentPage.value = 1;
  router.push({ query: {} });
};

const getPlaceHolder = (id) => {
  const keywords = ['aircon', 'washing', 'fridge', 'tv', 'kitchen', 'waterheater', 'electric', 'tools'];
  const word = keywords[id % keywords.length];
  return `https://loremflickr.com/400/400/${word}?lock=${id}`;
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
          <input v-model="searchQuery" type="text" placeholder="ค้นหาบริการซ่อม..." @keyup.enter="handleSearch" />
          <button @click="handleSearch">🔍</button>
        </div>

        <div class="action-item" @click="navigateTo('/account/all-reviews2')">
    <div class="icon-wrapper">
      <span class="icon">💬</span>
      <span class="badge" v-if="reviewCount > 0">{{ reviewCount }}</span>
    </div>
    <span>รีวิวลูกค้า</span>
  </div>

        <div class="header-actions">
          <div class="action-item account-btn" @click="goToAccount">
            <span class="icon">👤</span>
            <span>บัญชีช่าง</span>
          </div>


          <div class="action-item" @click="navigateTo('/technician')">
            <span class="icon">📋</span>
            <span>รับงาน</span>
          </div>
          
          <button class="btn-create-job" @click="navigateTo('/crud/create')">
            เพิ่มบริการใหม่
          </button>
          
        </div>
      </div>
    </header>

    <main class="container py-4">
      <section class="hp-hero">
        <div class="hero-main" @click="navigateTo('/flash-sale')">
          <div class="hero-content">
            <span class="badge">Special Offer</span>
            <h2>บริการด่วน ทันใจ</h2>
            <p>ช่างมืออาชีพ พร้อมดูแลคุณถึงบ้าน</p>
            <button class="btn-yellow-sm">จองตอนนี้</button>
          </div>
        </div>
        <div class="hero-side">
           <div class="side-item bg-blue-light">
             <h4>รับประกันงาน</h4>
             <p>มั่นใจด้วยมาตรฐาน Fix It</p>
           </div>
           <div class="side-item bg-blue-dark">
             <h4>ติดต่อเรา</h4>
             <p>Line: @fixit_local</p>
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
      </div>

      <div v-if="pending" class="hp-spinner-wrap">
        <div class="hp-spinner"></div>
      </div>
      
      <div v-else class="hp-grid">
        <div 
          v-for="product in products?.data" 
          :key="product.ProductID" 
          class="hp-service-card" 
          @click="goToCheckout(product)"
        >
          <div class="hp-card-actions">
            <button class="hp-btn-action edit" @click.stop="editProduct(product.ProductID)" title="แก้ไข">
              📝
            </button>
            <button class="hp-btn-action delete" @click.stop="deleteProduct(product.ProductID, product.ProductName)" title="ลบ">
              🗑️
            </button>
          </div>

          <div class="hp-img-wrap">
            <img :src="product.ImageURL || getPlaceHolder(product.ProductID)" alt="Service" loading="lazy" />
            <div class="hp-card-badge">ช่างแนะนำ</div>
          </div>

          <div class="hp-info">
            <h4 class="hp-p-name">{{ product.ProductName }}</h4>
            <div class="hp-p-price-row">
              <div class="price-label">เริ่มต้น</div>
              <div class="price-val">฿{{ Number(product.Price || 0).toLocaleString() }}</div>
            </div>
            <button class="btn-hp-action">ดูรายละเอียด</button>
          </div>
        </div>
      </div>
    </main>
  </div>
</template>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Kanit:wght@300;400;500;700;800&display=swap');

/* Layout & Core */
.hp-layout { background: #f9f9f9; min-height: 100vh; font-family: 'Kanit', sans-serif; }
.container { max-width: 1200px; margin: 0 auto; padding: 0 15px; }
.flex-between { display: flex; justify-content: space-between; align-items: center; }
.py-4 { padding-top: 2rem; padding-bottom: 2rem; }

/* Top Bar & Header */
.top-bar { background: #f0f0f0; padding: 8px 0; font-size: 13px; color: #666; border-bottom: 1px solid #ddd; }
.hotline-tag { background: #003087; color: white; padding: 2px 8px; border-radius: 4px; margin-right: 5px; font-weight: bold; }
.hp-header { background: #003087; color: white; padding: 15px 0; position: sticky; top: 0; z-index: 100; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
.header-flex { display: flex; align-items: center; gap: 30px; }
.hp-logo { font-size: 32px; font-weight: 800; margin: 0; cursor: pointer; line-height: 1; }
.hp-logo span { color: #ffc20e; }
.hp-search { flex: 1; display: flex; background: white; border-radius: 4px; overflow: hidden; padding: 2px; }
.hp-search input { flex: 1; border: none; padding: 10px 15px; outline: none; color: #333; }
.hp-search button { background: #ffc20e; border: none; padding: 0 20px; cursor: pointer; }

/* Header Actions & Account Button */
.header-actions { display: flex; align-items: center; gap: 15px; }
.action-item { text-align: center; cursor: pointer; font-size: 13px; color: white; transition: 0.3s; }
.action-item .icon { display: block; font-size: 20px; }

.account-btn {
  background: rgba(255, 255, 255, 0.1);
  padding: 8px 15px;
  border-radius: 8px;
  border: 1px solid rgba(255, 255, 255, 0.2);
}
.account-btn:hover {
  background: #ffc20e;
  color: #003087;
  border-color: #ffc20e;
}

.btn-create-job { background: #ffc20e; color: #003087; border: none; padding: 10px 20px; border-radius: 4px; font-weight: 700; cursor: pointer; }

/* Hero Section */
.hp-hero { display: grid; grid-template-columns: 2fr 1fr; gap: 15px; margin-bottom: 30px; height: 300px; }
.hero-main { background: linear-gradient(to right, rgba(0,48,135,0.8), transparent), url('https://images.unsplash.com/photo-1581092921461-eab62e92c839?auto=format&fit=crop&q=80&w=1000'); background-size: cover; border-radius: 12px; display: flex; align-items: center; padding: 40px; color: white; cursor: pointer; }
.hero-side { display: grid; grid-template-rows: 1fr 1fr; gap: 15px; }
.side-item { padding: 20px; border-radius: 12px; color: white; display: flex; flex-direction: column; justify-content: center; }
.bg-blue-light { background: #0056b3; }
.bg-blue-dark { background: #003087; border-left: 5px solid #ffc20e; }
.badge { background: #ffc20e; color: #003087; padding: 4px 10px; border-radius: 4px; font-weight: bold; font-size: 12px; }

/* Category Grid */
.cat-grid { display: grid; grid-template-columns: repeat(8, 1fr); gap: 12px; margin-bottom: 40px; }
.cat-card { background: white; padding: 15px 5px; border-radius: 10px; text-align: center; cursor: pointer; border: 1px solid #eee; transition: 0.3s; }
.cat-card:hover, .active-cat { border-color: #003087; transform: translateY(-5px); box-shadow: 0 5px 15px rgba(0,48,135,0.1); }
.active-cat { background: #e6f0ff !important; border-width: 2px; }
.cat-icon { font-size: 30px; margin-bottom: 5px; }
.cat-name { font-size: 12px; font-weight: 500; color: #333; }

/* Service Cards */
.section-header { margin-bottom: 20px; border-left: 5px solid #ffc20e; padding-left: 15px; }
.hp-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 20px; }
.hp-service-card { background: white; border-radius: 12px; overflow: hidden; border: 1px solid #eee; transition: 0.3s; cursor: pointer; position: relative; }
.hp-service-card:hover { transform: translateY(-8px); box-shadow: 0 10px 25px rgba(0,0,0,0.1); }

/* Card Actions */
.hp-card-actions { position: absolute; top: 10px; right: 10px; z-index: 20; display: flex; gap: 8px; opacity: 0; transition: 0.2s; }
.hp-service-card:hover .hp-card-actions { opacity: 1; }
.hp-btn-action { width: 32px; height: 32px; border-radius: 50%; border: 1px solid #ddd; background: white; display: flex; align-items: center; justify-content: center; cursor: pointer; font-size: 14px; }

.hp-img-wrap { position: relative; aspect-ratio: 4/3; }
.hp-img-wrap img { width: 100%; height: 100%; object-fit: cover; }
.hp-card-badge { position: absolute; top: 10px; left: 10px; background: #ed1c24; color: white; font-size: 10px; padding: 3px 8px; border-radius: 3px; font-weight: bold; }
.hp-info { padding: 15px; }
.hp-p-name { font-size: 15px; font-weight: 600; height: 45px; overflow: hidden; margin-bottom: 10px; color: #333; }
.price-val { font-size: 22px; color: #003087; font-weight: 800; }
.btn-hp-action { width: 100%; background: #003087; color: white; border: none; padding: 10px; border-radius: 6px; font-weight: 700; cursor: pointer; }

/* Loading Spinner */
.hp-spinner-wrap { display: flex; justify-content: center; padding: 50px; }
.hp-spinner { width: 40px; height: 40px; border: 4px solid #f3f3f3; border-top: 4px solid #003087; border-radius: 50%; animation: spin 1s linear infinite; }
@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }

/* Responsive */
@media (max-width: 1024px) { .hp-grid { grid-template-columns: repeat(3, 1fr); } .cat-grid { grid-template-columns: repeat(4, 1fr); } }
@media (max-width: 768px) { .hp-grid { grid-template-columns: repeat(2, 1fr); } .hp-hero { grid-template-columns: 1fr; height: auto; } }
</style>