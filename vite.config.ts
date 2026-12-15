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
          if (path.includes('/node_modules/pdfjs-dist/')) return 'pdf-engine'
          if (path.includes('/node_modules/@codemirror/') || path.includes('/node_modules/@uiw/react-codemirror/') || path.includes('/node_modules/@lezer/')) return 'code-editor'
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
