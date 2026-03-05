<script setup>
const route = useRoute();
const router = useRouter();

// 1. รับค่า ID จาก URL (/category/1 -> id = 1)
// ใช้ computed เพื่อให้ค่า categoryId เปลี่ยนตาม URL เสมอ
const categoryId = computed(() => route.params.id || '1');

// รายชื่อหมวดหมู่บริการ
const allCategories = [
  { id: '1', name: 'แอร์และเครื่องฟอกอากาศ', icon: '🌬️' },
  { id: '2', name: 'เครื่องซักผ้าและเครื่องอบผ้า', icon: '🧺' },
  { id: '3', name: 'ตู้เย็นและตู้แช่', icon: '🧊' },
  { id: '4', name: 'ทีวีและเครื่องเสียง', icon: '📺' },
  { id: '5', name: 'เครื่องครัวไฟฟ้า', icon: '🍳' },
  { id: '6', name: 'เครื่องทำน้ำอุ่นและปั๊มน้ำ', icon: '🚿' },
  { id: '7', name: 'อุปกรณ์ไฟฟ้าและแสงสว่าง', icon: '💡' },
];

// 2. ดึงข้อมูลสินค้าจาก API (ส่ง categoryId ไป Filter ที่ Backend)
const { data: products, pending } = await useFetch('/api/products', {
  key: `products-cat-${categoryId.value}`,
  query: { 
    category: categoryId, 
    limit: 12 
  },
  watch: [categoryId] // สำคัญ: เมื่อ categoryId เปลี่ยน ให้ยิง API ใหม่
});

// ฟังก์ชันสลับหมวดหมู่ (เปลี่ยน URL)
const switchCategory = (id) => {
  router.push(`/category/${id}`);
};

// จัดการรูปภาพสำรอง (สุ่มตามหมวดหมู่)
const getPlaceHolder = (prodId) => {
  const keywords = ['aircon', 'washing', 'fridge', 'tv', 'kitchen', 'shower', 'light'];
  const index = (parseInt(categoryId.value) - 1);
  const word = keywords[index] || 'appliance';
  return `https://loremflickr.com/400/400/${word}?lock=${prodId}`;
};

const goHome = () => navigateTo('/');
</script>

<template>
  <div class="homepro-layout">
    <nav class="hp-nav">
      <div class="container nav-content">
        <div class="logo-area" @click="goHome">
          <h1 class="hp-logo">HOME<span>SERVICE</span></h1>
        </div>
        <div class="search-bar">
          <input type="text" placeholder="ค้นหาบริการซ่อม หรือติดตั้ง..." />
          <button class="btn-search">🔍</button>
        </div>
        <div class="nav-actions">
          <button class="btn-nav-home" @click="goHome">🏠 หน้าแรก</button>
          <div class="divider"></div>
          <div class="hotline-box">
             <small>ศูนย์บริการ</small>
             <strong>1284</strong>
          </div>
        </div>
      </div>
    </nav>

    <div class="container main-grid">
      <aside class="hp-sidebar">
        <div class="sidebar-header">
           <h3 class="sidebar-title">เลือกตามกลุ่มสินค้า</h3>
        </div>
        <ul class="hp-cat-list">
          <li 
            v-for="cat in allCategories" 
            :key="cat.id"
            :class="['hp-cat-item', { active: categoryId === cat.id }]"
            @click="switchCategory(cat.id)"
          >
            <span class="hp-icon">{{ cat.icon }}</span>
            <span class="hp-name">{{ cat.name }}</span>
            <span class="hp-arrow">❯</span>
          </li>
        </ul>
      </aside>

      <section class="hp-content">
        <div class="hp-hero-banner">
          <div class="banner-text">
            <h2>Service โดย กันตวุฒิ</h2>
            <p>มั่นใจในคุณภาพงานซ่อม ด้วยทีมช่างมืออาชีพ</p>
          </div>
          <div class="banner-badge">รับประกันงาน 90 วัน</div>
        </div>

        <div class="content-header">
          <div class="hp-breadcrumb">
             <span @click="goHome" class="link">หน้าแรก</span> / 
             <span>บริการ</span> / 
             <span class="current">{{ allCategories.find(c => c.id === categoryId.value)?.name }}</span>
          </div>
          <h2 class="category-title">
            {{ allCategories.find(c => c.id === categoryId.value)?.name }}
          </h2>
        </div>

        <div v-if="pending" class="loading-state">
          <div class="spinner"></div>
          <p>กำลังค้นหาบริการ...</p>
        </div>

        <div v-else class="hp-products-grid">
          <div v-for="product in products?.data" :key="product.ProductID" class="hp-card">
            <div class="hp-img-box">
              <img :src="product.ImageURL || getPlaceHolder(product.ProductID)" />
              <div class="hp-card-badge">ช่างแนะนำ</div>
            </div>
            <div class="hp-details">
              <h4 class="hp-p-name">{{ product.ProductName }}</h4>
              <div class="hp-rating">⭐⭐⭐⭐⭐ <span>(4.9)</span></div>
              <div class="hp-price-row">
                <span class="label">ราคาเริ่มต้น</span>
                <span class="hp-price">฿{{ Number(product.Price).toLocaleString() }}</span>
              </div>
              <button class="btn-hp-book">จองบริการเลย</button>
            </div>
          </div>

          <div v-if="!products?.data?.length" class="hp-empty">
             <div class="empty-icon">📭</div>
             <p>ขออภัย ยังไม่มีรายการในหมวดหมู่นี้</p>
          </div>
        </div>
      </section>
    </div>
  </div>
