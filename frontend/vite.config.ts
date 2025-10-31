import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    host: true, // bind 0.0.0.0
    port: 5173,
    strictPort: true,
    // Allow requests by Host header from Docker and local dev
    allowedHosts: ['frontend', 'localhost', '127.0.0.1'],
    // Public origin used by HMR client; override in Docker if needed
    origin: ((globalThis as any).process?.env?.VITE_PUBLIC_ORIGIN) || 'http://localhost:5173',
    hmr: {
      host: ((globalThis as any).process?.env?.VITE_HMR_HOST) || 'localhost',
      port: 5173,
      protocol: 'ws',
    },
    cors: {
      origin: ['http://frontend:5173', 'http://localhost:5173'],
      credentials: true,
    },
    // Proxy API calls to the backend service inside Docker
    proxy: {
      '/api': {
        target: 'http://backend:4000',
        changeOrigin: true,
      },
    },
  },
});
