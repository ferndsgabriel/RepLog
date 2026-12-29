import { MUSCLES } from '../catalog.ts';
import { clamp, roundTo, uid } from '../training.ts';
import type { Analysis, Equipment, Muscle, Plan, Prefs, Target } from '../types.ts';

// Nada que a IA responde entra no app sem passar por aqui.
export function extractJson(text: string): any {
  try { return JSON.parse(text.slice(text.indexOf('{'), text.lastIndexOf('}') + 1)); }
  catch { throw new Error('A IA respondeu em um formato inesperado. Tente de novo.'); }
}
const int = (v: unknown, a: number, b: number, d: number) => (Number.isFinite(Number(v)) && v !== null ? clamp(Math.round(Number(v)), a, b) : d);
const str = (v: unknown, max: number, d = '') => (typeof v === 'string' && v.trim() ? v.trim().slice(0, max) : d);

export function parsePlan(raw: any, prefs: Prefs, equipment: Equipment[]): Plan {
  const muscles = new Set<string>(MUSCLES.map((m) => m.value)), ids = new Set(equipment.map((e) => e.id));
  const days = (Array.isArray(raw?.days) ? raw.days : []).slice(0, prefs.weekdays.length).map((d: any, i: number) => ({
    id: uid(), name: str(d?.name, 40, `Treino ${i + 1}`), cardioMin: int(d?.cardioMin, 0, 120, prefs.cardioMin),
    weekday: prefs.weekdays.includes(d?.weekday) ? d.weekday : prefs.weekdays[i],
    exercises: (Array.isArray(d?.exercises) ? d.exercises : []).filter((e: any) => str(e?.name, 80) && muscles.has(e?.muscle)).slice(0, 15).map((e: any) => {
      const repMin = int(e.repMin, 1, 30, 8);
      return { id: uid(), name: str(e.name, 80), muscle: e.muscle as Muscle, equipmentId: ids.has(e.equipmentId) ? e.equipmentId : undefined, sets: int(e.sets, 1, 8, 3), repMin, repMax: Math.max(repMin, int(e.repMax, 1, 40, 12)), restSec: int(e.restSec, 30, 300, 90) };
    }),
  })).filter((d: any) => d.exercises.length);
  if (!days.length) throw new Error('A IA não montou nenhum treino. Tente de novo.');
  return { name: str(raw.name, 60, 'Treino da IA'), createdAt: new Date().toISOString(), volume: prefs.volume, rationale: str(raw.rationale, 800), days };
}
/** Trava de segurança: a carga nunca sobe mais que 10% (ou um incremento) sobre a última. */
export function parseTarget(raw: any, last: number | undefined, increment: number): Target | undefined {
  const inc = increment > 0 ? increment : 2, kg = Number(raw?.kg);
  if (raw?.kg == null || !Number.isFinite(kg) || kg < 0) return;
  const max = last === undefined ? 500 : Math.max(last * 1.1, last + inc);
  // Último peso exato é mantido mesmo fora da grade de incremento.
  let v = kg === last ? kg : roundTo(kg, inc);
  while (v > max + 1e-9) v = Math.max(0, Math.round((v - inc) * 100) / 100);
  return { kg: v, sets: int(raw.sets, 1, 8, 3), reps: int(raw.reps, 1, 40, 10), reason: str(raw.reason, 300, 'Sugestão da IA'), ai: true };
}
export function parseAnalysis(raw: any): Analysis {
  const list = (v: unknown) => (Array.isArray(v) ? v.map((x) => str(x, 300)).filter(Boolean).slice(0, 6) : []);
  const summary = str(raw?.summary, 900);
  if (!summary) throw new Error('A IA não devolveu a análise. Tente de novo.');
  return { date: new Date().toISOString(), summary, insights: list(raw.insights), actions: list(raw.actions) };
}
