<script setup>
import { ref, computed } from 'vue';

const router = useRouter();

// 1. ข้อมูล Form สำหรับสร้างบริการใหม่
const form = ref({
  ProductName: '',
  SupplierID: '',
  CategoryID: '',
  Unit: '',
  Price: '',
  ImageURL: '' 
});

// ดึงข้อมูล Category และ Supplier เพื่อแสดงใน Dropdown
const { data: categories } = await useFetch('/api/categories');
const { data: suppliers } = await useFetch('/api/suppliers');

// 2. จัดการอัปโหลดรูปภาพ
const fileInput = ref(null);
const fileData = ref(null);
const uploadPreview = ref('');

const triggerFileInput = () => fileInput.value.click();

const handleFileUpload = (event) => {
  const file = event.target.files[0];
  if (file) {
    fileData.value = file;
    const reader = new FileReader();
    reader.onload = (e) => uploadPreview.value = e.target.result;
    reader.readAsDataURL(file);
  }
};

const currentPreview = computed(() => {
  if (uploadPreview.value) return uploadPreview.value;
  if (form.value.ImageURL) return form.value.ImageURL;
  return 'https://via.placeholder.com/400x400?text=เพิ่มรูปภาพบริการ';
});

// 3. ฟังก์ชันบันทึกข้อมูลบริการ (Post งาน)
const isSubmitting = ref(false);

const saveService = async () => {
  isSubmitting.value = true;
  const formData = new FormData();
  
  formData.append('ProductName', form.value.ProductName);
  formData.append('CategoryID', form.value.CategoryID);
  formData.append('SupplierID', form.value.SupplierID || 1); // ถ้าไม่ได้เลือกให้เป็นค่า Default (1)
  formData.append('Unit', form.value.Unit);
  formData.append('Price', form.value.Price);
  
  if (fileData.value) {
    formData.append('image', fileData.value);
  } else if (form.value.ImageURL) {
    formData.append('ImageURL', form.value.ImageURL);
  }

  try {
    // ส่งข้อมูลไปบันทึกที่ API
    await $fetch('/api/products/create', {
      method: 'POST',
      body: formData
    });
    
    alert('✅ ลงประกาศบริการเรียบร้อยแล้ว!');
    router.push('/crud'); // กลับไปหน้าหลักเพื่อดูผลลัพธ์ (เปลี่ยนพาร์ทให้ตรงกับหน้าหลักของคุณ)
  } catch (err) {
    alert('❌ เกิดข้อผิดพลาดในการบันทึก: ' + err.message);
  } finally {
    isSubmitting.value = false;
  }
};
</script>

<template>
  <div class="hp-post-container">
    <div class="header-section container-small">
      <div class="header-titles">
        <h1 class="hp-blue-text">FIXIT <span>LOCAL</span></h1>
        <p class="sub-title">ฟอร์มลงประกาศงานซ่อมสำหรับช่างมืออาชีพ</p>
      </div>
      <button @click="router.back()" class="btn-cancel-top">ยกเลิก</button>
    </div>

    <main class="container-small">
      <form @submit.prevent="saveService" class="hp-create-card">
        
        <div class="preview-side">
          <div class="section-label">รูปภาพบริการของคุณ</div>
          
          <div class="img-preview-box">
            <img :src="currentPreview" alt="Service Preview" />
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
              📁 เลือกรูปผลงาน / บริการ
            </button>
            
            <div class="divider-text">หรือใส่ลิงก์รูปภาพ (URL)</div>
            <input 
              v-model="form.ImageURL" 
              placeholder="https://example.com/image.jpg" 
              class="hp-input url-input"
              @input="uploadPreview = ''"
            />
          </div>
          <div class="hp-hint">
            <i class="icon-info">ℹ️</i> แนะนำใช้รูปอัตราส่วน 4:3 เพื่อความสวยงามบนหน้าหลัก
          </div>
        </div>

        <div class="form-side">
          <div class="section-label">รายละเอียดบริการที่ต้องการลงประกาศ</div>

          <div class="input-group">
            <label>ชื่อบริการ <span class="req">*</span></label>
            <input v-model="form.ProductName" placeholder="เช่น บริการล้างแอร์ 9000-12000 BTU" required class="hp-input" />
          </div>

          <div class="row-flex">
            <div class="input-group">
              <label>หมวดหมู่ <span class="req">*</span></label>
              <select v-model="form.CategoryID" required class="hp-select">
                <option value="" disabled>เลือกหมวดหมู่</option>
                <option v-for="cat in categories?.data" :key="cat.CategoryID" :value="cat.CategoryID">
                  {{ cat.CategoryName }}
                </option>
              </select>
            </div>
            <div class="input-group">
              <label>ชื่อช่าง/บริษัทผู้ให้บริการ</label>
              <select v-model="form.SupplierID" class="hp-select">
                <option value="" disabled>เลือกช่าง (ถ้ามี)</option>
                <option v-for="sup in suppliers?.data" :key="sup.SupplierID" :value="sup.SupplierID">
                  {{ sup.SupplierName }}
                </option>
              </select>
            </div>
          </div>

          <div class="row-flex">
            <div class="input-group">
              <label>หน่วยนับ <span class="req">*</span></label>
              <input v-model="form.Unit" placeholder="เช่น เครื่อง, จุด, ครั้ง" required class="hp-input" />
            </div>
            <div class="input-group">
              <label>ราคาเริ่มต้น (฿) <span class="req">*</span></label>
              <input type="number" v-model="form.Price" placeholder="0.00" min="0" required class="hp-input price-input" />
            </div>
          </div>

          <div class="form-footer">
            <button type="submit" class="btn-hp-submit" :disabled="isSubmitting">
              {{ isSubmitting ? 'กำลังบันทึกข้อมูล...' : '📢 ลงประกาศบริการ' }}
            </button>
            <p class="trust-text">🛡️ เมื่อกดลงประกาศ บริการจะไปแสดงที่หน้าหลักทันที</p>
          </div>
        </div>
      </form>
    </main>
  </div>
