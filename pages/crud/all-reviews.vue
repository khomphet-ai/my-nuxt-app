<script setup>
import { ref, onMounted } from 'vue';

const reviews = ref([]);
const pending = ref(true);

const fetchReviews = async () => {
  pending.value = true;
  try {
    // 1. เรียกข้อมูลจาก API
    const data = await $fetch('/api/reviews'); 
    
    // 2. ปรับโครงสร้างข้อมูล (Normalization) 
    // เพื่อป้องกันปัญหาชื่อตัวแปรใน Database เป็นตัวเล็กบ้าง ใหญ่บ้าง
    if (data && Array.isArray(data)) {
      reviews.value = data.map(item => ({
        OrderID: item.OrderID || item.orderid || item.id,
        Rating: item.Rating || item.rating || 0,
        Comment: item.Comment || item.comment || '',
        CreatedAt: item.CreatedAt || item.createdat || item.ReviewDate || item.reviewdate,
        CategoryName: item.CategoryName || item.categoryname || 'งานบริการทั่วไป'
      }));
    } else {
      reviews.value = [];
    }
  } catch (error) {
    console.error('Error fetching reviews:', error);
  } finally {
    pending.value = false;
  }
};

onMounted(fetchReviews);

const formatDate = (dateString) => {
  if (!dateString) return 'ไม่ระบุวันที่';
  try {
    return new Date(dateString).toLocaleDateString('th-TH', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  } catch (e) {
    return dateString;
  }
};
</script>

<template>
  <div class="reviews-page">
    <header class="page-header">
      <div class="container header-flex">
        <div>
          <h1>💬 รีวิวจากลูกค้าทั้งหมด</h1>
          <p>รวมทุกความประทับใจและการบริการของเรา</p>
        </div>
        <NuxtLink to="/crud" class="btn-back-link">← กลับหน้าจัดการ</NuxtLink>
      </div>
    </header>

    <main class="container py-4">
      <div v-if="pending" class="loading-state">
        <div class="spinner"></div>
        <p>กำลังดึงข้อมูลรีวิวล่าสุด...</p>
      </div>

      <div v-else-if="reviews.length === 0" class="empty-state-card">
        <span class="empty-icon">📭</span>
        <p>ยังไม่มีข้อมูลรีวิวในขณะนี้</p>
        <NuxtLink to="/review" class="btn-go-review">ไปหน้าเขียนรีวิว</NuxtLink>
      </div>

      <div v-else class="reviews-grid">
        <div v-for="review in reviews" :key="review.OrderID" class="review-card">
          <div class="card-header">
            <div class="order-info">
              <span class="order-tag">ออเดอร์ #{{ review.OrderID }}</span>
              <span class="cat-tag">{{ review.CategoryName }}</span>
            </div>
            <span class="review-date">{{ formatDate(review.CreatedAt) }}</span>
          </div>
          
          <div class="star-rating">
            <span 
              v-for="n in 5" 
              :key="n" 
              class="star" 
              :class="{ active: n <= review.Rating }"
            >★</span>
            <span class="rating-num">{{ review.Rating }}.0</span>
          </div>

          <div class="review-body">
            <p class="comment">" {{ review.Comment || 'ไม่มีข้อความเพิ่มเติม' }} "</p>
          </div>
          
          <div class="card-footer">
            <span class="customer-name">โดย: ลูกค้า Fix It Local</span>
          </div>
        </div>
      </div>
    </main>
  </div>
</template>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Kanit:wght@300;400;500;600&display=swap');

.reviews-page { background: #f4f7f9; min-height: 100vh; font-family: 'Kanit', sans-serif; }
.container { max-width: 1200px; margin: 0 auto; padding: 0 20px; }
.header-flex { display: flex; justify-content: space-between; align-items: center; }

.page-header { background: #003087; color: white; padding: 35px 0; border-bottom: 4px solid #ffc20e; }
.page-header h1 { margin: 0; font-size: 26px; font-weight: 600; }
.page-header p { margin: 5px 0 0; opacity: 0.7; font-weight: 300; }

.btn-back-link { 
  background: rgba(255,255,255,0.1); 
  color: white; 
  padding: 8px 16px; 
  border-radius: 8px; 
  text-decoration: none; 
  font-size: 14px; 
  transition: 0.3s;
}
.btn-back-link:hover { background: rgba(255,255,255,0.2); }

.reviews-grid { 
  display: grid; 
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr)); 
  gap: 25px; 
  margin-top: 20px;
}

.review-card { 
  background: white; 
  border-radius: 16px; 
  padding: 24px; 
  box-shadow: 0 10px 15px -3px rgba(0,0,0,0.05);
  transition: transform 0.3s ease;
  display: flex;
  flex-direction: column;
}
.review-card:hover { transform: translateY(-5px); }

.card-header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 15px; }
.order-tag { display: block; font-weight: 700; color: #003087; font-size: 15px; }
.cat-tag { font-size: 12px; background: #f0f4f8; padding: 2px 8px; border-radius: 4px; color: #555; }
.review-date { font-size: 12px; color: #999; }

.star-rating { margin-bottom: 15px; display: flex; align-items: center; }
.star { color: #e0e0e0; font-size: 22px; }
.star.active { color: #ffc20e; }
.rating-num { margin-left: 10px; font-weight: 700; color: #333; }

.review-body { flex-grow: 1; }
.comment { font-style: italic; color: #4a5568; line-height: 1.6; font-size: 15px; }

.card-footer { margin-top: 20px; padding-top: 15px; border-top: 1px solid #edf2f7; }
.customer-name { font-size: 13px; color: #718096; font-weight: 500; }

.loading-state, .empty-state-card { 
  text-align: center; 
  padding: 80px 0; 
  background: white; 
  border-radius: 20px; 
  margin-top: 20px;
}
.spinner {
  border: 4px solid #f3f3f3;
  border-top: 4px solid #003087;
  border-radius: 50%;
  width: 40px;
  height: 40px;
  animation: spin 1s linear infinite;
  margin: 0 auto 15px;
}
@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }

.empty-icon { font-size: 50px; display: block; margin-bottom: 15px; }
.btn-go-review { 
  display: inline-block; 
  margin-top: 20px; 
  background: #003087; 
  color: white; 
  padding: 10px 20px; 
  border-radius: 8px; 
  text-decoration: none; 
}

@media (max-width: 640px) {
  .header-flex { flex-direction: column; align-items: flex-start; gap: 20px; }
}
</style>