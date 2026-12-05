import { ScrollView,Text,StyleSheet } from 'react-native';
import { useLocalSearchParams,useRouter } from 'expo-router';
import { Screen } from '@/components/layout/Screen';
import { MediaPanel } from '@/components/feature/MediaPanel';
import { Body,Button,Card,Label,ui } from '@/components/ui/Primitives';
import { useAlarmPlayback } from '@/hooks/useAlarmPlayback';
import { useMenChara } from '@/hooks/useMenChara';
import { getProgram } from '@/services/programs';
import { dayNumber } from '@/services/storage';
import { theme } from '@/constants/theme';
export function AlarmScreen(){const {data}=useMenChara();const router=useRouter();const params=useLocalSearchParams<{program?:string;day?:string}>();const program=getProgram(String(params.program)) || getProgram('morning')!;const day=Math.max(1,Math.min(30,Number(params.day)||dayNumber(data.profile)));const playback=useAlarmPlayback(data.sound);
 return <Screen tab={false}><ScrollView style={ui.flex} showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}><Label>MENCHARA / TON RENDEZ-VOUS</Label><Text style={ui.title}>{program.name}</Text><MediaPanel file="mancharavid.mp4" playing={playback.playing}/><Text style={styles.timer}>{playback.playing ? `${Math.floor(playback.remaining/60)}:${String(playback.remaining%60).padStart(2,'0')}` : 'ARRÊTÉ'}</Text><Body muted>Arrêt automatique après 3 minutes. La lecture s’arrête aussi quand tu quittes cet écran ou l’application.</Body>{!playback.hasSound ? <Card><Body>Sonnerie manquante : assets/media/manchara.mp3. Aucune sonnerie officielle n’est simulée.</Body></Card> : null}{playback.error ? <Text style={ui.error}>{playback.error}</Text> : null}<Button label="ARRÊTER ET OUVRIR LE PROGRAMME" onPress={()=>{playback.stop();router.replace({pathname:'/program/[id]',params:{id:program.id,day:String(day)}});}}/><Button secondary label="ARRÊTER LE RAPPEL" onPress={playback.stop}/><Body muted>Le volume du lecteur est à 100 %, dans les limites du volume réglé sur le téléphone. MenChara ne modifie pas le volume système et ne contourne pas Ne pas déranger.</Body></ScrollView></Screen>;
}
export default AlarmScreen;
const styles=StyleSheet.create({content:{padding:theme.spacing.md,gap:theme.spacing.md,paddingBottom:theme.spacing.xl},timer:{fontSize:48,fontWeight:'700',color:theme.colors.primary,textAlign:'center'}});
