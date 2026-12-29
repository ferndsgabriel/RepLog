import { EQUIPMENT_TYPES, LIBRARY, MUSCLES, labelOf } from './catalog.ts';
import type { Entry, Equipment, Exercise, Muscle, Plan, PlanDay, Prefs, Session, SetLog, Target, Volume } from './types.ts';

export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
export const norm = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
/** Mesmo exercício em equipamento diferente tem histórico separado: as cargas não são comparáveis. */
export const exKey = (e: { name: string; equipmentId?: string }) => `${norm(e.name)}|${e.equipmentId ?? ''}`;
export const doneSets = (e: { log: SetLog[] }) => e.log.filter((s) => s.done && s.reps > 0);
/** 1RM estimado (Epley) */
export const e1rm = (s: SetLog) => s.kg * (1 + s.reps / 30);
export const roundTo = (kg: number, inc: number) => Math.round(Math.round(kg / inc) * inc * 100) / 100;
export const clamp = (n: number, a: number, b: number) => Math.min(b, Math.max(a, n));

export interface Point { date: string; sets: SetLog[]; top: number; best: number; volume: number; reps: number }
/** Histórico do exercício, do mais antigo ao mais novo. */
export function history(sessions: Session[], key: string): Point[] {
  return sessions.flatMap((s) => {
    const sets = s.entries.filter((e) => exKey(e) === key).flatMap(doneSets);
    if (!sets.length) return [];
    return [{
      date: s.date, sets, top: Math.max(...sets.map((x) => x.kg)), best: Math.max(...sets.map(e1rm)),
      volume: sets.reduce((a, x) => a + x.kg * x.reps, 0), reps: Math.max(...sets.map((x) => x.reps)),
    }];
  }).sort((a, b) => a.date.localeCompare(b.date));
}

/** Progressão dupla: primeiro sobe repetições, depois carga. Travou 3 treinos: alivia 10%. */
export function nextTarget(hist: Point[], ex: Exercise, increment: number): Target | undefined {
  const last = hist.at(-1);
  if (!last) return;
  const { sets } = ex;
  const inc = increment > 0 ? increment : 2;
  const work = last.sets.filter((s) => s.kg === last.top);
  const worst = Math.min(...work.map((s) => s.reps));
  const complete = work.length >= Math.min(sets, last.sets.length);
  if (last.top <= 0) return { kg: 0, sets, reps: worst + 1, reason: `Último: ${worst} reps na pior série. Tente uma a mais.` };
  if (complete && worst >= ex.repMax)
    return { kg: last.top + inc, sets, reps: ex.repMin, reason: `Você fechou ${ex.repMax} reps com ${last.top} kg. Hora de subir a carga.` };
  const three = hist.slice(-3);
  if (three.length === 3 && three[2].best <= three[0].best && three[1].best <= three[0].best && worst < ex.repMax)
    return { kg: Math.max(inc, roundTo(last.top * 0.9, inc)), sets, reps: ex.repMax, reason: 'Sem evolução há 3 treinos. Alivie 10%, faça mais repetições e volte mais forte.' };
  if (worst < ex.repMin)
    return { kg: last.top, sets, reps: ex.repMin, reason: `Repita ${last.top} kg até chegar em ${ex.repMin} reps em todas as séries.` };
  return { kg: last.top, sets, reps: clamp(worst + 1, ex.repMin, ex.repMax), reason: `Mesma carga, uma repetição a mais por série. Ao fechar ${ex.repMax}, sobe o peso.` };
}

