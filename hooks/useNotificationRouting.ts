import { useEffect, useRef } from 'react';
import { AppState, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { useMenChara } from './useMenChara';
import { getProgram } from '@/services/programs';
export function useNotificationRouting() {
  const router=useRouter();
  const model=useMenChara();
  const latest=useRef(model);
  latest.current=model;
  const handled=useRef(new Set<string>());
  useEffect(()=>{
    if(!model.ready || Platform.OS==='web') return;
    let disposed=false;
    let subscription: {remove:()=>void} | undefined;
    import('expo-notifications').then(async notifications=>{
      notifications.setNotificationHandler({handleNotification:async()=>({shouldShowBanner:true,shouldShowList:true,shouldPlaySound:latest.current.data.sound,shouldSetBadge:false})});
      const open=async(response: import('expo-notifications').NotificationResponse)=>{
        if(disposed) return;
        const payload=response.notification.request.content.data;
        const id=response.notification.request.identifier;
        if(handled.current.has(id) || !getProgram(String(payload.program)) || !Number.isInteger(payload.day) || Number(payload.day)<1 || Number(payload.day)>30) return;
        handled.current.add(id);
        if(typeof payload.occurrence==='string') {
          if(latest.current.data.respectedReminderIds.includes(payload.occurrence)) return;
          await latest.current.respectReminder(payload.occurrence).catch(()=>{});
        }
        if(!disposed) router.push({pathname:'/alarm',params:{program:String(payload.program),day:String(payload.day)}});
      };
      subscription=notifications.addNotificationResponseReceivedListener(response=>{void open(response);});
      const response=await notifications.getLastNotificationResponseAsync();
      if(response) await open(response);
      if(!disposed && latest.current.data.alarmEnabled) await latest.current.refreshAlarms().catch(()=>{});
    }).catch(()=>{});
    const appSubscription=AppState.addEventListener('change',state=>{
      if(state==='active' && latest.current.data.alarmEnabled && !latest.current.busy) void latest.current.refreshAlarms().catch(()=>{});
    });
    return ()=>{disposed=true;subscription?.remove();appSubscription.remove();};
  },[model.ready,router]);
}
