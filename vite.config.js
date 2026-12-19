import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Output goes to "build" so the existing Vercel project settings keep working.
export default defineConfig({
  plugins: [react()],
  build: { outDir: 'build' },
});
