import TcpSocket from 'react-native-tcp-socket';

const PAGE = `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>RepLog</title><body style="font-family:sans-serif;text-align:center;padding:48px 24px"><h2>Pronto</h2><p>Pode voltar para o RepLog.</p><a href="replog://ia" style="display:inline-block;padding:14px 24px;border-radius:12px;background:#008B1D;color:#fff;text-decoration:none">Voltar para o RepLog</a><script>location.replace('replog://ia')</script>`;

/** Espera o retorno do login em 127.0.0.1, acessível só de dentro do próprio aparelho. */
export async function listen<T>(accept: (request: string) => T | undefined) {
  let resolve!: (v: T) => void;
  const result = new Promise<T>((r) => { resolve = r; });
  const server = TcpSocket.createServer((socket) => {
    let received = '';
    socket.on('error', () => socket.destroy());
    socket.on('data', (chunk) => {
      received += chunk.toString();
      if (received.length > 16384) { socket.destroy(); return; }
      if (!received.includes('\r\n\r\n')) return;
      const value = accept(received);
      const body = value === undefined ? '' : PAGE;
      socket.end(`HTTP/1.1 ${body ? '200 OK' : '404 Not Found'}\r\nContent-Type: text/html; charset=utf-8\r\nContent-Length: ${body.length}\r\nCache-Control: no-store\r\nReferrer-Policy: no-referrer\r\nConnection: close\r\n\r\n${body}`);
      if (value !== undefined) resolve(value);
    });
  });
  const tryPort = (port: number) => new Promise<number>((ok, fail) => {
    server.once('error', fail);
    server.listen({ port, host: '127.0.0.1' }, () => { server.removeListener('error', fail); ok(port); });
  });
  const port = await tryPort(49152 + Math.floor(Math.random() * 16000)).catch(() => { throw new Error('Não consegui iniciar o login neste aparelho. Tente de novo.'); });
  server.on('error', () => {});
  return { port, result, close: () => { try { server.close(); } catch {} } };
}
