<script setup>
import { ref, onMounted } from 'vue';

// ข้อมูลจำลอง (Mock Data) สำหรับทดสอบ UI 
// ในของจริงให้เปลี่ยนเป็นการดึงจาก API (เช่น const { data: orders } = await useFetch('/api/orders'))
const orders = ref([
  {
    OrderID: 'JOB-1001',
    CustomerName: 'สมชาย ใจดี',
    Phone: '081-234-5678',
    Address: '123/45 ซอยสุขุมวิท 50 อ.พระโขนง กทม.',
    CategoryName: 'ซ่อมแอร์',
    ServiceDate: '2026-03-05',
    ProblemDescription: 'แอร์มีแต่ลมร้อน น้ำหยดตลอดเวลา',
    ImageURL: 'https://via.placeholder.com/300?text=รูปแอร์น้ำหยด',
    Status: 'Pending' // Pending, InProgress, Completed
  },
  {
    OrderID: 'JOB-1002',
    CustomerName: 'มาลี สวยงาม',
    Phone: '089-876-5432',
    Address: 'หมู่บ้านสิริ 88/9 ต.บางแก้ว อ.บางพลี สมุทรปราการ',
    CategoryName: 'ช่างประปา',
    ServiceDate: '2026-03-04',
    ProblemDescription: 'ท่อน้ำใต้อ่างล้างจานแตก น้ำรั่วเจิ่งนอง',
    ImageURL: '', // กรณีลูกค้าไม่ได้อัปโหลดรูป
    Status: 'InProgress'
  }
]);

// ฟังก์ชันอัปเดตสถานะงาน (เรียก API ไปที่ Backend)
const updateStatus = async (orderId, newStatus) => {
  if (!confirm(`ยืนยันการเปลี่ยนสถานะเป็น "${newStatus === 'InProgress' ? 'รับงาน' : 'เสร็จสิ้น'}" หรือไม่?`)) return;

  try {
    // โค้ดสำหรับของจริง:
    // await $fetch(`/api/orders/${orderId}/status`, {
    //   method: 'PUT',
    //   body: { status: newStatus }
    // });

    // อัปเดต UI ทันที (จำลอง)
    const targetOrder = orders.value.find(o => o.OrderID === orderId);
    if (targetOrder) {
      targetOrder.Status = newStatus;
    }
    alert('✅ อัปเดตสถานะสำเร็จ!');
  } catch (error) {
    alert('❌ เกิดข้อผิดพลาดในการอัปเดต');
  }
};

// แปลงรูปแบบวันที่ให้อ่านง่าย
const formatDate = (dateString) => {
  const options = { year: 'numeric', month: 'long', day: 'numeric' };
  return new Date(dateString).toLocaleDateString('th-TH', options);
};
</script>

<template>
  <div class="hp-tech-container">
    <div class="header-section container">
      <div class="header-titles">
        <h1 class="hp-blue-text">HOME<span>SERVICE</span></h1>
        <p class="sub-title">ระบบจัดการคิวงานสำหรับช่าง (Technician Dashboard)</p>
      </div>
      <div class="header-actions">
        <button class="btn-refresh" @click="() => location.reload()">🔄 รีเฟรชข้อมูล</button>
      </div>
    </div>

    <main class="container">
      <div class="job-grid">
        <div v-for="order in orders" :key="order.OrderID" class="job-card" :class="'status-' + order.Status.toLowerCase()">
          
          <div class="job-header">
            <div class="job-id">{{ order.OrderID }}</div>
            <div class="status-badge" v-if="order.Status === 'Pending'">🟠 รอดำเนินการ</div>
            <div class="status-badge progress" v-else-if="order.Status === 'InProgress'">🔵 กำลังดำเนินการ (รับงานแล้ว)</div>
            <div class="status-badge success" v-else-if="order.Status === 'Completed'">✅ เสร็จสิ้น</div>
          </div>

          <div class="job-body">
            <div class="job-image-container">
              <img v-if="order.ImageURL" :src="order.ImageURL" alt="Problem Image" class="job-image" />
              <div v-else class="no-image">ไม่มีรูปภาพประกอบ</div>
            </div>
            
            <div class="job-details">
              <h3 class="category-title">{{ order.CategoryName }}</h3>
              <p class="problem-text"><strong>ปัญหา:</strong> {{ order.ProblemDescription }}</p>
              
              <div class="info-list">
                <div class="info-item">
                  <span class="icon">📅</span>
                  <span><strong>วันที่นัดหมาย:</strong> {{ formatDate(order.ServiceDate) }}</span>
                </div>
                <div class="info-item">
                  <span class="icon">👤</span>
                  <span><strong>ลูกค้า:</strong> {{ order.CustomerName }} (โทร: <a :href="'tel:' + order.Phone">{{ order.Phone }}</a>)</span>
                </div>
                <div class="info-item">
                  <span class="icon">📍</span>
                  <span><strong>สถานที่:</strong> {{ order.Address }}</span>
                </div>
              </div>
            </div>
          </div>

          <div class="job-actions" v-if="order.Status !== 'Completed'">
            <button 
              v-if="order.Status === 'Pending'" 
              @click="updateStatus(order.OrderID, 'InProgress')" 
              class="btn-action btn-accept">
              🛠️ กดรับงานนี้
            </button>
            
            <button 
              v-if="order.Status === 'InProgress'" 
              @click="updateStatus(order.OrderID, 'Completed')" 
              class="btn-action btn-complete">
              ✅ ปิดงาน (เสร็จสิ้น)
            </button>
          </div>

        </div>
        
        <div v-if="orders.length === 0" class="empty-state">
          <p>📭 ยังไม่มีออเดอร์แจ้งซ่อมเข้ามาในขณะนี้</p>
        </div>
      </div>
    </main>
  </div>
