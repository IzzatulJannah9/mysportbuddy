import { createApp } from 'vue'
import App from './App.vue'
import router from './router'

import { IonicVue } from '@ionic/vue'
import { initDatabase } from './database/database'

import '@ionic/vue/css/core.css'
import '@ionic/vue/css/normalize.css'
import '@ionic/vue/css/structure.css'
import '@ionic/vue/css/typography.css'

import '@ionic/vue/css/padding.css'
import '@ionic/vue/css/float-elements.css'
import '@ionic/vue/css/text-alignment.css'
import '@ionic/vue/css/text-transformation.css'
import '@ionic/vue/css/flex-utils.css'
import '@ionic/vue/css/display.css'

import './theme/variables.css'

const app = createApp(App)

app.use(IonicVue)
app.use(router)

const start = async () => {
  await router.isReady()
  app.mount('#app')

  initDatabase()
    .then(() => {
      console.log('✅ IndexedDB SportBuddy siap digunakan')
    })
    .catch((error) => {
      console.error('❌ Inisialisasi database gagal:', error)
    })
}

start()
