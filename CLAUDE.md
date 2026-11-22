# Blossom Braids

Site de agendamento de tranças da Thamy (Olinda/PE). Landing com lookbook → tela de agendamento → pedido pronto no WhatsApp. Sem login, sem backend (agenda e preços são mock).

## Stack
- Vite 8 + React 19 + TypeScript 5.9 (strict, `noUncheckedIndexedAccess`), React Router 8 (`BrowserRouter`).
- CSS Modules por componente + `src/styles/global.css` (tokens de cor, botões `.btn-*`, `.fraunces`, `.pagina`).
- Fontes: Fraunces (900 itálico, SOFT 0 / WONK 1) e DM Sans via Google Fonts em `index.html`.
- Gerenciador: **pnpm** (via `corepack pnpm` se não houver pnpm global).

## Comandos
- `corepack pnpm dev` — servidor local
- `corepack pnpm build` — typecheck (`tsc -b`) + build
- `corepack pnpm typecheck` · `corepack pnpm lint` (ESLint)

## Estrutura
- `src/pages/Landing.tsx` + `src/pages/landing/*` — Hero, Lookbook, Feedback, SobreThamy, Duvidas.
- `src/pages/Agendamento.tsx` (`/agendamento?modelo=<slug>`) + `src/pages/agendamento/*`.
- `src/data/modelos.ts` (modelos, espessuras, comprimentos), `src/data/agenda.ts` (agenda mock + grade do calendário).
- `src/lib/preco.ts`, `src/lib/whatsapp.ts` (`VITE_WHATSAPP_NUMBER`; vazio = alert), `src/lib/rolagem.ts`.
- `src/components/` — Onda, Logo (SVG recolorível), Grao, ArcoSelo, Enfeites (Estrela, Semente, Petala), Rodape.

## Convenções não óbvias
- Mobile primeiro: coluna de 390px; no desktop, coluna de no máx. 430px sobre fundo tinta `#2a160e`.
- Acabamento aprovado "média": grão (overlay) em todas as seções menos a hero/topo, contorno 2px tinta, arco-selo amarelo atrás das fotos de destaque, estrelas de 9 pontas. Proibido: sombra, glow, gradiente, blur.
- Paleta fechada (tokens em `global.css`); teal escuro `#174549` está em revisão pela dona — não trocar por conta própria.
- Nomes de código e textos em pt-BR. Textos marcados `PROVISÓRIO` esperam confirmação da Thamy.
