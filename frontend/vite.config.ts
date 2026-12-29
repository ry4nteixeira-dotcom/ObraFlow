import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    // Mesma origem em desenvolvimento, como em produção (D-02)
    proxy: { '/api': 'http://localhost:8000' },
  },
})
