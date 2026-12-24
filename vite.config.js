import { fileURLToPath, URL } from 'node:url'
import base44 from "@base44/vite-plugin"
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  // Offline preview: no Base44 plugin, and static files come from the
  // gitignored local catalog instead of the real public directory.
  const offline = mode === 'offline'

  return {
    logLevel: 'error', // Suppress warnings, only show errors
    // Browser tests set this so servers running side by side don't share a cache.
    cacheDir: process.env.VITE_CACHE_DIR || 'node_modules/.vite',
    ...(offline && {
      publicDir: '.local-backup/public',
      build: { outDir: 'dist-offline' },
      resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
    }),
    plugins: [
      !offline && base44({
        // Support for legacy code that imports the base44 SDK with @/integrations, @/entities, etc.
        // can be removed if the code has been updated to use the new SDK imports from @base44/sdk
        legacySDKImports: process.env.BASE44_LEGACY_SDK_IMPORTS === 'true'
      }),
      react(),
    ],
  }
});
