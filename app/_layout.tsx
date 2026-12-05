import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AlertProvider } from '@/template';
import { MenCharaProvider } from '@/contexts/MenCharaContext';
import { useNotificationRouting } from '@/hooks/useNotificationRouting';
import { theme } from '@/constants/theme';
function Navigation(){
 useNotificationRouting();
 return <><StatusBar style="light"/><Stack screenOptions={{headerShown:false,contentStyle:{backgroundColor:theme.colors.background},headerStyle:{backgroundColor:theme.colors.background},headerTintColor:theme.colors.text,headerTitleStyle:{fontWeight:'600'}}}><Stack.Screen name="(tabs)"/><Stack.Screen name="program/[id]" options={{headerShown:true,title:'Programme'}}/><Stack.Screen name="profile" options={{headerShown:true,title:'Mon profil'}}/><Stack.Screen name="rules" options={{headerShown:true,title:'Règles & précautions'}}/><Stack.Screen name="settings" options={{headerShown:true,title:'Paramètres'}}/><Stack.Screen name="alarm" options={{headerShown:true,title:'Rappel MenChara'}}/></Stack></>;
}
export function RootLayout(){return <AlertProvider><SafeAreaProvider><MenCharaProvider><Navigation/></MenCharaProvider></SafeAreaProvider></AlertProvider>;}
export default RootLayout;
