import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { readFileSync } from 'fs';

export default defineConfig({
  plugins: [react()],
  server: {
    host: '0.0.0.0',
    port: 5173,
    https: {
      key: readFileSync(new URL('./certs/key.pem', import.meta.url)),
      cert: readFileSync(new URL('./certs/cert.pem', import.meta.url)),
    },
    proxy: {
      '/api': { target: 'http://localhost:5002', changeOrigin: true },
      '/uploads': { target: 'http://localhost:5002', changeOrigin: true },
    },
  },
});
