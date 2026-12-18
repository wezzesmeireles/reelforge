---
name: reelforge
description: Forja Reels/TikTok/Shorts animados de ~60 s (1080×1920, PT-BR) sobre QUALQUER nicho — finanças, saúde, tecnologia, receitas, curiosidades, marketing, educação, direito, produtos — do roteiro ao MP4 masterizado. Usa motion design com personagem ilustrado vivendo a história, narração gerada pelo próprio Claude no ElevenLabs (via navegador do app ou API), legendas palavra a palavra, efeitos sonoros e trilha original, render no Remotion e master em -14 LUFS. Use sempre que o usuário pedir um vídeo, reels, tiktok, short, "vídeo animado", "roteiro + vídeo", explainer ou conteúdo vertical sobre qualquer tema, mesmo sem citar Remotion ou ElevenLabs. Use também para refazer, ajustar cenas ou re-renderizar um vídeo feito com ela.
---

# ReelForge: vídeos verticais animados (Remotion + ElevenLabs)

O projeto-modelo completo está em `template/`, ao lado deste arquivo. Ele traz o código, os scripts, os efeitos sonoros e dois vídeos de exemplo. Comece sempre por ele e não reescreva do zero: o alinhamento de áudio, a masterização e o rig do personagem levaram muitas iterações para acertar.

## Princípios

- **Qualquer nicho.** A skill serve para Reels de qualquer tema. Os dois exemplos do template (golpe do consórcio, auxílio-doença) são só exemplos de código. Não puxe o vídeo para o jurídico, nem para a paleta navy+dourado, a balança ou "conheça seus direitos", a não ser que o tema seja esse. Para cada vídeo, adapte ao nicho:
  - **paleta:** troque os valores de `COLORS` em `brand.ts`. Exemplos: finanças em verde/grafite, saúde em azul-claro, comida em laranja/creme, tech em roxo/ciano;
  - **cenário:** reaproveite `HomeBackdrop`, `WorkplaceBackdrop`, `OfficeBackdrop` ou `GraphicBackdrop`, ou desenhe um novo no mesmo estilo flat (cozinha, academia, sala de aula…);
  - **figurino e props do personagem:** cores de `LOOKS` e acessórios como capacete, termômetro e celular;
  - **chamada final:** `BRAND.cta`, que pode ser "SIGA PARA MAIS", "SALVE ESTE VÍDEO" etc.

- **Estilo:** motion design, com um personagem ilustrado ("ana" ou "joao") vivendo a situação e narração em off. Não use avatar falante: já foi testado e ficou artificial.
- **Narração:** o Claude gera sozinho, sem pedir ao usuário.
  - Voz padrão **Will – Slow, Confident and Distant**, modelo **Eleven v4**.
  - **Um único prompt/parágrafo** para o vídeo inteiro.
  - Ver `references/elevenlabs.md`.
- **Assinatura:** nome, @perfil e slogan ficam em `BRAND`, no `src/config/brand.ts`. Enquanto o usuário não informar, deixe os placeholders e não invente.
- **Especificações:** 1080×1920, 30 fps, H.264 yuv420p, AAC 48 kHz, ~60 s, -14 LUFS integrado, true peak ≤ -1 dBTP.
- **Entregáveis** em `output/`: `<slug>.mp4`, `<slug>-narracao.wav`, `<slug>.srt`, `<slug>-thumbnail.png`.

## 1. Preparar o projeto

Se não houver projeto aberto, copie `template/` para a pasta de trabalho. Se já houver (pasta com `src/videos/`), reaproveite-o.

```bash
cp -r "<pasta-da-skill>/template/." .
npm ci
cp .env.example .env
```

**Windows:** um caminho de projeto longo impede o Chrome headless de iniciar (ENOENT). Para resolver:

