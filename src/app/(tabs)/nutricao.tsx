import { useState } from 'react';
import { View } from 'react-native';
import LineChart from '@/src/components/LineChart';
import { Button, Card, Chips, Field, Row, Screen, toNumber, Txt, useColors } from '@/src/components/ui';
import { ACTIVITIES, GOALS, labelOf, SEXES } from '@/src/lib/catalog';
import { nutrition } from '@/src/lib/nutrition';
import { update, useStore } from '@/src/lib/store';
import type { Profile } from '@/src/lib/types';

const text = (n?: number) => (n === undefined ? '' : String(n).replace('.', ','));
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}T12:00:00`; };
const logWeight = (kg: number) => update((d) => ({ profile: d.profile && { ...d.profile, weight: kg }, bodyLog: [...d.bodyLog.filter((b) => b.date !== today()), { date: today(), kg }] }));

function ProfileForm({ onDone }: { onDone?: () => void }) {
  const { profile: p, prefs } = useStore().data;
  const [f, setF] = useState({ weight: text(p?.weight), height: text(p?.height), age: text(p?.age), bodyFat: text(p?.bodyFat) });
  const [sex, setSex] = useState<Profile['sex'] | undefined>(p?.sex), [activity, setActivity] = useState(p?.activity ?? 'moderatelyActive'), [goal, setGoal] = useState(p?.goal ?? prefs.goal);
  const n = { weight: toNumber(f.weight), height: toNumber(f.height), age: toNumber(f.age), bodyFat: toNumber(f.bodyFat) };
  const between = (v: number | undefined, a: number, b: number) => v !== undefined && v >= a && v <= b;
  const error = !between(n.weight, 30, 350) ? 'Informe o peso em kg.' : !between(n.height, 120, 230) ? 'Informe a altura em centímetros, por exemplo 175.'
    : !between(n.age, 18, 100) ? 'O cálculo vale para adultos, de 18 a 100 anos.' : f.bodyFat && !between(n.bodyFat, 3, 60) ? 'A gordura corporal deve ficar entre 3 e 60%.' : !sex ? 'Escolha o sexo.' : undefined;
  const save = () => {
    const profile: Profile = { weight: n.weight!, height: n.height!, age: n.age!, bodyFat: n.bodyFat, sex: sex!, activity, goal };
    update((d) => ({ profile, prefs: { ...d.prefs, goal } }));
    if (p?.weight !== profile.weight) logWeight(profile.weight);
    onDone?.();
  };
  const input = (k: keyof typeof f, label: string) => <Field label={label} keyboardType="decimal-pad" value={f[k]} onChangeText={(v) => setF({ ...f, [k]: v })} />;
  return (
    <Card title="Seus dados">
      <Row>{input('weight', 'Peso (kg)')}{input('height', 'Altura (cm)')}</Row>
      <Row>{input('age', 'Idade')}{input('bodyFat', 'Gordura % (opcional)')}</Row>
      <Chips label="Sexo" options={SEXES} value={sex} onChange={setSex} />
      <Chips label="Atividade no dia a dia, contando os treinos" options={ACTIVITIES} value={activity} onChange={setActivity} />
      <Chips label="Objetivo" options={GOALS} value={goal} onChange={setGoal} />
      {error && <Txt kind="muted">{error}</Txt>}
      <Button label="Calcular" disabled={!!error} onPress={save} />
    </Card>
  );
}
export default function Nutrition() {
  const { profile, bodyLog } = useStore().data, c = useColors();
  const [editing, setEditing] = useState(false), [kg, setKg] = useState('');
  if (!profile || editing) return <Screen tabs title="Nutrição" subtitle="Tudo fica salvo só no seu aparelho"><ProfileForm onDone={() => setEditing(false)} /></Screen>;
  const n = nutrition(profile), weight = toNumber(kg), color: Record<string, string> = { protein: c.danger, carbs: c.orange, fat: c.accent };
  return (
    <Screen tabs title="Nutrição">
      <Card highlight title="Calorias por dia" right={<Button kind="soft" icon="edit-2" label="Editar" onPress={() => setEditing(true)} />}>
        <Txt kind="big" color={c.accent}>{n.target} kcal</Txt>
        <Txt>Para {labelOf(GOALS, profile.goal).toLowerCase()}. Seu gasto estimado é {n.tdee} kcal, com {n.bmr} em repouso.</Txt>
      </Card>
      <Card title="Distribuição">
        {n.macros.map((m) => (
          <View key={m.key} style={{ gap: 4 }}><Row><Txt style={{ flex: 1, fontWeight: '600' }}>{m.label}</Txt><Txt>{m.grams} g <Txt kind="muted">{m.percent}%</Txt></Txt></Row>
            <View style={{ height: 8, borderRadius: 4, backgroundColor: c.field }}><View style={{ height: 8, borderRadius: 4, width: `${Math.min(100, m.percent)}%`, backgroundColor: color[m.key] }} /></View></View>
        ))}
        <Txt kind="muted">Em 4 refeições: cerca de {Math.round(n.macros[0].grams / 4)} g de proteína em cada. Água: {String(n.water).replace('.', ',')} L por dia.</Txt>
      </Card>
      <Card title="Composição"><Txt>IMC {text(n.bmi)}{n.lean ? ` · massa magra ${text(n.lean)} kg · gordura ${text(profile.bodyFat)}%` : ' · informe a gordura corporal para um cálculo mais preciso'}</Txt></Card>
      <Card title="Peso corporal">
        {bodyLog.length > 0 && <LineChart data={[...bodyLog].sort((a, b) => a.date.localeCompare(b.date)).map((b) => ({ date: b.date, value: b.kg }))} unit="kg" label="Peso corporal" />}
        <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 10 }}><Field label="Peso de hoje (kg)" keyboardType="decimal-pad" value={kg} onChangeText={setKg} />
          <Button label="Registrar" disabled={!weight || weight < 30 || weight > 350} onPress={() => { logWeight(weight!); setKg(''); }} /></View>
      </Card>
      <Txt kind="muted">São estimativas para adultos saudáveis. Em caso de doença, gravidez ou transtorno alimentar, procure um nutricionista.</Txt>
    </Screen>
  );
}
