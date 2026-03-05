<script setup>
// 1. กำหนดหัวตาราง (Headers) ให้ตรงกับ Key ของข้อมูล JSON
const headers = [
  { text: "ID", value: "ProductID", sortable: true },
  { text: "ชื่อสินค้า", value: "ProductName", sortable: true },
  { text: "หมวดหมู่", value: "CategoryName", sortable: true }, // ต้องแก้ API เป็น JOIN ก่อนถึงจะขึ้น
  { text: "ผู้ผลิต", value: "SupplierName", sortable: true },   // ต้องแก้ API เป็น JOIN ก่อนถึงจะขึ้น
  { text: "ราคา", value: "Price", sortable: true },
  { text: "หน่วย", value: "Unit" },
  { text: "จัดการ", value: "operation" } // คอลัมน์พิเศษสำหรับปุ่ม
];

// 2. ดึงข้อมูลสินค้า (ดึงมาเยอะๆ เพื่อให้ DataTable จัดการแบ่งหน้าเอง)
// API ต้องรองรับ parameter limit ตามใบงานที่ 17
const { data: products } = await useFetch('/api/products', {
  query: { limit: 1000 }
});

// ดึงเฉพาะ array ข้อมูลออกมา
const items = computed(() => products.value?.data || []);

// 3. ตัวแปรสำหรับช่องค้นหา
const searchValue = ref("");
</script>

<template>
  <div class="container">
    <h1>รายการสินค้า (DataTable)</h1>

    <div class="toolbar">
      <NuxtLink to="/crud/create" class="btn-add">+ เพิ่มสินค้า</NuxtLink>

      <div class="search-box">
        <label>ค้นหา:</label>
        <input type="text" v-model="searchValue" placeholder="พิมพ์ชื่อสินค้า..." />
      </div>
    </div>

    <EasyDataTable
      :headers="headers"
      :items="items"
      :search-value="searchValue"
      :rows-per-page="5"
      buttons-pagination
      table-class-name="customize-table"
    >
      <template #item-operation="item">
        <div class="action-btn">
          <NuxtLink :to="`/crud/${item.ProductID}`" class="btn-edit">แก้ไข</NuxtLink>
        </div>
      </template>

      <template #item-Price="item">
        {{ item.Price.toLocaleString() }} บาท
      </template>
    </EasyDataTable>
  </div>
</template>

<style scoped>
.container { padding: 20px; }
.toolbar { display: flex; justify-content: space-between; margin-bottom: 15px; align-items: center; }
.search-box input { padding: 8px; border: 1px solid #ccc; border-radius: 4px; margin-left: 5px;}

/* ปุ่ม */
.btn-add { background: #28a745; color: white; padding: 8px 15px; text-decoration: none; border-radius: 4px; }
.btn-edit { background: #ffc107; color: black; padding: 5px 10px; text-decoration: none; border-radius: 4px; font-size: 14px; }

/* ปรับแต่งตาราง (Optional) */
.customize-table {
  --easy-table-header-font-size: 16px;
  --easy-table-body-row-font-size: 14px;
  --easy-table-header-background-color: #f8f9fa;
}
</style>