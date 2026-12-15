import { defineConfig } from 'vite'
import path from 'path'
import { existsSync } from 'node:fs'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [
    // The React and Tailwind plugins are both required for Make, even if
    // Tailwind is not being actively used – do not remove them
    react(),
    tailwindcss(),
    {
      name: 'preview-static-pages',
      configurePreviewServer(server) {
        // Vite otherwise serves the homepage's SEO tags on extensionless requests.
        const out = path.resolve(server.config.root, server.config.build.outDir)
        server.middlewares.use((req, _res, next) => {
          const url = req.url ?? ''
          const pathname = url.split('?')[0]
          if ((req.method === 'GET' || req.method === 'HEAD') && !pathname.startsWith('/api/')
            && /^\/[a-z0-9-]+(?:\/[a-z0-9-]+)*$/i.test(pathname)
            && existsSync(path.join(out, pathname, 'index.html'))) {
            req.url = pathname + '/index.html' + url.slice(pathname.length)
          }
          next()
        })
      },
    },
  ],
  resolve: {
    alias: {
      // Alias @ to the src directory
      '@': path.resolve(__dirname, './src'),
    },
  },

  // File types to support raw imports. Never add .css, .tsx, or .ts files to this.
  assetsInclude: ['**/*.svg', '**/*.csv'],
  build: {
    manifest: true,
    rollupOptions: {
      input: {
        main: path.resolve(__dirname, 'index.html'),
        airport: path.resolve(__dirname, 'src/airportEntry.tsx'),
        ownCar: path.resolve(__dirname, 'src/ownCarEntry.tsx'),
        tripGuide: path.resolve(__dirname, 'src/tripGuideEntry.js'),
        tetOwner: path.resolve(__dirname, 'src/tetOwnerEntry.tsx'),
      },
    },
  },

  server: {
    port: 5174,
    proxy: {
      '/api': {
        target: process.env.VITE_API_PROXY_TARGET || 'https://www.carmatch.vn',
        changeOrigin: true,
      },
    },
  },
})
