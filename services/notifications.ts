import { Platform } from 'react-native';
import { AppData, dateKey } from './storage';
import { ProgramId } from './programs';
export const focusReminders = [
  { id: 'focus-morning', time: '05:00', program: 'morning' as ProgramId, weekdays: [1,2,3,4,5,6,7], enabled: true },
  { id: 'focus-midday', time: '13:00', program: 'midday' as ProgramId, weekdays: [1,2,3,4,5,6,7], enabled: true },
  { id: 'focus-evening', time: '20:00', program: 'evening' as ProgramId, weekdays: [1,2,3,4,5,6,7], enabled: true },
];
export const activeReminders = (data: AppData) => (data.mode === 'focus' ? focusReminders : data.reminders).filter(reminder => reminder.enabled);
export async function cancelReminders() {
  if (Platform.OS === 'web') return;
  const notifications = await import('expo-notifications');
  await notifications.cancelAllScheduledNotificationsAsync();
}
export async function scheduleReminders(data: AppData): Promise<string[]> {
  if (Platform.OS !== 'android' && Platform.OS !== 'ios') throw new Error('Les notifications locales sont disponibles dans l’application installée, pas dans l’aperçu navigateur.');
  if (!data.profile) throw new Error('Configure ton profil avant les rappels.');
  const reminders = activeReminders(data);
  if (!reminders.length) throw new Error('Ajoute au moins un rappel actif.');
  const notifications = await import('expo-notifications');
  if (Platform.OS === 'android') await notifications.setNotificationChannelAsync(data.sound ? 'menchara-reminders' : 'menchara-silent', { name: data.sound ? 'Rappels MenChara' : 'Rappels silencieux MenChara', importance: notifications.AndroidImportance.HIGH, sound: data.sound ? 'default' : undefined, vibrationPattern: data.sound ? [0,300,200,300] : null });
  const permission = await notifications.requestPermissionsAsync();
  if (!permission.granted) throw new Error('Notifications refusées. Autorise-les dans les paramètres Android.');
  const [y,m,d] = data.profile.startDate.split('-').map(Number);
  const jobs: {at: Date; program: ProgramId; day: number; occurrence: string}[] = [];
  for (let index=0; index<30; index++) {
    for (const reminder of reminders) {
      const [hour,minute] = reminder.time.split(':').map(Number);
      const at = new Date(y,m-1,d+index,hour,minute);
      const weekday = at.getDay() || 7;
      if (at.getTime() > Date.now() && reminder.weekdays.includes(weekday)) jobs.push({at, program:reminder.program, day:index+1, occurrence:`${reminder.id}:${dateKey(at)}`});
    }
  }
  if (!jobs.length) throw new Error('Aucun rappel futur dans les 30 jours du programme. Vérifie la date de début et les jours sélectionnés.');
  jobs.sort((a,b)=>a.at.getTime()-b.at.getTime());
  if (Platform.OS === 'ios' && jobs.length > 60) throw new Error('iOS limite les notifications en attente. Réduis les jours ou les rappels à 60 occurrences maximum.');
  if (jobs.length > 500) throw new Error('Trop d’occurrences. Réduis le nombre de rappels.');
  await cancelReminders();
  const ids: string[] = [];
  try {
    for (const job of jobs) ids.push(await notifications.scheduleNotificationAsync({ content: { title:'MENCHARA · Tiens ton engagement.', body:`Ton programme ${job.program === 'morning' ? '05h00' : job.program === 'midday' ? '13h00' : '20h00'} t’attend. Jour ${job.day}/30.`, sound: data.sound ? 'default' : false, data:{program:job.program,day:job.day,occurrence:job.occurrence} }, trigger:{type:notifications.SchedulableTriggerInputTypes.DATE,date:job.at,channelId:data.sound ? 'menchara-reminders' : 'menchara-silent'} }));
    return ids;
  } catch (error) { await cancelReminders(); throw error; }
}
