import { createContext, ReactNode, useEffect, useRef, useState } from 'react';
import { AppData, defaultData, Profile, parseBackup, dayNumber } from '@/services/storage';
import { loadData,saveData } from '@/services/localPersistence';
import { ProgramId, getProgram } from '@/services/programs';
import { cancelReminders, scheduleReminders } from '@/services/notifications';
interface MenCharaContextType {
  data: AppData; ready: boolean; error: string; busy: boolean;
  saveProfile: (profile: Profile) => Promise<void>;
  completeStep: (day: number, program: ProgramId, step: number) => Promise<void>;
  toggleRecovery: (day: number) => Promise<void>;
  configure: (change: Partial<Pick<AppData, 'mode' | 'reminders' | 'sound'>>) => Promise<void>;
  setAlarms: (enabled: boolean) => Promise<void>;
  refreshAlarms: () => Promise<void>;
  respectReminder: (occurrence: string) => Promise<void>;
  restore: (text: string) => Promise<void>;
  reset: () => Promise<void>;
}
export const MenCharaContext = createContext<MenCharaContextType | undefined>(undefined);
export function MenCharaProvider({ children }: { children: ReactNode }) {
  const [data,setData] = useState<AppData>(defaultData);
  const [ready,setReady] = useState(false);
  const [error,setError] = useState('');
  const [busy,setBusy] = useState(false);
  const current = useRef<AppData>(defaultData);
  const damaged = useRef(false);
  const queue = useRef<Promise<void>>(Promise.resolve());
  useEffect(() => { let alive = true; loadData().then(value => { if (alive) {current.current=value;setData(value);} }).catch(() => { if (alive) {damaged.current=true;setError('Lecture du stockage impossible. Les données existantes ne seront pas écrasées. Restaure une sauvegarde ou réinitialise depuis les paramètres.');} }).finally(()=> {if(alive)setReady(true);}); return ()=>{alive=false;}; }, []);
  const run = (operation: () => Promise<AppData>, allowDamaged = false): Promise<void> => {
    const task = queue.current.catch(()=>{}).then(async()=>{
      if (!ready) throw new Error('Le stockage est encore en cours de chargement.');
      if (damaged.current && !allowDamaged) throw new Error('Stockage illisible : restaure une sauvegarde ou réinitialise.');
      setBusy(true);
      try { const next=await operation(); await saveData(next); current.current=next;setData(next);damaged.current=false;setError(''); }
      catch (err) { const message=err instanceof Error ? err.message : 'Enregistrement impossible. Vérifie l’espace de stockage.';setError(message);throw new Error(message); }
      finally {setBusy(false);}
    });
    queue.current=task;
    return task;
  };
  const replaceWithCancelled = async (next: AppData) => { await cancelReminders();return {...next,alarmEnabled:false,notificationIds:[],remindersScheduledAt:null}; };
  const saveProfile = (profile: Profile) => run(async()=> {
    const changed=current.current.profile?.startDate !== profile.startDate;
    if(changed && current.current.steps.length) throw new Error('Exporte puis réinitialise les données avant de changer la date de début.');
    return changed ? replaceWithCancelled({...current.current,profile}) : {...current.current,profile};
  });
  const completeStep = (day: number, program: ProgramId, step: number) => run(async()=>{
    const value=current.current;
    if(day<1 || day>30 || day>dayNumber(value.profile)) throw new Error('Cette journée n’est pas encore disponible.');
    if(value.recoveryDays.includes(day)) throw new Error('Cette journée est réservée à la récupération. Retire cet état avant une séance.');
    const activity=getProgram(program)?.activities[step-1];
    if(!activity) throw new Error('Étape inconnue.');
    if(value.steps.some(record=>record.day===day && record.program===program && record.step===step)) return value;
    if(step>1 && !value.steps.some(record=>record.day===day && record.program===program && record.step===step-1)) throw new Error('Termine d’abord l’étape précédente.');
    return {...value,steps:[...value.steps,{day,program,step,at:new Date().toISOString()}]};
  });
  const toggleRecovery = (day: number) => run(async()=>{
    if(day<1 || day>30 || day>dayNumber(current.current.profile)) throw new Error('La récupération peut être enregistrée uniquement pour une journée commencée.');
    return {...current.current,recoveryDays:current.current.recoveryDays.includes(day) ? current.current.recoveryDays.filter(value=>value!==day) : [...current.current.recoveryDays,day]};
  });
  const configure = (change: Partial<Pick<AppData, 'mode' | 'reminders' | 'sound'>>) => run(async()=>replaceWithCancelled({...current.current,...change}));
  const setAlarms = (enabled: boolean) => run(async()=>{
    if(!enabled) return replaceWithCancelled(current.current);
    const ids=await scheduleReminders(current.current);
    return {...current.current,alarmEnabled:true,notificationIds:ids,remindersScheduledAt:new Date().toISOString()};
  });
  const refreshAlarms = () => run(async()=> {
    if(!current.current.alarmEnabled) return current.current;
    try {const ids=await scheduleReminders(current.current);return {...current.current,notificationIds:ids,remindersScheduledAt:new Date().toISOString()};}
    catch(err){await cancelReminders(); const next={...current.current,alarmEnabled:false,notificationIds:[],remindersScheduledAt:null};await saveData(next);current.current=next;setData(next);throw err;}
  });
  const respectReminder = (occurrence: string) => run(async()=>current.current.respectedReminderIds.includes(occurrence) ? current.current : {...current.current,respectedReminderIds:[...current.current.respectedReminderIds,occurrence]});
  const restore = (text: string) => run(async()=>replaceWithCancelled(parseBackup(text)),true);
  const reset = () => run(async()=>replaceWithCancelled({...defaultData}),true);
  return <MenCharaContext.Provider value={{data,ready,error,busy,saveProfile,completeStep,toggleRecovery,configure,setAlarms,refreshAlarms,respectReminder,restore,reset}}>{children}</MenCharaContext.Provider>;
}
