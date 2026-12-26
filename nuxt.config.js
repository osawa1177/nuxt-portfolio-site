import fs from "fs";
import path from "path";

const contentDir = path.resolve(__dirname, "content");

const getArticleRoutes = () => {
  const files = fs.readdirSync(contentDir);
  return files
    .filter((file) => file.endsWith(".md"))
    .map((file) => `/articles/${file.replace(".md", "")}`);
};

export default {
  ssr: false,
  target: "static",

  head: {
    title: "portfolio-site",
    htmlAttrs: { lang: "ja" },
    meta: [
      { charset: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { hid: "description", name: "description", content: "" },
    ],
    link: [
      { rel: "icon", type: "image/x-icon", href: "/favicon.ico" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Noto+Sans+JP:wght@400;700&display=swap",
      },
    ],
    script: [
      {
        src: 'https://www.googletagmanager.com/gtag/js?id=G-2QX64DJL5F',
        async: true
      },
      {
        hid: 'gtag-inline-script',
        innerHTML: `
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          gtag('js', new Date());
          gtag('config', 'G-2QX64DJL5F');
        `,
        type: 'text/javascript',
        charset: 'utf-8'
      }
    ],
    __dangerouslyDisableSanitizersByTagID: {
      'gtag-inline-script': ['innerHTML']
    }
  },

  css: [
    'highlight.js/styles/github-dark.css',
    '@/assets/scss/styles.scss'
  ],

  plugins: ['~/plugins/markdown-it.js'],
  components: true,

  modules: [
    '@nuxtjs/axios',
    '@nuxtjs/style-resources',
  ],

  storybook: {
    stories: ['~/components/**/*.stories.@(js|ts|mdx)'],
    addons: [
      '@storybook/addon-essentials',
      '@storybook/addon-links'
    ],
    viteFinal: (config) => config, // Storybook v7+ は vite を推奨（Nuxt 2でも互換あり）
    parameters: {
      backgrounds: {
        default: 'light',
        values: [
          { name: 'light', value: '#ffffff' },
          { name: 'dark', value: '#000000' },
        ],
      },
    }
  },

  styleResources: {
    scss: [
      "@/assets/scss/foundation/_variables.scss",
      "@/assets/scss/foundation/_mixin.scss",
    ],
  },

  // 開発時は Nuxt が、公開時は Firebase Functions が同じ API を動かす
  serverMiddleware: ["~/functions/contact.js"],

  // 送信先を表示中のサイト自身にする（未設定だと localhost:3000 になる）
  axios: {
    browserBaseURL: "/",
  },

  build: {
    transpile: ["gsap"],
    extend(config, { isDev, isClient }) {
      if (isDev && isClient) {
        config.node = { fs: "empty" };
      }

      // webpack 4 は markdown-it 14 の .mjs を扱えないため、単体ビルド版を使う
      config.resolve.alias['markdown-it$'] = 'markdown-it/dist/markdown-it.min.js';

      config.module.rules.push({
        test: /\.md$/,
        use: "raw-loader",
      });
    },
    loaders: {
      scss: {
        implementation: require('sass'),
        sassOptions: {
          quietDeps: true,
          outputStyle: 'compressed',
          logger: {
            warn: () => { },
            debug: () => { }
          }
        }
      }
    }
  },

  generate: {
    fallback: true,
    routes: getArticleRoutes(),
  }
};
