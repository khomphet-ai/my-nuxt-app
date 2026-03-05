<script setup>
const router = useRouter();

// ข้อมูลฟอร์ม
const contactForm = ref({
  name: '',
  email: '',
  subject: '',
  message: ''
});

// ฟังก์ชันส่งข้อความ
const sendMessage = () => {
  alert(`ขอบคุณคุณ ${contactForm.value.name} ทางเราได้รับข้อความเรียบร้อยแล้ว และจะติดต่อกลับโดยเร็วที่สุด`);
  contactForm.value = { name: '', email: '', subject: '', message: '' };
};

// ฟังก์ชันกลับหน้าหลัก (pages/crud/index.vue)
const goBackHome = () => {
  navigateTo('/crud');
};
</script>

<template>
  <div class="shopee-layout">
    <header class="navbar-mini">
      <div class="container nav-content">
        <h1 class="logo" @click="goBackHome">🛍️ MyMall</h1>
        <span class="nav-title">ศูนย์ช่วยเหลือ / ติดต่อเรา</span>
        
        <button class="btn-home-nav" @click="goBackHome">
          🏠 กลับหน้าหลัก
        </button>
      </div>
    </header>

    <main class="container content">
      <div class="contact-wrapper">
        <div class="contact-info">
          <h2 class="shopee-orange-text">ช่องทางการติดต่อ</h2>
          <p class="subtitle">หากคุณมีข้อสงสัยหรือต้องการความช่วยเหลือ สามารถติดต่อเราได้ตามช่องทางด้านล่างนี้</p>
          
          <div class="info-list">
            <div class="info-item">
              <span class="icon">📍</span>
              <div>
                <strong>ที่ตั้งสำนักงาน</strong>
                <p>123 ถนนสุขุมวิท แขวงคลองเตย เขตคลองเตย กรุงเทพฯ 10110</p>
              </div>
            </div>
            
            <div class="info-item">
              <span class="icon">📞</span>
              <div>
                <strong>เบอร์โทรศัพท์</strong>
                <p>02-123-4567 (จันทร์-เสาร์ 09:00 - 18:00 น.)</p>
              </div>
            </div>

            <div class="info-item">
              <span class="icon">✉️</span>
              <div>
                <strong>อีเมล</strong>
                <p>kkhwy5324@gmail.com</p>
              </div>
            </div>

            <div class="info-item">
              <span class="icon">📱</span>
              <div>
                <strong>Line Official</strong>
                <p>@3557too</p>
              </div>
            </div>
          </div>
          
          <div class="social-links">
            <span class="social-icon">Facebook</span>
            <span class="social-icon">Instagram</span>
            <span class="social-icon">Twitter</span>
          </div>
        </div>

        <div class="contact-form-card">
          <h3>ส่งข้อความถึงเรา</h3>
          <form @submit.prevent="sendMessage">
            <div class="group">
              <label>ชื่อ-นามสกุล</label>
              <input v-model="contactForm.name" type="text" placeholder="ระบุชื่อของคุณ" required />
            </div>
            
            <div class="group">
              <label>อีเมลติดต่อกลับ</label>
              <input v-model="contactForm.email" type="email" placeholder="email@example.com" required />
            </div>

            <div class="group">
              <label>หัวข้อที่ต้องการติดต่อ</label>
              <select v-model="contactForm.subject" required>
                <option value="" disabled>เลือกหัวข้อ</option>
                <option value="สอบถามการสั่งซื้อ">สอบถามการสั่งซื้อ</option>
                <option value="แจ้งปัญหาการใช้งาน">แจ้งปัญหาการใช้งาน</option>
                <option value="สมัครเป็นผู้ขาย">สมัครเป็นผู้ขาย</option>
                <option value="อื่นๆ">อื่นๆ</option>
              </select>
            </div>

            <div class="group">
              <label>รายละเอียดข้อความ</label>
              <textarea v-model="contactForm.message" rows="5" placeholder="ระบุรายละเอียดที่ต้องการสอบถาม..." required></textarea>
            </div>

            <button type="submit" class="btn-send">ส่งข้อความ</button>
          </form>
        </div>
      </div>
    </main>
  </div>
</template>

<style scoped>
.shopee-layout { background: #f5f5f5; min-height: 100vh; font-family: sans-serif; }
.navbar-mini { background: white; border-bottom: 1px solid #ddd; padding: 15px 0; position: sticky; top: 0; z-index: 100; }
.nav-content { display: flex; align-items: center; gap: 20px; position: relative; }
.logo { font-size: 24px; font-weight: bold; color: #ee4d2d; cursor: pointer; margin: 0; }
.nav-title { font-size: 18px; color: #555; border-left: 1px solid #ccc; padding-left: 20px; flex-grow: 1; }

/* สไตล์ปุ่มกลับหน้าหลักที่เพิ่มใหม่ */
.btn-home-nav {
  background: none;
  border: 1px solid #ee4d2d;
  color: #ee4d2d;
  padding: 6px 15px;
  border-radius: 4px;
  cursor: pointer;
  font-weight: bold;
  transition: 0.2s;
}
.btn-home-nav:hover {
  background: #ee4d2d;
  color: white;
}

.container { max-width: 1000px; margin: 0 auto; padding: 0 20px; }
.content { padding: 40px 0; }

.contact-wrapper { display: grid; grid-template-columns: 1fr 1fr; gap: 40px; }

.contact-info h2 { font-size: 28px; margin-bottom: 10px; }
.subtitle { color: #666; margin-bottom: 30px; }

.info-list { display: flex; flex-direction: column; gap: 25px; }
.info-item { display: flex; gap: 15px; }
.icon { font-size: 24px; background: white; width: 45px; height: 45px; display: flex; align-items: center; justify-content: center; border-radius: 50%; box-shadow: 0 2px 5px rgba(0,0,0,0.1); }
.info-item strong { display: block; font-size: 16px; color: #333; }
.info-item p { color: #666; font-size: 14px; margin: 3px 0 0; }

.social-links { margin-top: 40px; display: flex; gap: 15px; }
.social-icon { background: #eee; padding: 8px 15px; border-radius: 20px; font-size: 12px; color: #555; cursor: pointer; }

.contact-form-card { background: white; padding: 30px; border-radius: 4px; box-shadow: 0 2px 15px rgba(0,0,0,0.05); }
.contact-form-card h3 { margin-bottom: 20px; color: #333; }

.group { margin-bottom: 15px; }
label { display: block; font-size: 13px; margin-bottom: 5px; font-weight: bold; color: #555; }
input, select, textarea { width: 100%; padding: 10px; border: 1px solid #ddd; border-radius: 4px; box-sizing: border-box; outline: none; }
input:focus, select:focus, textarea:focus { border-color: #ee4d2d; }

.btn-send { width: 100%; padding: 14px; background: #ee4d2d; color: white; border: none; font-weight: bold; cursor: pointer; border-radius: 4px; margin-top: 10px; }
.btn-send:hover { background: #d73211; }

.shopee-orange-text { color: #ee4d2d; }

@media (max-width: 768px) {
  .contact-wrapper { grid-template-columns: 1fr; }
  .btn-home-nav { padding: 4px 10px; font-size: 12px; }
}
</style>