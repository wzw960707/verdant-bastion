import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  test: { dir: 'tests' },
  base: './',
  build: {
    rollupOptions: {
      output: {
        // Route chunks come from import(). Keep shared drawing helpers out of
        // feature-specific chunks so the home screen never preloads their art.
        onlyExplicitManualChunks: true,
        manualChunks(id) {
          if (/\/node_modules\/(react|react-dom|scheduler)\//.test(id)) return 'react'
          if (id.includes('/node_modules/lucide-react/')) return 'icons'
          if (/\/src\/game\/(content|grid|skills|reactions|rushSkill|rushExpansion|rushBosses|bossTactics|bosses|worlds|levels|relics)\.ts$/.test(id)) return 'game-data'
          if (id.includes('/src/art/bosses/')) return 'boss-art'
          if (id.includes('/src/art/festival/') && !id.endsWith('/brush.ts') && !id.endsWith('/evolution.ts')) return 'festival-art'
        },
      },
    },
  },
})
