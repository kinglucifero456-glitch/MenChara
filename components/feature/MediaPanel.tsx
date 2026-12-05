import { memo, useEffect, useState } from 'react';
import { View,Text,StyleSheet } from 'react-native';
import { Image } from 'expo-image';
import { VideoView,useVideoPlayer } from 'expo-video';
import { Ionicons } from '@expo/vector-icons';
import { mediaRegistry } from '@/services/mediaRegistry';
import { theme } from '@/constants/theme';
interface MediaPanelProps { file:string; image?:boolean; playing?:boolean }
function VideoPanel({source,file,playing=false}:{source:number;file:string;playing?:boolean}){
 const [error,setError]=useState('');
 const player=useVideoPlayer(source,instance=>{instance.loop=false;});
 useEffect(()=>{if(playing)player.play();else player.pause();},[player,playing]);
 useEffect(()=>{const sub=player.addListener('statusChange',event=>{if(event.status==='error')setError('Vidéo illisible. Vérifie le fichier original et son encodage.');});return()=>sub.remove();},[player]);
 return <View style={styles.frame}><VideoView player={player} style={styles.video} nativeControls contentFit="contain" allowsFullscreen/>{error ? <Text style={styles.error}>{file} : {error}</Text> : null}</View>;
}
export const MediaPanel=memo(function MediaPanel({file,image=false,playing=false}:MediaPanelProps){
 const source=mediaRegistry[file];const [imageError,setImageError]=useState(false);
 if(!source || imageError) return <View style={[styles.missing,image ? styles.imageFrame : null]}><Ionicons name={image ? 'image-outline' : 'videocam-outline'} size={30} color={theme.colors.muted}/><Text style={styles.file}>{file}</Text><Text style={styles.note}>{imageError ? 'Fichier illisible' : 'Média original non intégré'}</Text><Text style={styles.path}>assets/media/{file}</Text></View>;
 return image ? <Image source={source} contentFit="contain" transition={200} onError={()=>setImageError(true)} style={styles.imageFrame}/> : <VideoPanel source={source} file={file} playing={playing}/>;
});
const styles=StyleSheet.create({frame:{gap:theme.spacing.xs},video:{width:'100%',aspectRatio:4/5,backgroundColor:theme.colors.black,borderRadius:theme.radius.md},missing:{aspectRatio:4/3,width:'100%',backgroundColor:theme.colors.black,borderWidth:1,borderColor:theme.colors.border,borderRadius:theme.radius.md,alignItems:'center',justifyContent:'center',gap:theme.spacing.xs,padding:theme.spacing.sm},imageFrame:{width:'100%',aspectRatio:1,backgroundColor:theme.colors.black,borderRadius:theme.radius.md},file:{color:theme.colors.text,fontSize:16,fontWeight:'600'},note:{color:theme.colors.warning,fontSize:14,textAlign:'center'},path:{color:theme.colors.muted,fontSize:12,textAlign:'center'},error:{color:theme.colors.warning,fontSize:14,lineHeight:22}});
