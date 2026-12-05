import { cp, mkdir, readFile, writeFile, access, rm } from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const destination = path.resolve(process.argv[2] || path.join(os.tmpdir(), 'menchara-android-build'));
const relative = path.relative(root, destination);
if (!relative.startsWith('..' + path.sep) && !path.isAbsolute(relative)) {
  throw new Error('Le dossier de compilation doit être extérieur au dépôt. Le manifeste OnSpace reste intact.');
}
if (path.basename(destination) !== 'menchara-android-build') {
  throw new Error('Utilisez un dossier temporaire nommé menchara-android-build.');
}
try {
  await access(destination);
  await access(path.join(destination, '.menchara-build'));
  await rm(destination, { recursive: true });
} catch (error) {
  if (error.code !== 'ENOENT') throw error;
  try {
    await access(destination);
    throw new Error('Le dossier existe sans marqueur MenChara : suppression refusée.');
  } catch (check) { if (check.code !== 'ENOENT') throw check; }
}
await mkdir(destination, { recursive: true });
await writeFile(path.join(destination, '.menchara-build'), 'Espace de compilation jetable MenChara\n');
for (const folder of ['app', 'components', 'constants', 'contexts', 'hooks', 'services', 'assets']) {
  await cp(path.join(root, folder), path.join(destination, folder), { recursive: true });
}
// MenChara utilise seulement les alertes du template, pas les services de compte/cloud.
await mkdir(path.join(destination, 'template'), { recursive: true });
await cp(path.join(root, 'template/ui'), path.join(destination, 'template/ui'), { recursive: true });
await writeFile(path.join(destination, 'template/index.ts'), "export { AlertProvider, useAlert } from './ui';\nexport type { AlertButton, AlertState } from './ui';\n");
await mkdir(path.join(destination, 'scripts'), { recursive: true });
for (const file of ['prepare-media.mjs', 'configure-release.mjs', 'test-core.ts', 'audit-android-build.mjs', 'install-android-dependencies.mjs', 'verify-apk.mjs']) {
  await cp(path.join(root, 'scripts', file), path.join(destination, 'scripts', file));
}
const profile = JSON.parse(await readFile(path.join(root, 'build/android-profile.json'), 'utf8'));
for (const [name, version] of Object.entries({ ...profile.dependencies, ...profile.devDependencies })) {
  if (!/^\d+\.\d+\.\d+$/.test(version)) throw new Error(`Version non figée : ${name} (${version}).`);
}
await writeFile(path.join(destination, 'package.json'), JSON.stringify(profile, null, 2) + '\n');
try {
  await cp(path.join(root, 'build/android-dependencies.lock.json'), path.join(destination, 'package-lock.json'));
  console.log('Verrou de dépendances versionné copié.');
} catch (error) { if (error.code !== 'ENOENT') throw error; }
const configuration = JSON.parse(await readFile(path.join(root, 'app.json'), 'utf8'));
if (configuration.expo?.android?.package !== 'menchara.irl') throw new Error('Identité Android inattendue.');
await writeFile(path.join(destination, 'app.json'), JSON.stringify(configuration, null, 2) + '\n');
// Config autonome : JSON statique, sans imports privilégiés ni module TypeScript dynamique.
await writeFile(path.join(destination, 'app.config.js'), `const media = require('./constants/mediaConfig.json');
module.exports = ({ config }) => ({
  ...config,
  ...(media.hasLocalLogo ? { icon: './assets/media/mencharajpg.jpg' } : {}),
  android: {
    ...config.android,
    allowBackup: false,
    ...(media.hasLocalLogo ? { adaptiveIcon: { foregroundImage: './assets/media/mencharajpg.jpg', backgroundColor: '#101011' } } : {})
  },
  plugins: [
    ...(config.plugins || []).filter(plugin => (Array.isArray(plugin) ? plugin[0] : plugin) !== 'expo-build-properties'),
    ['expo-build-properties', { android: { compileSdkVersion: 35, targetSdkVersion: 35, minSdkVersion: 24, buildToolsVersion: '35.0.0' } }]
  ]
});
`);
await writeFile(path.join(destination, 'babel.config.js'), "module.exports = function(api) { api.cache(true); return { presets: ['babel-preset-expo'] }; };\n");
await writeFile(path.join(destination, 'tsconfig.json'), JSON.stringify({
  extends: 'expo/tsconfig.base',
  compilerOptions: { strict: true, noEmit: true, resolveJsonModule: true, baseUrl: '.', paths: { '@/*': ['./*'] }, types: ['react', 'node'] },
  include: ['app/**/*.ts', 'app/**/*.tsx', 'components/**/*.ts', 'components/**/*.tsx', 'constants/**/*.ts', 'contexts/**/*.tsx', 'hooks/**/*.ts', 'hooks/**/*.tsx', 'services/**/*.ts', 'template/ui/**/*.ts', 'template/ui/**/*.tsx', 'template/index.ts', 'scripts/test-core.ts', '.expo/types/**/*.ts', 'expo-env.d.ts'],
  exclude: ['node_modules', 'android']
}, null, 2) + '\n');
await writeFile(path.join(destination, 'expo-env.d.ts'), '/// <reference types="expo/types" />\n');
await writeFile(path.join(destination, '.npmrc'), 'engine-strict=true\nlegacy-peer-deps=false\nforce=false\nsave-exact=true\nfund=false\naudit=false\nfetch-retries=3\nfetch-timeout=120000\n');
await mkdir(path.join(destination, 'diagnostics'), { recursive: true });
await writeFile(path.join(destination, 'diagnostics/build-profile.json'), JSON.stringify(profile, null, 2) + '\n');
console.log(`Compilation isolée préparée : ${destination}`);
console.log('Aucune dépendance du manifeste OnSpace, aucun node_modules ni secret du dépôt ne sont copiés.');
