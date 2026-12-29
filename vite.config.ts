import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
export default defineConfig({
 plugins:[react()],
 test:{dir:'tests'},
 base:'./',
 build:{rollupOptions:{output:{manualChunks:{
  react:['react','react-dom/client'],
  'festival-art':['./src/art/festival/index.ts']
 }}}}
})
