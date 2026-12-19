import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// In development the PHP API runs on http://localhost:8000 (php -S localhost:8000 from /backend).
// Requests to /api and /media are proxied there, so the session cookie stays same-origin.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': 'http://localhost:8000',
      '/media': 'http://localhost:8000',
    },
  },
});
