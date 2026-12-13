import { createApp } from 'vue'
import App from './App.vue'
import { registerProviders } from './providers'
import '@fontsource/cormorant-garamond/latin-400.css'
import '@fontsource/hind-vadodara/latin-400.css'
import '@fontsource/hind-vadodara/latin-600.css'
import './styles/main.scss'

const app = createApp(App)

registerProviders(app)
app.mount('#app')
