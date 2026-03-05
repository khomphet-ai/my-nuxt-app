<script setup>
import { ref, onMounted } from 'vue';

const router = useRouter();

// ตัวแปรสำหรับเก็บข้อมูลที่ดึงมาจากหน้าฟอร์ม
const orderData = ref(null);

onMounted(() => {
  // ดึงข้อมูลจาก sessionStorage
  const savedData = sessionStorage.getItem('orderSummary');
  if (savedData) {
    orderData.value = JSON.parse(savedData);
  }
});

const goHome = () => {
  // ลบข้อมูลทิ้งเมื่อกดย้อนกลับไปหน้าหลัก (เพื่อไม่ให้ค้าง)
  sessionStorage.removeItem('orderSummary');
  router.push('/crud'); // เปลี่ยนเป็น path หน้าหลักของคุณ
};
</script>

<template>
  <div class="hp-success-container">
    <div class="success-card">
      <div class="icon-circle">
        <span class="check-icon">✓</span>
      </div>
      
      <h1 class="hp-blue-text">จองคิวบริการสำเร็จ!</h1>
      <p class="message">
        ระบบได้รับข้อมูลของคุณเรียบร้อยแล้ว ทีมงานจะติดต่อกลับโดยเร็วที่สุด
      </p>

      <div v-if="orderData" class="summary-box">
        <h3 class="summary-title">📄 สรุปรายละเอียดการแจ้งซ่อม</h3>
        
        <div class="summary-row">
          <span class="label">ชื่อลูกค้า:</span>
          <span class="value">{{ orderData.CustomerName }}</span>
        </div>
        <div class="summary-row">
          <span class="label">เบอร์ติดต่อ:</span>
          <span class="value">{{ orderData.Phone }}</span>
        </div>
        <div class="summary-row">
          <span class="label">บริการที่ต้องการ:</span>
          <span class="value hp-highlight">{{ orderData.CategoryName }}</span>
        </div>
        <div class="summary-row">
          <span class="label">วันที่สะดวก:</span>
          <span class="value">{{ orderData.ServiceDate }}</span>
        </div>
        <div class="summary-row">
          <span class="label">สถานที่:</span>
          <span class="value">{{ orderData.Address }}</span>
        </div>
        <div class="summary-row" style="flex-direction: column; align-items: flex-start;">
          <span class="label">รายละเอียดปัญหา:</span>
          <div class="problem-box">{{ orderData.ProblemDescription }}</div>
        </div>
      </div>

      <div class="action-group">
        <button @click="goHome" class="btn-hp-primary">
          กลับสู่หน้าหลัก
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Kanit:wght@300;400;500;600&display=swap');

.hp-success-container {
  background: #f4f7f9;
  min-height: 100vh;
  font-family: 'Kanit', sans-serif;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 40px 20px;
}

.success-card {
  background: white;
  padding: 50px 40px;
  border-radius: 16px;
  box-shadow: 0 10px 30px rgba(0,48,135,0.08);
  max-width: 550px;
  width: 100%;
  text-align: center;
}

.icon-circle {
  width: 80px;
  height: 80px;
  background: #e8f5e9;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 20px;
  box-shadow: 0 0 0 10px rgba(46, 125, 50, 0.1);
}

.check-icon { font-size: 40px; color: #2e7d32; font-weight: bold; }
.hp-blue-text { color: #003087; font-size: 26px; font-weight: 600; margin: 0 0 10px 0; }
.message { color: #666; font-size: 15px; margin-bottom: 25px; }

/* กล่องสรุปข้อมูล */
.summary-box {
  background: #fafafa;
  border: 1px solid #eee;
  border-radius: 12px;
  padding: 25px;
  text-align: left;
  margin-bottom: 30px;
}

.summary-title {
  color: #003087;
  font-size: 16px;
  margin: 0 0 20px 0;
  border-bottom: 2px solid #ffc20e;
  padding-bottom: 10px;
  display: inline-block;
}

.summary-row {
  display: flex;
  justify-content: space-between;
  margin-bottom: 12px;
  font-size: 15px;
}

.label { color: #888; width: 120px; flex-shrink: 0; }
.value { color: #333; font-weight: 500; text-align: right; }
.hp-highlight { color: #003087; font-weight: 600; }

.problem-box {
  background: #fff;
  border: 1px solid #ddd;
  padding: 10px;
  border-radius: 6px;
  width: 100%;
  margin-top: 8px;
  color: #d32f2f;
  font-size: 14px;
  box-sizing: border-box;
}

/* ปุ่ม */
.btn-hp-primary {
  width: 100%;
  padding: 14px;
  background: #003087;
  color: white;
  border: none;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  border-radius: 8px;
  transition: 0.3s;
}
.btn-hp-primary:hover { background: #00266b; transform: translateY(-2px); }

@media (max-width: 600px) {
  .summary-row { flex-direction: column; align-items: flex-start; gap: 4px; }
  .value { text-align: left; }
}
</style>