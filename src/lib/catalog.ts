// Conteúdo do app: para mudar textos, opções ou exercícios, edite só este arquivo.
import type { Equipment, EquipmentType, Goal, Level, Muscle, Volume } from './types.ts';

export type Option<T> = { value: T; label: string; hint?: string };

export const MUSCLES: Option<Muscle>[] = [
  { value: 'peito', label: 'Peito' }, { value: 'costas', label: 'Costas' }, { value: 'ombros', label: 'Ombros' },
  { value: 'biceps', label: 'Bíceps' }, { value: 'triceps', label: 'Tríceps' }, { value: 'quadriceps', label: 'Quadríceps' },
  { value: 'posterior', label: 'Posterior' }, { value: 'gluteos', label: 'Glúteos' },
  { value: 'panturrilha', label: 'Panturrilha' }, { value: 'abdomen', label: 'Abdômen' },
];
export const EQUIPMENT_TYPES: Option<EquipmentType>[] = [
  { value: 'livre', label: 'Peso livre', hint: 'Barra, halteres' },
  { value: 'anilha', label: 'Máquina de anilha', hint: 'Você coloca as anilhas' },
  { value: 'pesos', label: 'Máquina com pesos próprios', hint: 'Bateria de pesos, você escolhe no pino' },
  { value: 'polia', label: 'Polia / cabo', hint: 'Crossover, puxada' },
  { value: 'corporal', label: 'Peso do corpo', hint: 'Barra fixa, paralela' },
];
export const GOALS: Option<Goal>[] = [
  { value: 'gainMuscle', label: 'Ganhar massa' }, { value: 'loseFat', label: 'Perder gordura' },
  { value: 'loseWeight', label: 'Perder peso' }, { value: 'maintainWeight', label: 'Manter' }, { value: 'gainWeight', label: 'Ganhar peso' },
];
export const LEVELS: Option<Level>[] = [
  { value: 'iniciante', label: 'Iniciante' }, { value: 'intermediario', label: 'Intermediário' }, { value: 'avancado', label: 'Avançado' },
];
export const VOLUMES: Option<Volume>[] = [
  { value: 'low', label: 'Low volume', hint: 'Cerca de 6 séries por músculo na semana, com alta intensidade' },
  { value: 'medium', label: 'Medium volume', hint: 'Cerca de 10 séries por músculo na semana' },
  { value: 'high', label: 'High volume', hint: 'Cerca de 16 séries por músculo na semana' },
  { value: 'adapted', label: 'Adaptado para mim', hint: 'Parte do volume que você já faz e sobe aos poucos' },
];
export const ACTIVITIES: Option<string>[] = [
  { value: 'sedentary', label: 'Sedentário' }, { value: 'lightlyActive', label: 'Leve' },
  { value: 'moderatelyActive', label: 'Moderado' }, { value: 'veryActive', label: 'Muito ativo' }, { value: 'extraActive', label: 'Extremo' },
];
export const SEXES: Option<'male' | 'female'>[] = [{ value: 'male', label: 'Masculino' }, { value: 'female', label: 'Feminino' }];
export const WEEKDAYS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

export const labelOf = <T,>(options: Option<T>[], value: T) => options.find((o) => o.value === value)?.label ?? String(value);

