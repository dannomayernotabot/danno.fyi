// Only for danno.fyi: builds this starter once per look as the live samples
// at /build/demo/<look>/. Run by scripts/build-demos.mjs.
import { resolve } from 'node:path';
import site from './vite.config.js';

const theme = process.env.SITE_THEME || 'midnight';

export default {
  ...site,
  root: import.meta.dirname,
  base: `/build/demo/${theme}/`,
  build: { ...site.build, outDir: resolve(import.meta.dirname, `../dist/build/demo/${theme}`), emptyOutDir: true },
};
