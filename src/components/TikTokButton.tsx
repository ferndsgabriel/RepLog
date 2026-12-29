import FontAwesome5 from '@expo/vector-icons/FontAwesome5';
import { Linking } from 'react-native';
import { tiktokUrl } from '../lib/training';
import type { Equipment } from '../lib/types';
import { IconButton, notify, useColors } from './ui';

/** Abre vídeos de execução do exercício no equipamento escolhido. */
export default function TikTokButton({ exercise, equipment }: { exercise: string; equipment?: Equipment }) {
  const c = useColors();
  return (
    <IconButton label={`Ver ${exercise} no TikTok`} onPress={() => Linking.openURL(tiktokUrl(exercise, equipment)).catch(() => notify('Não consegui abrir o TikTok'))}>
      <FontAwesome5 name="tiktok" size={18} color={c.text} />
    </IconButton>
  );
}
