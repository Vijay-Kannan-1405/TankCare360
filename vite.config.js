import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],

  build: {
    // Raise warning threshold — Ionic is inherently large
    chunkSizeWarningLimit: 600,

    rollupOptions: {
      output: {
        manualChunks(id) {
          // jsPDF into its own chunk (already lazy-imported)
          if (id.includes('node_modules/jspdf')) return 'pdf-vendor';
          // Everything else from node_modules → vendor
          if (id.includes('node_modules')) return 'vendor';
        },
      },
      // html2canvas is bundled by jsPDF but we never call it
      // Marking external prevents it from being included
      external: (id) => id.includes('html2canvas'),
    },

    // Minification
    minify: 'esbuild',
    target: 'es2020',

    // Source maps off for production
    sourcemap: false,
  },
})
