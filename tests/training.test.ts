import assert from 'node:assert/strict';
import { test } from 'node:test';
import { extractJson, parsePlan, parseTarget } from '../src/lib/ai/parse.ts';
import { authorizeUrl, readCallback, readIdToken, readStream } from '../src/lib/ai/oauth.ts';
import { isCreditIssue } from '../src/lib/ai/providers.ts';
import { COMMON_GYM } from '../src/lib/catalog.ts';
import { nutrition } from '../src/lib/nutrition.ts';
import { applyTarget, buildPlan, exKey, history, makeEntry, nextTarget, tiktokUrl, volumeTargets } from '../src/lib/training.ts';
import type { Equipment, Exercise, Prefs, Session } from '../src/lib/types.ts';

const ex: Exercise = { id: 'x', name: 'Supino', muscle: 'peito', sets: 3, repMin: 8, repMax: 12, restSec: 90 };
const session = (day: number, kg: number, reps: number[]): Session => ({ id: `s${day}`, date: `2026-01-${String(day).padStart(2, '0')}T12:00:00.000Z`, name: 'A', cardioMin: 0, entries: [{ ...ex, log: reps.map((r) => ({ kg, reps: r, done: true })) }] });
const next = (list: Session[], inc = 2) => nextTarget(history(list, exKey(ex)), ex, inc);
const prefs: Prefs = { weekdays: [1, 2, 4, 5], minutes: 60, cardioMin: 10, goal: 'gainMuscle', level: 'intermediario', priorities: [], volume: 'medium', limitations: '' };
const gym: Equipment[] = COMMON_GYM.map((e, i) => ({ ...e, id: `e${i}` }));

test('sobe carga ao fechar o topo da faixa', () => assert.deepEqual([next([session(1, 50, [12, 12, 12])])!.kg, next([session(1, 50, [12, 12, 12])])!.reps], [52, 8]));
test('sobe repetição antes da carga', () => { const t = next([session(1, 50, [10, 9, 9])])!; assert.deepEqual([t.kg, t.reps], [50, 10]); });
test('abaixo da faixa repete a carga', () => { const t = next([session(1, 50, [7, 6, 5])])!; assert.deepEqual([t.kg, t.reps], [50, 8]); });
test('alivia após 3 treinos sem evolução', () => assert.ok(next([1, 3, 5].map((d) => session(d, 50, [9, 9, 9])))!.kg < 50));
test('sem histórico não inventa meta', () => assert.equal(next([]), undefined));
test('novo treino vem preenchido com o último', () => assert.deepEqual(makeEntry(ex, [session(1, 50, [10, 9, 8])], []).log.map((s) => s.reps), [10, 9, 8]));
test('aplicar meta preserva séries feitas', () => { const e = makeEntry(ex, [], []); e.log[0] = { kg: 40, reps: 10, done: true }; const l = applyTarget(e, { kg: 50, reps: 8, sets: 4, reason: '' }); assert.equal(l.length, 4); assert.equal(l[0].kg, 40); assert.equal(l[3].kg, 50); });
test('equipamento diferente separa histórico', () => assert.notEqual(exKey(ex), exKey({ ...ex, equipmentId: 'm' })));

