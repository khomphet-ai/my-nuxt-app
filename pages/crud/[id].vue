<script setup>
const route = useRoute();
const router = useRouter();
const productId = route.params.id; // รับ ID จาก URL

// 1. ดึงข้อมูล 3 ส่วนมาพร้อมกัน: ตัวสินค้า, หมวดหมู่, ผู้ผลิต
const [{ data: product }, { data: categories }, { data: suppliers }] = await Promise.all([
    useFetch(`/api/products/${productId}`), 
    useFetch('/api/categories'),
    useFetch('/api/suppliers')
]);

// ตรวจสอบว่ามีข้อมูลสินค้าหรือไม่
const productData = product.value?.data || {};

// 2. นำข้อมูลเก่ามากำหนดค่าเริ่มต้นให้ Form
const form = ref({
    name: productData.ProductName,
    categoryId: productData.CategoryID,
    supplierId: productData.SupplierID,
    unit: productData.Unit,
    price: productData.Price
});
    // ฟังก์ชันลบสินค้า
const deleteProduct = async () => {
    if(confirm('ยืนยันที่จะลบสินค้านี้?')) {
        try {
            // เรียก API method DELETE
            await $fetch(`/api/products/${productId}`, { method: 'DELETE' });
            
            alert('ลบข้อมูลสำเร็จ');
            router.push('/crud'); // กลับไปหน้ารายการ
        } catch (error) {
            alert('เกิดข้อผิดพลาดในการลบ');
        }
    }
}

// 3. ฟังก์ชันบันทึกการแก้ไข
const updateProduct = async () => {
    if(!confirm('ยืนยันการแก้ไขข้อมูล?')) return;

    try {
        const response = await $fetch(`/api/products/${productId}`, {
            method: 'PUT',      // ใช้ Method PUT
            body: form.value    // ส่งข้อมูลใหม่ไป
        });

        if (response.success) {
            alert('แก้ไขข้อมูลเรียบร้อยแล้ว');
            router.push('/crud'); // กลับไปหน้ารายการ
        } else {
            alert('เกิดข้อผิดพลาด: ' + response.error);
        }
    } catch (err) {
        alert('เชื่อมต่อ Server ไม่ได้');
    }
}
</script>

<template>
  <div class="container">
    <h1>แก้ไขสินค้า ID: {{ productId }}</h1>

    <form @submit.prevent="updateProduct">
        <div class="form-group">
            <label>ชื่อสินค้า:</label>
            <input v-model="form.name" required />
        </div>

        <div class="form-group">
            <label>หมวดหมู่:</label>
            <select v-model="form.categoryId" required>
                <option v-for="cat in categories?.data" :key="cat.CategoryID" :value="cat.CategoryID">
                    {{ cat.CategoryName }}
                </option>
            </select>
        </div>

        <div class="form-group">
            <label>ผู้จัดจำหน่าย:</label>
            <select v-model="form.supplierId" required>
                <option v-for="sup in suppliers?.data" :key="sup.SupplierID" :value="sup.SupplierID">
                    {{ sup.SupplierName }} 
                </option>
            </select>
        </div>

        <div class="form-group">
            <label>หน่วยนับ:</label>
            <input v-model="form.unit" required />
        </div>

        <div class="form-group">
            <label>ราคา:</label>
            <input type="number" v-model="form.price" required />
        </div>

        <div class="btn-group">
            <button type="submit" class="btn-save">บันทึกการแก้ไข</button>
            <NuxtLink to="/crud" class="btn-cancel">ยกเลิก</NuxtLink>
            <button type="button" @click="deleteProduct" class="btn-delete">ลบสินค้า</button>
        </div>
    </form>
  </div>
</template>

<style scoped>
.container { padding: 20px; max-width: 600px; margin: auto; }
.form-group { margin-bottom: 15px; }
label { display: block; margin-bottom: 5px; font-weight: bold; }
input, select { width: 100%; padding: 8px; border: 1px solid #ccc; border-radius: 4px; }
.btn-group { margin-top: 20px; display: flex; gap: 10px; }
.btn-save { background: #ffc107; border: none; padding: 10px 20px; cursor: pointer; border-radius: 4px; color: #000; }
.btn-save:hover { background: #e0a800; }
.btn-cancel { background: #6c757d; color: white; padding: 10px 20px; text-decoration: none; border-radius: 4px; display: inline-block; }
.btn-delete { background: #dc3545; color: white; border: none; padding: 10px 20px; cursor: pointer; border-radius: 4px; }
.btn-delete:hover { background: #c82333; }
</style>

