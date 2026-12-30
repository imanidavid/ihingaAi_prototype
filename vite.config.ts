import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig, type Plugin} from 'vite';

// The react plugin asks Vite to pre-bundle our JSX runtime. That would be a second copy of the translator,
// which never hears about a language change, so it is taken off that list again.
const oneTranslator: Plugin = {
  name: 'one-translator',
  enforce: 'post',
  config(config) {
    const deps = config.optimizeDeps;
    if (deps?.include) deps.include = deps.include.filter((id) => !id.includes('src/i18n'));
  },
};

export default defineConfig(() => {
  return {
    // Our own JSX runtime translates every text on its way to the page (src/i18n)
    plugins: [react({ jsxImportSource: '@/src/i18n' }), oneTranslator, tailwindcss()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
