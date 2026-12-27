import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'
import { clickToSource } from './dist/index.js'

export default defineConfig({
  plugins: [react(), clickToSource()],
  test: { environment: 'jsdom', include: ['test/**/*.test.tsx'] },
})