</template>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Kanit:wght@300;400;500;600&display=swap');

.hp-tech-container { 
  background: #f4f7f9; 
  min-height: 100vh; 
  font-family: 'Kanit', sans-serif;
  padding-bottom: 50px;
}

.container { max-width: 1200px; margin: 0 auto; padding: 0 20px; }

/* Header Section */
.header-section { display: flex; justify-content: space-between; align-items: flex-end; padding: 40px 0 25px; flex-wrap: wrap; gap: 15px;}
.hp-blue-text { color: #003087; font-size: 28px; font-weight: 800; margin: 0; }
.hp-blue-text span { color: #ffc20e; }
.sub-title { color: #666; margin: 5px 0 0 0; font-size: 15px; }

.btn-refresh {
  background: white; border: 1px solid #003087; color: #003087;
  padding: 8px 16px; border-radius: 6px; cursor: pointer; font-weight: 500;
  transition: 0.2s;
}
.btn-refresh:hover { background: #eef2f8; }

/* Grid Layout for Cards */
.job-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(450px, 1fr));
  gap: 25px;
}

/* Job Card */
.job-card {
  background: white;
  border-radius: 12px;
  box-shadow: 0 4px 15px rgba(0,0,0,0.05);
  overflow: hidden;
  border-top: 5px solid #ccc; /* Default color */
  display: flex;
  flex-direction: column;
}

.job-card.status-pending { border-top-color: #ff9800; }
.job-card.status-inprogress { border-top-color: #2196f3; }
.job-card.status-completed { border-top-color: #4caf50; opacity: 0.8; }

.job-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15px 20px;
  background: #fafafa;
  border-bottom: 1px solid #eee;
}
.job-id { font-weight: 700; color: #555; font-size: 14px; }

.status-badge { background: #fff3e0; color: #e65100; padding: 4px 10px; border-radius: 20px; font-size: 12px; font-weight: 600; }
.status-badge.progress { background: #e3f2fd; color: #1565c0; }
.status-badge.success { background: #e8f5e9; color: #2e7d32; }

.job-body {
  padding: 20px;
  display: flex;
  gap: 20px;
  flex: 1;
}

.job-image-container {
  width: 120px;
  flex-shrink: 0;
}
.job-image {
  width: 100%;
  height: 120px;
  object-fit: cover;
  border-radius: 8px;
  border: 1px solid #eee;
}
.no-image {
  width: 100%;
  height: 120px;
  background: #f0f0f0;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  color: #999;
  text-align: center;
  padding: 10px;
  box-sizing: border-box;
}

.job-details { flex: 1; }
.category-title { margin: 0 0 10px 0; color: #003087; font-size: 18px; }
.problem-text { font-size: 14px; color: #d32f2f; margin: 0 0 15px 0; line-height: 1.4; }

.info-list { display: flex; flex-direction: column; gap: 8px; }
.info-item { display: flex; align-items: flex-start; gap: 8px; font-size: 13px; color: #444; line-height: 1.4; }
.info-item .icon { font-size: 16px; }
.info-item a { color: #003087; text-decoration: none; font-weight: 500; }

.job-actions {
  padding: 15px 20px;
  background: #fff;
  border-top: 1px solid #eee;
}
.btn-action {
  width: 100%;
  padding: 12px;
  border: none;
  border-radius: 6px;
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
  transition: 0.2s;
  color: white;
}
.btn-accept { background: #003087; }
.btn-accept:hover { background: #002266; }
.btn-complete { background: #4caf50; }
.btn-complete:hover { background: #388e3c; }

.empty-state { grid-column: 1 / -1; text-align: center; padding: 50px; color: #888; background: white; border-radius: 12px; }

@media (max-width: 600px) {
  .job-grid { grid-template-columns: 1fr; }
  .job-body { flex-direction: column; }
  .job-image-container, .job-image, .no-image { width: 100%; height: 200px; }
}
</style>