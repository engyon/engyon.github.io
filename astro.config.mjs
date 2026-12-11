import { defineConfig } from 'astro/config'
import mdx from '@astrojs/mdx'
import sitemap from '@astrojs/sitemap'
import vue from '@astrojs/vue'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  site: 'https://www.engyon.org',
  integrations: [mdx(), sitemap(), vue()],
  // The old React-Static placeholder shipped three stub routes that only said
  // "Coming soon". Keep the URLs alive by pointing them at the real docs.
  redirects: {
    '/docs/docs/': '/docs/',
    '/docs/source/': '/docs/',
    '/source/': '/docs/',
  },
  vite: {
    plugins: [tailwindcss()],
  },
})
