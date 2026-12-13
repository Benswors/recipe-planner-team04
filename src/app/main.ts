import { createApp } from 'vue'
import App from './App.vue'
import { registerProviders } from './providers'
import './styles/main.scss'

const app = createApp(App)

registerProviders(app)
app.mount('#app')
