import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
  ],

  resolve: {
    dedupe: ['react', 'react-dom'],
  },

  optimizeDeps: {
    include: [
      'react',
      'react-dom',
      'react-dom/client',
      'react-router-dom',
      '@reduxjs/toolkit',
      'react-redux',
      'motion/react',
      '@react-oauth/google',
      'lucide-react',
      'react-icons/io',
      'axios',
    ],
  },

  server: {
    host: '0.0.0.0',
    port: 5173,

    allowedHosts:[
      "broken-won-tension-lcd.trycloudflare.com"
    ],
    strictPort: true,
    proxy:{
      "/api" :{
        target: "http://localhost:5000",
        changeOrigin:true,
      },

    },
    hmr: {
      clientPort: 5173,
    },
    watch: {
      usePolling: true,
    },
  },
})