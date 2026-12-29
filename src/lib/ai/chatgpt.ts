import * as Crypto from 'expo-crypto';
import * as SecureStore from 'expo-secure-store';
import * as WebBrowser from 'expo-web-browser';
import { getState, saveToken, update } from '../store';
import { listen } from './loopback';
import { authorizeUrl, Callback, CALLBACK_PATH, formBody, PLAN_SCOPE, readCallback, readIdToken, Registration, RESOURCE, TOKEN_URL } from './oauth';
import { CHATGPT } from './providers';

// O cadastro (aparelho e client_id) sobrevive ao "sair", como a OpenAI pede. O token de renovação fica no lugar do token comum.
const REGISTRATION = 'replog_chatgpt';
type Session = { refresh: string; clientId: string };
let access: { value: string; until: number; clientId: string } | undefined;
let refreshing: Promise<string> | undefined;

const base64url = (s: string) => s.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const random = () => Array.from(Crypto.getRandomBytes(32), (b) => b.toString(16).padStart(2, '0')).join('');
const saveRegistration = (r: Registration) => SecureStore.setItemAsync(REGISTRATION, JSON.stringify(r));
async function registration(): Promise<Registration> {
  const saved = await SecureStore.getItemAsync(REGISTRATION);
  if (saved) return JSON.parse(saved);
  const r = { hostId: `urn:uuid:${Crypto.randomUUID()}` };
  await saveRegistration(r);
  return r;
}
class Expired extends Error {}
async function exchange(body: Record<string, string>) {
  let res: Response;
  try { res = await fetch(TOKEN_URL, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: formBody(body) }); }
  catch { throw new Error('Não consegui falar com o ChatGPT. Verifique a internet.'); }
  if (res.status === 400 || res.status === 401) throw new Expired('Seu login do ChatGPT expirou. Entre de novo em Ajustes > Inteligência artificial.');
  if (!res.ok) throw new Error(`O ChatGPT está indisponível agora (${res.status}). Tente mais tarde.`);
  return res.json();
}
async function keep(t: any, clientId: string) {
  if (typeof t.access_token !== 'string' || typeof t.refresh_token !== 'string') throw new Error('O ChatGPT devolveu um login incompleto. Tente de novo.');
  await saveToken(JSON.stringify({ refresh: t.refresh_token, clientId } satisfies Session));
  access = { value: t.access_token, until: Date.now() + (Number(t.expires_in) || 3600) * 1000 - 120_000, clientId };
  return access.value;
}

export async function signInWithChatGPT() {
  const reg = await registration();
  const state = random(), nonce = random(), verifier = random();
  const challenge = base64url(await Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, verifier, { encoding: Crypto.CryptoEncoding.BASE64 }));
  const server = await listen<Callback>((request) => readCallback(request, state, reg.clientId));
  try {
    const redirectUri = `http://127.0.0.1:${server.port}${CALLBACK_PATH}`;
    const browser = WebBrowser.openAuthSessionAsync(authorizeUrl(reg, { state, nonce, challenge, redirectUri }), 'replog://ia');
    // Fechar o navegador cancela, mas só depois de dar chance ao retorno que já esteja chegando.
    const closed = browser.then(() => new Promise<Callback>((r) => setTimeout(() => r({ error: 'Login cancelado.' }), 1500)));
    const back = await Promise.race([server.result, closed]);
    if ('error' in back) throw new Error(back.error);
    const t = await exchange({ grant_type: 'authorization_code', client_id: back.clientId, code: back.code, code_verifier: verifier, redirect_uri: redirectUri, resource: RESOURCE })
      .catch((e) => { throw e instanceof Expired ? new Error('O login demorou demais. Tente de novo.') : e; });
    const who = readIdToken(String(t.id_token), back.clientId, nonce);
    if (reg.subject && reg.subject !== who.subject) {
      await saveRegistration({ hostId: reg.hostId });
      throw new Error('Você entrou com outra conta do ChatGPT. Toque de novo para conectar essa conta.');
    }
    await saveRegistration({ hostId: reg.hostId, clientId: back.clientId, ...who });
    if (!String(t.scope ?? '').split(' ').includes(PLAN_SCOPE)) throw new Error('Faltou permitir o uso do seu plano do ChatGPT. Entre de novo e aceite essa permissão.');
    const models = await CHATGPT.list(t.access_token, '');
    if (!models.length) throw new Error('Seu plano do ChatGPT não liberou nenhum modelo para o RepLog.');
    await keep(t, back.clientId);
    await update({ ai: { provider: CHATGPT.id, model: models[0], models: models.slice(0, 30), account: who.email } });
  } finally { server.close(); }
}

/** Token de acesso válido, renovado quando preciso. Uma renovação por vez, porque cada uma troca o token salvo. */
export async function chatgptAccess(): Promise<string> {
  const { token } = getState();
  if (!token) throw new Error('Entre com o ChatGPT nos ajustes.');
  const s: Session = JSON.parse(token);
  if (access && access.clientId === s.clientId && access.until > Date.now()) return access.value;
  refreshing ??= exchange({ grant_type: 'refresh_token', client_id: s.clientId, refresh_token: s.refresh, resource: RESOURCE })
    .then((t) => keep(t, s.clientId)).finally(() => { refreshing = undefined; });
  return refreshing;
}

/** Encerra a sessão na OpenAI. Devolve false se não deu para confirmar. */
export async function revokeChatGPT(): Promise<boolean> {
  const { token } = getState();
  access = undefined;
  if (!token) return true;
  try {
    const s: Session = JSON.parse(token);
    const { revocation_endpoint: url } = await (await fetch('https://auth.openai.com/.well-known/openid-configuration')).json();
    if (new URL(url).origin !== 'https://auth.openai.com') return false;
    return (await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: formBody({ token: s.refresh, token_type_hint: 'refresh_token', client_id: s.clientId }) })).ok;
  } catch { return false; }
}
