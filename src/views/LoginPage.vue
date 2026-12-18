<template>
  <ion-page>
    <ion-content :fullscreen="true">

      <div class="page">

        <!-- Decorative blobs -->
        <div class="blob blob-one"></div>
        <div class="blob blob-two"></div>
        <div class="blob blob-three"></div>

        <!-- Logo -->
        <div class="logo-section">
          <div class="logo">🏃‍♀️</div>
          <h1>SportBuddy</h1>
          <p>Your personal workout companion</p>
        </div>

        <!-- Card -->
        <div class="card">

          <h2>Welcome 👋</h2>
          <p class="subtitle">Login untuk melanjutkan perjalananmu</p>

          <form @submit.prevent="login" novalidate>

            <!-- Email -->
            <div class="input-group">
              <label>Email</label>
              <div class="input-box">
                <span class="icon">✉️</span>
                <input
                  ref="emailInput"
                  v-model="email"
                  type="email"
                  inputmode="email"
                  autocapitalize="none"
                  autocorrect="off"
                  spellcheck="false"
                  placeholder="Masukkan email"
                  autocomplete="email"
                  @input="clearError"
                />
              </div>
            </div>

            <!-- Password -->
            <div class="input-group">
              <label>Password</label>
              <div class="input-box">
                <span class="icon">🔒</span>
                <input
                  ref="passwordInput"
                  v-model="password"
                  :type="showPassword ? 'text' : 'password'"
                  autocapitalize="none"
                  autocorrect="off"
                  spellcheck="false"
                  placeholder="Masukkan password"
                  autocomplete="current-password"
                  @input="clearError"
                />
                <button
                  type="button"
                  class="eye"
                  :aria-label="showPassword ? 'Sembunyikan password' : 'Tampilkan password'"
                  @click="showPassword = !showPassword"
                >
                  {{ showPassword ? '🙈' : '👁️' }}
                </button>
              </div>
            </div>

            <div class="forgot">
              <span @click="forgotPassword">Lupa password?</span>
            </div>

            <div v-if="errorMessage" class="error-banner" role="alert">
              {{ errorMessage }}
            </div>

            <button type="submit" class="btn" :disabled="loading">
              {{ loading ? 'Memproses...' : 'Login' }}
              <span v-if="!loading" class="arrow">→</span>
            </button>

          </form>

          <div class="switch">
            <span>Belum punya akun?</span>
            <strong @click="router.push('/register')"> Daftar</strong>
          </div>

        </div>

        <p class="quote">“Small steps. Big progress. 💙”</p>

      </div>

    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">

import { ref } from 'vue'
import {
  IonPage,
  IonContent,
  toastController,
  onIonViewWillEnter,
  onIonViewWillLeave
} from '@ionic/vue'
import { useRoute, useRouter } from 'vue-router'
import {
  signInWithEmailAndPassword,
  sendPasswordResetEmail,
  onAuthStateChanged
} from 'firebase/auth'
import {
  auth,
  getFirebaseAuthErrorMessage,
  isValidEmail,
  normalizeEmail,
  normalizePassword
} from '../firebase'

const router = useRouter()
const route = useRoute()

const emailInput = ref<HTMLInputElement | null>(null)
const passwordInput = ref<HTMLInputElement | null>(null)

const email = ref('')
const password = ref('')
const showPassword = ref(false)
const loading = ref(false)
const errorMessage = ref('')

const showToast = async (message: string) => {
  const toast = await toastController.create({
    message,
    duration: 3500,
    position: 'top'
  })
  await toast.present()
}

const clearError = () => {
  if (errorMessage.value) {
    errorMessage.value = ''
  }
}

// Kalau sudah login, langsung ke home hanya saat halaman login aktif
let unsub: (() => void) | undefined

onIonViewWillEnter(() => {
  errorMessage.value = ''
  if (unsub) unsub()
  unsub = onAuthStateChanged(auth, (user) => {
    if (user && route.path === '/login' && !loading.value) {
      router.replace('/home')
    }
  })
})