</template>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Kanit:wght@300;400;500;600;700&display=swap');

.hp-post-container { 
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
.sub-title { color: #666; margin: 5px 0 0 0; font-size: 15px; }
.btn-cancel-top { background: white; border: 1px solid #ddd; padding: 8px 20px; border-radius: 6px; cursor: pointer; color: #666; font-weight: 500; transition: 0.2s; }
.btn-cancel-top:hover { background: #f0f0f0; color: #333;}

/* Card Layout */
.hp-create-card { 
  background: white; 
  display: grid; 
  grid-template-columns: 350px 1fr; 
  border-radius: 12px; 
  box-shadow: 0 10px 30px rgba(0,48,135,0.08); 
  overflow: hidden;
}

.preview-side { background: #fafafa; padding: 40px; border-right: 1px solid #eee; }
.form-side { padding: 40px; }

.section-label { 
  font-size: 18px; 
  font-weight: 700; 
  color: #003087; 
  margin-bottom: 25px; 
  border-left: 4px solid #ffc20e;
  padding-left: 12px;
}

/* Image Preview */
.img-preview-box { 
  width: 100%; 
  aspect-ratio: 4/3; 
  background: white; 
  margin-bottom: 20px; 
  border: 1px solid #ddd; 
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  border-radius: 8px;
  position: relative;
}
.img-preview-box img { width: 100%; height: 100%; object-fit: cover; z-index: 2; }
.preview-overlay { position: absolute; font-size: 40px; color: #ddd; z-index: 1; }

.btn-hp-outline {
  width: 100%;
  padding: 12px;
  background: white;
  border: 1px dashed #003087;
  color: #003087;
  border-radius: 6px;
  cursor: pointer;
  font-weight: 600;
  transition: 0.2s;
}
.btn-hp-outline:hover { background: #eef2f8; }

.divider-text { text-align: center; font-size: 13px; color: #888; margin: 15px 0; position: relative; }
.url-input { font-size: 13px; }

.hp-hint { font-size: 13px; color: #888; margin-top: 15px; line-height: 1.5; }

/* Form Elements */
.input-group { margin-bottom: 20px; flex: 1; }
label { display: block; font-size: 14px; margin-bottom: 8px; font-weight: 600; color: #444; }
.req { color: #d32f2f; margin-left: 3px; }

.hp-input, .hp-select { 
  width: 100%; 
  padding: 12px 15px; 
  border: 1px solid #ddd; 
  border-radius: 6px;
  font-size: 15px;
  transition: 0.2s;
  color: #333;
  box-sizing: border-box;
}
.hp-input:focus, .hp-select:focus { 
  border-color: #003087; 
  box-shadow: 0 0 0 3px rgba(0,48,135,0.1); 
  outline: none;
}
.price-input { color: #003087; font-weight: 700; font-size: 18px;}

.row-flex { display: flex; gap: 20px; }

.btn-hp-submit { 
  width: 100%; 
  padding: 16px; 
  background: #003087; 
  color: white; 
  border: none; 
  font-size: 18px;
  font-weight: 700; 
  cursor: pointer; 
  border-radius: 8px;
  transition: 0.3s;
  box-shadow: 0 4px 15px rgba(0,48,135,0.2);
}
.btn-hp-submit:hover:not(:disabled) { background: #00266b; transform: translateY(-2px); }
.btn-hp-submit:disabled { background: #aaa; cursor: not-allowed; box-shadow: none;}

.form-footer { margin-top: 30px; text-align: center; }
.trust-text { font-size: 13px; color: #888; margin-top: 12px; }

@media (max-width: 850px) {
  .hp-create-card { grid-template-columns: 1fr; }
  .preview-side { border-right: none; border-bottom: 1px solid #eee; }
  .row-flex { flex-direction: column; gap: 0; }
}
</style>