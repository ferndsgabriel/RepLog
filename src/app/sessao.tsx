import Feather from '@expo/vector-icons/Feather';
import * as Haptics from 'expo-haptics';
import { useKeepAwake } from 'expo-keep-awake';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Platform, Pressable, StyleSheet, View } from 'react-native';
import AIButton from '@/src/components/AIButton';
import ExerciseForm from '@/src/components/ExerciseForm';
import TikTokButton from '@/src/components/TikTokButton';
import { Button, Card, confirm, Empty, IconButton, Row, Screen, Stepper, StepperField, Txt, useColors } from '@/src/components/ui';
import { aiTargets } from '@/src/lib/ai/coach';
import { saveSession, update, useStore } from '@/src/lib/store';
import { applyTarget, doneSets, equipmentLabel, exKey, history, makeEntry } from '@/src/lib/training';
import type { Entry, SetLog } from '@/src/lib/types';

const kg = (n: number) => String(n).replace('.', ',');
const change = (fn: (e: Entry[]) => Entry[]) => update((d) => (d.active ? { active: { ...d.active, entries: fn(d.active.entries) } } : {}));
const patch = (id: string, p: Partial<Entry> | ((e: Entry) => Partial<Entry>)) => change((l) => l.map((e) => (e.id === id ? { ...e, ...(typeof p === 'function' ? p(e) : p) } : e)));

function RestTimer({ until, onEnd }: { until: number; onEnd: () => void }) {
  const [now, setNow] = useState(() => Date.now());
  const left = Math.max(0, Math.ceil((until - now) / 1000));
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 500); return () => clearInterval(t); }, []);
  useEffect(() => { if (left === 0) { if (Platform.OS !== 'web') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success); onEnd(); } }, [left, onEnd]);
  return <Row><Txt kind="heading" style={{ flex: 1 }}>Descanso {Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}</Txt><Button kind="soft" label="Pular" onPress={onEnd} /></Row>;
}

function EntryCard({ entry, onRest }: { entry: Entry; onRest: (sec: number) => void }) {
  const c = useColors(), { data, sessions } = useStore();
  const eq = data.equipment.find((q) => q.id === entry.equipmentId);
  const last = history(sessions, exKey(entry)).at(-1);
  const t = entry.target;
  const setLog = (i: number, p: Partial<SetLog>) => patch(entry.id, (e) => ({
    // Mudar uma série leva o valor para as próximas que ainda não foram feitas.
    log: e.log.map((s, j) => (j === i ? { ...s, ...p } : j > i && !s.done && p.done === undefined ? { ...s, ...p } : s)),
  }));
  return (
    <Card title={entry.name} right={<><TikTokButton exercise={entry.name} equipment={eq} /><IconButton icon="trash-2" label={`Remover ${entry.name}`} onPress={() => confirm('Remover exercício?', 'Só sai do treino de hoje.', 'Remover', () => change((l) => l.filter((e) => e.id !== entry.id)))} /></>}>
      <Txt kind="muted">{eq ? `${equipmentLabel(eq)} · ` : ''}{entry.sets}x {entry.repMin} a {entry.repMax} reps</Txt>
      <Txt><Txt style={{ fontWeight: '700' }}>Última vez: </Txt>{last ? `${new Date(last.date).toLocaleDateString('pt-BR')} · ${last.sets.map((s) => `${kg(s.kg)}×${s.reps}`).join('  ')}` : 'primeiro registro'}</Txt>
      {t && (
        <View style={[st.target, { backgroundColor: c.mainLight }]}>
          <Row><View style={{ flex: 1 }}><Txt kind="heading">{t.ai ? 'Sugestão da IA' : 'Meta de hoje'}: {t.sets}x{t.reps}{t.kg > 0 ? ` com ${kg(t.kg)} kg` : ''}</Txt></View>
            <Button label="Usar" onPress={() => patch(entry.id, (e) => ({ log: applyTarget(e, t) }))} /></Row>
          <Txt kind="muted">{t.reason}</Txt>
        </View>
      )}
      {entry.log.map((s, i) => (
        <View key={i} style={[st.set, s.done && { opacity: 0.75 }]}>
          <Txt style={{ width: 16, fontWeight: '700' }}>{i + 1}</Txt>
          <View style={{ flex: 1.15 }}><Stepper label={`carga da série ${i + 1}`} unit="kg" step={eq?.increment || 2} value={s.kg} onChange={(v) => setLog(i, { kg: v })} /></View>
          <View style={{ flex: 1 }}><Stepper label={`repetições da série ${i + 1}`} unit="reps" max={100} value={s.reps} onChange={(v) => setLog(i, { reps: Math.round(v) })} /></View>
          <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: s.done }} accessibilityLabel={`Série ${i + 1} feita`} style={[st.check, { backgroundColor: s.done ? c.main : c.field }]}
            onPress={() => { setLog(i, { done: !s.done }); if (!s.done) onRest(entry.restSec); }}><Feather name="check" size={22} color={s.done ? '#fff' : c.muted} /></Pressable>
        </View>
      ))}
      <Row>
        <IconButton icon="minus" label="Tirar última série" disabled={entry.log.length < 2 || entry.log[entry.log.length - 1].done} onPress={() => patch(entry.id, (e) => ({ log: e.log.slice(0, -1) }))} />
        <IconButton icon="plus" label="Adicionar série" onPress={() => patch(entry.id, (e) => ({ log: [...e.log, { ...(e.log[e.log.length - 1] ?? { kg: 0, reps: e.repMin }), done: false }] }))} />
        <AIButton grow label="Sugestão" onRun={async () => { const r = await aiTargets([entry]); patch(entry.id, { target: r[entry.id] }); }} />
      </Row>
    </Card>
  );
}

