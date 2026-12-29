import { router } from 'expo-router';
import { Button, Card, confirm, LinkRow, notify, Screen, Txt } from '@/src/components/ui';
import { useAI } from '@/src/lib/ai/coach';
import { providerOf } from '@/src/lib/ai/providers';
import { pickText, saveFile } from '@/src/lib/files';
import { exportCsv, exportJson, importJson, useStore } from '@/src/lib/store';

const attempt = async (job: () => Promise<unknown>) => { try { await job(); } catch (e) { notify('Não deu certo', e instanceof Error ? e.message : 'Tente de novo.'); } };
export default function Settings() {
  const { data } = useStore(), ai = useAI(), day = new Date().toISOString().slice(0, 10);
  const restore = () => attempt(async () => {
    const text = await pickText();
    if (text) confirm('Restaurar backup?', 'Os dados atuais do app serão substituídos.', 'Restaurar', () => attempt(async () => { await importJson(text); notify('Backup restaurado'); }));
  });
  return (
    <Screen tabs title="Ajustes">
      <LinkRow icon="zap" title="Inteligência artificial" text={ai === 'hidden' ? 'Conecte sua IA para liberar sugestões e análises' : `${providerOf(data.ai?.provider).label} conectado${ai === 'offline' ? ' · sem internet' : ''}`} onPress={() => router.push('/ia')} />
      <LinkRow icon="tool" title="Equipamentos" text={`${data.equipment.length} cadastrados`} onPress={() => router.push('/equipamentos')} />
      <Card title="Seus dados">
        <Txt>Não há conta nem servidor: tudo fica neste aparelho. Se desinstalar o app sem um backup, você perde o histórico.</Txt>
        <Button icon="download" label="Baixar minhas informações" onPress={() => attempt(() => saveFile(`replog-${day}.json`, exportJson(), 'application/json'))} />
        <Button kind="soft" icon="file-text" label="Baixar treinos em planilha (CSV)" onPress={() => attempt(() => saveFile(`replog-${day}.csv`, '\ufeff' + exportCsv(), 'text/csv'))} />
        <Button kind="soft" icon="upload" label="Restaurar um backup" onPress={restore} />
        <Txt kind="muted">O token da IA não vai no arquivo.</Txt>
      </Card>
    </Screen>
  );
}
