/**
 * Copies @maily-to/core's compiled CSS to public/maily-editor.css so it is
 * served as a static asset by Next.js — bypassing the PostCSS pipeline entirely.
 *
 * WHY: @maily-to/core is built with Tailwind v4, whose CSS uses native
 * `@layer` directives (e.g. `#mly-editor { @layer base { ... } }`).
 * PowerVision runs Tailwind v3, whose PostCSS plugin intercepts ALL `@layer`
 * rules and errors with "no matching @tailwind base directive" when it
 * encounters v4-style layers. Importing the CSS via webpack (`import '*.css'`
 * or `await import('*.css')`) routes it through PostCSS → crash.
 * Serving from `public/` skips PostCSS entirely.
 *
 * Run automatically via `postinstall` in package.json after every `npm install`.
 */

import { copyFileSync, mkdirSync, existsSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const src = join(__dirname, '../node_modules/@maily-to/core/dist/index.css');
const destDir = join(__dirname, '../public');
const dest = join(destDir, 'maily-editor.css');

if (!existsSync(src)) {
  console.warn('⚠  copy-maily-css: source not found — @maily-to/core may not be installed yet.');
  process.exit(0);
}

mkdirSync(destDir, { recursive: true });
copyFileSync(src, dest);
console.log('✓  copy-maily-css: public/maily-editor.css updated from @maily-to/core/dist/index.css');
