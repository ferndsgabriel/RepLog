import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import ExerciseForm from '@/src/components/ExerciseForm';
import TikTokButton from '@/src/components/TikTokButton';
import { Button, Card, Chips, confirm, Empty, Field, IconButton, Row, Screen, StepperField, Txt } from '@/src/components/ui';
import { labelOf, MUSCLES, WEEKDAYS } from '@/src/lib/catalog';
import { update, useStore } from '@/src/lib/store';
import { equipmentLabel } from '@/src/lib/training';
import type { Exercise, PlanDay } from '@/src/lib/types';

export default function DayScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { plan, equipment } = useStore().data;
  const [editing, setEditing] = useState<string>();
  const day = plan?.days.find((d) => d.id === id);
  if (!day) return <Screen back title="Treino"><Empty icon="help-circle" text="Este treino não existe mais." /></Screen>;
  const put = (p: Partial<PlanDay>) => update((d) => (d.plan ? { plan: { ...d.plan, days: d.plan.days.map((x) => (x.id === id ? { ...x, ...p } : x)) } } : {}));
  const list = day.exercises;
  const up = (i: number) => put({ exercises: list.map((e, j) => (j === i - 1 ? list[i] : j === i ? list[i - 1] : e)) });
  const save = (e: Exercise) => { put({ exercises: list.some((x) => x.id === e.id) ? list.map((x) => (x.id === e.id ? e : x)) : [...list, e] }); setEditing(undefined); };
  return (
    <Screen back title={day.name || 'Treino'}>
      <Card>
        <Row><Field label="Nome" value={day.name} onChangeText={(name) => put({ name })} /></Row>
        <Chips label="Dia" options={WEEKDAYS.map((label, value) => ({ label, value }))} value={day.weekday} onChange={(weekday) => put({ weekday })} />
        <StepperField label="Cardio" unit="minutos" step={5} max={120} value={day.cardioMin} onChange={(cardioMin) => put({ cardioMin })} />
      </Card>
      {list.map((e, i) => editing === e.id ? <ExerciseForm key={e.id} value={e} onSave={save} onCancel={() => setEditing(undefined)} /> : (
        <Card key={e.id} title={e.name} right={<TikTokButton exercise={e.name} equipment={equipment.find((q) => q.id === e.equipmentId)} />}>
          <Txt kind="muted">{labelOf(MUSCLES, e.muscle)} · {e.sets}x {e.repMin} a {e.repMax} · descanso {e.restSec}s{'\n'}{equipmentLabel(equipment.find((q) => q.id === e.equipmentId))}</Txt>
          <Row>
            <Button grow kind="soft" icon="edit-2" label="Editar" onPress={() => setEditing(e.id)} />
            <IconButton icon="arrow-up" label={`Subir ${e.name}`} disabled={i === 0} onPress={() => up(i)} />
            <IconButton icon="trash-2" label={`Remover ${e.name}`} onPress={() => put({ exercises: list.filter((x) => x.id !== e.id) })} />
          </Row>
        </Card>
      ))}
      {editing === 'new' ? <ExerciseForm onSave={save} onCancel={() => setEditing(undefined)} /> : <Button kind="soft" icon="plus" label="Adicionar exercício" onPress={() => setEditing('new')} />}
      <Button kind="danger" label="Excluir este dia" onPress={() => confirm('Excluir este dia?', 'O histórico continua salvo.', 'Excluir', () => { update((d) => (d.plan ? { plan: { ...d.plan, days: d.plan.days.filter((x) => x.id !== id) } } : {})); router.replace('/montar'); })} />
    </Screen>
  );
}
