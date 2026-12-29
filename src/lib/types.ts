export type Muscle = 'peito' | 'costas' | 'ombros' | 'biceps' | 'triceps' | 'quadriceps' | 'posterior' | 'gluteos' | 'panturrilha' | 'abdomen';
export type EquipmentType = 'livre' | 'anilha' | 'pesos' | 'polia' | 'corporal';
export type Goal = 'loseFat' | 'loseWeight' | 'maintainWeight' | 'gainMuscle' | 'gainWeight';
export type Volume = 'low' | 'medium' | 'high' | 'adapted';
export type Level = 'iniciante' | 'intermediario' | 'avancado';

export interface Profile {
  weight: number; height: number; age: number; sex: 'male' | 'female';
  bodyFat?: number; activity: string; goal: Goal;
}
export interface Equipment {
  id: string; name: string; purpose: string; type: EquipmentType; muscles: Muscle[];
  /** menor salto de carga possível, em kg */
  increment: number;
}
export interface Exercise {
  id: string; name: string; muscle: Muscle; equipmentId?: string;
  sets: number; repMin: number; repMax: number; restSec: number;
}
/** weekday: 0 = domingo */
export interface PlanDay { id: string; name: string; weekday: number; cardioMin: number; exercises: Exercise[] }
export interface Plan { name: string; createdAt: string; volume: Volume; rationale?: string; days: PlanDay[] }
export interface Prefs {
  weekdays: number[]; minutes: number; cardioMin: number; goal: Goal; level: Level;
  priorities: Muscle[]; volume: Volume; limitations: string;
}
export interface SetLog { kg: number; reps: number; done: boolean }
export interface Target { kg: number; reps: number; sets: number; reason: string; ai?: boolean }
export interface Entry extends Exercise { log: SetLog[]; target?: Target }
export interface Session { id: string; date: string; name: string; dayId?: string; entries: Entry[]; cardioMin: number; durationMin?: number }
export interface Analysis { date: string; summary: string; insights: string[]; actions: string[] }
export interface AIConfig { provider: string; model: string; models: string[]; baseUrl?: string; account?: string }
export interface AppData {
  profile?: Profile; prefs: Prefs; equipment: Equipment[]; plan?: Plan;
  bodyLog: { date: string; kg: number }[]; active?: Session; analysis?: Analysis; ai?: AIConfig;
}
