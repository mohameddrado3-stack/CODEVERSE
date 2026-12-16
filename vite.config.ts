import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { viteStaticCopy } from 'vite-plugin-static-copy'

const pyodideDirectory = dirname(fileURLToPath(import.meta.resolve('pyodide')))

export default defineConfig({
  worker: { format: 'es' },
  optimizeDeps: { exclude: ['pyodide'] },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          const path = id.split(String.fromCharCode(92)).join('/')
          // React and its runtime get their own chunk. Without this they were pulled
          // into the editor chunk, so the entry had to download 595 kB of CodeMirror
          // before it could paint.
          if (path.includes('/node_modules/react/') || path.includes('/node_modules/react-dom/') || path.includes('/node_modules/scheduler/')) return 'react'
          if (path.includes('/node_modules/pdfjs-dist/')) return 'pdf-engine'
          if (path.includes('/node_modules/lucide-react/')) return 'icon-library'
          const phases = ['one', 'two', 'three', 'four', 'five', 'six', 'seven']
          const phase = phases.find(name => path.endsWith('/src/data/curriculum-phase-' + name + '.ts'))
          if (phase) return 'curriculum-' + phase
          if (['/src/data/language-curriculum.ts', '/src/data/lesson-packs.ts', '/src/data/advanced-lesson-packs.ts'].some(suffix => path.endsWith(suffix))) return 'curriculum-foundation'
          if (['/src/data/assessment-bank.ts', '/src/data/full-assessment-bank.ts'].some(suffix => path.endsWith(suffix))) return 'assessment-data'
          if (path.endsWith('/src/data/course-library.ts')) return 'course-map'
          if (path.endsWith('/src/data/baccalaureate-curriculum.ts') || path.endsWith('/src/data/baccalaureate-curriculum-extensions.ts')) return 'baccalaureate-data'
        },
      },
    },
  },
  plugins: [
    react(),
    viteStaticCopy({
      targets: [
        {
          src: join(pyodideDirectory, '*').replace(/\\/g, '/'),
          dest: 'assets/pyodide',
        },
        {
          // pdf.js needs these when a PDF's fonts are not embedded, which is the
          // case for the ministry book's Arabic body text.
          src: join(dirname(fileURLToPath(import.meta.resolve('pdfjs-dist/package.json'))), 'standard_fonts/*').replace(/\\/g, '/'),
          dest: 'assets/standard_fonts',
        },
      ],
    }),
  ],
})
