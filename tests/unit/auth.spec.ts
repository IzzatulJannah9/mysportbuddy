import { describe, expect, test, vi, beforeEach } from 'vitest'
import { mount, flushPromises } from '@vue/test-utils'
import {
  isValidEmail,
  normalizeEmail,
  normalizePassword,
  getFirebaseAuthErrorMessage
} from '@/firebase'

const mockReplace = vi.fn()
const mockPush = vi.fn()
const mockCreateUser = vi.fn()
const mockUpdateProfile = vi.fn()
const mockSignIn = vi.fn()
const mockSendReset = vi.fn()
const mockToastPresent = vi.fn()

vi.mock('vue-router', () => ({
  useRouter: () => ({ replace: mockReplace, push: mockPush }),
  useRoute: () => ({ path: '/login' })
}))

vi.mock('@ionic/vue', () => ({
  IonPage: { template: '<div><slot /></div>' },
  IonContent: { template: '<div><slot /></div>' },
  onIonViewWillEnter: vi.fn(),
  onIonViewWillLeave: vi.fn(),
  toastController: {
    create: vi.fn(async () => ({ present: mockToastPresent }))
  }
}))

vi.mock('firebase/auth', () => ({
  browserLocalPersistence: {},
  indexedDBLocalPersistence: {},
  initializeAuth: vi.fn(() => ({})),
  getAuth: vi.fn(() => ({})),
  onAuthStateChanged: vi.fn(() => vi.fn()),
  createUserWithEmailAndPassword: (...args: unknown[]) => mockCreateUser(...args),
  updateProfile: (...args: unknown[]) => mockUpdateProfile(...args),
  signInWithEmailAndPassword: (...args: unknown[]) => mockSignIn(...args),
  sendPasswordResetEmail: (...args: unknown[]) => mockSendReset(...args)
}))

import RegisterPage from '@/views/Registerpage.vue'
import LoginPage from '@/views/LoginPage.vue'

describe('Auth helpers', () => {
  test('normalizes emails and passwords with mobile spaces/zero-width chars', () => {
    expect(normalizeEmail('  CitraAnandaPratiwi6@GMAIL.com\u200B ')).toBe('citraanandapratiwi6@gmail.com')
    expect(normalizePassword('citra12345\u00A0 ')).toBe('citra12345')
    expect(normalizePassword('\uFEFFcitra 12345\u200B')).toBe('citra 12345')
    expect(isValidEmail('citraanandapratiwi6@gmail.com')).toBe(true)
    expect(isValidEmail('invalid-email')).toBe(false)
  })

  test('maps Firebase auth error codes to clear Indonesian messages', () => {
    expect(getFirebaseAuthErrorMessage({ code: 'auth/invalid-credential' }, 'Gagal')).toContain(
      'Email atau password salah'
    )
    expect(getFirebaseAuthErrorMessage({ code: 'auth/internal-error' }, 'Gagal')).toContain(
      'gangguan pada layanan autentikasi'
    )
  })
})

describe('Registerpage.vue', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockCreateUser.mockResolvedValue({ user: { uid: 'u1' } })
    mockUpdateProfile.mockResolvedValue(undefined)
  })

  test('succeeds when password and confirmPassword match even with trailing spaces or uncommitted DOM input', async () => {
    const wrapper = mount(RegisterPage)
    const inputs = wrapper.findAll('input')

    await inputs[0].setValue('citra')
    await inputs[1].setValue('citraanandapratiwi6@gmail.com ')
    await inputs[2].setValue('citra12345 ')
    // Simulasi DOM input belum memicu v-model update karena komposisi IME Android
    ;(inputs[3].element as HTMLInputElement).value = 'citra12345'

    await wrapper.find('form').trigger('submit.prevent')
    await flushPromises()

    expect(wrapper.find('.error-banner').exists()).toBe(false)
    expect(mockCreateUser).toHaveBeenCalledWith(
      expect.anything(),
      'citraanandapratiwi6@gmail.com',
      'citra12345'
    )
    expect(mockReplace).toHaveBeenCalledWith('/home')
  })

  test('shows error when passwords genuinely differ', async () => {
    const wrapper = mount(RegisterPage)
    const inputs = wrapper.findAll('input')

    await inputs[0].setValue('citra')
    await inputs[1].setValue('citraanandapratiwi6@gmail.com')
    await inputs[2].setValue('citra12345')
    await inputs[3].setValue('citra99999')

    await wrapper.find('form').trigger('submit.prevent')
    await flushPromises()

    expect(wrapper.find('.error-banner').text()).toBe('Konfirmasi password tidak sama')
    expect(mockCreateUser).not.toHaveBeenCalled()
  })
})

describe('LoginPage.vue', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockSignIn.mockResolvedValue({ user: { uid: 'u1' } })
  })

  test('reads live DOM values and normalizes trailing spaces on login', async () => {
    const wrapper = mount(LoginPage)
    const inputs = wrapper.findAll('input')

    await inputs[0].setValue('CitraAnandaPratiwi6@gmail.com ')
    ;(inputs[1].element as HTMLInputElement).value = 'citra12345 '

    await wrapper.find('form').trigger('submit.prevent')
    await flushPromises()

    expect(wrapper.find('.error-banner').exists()).toBe(false)
    expect(mockSignIn).toHaveBeenCalledWith(
      expect.anything(),
      'citraanandapratiwi6@gmail.com',
      'citra12345'
    )
    expect(mockReplace).toHaveBeenCalledWith('/home')
  })
})
