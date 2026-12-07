import process from 'node:process'
import { pwa } from './app/config/pwa'
import { appDescription } from './app/constants/index'

export default defineNuxtConfig({
  // Keep build artifacts outside node_modules. Package-manager cache cleanup
  // during deployment must not remove the client manifest mid-build.

  modules: [
    '@vueuse/nuxt',
    '@unocss/nuxt',
    '@pinia/nuxt',
    '@nuxtjs/color-mode',
    '@vite-pwa/nuxt',
    '@nuxt/eslint',
  ],

  ssr: true,

  devtools: {
    enabled: true,
  },

  app: {
    head: {
      htmlAttrs: {
        lang: 'zh-CN',
      },
      viewport: 'width=device-width,initial-scale=1',
      link: [
        { rel: 'icon', href: '/favicon.ico', sizes: 'any' },
        { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' },
      ],
      meta: [
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { name: 'description', content: appDescription },
        { name: 'baidu-site-verification', content: 'codeva-tHZa8jfI8m' },
        { name: 'apple-mobile-web-app-status-bar-style', content: 'black-translucent' },
        { name: 'theme-color', media: '(prefers-color-scheme: light)', content: 'white' },
        { name: 'theme-color', media: '(prefers-color-scheme: dark)', content: '#222222' },
      ],
    },
  },
  css: [
    '@unocss/reset/tailwind.css',
    '~/styles/main.css',
  ],

  colorMode: {
    classSuffix: '',
  },

  runtimeConfig: {
    public: {
      siteName: process.env.NUXT_PUBLIC_SITE_NAME || '中测易聘',
      apiBaseUrl: process.env.NUXT_PUBLIC_API_BASE_URL || '',
      imBaseUrl: process.env.NUXT_IM_BASE_URL || process.env.NUXT_PUBLIC_IM_BASE_URL || '',
      useMock: process.env.NUXT_PUBLIC_USE_MOCK || 'true',
      amapKey: process.env.NUXT_PUBLIC_AMAP_KEY || '',
      cnzzKey: process.env.NUXT_PUBLIC_CNZZ_KEY || '',
      campusManagerEnabled: process.env.NUXT_PUBLIC_CAMPUS_MANAGER_ENABLED || 'true',
      dynamicRender: process.env.NUXT_DYNAMIC_RENDER || 'false',
    },
  },
  // Keep production build artifacts out of `.nuxt`. Reusing that directory lets
  // `nuxt build` overwrite a running dev server's Nitro bundle and breaks
  // Nuxt's internal package aliases (for example #internal/nuxt/paths).
  // `nuxt prepare` and `nuxt typecheck` also default NODE_ENV to production,
  // but ESLint and tsconfig read the files those commands write into `.nuxt`,
  // so this follows the command instead of NODE_ENV.
  buildDir: process.argv.includes('build') || process.argv.includes('generate')
    ? '.nuxt-build'
    : '.nuxt',

  // Private screens stay crawlable so this header is seen. `Allow: /` in
  // robots.txt does not override X-Robots-Tag.
  routeRules: {
    '/login': { headers: { 'X-Robots-Tag': 'noindex, nofollow' } },
    '/login/**': { headers: { 'X-Robots-Tag': 'noindex, nofollow' } },
    '/identity': { headers: { 'X-Robots-Tag': 'noindex, nofollow' } },
    '/identity/**': { headers: { 'X-Robots-Tag': 'noindex, nofollow' } },
    '/resume': { headers: { 'X-Robots-Tag': 'noindex, nofollow' } },
    '/resume/**': { headers: { 'X-Robots-Tag': 'noindex, nofollow' } },
    '/base_info/jobseeker': { headers: { 'X-Robots-Tag': 'noindex, nofollow' } },
    '/base_info/jobseeker/**': { headers: { 'X-Robots-Tag': 'noindex, nofollow' } },
    '/employer': { headers: { 'X-Robots-Tag': 'noindex, nofollow' } },
    '/employer/**': { headers: { 'X-Robots-Tag': 'noindex, nofollow' } },
  },

  devServer: {
    host: '127.0.0.1',
    port: 3000,
  },

  future: {
    compatibilityVersion: 4,
  },

  experimental: {
    // when using generate, payload js assets included in sw precache manifest
    // but missing on offline, disabling extraction it until fixed
    payloadExtraction: false,
    renderJsonPayloads: true,
    typedPages: true,
  },

  compatibilityDate: '2024-08-14',

  nitro: {
    esbuild: {
      options: {
        target: 'esnext',
      },
    },

  },

  vite: {
    server: {
      allowedHosts: ['local-web.zcyp.com'],
    },
  },

  eslint: {
    config: {
      standalone: false,
      nuxt: {
        sortConfigKeys: true,
      },
    },
  },

  pwa,
})
