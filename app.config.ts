import type { ExpoConfig,ConfigContext } from 'expo/config';
import mediaConfig from './constants/mediaConfig.json';
export default function configuration({config}:ConfigContext):ExpoConfig{
 const logo='./assets/media/mencharajpg.jpg';
 const hasLogo=mediaConfig.hasLocalLogo === true;
 return {...config,name:'MenChara',slug:'menchara',version:'1.0.0',scheme:'menchara',userInterfaceStyle:'dark',orientation:'default',...(hasLogo ? {icon:logo} : {}),android:{...config.android,package:'menchara.irl',versionCode:1,edgeToEdgeEnabled:true,allowBackup:false,...(hasLogo ? {adaptiveIcon:{foregroundImage:logo,backgroundColor:'#101011'}} : {})},plugins:['expo-router',['expo-splash-screen',{backgroundColor:'#101011',...(hasLogo ? {image:logo,imageWidth:200,resizeMode:'contain'} : {})}],'expo-web-browser','expo-notifications'],web:{bundler:'metro',output:'static',...(hasLogo ? {favicon:logo} : {})}};
}
