import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ command }) => ({
  base: command === 'build' ? '/AGATECH/' : '/',
  plugins: [react()],
  server: {
    proxy: {
      '/api': 'http://localhost:4174',
    },
  },
  preview: {
    proxy: {
      '/api': 'http://localhost:4174',
    },
  },
}));