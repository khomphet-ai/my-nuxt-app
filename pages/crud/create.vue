<script setup>
import { ref, computed } from 'vue';

const router = useRouter();

// 1. ข้อมูล Form สำหรับลูกค้าแจ้งซ่อม/จองคิว
const form = ref({
  CustomerName: '',
  Phone: '',
  Address: '',
  CategoryID: '',
  ServiceDate: '',
  ProblemDescription: '',
  ImageURL: '' 
});

// ดึงข้อมูล Category เพื่อให้ลูกค้าเลือกหมวดหมู่บริการ (เช่น แอร์, ประปา, ไฟฟ้า)
const { data: categories } = await useFetch('/api/categories');

// 2. จัดการเรื่องไฟล์และ Preview (ให้ลูกค้าอัปโหลดรูปปัญหาที่พบ)
const fileInput = ref(null);
const fileData = ref(null);
const uploadPreview = ref('');

const triggerFileInput = () => {
  fileInput.value.click();
};

const handleFileUpload = (event) => {
  const file = event.target.files[0];
  if (file) {
    fileData.value = file;
    const reader = new FileReader();
    reader.onload = (e) => {
      uploadPreview.value = e.target.result;
    };
    reader.readAsDataURL(file);
  }
};

const currentPreview = computed(() => {
  if (uploadPreview.value) return uploadPreview.value;
  if (form.value.ImageURL) return form.value.ImageURL;
  return 'https://via.placeholder.com/400x400?text=อัปโหลดรูปภาพปัญหาที่พบ';
});

// 3. ฟังก์ชันส่งคำสั่งซื้อ / แจ้งซ่อม
const submitOrder = async () => {
  const formData = new FormData();
  
  formData.append('CustomerName', form.value.CustomerName);
  formData.append('Phone', form.value.Phone);
  formData.append('Address', form.value.Address);
  formData.append('CategoryID', form.value.CategoryID);
  formData.append('ServiceDate', form.value.ServiceDate);
  formData.append('ProblemDescription', form.value.ProblemDescription);
  
  if (fileData.value) {
    formData.append('image', fileData.value);
  } else if (form.value.ImageURL) {
    formData.append('ImageURL', form.value.ImageURL);
  }

  try {
    // ส่งข้อมูลไปที่ Backend
    await $fetch('/api/orders/create', {
      method: 'POST',
      body: formData
    });
    
    // 👇👇 [ส่วนที่เพิ่มเข้ามา] จำข้อมูลใส่ sessionStorage ก่อนเปลี่ยนหน้า 👇👇
    let categoryName = 'ไม่ระบุหมวดหมู่';
    // ค้นหาชื่อหมวดหมู่จาก ID ที่ลูกค้าเลือก เพื่อเอาชื่อไปแสดงในหน้าถัดไป
    if (categories.value && categories.value.data) {
      const selectedCategory = categories.value.data.find(c => String(c.CategoryID) === String(form.value.CategoryID));
      if (selectedCategory) {
        categoryName = selectedCategory.CategoryName;
      }
    }

    // เก็บข้อมูลลง sessionStorage ในชื่อ 'orderSummary'
    sessionStorage.setItem('orderSummary', JSON.stringify({
      CustomerName: form.value.CustomerName,
      Phone: form.value.Phone,
      Address: form.value.Address,
      ServiceDate: form.value.ServiceDate,
      ProblemDescription: form.value.ProblemDescription,
      CategoryName: categoryName
    }));
    // 👆👆 ======================================================== 👆👆
    
    alert('✅ ส่งคำขอใช้บริการสำเร็จ! ทีมงานจะติดต่อกลับโดยเร็วที่สุด');
    router.push('/success'); // พาไปหน้าสรุปข้อมูล
  } catch (err) {
    alert('❌ เกิดข้อผิดพลาด: ' + err.message);
  }
};
</script>

