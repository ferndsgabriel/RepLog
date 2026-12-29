import { useState } from 'react';
import { MUSCLES } from '../lib/catalog';
import { useStore } from '../lib/store';
import { uid } from '../lib/training';
import type { Exercise } from '../lib/types';
import { Button, Card, Chips, Field, Row, StepperField } from './ui';

/** Formulário de exercício, usado no plano e durante o treino. */
export default function ExerciseForm({ value, onSave, onCancel }: { value?: Exercise; onSave: (e: Exercise) => void; onCancel: () => void }) {
  const { equipment } = useStore().data;
  const [e, setE] = useState<Exercise>(value ?? { id: uid(), name: '', muscle: 'peito', sets: 3, repMin: 8, repMax: 12, restSec: 90 });
  const put = (p: Partial<Exercise>) => setE((o) => ({ ...o, ...p }));
  return (
    <Card title={value ? 'Editar exercício' : 'Novo exercício'}>
      <Row><Field label="Nome" placeholder="Ex.: Supino reto" value={e.name} onChangeText={(name) => put({ name })} /></Row>
      <Chips label="Músculo principal" options={MUSCLES} value={e.muscle} onChange={(muscle) => put({ muscle })} />
      {equipment.length > 0 && <Chips label="Equipamento" value={e.equipmentId} onChange={(id) => put({ equipmentId: id === e.equipmentId ? undefined : id })}
        options={equipment.filter((q) => q.muscles.includes(e.muscle) || q.id === e.equipmentId).map((q) => ({ value: q.id as string | undefined, label: q.name }))} />}
      <StepperField label="Séries" value={e.sets} min={1} max={10} onChange={(sets) => put({ sets })} />
      <StepperField label="Repetições mínimas" value={e.repMin} min={1} max={50} onChange={(repMin) => put({ repMin })} />
      <StepperField label="Repetições máximas" value={e.repMax} min={1} max={50} onChange={(repMax) => put({ repMax })} />
      <StepperField label="Descanso" unit="segundos" value={e.restSec} step={15} max={600} onChange={(restSec) => put({ restSec })} />
      <Row><Button grow kind="soft" label="Cancelar" onPress={onCancel} />
        <Button grow label="Salvar" disabled={!e.name.trim()} onPress={() => onSave({ ...e, name: e.name.trim(), repMin: Math.round(Math.min(e.repMin, e.repMax)), repMax: Math.round(Math.max(e.repMin, e.repMax)), sets: Math.round(e.sets) })} /></Row>
    </Card>
  );
}
