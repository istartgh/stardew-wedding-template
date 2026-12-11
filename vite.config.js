import { copyFileSync, mkdirSync } from 'node:fs'
import { resolve } from 'node:path'
import { defineConfig } from 'vite'

// /wedding/ is the link we hand out: it must be a real page, not a redirect,
// or link scrapers (WeChat especially) see nothing to preview.
function aliasShortLink() {
  return {
    name: 'alias-short-link',
    closeBundle() {
      const dist = resolve(import.meta.dirname, 'dist')
      mkdirSync(resolve(dist, 'wedding'), { recursive: true })
      copyFileSync(resolve(dist, 'index.html'), resolve(dist, 'wedding/index.html'))
    },
  }
}

export default defineConfig({
  plugins: [aliasShortLink()],
  build: {
    rollupOptions: {
      input: {
        main: resolve(import.meta.dirname, 'index.html'),
        invitation: resolve(import.meta.dirname, 'invitation/index.html'),
        admin: resolve(import.meta.dirname, 'admin/index.html'),
        gallery: resolve(import.meta.dirname, 'gallery/index.html'),
      },
    },
  },
})
