import { router } from 'expo-router';
import { Button, Card, confirm, Empty, Row, Screen, Txt } from '@/src/components/ui';
import { WEEKDAYS } from '@/src/lib/catalog';
import { update, useStore } from '@/src/lib/store';
import { doneSets, startSession, uid, weekStart } from '@/src/lib/training';
import type { PlanDay, Session } from '@/src/lib/types';

export default function Train() {
  const { data, sessions } = useStore();
  const { plan, active, equipment } = data;
  const today = new Date().getDay();
  const week = sessions.filter((s) => new Date(s.date) >= weekStart(new Date()));
  const doneIds = new Set(week.map((s) => s.dayId));
  const go = (session: Session) => {
    const open = () => { update({ active: session }); router.push('/sessao'); };
    if (active) confirm('Treino em andamento', `Descartar "${active.name}" e começar outro?`, 'Descartar', open); else open();
  };
  const days = [...(plan?.days ?? [])].sort((a, b) => ((a.weekday - today + 7) % 7) - ((b.weekday - today + 7) % 7));
  const card = (d: PlanDay) => (
    <Card key={d.id} highlight={d.weekday === today} title={d.name} right={<Txt kind="muted">{d.weekday === today ? 'Hoje' : WEEKDAYS[d.weekday]}{doneIds.has(d.id) ? ' · feito ✓' : ''}</Txt>}>
      <Txt kind="muted">{d.exercises.map((e) => e.name).join(', ') || 'Sem exercícios'}</Txt>
      <Txt kind="muted">{d.exercises.reduce((a, e) => a + e.sets, 0)} séries{d.cardioMin ? ` · ${d.cardioMin} min de cardio` : ''}</Txt>
      <Button icon="play" kind={d.weekday === today ? 'primary' : 'soft'} label="Começar treino" disabled={!d.exercises.length} onPress={() => go(startSession(d, sessions, equipment))} />
    </Card>
  );
  return (
    <Screen tabs title="Treinar" subtitle={`${week.length} de ${plan?.days.length ?? data.prefs.weekdays.length} treinos nesta semana`}>
      {active && (
        <Card highlight title="Treino em andamento">
          <Txt>{active.name} · {active.entries.reduce((a, e) => a + doneSets(e).length, 0)} séries feitas</Txt>
          <Button icon="play" label="Continuar" onPress={() => router.push('/sessao')} />
        </Card>
      )}
      {plan ? days.map(card) : (
        <Empty icon="clipboard" text="Você ainda não tem um treino. Diga seus dias, seu tempo e seu objetivo para montar o primeiro.">
          <Row><Button label="Montar meu treino" onPress={() => router.push('/gerar')} /></Row>
        </Empty>
      )}
      <Button kind="soft" icon="plus" label="Treino livre" onPress={() => go({ id: uid(), date: new Date().toISOString(), name: 'Treino livre', entries: [], cardioMin: 0 })} />
    </Screen>
  );
}
