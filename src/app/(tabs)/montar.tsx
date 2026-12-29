import { router } from 'expo-router';
import { Button, Card, Empty, LinkRow, Screen, Txt } from '@/src/components/ui';
import { labelOf, MUSCLES, VOLUMES, WEEKDAYS } from '@/src/lib/catalog';
import { update, useStore } from '@/src/lib/store';
import { uid } from '@/src/lib/training';

export default function Build() {
  const { plan, equipment, prefs } = useStore().data;
  const addDay = () => {
    const id = uid(), taken = plan?.days.map((d) => d.weekday) ?? [];
    const weekday = [1, 2, 3, 4, 5, 6, 0].find((d) => !taken.includes(d)) ?? 1;
    update((d) => ({ plan: { ...(d.plan ?? { name: 'Meu treino', createdAt: new Date().toISOString(), volume: prefs.volume }), days: [...(d.plan?.days ?? []), { id, name: 'Novo treino', weekday, cardioMin: 0, exercises: [] }] } }));
    router.push(`/dia/${id}`);
  };
  const sets: Record<string, number> = {};
  plan?.days.forEach((d) => d.exercises.forEach((e) => { sets[e.muscle] = (sets[e.muscle] ?? 0) + e.sets; }));
  return (
    <Screen tabs title="Montar treino">
      <Button icon="sliders" label={plan ? 'Gerar um novo treino' : 'Gerar meu treino'} onPress={() => router.push('/gerar')} />
      <LinkRow icon="tool" title="Meus equipamentos" text={equipment.length ? `${equipment.length} cadastrados` : 'Cadastre para o treino usar só o que você tem'} onPress={() => router.push('/equipamentos')} />
      {plan ? <>
        <Card title={plan.name}>
          <Txt kind="muted">{labelOf(VOLUMES, plan.volume)}</Txt>
          {!!plan.rationale && <Txt>{plan.rationale}</Txt>}
          <Txt kind="muted">Séries por semana: {MUSCLES.filter((m) => sets[m.value]).map((m) => `${m.label} ${sets[m.value]}`).join(' · ') || 'nenhuma ainda'}</Txt>
        </Card>
        {[...plan.days].sort((a, b) => ((a.weekday + 6) % 7) - ((b.weekday + 6) % 7)).map((d) => <LinkRow key={d.id} icon="edit-2" title={`${WEEKDAYS[d.weekday]} · ${d.name}`} text={d.exercises.map((e) => `${e.name} ${e.sets}x`).join(', ') || 'Toque para adicionar exercícios'} onPress={() => router.push(`/dia/${d.id}`)} />)}
      </> : <Empty icon="clipboard" text="Gere um treino pronto ou monte dia por dia." />}
      <Button kind="soft" icon="plus" label="Adicionar dia manualmente" onPress={addDay} />
    </Screen>
  );
}
