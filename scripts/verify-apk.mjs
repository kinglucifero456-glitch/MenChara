import { mkdir, readFile, writeFile, cp, stat } from 'node:fs/promises';
import { createReadStream } from 'node:fs';
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import path from 'node:path';

const apk = path.resolve(process.argv[2] || 'android/app/build/outputs/apk/release/app-release.apk');
const output = process.argv[3] || 'MenChara-test.apk';
if (!['MenChara-test.apk', 'MenChara-release.apk'].includes(output)) throw new Error('Nom APK inattendu.');
const sdk = process.env.ANDROID_HOME || process.env.ANDROID_SDK_ROOT;
if (!sdk) throw new Error('ANDROID_HOME absent.');
function command(program, args) {
  const result = spawnSync(program, args, { encoding: 'utf8', maxBuffer: 32 * 1024 * 1024 });
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error(`${path.basename(program)} : ${result.stderr || result.stdout}`);
  return result.stdout;
}
await mkdir('diagnostics', { recursive: true });
const entries = command('unzip', ['-Z1', apk]).split('\n');
if (!entries.includes('assets/index.android.bundle')) throw new Error('Bundle JavaScript absent : cet APK demanderait Metro. Publication refusée.');
if (!entries.some(entry => /^classes\d*\.dex$/.test(entry))) throw new Error('APK Android incomplet : classes DEX absentes.');
for (const architecture of ['armeabi-v7a', 'arm64-v8a']) {
  if (!entries.some(entry => entry.startsWith(`lib/${architecture}/`))) throw new Error(`Bibliothèques ${architecture} absentes.`);
}
const tools = path.join(sdk, 'build-tools/35.0.0');
const signature = command(path.join(tools, 'apksigner'), ['verify', '--verbose', '--print-certs', apk]);
await writeFile('diagnostics/apk-signature.txt', signature);
const badging = command(path.join(tools, 'aapt'), ['dump', 'badging', apk]);
await writeFile('diagnostics/apk-badging.txt', badging);
if (!badging.includes("package: name='menchara.irl'")) throw new Error('Identité du package APK incorrecte.');
const signed = process.env.SIGNED_RELEASE === 'true';
if (signed && /Android Debug/i.test(signature)) throw new Error('Une signature debug a été détectée pour une release de production.');
const hash = createHash('sha256');
for await (const chunk of createReadStream(apk)) hash.update(chunk);
const media = JSON.parse(await readFile('diagnostics/media-report.json', 'utf8'));
await mkdir('artifacts', { recursive: true });
await cp(apk, path.join('artifacts', output));
const report = {
  filename: output, package: 'menchara.irl', commit: process.env.GITHUB_SHA || 'local',
  sha256: hash.digest('hex'), bytes: (await stat(apk)).size,
  javascriptEmbedded: true, signature: signed ? 'production' : 'debug-key-test-only',
  architectures: ['armeabi-v7a', 'arm64-v8a'],
  mediaPresent: media.present.length, mediaMissing: media.missing,
  mediaComplete: media.missing.length === 0,
  deviceTested: false
};
await writeFile('artifacts/apk-report.json', JSON.stringify(report, null, 2) + '\n');
await writeFile('diagnostics/apk-report.json', JSON.stringify(report, null, 2) + '\n');
console.log(`${output} : bundle intégré, signature vérifiée, ${media.present.length}/${media.required.length} médias.`);