</template>

<style scoped>
/* ใส่ CSS ของคุณที่นี่ (เหมือนกับที่ให้มาในตอนแรก) */
@import url('https://fonts.googleapis.com/css2?family=Kanit:wght@300;400;600;800&display=swap');
.homepro-layout { background: #f4f4f4; min-height: 100vh; font-family: 'Kanit', sans-serif; }
.container { max-width: 1240px; margin: 0 auto; padding: 0 15px; }
.hp-nav { background: #003087; color: white; padding: 12px 0; position: sticky; top: 0; z-index: 100; }
.nav-content { display: flex; align-items: center; justify-content: space-between; gap: 30px; }
.hp-logo { font-size: 26px; font-weight: 800; cursor: pointer; }
.hp-logo span { color: #ffc20e; }
.search-bar { flex: 1; display: flex; max-width: 550px; }
.search-bar input { flex: 1; padding: 10px; border-radius: 4px 0 0 4px; border:none; }
.btn-search { background: #ffc20e; border:none; padding: 0 15px; border-radius: 0 4px 4px 0; }
.main-grid { display: grid; grid-template-columns: 280px 1fr; gap: 30px; margin-top: 30px; }
.hp-sidebar { background: white; border-radius: 12px; border: 1px solid #ddd; height: fit-content; }
.hp-cat-item { padding: 15px; cursor: pointer; border-bottom: 1px solid #f8f8f8; display: flex; align-items: center; }
.hp-cat-item.active { background: #e6f0ff; color: #003087; border-left: 5px solid #003087; font-weight: bold; }
.hp-hero-banner { background: linear-gradient(135deg, #003087, #0056b3); color: white; padding: 30px; border-radius: 12px; display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; }
.hp-products-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(250px, 1fr)); gap: 20px; }
.hp-card { background: white; border-radius: 12px; border: 1px solid #eee; overflow: hidden; transition: 0.3s; }
.hp-card:hover { transform: translateY(-5px); box-shadow: 0 10px 20px rgba(0,0,0,0.1); }
.hp-img-box { height: 180px; position: relative; }
.hp-img-box img { width: 100%; height: 100%; object-fit: cover; }
.hp-details { padding: 15px; }
.hp-p-name { font-size: 16px; margin: 0 0 10px; color: #003087; height: 40px; overflow: hidden; }
.hp-price { font-size: 22px; font-weight: 800; color: #003087; }
.btn-hp-book { width: 100%; background: #ffc20e; border: none; padding: 10px; border-radius: 6px; font-weight: bold; cursor: pointer; margin-top: 10px; }
.loading-state { text-align: center; padding: 50px; }
.spinner { border: 4px solid #f3f3f3; border-top: 4px solid #003087; border-radius: 50%; width: 40px; height: 40px; animation: spin 1s linear infinite; margin: 0 auto 10px; }
@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
</style>