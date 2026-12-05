export type ProgramId = 'morning' | 'midday' | 'evening';
export interface Activity { file: string; number: number; title: string; motivation: string; repetitions?: string }
export interface Program { id: ProgramId; time: string; name: string; subtitle: string; universe: string; activities: Activity[] }
const files = ['menreps1.mp4', 'menhalf2.mp4', 'enchainement1.mp4', 'enchainement2.mp4', 'enchainement3.mp4', 'enchainement4.mp4', 'enchainement5.mp4', 'enchainement6.mp4', 'enchainement7.mp4', 'enchainement8.mp4', 'mengym.mp4', 'enchainement9.mp4', 'face1.mp4', 'face2.mp4', 'face3.mp4', 'dentbanane.mp4', 'chevelure.mp4', 'eyebrows.mp4', 'lip.mp4'];
export const motivations = [
  'Ne cherche pas la perfection. Construis la constance.',
  'Ta discipline se mesure à tes actions, pas à tes intentions.',
  'Un effort adapté vaut mieux qu’un engagement impossible.',
  'Tiens ton engagement du jour. Le suivant viendra demain.',
  'La récupération fait partie de la progression.',
  'Avance avec exigence. Respecte tes limites avec lucidité.',
  'Recommencer est aussi une forme de discipline.',
  'Le progrès se construit dans les actions que tu répètes.',
  'Tu n’as rien à prouver à la douleur. Arrête-toi si nécessaire.',
  'La régularité transforme un choix en habitude.',
];
const activities = files.map((file, index): Activity => ({ file, number: index + 1, title: `Activité ${String(index + 1).padStart(2, '0')}`, motivation: motivations[index % motivations.length], ...(file === 'mengym.mp4' ? { repetitions: '×20 · objectif original, à adapter' } : {}) }));
export const programs: Program[] = [
  { id: 'morning', time: '05:00', name: 'Construis ta base.', subtitle: 'Programme complet · 19 étapes', universe: 'IRL / SPORT / BEAUTY', activities },
  { id: 'midday', time: '13:00', name: 'Garde le rythme.', subtitle: 'Programme intermédiaire · 10 étapes', universe: 'IRL / SPORT', activities: activities.slice(0, 10) },
  { id: 'evening', time: '20:00', name: 'Termine avec intention.', subtitle: 'Programme complet · 19 étapes', universe: 'IRL / SPORT / BEAUTY', activities },
];
export const getProgram = (id: string) => programs.find(program => program.id === id);
export const requiredMedia = [...files, 'mancharavid.mp4', 'manchara.mp3', 'regime1.webp', 'regime2.webp', 'menstandard1.webp', 'menstandard2.webp', 'menstandard3.webp', 'menstandard4.webp', 'menstandard5.webp', 'mencharajpg.jpg'];
export const neutralDescription = 'Le contenu de cette vidéo n’a pas encore été analysé. Sa description reste à compléter après examen du média original. Ne reproduis pas un mouvement non identifié. Prévois un échauffement, adapte l’intensité et arrête en cas de douleur.';
