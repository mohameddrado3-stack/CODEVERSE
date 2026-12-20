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
    // The bootstrap must parse even on old Android WebViews so React can render
    // the explicit update screen. The app itself still requires WebView 111+ for
    // CSS features such as color-mix(), enforced by src/lib/webview-check.ts.
    target: 'chrome74',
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
          // The data itself is JSON under content/; the module paths in src/data are
          // the loaders, so both sides of each pair go to the same chunk.
          const phases = ['one', 'two', 'three', 'four', 'five', 'six', 'seven']
          const phase = phases.find(name => path.endsWith('/src/data/curriculum-phase-' + name + '.ts') || path.endsWith('/content/curriculum/lessons/phase-' + name + '.json'))
          if (phase) return 'curriculum-' + phase
          if (['/src/data/language-curriculum.ts', '/src/data/lesson-packs.ts', '/src/data/advanced-lesson-packs.ts', '/content/curriculum/courses.json', '/content/curriculum/lessons/foundation.json', '/content/curriculum/lessons/packs.json', '/content/curriculum/lessons/advanced-packs.json'].some(suffix => path.endsWith(suffix))) return 'curriculum-foundation'
          if (['/src/data/assessment-bank.ts', '/src/data/full-assessment-bank.ts', '/content/questions/bank.json'].some(suffix => path.endsWith(suffix))) return 'assessment-data'
          if (path.endsWith('/src/data/course-library.ts') || path.endsWith('/content/curriculum/library.json')) return 'course-map'
          if (['/src/data/baccalaureate-curriculum.ts', '/src/data/baccalaureate-curriculum-extensions.ts', '/content/curriculum/baccalaureate/'].some(suffix => path.includes(suffix))) return 'baccalaureate-data'
          if (path.endsWith('/src/data/cyber-academy-curriculum.ts') || path.endsWith('/content/curriculum/cyber.json')) return 'cyber-data'
        },
      },
    },
  },
  plugins: [
    react(),
    {
      // The Content-Security-Policy is injected into the built HTML only. In dev, Vite serves
      // modules from its own server and needs inline scripts, so a policy there would break the
      // dev loop without telling us anything about the shipped app.
      name: 'codeverse-csp',
      apply: 'build',
      transformIndexHtml(html) {
        const policy = [
          "default-src 'self'",
          "base-uri 'self'",
          "object-src 'none'",
          "form-action 'none'",
          // wasm-unsafe-eval is for Pyodide; blob: is for the preview iframe and the workers
          // CodeMirror and the Python runtime start.
          "script-src 'self' 'wasm-unsafe-eval' blob:",
          "style-src 'self' 'unsafe-inline'",
          "img-src 'self' data: blob:",
          "font-src 'self' data:",
          "media-src 'self' blob:",
          "worker-src 'self' blob:",
          "frame-src 'self' blob: data:",
          "manifest-src 'self'",
          // The only network endpoint the app may reach: the assistant Worker. Everything else
          // the app needs is inside the build.
          "connect-src 'self' https://codeverse-ai-proxy.mohameddrado3.workers.dev",
        ].join('; ')
        return html.replace(
          '<meta charset="UTF-8" />',
          `<meta charset="UTF-8" />\n    <meta http-equiv="Content-Security-Policy" content="${policy}" />`,
        )
      },
    },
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