test('gera plano dentro do tempo para 1 a 7 dias, em todos os volumes', () => {
  for (let n = 1; n <= 7; n++) for (const volume of ['low', 'medium', 'high', 'adapted'] as const) for (const minutes of [15, 45, 90]) for (const equipment of [[], gym]) {
    const plan = buildPlan({ ...prefs, volume, minutes, weekdays: [0, 1, 2, 3, 4, 5, 6].slice(0, n) }, equipment, []);
    assert.equal(plan.days.length, n);
    for (const d of plan.days) {
      assert.ok(d.exercises.length > 0);
      assert.ok(d.exercises.reduce((a, e) => a + e.sets, 0) <= Math.max(4, Math.floor((minutes - 5) / 3)));
      assert.ok(d.exercises.every((e) => e.sets >= 1));
      assert.equal(new Set(d.exercises.map((e) => e.name)).size, d.exercises.length, `repetido: ${d.exercises.map((e) => e.name)}`);
    }
  }
});
test('prioridade 1 vem primeiro e ganha mais volume', () => {
  const p = { ...prefs, priorities: ['ombros' as const, 'peito' as const] };
  assert.equal(buildPlan(p, gym, []).days[0].exercises[0].muscle, 'ombros');
  const t = volumeTargets(p, []); assert.ok(t.ombros > t.peito && t.peito > t.costas);
});
test('TikTok considera o equipamento', () => {
  const url = (n: string, e: Equipment) => decodeURIComponent(tiktokUrl(n, e));
  assert.match(url('Supino', gym[2]), /máquina/); assert.match(url('Supino reto com barra', gym[0]), /livre/); assert.doesNotMatch(url('Supino reto com barra', gym[0]), /máquina/);
});
test('IA: limita salto de carga e respeita incremento', () => {
  assert.equal(parseTarget({ kg: 90, sets: 3, reps: 8 }, 50, 2)!.kg, 54);
  assert.equal(parseTarget({ kg: 13, sets: 3, reps: 8 }, 10, 5)!.kg, 15);
  assert.equal(parseTarget({ kg: null }, 50, 2), undefined);
  assert.equal(parseTarget({ kg: 'abc' }, 50, 2), undefined);
});
test('IA: descarta dados inválidos do plano', () => {
  const p = parsePlan(extractJson('```json\n{"days":[{"name":"A","weekday":9,"exercises":[{"name":"Supino","muscle":"peito","equipmentId":"nao","sets":99},{"name":"X","muscle":"asa"}]}]}\n```'), prefs, gym);
  assert.equal(p.days[0].weekday, 1); assert.equal(p.days[0].exercises.length, 1); assert.equal(p.days[0].exercises[0].sets, 8); assert.equal(p.days[0].exercises[0].equipmentId, undefined);
  assert.throws(() => parsePlan({}, prefs, gym)); assert.throws(() => extractJson('oi'));
});
test('IA: separa falta de créditos de limite de uso', () => {
  assert.ok(isCreditIssue(400, 'Your credit balance is too low to access the Anthropic API.'));
  assert.ok(isCreditIssue(429, 'insufficient_quota You exceeded your current quota'));
  assert.ok(!isCreditIssue(429, 'rate_limit_exceeded Rate limit reached'));
});
test('ChatGPT: primeiro login registra, os próximos reaproveitam', () => {
  const a = { state: 's', nonce: 'n', challenge: 'c', redirectUri: 'http://127.0.0.1:50000/auth/callback' };
  const first = new URL(authorizeUrl({ hostId: 'urn:uuid:1' }, a)).searchParams, again = new URL(authorizeUrl({ hostId: 'urn:uuid:1', clientId: 'oaiapp_1', email: 'a@b.c' }, a)).searchParams;
  assert.equal(first.get('client_id'), 'dynamic_agent_client'); assert.equal(first.get('agent_name_hint'), 'RepLog'); assert.equal(first.get('redirect_uri'), a.redirectUri);
  assert.equal(again.get('client_id'), 'oaiapp_1'); assert.equal(again.get('agent_name_hint'), null);
});
test('ChatGPT: só aceita o retorno do próprio login', () => {
  const get = (q: string) => `GET /auth/callback?${q} HTTP/1.1\r\nHost: x\r\n\r\n`;
  assert.deepEqual(readCallback(get('code=abc&state=s&client_id=oaiapp_1&scope=a+b'), 's'), { code: 'abc', clientId: 'oaiapp_1' });
  assert.deepEqual(readCallback(get('code=abc&state=s'), 's', 'oaiapp_1'), { code: 'abc', clientId: 'oaiapp_1' });
  assert.equal(readCallback(get('code=abc&state=outro&client_id=oaiapp_1'), 's'), undefined);
  assert.equal(readCallback('GET /favicon.ico HTTP/1.1\r\n\r\n', 's'), undefined);
  for (const [q, saved] of [['error=access_denied&state=s'], ['code=abc&state=s'], ['code=a&state=s&client_id=x', 'oaiapp_1']]) assert.ok('error' in readCallback(get(q), 's', saved)!);
});
test('ChatGPT: valida o token de identidade', () => {
  const jwt = (o: object) => `h.${Buffer.from(JSON.stringify({ iss: 'https://auth.openai.com', aud: 'c', exp: 2e9, nonce: 'n', sub: 'u', email: 'joão@x.com', ...o })).toString('base64url')}.s`;
  assert.deepEqual(readIdToken(jwt({}), 'c', 'n', 1e12), { subject: 'u', email: 'joão@x.com' });
  for (const bad of [{ iss: 'x' }, { aud: 'z' }, { exp: 1 }, { nonce: 'z' }]) assert.throws(() => readIdToken(jwt(bad), 'c', 'n', 1e12));
});
test('ChatGPT: lê a resposta em streaming', () => {
  const ev = (o: object) => `event: x\ndata: ${JSON.stringify(o)}\n\n`, d = (delta: string) => ev({ type: 'response.output_text.delta', delta });
  assert.equal(readStream(d('{"a"') + d(':1}') + ev({ type: 'response.completed' })), '{"a":1}');
  assert.throws(() => readStream(d('x'))); assert.throws(() => readStream(ev({ type: 'response.failed' })));
});
test('macros fecham com as calorias', () => {
  const n = nutrition({ weight: 80, height: 178, age: 30, sex: 'male', activity: 'moderatelyActive', goal: 'gainMuscle' });
  assert.ok(Math.abs(n.macros[0].grams * 4 + n.macros[1].grams * 4 + n.macros[2].grams * 9 - n.target) < 10); assert.ok(n.target > n.tdee);
});
