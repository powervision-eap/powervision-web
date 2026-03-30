/**
 * validate-dockerfile-postinstall.mjs
 *
 * Ensures that every local script referenced by the `postinstall` hook in
 * package.json has an explicit COPY instruction in Dockerfile.dev that
 * appears BEFORE the `RUN npm install` line.
 *
 * Why this matters: Dockerfile.dev installs dependencies before copying the
 * rest of the source tree, so postinstall scripts are not available unless
 * they are copied in advance.
 *
 * Run automatically via the pre-commit hook.
 */

import { readFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, '..');

// ── 1. Read postinstall command from package.json ───────────────────────────
const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
const postinstall = pkg?.scripts?.postinstall ?? '';

if (!postinstall) {
  console.log('✓  validate-dockerfile-postinstall: no postinstall script, nothing to check.');
  process.exit(0);
}

// Extract every token that looks like a local script path (scripts/…)
const scriptRefs = [...postinstall.matchAll(/scripts\/[\w.\-/]+/g)].map(m => m[0]);

if (scriptRefs.length === 0) {
  console.log('✓  validate-dockerfile-postinstall: postinstall has no local script references.');
  process.exit(0);
}

// ── 2. Parse Dockerfile.dev ─────────────────────────────────────────────────
const dockerfilePath = join(root, 'Dockerfile.dev');
let dockerfileContent;
try {
  dockerfileContent = readFileSync(dockerfilePath, 'utf8');
} catch {
  console.error('✗  validate-dockerfile-postinstall: Dockerfile.dev not found.');
  process.exit(1);
}

const lines = dockerfileContent.split('\n');
const npmInstallIndex = lines.findIndex(l => /^\s*RUN\s+npm\s+install/.test(l));

if (npmInstallIndex === -1) {
  // No npm install in Dockerfile — nothing to validate.
  console.log('✓  validate-dockerfile-postinstall: no RUN npm install found in Dockerfile.dev, skipping.');
  process.exit(0);
}

const linesBeforeInstall = lines.slice(0, npmInstallIndex).join('\n');

// ── 3. Verify each referenced script has a COPY before RUN npm install ──────
let failed = false;

for (const scriptRef of scriptRefs) {
  // Match any COPY instruction that includes this script path
  const pattern = new RegExp(`^\\s*COPY\\b[^\\n]*${scriptRef.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`, 'm');
  if (!pattern.test(linesBeforeInstall)) {
    console.error(
      `✗  validate-dockerfile-postinstall: "${scriptRef}" is used in postinstall but has no COPY in Dockerfile.dev before RUN npm install.\n` +
      `   Add this line before RUN npm install:\n` +
      `     COPY ${scriptRef} ./${scriptRef}`
    );
    failed = true;
  }
}

if (failed) {
  process.exit(1);
}

console.log('✓  validate-dockerfile-postinstall: all postinstall scripts are copied in Dockerfile.dev before npm install.');
