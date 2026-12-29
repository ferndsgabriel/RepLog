import { useState } from 'react';
import { Button, Card, Chips, confirm, Empty, Field, IconButton, Row, Screen, StepperField, toggle, Txt } from '@/src/components/ui';
import { COMMON_GYM, EQUIPMENT_TYPES, labelOf, MUSCLES } from '@/src/lib/catalog';
import { update, useStore } from '@/src/lib/store';
import { norm, uid } from '@/src/lib/training';
import type { Equipment } from '@/src/lib/types';

function Form({ value, onClose }: { value?: Equipment; onClose: () => void }) {
  const [e, setE] = useState<Equipment>(value ?? { id: uid(), name: '', purpose: '', type: 'pesos', muscles: [], increment: 5 });
  const put = (p: Partial<Equipment>) => setE((o) => ({ ...o, ...p }));
  const save = () => {
    const item = { ...e, name: e.name.trim(), purpose: e.purpose.trim() };
    update((d) => ({ equipment: d.equipment.some((x) => x.id === e.id) ? d.equipment.map((x) => (x.id === e.id ? item : x)) : [...d.equipment, item] }));
    onClose();
  };
  return (
    <Card title={value ? 'Editar equipamento' : 'Novo equipamento'}>
      <Row><Field label="Nome" placeholder="Ex.: Supino máquina" value={e.name} onChangeText={(name) => put({ name })} /></Row>
      <Row><Field label="Para que serve" placeholder="Ex.: Empurrar na horizontal" value={e.purpose} onChangeText={(purpose) => put({ purpose })} /></Row>
      <Chips label="Tipo" options={EQUIPMENT_TYPES} value={e.type} onChange={(type) => put({ type })} />
      <Chips ordered label="Músculos (o principal primeiro)" options={MUSCLES} value={e.muscles} onChange={(m) => put({ muscles: toggle(e.muscles, m) })} />
      <StepperField label="Menor aumento de carga" unit="kg" step={0.5} min={0.5} max={50} value={e.increment} onChange={(increment) => put({ increment })} />
      <Txt kind="muted">As sugestões de carga sobem neste salto. Com anilhas, conte os dois lados.</Txt>
      <Row><Button grow kind="soft" label="Cancelar" onPress={onClose} /><Button grow label="Salvar" disabled={!e.name.trim() || !e.muscles.length} onPress={save} /></Row>
    </Card>
  );
}
export default function EquipmentScreen() {
  const { equipment } = useStore().data;
  const [editing, setEditing] = useState<string>();
  const close = () => setEditing(undefined);
  const missing = COMMON_GYM.filter((g) => !equipment.some((e) => norm(e.name) === norm(g.name)));
  return (
    <Screen back title="Equipamentos">
      {editing === 'new' ? <Form onClose={close} /> : <Button icon="plus" label="Cadastrar equipamento" onPress={() => setEditing('new')} />}
      {missing.length > 0 && <Button kind="soft" icon="download" label={`Adicionar ${missing.length} comuns de academia`} onPress={() => update((d) => ({ equipment: [...d.equipment, ...missing.map((g) => ({ ...g, id: uid() }))] }))} />}
      {!equipment.length && <Empty icon="tool" text="Cadastre o que você tem para treinar. O treino gerado e os vídeos usam essa lista." />}
      {equipment.map((e) => editing === e.id ? <Form key={e.id} value={e} onClose={close} /> : (
        <Card key={e.id} title={e.name} right={<><IconButton icon="edit-2" label={`Editar ${e.name}`} onPress={() => setEditing(e.id)} />
          <IconButton icon="trash-2" label={`Excluir ${e.name}`} onPress={() => confirm('Excluir equipamento?', 'Exercícios que usam ele ficam sem equipamento definido.', 'Excluir', () => update((d) => ({ equipment: d.equipment.filter((x) => x.id !== e.id) })))} /></>}>
          <Txt kind="muted">{[e.purpose, labelOf(EQUIPMENT_TYPES, e.type), e.muscles.map((m) => labelOf(MUSCLES, m)).join(', '), `+${String(e.increment).replace('.', ',')} kg`].filter(Boolean).join(' · ')}</Txt>
        </Card>
      ))}
    </Screen>
  );
}