onIonViewWillLeave(() => {
  if (unsub) {
    unsub()
    unsub = undefined
  }
})

const login = async () => {
  if (loading.value) return
  errorMessage.value = ''

  // Baca langsung dari DOM input agar teks yang masih dalam mode komposisi IME Android ikut terbaca
  const cleanEmail = normalizeEmail(emailInput.value?.value ?? email.value)
  const cleanPassword = normalizePassword(passwordInput.value?.value ?? password.value)

  email.value = cleanEmail
  password.value = cleanPassword

  if (!cleanEmail || !cleanPassword) {
    const msg = 'Email dan password harus diisi!'
    errorMessage.value = msg
    showToast(msg)
    return
  }

  if (!isValidEmail(cleanEmail)) {
    const msg = 'Format email tidak valid.'
    errorMessage.value = msg
    showToast(msg)
    return
  }

  loading.value = true

  try {
    await signInWithEmailAndPassword(auth, cleanEmail, cleanPassword)
    await router.replace('/home')
  } catch (e: any) {
    console.error('LOGIN ERROR:', e?.code, e?.message)
    const msg = getFirebaseAuthErrorMessage(e, 'Gagal login')
    errorMessage.value = msg
    showToast(msg)
  } finally {
    loading.value = false
  }

}

const forgotPassword = async () => {
  if (loading.value) return
  errorMessage.value = ''
  const cleanEmail = normalizeEmail(emailInput.value?.value ?? email.value)
  email.value = cleanEmail

  if (!cleanEmail) {
    const msg = 'Isi email dulu, lalu klik Lupa password'
    errorMessage.value = msg
    showToast(msg)
    return
  }

  if (!isValidEmail(cleanEmail)) {
    const msg = 'Format email tidak valid.'
    errorMessage.value = msg
    showToast(msg)
    return
  }

  loading.value = true

  try {
    await sendPasswordResetEmail(auth, cleanEmail)
    showToast('Link reset password dikirim ke email kamu (cek folder spam)')
  } catch (e: any) {
    console.error('RESET ERROR:', e?.code, e?.message)
    const msg = getFirebaseAuthErrorMessage(e, 'Gagal mengirim email reset')
    errorMessage.value = msg
    showToast(msg)
  } finally {
    loading.value = false
  }

}

</script>

<style scoped>

* {
  box-sizing: border-box;
}

.page {
  min-height: 100vh;
  position: relative;
  overflow: hidden;
  padding: 55px 24px 30px;
  background: linear-gradient(160deg, #e0f2fe 0%, #eff6ff 45%, #ffffff 100%);
}

/* BLOBS */

.blob {
  position: absolute;
  border-radius: 50%;
  pointer-events: none;
  filter: blur(2px);
}

.blob-one {
  width: 230px;
  height: 230px;
  top: -90px;
  right: -70px;
  background: radial-gradient(circle, rgba(37, 99, 235, 0.28), rgba(37, 99, 235, 0.04));
  animation: float 7s ease-in-out infinite;
}

.blob-two {
  width: 170px;
  height: 170px;
  bottom: 60px;
  left: -80px;
  background: radial-gradient(circle, rgba(14, 165, 233, 0.25), rgba(14, 165, 233, 0.03));
  animation: float 9s ease-in-out infinite reverse;
}

.blob-three {
  width: 90px;
  height: 90px;
  top: 38%;
  right: -30px;
  background: radial-gradient(circle, rgba(99, 102, 241, 0.22), rgba(99, 102, 241, 0.02));
  animation: float 6s ease-in-out infinite;
}

@keyframes float {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-16px); }
}

/* LOGO */

.logo-section {
  text-align: center;
  position: relative;
  z-index: 2;
  animation: fadeUp 0.6s ease both;
}