1. Copie `node_modules/.remotion/chrome-headless-shell/<versão>/win64/chrome-headless-shell-win64` para um caminho curto, como `%USERPROFILE%\.video-tools\`.
2. Aponte `REMOTION_BROWSER_EXECUTABLE` no `.env` para o `chrome-headless-shell.exe` copiado.

**Transcrição para o alinhamento:** `voice:import` usa o CLI do VoiceStudio (`VOICESTUDIO_CLI`, padrão `C:/Program Files/VoiceStudio/resources/cli/voicestudio.exe`). Se ele não existir:
- prefira `npm run voice:api`, que já devolve os tempos por palavra; ou
- adapte a etapa de transcrição para outro Whisper local.

## 2. Roteiro

1. Escreva 6 cenas no arco gancho → contexto → desenvolvimento → virada → solução → CTA. A estrutura se adapta ao formato:
   - **explicativo:** o que é → como funciona → detalhe que surpreende → o que fazer;
   - **lista:** "3 erros…", um item por cena;
   - **história:** personagem vive o problema → descobre → resolve;
   - **antes e depois / mito vs verdade.**

   O gancho dos primeiros 2 s é uma pergunta, uma dor ou uma promessa concreta. O CTA final é seguir, salvar ou compartilhar.
2. Use cerca de 140–155 palavras no total, o que dá ~63 s de fala; o import acelera ×1,05 e fecha em ~60 s.
3. Se o vídeo afirma fatos (números, regras, prazos, dados de saúde ou dinheiro), confira na fonte primária antes de animar, com um subagente web-fetch se precisar. Mostre a fonte em letra pequena no cartão (prop `source`).
4. Crie `src/videos/<slug>/` copiando `src/videos/auxilio-doenca/`. Edite `script.json`: `slug`, `title` e `scenes[].id/label/narration`. Os ids das cenas precisam bater com os componentes.
5. Salve um `ROTEIRO-<slug>.md` com o texto e as fontes. Ele também é um entregável.

## 3. Narração

Siga `references/elevenlabs.md`. Em resumo:

1. Junte as narrações num **só parágrafo**, com `...` entre as cenas.
2. Gere com a voz Will no navegador do app e baixe o MP3.
3. Mova o arquivo para `public/assets/<slug>/narracao-original.mp3`.

Depois rode:

```bash
npm run voice:import -- <slug>   # atempo ×1,05 → WAV 48 kHz, transcrição, alinhamento por palavra, SRT
npm run music -- <slug>          # trilha original sintetizada no comprimento exato
```

Confira na saída que o número de palavras alinhadas é igual ao do roteiro e que não há sobreposições.

O alinhamento funciona assim:
- os trechos do Whisper servem de âncora;
- dentro de cada trecho, as palavras são distribuídas pela energia do áudio e por sílabas;
- o fim de cada trecho é ancorado na primeira palavra do próximo, o que resolve "16º" vs "décimo sexto";
- uma passada final garante a ordem estrita.

## 4. Cenas e animação

Leia `references/componentes.md` antes de escrever cenas: ele lista o rig do personagem, as poses, os overlays, os infográficos e os fundos que já existem.

- **Sincronize tudo à fala.** Use `cueFrame(ID, "palavra")` para frames relativos à cena e `absFrame` para frames absolutos (SFX). Assim a animação continua certa quando a narração muda.
- **Mostre a história, não slides.** O personagem reage com expressão e mãos em keyframes (`expr`, `left`, `right`) e acontecem coisas físicas: a caixa cai no "acidente", o anzol puxa a notificação, o carimbo bate.
  - Quando o usuário pede algo concreto ("faz o cara se acidentando no trabalho"), crie o evento visual ancorado na palavra.
- **Legendas:** `Captions` com `TERMS` (`gold` para conceitos, `alert` para perigo). Os termos vão em minúsculas e sem acento.
  - Máximo de 28 caracteres por página.
  - Não use CAIXA ALTA na legenda: estoura a largura.
- **Área segura** (`SAFE`): o topo de 230 px, a base de 400 px e a direita de 150 px ficam cobertos pela interface da plataforma.
  - Legendas em `top≈1340`.
  - Nada importante embaixo disso.
- **Registro:**
  - registre `<slug>` e `<slug>-thumb` em `src/Root.tsx`;
  - escreva `sfx.ts`: whoosh em cada transição, impacto nos sustos, pop/click nos itens de lista.
- Faça uma `Thumbnail.tsx`: personagem no momento mais forte + título curto.

Rode `npm run check` depois de cada leva de cenas.

## 5. Revisar e renderizar

```bash
npm run preview -- <slug>                                  # 540×960 rápido
npx remotion still <slug> output/check.png --frame=<n>     # stills nos momentos-chave
npm run render -- <slug>                                   # crf16 → loudnorm 2 passagens → thumbnail
```

Olhe os stills antes do render final. Confira em especial:
- textos que colidem com as legendas;
- o personagem cortado;
- o evento visual acontecendo na palavra certa.

Depois do render, meça com o ffmpeg do Remotion (`node_modules/@remotion/compositor-*/ffmpeg`):

1. Rode `-i` e confira 1080×1920, h264, aac 48 kHz e ~60 s.
2. Rode `-af loudnorm=print_format=summary -f null -` e confira ≈ -14 LUFS e true peak ≤ -1.

Esse ffmpeg é mínimo: não tem `hstack`, `acompressor` nem `equalizer`.

## 6. Entregar

1. Envie o MP4 e a thumbnail ao usuário.
2. Informe:
   - duração, LUFS e true peak medidos;
   - fontes conferidas;
   - campos de `BRAND` que ainda são placeholders.
3. Não diga que algo foi verificado sem ter medido.

Problemas conhecidos e soluções: `references/problemas.md`.
