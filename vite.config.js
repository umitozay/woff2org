import { defineConfig } from 'vite';
import { resolve } from 'path';

export default defineConfig({
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        ttfToWoff2: resolve(__dirname, 'ttf-to-woff2.html'),
        woff2ToTtf: resolve(__dirname, 'woff2-to-ttf.html'),
        otfToWoff2: resolve(__dirname, 'otf-to-woff2.html'),
        openWoff2: resolve(__dirname, 'open-woff2-file.html'),
      },
    },
    minify: 'terser',
    terserOptions: {
      compress: {
        drop_console: true,
        drop_debugger: true,
      },
    },
  },
});
