import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 3000,
    proxy: {
      '/api/auth': {
        target: 'http://localhost:4001',
        changeOrigin: true,
      },
      '/api/products': {
        target: 'http://localhost:4002',
        changeOrigin: true,
      },
      '/api/categories': {
        target: 'http://localhost:4002',
        changeOrigin: true,
      },
      '/api/brands': {
        target: 'http://localhost:4002',
        changeOrigin: true,
      },
      '/api/variants': {
        target: 'http://localhost:4002',
        changeOrigin: true,
      },
      '/api/warehouses': {
        target: 'http://localhost:4003',
        changeOrigin: true,
      },
    },
  },
});
