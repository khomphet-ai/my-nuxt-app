<script setup>
import { ref, onMounted } from 'vue';

const route = useRoute();
const orderIdFromQuery = route.query.orderId;

const selectedOrder = ref(null);
const completedOrders = ref([]);
const pending = ref(true);

const rating = ref(0);
const comment = ref('');
const isSubmitting = ref(false);

const fetchCompletedJobs = async () => {
  pending.value = true;
  try {
    const data = await $fetch('/api/orders');
    completedOrders.value = data.filter(o => o.Status === 'Completed') || [];
    
    if (orderIdFromQuery) {
      selectedOrder.value = completedOrders.value.find(o => o.OrderID == orderIdFromQuery) || null;
    }
  } catch (error) {
    console.error('Fetch error:', error);
  } finally {
    pending.value = false;
  }
};

onMounted(fetchCompletedJobs);

const setRating = (val) => {
  rating.value = val;
};

const submitReview = async () => {
  const targetId = selectedOrder.value?.OrderID || orderIdFromQuery;
  if (!targetId) return alert('กรุณาเลือกงานที่ต้องการรีวิว');
  if (rating.value === 0) return alert('กรุณาให้คะแนนดาวด้วยครับ');

  isSubmitting.value = true;
  try {
    await $fetch(`/api/orders/${targetId}/review`, {
      method: 'POST',
      body: { 
        rating: rating.value, 
        comment: comment.value,
        createdAt: new Date().toISOString()
      }
    });
    alert('✅ ขอบคุณสำหรับรีวิวครับ!');
    navigateTo('/crud'); 
  } catch (error) {
    alert('❌ บันทึกไม่สำเร็จ: ' + error.message);
  } finally {
    isSubmitting.value = false;
  }
};

const formatDate = (dateString) => {
  if (!dateString) return 'ไม่ระบุ';
  return new Date(dateString).toLocaleDateString('th-TH', { year: 'numeric', month: 'long', day: 'numeric' });
};
</script>

