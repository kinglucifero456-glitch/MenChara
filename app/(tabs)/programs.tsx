import { FlatList,View,Text,StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { Screen } from '@/components/layout/Screen';
import { ProgramCard } from '@/components/feature/ProgramCard';
import { Card,Body,Label,ui } from '@/components/ui/Primitives';
import { useMenChara } from '@/hooks/useMenChara';
import { programs } from '@/services/programs';
import { dayNumber,programProgress } from '@/services/storage';
import { theme } from '@/constants/theme';
export function ProgramsScreen(){const {data}=useMenChara();const router=useRouter();const day=Math.max(1,Math.min(30,dayNumber(data.profile)));return <Screen title="Construis ta discipline." subtitle="Trois rendez-vous. Une même intention."><FlatList data={programs} keyExtractor={item=>item.id} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false} ItemSeparatorComponent={()=> <View style={{height:theme.spacing.sm}}/>} ListHeaderComponent={<View style={styles.header}><Card><Label>IRL · SPORT · BEAUTY</Label><Text style={ui.title}>La constance,{ '\n' }pas la perfection.</Text><Body muted>Jour {day} / 30. Chaque étape est enregistrée uniquement après ta validation. Les descriptions non analysées restent neutres.</Body></Card></View>} renderItem={({item})=><ProgramCard program={item} completed={programProgress(data,day,item.id)} onPress={()=>router.push({pathname:'/program/[id]',params:{id:item.id,day:String(day)}})}/>} ListFooterComponent={<View style={styles.header}><Body muted>Les deux programmes complets partagent les mêmes 19 médias. Adapte toujours l’intensité, prends des pauses et préserve ton sommeil.</Body></View>}/></Screen>;}
export default ProgramsScreen;
const styles=StyleSheet.create({content:{padding:theme.spacing.md,gap:theme.spacing.sm},header:{marginBottom:theme.spacing.md,marginTop:theme.spacing.sm}});
