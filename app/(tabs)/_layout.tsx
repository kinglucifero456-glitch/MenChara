import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Platform } from 'react-native';
import { theme } from '@/constants/theme';
export function TabLayout(){
 const insets=useSafeAreaInsets();
 return <Tabs screenOptions={{headerShown:false,tabBarActiveTintColor:theme.colors.primary,tabBarInactiveTintColor:theme.colors.muted,tabBarLabelStyle:{fontSize:10,fontWeight:'600'},tabBarStyle:{height:Platform.select({ios:insets.bottom+60,android:insets.bottom+60,default:70}),paddingTop:8,paddingBottom:Platform.select({ios:insets.bottom+8,android:insets.bottom+8,default:8}),paddingHorizontal:16,backgroundColor:theme.colors.background,borderTopWidth:1,borderTopColor:theme.colors.border}}}>
 <Tabs.Screen name="index" options={{title:'Accueil',tabBarIcon:({color,size})=><Ionicons name="home-outline" color={color} size={size}/>}}/>
 <Tabs.Screen name="programs" options={{title:'Programme',tabBarIcon:({color,size})=><Ionicons name="fitness-outline" color={color} size={size}/>}}/>
 <Tabs.Screen name="alarms" options={{title:'Alarmes',tabBarIcon:({color,size})=><Ionicons name="alarm-outline" color={color} size={size}/>}}/>
 <Tabs.Screen name="calendar" options={{title:'Calendrier',tabBarIcon:({color,size})=><Ionicons name="calendar-outline" color={color} size={size}/>}}/>
 <Tabs.Screen name="statistics" options={{title:'Suivi',tabBarIcon:({color,size})=><Ionicons name="stats-chart-outline" color={color} size={size}/>}}/>
 </Tabs>;
}
export default TabLayout;
