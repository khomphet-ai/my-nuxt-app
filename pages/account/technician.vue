<script setup>
import { ref, onMounted, computed } from 'vue';
import { useRouter } from 'vue-router';

const router = useRouter();
const isEditing = ref(false);
const fileInput = ref(null);

// --- 1. ดึงข้อมูลรีวิวจริงจาก API ---
// ข้อมูลนี้จะถูกนำมาคำนวณ Rating และจำนวนงานที่สำเร็จ
const { data: reviews, refresh: refreshReviews } = await useFetch('/api/reviews');

// --- 2. คำนวณ Stats จากข้อมูลจริง (Computed) ---
const calculatedStats = computed(() => {
  if (!reviews.value || !Array.isArray(reviews.value) || reviews.value.length === 0) {
    return { rating: '0.0', count: 0 };
  }

  // หาผลรวมของ Rating ทั้งหมด
  const totalRating = reviews.value.reduce((sum, item) => {
    // ตรวจสอบทั้ง 'Rating' (ตัวใหญ่) หรือ 'rating' (ตัวเล็ก) ตามที่ API อาจจะส่งมา
    const val = item.Rating || item.rating || 0;
    return sum + Number(val);
  }, 0);

  const avg = (totalRating / reviews.value.length).toFixed(1);

  return {
    rating: avg,
    count: reviews.value.length
  };
});

// --- 3. ข้อมูลโปรไฟล์ ---
const defaultData = {
  FullName: 'ช่างสมชาย บริการดี',
  Expertise: 'ช่างแอร์มืออาชีพ',
  Phone: '093-782-0040',
  Email: 'somchai.service@gmail.com',
  Address: '123/45 หมู่บ้านฟิกซ์อิท ถ.สุขุมวิท กรุงเทพฯ',
  TrustScore: 95,
  ProfileImg: null
};

const tech = ref({ ...defaultData });
const tempTech = ref({ ...defaultData });

// โหลดข้อมูลจากเครื่องเมื่อเปิดหน้า
onMounted(() => {
  const savedData = localStorage.getItem('tech_profile_data');
  if (savedData) {
    const parsedData = JSON.parse(savedData);
    tech.value = { ...tech.value, ...parsedData };
    tempTech.value = { ...tech.value };
  }
  refreshReviews(); // อัปเดตข้อมูลรีวิวใหม่ล่าสุด
});

// --- 4. ฟังก์ชันจัดการการทำงาน ---
const goToHome = () => router.push('/');

const triggerFileInput = () => {
  if (isEditing.value) fileInput.value.click();
};

const onFileChange = (e) => {
  const file = e.target.files[0];
  if (file) {
    if (file.size > 2 * 1024 * 1024) {
      alert('ไฟล์รูปใหญ่เกินไป (จำกัด 2MB)');
      return;
    }
    const reader = new FileReader();
    reader.onload = (event) => {
      tempTech.value.ProfileImg = event.target.result;
    };
    reader.readAsDataURL(file);
  }
};

const toggleEdit = () => {
  if (isEditing.value) {
    tempTech.value = { ...tech.value }; // ยกเลิกการแก้ไข
  }
  isEditing.value = !isEditing.value;
};

const saveProfile = () => {
  tech.value = { ...tempTech.value };
  localStorage.setItem('tech_profile_data', JSON.stringify(tech.value));
  isEditing.value = false;
  alert('✅ บันทึกข้อมูลโปรไฟล์แล้ว');
};

const getScoreColor = (score) => {
  if (score >= 80) return '#28a745';
  if (score >= 50) return '#ffc107';
  return '#dc3545';
};
</script>

