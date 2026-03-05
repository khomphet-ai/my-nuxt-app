<script setup>
import { ref, computed, provide } from 'vue';
import { useTokenClient } from 'vue3-google-signin';

// --- State การเข้าสู่ระบบ ---
const isLoggedIn = ref(false);
const authMode = ref('login'); // 'login' = เข้าสู่ระบบ | 'register' = สมัครสมาชิก
const selectedRole = ref('customer'); 
const currentUser = ref(null);

// --- ข้อมูลสำหรับฟอร์ม Login ---
const username = ref(''); // ใช้รับค่าอีเมลตอนล็อคอิน
const password = ref('');

// --- ข้อมูลสำหรับฟอร์ม Register ---
const regName = ref('');
const regEmail = ref('');
const regPassword = ref('');
const regConfirmPassword = ref('');

// --- ฟังก์ชันนำทาง (เปลี่ยนหน้าตาม Role) ---
const navigateByRole = (role) => {
  if (role === 'admin') navigateTo('/admin');
  else if (role === 'technician') navigateTo('/technician');
  else navigateTo('/crud'); // หน้าเริ่มต้นของลูกค้า
};

// --- 1. ระบบ Login (เช็คข้อมูลจากฐานข้อมูลจำลอง LocalStorage) ---
const handleManualLogin = () => {
  if (username.value && password.value) {
    // 1. ดึงข้อมูลผู้ใช้ทั้งหมดที่เคยสมัครไว้
    const existingUsers = JSON.parse(localStorage.getItem('appUsers')) || [];
    
    // 2. ค้นหาว่ามีคนที่อีเมลและรหัสผ่านตรงกับที่พิมพ์มาหรือไม่
    const foundUser = existingUsers.find(
      user => user.email === username.value && user.password === password.value
    );

    if (foundUser) {
      // ✅ ถ้าเจอข้อมูล = ล็อคอินสำเร็จ
      isLoggedIn.value = true;
      selectedRole.value = foundUser.role; // เปลี่ยนแถบให้ตรงกับ role ที่เขาสมัครไว้
      
      // ดึงข้อมูลผู้ใช้คนนั้นมาแสดง
      currentUser.value = {
        username: foundUser.name, 
        role: foundUser.role,
        picture: foundUser.role === 'customer' 
          ? "https://cdn-icons-png.flaticon.com/512/149/149071.png" 
          : "https://cdn-icons-png.flaticon.com/512/606/606264.png"
      };
      
      const userRole = useCookie('userRole');
      userRole.value = foundUser.role;
      navigateByRole(foundUser.role);
    } else {
      // ❌ ถ้าไม่เจอ หรือ รหัสผิด
      alert("❌ ไม่พบบัญชีผู้ใช้งาน หรือ รหัสผ่านไม่ถูกต้อง! (กรุณาสมัครสมาชิกก่อน)");
    }
  } else {
    alert("กรุณากรอกอีเมลและรหัสผ่าน");
  }
};

// --- 2. ระบบ Register (สมัครสมาชิกและบันทึกลง LocalStorage) ---
const handleRegister = () => {
  // เช็คว่ากรอกครบไหม
  if (!regName.value || !regEmail.value || !regPassword.value || !regConfirmPassword.value) {
    alert("กรุณากรอกข้อมูลให้ครบถ้วน");
    return;
  }
  
  // เช็คว่ารหัสผ่าน 2 ช่องตรงกันไหม
  if (regPassword.value !== regConfirmPassword.value) {
    alert("❌ รหัสผ่านและการยืนยันรหัสผ่านไม่ตรงกัน!");
    return;
  }

  // ดึงข้อมูลเก่ามาดูว่ามีคนใช้อีเมลนี้ไปหรือยัง
  const existingUsers = JSON.parse(localStorage.getItem('appUsers')) || [];
  const isEmailTaken = existingUsers.some(user => user.email === regEmail.value);
  
  if (isEmailTaken) {
    alert("❌ อีเมลนี้ถูกใช้งานไปแล้ว กรุณาใช้อีเมลอื่น");
    return;
  }

  // สร้างข้อมูลผู้ใช้ใหม่
  const newUser = {
    name: regName.value,
    email: regEmail.value,
    password: regPassword.value,
    role: selectedRole.value // บันทึกว่าเป็น ลูกค้า หรือ ช่าง
  };

  // นำไปต่อท้ายข้อมูลเดิมและเซฟกลับลงระบบ
  existingUsers.push(newUser);
  localStorage.setItem('appUsers', JSON.stringify(existingUsers));

  alert(`✅ สมัครสมาชิกสำเร็จ!\nชื่อ: ${regName.value}\nสถานะ: ${selectedRole.value === 'customer' ? 'ลูกค้า' : 'ช่าง'}\nกรุณาเข้าสู่ระบบ`);
  
  // สลับกลับไปหน้า Login 
  authMode.value = 'login';
  
  // เคลียร์ค่าฟอร์ม และเอาอีเมลมาใส่รอในช่อง Login ให้เลย
  username.value = regEmail.value; 
  password.value = '';
  regName.value = '';
  regEmail.value = '';
  regPassword.value = '';
  regConfirmPassword.value = '';
};