<template>
  <div class="review-wrapper">
    <div class="header-banner">
      <div class="container">
        <div class="header-content">
          <h1>Experience Feedback</h1>
          <p>เสียงของคุณคือหัวใจสำคัญในการพัฒนาบริการของเรา</p>
        </div>
      </div>
    </div>

    <main class="container main-content">
      <div v-if="pending" class="loading-box">
        <div class="spinner"></div>
        <p>กำลังเตรียมข้อมูลออเดอร์...</p>
      </div>

      <div v-else-if="completedOrders.length === 0" class="empty-card">
        <div class="empty-icon">📂</div>
        <h3>ไม่พบรายการงานที่เสร็จสิ้น</h3>
        <p>ดูเหมือนว่าคุณยังไม่มีรายการงานที่รอการรีวิวในขณะนี้</p>
        <button @click="navigateTo('/')" class="btn-outline">กลับสู่หน้าหลัก</button>
      </div>

      <template v-else>
        <div v-if="!orderIdFromQuery" class="glass-card selection-area">
          <label><i class="fas fa-tasks"></i> เลือกงานที่คุณต้องการให้คะแนน</label>
          <div class="custom-select">
            <select v-model="selectedOrder">
              <option :value="null">เลือกรายการงานของคุณที่นี่...</option>
              <option v-for="order in completedOrders" :key="order.OrderID" :value="order">
                Order #{{ order.OrderID }} — {{ order.ProblemDescription }}
              </option>
            </select>
          </div>
        </div>

        <div v-if="selectedOrder || orderIdFromQuery" class="main-review-card">
          <div class="row">
            <div class="col-info">
              <div class="status-badge">Completed</div>
              <h2 class="order-title">Order #{{ selectedOrder?.OrderID || orderIdFromQuery }}</h2>
              
              <div class="image-preview-container">
                <img v-if="selectedOrder?.ImageURL" :src="selectedOrder.ImageURL" class="order-img" />
                <div v-else class="img-placeholder">
                  <span>No Image Provided</span>
                </div>
              </div>

              <div class="info-details">
                <div class="info-item">
                  <span class="label">ประเภท:</span>
                  <span class="value">{{ selectedOrder?.CategoryID || 'ซ่อมทั่วไป' }}</span>
                </div>
                <div class="info-item">
                  <span class="label">ปัญหา:</span>
                  <span class="value highlight">{{ selectedOrder?.ProblemDescription || '-' }}</span>
                </div>
                <div class="info-item">
                  <span class="label">วันที่บริการ:</span>
                  <span class="value">{{ formatDate(selectedOrder?.ServiceDate) }}</span>
                </div>
              </div>
            </div>

            <div class="col-action">
              <div class="rating-section">
                <h3>คุณพอใจกับบริการแค่ไหน?</h3>
                <div class="stars-group">
                  <span 
                    v-for="star in 5" 
                    :key="star" 
                    @click="setRating(star)"
                    class="star-node"
                    :class="{ 'filled': rating >= star }"
                  >★</span>
                </div>
                <div class="rating-label" v-if="rating > 0">
                  <span class="score-badge">{{ rating }} / 5</span>
                  <p class="score-text">{{ rating === 5 ? 'ยอดเยี่ยมที่สุด!' : rating >= 3 ? 'ดีมาก' : 'ควรปรับปรุง' }}</p>
                </div>
              </div>

              <div class="comment-section">
                <label>บอกความรู้สึกของคุณให้เรารู้</label>
                <textarea 
                  v-model="comment" 
                  placeholder="เขียนความประทับใจ หรือสิ่งที่อยากให้เราปรับปรุง..."
                  rows="5"
                ></textarea>
              </div>

              <button 
                @click="submitReview" 
                class="btn-submit" 
                :disabled="isSubmitting || rating === 0"
              >
                <span v-if="!isSubmitting">ส่งรีวิวความพึงพอใจ</span>
                <span v-else class="loader-text">กำลังบันทึกข้อมูล...</span>
              </button>
            </div>
          </div>
        </div>
      </template>
    </main>
  </div>
</template>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Kanit:wght@200;300;400;500;600&display=swap');

/* Base Styles */
.review-wrapper {
  background: #f8fafc;
  min-height: 100vh;
  font-family: 'Kanit', sans-serif;
  color: #1e293b;
  padding-bottom: 50px;
}
.container {
  max-width: 1100px;
  margin: 0 auto;
  padding: 0 20px;
}

/* Header Banner */
.header-banner {
  background: linear-gradient(135deg, #003087 0%, #0056b3 100%);
  color: white;
  padding: 60px 0 100px;
  text-align: center;
  clip-path: ellipse(150% 100% at 50% 0%);
}
.header-content h1 {
  font-size: 2.5rem;
  font-weight: 600;
  margin-bottom: 10px;
  letter-spacing: -1px;
}
.header-content p {
  font-weight: 300;
  opacity: 0.9;
  font-size: 1.1rem;
}

/* Cards & Layout */
.main-content {
  margin-top: -60px;
}
.glass-card {
  background: rgba(255, 255, 255, 0.9);
  backdrop-filter: blur(10px);
  border-radius: 20px;
  padding: 25px;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.05);
  margin-bottom: 25px;
  border: 1px solid white;
}
.main-review-card {
  background: white;
  border-radius: 24px;
  overflow: hidden;
  box-shadow: 0 20px 50px rgba(0, 0, 0, 0.1);
  border: none;
}
.row {
  display: flex;
  flex-wrap: wrap;
}

/* Left Column */
.col-info {
  flex: 1.2;
  padding: 40px;
  background: #fafafa;
  border-right: 1px solid #f1f5f9;
}
.status-badge {
  background: #dcfce7;
  color: #166534;
  display: inline-block;
  padding: 4px 12px;
  border-radius: 99px;
  font-size: 0.75rem;
  font-weight: 600;
  margin-bottom: 15px;
  text-transform: uppercase;
}
.order-title {
  font-size: 1.8rem;
  color: #003087;
  margin-bottom: 25px;
}

