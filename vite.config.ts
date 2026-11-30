import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base './' => يعمل على GitHub Pages (مسار المستودع) وعلى النطاق المخصص دون تعديل.
export default defineConfig({
  base: './',
  plugins: [react()],
  build: { chunkSizeWarningLimit: 900 },
  test: { environment: 'node', include: ['tests/**/*.test.ts'] },
});
