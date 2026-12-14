import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [
    react(),
    {
      name: 'vercel-build-process-exit',
      apply: 'build',
      closeBundle() {
        setTimeout(() => process.exit(0), 0)
      }
    }
  ],
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          'react-vendor': ['react', 'react-dom'],
          'firebase-app-vendor': ['firebase/app'],
          'firebase-auth-vendor': ['firebase/auth'],
          'firebase-firestore-vendor': ['firebase/firestore'],
          'icons-vendor': ['lucide-react']
        }
      }
    }
  }
})