export default function SessionScreen() {
  useKeepAwake();
  const { data, sessions } = useStore();
  const [adding, setAdding] = useState(false);
  const [rest, setRest] = useState<number>();
  const [saving, setSaving] = useState(false);
  const endRest = () => setRest(undefined);
  const a = data.active;
  if (!a) return <Screen back title="Treino"><Empty icon="check-circle" text="Nenhum treino em andamento." /></Screen>;
  const total = a.entries.reduce((n, e) => n + e.log.length, 0), done = a.entries.reduce((n, e) => n + doneSets(e).length, 0);
  const finish = async () => {
    setSaving(true);
    const entries = a.entries.map(({ target: _t, ...e }) => ({ ...e, log: doneSets(e) })).filter((e) => e.log.length);
    await saveSession({ ...a, entries, durationMin: Math.min(300, Math.round((Date.now() - Date.parse(a.date)) / 60000)) });
    await update({ active: undefined });
    router.replace('/evolucao');
  };
  return (
    <Screen back title={a.name} subtitle={`${done} de ${total} séries feitas`} footer={<>
      {rest && <RestTimer key={rest} until={rest} onEnd={endRest} />}
      <Button icon="check" label="Finalizar treino" loading={saving} disabled={!done && !a.cardioMin} onPress={() => (done < total ? confirm('Finalizar treino?', `${total - done} séries não marcadas ficam de fora.`, 'Finalizar', finish) : finish())} />
    </>}>
      {a.entries.length > 1 && <AIButton label="Sugerir cargas do treino todo" onRun={async () => { const r = await aiTargets(a.entries); change((l) => l.map((e) => (r[e.id] ? { ...e, target: r[e.id] } : e))); }} />}
      {a.entries.map((e) => <EntryCard key={e.id} entry={e} onRest={(sec) => sec > 0 && setRest(Date.now() + sec * 1000)} />)}
      {adding ? <ExerciseForm onCancel={() => setAdding(false)} onSave={(e) => { change((l) => [...l, makeEntry(e, sessions, data.equipment)]); setAdding(false); }} />
        : <Button kind="soft" icon="plus" label="Adicionar exercício" onPress={() => setAdding(true)} />}
      <Card><StepperField label="Cardio feito" unit="minutos" step={5} max={300} value={a.cardioMin} onChange={(cardioMin) => update({ active: { ...a, cardioMin } })} /></Card>
      <Button kind="danger" label="Descartar treino" onPress={() => confirm('Descartar treino?', 'As séries marcadas serão perdidas.', 'Descartar', () => { update({ active: undefined }); router.replace('/'); })} />
    </Screen>
  );
}
const st = StyleSheet.create({
  set: { flexDirection: 'row', alignItems: 'center', gap: 6 }, check: { width: 46, height: 50, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  target: { borderRadius: 12, padding: 12, gap: 6 },
});
