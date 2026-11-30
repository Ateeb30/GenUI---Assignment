import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base: './' keeps every asset URL relative, so the built app works from any folder or URL.
export default defineConfig({
  base: './',
  plugins: [react()],
  server: { port: 5173 },
  preview: { port: 4173 },
});