.logo {
  width: 82px;
  height: 82px;
  margin: auto;
  border-radius: 28px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 40px;
  background: linear-gradient(145deg, #3b82f6, #1d4ed8);
  box-shadow: 0 16px 34px rgba(37, 99, 235, 0.35);
}

.logo-section h1 {
  margin: 18px 0 5px;
  font-size: 31px;
  font-weight: 800;
  letter-spacing: -0.5px;
  background: linear-gradient(90deg, #1e3a8a, #2563eb, #0ea5e9);
  -webkit-background-clip: text;
  background-clip: text;
  -webkit-text-fill-color: transparent;
}

.logo-section p {
  margin: 0;
  color: #64748b;
  font-size: 13px;
}

/* CARD */

.card {
  position: relative;
  z-index: 2;
  margin-top: 36px;
  padding: 30px 22px 26px;
  background: rgba(255, 255, 255, 0.85);
  backdrop-filter: blur(12px);
  border: 1px solid rgba(255, 255, 255, 0.9);
  border-radius: 30px;
  box-shadow: 0 24px 60px rgba(30, 64, 175, 0.14);
  animation: fadeUp 0.7s ease 0.1s both;
}

.card h2 {
  margin: 0;
  color: #0f2a5c;
  font-size: 24px;
  font-weight: 800;
}

.subtitle {
  margin: 7px 0 26px;
  color: #94a3b8;
  font-size: 12.5px;
}

/* INPUT */

.input-group {
  margin-bottom: 17px;
}

.input-group label {
  display: block;
  margin-bottom: 8px;
  font-size: 12px;
  font-weight: 700;
  color: #334155;
}

.input-box {
  height: 54px;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 0 14px;
  background: #f1f5f9;
  border: 1.5px solid transparent;
  border-radius: 16px;
  transition: all 0.2s ease;
}

.input-box:focus-within {
  background: #ffffff;
  border-color: #3b82f6;
  box-shadow: 0 0 0 4px rgba(59, 130, 246, 0.15);
}

.icon {
  font-size: 16px;
}

.eye {
  font-size: 16px;
  cursor: pointer;
  user-select: none;
  background: transparent;
  border: none;
  padding: 4px;
  line-height: 1;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.input-box input {
  width: 100%;
  border: none;
  outline: none;
  background: transparent;
  font-size: 14px;
  color: #1e293b;
}

.input-box input::placeholder {
  color: #a6b2c3;
}

/* FORGOT */

.forgot {
  text-align: right;
  margin: 2px 0 22px;
  font-size: 12px;
  font-weight: 600;
  color: #2563eb;
}

.forgot span,
.switch strong {
  cursor: pointer;
}

.error-banner {
  margin-bottom: 14px;
  padding: 10px 14px;
  border-radius: 12px;
  background: #fef2f2;
  border: 1px solid #fecaca;
  color: #b91c1c;
  font-size: 12.5px;
  font-weight: 600;
  line-height: 1.4;
}

/* BUTTON */

.btn {
  width: 100%;
  height: 56px;
  border: none;
  border-radius: 18px;
  background: linear-gradient(135deg, #3b82f6 0%, #2563eb 50%, #1d4ed8 100%);
  color: #fff;
  font-size: 15px;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  cursor: pointer;
  box-shadow: 0 12px 26px rgba(37, 99, 235, 0.35);
  transition: transform 0.15s ease, box-shadow 0.15s ease;
}

.btn:active {
  transform: scale(0.98);
  box-shadow: 0 6px 14px rgba(37, 99, 235, 0.3);
}

.btn:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

.arrow {
  font-size: 20px;
}

/* SWITCH */

.switch {
  text-align: center;
  margin-top: 24px;
  font-size: 12px;
  color: #94a3b8;
}

.switch strong {
  color: #2563eb;
}

/* QUOTE */

.quote {
  position: relative;
  z-index: 2;
  text-align: center;
  margin-top: 28px;
  color: #94a3b8;
  font-size: 11.5px;
  font-style: italic;
}

@keyframes fadeUp {
  from { opacity: 0; transform: translateY(18px); }
  to { opacity: 1; transform: translateY(0); }
}

</style>