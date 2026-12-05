import { useEffect,useState } from 'react';
import { useMenChara } from './useMenChara';
import { getProgram } from '@/services/programs';
import { dayNumber,programProgress } from '@/services/storage';
import { mediaRegistry } from '@/services/mediaRegistry';
export function useProgramSession(id:string,day:number){
 const {data,completeStep}=useMenChara();
 const program=getProgram(id);
 const completed=program ? programProgress(data,day,program.id) : 0;
 const [index,setIndex]=useState(Math.min(completed,Math.max(0,(program?.activities.length || 1)-1)));
 const [started,setStarted]=useState(false);const [working,setWorking]=useState(false);const [error,setError]=useState('');
 useEffect(()=>{setIndex(Math.min(completed,Math.max(0,(program?.activities.length || 1)-1)));setStarted(false);},[id,day]);
 const activity=program?.activities[index];
 const recorded=data.steps.some(record=>record.day===day && record.program===id && record.step===index+1);
 const eligible=!!data.profile && day>=1 && day<=30 && day<=dayNumber(data.profile) && !data.recoveryDays.includes(day);
 const available=!!activity && !!mediaRegistry[activity.file];
 const action=async()=>{
  if(!program || !eligible || !available || working) return;
  setError('');
  if(!started){setStarted(true);return;}
  setWorking(true);
  try{await completeStep(day,program.id,index+1);if(index<program.activities.length-1){setIndex(index+1);setStarted(true);}else setStarted(false);}
  catch(err){setError(err instanceof Error ? err.message : 'Enregistrement impossible.');}
  finally{setWorking(false);}
 };
 const select=(next:number)=>{setIndex(next);setStarted(false);setError('');};
 return {program,activity,index,completed,started,working,error,eligible,available,recorded,action,select,finished:!!program && completed===program.activities.length};
}
