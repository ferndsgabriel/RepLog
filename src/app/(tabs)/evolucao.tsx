import { useState } from 'react';
import { View } from 'react-native';
import AIButton from '@/src/components/AIButton';
import LineChart, { fmt } from '@/src/components/LineChart';
import { Card, Chips, confirm, Empty, IconButton, Row, Screen, Txt, useColors } from '@/src/components/ui';
import { aiAnalysis, useAI } from '@/src/lib/ai/coach';
import { MUSCLES } from '@/src/lib/catalog';
import { deleteSession, useStore } from '@/src/lib/store';
import { doneSets, exKey, history, volumeTargets, weeklySets, weekStart } from '@/src/lib/training';

const PERIODS = [{ value: 30, label: '30 dias' }, { value: 90, label: '90 dias' }, { value: 36500, label: 'Tudo' }];
const METRICS = [
  { value: 'best' as const, label: 'Força', unit: 'kg', hint: 'Estimativa da carga máxima para 1 repetição' },
  { value: 'top' as const, label: 'Carga', unit: 'kg', hint: 'Maior peso usado no treino' },
  { value: 'volume' as const, label: 'Volume', unit: 'kg', hint: 'Soma de carga × repetições' },
  { value: 'reps' as const, label: 'Repetições', unit: 'reps', hint: 'Maior número de repetições em uma série' },
];

export default function Progress() {
  const { sessions, data } = useStore(), c = useColors(), ai = useAI();
  const [key, setKey] = useState<string>();
  const [metric, setMetric] = useState<(typeof METRICS)[number]['value']>('best');
  const [period, setPeriod] = useState(90);
  const [now] = useState(() => Date.now());
  if (!sessions.length) return <Screen tabs title="Evolução"><Empty icon="trending-up" text="Finalize seu primeiro treino para ver os gráficos de evolução." /></Screen>;

  const names = new Map<string, string>();
  [...sessions].reverse().forEach((s) => s.entries.forEach((e) => {
    const k = exKey(e), eq = data.equipment.find((q) => q.id === e.equipmentId);
    if (!names.has(k)) names.set(k, eq && !e.name.includes(eq.name) ? `${e.name} (${eq.name})` : e.name);
  }));
  const current = key && names.has(key) ? key : names.keys().next().value;
  const m = METRICS.find((x) => x.value === metric)!;
  const inPeriod = (d: string) => Date.parse(d) > now - period * 864e5;
  const points = current ? history(sessions, current).filter((h) => inPeriod(h.date)).map((h) => ({ date: h.date, value: h[metric] })) : [];
  const first = points[0]?.value, delta = points.length > 1 ? points[points.length - 1].value - first : 0;

  const weeks = new Map<string, number>();
  sessions.filter((s) => inPeriod(s.date)).forEach((s) => {
    const w = weekStart(new Date(s.date)).toISOString();
    weeks.set(w, (weeks.get(w) ?? 0) + s.entries.flatMap(doneSets).reduce((a, x) => a + x.kg * x.reps, 0));
  });
  const thisWeek = weeklySets(sessions), targets = volumeTargets(data.prefs, sessions);
  return (
    <Screen tabs title="Evolução" subtitle={`${sessions.length} treinos registrados`}>
      <Chips options={PERIODS} value={period} onChange={setPeriod} />
      {current && <Card title="Por exercício">
        <Chips options={[...names].slice(0, 20).map(([value, label]) => ({ value, label }))} value={current} onChange={setKey} />
        <Chips options={METRICS} value={metric} onChange={setMetric} />
        {points.length ? <LineChart key={`${current}${metric}${period}`} data={points} unit={m.unit} label={`${names.get(current)}, ${m.label}`} /> : <Txt kind="muted">Sem registros neste período.</Txt>}
        {points.length > 1 && <Txt style={{ fontWeight: '700' }}>{delta >= 0 ? '+' : ''}{fmt(delta)} {m.unit}{first ? ` (${delta >= 0 ? '+' : ''}${fmt((delta / first) * 100)}%)` : ''} no período</Txt>}
      </Card>}
      <Card title="Séries por músculo nesta semana">
        {MUSCLES.map(({ value, label }) => {
          const n = thisWeek[value] ?? 0, t = targets[value];
          return <View key={value} style={{ gap: 4 }}><Row><Txt style={{ flex: 1 }}>{label}</Txt><Txt kind="muted">{n} de {t}</Txt></Row>
            <View style={{ height: 8, borderRadius: 4, backgroundColor: c.field, overflow: 'hidden' }}><View style={{ height: 8, borderRadius: 4, width: `${Math.min(100, (n / t) * 100)}%`, backgroundColor: c.accent }} /></View></View>;
        })}
        <Txt kind="muted">A meta vem do volume e das prioridades que você escolheu.</Txt>
      </Card>
      {weeks.size > 0 && <Card title="Carga total por semana"><LineChart data={[...weeks].map(([date, value]) => ({ date, value }))} unit="kg" label="Carga total por semana" /></Card>}
      {(ai !== 'hidden' || data.analysis) && <Card title="Análise da IA">
        {data.analysis ? <>
          <Txt kind="muted">{new Date(data.analysis.date).toLocaleDateString('pt-BR')}</Txt>
          <Txt>{data.analysis.summary}</Txt>
          {data.analysis.insights.map((x) => <Txt key={x}>• {x}</Txt>)}
          {data.analysis.actions.length > 0 && <Txt style={{ fontWeight: '700' }}>Para a próxima semana</Txt>}
          {data.analysis.actions.map((x) => <Txt key={x}>→ {x}</Txt>)}
        </> : <Txt kind="muted">A IA lê seus treinos, volume e peso e diz o que ajustar.</Txt>}
        <AIButton label={data.analysis ? 'Analisar de novo' : 'Analisar minha evolução'} onRun={aiAnalysis} />
      </Card>}
      <Card title="Últimos treinos">
        {[...sessions].reverse().slice(0, 10).map((s) => (
          <Row key={s.id}><View style={{ flex: 1 }}><Txt style={{ fontWeight: '600' }}>{s.name}</Txt>
            <Txt kind="muted">{new Date(s.date).toLocaleDateString('pt-BR')} · {s.entries.reduce((a, e) => a + doneSets(e).length, 0)} séries{s.durationMin ? ` · ${s.durationMin} min` : ''}{s.cardioMin ? ` · cardio ${s.cardioMin} min` : ''}</Txt></View>
            <IconButton icon="trash-2" label={`Excluir ${s.name}`} onPress={() => confirm('Excluir este treino?', 'Ele sai do histórico e dos gráficos.', 'Excluir', () => deleteSession(s))} /></Row>
        ))}
      </Card>
    </Screen>
  );
}
