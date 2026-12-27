import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { clickToSource } from '../dist/index.js'

export default defineConfig({
  plugins: [react(), clickToSource()],
})
