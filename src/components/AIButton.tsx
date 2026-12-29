import { useState } from 'react';
import { useAI } from '../lib/ai/coach';
import { Button, notify, Txt } from './ui';

/** Botão de IA: oculto sem token, desabilitado sem internet. Trata carregamento e erro. */
export default function AIButton({ label, onRun, primary, grow }: { label: string; onRun: () => Promise<void>; primary?: boolean; grow?: boolean }) {
  const status = useAI();
  const [busy, setBusy] = useState(false);
  if (status === 'hidden') return null;
  const run = async () => {
    setBusy(true);
    try { await onRun(); } catch (e) { notify('Não deu certo', e instanceof Error ? e.message : 'Tente de novo.'); }
    setBusy(false);
  };
  return (
    <>
      <Button grow={grow} kind={primary ? 'primary' : 'soft'} icon={status === 'offline' ? 'wifi-off' : 'zap'} label={busy ? 'Pensando...' : label} loading={busy} disabled={status === 'offline'} onPress={run} />
      {status === 'offline' && !grow && <Txt kind="muted">Indisponível sem internet.</Txt>}
    </>
  );
}