// --- 3. ระบบ Google Login ---
const handleGoogleSuccess = async (response) => {
  isLoggedIn.value = true;
  currentUser.value = {
    username: "Google User",
    role: selectedRole.value,
    picture: "https://cdn-icons-png.flaticon.com/512/2991/2991148.png"
  };
  
  const userRole = useCookie('userRole');
  userRole.value = selectedRole.value;
  navigateByRole(selectedRole.value);
};

const { login } = useTokenClient({ onSuccess: handleGoogleSuccess });

// --- 4. ระบบออกจากระบบ ---
const logout = () => {
  isLoggedIn.value = false;
  currentUser.value = null;
  useCookie('userRole').value = null;
  navigateTo('/');
};

const isAdmin = computed(() => currentUser.value?.role === 'admin');
provide('isAdmin', isAdmin);
</script>

<template>
  <div class="hp-app-container">
    <div v-if="!isLoggedIn" class="hp-auth-screen">
      <header class="hp-mini-header">
        <h1 class="hp-logo">FIX IT <span>LOCAL</span></h1>
      </header>
      
      <main class="hp-auth-body">
        <div class="hp-auth-card">
          <div class="hp-card-content">
            <h2 class="title">{{ authMode === 'login' ? 'เข้าสู่ระบบ' : 'สมัครสมาชิก' }}</h2>
            
            <div class="hp-role-selection">
              <div class="role-box" :class="{ active: selectedRole === 'customer' }" @click="selectedRole = 'customer'">
                <div class="icon">🙋‍♂️</div>
                <div class="text"><strong>ลูกค้า</strong></div>
              </div>
              <div class="role-box" :class="{ active: selectedRole === 'technician' }" @click="selectedRole = 'technician'">
                <div class="icon">🛠️</div>
                <div class="text"><strong>ช่าง</strong></div>
              </div>
            </div>

            <form v-if="authMode === 'login'" @submit.prevent="handleManualLogin" class="hp-form">
              <div class="input-group">
                <label>อีเมลที่ใช้ลงทะเบียน</label>
                <input v-model="username" type="email" placeholder="ระบุอีเมลของคุณ" required />
              </div>
              <div class="input-group">
                <label>รหัสผ่าน</label>
                <input v-model="password" type="password" placeholder="ระบุรหัสผ่าน" required />
              </div>
              <button type="submit" class="btn-login-blue">เข้าสู่ระบบ</button>
            </form>

            <form v-else @submit.prevent="handleRegister" class="hp-form">
              <div class="input-group">
                <label>ชื่อ-นามสกุล</label>
                <input v-model="regName" type="text" placeholder="ระบุชื่อ-นามสกุลของคุณ" required />
              </div>
              <div class="input-group">
                <label>อีเมล</label>
                <input v-model="regEmail" type="email" placeholder="ระบุอีเมล" required />
              </div>
              <div class="input-group">
                <label>ตั้งรหัสผ่าน</label>
                <input v-model="regPassword" type="password" placeholder="ตั้งรหัสผ่าน" required />
              </div>
              <div class="input-group">
                <label>ยืนยันรหัสผ่าน</label>
                <input v-model="regConfirmPassword" type="password" placeholder="ยืนยันรหัสผ่านอีกครั้ง" required />
              </div>
              <button type="submit" class="btn-login-blue">ยืนยันการสมัครสมาชิก</button>
            </form>

            <div class="divider"><span>หรือใช้งานด้วย</span></div>

            <button @click="login" type="button" class="hp-btn-google-outline">
              <img src="https://images.seeklogo.com/logo-png/61/1/google-2025-logo-png_seeklogo-618475.png" alt="Google Logo"/>
              Google Account
            </button>
            
            <p v-if="authMode === 'login'" class="register-link">
              ยังไม่มีบัญชี? <a href="#" @click.prevent="authMode = 'register'">สมัครสมาชิก</a>
            </p>
            <p v-else class="register-link">
              มีบัญชีอยู่แล้ว? <a href="#" @click.prevent="authMode = 'login'">เข้าสู่ระบบ</a>
            </p>
          </div>
        </div>
      </main>
    </div>

    <div v-else class="hp-full-layout">
      <nav class="hp-user-nav">
        <div class="container flex-between">
          <div class="user-info">
             <img :src="currentUser.picture" class="avatar" alt="User Avatar" />
             <span>สวัสดีคุณ <strong>{{ currentUser.username }}</strong> ({{ currentUser.role === 'customer' ? 'ลูกค้า' : 'ช่าง' }})</span>
          </div>
          <button @click="logout" class="btn-logout-minimal">ออกจากระบบ</button>
        </div>
      </nav>
      <NuxtPage />
    </div>
  </div>
