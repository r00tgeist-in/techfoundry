import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { readFileSync } from 'node:fs'

export default defineConfig({
  plugins: [react(), {
    name: 'inline-heartbeat',
    // Keep the loader visible before JS or any external artwork downloads.
    transformIndexHtml(html) {
      const pulse = readFileSync(new URL('./src/assets/heartbeat.svg', import.meta.url), 'utf8')
      return html.replace('<!-- heartbeat -->', pulse)
    },
  }],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.endsWith('/three/build/three.core.js')) return 'three-core'
          if (id.includes('/node_modules/gsap/')) return 'motion'
        },
      },
    },
  },
})
