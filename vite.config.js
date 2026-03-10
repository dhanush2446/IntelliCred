import base44 from "@base44/vite-plugin"
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  logLevel: 'info', // Changed to 'info' so you can actually see the URL in the terminal
  plugins: [
    /*base44({
      legacySDKImports: process.env.BASE44_LEGACY_SDK_IMPORTS === 'true',
      hmrNotifier: true,
      navigationNotifier: true,
      analyticsTracker: true,
      visualEditAgent: true
    }),*/
    react(),
  ],
  server: {
    port: 5174,       // Force port 5174
    strictPort: true, // If 5174 is busy, fail instead of switching to 5175
    host: true,       // Expose to local network
  },
});