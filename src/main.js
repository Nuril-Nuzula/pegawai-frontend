import { createApp } from 'vue'
import CoreuiVue from '@coreui/vue'
import CIcon from '@coreui/icons-vue'

import {
  cilMenu,
  cilSpeedometer,
  cilPeople,
  cilAccountLogout,
  cilUser,
  cilLockLocked,
} from '@coreui/icons'

import App from './App.vue'
import router from './router'

import '@coreui/coreui/dist/css/coreui.min.css'
import './style.css'

const iconsSet = {
  cilMenu,
  cilSpeedometer,
  cilPeople,
  cilAccountLogout,
  cilUser,
  cilLockLocked,
}

const app = createApp(App)

app.use(router)
app.use(CoreuiVue)
app.provide('icons', iconsSet)
app.component('CIcon', CIcon)

app.mount('#app')