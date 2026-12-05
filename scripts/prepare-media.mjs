import { mkdir,access,readFile,writeFile,stat } from 'node:fs/promises';
import path from 'node:path';
const directory=path.resolve('assets/media');
await mkdir(directory,{recursive:true});
const logo=path.join(directory,'mencharajpg.jpg');
try{await access(logo);}catch{
 const response=await fetch('https://cdn-ai.onspace.ai/onspace/files/KFAWeVMUeNcExPA6m7F4Cu/mencharajpg.jpg');
 if(!response.ok)throw new Error('Téléchargement du logo original impossible. Ajoutez assets/media/mencharajpg.jpg.');
 const bytes=Buffer.from(await response.arrayBuffer());
 if(bytes[0]!==0xff || bytes[1]!==0xd8)throw new Error('Le fichier original téléchargé n’est pas un JPEG valide.');
 await writeFile(logo,bytes);
}
const files=['menreps1.mp4','menhalf2.mp4',...Array.from({length:9},(_,i)=>`enchainement${i+1}.mp4`),'mengym.mp4','face1.mp4','face2.mp4','face3.mp4','dentbanane.mp4','chevelure.mp4','eyebrows.mp4','lip.mp4','mancharavid.mp4','manchara.mp3','regime1.webp','regime2.webp',...Array.from({length:5},(_,i)=>`menstandard${i+1}.webp`),'mencharajpg.jpg'];
const present=[];const missing=[];
for(const file of files){try{const info=await stat(path.join(directory,file));if(!info.isFile() || info.size===0)throw new Error('Fichier vide');present.push(file);}catch{missing.push(file);}}
const content='// Généré depuis les fichiers originaux présents dans assets/media/.\nexport const mediaRegistry: Record<string, number> = {\n'+present.map(file=>`  ${JSON.stringify(file)}: require(${JSON.stringify('../assets/media/'+file)}),`).join('\n')+'\n};\n';
await writeFile('services/mediaRegistry.ts',content);
await mkdir('constants',{recursive:true});
await writeFile('constants/mediaConfig.json',JSON.stringify({hasLocalLogo:present.includes('mencharajpg.jpg')},null,2)+'\n');
console.log(`${present.length}/${files.length} médias présents. Aucun fichier existant n’a été modifié.`);
if(missing.length)console.warn('Médias manquants :\n'+missing.map(file=>'assets/media/'+file).join('\n'));
if(process.argv.includes('--strict') && missing.length)throw new Error('Compilation complète refusée : médias officiels manquants.');
