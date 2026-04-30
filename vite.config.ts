import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { fileURLToPath, URL } from 'node:url'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  server: {
    host: '127.0.0.1',
    proxy: {
      '/api': {
        target: 'http://192.168.137.2:8080',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, ''),
      },
    },
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes('node_modules')) {
            return;
          }

          const normalizedId = id.replace(/\\/g, '/');

          if (normalizedId.includes('/react-dom/') || normalizedId.includes('/react/')) {
            return 'vendor-react';
          }

          if (normalizedId.includes('/react-router') || normalizedId.includes('/@remix-run/')) {
            return 'vendor-router';
          }

          if (normalizedId.includes('/@ant-design/icons')) {
            return 'vendor-antd-icons';
          }

          if (normalizedId.includes('/@rc-component/') || normalizedId.includes('/rc-')) {
            return 'vendor-antd-rc';
          }

          if (normalizedId.includes('/antd/')) {
            return 'vendor-antd';
          }

          if (normalizedId.includes('/@ant-design/')) {
            return 'vendor-ant-design';
          }

          if (normalizedId.includes('/react-quill-new/') || normalizedId.includes('/quill/')) {
            return 'vendor-quill';
          }

          if (normalizedId.includes('/@reduxjs/') || normalizedId.includes('/react-redux/') || normalizedId.includes('/redux/')) {
            return 'vendor-redux';
          }

          if (normalizedId.includes('/axios/')) {
            return 'vendor-axios';
          }

          return 'vendor';
        },
      },
    },
  },
})
