import { useRouter } from 'expo-router';
import { Screen } from '@/components/layout/Screen';
import { ProfileForm } from '@/components/feature/ProfileForm';
import { useMenChara } from '@/hooks/useMenChara';
import { Loading } from '@/components/ui/Primitives';
export function ProfileScreen(){const router=useRouter();const {ready}=useMenChara();if(!ready)return <Loading/>;return <Screen tab={false}><ProfileForm onSaved={()=>router.back()}/></Screen>;}
export default ProfileScreen;
