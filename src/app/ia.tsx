import { useState } from 'react';
import { Linking } from 'react-native';
import { Button, Card, Chips, confirm, Field, Row, Screen, Txt } from '@/src/components/ui';
import { connect, disconnect, useAI } from '@/src/lib/ai/coach';
import { providerOf, PROVIDERS } from '@/src/lib/ai/providers';
import { update, useStore } from '@/src/lib/store';

export default function AIScreen() {
  const { data } = useStore(), status = useAI(), ai = data.ai;
  const [id, setId] = useState(ai?.provider ?? 'claude'), [token, setToken] = useState(''), [url, setUrl] = useState(ai?.baseUrl ?? '');
  const [busy, setBusy] = useState(false), [error, setError] = useState('');
  const p = providerOf(id);
  const validate = async () => {
    setBusy(true); setError('');
    try { await connect(id, token, url); setToken(''); } catch (e) { setError(e instanceof Error ? e.message : 'Não consegui validar.'); }
    setBusy(false);
  };
  return (
    <Screen back title="Inteligência artificial">
      {status !== 'hidden' && ai && (
        <Card highlight title={`${providerOf(ai.provider).label} conectado ✓`}>
          <Chips label="Modelo" options={ai.models.slice(0, 12).map((m) => ({ value: m, label: m }))} value={ai.model} onChange={(model) => update({ ai: { ...ai, model } })} />
          <Button kind="danger" label="Remover token" onPress={() => confirm('Remover token?', 'As funções de IA ficam ocultas até você conectar de novo.', 'Remover', () => { disconnect().catch(() => setError('Não consegui remover o token.')); })} />
        </Card>
      )}
      <Card title={status === 'hidden' ? 'Conectar' : 'Trocar de IA'}>
        <Chips options={PROVIDERS.map((x) => ({ value: x.id, label: x.label }))} value={id} onChange={(v) => { setId(v); setError(''); }} />
        {p.needsUrl && <><Txt kind="muted">Para serviços no padrão da OpenAI, como OpenRouter. O GitHub Copilot não oferece mais acesso público por token.</Txt>
          <Row><Field label="URL do serviço" placeholder="https://.../v1" autoCapitalize="none" autoCorrect={false} value={url} onChangeText={setUrl} /></Row></>}
        <Row><Field label="Token (chave de API)" placeholder={p.keyHint} secureTextEntry autoCapitalize="none" autoCorrect={false} value={token} onChangeText={setToken} /></Row>
        {!!error && <Txt>{error}</Txt>}
        <Button icon="check-circle" label="Validar token" loading={busy} disabled={!token.trim()} onPress={validate} />
        {p.keyUrl && <Button kind="soft" icon="external-link" label="Criar uma chave" onPress={() => Linking.openURL(p.keyUrl!)} />}
      </Card>
      <Card title="Como funciona">
        <Txt>Com a IA você gera o treino, recebe a meta de carga e repetições de cada exercício e uma análise da sua evolução.</Txt>
        <Txt kind="muted">O token fica guardado no cofre do aparelho. Ao tocar em um botão de IA, seus treinos, medidas e limitações vão direto para o provedor escolhido, que cobra pelo uso na sua conta. A assinatura do chat (Claude Pro, ChatGPT Plus) não inclui a chave de API.</Txt>
      </Card>
    </Screen>
  );
}
