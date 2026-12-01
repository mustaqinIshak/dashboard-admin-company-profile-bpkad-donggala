import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'path'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  //untuk mengatasi masalah CORS saat pengembangan, 
  // Anda dapat menambahkan konfigurasi proxy di bawah ini. 
  // Pastikan untuk menyesuaikan target dengan URL backend Anda.  
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost',
        changeOrigin: true,
        secure: false,
        cookieDomainRewrite: "localhost",
        followRedirects: true,
      },
    },
  },
})