<template>
  <div class="hp-customer-container">
    <div class="header-section container-small">
      <div class="header-titles">
        <h1 class="hp-blue-text">FIX IT <span>LOCAL</span></h1>
        <p class="sub-title">แบบฟอร์มแจ้งซ่อมและจองคิวบริการ</p>
      </div>
      <button @click="router.back()" class="btn-cancel-top">ย้อนกลับ</button>
    </div>

    <main class="container-small">
      <form @submit.prevent="submitOrder" class="hp-create-card">
        
        <div class="preview-side">
          <div class="section-label">รูปภาพปัญหาที่พบ (ถ้ามี)</div>
          
          <div class="img-preview-box">
            <img :src="currentPreview" alt="Problem Preview" />
            <div v-if="!uploadPreview && !form.ImageURL" class="preview-overlay">
              <span>📸</span>
            </div>
          </div>

          <div class="upload-zone">
            <input 
              type="file" 
              ref="fileInput" 
              @change="handleFileUpload" 
              accept="image/*" 
              style="display: none;" 
            />
            
            <button type="button" @click="triggerFileInput" class="btn-hp-outline">
              📁 เลือกรูปจากมือถือ/คอม
            </button>
          </div>
          
          <div class="hp-hint">
            <i class="icon-info">ℹ️</i> ถ่ายให้เห็นจุดที่มีปัญหาชัดเจน เพื่อให้ช่างประเมินได้แม่นยำขึ้น
          </div>
        </div>

        <div class="form-side">
          <div class="section-label">ข้อมูลการจองบริการ</div>

          <div class="row-flex">
            <div class="input-group">
              <label>ชื่อ-นามสกุล <span class="req">*</span></label>
              <input v-model="form.CustomerName" placeholder="เช่น สมชาย ใจดี" required class="hp-input" />
            </div>
            <div class="input-group">
              <label>เบอร์โทรศัพท์ติดต่อ <span class="req">*</span></label>
              <input type="tel" v-model="form.Phone" placeholder="เช่น 0812345678" required class="hp-input" />
            </div>
          </div>

          <div class="input-group">
            <label>ที่อยู่ / สถานที่ที่ต้องการให้เข้าไปบริการ <span class="req">*</span></label>
            <textarea v-model="form.Address" placeholder="ระบุบ้านเลขที่, หมู่บ้าน, ซอย, ถนน, ตำบล, อำเภอ, จังหวัด" required class="hp-input textarea-field"></textarea>
          </div>

          <div class="row-flex">
            <div class="input-group">
              <label>บริการที่ต้องการ <span class="req">*</span></label>
              <select v-model="form.CategoryID" required class="hp-select">
                <option value="" disabled>เลือกประเภทงาน</option>
                <option v-for="cat in categories?.data" :key="cat.CategoryID" :value="cat.CategoryID">
                  {{ cat.CategoryName }}
                </option>
              </select>
            </div>
            <div class="input-group">
              <label>วันที่สะดวกให้เข้าบริการ <span class="req">*</span></label>
              <input type="date" v-model="form.ServiceDate" required class="hp-input" />
            </div>
          </div>

          <div class="input-group">
            <label>รายละเอียดปัญหาที่พบ <span class="req">*</span></label>
            <textarea v-model="form.ProblemDescription" placeholder="เช่น แอร์มีแต่ลมร้อน, ท่อน้ำทิ้งตันน้ำล้นออกมา" required class="hp-input textarea-field"></textarea>
          </div>

          <div class="form-footer">
            <button type="submit" class="btn-hp-submit">
              ยืนยันการจองบริการ
            </button>
            <p class="trust-text">🛡️ ข้อมูลของคุณจะถูกเก็บเป็นความลับและใช้เพื่อการบริการเท่านั้น</p>
          </div>
        </div>
      </form>
    </main>
  </div>
</template>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Kanit:wght@300;400;500;600&display=swap');

.hp-customer-container { 
  background: #f4f7f9; 
  min-height: 100vh; 
  font-family: 'Kanit', sans-serif;
  padding-bottom: 50px;
}

