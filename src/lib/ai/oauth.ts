// Parte pura do "Sign in with ChatGPT" (developers.openai.com/siwc/token-sharing-open-source).
export const AUTHORIZE = 'https://auth.openai.com/api/accounts/authorize';
export const TOKEN_URL = 'https://auth.openai.com/api/accounts/oauth/token';
export const RESOURCE = 'https://api.openai.com/v1';
export const PLAN_SCOPE = 'chatgpt.tokens.use.direct';
const SCOPES = `openid profile email offline_access resource.invoke ${PLAN_SCOPE}`;
const NEW_CLIENT = 'dynamic_agent_client';
export const CALLBACK_PATH = '/auth/callback';

export interface Registration { hostId: string; clientId?: string; subject?: string; email?: string }
export interface Attempt { state: string; nonce: string; challenge: string; redirectUri: string }
const form = (o: Record<string, string>) => Object.entries(o).map(([k, v]) => `${k}=${encodeURIComponent(v)}`).join('&');
export const formBody = form;

export function authorizeUrl(r: Registration, a: Attempt) {
  return `${AUTHORIZE}?${form({
    client_id: r.clientId ?? NEW_CLIENT, ...(r.clientId ? {} : { agent_name_hint: 'RepLog' }), ext_agent_host_id: r.hostId, ...(r.clientId && r.email ? { login_hint: r.email } : {}),
    response_type: 'code', redirect_uri: a.redirectUri, scope: SCOPES, resource: RESOURCE, state: a.state, nonce: a.nonce, code_challenge_method: 'S256', code_challenge: a.challenge,
  })}`;
}

export type Callback = { code: string; clientId: string } | { error: string };
/** Lê a primeira linha do pedido HTTP. Devolve undefined para tudo que não for o retorno deste login. */
export function readCallback(request: string, state: string, savedClient?: string): Callback | undefined {
  const m = /^GET (\S+) HTTP\/1\.[01]\r?\n/.exec(request);
  if (!m) return;
  const [path, query = ''] = m[1].split('?');
  if (path !== CALLBACK_PATH) return;
  const q: Record<string, string> = {};
  try { for (const p of query.split('&')) { const [k, v = ''] = p.split('='); q[k] = decodeURIComponent(v.replace(/\+/g, ' ')); } } catch { return; }
  if (!state || q.state !== state) return;
  if (q.error) return { error: q.error === 'access_denied' ? 'Você não autorizou o RepLog a usar seu plano.' : 'O ChatGPT não concluiu o login. Tente de novo.' };
  const clientId = q.client_id ?? savedClient;
  if (!q.code || !clientId || clientId === NEW_CLIENT || (savedClient && clientId !== savedClient)) return { error: 'O ChatGPT devolveu um login incompleto. Tente de novo.' };
  return { code: q.code, clientId };
}

function base64Utf8(b64: string) {
  const abc = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
  let bits = 0, n = 0, out = '';
  for (const ch of b64.replace(/-/g, '+').replace(/_/g, '/').replace(/=+$/, '')) {
    bits = (bits << 6) | abc.indexOf(ch); n += 6;
    if (n >= 8) { n -= 8; out += `%${((bits >> n) & 255).toString(16).padStart(2, '0')}`; bits &= (1 << n) - 1; }
  }
  return decodeURIComponent(out);
}
/** Confere emissor, destinatário, validade e nonce. O token vem direto da OpenAI por TLS e só identifica a conta na tela. */
export function readIdToken(jwt: string, clientId: string, nonce: string, now = Date.now()): { subject: string; email?: string } {
  let c: any;
  try { c = JSON.parse(base64Utf8(jwt.split('.')[1])); } catch { c = {}; }
  const aud = Array.isArray(c.aud) ? c.aud : [c.aud];
  if (c.iss !== 'https://auth.openai.com' || !aud.includes(clientId) || !(c.exp * 1000 > now - 60_000) || c.nonce !== nonce || typeof c.sub !== 'string')
    throw new Error('Não consegui confirmar sua conta do ChatGPT. Tente de novo.');
  return { subject: c.sub, email: typeof c.email === 'string' ? c.email : undefined };
}

/** Junta o texto de uma resposta em streaming (SSE). */
export function readStream(body: string) {
  let text = '', done = false;
  for (const line of body.split(/\r?\n/)) {
    if (!line.startsWith('data:')) continue;
    let e: any;
    try { e = JSON.parse(line.slice(5)); } catch { continue; }
    if (e.type === 'response.output_text.delta') text += e.delta;
    else if (e.type === 'response.completed') done = true;
    else if (e.type === 'response.failed' || e.type === 'response.incomplete' || e.type === 'error') throw new Error('O ChatGPT não conseguiu terminar a resposta. Tente de novo.');
  }
  if (!done) throw new Error('A resposta do ChatGPT foi interrompida. Tente de novo.');
  return text;
}
