import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
export default defineConfig({
  plugins: [react()],
  server: { watch: { ignored: ['**/outputs/**', '**/work/**'] } },
  // The interactive three.js scene is lazy-loaded into its own bundle.
  build: { chunkSizeWarningLimit: 1000 },
});
