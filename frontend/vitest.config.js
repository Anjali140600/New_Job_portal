// vitest.config.js
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: './src/setupTests.js',
    coverage: {
      reporter: ['text', 'json', 'html'],
    },
  },
});


// npm run test
//npm run test:ui
// https://m3investment-my.sharepoint.com/:w:/g/personal/intern_vs_merai_co/EdYKOWg_1kJGo9DM5Wtd4VwBq6xzHd-qJQCD2JeZ-W8UmQ?e=GO27PD