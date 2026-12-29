export async function listen<T>(_accept: (request: string) => T | undefined): Promise<{ port: number; result: Promise<T>; close: () => void }> {
  throw new Error('O login com ChatGPT funciona só no app instalado.');
}
