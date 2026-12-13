import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import process from 'node:process';
import { URL, fileURLToPath } from 'node:url';

import VueI18n from '@intlify/unplugin-vue-i18n/vite';
import vue from '@vitejs/plugin-vue';
import vueJsx from '@vitejs/plugin-vue-jsx';
import Unocss from 'unocss/vite';
import AutoImport from 'unplugin-auto-import/vite';
import IconsResolver from 'unplugin-icons/resolver';
import Icons from 'unplugin-icons/vite';
import { NaiveUiResolver } from 'unplugin-vue-components/resolvers';
import Components from 'unplugin-vue-components/vite';
import type { Plugin } from 'vite';
import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';
import markdown from 'vite-plugin-vue-markdown';
import svgLoader from 'vite-svg-loader';
import { configDefaults } from 'vitest/config';

const baseUrl = process.env.BASE_URL ?? '/';

// Vite 4 types parse() as a generic AcornNode. Describe the fields we use.
interface IconImport {
  type: 'ImportDeclaration'
  start: number
  end: number
  source: { value: string }
  specifiers: Array<
    | { type: 'ImportSpecifier'; local: { name: string }; imported: { type: string; name: string } }
    | { type: 'ImportDefaultSpecifier' | 'ImportNamespaceSpecifier' }
  >
}

// These three package barrels re-export ~18,000 modules. Rewrite only named
// imports with a matching file; leave namespace and unusual exports intact.
function directIconImports(): Plugin {
  const paths: Record<string, (name: string) => string> = {
    '@tabler/icons-vue': name => `@tabler/icons-vue/dist/esm/icons/${name}.mjs`,
    '@vicons/tabler': name => `@vicons/tabler/es/${name}.js`,
    '@vicons/material': name => `@vicons/material/es/${name}.js`,
  };
  return {
    name: 'starforge-direct-icons',
    apply: 'build',
    enforce: 'post',
    transform(code, id) {
      if (!id.includes('/src/') || id.includes('/node_modules/') || !Object.keys(paths).some(pkg => code.includes(pkg))) {
        return null;
      }
      const program = this.parse(code) as unknown as { body: Array<{ type: string }> };
      const imports = program.body.filter((n): n is IconImport => n.type === 'ImportDeclaration');
      let output = code;
      for (const node of imports.reverse()) {
        const pathFor = Object.keys(paths).includes(node.source.value) ? paths[node.source.value] : undefined;
        if (!pathFor || !node.specifiers.length) {
          continue;
        }
        const lines = node.specifiers.map((spec) => {
          if (spec.type !== 'ImportSpecifier' || spec.imported.type !== 'Identifier') {
            return null;
          }
          const path = pathFor(spec.imported.name);
          if (!existsSync(resolve(__dirname, 'node_modules', path))) {
            return null;
          }
          return `import ${spec.local.name} from '${path}';`;
        });
        if (!lines.includes(null)) {
          const { start, end } = node;
          output = output.slice(0, start) + lines.join('\n') + output.slice(end);
        }
      }
      return output === code ? null : { code: output, map: null };
    },
  };
}

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    directIconImports(),
    VueI18n({
      runtimeOnly: true,
      jitCompilation: true,
      compositionOnly: true,
      fullInstall: true,
      strictMessage: false,
      include: [
        resolve(__dirname, 'locales/**'),
      ],
    }),
    AutoImport({
      imports: [
        'vue',
        'vue-router',
        '@vueuse/core',
        'vue-i18n',
        {
          'naive-ui': ['useDialog', 'useMessage', 'useNotification', 'useLoadingBar'],
        },
      ],
      vueTemplate: true,
      eslintrc: {
        enabled: true,
      },
    }),
    Icons({ compiler: 'vue3' }),
    vue({
      include: [/\.vue$/, /\.md$/],
    }),
    vueJsx(),
    markdown(),
    svgLoader(),
    VitePWA({
      injectRegister: false,
      strategies: 'generateSW',
      includeAssets: ['images/nova-*.svg', 'starforge-cap-v2.svg', 'apple-touch-icon.png', 'favicon.ico'],
      workbox: {
        skipWaiting: false,
        clientsClaim: true,
        // Keep production Workbox in one script, so upgrades cannot mix runtimes.
        inlineWorkboxRuntime: true,
        navigateFallbackDenylist: [/^\/api\/site-links\.json(?:\?|$)/],
        globPatterns: ['**/*.{html,js,css,ttf}'],
        maximumFileSizeToCacheInBytes: 2 * 1024 * 1024,
      },
      manifest: {
        name: 'IT Tools · 星轨工坊',
        short_name: 'IT Tools',
        description: '在浏览器中处理代码、数据和文本的开发者工具箱。',
        display: 'standalone',
        lang: 'zh-CN',
        start_url: baseUrl,
        orientation: 'any',
        theme_color: '#096977',
        background_color: '#f1f6fa',
        icons: [
          {
            src: '/starforge-conductor-v2.svg',
            type: 'image/svg+xml',
            sizes: 'any',
          },
          {
            src: '/starforge-conductor-v2-16.png',
            type: 'image/png',
            sizes: '16x16',
          },
          {
            src: '/starforge-conductor-v2-32.png',
            type: 'image/png',
            sizes: '32x32',
          },
          {
            src: '/starforge-conductor-v2-192.png',
            sizes: '192x192',
            type: 'image/png',
          },
          {
            src: '/starforge-conductor-v2-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any',
          },
          {
            src: '/starforge-conductor-v2-maskable-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
    }),
    Components({
      dirs: ['src/'],
      extensions: ['vue', 'md'],
      include: [/\.vue$/, /\.vue\?vue/, /\.md$/],
      resolvers: [NaiveUiResolver(), IconsResolver({ prefix: 'icon' })],
    }),
    Unocss(),
  ],
  base: baseUrl,
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  define: {
    'import.meta.env.PACKAGE_VERSION': JSON.stringify(process.env.npm_package_version ?? '0.0.0'),
    'import.meta.env.COMMIT_SHA': JSON.stringify(process.env.WORKERS_CI_COMMIT_SHA ?? ''),
  },
  test: {
    exclude: [...configDefaults.exclude, '**/*.e2e.spec.ts'],
  },
  build: {
    target: 'esnext',
    reportCompressedSize: false,
    rollupOptions: {
      output: {
        manualChunks(id) {
          // Keep the optional 3 MiB vendor database out of the MAC tool shell.
          if (id.replaceAll('\\', '/').includes('/node_modules/oui-data/')) {
            return 'oui-vendors';
          }
        },
      },
    },
  },
});
