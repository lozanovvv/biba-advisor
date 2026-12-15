// by lozanovvv_
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Relative base so the build works on GitHub Pages and from any sub-path.
export default defineConfig({
  base: './',
  plugins: [react()],
})
