import './assets/main.css'

import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import Authlinks from './components/Authlinks.vue'

const app = createApp(App)

app.use(router)
app.component('AuthLinks', Authlinks)

app.mount('#app')
