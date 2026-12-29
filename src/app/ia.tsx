import { useState } from 'react';
import { Linking, Platform } from 'react-native';
import { Button, Card, Chips, confirm, Field, notify, Row, Screen, Txt } from '@/src/components/ui';
import { signInWithChatGPT } from '@/src/lib/ai/chatgpt';
import { connect, disconnect, useAI } from '@/src/lib/ai/coach';
import { CHATGPT, CreditError, providerOf, PROVIDERS } from '@/src/lib/ai/providers';
import { update, useStore } from '@/src/lib/store';

export default function AIScreen() {
  const { data } = useStore(), status = useAI(), ai = data.ai;
  const [id, setId] = useState(ai && ai.provider !== CHATGPT.id ? ai.provider : 'claude'), [token, setToken] = useState(''), [url, setUrl] = useState(ai?.baseUrl ?? '');
  const [busy, setBusy] = useState(false), [error, setError] = useState(''), [noCredit, setNoCredit] = useState(false);
  const [entering, setEntering] = useState(false), viaPlan = status !== 'hidden' && ai?.provider === CHATGPT.id;
  const p = providerOf(id);
  const signIn = async () => {
    setEntering(true);
    try { await signInWithChatGPT(); notify('Você está usando seu plano do ChatGPT', 'Os pedidos de IA do RepLog contam no limite do seu plano. Você controla isso nas configurações do ChatGPT.'); }
    catch (e) { notify('Não deu certo', e instanceof Error ? e.message : 'Tente de novo.'); }
    setEntering(false);
  };
  const validate = async () => {
    setBusy(true); setError(''); setNoCredit(false);
    try { await connect(id, token, url); setToken(''); } catch (e) { setNoCredit(e instanceof CreditError); setError(e instanceof Error ? e.message : 'Não consegui validar.'); }
    setBusy(false);
  };
  return (
    <Screen back title="Inteligência artificial">
      {status !== 'hidden' && ai && (
        <Card highlight title={`${providerOf(ai.provider).label} conectado ✓`}>
          {viaPlan && !!ai.account && <Txt kind="muted">{ai.account}</Txt>}
          <Chips label="Modelo" options={ai.models.slice(0, 12).map((m) => ({ value: m, label: m }))} value={ai.model} onChange={(model) => update({ ai: { ...ai, model } })} />
          {viaPlan && <Button kind="soft" icon="external-link" label="Ver meu uso" onPress={() => Linking.openURL('https://chatgpt.com/settings/usage')} />}
          <Button kind="danger" label={viaPlan ? 'Sair do ChatGPT' : 'Remover token'} onPress={() => confirm(viaPlan ? 'Sair do ChatGPT?' : 'Remover token?', 'As funções de IA ficam ocultas até você conectar de novo.', viaPlan ? 'Sair' : 'Remover', () => { disconnect().then((ok) => { if (!ok) notify('Você saiu neste aparelho', 'Não consegui confirmar com a OpenAI. Para garantir, desconecte o RepLog nas configurações do ChatGPT.'); }).catch(() => setError('Não consegui desconectar.')); })} />
        </Card>
      )}
      {!viaPlan && Platform.OS !== 'web' && (
        <Card title="Use seu plano do ChatGPT">
          <Txt>Entre com sua conta e use o ChatGPT ou Codex que você já paga. Sem token e sem saldo de API.</Txt>
          <Button kind="black" label="Continue with ChatGPT" loading={entering} disabled={status === 'offline'} onPress={signIn} />
        </Card>
      )}
      <Card title="Usar um token de API">
        <Chips options={PROVIDERS.map((x) => ({ value: x.id, label: x.label }))} value={id} onChange={(v) => { setId(v); setError(''); setNoCredit(false); }} />
        {p.needsUrl && <><Txt kind="muted">Para serviços no padrão da OpenAI, como OpenRouter. O GitHub Copilot não oferece mais acesso público por token.</Txt>
          <Row><Field label="URL do serviço" placeholder="https://.../v1" autoCapitalize="none" autoCorrect={false} value={url} onChangeText={setUrl} /></Row></>}
        <Row><Field label="Token (chave de API)" placeholder={p.keyHint} secureTextEntry autoCapitalize="none" autoCorrect={false} value={token} onChangeText={setToken} /></Row>
        {!!error && <Txt>{error}</Txt>}
        {noCredit && p.billingUrl && <Button icon="credit-card" label="Adicionar créditos" onPress={() => Linking.openURL(p.billingUrl!)} />}
        <Button icon="check-circle" label="Validar token" loading={busy} disabled={!token.trim()} onPress={validate} />
        {p.keyUrl && <Button kind="soft" icon="external-link" label="Criar uma chave" onPress={() => Linking.openURL(p.keyUrl!)} />}
      </Card>
      <Card title="Como funciona">
        <Txt>Com a IA você gera o treino, recebe a meta de carga e repetições de cada exercício e uma análise da sua evolução.</Txt>
        <Txt kind="muted">Seu acesso fica guardado no cofre do aparelho. Ao tocar em um botão de IA, seus treinos, medidas e limitações vão direto para o provedor escolhido. Com o plano do ChatGPT, o uso conta no limite do plano; com token, é cobrado na sua conta de API. A assinatura do Claude não vale aqui: a Anthropic não permite login com ela em outros apps.</Txt>
      </Card>
    </Screen>
  );
}
