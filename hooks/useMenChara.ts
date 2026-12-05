import { useContext } from 'react';
import { MenCharaContext } from '@/contexts/MenCharaContext';
export function useMenChara() {
  const value = useContext(MenCharaContext);
  if(!value) throw new Error('MenCharaProvider absent.');
  return value;
}
