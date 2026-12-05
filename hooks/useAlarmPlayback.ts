import { useEffect,useRef,useState } from 'react';
import { Audio } from 'expo-av';
import { AppState } from 'react-native';
import { mediaRegistry } from '@/services/mediaRegistry';
export function useAlarmPlayback(soundEnabled:boolean){
 const sound=useRef<Audio.Sound|null>(null);const timer=useRef<ReturnType<typeof setInterval>|null>(null);
 const [remaining,setRemaining]=useState(180);const [playing,setPlaying]=useState(true);const [error,setError]=useState('');
 const stop=()=>{setPlaying(false);if(timer.current)clearInterval(timer.current);timer.current=null;const instance=sound.current;sound.current=null;if(instance)void instance.stopAsync().catch(()=>{}).finally(()=>{void instance.unloadAsync().catch(()=>{});});};
 useEffect(()=>{
  let disposed=false;const end=Date.now()+180000;
  timer.current=setInterval(()=>{const seconds=Math.max(0,Math.ceil((end-Date.now())/1000));setRemaining(seconds);if(seconds===0)stop();},500);
  const start=async()=>{
   const source=mediaRegistry['manchara.mp3'];
   if(!source || !soundEnabled)return;
   await Audio.setAudioModeAsync({playsInSilentModeIOS:false,staysActiveInBackground:false,shouldDuckAndroid:true,playThroughEarpieceAndroid:false});
   if(disposed)return;
   const result=await Audio.Sound.createAsync(source,{shouldPlay:true,isLooping:true,volume:1});
   if(disposed){await result.sound.unloadAsync();return;}sound.current=result.sound;
  };
  void start().catch(()=>{if(!disposed)setError('La sonnerie officielle est illisible ou la lecture audio est refusée.');});
  const sub=AppState.addEventListener('change',state=>{if(state!=='active'){disposed=true;stop();}});
  return()=>{disposed=true;sub.remove();stop();};
 },[soundEnabled]);
 return {remaining,playing,error,stop,hasSound:!!mediaRegistry['manchara.mp3']};
}
