import { getProgram, ProgramId } from './programs';
export interface Profile { name: string; age: number; startDate: string; goal: string; level: 'beginner' | 'regular' | 'active' }
export interface Reminder { id: string; time: string; program: ProgramId; weekdays: number[]; enabled: boolean }
export interface StepRecord { day: number; program: ProgramId; step: number; at: string }
export interface AppData { version: 1; profile: Profile | null; mode: 'focus' | 'random'; reminders: Reminder[]; alarmEnabled: boolean; notificationIds: string[]; steps: StepRecord[]; recoveryDays: number[]; respectedReminderIds: string[]; remindersScheduledAt: string | null; sound: boolean }
export const defaultData: AppData = { version: 1, profile: null, mode: 'focus', reminders: [], alarmEnabled: false, notificationIds: [], steps: [], recoveryDays: [], respectedReminderIds: [], remindersScheduledAt: null, sound: true };
export const dateKey = (date: Date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
export function dayNumber(profile: Profile | null, now = new Date()): number {
  if (!profile) return 1;
  const [year, month, day] = profile.startDate.split('-').map(Number);
  const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.floor((today - Date.UTC(year, month - 1, day)) / 86400000) + 1;
}
export const isDate = (value: string) => { if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false; const [y,m,d] = value.split('-').map(Number); return dateKey(new Date(y,m-1,d)) === value; };
export const isTime = (value: string) => /^([01]\d|2[0-3]):[0-5]\d$/.test(value);
const inDay = (day: unknown): day is number => Number.isInteger(day) && Number(day) >= 1 && Number(day) <= 30;
export function parseBackup(text: string): AppData {
  const data = JSON.parse(text) as AppData;
  if (!data || data.version !== 1 || !Array.isArray(data.steps) || !Array.isArray(data.reminders) || !Array.isArray(data.recoveryDays)) throw new Error('Format de sauvegarde incompatible.');
  if (data.profile && (typeof data.profile.name !== 'string' || !data.profile.name.trim() || !Number.isInteger(data.profile.age) || data.profile.age < 6 || data.profile.age > 120 || !isDate(data.profile.startDate) || typeof data.profile.goal !== 'string' || !['beginner','regular','active'].includes(data.profile.level))) throw new Error('Profil invalide dans la sauvegarde.');
  if (!['focus','random'].includes(data.mode) || typeof data.sound !== 'boolean' || data.steps.length > 1440 || data.reminders.length > 20) throw new Error('Paramètres invalides.');
  const seen = new Set<string>();
  for (const step of data.steps) {
    const program = getProgram(step.program);
    const identity = `${step.day}:${step.program}:${step.step}`;
    if (!inDay(step.day) || !program || !Number.isInteger(step.step) || step.step < 1 || step.step > program.activities.length || typeof step.at !== 'string' || !Number.isFinite(Date.parse(step.at)) || seen.has(identity)) throw new Error('Historique invalide.');
    seen.add(identity);
  }
  const reminderIds = new Set<string>();
  for (const reminder of data.reminders) {
    if (typeof reminder.id !== 'string' || !reminder.id || reminderIds.has(reminder.id) || !isTime(reminder.time) || !getProgram(reminder.program) || typeof reminder.enabled !== 'boolean' || !Array.isArray(reminder.weekdays) || !reminder.weekdays.length || reminder.weekdays.some(day => !Number.isInteger(day) || day < 1 || day > 7)) throw new Error('Rappel invalide.');
    reminderIds.add(reminder.id);
  }
  if (data.recoveryDays.some(day => !inDay(day))) throw new Error('Calendrier invalide.');
  if (!Array.isArray(data.respectedReminderIds) || data.respectedReminderIds.some(id => typeof id !== 'string')) throw new Error('Historique des rappels invalide.');
  return { ...defaultData, ...data, profile: data.profile || null, notificationIds: [], alarmEnabled: false, remindersScheduledAt: null };
}
export const serializeBackup = (data: AppData) => JSON.stringify({ ...data, alarmEnabled: false, notificationIds: [], remindersScheduledAt: null }, null, 2);
export function programProgress(data: AppData, day: number, id: ProgramId) { return data.steps.filter(step => step.day === day && step.program === id).length; }
export function dayStatus(data: AppData, day: number) {
  if (data.recoveryDays.includes(day)) return 'recovery';
  const count = data.steps.filter(step => step.day === day).length;
  if (count === 48) return 'complete';
  if (!count) return 'empty';
  return day === dayNumber(data.profile) ? 'active' : 'partial';
}
export function statistics(data: AppData) {
  const completed = Array.from({length:30}, (_, i) => i + 1).filter(day => dayStatus(data, day) === 'complete');
  const sessions = Array.from({length:30}, (_, i) => i + 1).flatMap(day => ['morning','midday','evening'].filter(id => programProgress(data, day, id as ProgramId) === getProgram(id)?.activities.length));
  let streak = 0;
  const current = Math.min(30, dayNumber(data.profile));
  let cursor = data.steps.some(step => step.day === current) || data.recoveryDays.includes(current) ? current : current - 1;
  while (cursor > 0 && (data.steps.some(step => step.day === cursor) || data.recoveryDays.includes(cursor))) { streak++; cursor--; }
  const weekly = Array.from({length:5}, (_, index) => { const start = index * 7 + 1; const length = Math.min(7,31-start); return { week: index + 1, count: data.steps.filter(step => step.day >= start && step.day < start + length).length, total: length * 48 }; });
  return { completed: completed.length, activities: data.steps.length, remaining: 1440-data.steps.length, progress: Math.round(data.steps.length/1440*100), sessions: sessions.length, streak, weekly };
}
