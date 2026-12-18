import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig, loadEnv} from 'vite';
import { siteOutput } from './scripts/site-output';

export default defineConfig(({mode}) => {
  const env = loadEnv(mode, '.', '');
  // Vite uses BASE_URL to resolve assets and router basename.
  // When deploying to GitHub Pages under a repo, set VITE_BASE to "/your-repo-name/".
  const basePath = (env.VITE_BASE || '/').replace(/^\/+|\/+$/g, '');
  const base = basePath ? `/${basePath}/` : '/';

  return {
    base,
    plugins: [react(), tailwindcss(), siteOutput(base, env.VITE_SITE_URL)],
    define: {
      'process.env.GEMINI_API_KEY': JSON.stringify(env.GEMINI_API_KEY),
    },
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
    },
  };
});
