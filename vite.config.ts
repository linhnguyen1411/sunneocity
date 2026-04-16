import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig, loadEnv} from 'vite';

export default defineConfig(({mode}) => {
  const env = loadEnv(mode, '.', '');
  const apiPort = env.PORT || '3001';
  const apiOrigin = `http://127.0.0.1:${apiPort}`;
  return {
    plugins: [react(), tailwindcss()],
    define: {
      'process.env.GEMINI_API_KEY': JSON.stringify(env.GEMINI_API_KEY),
    },
    resolve: {
      alias: {
        '@': path.resolve(__dirname, './src'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modifyâfile watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      proxy: {
        '/api': {
          target: apiOrigin,
          changeOrigin: true,
          /** Cookie phiên admin qua proxy tới API */
          cookieDomainRewrite: '',
          cookiePathRewrite: '/',
        },
      },
    },
    preview: {
      proxy: {
        '/api': {
          target: apiOrigin,
          changeOrigin: true,
          /** Cookie phiên admin qua proxy tới API */
          cookieDomainRewrite: '',
          cookiePathRewrite: '/',
        },
      },
    },
  };
});
