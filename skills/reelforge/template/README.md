# ReelForge Studio: projeto Remotion

Este projeto gera vídeos verticais de ~60 s em 1080×1920, 30 fps, com áudio H.264/AAC 48 kHz e master em -14 LUFS. Cada vídeo é um motion design com personagem ilustrado e narração em off.

Cada vídeo fica em `src/videos/<slug>/`:

| Arquivo | Conteúdo |
|---|---|
| `script.json` | roteiro |
| `timeline.json` | tempos por palavra, gerado pelo import |
| `scenes/` | as cenas |
| `sfx.ts` | efeitos sonoros |
| `Video.tsx` | composição do vídeo |
| `Thumbnail.tsx` | capa |

Os áudios ficam em `public/assets/<slug>/` e as saídas em `output/`.

## Comandos

| Comando | O que faz |
|---|---|
| `npm run dev` | Remotion Studio |
| `npm run timeline:estimate -- <slug>` | timeline provisória (sem áudio) para montar as cenas antes da narração |
| `npm run voice:import -- <slug> [--file=x.mp3] [--tempo=1.05]` | importa `narracao-original.mp3`: ajusta o andamento, transcreve, alinha por palavra e gera `timeline.json`, o SRT e o WAV |
| `npm run voice:api -- <slug>` | gera a narração pela API do ElevenLabs (chaves no `.env`) |
| `npm run music -- <slug>` | trilha original sintetizada no tamanho exato |
| `npm run check` | typecheck |
| `npm run preview -- <slug>` | prévia em 540×960 |
| `npm run render -- <slug>` | render, master (loudnorm em 2 passagens) e thumbnail |

## Sua assinatura

Preencha `BRAND` em `src/config/brand.ts` com seu nome, @perfil e slogan. Esses dados aparecem no lower third e no cartão final.

SFX: Pixabay Content License (veja `public/assets/sfx/CREDITS.md`). A trilha é original, sintetizada por `scripts/generate-music.ts`.
