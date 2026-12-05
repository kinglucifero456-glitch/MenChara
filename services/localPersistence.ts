import AsyncStorage from '@react-native-async-storage/async-storage';
import { AppData,defaultData,parseBackup } from './storage';
const key='menchara.local.v1';
export async function loadData():Promise<AppData>{
 const text=await AsyncStorage.getItem(key);
 if(!text)return {...defaultData};
 const saved=JSON.parse(text) as AppData;
 const validated=parseBackup(text);
 return {...validated,alarmEnabled:saved.alarmEnabled===true,notificationIds:Array.isArray(saved.notificationIds) ? saved.notificationIds.filter(id=>typeof id==='string') : [],remindersScheduledAt:typeof saved.remindersScheduledAt==='string' ? saved.remindersScheduledAt : null};
}
export async function saveData(data:AppData){await AsyncStorage.setItem(key,JSON.stringify(data));}
