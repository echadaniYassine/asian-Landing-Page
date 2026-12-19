import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// Output goes to "build" so the existing Vercel project settings keep working.
export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: { outDir: 'build' },
  test: {
    environment: 'jsdom',
    setupFiles: './src/test/setup.js',
  },
});
