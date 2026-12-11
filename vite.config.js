import { defineConfig } from 'vite'
import { readFileSync, existsSync } from 'node:fs'
import { join, resolve } from 'node:path'

const root = import.meta.dirname
const routes = JSON.parse(readFileSync(join(root, 'routes.json'), 'utf8'))

// One HTML entry per route (multi-page app).
const input = Object.fromEntries(
  routes.map((r) => [r === '/' ? 'home' : r.slice(1), resolve(root, r === '/' ? 'index.html' : `${r.slice(1)}/index.html`)]),
)

// Dev only: serve /work as /work/index.html, like Vercel does in production.
const cleanUrls = {
  name: 'clean-urls',
  configureServer(server) {
    server.middlewares.use((req, _res, next) => {
      const [path, query = ''] = req.url.split('?')
      if (path !== '/' && !path.includes('.') && existsSync(join(root, path, 'index.html'))) {
        req.url = `${path.replace(/\/$/, '')}/index.html${query ? `?${query}` : ''}`
      }
      next()
    })
  },
}

// Every page: decide before first paint whether the intro reel plays (any full load except
// arrival through the page transition; the short cut if it already played this session), and
// paint a paper cover so the page never flashes first. If the script bundle never mounts the
// reel, the cover lifts itself after 8 s.
const PRELOAD_HEAD = `(function(){var d=document.documentElement,go=true,seen=false;try{go=!sessionStorage.getItem('evz-transition');seen=!!sessionStorage.getItem('evz-intro')}catch(e){}
if(!go)return;d.classList.add('is-preloading','pl-cover');if(seen)d.classList.add('pl-short');try{history.scrollRestoration='manual'}catch(e){}
setTimeout(function(){if(!window.__evzPreloader)d.classList.remove('is-preloading','pl-cover')},8000)})()`
const PRELOAD_CSS = `html.is-preloading{overflow:hidden}
html.pl-cover::after{content:"";position:fixed;inset:0;z-index:2147483646;background:#efece7}`
// Envizon brand layer (public/brand/envizon.css) goes last in <head> so it overrides the page CSS.
const BRAND = [
  ...['bricolage-grotesque', 'montserrat'].map((f) => ({
    tag: 'link',
    attrs: { rel: 'preload', href: `/brand/fonts/${f}-var-latin.woff2`, as: 'font', type: 'font/woff2', crossorigin: '' },
    injectTo: 'head',
  })),
  { tag: 'link', attrs: { rel: 'stylesheet', href: '/brand/envizon.css' }, injectTo: 'head' },
]
const brand = {
  name: 'brand-head',
  transformIndexHtml: {
    order: 'pre',
    handler(html, ctx) {
      if (ctx.path.startsWith('/design-system')) return BRAND // the docs page gets the brand, never the intro
      return {
        html,
        tags: [
          { tag: 'style', children: PRELOAD_CSS, injectTo: 'head-prepend' },
          { tag: 'script', children: PRELOAD_HEAD, injectTo: 'head-prepend' },
          ...BRAND,
        ],
      }
    },
  },
}

export default defineConfig({
  plugins: [cleanUrls, brand],
  // The design-system docs page is a separate entry.
  build: { rollupOptions: { input: { ...input, 'design-system': resolve(root, 'design-system/index.html') } } },
})