</template>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Kanit:wght@300;400;600&display=swap');

.hp-app-container { font-family: 'Kanit', sans-serif; background: #f4f7fa; min-height: 100vh; }
.hp-mini-header { background: #003087; padding: 15px; text-align: center; border-bottom: 4px solid #ffc20e; }
.hp-logo { color: white; margin: 0; font-size: 26px; font-weight: 800; }
.hp-logo span { color: #ffc20e; }

.hp-auth-body { display: flex; justify-content: center; padding: 40px 20px; }
.hp-auth-card { background: white; width: 100%; max-width: 400px; border-radius: 8px; box-shadow: 0 4px 20px rgba(0,0,0,0.08); }
.hp-card-content { padding: 30px; }
.title { text-align: center; color: #333; margin-bottom: 25px; font-weight: 600; }

.hp-role-selection { display: flex; gap: 10px; margin-bottom: 25px; }
.role-box { 
  flex: 1; display: flex; align-items: center; justify-content: center; gap: 10px;
  padding: 10px; border: 1px solid #ddd; border-radius: 6px; cursor: pointer; transition: 0.2s;
}
.role-box.active { border-color: #003087; background: #f0f7ff; color: #003087; font-weight: 600; }

.hp-form { text-align: left; }
.input-group { margin-bottom: 15px; }
.input-group label { display: block; font-size: 14px; color: #666; margin-bottom: 5px; }
.input-group input { 
  width: 100%; padding: 12px; border: 1px solid #ccc; border-radius: 4px; 
  box-sizing: border-box; outline: none; font-size: 15px;
}
.input-group input:focus { border-color: #003087; }

.btn-login-blue { 
  width: 100%; background: #003087; color: white; border: none; padding: 14px; 
  border-radius: 4px; font-weight: 600; cursor: pointer; font-size: 16px; margin-top: 10px;
}

.divider { margin: 25px 0; position: relative; border-bottom: 1px solid #eee; text-align: center; }
.divider span { position: absolute; top: -10px; left: 50%; transform: translateX(-50%); background: white; padding: 0 10px; color: #999; font-size: 13px; }

.hp-btn-google-outline {
  width: 100%; background: white; border: 1px solid #ddd; padding: 12px; 
  border-radius: 4px; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 10px;
}
.hp-btn-google-outline img { width: 18px; }

.register-link { text-align: center; margin-top: 20px; font-size: 14px; color: #666; }
.register-link a { color: #003087; text-decoration: none; font-weight: 600; }

.hp-user-nav { background: #00266b; color: white; padding: 10px 0; }
.container { max-width: 1200px; margin: 0 auto; padding: 0 15px; }
.flex-between { display: flex; justify-content: space-between; align-items: center; }
.avatar { width: 28px; height: 28px; border-radius: 50%; vertical-align: middle; margin-right: 8px; }
.btn-logout-minimal { background: transparent; border: 1px solid #fff; color: white; padding: 4px 12px; border-radius: 4px; cursor: pointer; }
</style>