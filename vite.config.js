import { defineConfig } from 'vite'
export default defineConfig({
  base: './',
  build: {
    assetsInlineLimit: 3200000,
    chunkSizeWarningLimit: 8500,
    rollupOptions: { output: { inlineDynamicImports: true, entryFileNames: 'juego.js' } },
  },
})
