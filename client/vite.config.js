import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    // Lets the Cloudflare tunnel reach the dev server
    allowedHosts: ['.trycloudflare.com'],
    proxy: {
      '/api': 'http://localhost:5000',
    },
  },
})
