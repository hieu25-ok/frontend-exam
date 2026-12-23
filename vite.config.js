import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    // The backend folder has its own tests for node --test.
    include: ['src/**/*.test.jsx'],
  },
})
