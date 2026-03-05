<script setup>
import { ref } from 'vue';

const goHome = () => {
  navigateTo('/'); 
};

// 1. ดึงข้อมูลออเดอร์
const { data: orders, pending, refresh } = await useFetch('/api/orders');

// 2. ฟังก์ชันรับงาน
const acceptJob = async (orderId) => {
  if (!confirm('ยืนยันการรับงานนี้ใช่หรือไม่?')) return;
  try {
    await $fetch(`/api/orders/${orderId}/status`, {
      method: 'PUT',
      body: { status: 'InProgress' }
    });
    alert('✅ รับงานสำเร็จ! เริ่มดำเนินการได้เลย');
    refresh();
  } catch (error) {
    alert('❌ ไม่สามารถรับงานได้: ' + error.message);
  }
};

// 3. ฟังก์ชันปิดงาน (แก้ไขให้ Redirect ไปหน้ารีวิว)
const completeJob = async (orderId) => {
  if (!confirm('ยืนยันว่าทำงานนี้เสร็จสิ้นแล้วใช่หรือไม่?')) return;

  try {
    await $fetch(`/api/orders/${orderId}/status`, {
      method: 'PUT',
      body: { status: 'Completed' }
    });

    alert('✅ ปิดงานสำเร็จเรียบร้อยแล้ว!');
    
    // แทนที่จะ navigateTo ให้ทำการโหลดข้อมูลใหม่ในหน้าเดิม
    await refresh(); 
    
  } catch (error) {
    alert('❌ ไม่สามารถปิดงานได้: ' + error.message);
  }
};

const formatDate = (dateString) => {
  if (!dateString) return 'ไม่ระบุ';
  const options = { year: 'numeric', month: 'long', day: 'numeric' };
  return new Date(dateString).toLocaleDateString('th-TH', options);
};
</script>

<template>
  <div class="hp-tech-container">
    <div class="header-section container">
      <div class="header-titles">
        <h1 class="hp-blue-text">FIX IT <span>LOCAL</span></h1>
        <p class="sub-title">ระบบคิวงานสำหรับช่าง (Technician Dashboard)</p>
      </div>
      
      <div class="header-actions-group">
        <button class="btn-back-home" @click="goHome">🏠 กลับหน้าหลัก</button>
        <button class="btn-refresh" @click="refresh" :disabled="pending">
          {{ pending ? '⏳ กำลังโหลด...' : '🔄 โหลดข้อมูลใหม่' }}
        </button>
      </div>
    </div>

    <main class="container">
      <div v-if="pending" class="loading-state">กำลังดึงข้อมูล...</div>
      
      <div v-else-if="orders && orders.length > 0" class="job-grid">
        <div v-for="order in orders" :key="order.OrderID" class="job-card" :class="'status-' + (order.Status || 'pending').toLowerCase()">
          <div class="job-header">
            <div class="job-id">รหัสงาน: {{ order.OrderID }}</div>
            <div class="status-badge" v-if="!order.Status || order.Status === 'Pending'">🟠 รอดำเนินการ</div>
            <div class="status-badge progress" v-else-if="order.Status === 'InProgress'">🔵 รับงานแล้ว</div>
            <div class="status-badge success" v-else-if="order.Status === 'Completed'">✅ เสร็จสิ้น</div>
          </div>

          <div class="job-body">
            <div class="job-image-container">
              <img v-if="order.ImageURL" :src="order.ImageURL" class="job-image" />
              <div v-else class="no-image">ไม่มีรูปภาพ</div>
            </div>
            <div class="job-details">
              <h3 class="category-title">ประเภทงาน: {{ order.CategoryID }}</h3>
              <p class="problem-text"><strong>ปัญหา:</strong> {{ order.ProblemDescription }}</p>
              <div class="info-list">
                <div class="info-item">📅 {{ formatDate(order.ServiceDate) }}</div>
                <div class="info-item">👤 {{ order.CustomerName }} ({{ order.Phone }})</div>
                <div class="info-item">📍 {{ order.Address }}</div>
              </div>
            </div>
          </div>

          <div class="job-actions" v-if="order.Status !== 'Completed'">
            <button v-if="!order.Status || order.Status === 'Pending'" @click="acceptJob(order.OrderID)" class="btn-action btn-accept">🛠️ กดรับงานนี้</button>
            <button v-if="order.Status === 'InProgress'" @click="completeJob(order.OrderID)" class="btn-action btn-complete">✅ ปิดงาน (เสร็จสิ้น)</button>
          </div>
        </div>
      </div>
      <div v-else class="empty-state">📭 ยังไม่มีออเดอร์แจ้งซ่อม</div>
    </main>
  </div>
