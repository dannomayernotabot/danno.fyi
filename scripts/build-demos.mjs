// Builds the starter once per look for the samples on /build.
import { build } from 'vite';
import { THEMES } from '../demo-site/src/shared.js';

for (const theme of THEMES) {
  process.env.SITE_THEME = theme;
  await build({ configFile: new URL('../demo-site/vite.demo.config.js', import.meta.url).pathname, logLevel: 'warn' });
  console.log(`built demo: ${theme}`);
}
