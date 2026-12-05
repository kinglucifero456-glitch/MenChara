import { mkdir, access, writeFile, stat, open, readdir } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import path from 'node:path';

const directory = path.resolve('assets/media');
await mkdir(directory, { recursive: true });
const strict = process.argv.includes('--strict');
const probe = process.argv.includes('--probe');
if (probe) {
  const check = spawnSync('ffprobe', ['-version'], { encoding: 'utf8' });
  if (check.error || check.status !== 0) throw new Error('ffprobe est requis avec --probe. Le workflow installe ffmpeg si nécessaire.');
}
const logo = path.join(directory, 'mencharajpg.jpg');
let logoDownloadError = '';
try { await access(logo); } catch {
  try {
    const response = await fetch('https://cdn-ai.onspace.ai/onspace/files/KFAWeVMUeNcExPA6m7F4Cu/mencharajpg.jpg', { signal: AbortSignal.timeout(30000) });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const bytes = Buffer.from(await response.arrayBuffer());
    if (bytes[0] !== 0xff || bytes[1] !== 0xd8) throw new Error('Réponse non JPEG');
    await writeFile(logo, bytes);
  } catch (error) {
    logoDownloadError = error instanceof Error ? error.message : String(error);
    console.warn(`Logo officiel non téléchargé (${logoDownloadError}). Ajoutez assets/media/mencharajpg.jpg pour ne plus dépendre du réseau au build.`);
  }
}
const required = ['menreps1.mp4', 'menhalf2.mp4', ...Array.from({ length: 9 }, (_, i) => `enchainement${i + 1}.mp4`), 'mengym.mp4', 'face1.mp4', 'face2.mp4', 'face3.mp4', 'dentbanane.mp4', 'chevelure.mp4', 'eyebrows.webp', 'lip.webp', 'mancharavid.mp4', 'manchara.mp3', 'regime1.webp', 'regime2.webp', ...Array.from({ length: 5 }, (_, i) => `menstandard${i + 1}.webp`), 'mencharajpg.jpg'];
const present = [];
const missing = [];
const invalid = [];
const metadata = {};
for (const file of required) {
  const filename = path.join(directory, file);
  let information;
  try { information = await stat(filename); } catch (error) {
    if (error.code !== 'ENOENT') throw error;
    missing.push(file); continue;
  }
  if (!information.isFile() || information.size === 0) { invalid.push({ file, reason: 'Fichier vide ou non régulier' }); continue; }
  const handle = await open(filename, 'r');
  const header = Buffer.alloc(256);
  let bytesRead = 0;
  try { ({ bytesRead } = await handle.read(header, 0, header.length, 0)); } finally { await handle.close(); }
  if (header.subarray(0, bytesRead).toString().startsWith('version https://git-lfs.github.com/spec/')) {
    invalid.push({ file, reason: 'Pointeur Git LFS, pas le média. Vérifiez le téléchargement LFS et ses quotas.' }); continue;
  }
  if (probe) {
    const result = spawnSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration:stream=codec_type,codec_name,width,height', '-of', 'json', filename], { encoding: 'utf8', timeout: 60000 });
    if (result.error || result.status !== 0) {
      invalid.push({ file, reason: result.error?.message || result.stderr?.trim() || 'Média illisible par ffprobe' }); continue;
    }
    const details = JSON.parse(result.stdout);
    const expected = file.endsWith('.mp3') ? 'audio' : 'video';
    if (!(details.streams || []).some(stream => stream.codec_type === expected)) {
      invalid.push({ file, reason: `Aucun flux ${expected} détecté` }); continue;
    }
    metadata[file] = details;
  }
  present.push(file);
}
const unused = (await readdir(directory)).filter(file => file !== 'README.md' && !required.includes(file));
await mkdir('diagnostics', { recursive: true });
await writeFile('diagnostics/media-report.json', JSON.stringify({ required, present, missing, invalid, unused, strict, probed: probe, logoDownloadError, metadata }, null, 2) + '\n');
const content = '// Généré depuis les médias originaux présents ; aucun substitut.\nexport const mediaRegistry: Record<string, number> = {\n' + present.map(file => `  ${JSON.stringify(file)}: require(${JSON.stringify('../assets/media/' + file)}),`).join('\n') + '\n};\n';
await writeFile('services/mediaRegistry.ts', content);
await mkdir('constants', { recursive: true });
await writeFile('constants/mediaConfig.json', JSON.stringify({ hasLocalLogo: present.includes('mencharajpg.jpg') }, null, 2) + '\n');
console.log(`${present.length}/${required.length} médias valides présents. Aucun fichier existant modifié.`);
if (missing.length) console.warn('Médias manquants :\n' + missing.map(file => 'assets/media/' + file).join('\n'));
if (unused.length) console.warn('Fichiers non référencés (aucun renommage automatique) : ' + unused.join(', '));
if (invalid.length) throw new Error('Médias invalides :\n' + invalid.map(item => `${item.file} : ${item.reason}`).join('\n'));
if (strict && missing.length) throw new Error('Build complet refusé : médias officiels manquants. Un APK de test partiel nécessite require_all_media désactivé.');
