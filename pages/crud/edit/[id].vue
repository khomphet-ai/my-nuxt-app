<script setup>
import { ref, onMounted } from 'vue';

const route = useRoute();
const router = useRouter();
const productId = route.params.id;

const loading = ref(true);
const saving = ref(false);
const fileInput = ref(null); 
const imagePreview = ref(null);

const product = ref({
  ProductName: '',
  Price: 0,
  CategoryID: null,
  ImageURL: ''
});

const categories = [
  { id: 1, name: 'แอร์และเครื่องฟอก' }, { id: 2, name: 'เครื่องซักผ้า' },
  { id: 3, name: 'ตู้เย็นและตู้แช่' }, { id: 4, name: 'ทีวีและเครื่องเสียง' },
  { id: 5, name: 'เครื่องครัวไฟฟ้า' }, { id: 6, name: 'ปั๊มน้ำ/เครื่องทำน้ำอุ่น' },
  { id: 7, name: 'ระบบไฟฟ้า' }, { id: 8, name: 'บริการติดตั้งอื่นๆ' }
];

// 1. ดึงข้อมูลเดิมมาแสดง
const fetchProduct = async () => {
  try {
    const data = await $fetch(`/api/products/${productId}`);
    if (data) {
      product.value = data;
      // ดึงค่า ImageURL จาก DB มาใส่ตัวพรีวิวเพื่อให้รูปขึ้นทันที
      imagePreview.value = data.ImageURL; 
    }
  } catch (err) {
    alert('❌ ไม่พบข้อมูล');
    router.push('/');
  } finally {
    loading.value = false;
  }
};

// 2. เมื่อมีการเลือกไฟล์ใหม่
const onFileChange = (e) => {
  const file = e.target.files[0];
  if (file) {
    imagePreview.value = URL.createObjectURL(file); // โชว์รูปที่เพิ่งเลือก
    const reader = new FileReader();
    reader.onload = (event) => {
      product.value.ImageURL = event.target.result; // แปลงเป็น Base64 เตรียมส่ง
    };
    reader.readAsDataURL(file);
  }
};

// 3. บันทึกแก้ไข
const handleUpdate = async () => {
  saving.value = true;
  try {
    const response = await $fetch(`/api/products/${productId}`, {
      method: 'PUT',
      body: product.value
    });

    if (response.success) {
      alert('✅ อัปเดตข้อมูลสำเร็จ');
      await refreshNuxtData('products-list'); // รีเฟรชหน้าหลัก
      router.push('/');
    } else {
      alert('❌ Error: ' + response.error);
    }
  } catch (err) {
    alert('❌ บันทึกไม่สำเร็จ');
  } finally {
    saving.value = false;
  }
};

onMounted(fetchProduct);
</script>

<template>
  <div class="edit-container">
    <div v-if="loading" class="loading">กำลังโหลด...</div>
    <div v-else class="form-box">
      <div class="header">
        <button @click="router.push('/')">⬅ กลับ</button>
        <h2>แก้ไขบริการ</h2>
      </div>

      <div class="grid">
        <div class="img-section">
          <div class="preview" @click="fileInput.click()">
            <img :src="imagePreview || 'https://via.placeholder.com/300?text=No+Image'" />
            <div class="label">คลิกเพื่อเปลี่ยนรูป</div>
          </div>
          <input ref="fileInput" type="file" @change="onFileChange" accept="image/*" class="hidden" />
        </div>

        <div class="input-section">
          <label>ชื่อบริการ</label>
          <input v-model="product.ProductName" type="text" />

          <label>ราคา</label>
          <input v-model="product.Price" type="number" />

          <label>หมวดหมู่</label>
          <select v-model="product.CategoryID">
            <option v-for="c in categories" :key="c.id" :value="c.id">{{ c.name }}</option>
          </select>

          <div class="btns">
            <button class="btn-save" @click="handleUpdate" :disabled="saving">บันทึก</button>
            <button class="btn-cancel" @click="router.push('/')">ยกเลิก</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.edit-container { padding: 40px; background: #f5f5f5; min-height: 100vh; font-family: sans-serif; }
.form-box { max-width: 800px; margin: auto; background: white; padding: 30px; border-radius: 12px; }
.grid { display: grid; grid-template-columns: 1fr 1fr; gap: 30px; margin-top: 20px; }
.preview { width: 100%; aspect-ratio: 1; border: 2px dashed #ccc; cursor: pointer; position: relative; }
.preview img { width: 100%; height: 100%; object-fit: cover; }
.label { position: absolute; bottom: 0; background: rgba(0,0,0,0.5); color: white; width: 100%; text-align: center; padding: 5px; }
.hidden { display: none; }
input, select { width: 100%; padding: 10px; margin-bottom: 15px; border: 1px solid #ddd; border-radius: 4px; }
.btns { display: flex; gap: 10px; }
.btn-save { flex: 1; background: #003087; color: white; border: none; padding: 12px; border-radius: 4px; cursor: pointer; }
.btn-cancel { flex: 1; background: #eee; border: none; padding: 12px; border-radius: 4px; cursor: pointer; }
</style>