export function startSession(day: PlanDay, sessions: Session[], equipment: Equipment[]): Session {
  return {
    id: uid(), date: new Date().toISOString(), name: day.name, dayId: day.id, cardioMin: 0,
    entries: day.exercises.map((ex) => makeEntry(ex, sessions, equipment)),
  };
}
export function makeEntry(ex: Exercise, sessions: Session[], equipment: Equipment[]): Entry {
  const hist = history(sessions, exKey(ex));
  const last = hist.at(-1)?.sets;
  return {
    ...ex, target: nextTarget(hist, ex, equipment.find((e) => e.id === ex.equipmentId)?.increment ?? 2),
    log: Array.from({ length: ex.sets }, (_, i) => {
      const p = last?.[Math.min(i, last.length - 1)];
      return { kg: p?.kg ?? 0, reps: p?.reps ?? ex.repMin, done: false };
    }),
  };
}
/** Aplica a meta nas séries ainda não feitas, ajustando a quantidade de séries. */
export function applyTarget(entry: Entry, t: Target): SetLog[] {
  const done = entry.log.filter((s) => s.done);
  return [...done, ...Array.from({ length: Math.max(0, t.sets - done.length) }, () => ({ kg: t.kg, reps: t.reps, done: false }))];
}

export function weekStart(d: Date) {
  const r = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  r.setDate(r.getDate() - ((r.getDay() + 6) % 7));
  return r;
}
/** Séries por músculo na semana que começou `weeksAgo` semanas atrás (segunda a domingo). */
export function weeklySets(sessions: Session[], weeksAgo = 0, now = new Date()) {
  const from = weekStart(now); from.setDate(from.getDate() - 7 * weeksAgo);
  const to = new Date(from); to.setDate(to.getDate() + 7);
  const out: Partial<Record<Muscle, number>> = {};
  for (const s of sessions) {
    const d = new Date(s.date);
    if (d < from || d >= to) continue;
    for (const e of s.entries) { const n = doneSets(e).length; if (n) out[e.muscle] = (out[e.muscle] ?? 0) + n; }
  }
  return out;
}

const BASE: Record<Exclude<Volume, 'adapted'>, number> = { low: 6, medium: 10, high: 16 };
const SMALL: Muscle[] = ['biceps', 'triceps', 'gluteos', 'panturrilha', 'abdomen'];
/** Meta de séries semanais por músculo, considerando volume e prioridades. */
export function volumeTargets(prefs: Prefs, sessions: Session[], now = new Date()): Record<Muscle, number> {
  const weeks = [1, 2, 3, 4].map((w) => weeklySets(sessions, w, now)).filter((w) => Object.keys(w).length);
  return Object.fromEntries(MUSCLES.map(({ value: m }) => {
    const base = prefs.volume === 'adapted' ? { iniciante: 8, intermediario: 11, avancado: 14 }[prefs.level] : BASE[prefs.volume];
    let n = SMALL.includes(m) ? base * 0.6 : base;
    if (prefs.volume === 'adapted' && weeks.length) {
      const avg = weeks.reduce((a, w) => a + (w[m] ?? 0), 0) / weeks.length;
      if (avg > 0) n = clamp(avg + 1, 4, 20);
    }
    const p = prefs.priorities.indexOf(m);
    if (p >= 0) n *= [1.4, 1.3, 1.2][p] ?? 1.1;
    return [m, clamp(Math.round(n), 3, 22)];
  })) as Record<Muscle, number>;
}

const UPPER: Muscle[] = ['peito', 'costas', 'ombros', 'biceps', 'triceps'];
const LOWER: Muscle[] = ['quadriceps', 'posterior', 'gluteos', 'panturrilha', 'abdomen'];
const F = { name: 'Corpo todo', m: [...UPPER, ...LOWER] }, U = { name: 'Superiores', m: UPPER }, L = { name: 'Inferiores', m: LOWER };
const PUSH = { name: 'Empurrar', m: ['peito', 'ombros', 'triceps'] as Muscle[] }, PULL = { name: 'Puxar', m: ['costas', 'biceps', 'abdomen'] as Muscle[] };
const SPLITS = [[], [F], [F, F], [F, F, F], [U, L, U, L], [PUSH, PULL, L, U, L], [PUSH, PULL, L, PUSH, PULL, L], [PUSH, PULL, L, PUSH, PULL, L, U]];

