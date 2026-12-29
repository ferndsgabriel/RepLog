# RepLog

App de evolução de treino. Sem conta e sem servidor: os dados ficam no aparelho.

## Rodar

```sh
npm install --legacy-peer-deps
npx expo run:android   # ou: npm run web
npm test && npm run typecheck && npm run lint
```

## Onde mexer

- `src/lib/catalog.ts`: textos, opções, exercícios e equipamentos comuns
- `src/lib/training.ts`: progressão de carga, volume e gerador de treino
- `src/lib/ai/coach.ts`: protocolo da IA; `providers.ts`: serviços aceitos
- `src/components/`: componentes configurados só por propriedades

## Publicar APK e IPA

```sh
git tag v2.0.0
git push origin v2.0.0
```

O GitHub Actions compila e publica os dois arquivos na aba **Releases**.

- **APK**: instale direto no Android, permitindo fontes desconhecidas.
- **IPA**: sem assinatura. Instale com AltStore ou Sideloadly. Para TestFlight ou App Store é preciso uma conta Apple Developer.
