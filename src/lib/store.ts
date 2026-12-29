import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import { useSyncExternalStore } from 'react';
import { Platform } from 'react-native';
import type { AppData, Session } from './types.ts';

// Tudo fica no aparelho. Os treinos são gravados por mês porque o Android limita cada registro a ~2 MB.
const DATA = 'replog:data', MONTH = 'replog:sessions:', TOKEN = 'replog_ai_token';
export const EMPTY: AppData = {
  equipment: [], bodyLog: [],
  prefs: { weekdays: [1, 2, 4, 5], minutes: 60, cardioMin: 15, goal: 'gainMuscle', level: 'intermediario', priorities: [], volume: 'medium', limitations: '' },
};
export interface State { ready: boolean; data: AppData; sessions: Session[]; token?: string; saveError?: boolean }
let state: State = { ready: false, data: EMPTY, sessions: [] };
const listeners = new Set<() => void>();
const set = (patch: Partial<State>) => { state = { ...state, ...patch }; listeners.forEach((l) => l()); };
const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };

export const getState = () => state;
export const useStore = () => useSyncExternalStore(subscribe, getState, getState);

let queue: Promise<unknown> = Promise.resolve();
const write = (job: () => Promise<unknown>) => {
  queue = queue.then(job).then(() => state.saveError && set({ saveError: false }), () => set({ saveError: true }));
  return queue;
};
const monthOf = (s: Session) => MONTH + s.date.slice(0, 7);
const saveMonth = (key: string) => write(() => AsyncStorage.setItem(key, JSON.stringify(state.sessions.filter((s) => monthOf(s) === key))));
const byDate = (a: Session, b: Session) => a.date.localeCompare(b.date);

async function parse<T>(key: string, raw: string | null, fallback: T): Promise<T> {
  if (!raw) return fallback;
  try { return JSON.parse(raw); } catch { await AsyncStorage.setItem(`replog:corrupt:${key}`, raw); return fallback; }
}
export async function load() {
  const keys = (await AsyncStorage.getAllKeys()).filter((k) => k.startsWith(MONTH));
  const months = await Promise.all(keys.map(async (k) => parse<Session[]>(k, await AsyncStorage.getItem(k), [])));
  const data = { ...EMPTY, ...(await parse<Partial<AppData>>(DATA, await AsyncStorage.getItem(DATA), {})) };
  const token = Platform.OS === 'web' ? undefined : (await SecureStore.getItemAsync(TOKEN).catch(() => null)) ?? undefined;
  set({ ready: true, data, sessions: months.flat().sort(byDate), token });
}
export function update(patch: Partial<AppData> | ((d: AppData) => Partial<AppData>)) {
  set({ data: { ...state.data, ...(typeof patch === 'function' ? patch(state.data) : patch) } });
  return write(() => AsyncStorage.setItem(DATA, JSON.stringify(state.data)));
}
export function saveSession(s: Session) {
  set({ sessions: [...state.sessions.filter((x) => x.id !== s.id), s].sort(byDate) });
  return saveMonth(monthOf(s));
}
export function deleteSession(s: Session) {
  set({ sessions: state.sessions.filter((x) => x.id !== s.id) });
  return saveMonth(monthOf(s));
}
/** O token fica no cofre do sistema (Keychain/Keystore). Na web, só na memória. */
export async function saveToken(token?: string) {
  if (Platform.OS !== 'web') await (token ? SecureStore.setItemAsync(TOKEN, token) : SecureStore.deleteItemAsync(TOKEN));
  set({ token });
}

export const exportJson = () => {
  const { ai: _ai, ...data } = state.data;
  return JSON.stringify({ app: 'replog', version: 1, exportedAt: new Date().toISOString(), data, sessions: state.sessions });
};
export function exportCsv() {
  const q = (v: unknown) => `"${String(v).replace(/"/g, '""').replace(/^[=+@-]/, "'$&")}"`;
  const rows = state.sessions.flatMap((s) => s.entries.flatMap((e) => e.log.filter((l) => l.done).map((l, i) =>
    [s.date.slice(0, 10), q(s.name), q(e.name), e.muscle, i + 1, l.kg, l.reps].join(','))));
  return ['data,treino,exercicio,musculo,serie,kg,reps', ...rows].join('\n');
}
/** Restaura um backup, substituindo os dados atuais. */
export async function importJson(text: string) {
  let b: any;
  try { b = JSON.parse(text); } catch { throw new Error('Este arquivo não é um backup válido.'); }
  const ok = b?.app === 'replog' && b.version === 1 && b.data && typeof b.data === 'object' && Array.isArray(b.data.equipment ?? [])
    && Array.isArray(b.sessions) && b.sessions.every((s: any) => typeof s?.id === 'string' && !isNaN(Date.parse(s.date)) && Array.isArray(s.entries) && s.entries.every((e: any) => typeof e?.name === 'string' && Array.isArray(e.log)));
  if (!ok) throw new Error('Este arquivo não é um backup do RepLog.');
  const old = new Set(state.sessions.map(monthOf));
  set({ data: { ...EMPTY, ...b.data, ai: state.data.ai }, sessions: (b.sessions as Session[]).sort(byDate) });
  await update({});
  await Promise.all([...new Set([...old, ...state.sessions.map(monthOf)])].map(saveMonth));
  if (state.saveError) throw new Error('Não foi possível gravar o backup no aparelho.');
}
