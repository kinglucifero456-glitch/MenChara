import { access, readFile, writeFile, cp, mkdir } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';

const manifest = JSON.parse(await readFile('package.json', 'utf8'));
if (manifest.name !== 'menchara-android') throw new Error('Exécutez ce script dans le dossier de compilation isolé.');
function npm(...args) {
  const result = spawnSync('npm', args, { stdio: 'inherit', env: process.env });
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error(`npm ${args.join(' ')} a échoué (code ${result.status}). Consultez le log dépendances.`);
}
let locked = false;
try { await access('package-lock.json'); locked = true; } catch (error) { if (error.code !== 'ENOENT') throw error; }
if (!locked) {
  console.warn('PREMIÈRE RÉSOLUTION : aucun verrou versionné ou mis en cache. Les versions directes sont fixes ; archivez le verrou produit pour figer les transitives.');
  npm('install', '--package-lock-only', '--include=dev', '--no-audit', '--no-fund');
}
const lockBytes = await readFile('package-lock.json');
const lock = JSON.parse(lockBytes.toString());
if (lock.lockfileVersion !== 3 || !lock.packages?.['']) throw new Error('Verrou npm v3 attendu.');
for (const group of ['dependencies', 'devDependencies']) {
  const expected = manifest[group] || {};
  const actual = lock.packages[''][group] || {};
  const names = new Set([...Object.keys(expected), ...Object.keys(actual)]);
  for (const name of names) {
    if (expected[name] !== actual[name]) throw new Error(`Verrou obsolète pour ${name}. Mettez à jour explicitement build/android-dependencies.lock.json ; aucun --force automatique.`);
  }
}
await mkdir('diagnostics', { recursive: true });
await cp('package-lock.json', 'diagnostics/android-dependencies.lock.json');
await writeFile('diagnostics/dependency-lock.json', JSON.stringify({
  source: locked ? 'existing-lock' : 'initial-resolution',
  sha256: createHash('sha256').update(lockBytes).digest('hex'),
  node: process.version,
  manifest: manifest.name
}, null, 2) + '\n');
// Installation toujours depuis le verrou, jamais de correction automatique des peers.
npm('ci', '--include=dev', '--no-audit', '--no-fund');
npm('ls', '--depth=0');
npm('ls', 'react', 'react-native', '--all');