function candidates(m: Muscle, equipment: Equipment[]) {
  const isMachine = (e: Equipment) => e.type === 'anilha' || e.type === 'pesos';
  const lib = LIBRARY.filter((x) => x.muscle === m).flatMap((x) => {
    if (x.type === 'corporal' || !equipment.length) return [{ name: x.name, reps: x.reps, equipmentId: undefined as string | undefined }];
    const opts = equipment.filter((e) => e.type === x.type && e.muscles.includes(m));
    const eq = x.type === 'livre' && x.tool ? opts.find((e) => norm(e.name).includes(x.tool!)) : opts[0];
    return eq ? [{ name: x.name, reps: x.reps, equipmentId: eq.id }] : [];
  });
  const machines = equipment.filter((e) => isMachine(e) && e.muscles[0] === m).map((e) => ({ name: e.name, reps: undefined, equipmentId: e.id }));
  const loaded = lib.filter((x) => x.equipmentId || !equipment.length), body = lib.filter((x) => equipment.length && !x.equipmentId);
  return [...loaded.slice(0, 1), ...machines, ...loaded.slice(1), ...body];
}

/** Gerador sem IA: divide a semana, respeita tempo, equipamentos e prioridade. ~3 min por série. */
export function buildPlan(prefs: Prefs, equipment: Equipment[], sessions: Session[]): Plan {
  const weekdays = [...prefs.weekdays].sort((a, b) => ((a + 6) % 7) - ((b + 6) % 7));
  const split = SPLITS[weekdays.length];
  const targets = volumeTargets(prefs, sessions);
  const rank = (m: Muscle) => { const i = prefs.priorities.indexOf(m); return i < 0 ? 99 : i; };
  const used: Partial<Record<Muscle, number>> = {};
  const days = split.map((s, i): PlanDay => {
    const budget = Math.max(4, Math.floor((prefs.minutes - 5) / 3));
    const order = [...s.m].sort((a, b) => rank(a) - rank(b));
    const want = order.map((m) => ({ m, n: clamp(Math.round(targets[m] / split.filter((d) => d.m.includes(m)).length), 2, 10) }));
    const total = want.reduce((a, w) => a + w.n, 0);
    const scale = Math.min(1, budget / total);
    let left = budget;
    const exercises: Exercise[] = [];
    for (const w of want) {
      let n = Math.min(left, Math.max(2, Math.round(w.n * scale)));
      if (n < 2) continue;
      left -= n;
      const list = candidates(w.m, equipment);
      for (let parts = Math.min(Math.ceil(n / 4), list.length); parts > 0; parts--) {
        const sets = Math.min(5, Math.ceil(n / parts)); n -= sets;
        const idx = used[w.m] ?? 0; used[w.m] = idx + 1;
        const c = list[idx % list.length];
        const [repMin, repMax] = c.reps ?? [8, 12];
        exercises.push({ id: uid(), name: c.name, muscle: w.m, equipmentId: c.equipmentId, sets, repMin, repMax, restSec: repMin < 8 ? 150 : 90 });
      }
    }
    return { id: uid(), name: s.name, weekday: weekdays[i], cardioMin: prefs.cardioMin, exercises };
  });
  return { name: 'Treino base', createdAt: new Date().toISOString(), volume: prefs.volume, days };
}

export function tiktokUrl(name: string, eq?: Equipment) {
  const n = norm(name);
  const context = !eq ? '' : eq.type === 'corporal' ? 'peso do corpo'
    : eq.type === 'livre' ? (n.includes('halter') || n.includes('barra') ? 'livre' : `livre ${eq.name}`)
    : eq.type === 'polia' ? (n.includes('polia') ? '' : 'na polia')
    : `${n.includes(norm(eq.name)) ? '' : eq.name} ${norm(eq.name + n).includes('maquina') ? '' : 'máquina'} ${eq.type === 'anilha' ? 'com anilhas' : ''}`;
  return `https://www.tiktok.com/search?q=${encodeURIComponent(`como executar ${name} ${context} execução correta`.replace(/\s+/g, ' '))}`;
}
export const equipmentLabel = (e?: Equipment) => (e ? `${e.name} · ${labelOf(EQUIPMENT_TYPES, e.type)}` : 'Sem equipamento definido');