type LibItem = { name: string; muscle: Muscle; type: EquipmentType; tool?: string; reps?: [number, number] };
const C: [number, number] = [6, 10];
/** Exercícios usados pelo gerador sem IA, do mais ao menos prioritário em cada músculo. */
export const LIBRARY: LibItem[] = [
  { name: 'Supino reto com barra', muscle: 'peito', type: 'livre', tool: 'barra', reps: C },
  { name: 'Supino inclinado com halteres', muscle: 'peito', type: 'livre', tool: 'halter' },
  { name: 'Crucifixo na polia', muscle: 'peito', type: 'polia' },
  { name: 'Flexão de braço', muscle: 'peito', type: 'corporal' },
  { name: 'Puxada alta', muscle: 'costas', type: 'polia' },
  { name: 'Remada curvada com barra', muscle: 'costas', type: 'livre', tool: 'barra', reps: C },
  { name: 'Remada unilateral com halter', muscle: 'costas', type: 'livre', tool: 'halter' },
  { name: 'Barra fixa', muscle: 'costas', type: 'corporal', reps: C },
  { name: 'Desenvolvimento com halteres', muscle: 'ombros', type: 'livre', tool: 'halter', reps: C },
  { name: 'Elevação lateral com halteres', muscle: 'ombros', type: 'livre', tool: 'halter', reps: [12, 15] },
  { name: 'Elevação lateral na polia', muscle: 'ombros', type: 'polia', reps: [12, 15] },
  { name: 'Rosca direta com barra', muscle: 'biceps', type: 'livre', tool: 'barra' },
  { name: 'Rosca alternada com halteres', muscle: 'biceps', type: 'livre', tool: 'halter' },
  { name: 'Rosca na polia', muscle: 'biceps', type: 'polia' },
  { name: 'Tríceps na polia', muscle: 'triceps', type: 'polia' },
  { name: 'Tríceps francês com halter', muscle: 'triceps', type: 'livre', tool: 'halter' },
  { name: 'Mergulho na paralela', muscle: 'triceps', type: 'corporal' },
  { name: 'Agachamento livre', muscle: 'quadriceps', type: 'livre', tool: 'barra', reps: C },
  { name: 'Agachamento búlgaro com halteres', muscle: 'quadriceps', type: 'livre', tool: 'halter' },
  { name: 'Avanço sem carga', muscle: 'quadriceps', type: 'corporal' },
  { name: 'Levantamento terra romeno', muscle: 'posterior', type: 'livre', tool: 'barra', reps: C },
  { name: 'Stiff com halteres', muscle: 'posterior', type: 'livre', tool: 'halter' },
  { name: 'Flexão nórdica', muscle: 'posterior', type: 'corporal' },
  { name: 'Elevação pélvica com barra', muscle: 'gluteos', type: 'livre', tool: 'barra' },
  { name: 'Coice na polia', muscle: 'gluteos', type: 'polia', reps: [12, 15] },
  { name: 'Ponte de glúteo', muscle: 'gluteos', type: 'corporal', reps: [12, 20] },
  { name: 'Panturrilha em pé', muscle: 'panturrilha', type: 'corporal', reps: [12, 20] },
  { name: 'Abdominal na polia', muscle: 'abdomen', type: 'polia', reps: [12, 15] },
  { name: 'Prancha com toque no ombro', muscle: 'abdomen', type: 'corporal', reps: [12, 20] },
];

export const COMMON_GYM: Omit<Equipment, 'id'>[] = [
  { name: 'Barra e anilhas', purpose: 'Exercícios compostos', type: 'livre', muscles: ['peito', 'costas', 'ombros', 'biceps', 'quadriceps', 'posterior', 'gluteos'], increment: 2 },
  { name: 'Halteres', purpose: 'Exercícios livres e unilaterais', type: 'livre', muscles: ['peito', 'costas', 'ombros', 'biceps', 'triceps', 'quadriceps', 'posterior'], increment: 2 },
  { name: 'Supino máquina', purpose: 'Empurrar na horizontal', type: 'pesos', muscles: ['peito', 'triceps'], increment: 5 },
  { name: 'Polia / crossover', purpose: 'Puxadas, tríceps, crucifixo', type: 'polia', muscles: ['costas', 'peito', 'ombros', 'biceps', 'triceps', 'gluteos', 'abdomen'], increment: 5 },
  { name: 'Leg press', purpose: 'Empurrar com as pernas', type: 'anilha', muscles: ['quadriceps', 'gluteos'], increment: 10 },
  { name: 'Cadeira extensora', purpose: 'Extensão de joelho', type: 'pesos', muscles: ['quadriceps'], increment: 5 },
  { name: 'Mesa flexora', purpose: 'Flexão de joelho', type: 'pesos', muscles: ['posterior'], increment: 5 },
  { name: 'Panturrilha máquina', purpose: 'Flexão plantar', type: 'anilha', muscles: ['panturrilha'], increment: 5 },
];
