import { readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import ts from 'typescript';

const manifest = JSON.parse(await readFile('package.json', 'utf8'));
if (manifest.name !== 'menchara-android') throw new Error('Audit réservé au dossier de compilation isolé.');
const allowed = new Set(Object.keys({ ...manifest.dependencies, ...manifest.devDependencies }));
const imports = [];
const problems = [];
async function scan(directory) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const file = path.join(directory, entry.name);
    if (entry.isDirectory()) { await scan(file); continue; }
    if (!/\.(ts|tsx|js|jsx)$/.test(file)) continue;
    const source = ts.createSourceFile(file, await readFile(file, 'utf8'), ts.ScriptTarget.Latest, true);
    const examine = (specifier) => {
      if (!specifier || specifier.startsWith('.') || specifier.startsWith('@/')) return;
      if (specifier.startsWith('node:')) {
        if (!file.startsWith('scripts' + path.sep)) problems.push(`${file} : module Node interdit dans l’application (${specifier}).`);
        return;
      }
      const name = specifier.startsWith('@') ? specifier.split('/').slice(0, 2).join('/') : specifier.split('/')[0];
      imports.push({ file, specifier, package: name });
      if (!allowed.has(name)) problems.push(`${file} : ${name} absent du profil Android. Ajoutez une version compatible exacte dans build/android-profile.json puis régénérez le verrou.`);
    };
    const visit = (node) => {
      if ((ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) && node.moduleSpecifier && ts.isStringLiteral(node.moduleSpecifier)) examine(node.moduleSpecifier.text);
      if (ts.isCallExpression(node) && (node.expression.kind === ts.SyntaxKind.ImportKeyword || (ts.isIdentifier(node.expression) && node.expression.text === 'require'))) {
        if (node.arguments.length === 1 && ts.isStringLiteral(node.arguments[0])) examine(node.arguments[0].text);
      }
      if (ts.isImportTypeNode(node) && ts.isLiteralTypeNode(node.argument) && ts.isStringLiteral(node.argument.literal)) examine(node.argument.literal.text);
      ts.forEachChild(node, visit);
    };
    visit(source);
  }
}
for (const directory of ['app', 'components', 'constants', 'contexts', 'hooks', 'services', 'template', 'scripts']) await scan(directory);
const bundled = JSON.parse(await readFile('node_modules/expo/bundledNativeModules.json', 'utf8'));
if (manifest.dependencies.react !== '19.0.0' || manifest.dependencies['react-native'] !== '0.79.6' || bundled.react !== '19.0.0') {
  problems.push('Le profil ne correspond plus au socle SDK 53 / React 19 / RN 0.79.6. Migration explicite requise.');
}
await writeFile('diagnostics/import-audit.json', JSON.stringify({ imports, problems }, null, 2) + '\n');
if (problems.length) throw new Error(problems.join('\n'));
console.log(`${imports.length} références externes contrôlées : toutes déclarées dans le profil Android.`);
