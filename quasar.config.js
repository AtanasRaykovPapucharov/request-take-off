import { defineConfig } from '#q-app'

// `npm run build:compact` puts all code in one script and one stylesheet, with fixed file names.
const compact = !!process.env.COMPACT

export default defineConfig(() => ({
  boot: ['gbh', 'i18n'],
  css: ['app.scss'],
  build: {
    // <gbh-hub-link> е custom element от gamebookhub.com/embed/hub-link.js
    viteVuePluginOptions: {
      template: { compilerOptions: { isCustomElement: (tag) => tag.startsWith('gbh-') } }
    },
    vueRouterMode: 'hash',
    publicPath: './',
    distDir: compact ? 'dist/compact' : undefined,
    extendViteConf (conf) {
      if (!compact) return
      conf.build.cssCodeSplit = false
      conf.build.rolldownOptions = { ...conf.build.rolldownOptions, output: { codeSplitting: false, entryFileNames: 'app.js', assetFileNames: (a) => /\.css$/.test(a.names?.[0] || '') ? 'app.css' : 'fonts/[name][extname]' } }
    }
  },
  devServer: { open: true },
  framework: {
    iconSet: 'svg-material-symbols-rounded',
    lang: 'bg',
    config: {},
    plugins: ['Dialog', 'Notify', 'Dark']
  },
  animations: [],
  pwa: { workboxMode: 'GenerateSW' },
  capacitor: { hideSplashscreen: true }
}))