/* Image Preview */
.image-preview-container {
  width: 100%;
  height: 250px;
  border-radius: 16px;
  overflow: hidden;
  margin-bottom: 25px;
  box-shadow: 0 8px 16px rgba(0,0,0,0.08);
}
.order-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.img-placeholder {
  width: 100%;
  height: 100%;
  background: #f1f5f9;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #94a3b8;
  font-weight: 300;
}

/* Info List */
.info-details {
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.info-item {
  display: flex;
  justify-content: space-between;
  font-size: 0.95rem;
}
.info-item .label { color: #64748b; }
.info-item .value { font-weight: 500; color: #334155; }
.info-item .value.highlight { color: #e11d48; }

/* Right Column */
.col-action {
  flex: 1;
  padding: 40px;
  display: flex;
  flex-direction: column;
  justify-content: center;
}

/* Stars Interaction */
.rating-section {
  text-align: center;
  margin-bottom: 30px;
}
.stars-group {
  display: flex;
  justify-content: center;
  gap: 8px;
  margin: 15px 0;
}
.star-node {
  font-size: 45px;
  cursor: pointer;
  color: #e2e8f0;
  transition: all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275);
}
.star-node:hover {
  transform: scale(1.2);
  color: #fbbf24;
}
.star-node.filled {
  color: #f59e0b;
  text-shadow: 0 0 15px rgba(245, 158, 11, 0.3);
}

.score-badge {
  background: #fffbeb;
  color: #b45309;
  padding: 2px 10px;
  border-radius: 8px;
  font-weight: 700;
  font-size: 1.1rem;
}
.score-text {
  margin-top: 5px;
  color: #f59e0b;
  font-weight: 500;
}

/* Input Fields */
.comment-section label {
  display: block;
  margin-bottom: 10px;
  font-weight: 500;
  color: #475569;
}
textarea {
  width: 100%;
  border: 2px solid #f1f5f9;
  border-radius: 16px;
  padding: 15px;
  font-family: inherit;
  transition: all 0.3s;
  resize: none;
  background: #f8fafc;
}
textarea:focus {
  outline: none;
  border-color: #003087;
  background: white;
  box-shadow: 0 0 0 4px rgba(0, 48, 135, 0.1);
}

/* Button */
.btn-submit {
  margin-top: 30px;
  background: #003087;
  color: white;
  border: none;
  padding: 18px;
  border-radius: 16px;
  font-weight: 600;
  font-size: 1.05rem;
  cursor: pointer;
  transition: all 0.3s;
  box-shadow: 0 10px 20px rgba(0, 48, 135, 0.2);
}
.btn-submit:hover:not(:disabled) {
  background: #002266;
  transform: translateY(-2px);
  box-shadow: 0 15px 30px rgba(0, 48, 135, 0.3);
}
.btn-submit:disabled {
  background: #cbd5e1;
  cursor: not-allowed;
  box-shadow: none;
}

/* Spinner */
.spinner {
  width: 40px;
  height: 40px;
  border: 4px solid #f3f3f3;
  border-top: 4px solid #003087;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin: 0 auto 15px;
}
@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }

/* Custom Select */
.custom-select {
  position: relative;
  width: 100%;
}
.custom-select select {
  width: 100%;
  padding: 14px;
  border-radius: 12px;
  border: 2px solid #e2e8f0;
  appearance: none;
  background: white;
  cursor: pointer;
  font-family: 'Kanit';
}

@media (max-width: 850px) {
  .row { flex-direction: column; }
  .col-info { border-right: none; border-bottom: 1px solid #f1f5f9; }
  .header-content h1 { font-size: 2rem; }
}
</style>