<template>
  <div class="account-page">
    <div class="container py-5">
      <nav class="nav-header mb-4">
        <button @click="goToHome" class="btn-back">
          <span class="icon">⬅</span> กลับหน้าหลัก
        </button>
      </nav>

      <div class="profile-layout">
        <div class="main-content">
          <div class="card-homepro">
            <div class="card-header-flex">
              <h3>ข้อมูลส่วนบุคคล</h3>
              <button @click="toggleEdit" :class="['btn-edit-toggle', { 'is-active': isEditing }]">
                {{ isEditing ? '❌ ยกเลิก' : '📝 แก้ไขข้อมูล' }}
              </button>
            </div>

            <div class="profile-form-grid">
              <div class="avatar-section">
                <div 
                  class="avatar-big" 
                  :class="{ 'editable': isEditing }" 
                  @click="triggerFileInput"
                >
                  <template v-if="!tempTech.ProfileImg && !tech.ProfileImg">
                    {{ tech.FullName[0] }}
                  </template>
                  <img v-else :src="isEditing ? tempTech.ProfileImg : tech.ProfileImg" />
                  
                  <div class="camera-overlay" v-if="isEditing">
                    <span>เปลี่ยนรูป</span>
                  </div>
                </div>
                <input 
                  type="file" 
                  ref="fileInput" 
                  class="hidden" 
                  accept="image/*" 
                  @change="onFileChange"
                />
              </div>

              <div class="form-inputs">
                <div class="input-group">
                  <label>ชื่อ-นามสกุล</label>
                  <input v-if="isEditing" v-model="tempTech.FullName" type="text" class="hp-input" />
                  <p v-else class="val-text">{{ tech.FullName }}</p>
                </div>

                <div class="input-group">
                  <label>ความเชี่ยวชาญ</label>
                  <input v-if="isEditing" v-model="tempTech.Expertise" type="text" class="hp-input" />
                  <p v-else class="val-text">{{ tech.Expertise }}</p>
                </div>

                <div class="row">
                  <div class="input-group col">
                    <label>เบอร์โทรศัพท์</label>
                    <input v-if="isEditing" v-model="tempTech.Phone" type="text" class="hp-input" />
                    <p v-else class="val-text">{{ tech.Phone }}</p>
                  </div>
                  <div class="input-group col">
                    <label>อีเมล</label>
                    <input v-if="isEditing" v-model="tempTech.Email" type="email" class="hp-input" />
                    <p v-else class="val-text">{{ tech.Email }}</p>
                  </div>
                </div>

                <div class="input-group">
                  <label>ที่อยู่ปัจจุบัน</label>
                  <textarea v-if="isEditing" v-model="tempTech.Address" rows="2" class="hp-input"></textarea>
                  <p v-else class="val-text">{{ tech.Address }}</p>
                </div>

                <button v-if="isEditing" @click="saveProfile" class="btn-save-hp">
                  บันทึกข้อมูลโปรไฟล์
                </button>
              </div>
            </div>
          </div>
        </div>

        <div class="side-content">
          <div class="card-homepro trust-card text-center">
            <h4>ความน่าเชื่อถือ</h4>
            <div class="trust-circle" :style="{ borderColor: getScoreColor(tech.TrustScore) }">
              <span class="score">{{ tech.TrustScore }}%</span>
              <span class="label">Trust Score</span>
            </div>
            <p class="trust-status">สถานะ: <strong>ช่างระดับเหรียญทอง</strong></p>
          </div>

          <div class="card-homepro stats-mini mt-3">
            <div class="stat-row">
              <span>เรตติ้ง (จากรีวิว)</span>
              <strong class="text-warning">{{ calculatedStats.rating }} ⭐</strong>
            </div>
            <div class="stat-row">
              <span>งานที่สำเร็จ</span>
              <strong>{{ calculatedStats.count }} งาน</strong>
            </div>
            
            <button @click="navigateTo('/account/all-reviews2')" class="btn-view-reviews">
              💬 ดูรีวิวจากลูกค้า
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* Layout & Fonts */
.account-page { background: #f8f9fb; min-height: 100vh; font-family: 'Kanit', sans-serif; color: #333; }
.container { max-width: 1100px; margin: auto; padding: 20px; }
.profile-layout { display: grid; grid-template-columns: 2fr 1fr; gap: 24px; }

/* Cards */
.card-homepro { background: white; border-radius: 12px; padding: 24px; border: 1px solid #eef0f2; box-shadow: 0 2px 8px rgba(0,0,0,0.02); }
.card-header-flex { display: flex; justify-content: space-between; align-items: center; margin-bottom: 25px; border-bottom: 2px solid #f8f9fa; padding-bottom: 15px; }
.card-header-flex h3 { margin: 0; font-size: 20px; color: #003087; }

/* Avatar */
.profile-form-grid { display: grid; grid-template-columns: 180px 1fr; gap: 20px; }
.avatar-section { display: flex; flex-direction: column; align-items: center; }
.avatar-big { 
  width: 140px; height: 140px; border-radius: 50%; background: #003087; 
  color: white; display: flex; align-items: center; justify-content: center; 
  font-size: 50px; font-weight: bold; position: relative; overflow: hidden;
  border: 4px solid #fff; box-shadow: 0 4px 12px rgba(0,0,0,0.1); transition: 0.3s;
}
.avatar-big img { width: 100%; height: 100%; object-fit: cover; }
.avatar-big.editable { cursor: pointer; border-color: #ffc20e; }
.camera-overlay {
  position: absolute; bottom: 0; width: 100%; background: rgba(0, 48, 135, 0.7);
  color: white; font-size: 12px; padding: 8px 0; text-align: center;
}

/* Forms */
.input-group { margin-bottom: 18px; }
.input-group label { display: block; font-size: 14px; color: #888; margin-bottom: 6px; }
.val-text { font-size: 16px; font-weight: 500; color: #333; margin: 0; padding: 8px 0; }
.hp-input { width: 100%; padding: 10px 15px; border: 1px solid #dce0e5; border-radius: 8px; font-family: 'Kanit'; outline: none; box-sizing: border-box; }
.row { display: flex; gap: 15px; }
.col { flex: 1; }

/* Buttons */
.btn-edit-toggle { background: #f0f4ff; border: 1px solid #d0daff; padding: 8px 16px; border-radius: 6px; color: #003087; font-weight: 600; cursor: pointer; transition: 0.2s; }
.btn-edit-toggle.is-active { background: #fee2e2; color: #dc2626; border-color: #fecaca; }

.btn-save-hp { background: #ffc20e; border: none; width: 100%; padding: 14px; border-radius: 8px; font-weight: 700; color: #003087; cursor: pointer; margin-top: 10px; font-size: 16px; box-shadow: 0 4px 0 #d9a406; }
.btn-save-hp:active { transform: translateY(2px); box-shadow: none; }

.btn-back { 
  background: white; border: 1px solid #dce0e5; color: #003087; 
  padding: 8px 16px; border-radius: 20px; cursor: pointer; 
  font-weight: 500; transition: 0.2s; display: flex; align-items: center; gap: 8px;
}
.btn-back:hover { background: #f0f4ff; }

.btn-view-reviews {
  width: 100%; margin-top: 15px; background: none; border: 1px dashed #003087;
  color: #003087; padding: 10px; border-radius: 8px; cursor: pointer;
  font-family: 'Kanit'; font-size: 14px; transition: 0.2s;
}
.btn-view-reviews:hover { background: #003087; color: white; border-style: solid; }

/* Stats & Trust */
.text-warning { color: #f59e0b; }
.trust-circle { width: 140px; height: 140px; border-radius: 50%; border: 10px solid #eee; margin: 20px auto; display: flex; flex-direction: column; justify-content: center; align-items: center; }
.trust-circle .score { font-size: 32px; font-weight: 800; color: #333; }
.stat-row { display: flex; justify-content: space-between; padding: 12px 0; border-bottom: 1px solid #f1f1f1; }

.hidden { display: none; }
.text-center { text-align: center; }
.mt-3 { margin-top: 1rem; }
.mb-4 { margin-bottom: 1.5rem; }

@media (max-width: 850px) {
  .profile-layout { grid-template-columns: 1fr; }
  .profile-form-grid { grid-template-columns: 1fr; }
}
</style>