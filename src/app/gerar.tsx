import { router } from 'expo-router';
import AIButton from '@/src/components/AIButton';
import { Button, Card, Chips, confirm, Field, LinkRow, Screen, StepperField, toggle, Txt } from '@/src/components/ui';
import { aiPlan, useAI } from '@/src/lib/ai/coach';
import { GOALS, LEVELS, MUSCLES, VOLUMES, WEEKDAYS } from '@/src/lib/catalog';
import { getState, update, useStore } from '@/src/lib/store';
import { buildPlan } from '@/src/lib/training';
import type { Plan, Prefs } from '@/src/lib/types';

export default function Generate() {
  const { data, sessions } = useStore(), ai = useAI(), p = data.prefs;
  const put = (x: Partial<Prefs>) => update((d) => ({ prefs: { ...d.prefs, ...x } }));
  const save = (plan: Plan) => { update({ plan }); router.replace('/montar'); };
  const offer = (plan: Plan) => (getState().data.plan ? confirm('Trocar o treino atual?', 'Seu histórico continua salvo.', 'Trocar', () => save(plan)) : save(plan));
  const noDays = !p.weekdays.length;
  return (
    <Screen back title="Monte seu treino">
      <Card>
        <Chips label="Dias em que posso treinar" options={WEEKDAYS.map((label, value) => ({ label, value }))} value={p.weekdays} onChange={(d) => put({ weekdays: toggle(p.weekdays, d) })} />
        <StepperField label="Tempo de treino" unit="minutos" step={5} min={15} max={180} value={p.minutes} onChange={(minutes) => put({ minutes })} />
        <StepperField label="Tempo de cardio" unit="minutos" step={5} max={120} value={p.cardioMin} onChange={(cardioMin) => put({ cardioMin })} />
      </Card>
      <Card>
        <Chips label="Objetivo" options={GOALS} value={p.goal} onChange={(goal) => update((d) => ({ prefs: { ...d.prefs, goal }, profile: d.profile && { ...d.profile, goal } }))} />
        <Chips label="Nível" options={LEVELS} value={p.level} onChange={(level) => put({ level })} />
      </Card>
      <Card>
        <Chips ordered label="Deseja priorizar algum músculo?" options={MUSCLES} value={p.priorities} onChange={(m) => put({ priorities: toggle(p.priorities, m) })} />
        <Txt kind="muted">Toque na ordem de importância. O número 1 recebe mais séries e vem primeiro no treino.</Txt>
      </Card>
      <Card><Chips label="Volume" options={VOLUMES} value={p.volume} onChange={(volume) => put({ volume })} /></Card>
      <Card><Field multiline label="Dores ou limitações (opcional)" placeholder="Ex.: dor no ombro ao empurrar acima da cabeça" value={p.limitations} onChangeText={(limitations) => put({ limitations })} />
        <Txt kind="muted">Só a IA considera este campo. O gerador básico não filtra exercícios por dor.</Txt></Card>
      <LinkRow icon="tool" title="Equipamentos" text={data.equipment.length ? `${data.equipment.length} cadastrados` : 'Nenhum: vou supor uma academia completa'} onPress={() => router.push('/equipamentos')} />
      {noDays ? <Txt>Escolha pelo menos um dia para continuar.</Txt> : <>
        <AIButton primary label="Gerar com IA" onRun={async () => offer(await aiPlan(p))} />
        <Button kind={ai === 'hidden' ? 'primary' : 'soft'} icon="clipboard" label={ai === 'hidden' ? 'Gerar treino' : 'Gerar sem IA'} onPress={() => offer(buildPlan(p, data.equipment, sessions))} />
      </>}
    </Screen>
  );
}
