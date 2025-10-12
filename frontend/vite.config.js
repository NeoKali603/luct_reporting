import { defineConfig } from 'vite'

export default defineConfig({
  root: '.',
  build: {
    outDir: 'dist',
    emptyOutDir: true
  },
  server: {
    port: process.env.PORT || 5173
  },
  preview: {
    port: process.env.PORT || 4173
  }
})