import { useState } from 'react';
import { useMenChara } from './useMenChara';
import { isTime,Reminder } from '@/services/storage';
import { ProgramId } from '@/services/programs';
export function useReminderForm(){
 const {data,configure}=useMenChara();
 const [editing,setEditing]=useState<string|null>(null);const [time,setTime]=useState('08:00');const [program,setProgram]=useState<ProgramId>('morning');const [weekdays,setWeekdays]=useState([1,2,3,4,5,6,7]);const [error,setError]=useState('');const [working,setWorking]=useState(false);
 const clear=()=>{setEditing(null);setTime('08:00');setProgram('morning');setWeekdays([1,2,3,4,5,6,7]);};
 const edit=(reminder:Reminder)=>{setEditing(reminder.id);setTime(reminder.time);setProgram(reminder.program);setWeekdays(reminder.weekdays);setError('');};
 const toggleDay=(day:number)=>setWeekdays(value=>value.includes(day) ? value.filter(item=>item!==day) : [...value,day].sort());
 const save=async()=>{
  if(!isTime(time)){setError('Indique une heure valide au format HH:MM.');return;}
  if(!weekdays.length){setError('Sélectionne au moins un jour.');return;}
  if(!editing && data.reminders.length>=20){setError('Maximum 20 rappels personnalisés.');return;}
  setWorking(true);setError('');
  try{const reminder:Reminder={id:editing || `random-${Date.now()}-${Math.random().toString(36).slice(2,8)}`,time,program,weekdays,enabled:true};await configure({reminders:editing ? data.reminders.map(item=>item.id===editing ? reminder : item) : [...data.reminders,reminder]});clear();}
  catch(err){setError(err instanceof Error ? err.message : 'Modification impossible.');}
  finally{setWorking(false);}
 };
 const remove=async(id:string)=>{setWorking(true);try{await configure({reminders:data.reminders.filter(item=>item.id!==id)});if(editing===id)clear();}catch(err){setError(err instanceof Error ? err.message : 'Suppression impossible.');}finally{setWorking(false);}};
 return {editing,time,setTime,program,setProgram,weekdays,toggleDay,error,working,clear,edit,save,remove};
}
