import path from "path";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  define: {
    // Fix for Buffer not defined error in browser
    global: 'globalThis',
  },
  optimizeDeps: {
    esbuildOptions: {
      define: {
        global: 'globalThis',
      },
    },
  },
  build: {
    rollupOptions: {
      output: {
        // Only split Three.js - it's the largest and can be truly lazy loaded
        manualChunks(id) {
          // Three.js and related 3D libraries
          if (id.includes('three') || id.includes('@react-three')) {
            return 'three-vendor';
          }
          // Let Vite handle other chunks automatically
          return undefined;
        },
      },
    },
    chunkSizeWarningLimit: 1000,
  },
});