</template>

<style scoped>
/* ใช้ CSS เดิมของคุณได้เลยครับ */
@import url('https://fonts.googleapis.com/css2?family=Kanit:wght@300;400;500;600&display=swap');
.hp-tech-container { background: #f4f7f9; min-height: 100vh; font-family: 'Kanit', sans-serif; padding-bottom: 50px; }
.container { max-width: 1200px; margin: 0 auto; padding: 0 20px; }
.header-section { display: flex; justify-content: space-between; align-items: flex-end; padding: 40px 0 25px; flex-wrap: wrap; gap: 15px;}
.hp-blue-text { color: #003087; font-size: 28px; font-weight: 800; margin: 0; }
.hp-blue-text span { color: #ffc20e; }
.sub-title { color: #666; margin: 5px 0 0 0; font-size: 15px; }
.header-actions-group { display: flex; gap: 10px; }
.btn-back-home { background: white; border: 1px solid #ccc; color: #555; padding: 8px 16px; border-radius: 6px; cursor: pointer; font-weight: 500; }
.btn-refresh { background: white; border: 1px solid #003087; color: #003087; padding: 8px 16px; border-radius: 6px; cursor: pointer; font-weight: 500; }
.job-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(450px, 1fr)); gap: 25px; }
.job-card { background: white; border-radius: 12px; box-shadow: 0 4px 15px rgba(0,0,0,0.05); overflow: hidden; border-top: 5px solid #ff9800; display: flex; flex-direction: column; }
.job-card.status-inprogress { border-top-color: #2196f3; }
.job-card.status-completed { border-top-color: #4caf50; opacity: 0.7; }
.job-header { display: flex; justify-content: space-between; align-items: center; padding: 15px 20px; background: #fafafa; border-bottom: 1px solid #eee; }
.job-id { font-weight: 700; color: #555; font-size: 14px; }
.status-badge { background: #fff3e0; color: #e65100; padding: 4px 10px; border-radius: 20px; font-size: 12px; font-weight: 600; }
.status-badge.progress { background: #e3f2fd; color: #1565c0; }
.status-badge.success { background: #e8f5e9; color: #2e7d32; }
.job-body { padding: 20px; display: flex; gap: 20px; flex: 1; }
.job-image-container { width: 120px; flex-shrink: 0; }
.job-image { width: 100%; height: 120px; object-fit: cover; border-radius: 8px; border: 1px solid #eee; }
.no-image { width: 100%; height: 120px; background: #f0f0f0; border-radius: 8px; display: flex; align-items: center; justify-content: center; font-size: 12px; color: #999; }
.job-details { flex: 1; }
.category-title { margin: 0 0 10px 0; color: #003087; font-size: 16px; }
.problem-text { font-size: 14px; color: #d32f2f; margin: 0 0 15px 0; line-height: 1.4; background: #fff5f5; padding: 8px; border-radius: 6px;}
.info-list { display: flex; flex-direction: column; gap: 8px; font-size: 13px; color: #444; }
.job-actions { padding: 15px 20px; background: #fff; border-top: 1px solid #eee; }
.btn-action { width: 100%; padding: 12px; border: none; border-radius: 6px; font-size: 15px; font-weight: 600; cursor: pointer; color: white; }
.btn-accept { background: #003087; }
.btn-complete { background: #4caf50; }
.empty-state, .loading-state { text-align: center; padding: 50px; color: #888; background: white; border-radius: 12px; }
@media (max-width: 600px) { .job-grid { grid-template-columns: 1fr; } .job-body { flex-direction: column; } .job-image-container { width: 100%; height: 180px; } }
</style>