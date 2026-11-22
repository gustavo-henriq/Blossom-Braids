# Blossom Braids

Site de tranças da Thamy, em Olinda/PE. A pessoa escolhe o modelo no lookbook, fecha espessura e comprimento, escolhe dia e horário e manda o pedido pronto no WhatsApp.

## Rodar

```bash
corepack pnpm install
cp .env.example .env   # coloque o número do WhatsApp da Thamy
corepack pnpm dev
```

Build de produção: `corepack pnpm build` (saída em `dist/`).

## Telas

- `/`: landing (hero, lookbook, trabalhos reais, sobre a Thamy, dúvidas).
- `/agendamento?modelo=knotless`: fechar a trança, escolher dia/horário, pedir no WhatsApp.

Valores e agenda ainda são provisórios (`src/data/`).

> O site usa rotas do navegador (`BrowserRouter`). Ao hospedar, configure o fallback de SPA para `index.html`.
