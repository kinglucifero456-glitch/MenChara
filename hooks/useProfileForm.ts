import { useState } from 'react';
import { useMenChara } from './useMenChara';
import { dateKey,isDate,Profile } from '@/services/storage';
export function useProfileForm(){
 const {data,saveProfile}=useMenChara();
 const [name,setName]=useState(data.profile?.name || '');
 const [age,setAge]=useState(data.profile ? String(data.profile.age) : '');
 const [startDate,setStartDate]=useState(data.profile?.startDate || dateKey(new Date()));
 const [goal,setGoal]=useState(data.profile?.goal || '');
 const [level,setLevel]=useState<Profile['level']>(data.profile?.level || 'beginner');
 const [error,setError]=useState('');const [saving,setSaving]=useState(false);
 const submit=async()=>{
   setError('');
   if(!name.trim() || name.trim().length>40) {setError('Indique un nom de 1 à 40 caractères.');return false;}
   if(!/^\d+$/.test(age) || Number(age)<6 || Number(age)>120){setError('Indique un âge valide entre 6 et 120 ans.');return false;}
   if(!isDate(startDate)){setError('Utilise une date valide au format AAAA-MM-JJ.');return false;}
   if(data.steps.length && startDate!==data.profile?.startDate){setError('La date de début ne peut pas changer après une activité : exporte tes données puis réinitialise pour un nouveau cycle.');return false;}
   setSaving(true);
   try{await saveProfile({name:name.trim(),age:Number(age),startDate,goal:goal.trim(),level});return true;}
   catch(err){setError(err instanceof Error ? err.message : 'Enregistrement impossible.');return false;}
   finally{setSaving(false);}
 };
 return {name,setName,age,setAge,startDate,setStartDate,goal,setGoal,level,setLevel,error,saving,submit};
}
