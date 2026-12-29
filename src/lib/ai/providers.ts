export interface Provider {
  id: string; label: string; keyHint: string; keyUrl?: string; needsUrl?: boolean;
  list(token: string, base: string): Promise<string[]>;
  ask(o: { token: string; model: string; base: string; system: string; prompt: string }): Promise<string>;
}

async function request(url: string, headers: Record<string, string>, body?: unknown) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), body ? 180_000 : 20_000);
  try {
    const res = await fetch(url, {
      method: body ? 'POST' : 'GET', signal: ctrl.signal,
      headers: { 'Content-Type': 'application/json', ...headers }, body: body ? JSON.stringify(body) : undefined,
    });
    if (!res.ok) {
      const detail = await res.json().then((j) => j?.error?.message ?? '', () => '');
      if (res.status === 401 || res.status === 403 || /api key/i.test(detail)) throw new Error('Token recusado. Confira se copiou certo e se ele tem permissão.');
      if (res.status === 429) throw new Error('Limite de uso ou créditos esgotados na sua conta de IA.');
      throw new Error(`A IA respondeu com erro ${res.status}. ${String(detail).slice(0, 160)}`);
    }
    return await res.json();
  } catch (e: any) {
    if (e?.name === 'AbortError') throw new Error('A IA demorou demais para responder. Tente de novo.');
    if (e instanceof TypeError) throw new Error('Não consegui falar com a IA. Verifique a internet.');
    throw e;
  } finally { clearTimeout(timer); }
}
/** Coloca os modelos preferidos primeiro, mantendo a ordem do provedor. */
const prefer = (ids: string[], re: RegExp) => [...ids.filter((i) => re.test(i)), ...ids.filter((i) => !re.test(i))];
const bearer = (t: string) => ({ Authorization: `Bearer ${t}` });
const claude = (t: string) => ({ 'x-api-key': t, 'anthropic-version': '2023-06-01', 'anthropic-dangerous-direct-browser-access': 'true' });
const NOT_TEXT = /audio|image|realtime|transcri|search|tts|live|embed|instruct|moderation|robotics|computer/i;

export const PROVIDERS: Provider[] = [
  {
    id: 'claude', label: 'Claude', keyHint: 'sk-ant-...', keyUrl: 'https://platform.claude.com/settings/keys',
    list: async (t) => prefer((await request('https://api.anthropic.com/v1/models?limit=100', claude(t))).data.map((m: any) => m.id), /sonnet/),
    ask: async (o) => {
      const r = await request('https://api.anthropic.com/v1/messages', claude(o.token), { model: o.model, max_tokens: 16000, system: o.system, messages: [{ role: 'user', content: o.prompt }] });
      return r.content.filter((c: any) => c.type === 'text').map((c: any) => c.text).join('');
    },
  },
  {
    id: 'openai', label: 'Codex / OpenAI', keyHint: 'sk-...', keyUrl: 'https://platform.openai.com/api-keys',
    list: async (t) => (await request('https://api.openai.com/v1/models', bearer(t))).data
      .filter((m: any) => /^gpt-\d/.test(m.id) && !NOT_TEXT.test(m.id)).sort((a: any, b: any) => b.created - a.created).map((m: any) => m.id),
    ask: async (o) => {
      const r = await request('https://api.openai.com/v1/responses', bearer(o.token), { model: o.model, instructions: o.system, input: o.prompt, store: false });
      return r.output.flatMap((x: any) => x.content ?? []).filter((c: any) => c.type === 'output_text').map((c: any) => c.text).join('');
    },
  },
  {
    id: 'gemini', label: 'Gemini', keyHint: 'AIza...', keyUrl: 'https://aistudio.google.com/apikey',
    list: async (t) => prefer((await request('https://generativelanguage.googleapis.com/v1beta/models?pageSize=200', { 'x-goog-api-key': t })).models
      .filter((m: any) => m.supportedGenerationMethods?.includes('generateContent') && /gemini/.test(m.name) && !NOT_TEXT.test(m.name))
      .map((m: any) => m.name.replace('models/', '')).reverse(), /flash-latest$/),
    ask: async (o) => {
      const r = await request(`https://generativelanguage.googleapis.com/v1beta/models/${o.model}:generateContent`, { 'x-goog-api-key': o.token },
        { systemInstruction: { parts: [{ text: o.system }] }, contents: [{ role: 'user', parts: [{ text: o.prompt }] }], generationConfig: { responseMimeType: 'application/json' } });
      return (r.candidates?.[0]?.content?.parts ?? []).filter((p: any) => !p.thought).map((p: any) => p.text ?? '').join('');
    },
  },
  {
    // O GitHub encerrou a API pública (GitHub Models) em 30/07/2026; este item atende qualquer serviço no padrão OpenAI.
    id: 'custom', label: 'Outro', keyHint: 'Token do serviço', needsUrl: true,
    list: async (t, base) => (await request(`${base}/models`, bearer(t))).data.map((m: any) => m.id),
    ask: async (o) => (await request(`${o.base}/chat/completions`, bearer(o.token),
      { model: o.model, messages: [{ role: 'system', content: o.system }, { role: 'user', content: o.prompt }] })).choices[0].message.content ?? '',
  },
];
export const providerOf = (id?: string) => PROVIDERS.find((p) => p.id === id) ?? PROVIDERS[0];