.container-small { max-width: 1000px; margin: 0 auto; padding: 0 20px; }

/* Header Section */
.header-section { display: flex; justify-content: space-between; align-items: flex-end; padding: 40px 0 25px; }
.hp-blue-text { color: #003087; font-size: 28px; font-weight: 800; margin: 0; }
.hp-blue-text span { color: #ffc20e; }
.sub-title { color: #666; margin: 5px 0 0 0; font-size: 14px; }
.btn-cancel-top { background: white; border: 1px solid #ddd; padding: 8px 20px; border-radius: 6px; cursor: pointer; color: #666; transition: 0.2s; }
.btn-cancel-top:hover { background: #f0f0f0; }

/* Card Layout */
.hp-create-card { 
  background: white; 
  display: grid; 
  grid-template-columns: 350px 1fr; 
  gap: 0; 
  border-radius: 12px; 
  box-shadow: 0 10px 30px rgba(0,48,135,0.08); 
  overflow: hidden;
}

.preview-side { background: #fafafa; padding: 40px; border-right: 1px solid #eee; }
.form-side { padding: 40px; }

.section-label { 
  font-size: 18px; 
  font-weight: 600; 
  color: #003087; 
  margin-bottom: 25px; 
  border-left: 4px solid #ffc20e;
  padding-left: 12px;
}

/* Image Preview */
.img-preview-box { 
  width: 100%; 
  aspect-ratio: 1; 
  background: white; 
  margin-bottom: 20px; 
  border: 1px solid #eee; 
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  border-radius: 8px;
  position: relative;
  box-shadow: inset 0 2px 10px rgba(0,0,0,0.02);
}
.img-preview-box img { width: 100%; height: 100%; object-fit: cover; z-index: 2; }
.preview-overlay { position: absolute; font-size: 50px; color: #ddd; z-index: 1; }

.btn-hp-outline {
  width: 100%;
  padding: 12px;
  background: white;
  border: 1px solid #003087;
  color: #003087;
  border-radius: 6px;
  cursor: pointer;
  font-weight: 500;
  transition: 0.2s;
}
.btn-hp-outline:hover { background: #eef2f8; }

.hp-hint { font-size: 12px; color: #888; margin-top: 15px; line-height: 1.5; }

/* Form Elements */
.input-group { margin-bottom: 20px; flex: 1; }
label { display: block; font-size: 14px; margin-bottom: 8px; font-weight: 500; color: #333; }
.req { color: #d32f2f; margin-left: 3px; }

.hp-input, .hp-select { 
  width: 100%; 
  padding: 14px; 
  border: 1px solid #ddd; 
  border-radius: 6px;
  font-size: 15px;
  transition: 0.2s;
  color: #333;
  box-sizing: border-box; /* สำคัญสำหรับ input คู่กับ textarea */
}
.textarea-field {
  resize: vertical;
  min-height: 80px;
  font-family: inherit;
}

.hp-input:focus, .hp-select:focus { 
  border-color: #003087; 
  box-shadow: 0 0 0 3px rgba(0,48,135,0.1); 
  outline: none;
}

.row-flex { display: flex; gap: 20px; }

.btn-hp-submit { 
  width: 100%; 
  padding: 18px; 
  background: #003087; 
  color: white; 
  border: none; 
  font-size: 18px;
  font-weight: 600; 
  cursor: pointer; 
  border-radius: 8px;
  transition: 0.3s;
  box-shadow: 0 4px 15px rgba(0,48,135,0.2);
}
.btn-hp-submit:hover { background: #00266b; transform: translateY(-2px); }

.form-footer { margin-top: 20px; text-align: center; }
.trust-text { font-size: 12px; color: #aaa; margin-top: 15px; }

@media (max-width: 850px) {
  .hp-create-card { grid-template-columns: 1fr; }
  .preview-side { border-right: none; border-bottom: 1px solid #eee; }
  .row-flex { flex-direction: column; gap: 0; }
}
</style>