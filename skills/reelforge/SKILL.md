---
name: reelforge
description: Forja Reels/TikTok/Shorts animados de ~60 s (1080×1920, PT-BR) sobre QUALQUER nicho — finanças, saúde, tecnologia, receitas, curiosidades, marketing, educação, direito, produtos — do roteiro ao MP4 masterizado, em 2D (personagem ilustrado) ou 3D (Three.js). Usa motion design com personagem ilustrado vivendo a história ou cenas 3D com objetos e câmera de cinema, narração gerada pelo próprio Claude no ElevenLabs (via navegador do app ou API), legendas palavra a palavra, efeitos sonoros e trilha original, render no Remotion e master em -14 LUFS. Use sempre que o usuário pedir um vídeo, reels, tiktok, short, "vídeo animado", "vídeo 3D", "roteiro + vídeo", explainer ou conteúdo vertical sobre qualquer tema, mesmo sem citar Remotion ou ElevenLabs. Use também para refazer, ajustar cenas ou re-renderizar um vídeo feito com ela.
---

# ReelForge: vídeos verticais animados (Remotion + ElevenLabs)

O projeto-modelo completo está em `template/`, ao lado deste arquivo. Ele traz o código, os scripts, os efeitos sonoros, um kit 3D e quatro vídeos de exemplo (2D: `golpe-do-consorcio`, `auxilio-doenca`, `reelforge-promo`; 3D: `golpe-consorcio-3d`).

**Vídeo de espaço, astronomia ou ciência visual** (planetas, buraco negro, marés, "e se o Sol…")? Use o plugin **espaco-em-codigo**, que vem no mesmo marketplace (`/plugin install espaco-em-codigo@reelforge`). Ele tem licença própria: todo vídeo publicado com ele leva a marca d’água do canal dele. Avise o usuário disso antes de começar. Para os demais temas, mesmo em 3D, use o kit 3D desta skill. Comece sempre por ele e não reescreva do zero: o alinhamento de áudio, a masterização e o rig do personagem levaram muitas iterações para acertar.

## Princípios

- **Qualquer nicho.** A skill serve para Reels de qualquer tema. Os dois exemplos do template (golpe do consórcio, auxílio-doença) são só exemplos de código. Não puxe o vídeo para o jurídico, nem para a paleta navy+dourado, a balança ou "conheça seus direitos", a não ser que o tema seja esse. Para cada vídeo, adapte ao nicho:
  - **paleta:** crie `src/videos/<slug>/palette.ts` exportando `COLORS` (espalhe `...BASE` de `brand.ts` e troque os valores). Importe dele nas cenas e passe `palette` para `<Captions>`. Não altere `brand.ts`, que mudaria todos os vídeos. Exemplo pronto: `reelforge-promo`. Sugestões: finanças em verde/grafite, saúde em azul-claro, comida em laranja/creme, tech em roxo/ciano, jurídico em navy/dourado (o padrão);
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

## Versão e atualização

A versão instalada está em `VERSION`, ao lado deste arquivo. Se o usuário pedir para atualizar a ReelForge, ou se algo que ele pede não existir nesta versão, use a skill `reelforge-atualizar` (comando `/reelforge-atualizar`). Ela roda o atualizador:
- Windows: `irm https://raw.githubusercontent.com/wezzesmeireles/reelforge/main/update.ps1 | iex`
- macOS/Linux: `curl -fsSL https://raw.githubusercontent.com/wezzesmeireles/reelforge/main/update.sh | sh`
- Instalação por plugin: `/plugin marketplace update reelforge`.

A versão nova vale a partir da próxima sessão.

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

   **Retenção.** Cada regra mantém a pessoa assistindo até o fim:
   - **gancho em até 2 s:** uma pergunta, uma dor ou uma promessa concreta;
   - **um gancho novo a cada ~10 s:** uma pergunta ("mas por que isso é mentira?"), uma virada ou um número;
   - **um texto por vez na tela:** quem assiste não lê;
   - **mostre o objeto real** de que a frase fala;
   - **câmera nunca parada.**

   O fim nunca pode parecer fim: nada de "tchau", fade para preto ou acorde final. O último quadro segue em movimento. Termine com uma pergunta direta para comentar ("você já recebeu uma proposta assim? comenta aí") ou com o CTA de palavra-chave ("comente REEL que eu te mando o link").
2. Use cerca de 140–155 palavras no total, o que dá ~63 s de fala; o import acelera ×1,05 e fecha em ~60 s.
3. Se o vídeo afirma fatos (números, regras, prazos, dados de saúde ou dinheiro), confira na fonte primária antes de animar, com um subagente web-fetch se precisar. Mostre a fonte em letra pequena no cartão (prop `source`).
4. Crie `src/videos/<slug>/` copiando `src/videos/auxilio-doenca/`. Edite `script.json`: `slug`, `title` e `scenes[].id/label/narration`. Os ids das cenas precisam bater com os componentes.
5. Salve um `ROTEIRO-<slug>.md` com o texto e as fontes. Ele também é um entregável.

## 3. Narração

Se o ElevenLabs pedir login no navegador do app, peça ao usuário para entrar no painel, sem digitar senha por ele. Confira a voz depois de entrar: ela pode voltar para outra (ex.: "Roger").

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

## 4b. Vídeo em 3D

Use quando o usuário pedir "3D" ou quando objetos reais girando e uma câmera de cinema explicarem melhor que o personagem 2D. O kit está em `src/components/three/Kit3D.tsx` (Three.js + `@remotion/three`, só primitivas, sem modelos nem HDR de terceiros). O exemplo completo é `src/videos/golpe-consorcio-3d/`.

- **Tudo dentro do mundo 3D.** Usuários pedem "mais 3D" quando títulos e cartões ficam em 2D por cima. Por isso, faça assim:
  - `<Stage3D cam shake alarm orbit>` já cria o mundo: chão espelhado com reflexo, névoa, grade, barras de luz no fundo, poeira e feixe de luz;
  - títulos em `Text3D`: letras extrudadas com bisel, que entram uma a uma (`at`, `exitAt`, `mat` gold/white/red/green, `maxWidth`);
  - cartões de lei e dicas em `Panel3D`: painel de vidro com espessura, que gira ao entrar;
  - rótulos de etapa em `Text3D` sobre cada objeto;
  - a seta de "comenta aí" é `Arrow3D`.
  - Só as legendas (e, se quiser, `AlertPulse`) ficam em 2D.
  - `world={false}` volta ao canvas transparente sobre um fundo 2D.
- **Câmera:** keyframes `{at, v:{x,y,z,tx,ty,tz}}` ancorados em `cueFrame`.
  - `orbit` (0,1–0,2) gira lentamente em volta do alvo; `shake` dá o tranco nos impactos.
  - Abra com mergulho (do alto e longe para perto) e viaje pela cena (ex.: `x` de 0 → 3,4 → 6,8, um objeto e um rótulo 3D por etapa).
- **Objetos prontos:**
  - `Card3D`: carta de crédito, com verso GOLPE;
  - `Coin` e `CoinRain`;
  - `Phone3D` (mensagem), `Paper3D` (contrato com assinatura animada) e `Calendar3D`;
  - `LotteryGlobe` (sorteio) e `Gavel` (lance/leilão);
  - `Billboard3D` (anúncio com X) e `Shield3D` (lei/proteção);
  - `Bank3D` (instituição), `CheckBadge` e `DocCard`;
  - `Scales3D` e `Bubble3D` (comentário).
  - Texto sobre objeto: `useTextTexture` desenha num canvas 2D.
- **Medidas:** com a câmera a z≈7–8 e alvo em y≈0,3, a tela mostra ~3 × 5,5 unidades.
  - Títulos 3D em y 1,2–2,1, objetos em y -0,8–0,9 e chão em -1,25. Abaixo de ~-0,9 a legenda cobre.
  - Texto 3D e painéis com no máximo ~2,6–2,8 de largura, porque a órbita corta as bordas.
  - A fonte 3D é a Droid Sans Bold (vem com o Three.js e tem acentos).
  - Comece com escala menor: objetos grandes demais cobrem cartões e legendas. Foi o erro mais comum.
- **Render:** `remotion.config.ts` usa `setChromiumOpenGlRenderer("angle")` (GPU). Se o WebGL falhar, rode com `REMOTION_GL=swangle`, que usa software e é mais lento.
  - O 3D renderiza mais devagar: rode o render final em segundo plano.
- Sempre confira stills de cada cena antes do render final.

## Efeitos sonoros

- **Biblioteca Pixabay** (`.mp3`): whoosh, impacto, glitch, pop, click, ping, chime, sparkle, error, notification, riser, typing, key-press.
- **Sintetizados pelo projeto** (`gen-*.wav`, MIT, `npm run sfx`):
  - movimento: `gen-whoosh-3d`, `gen-swoosh-up`, `gen-swoosh-down`, `gen-riser`;
  - impacto: `gen-impact-3d`, `gen-sub-drop`, `gen-braam` (tensão), `gen-stamp`;
  - dinheiro: `gen-coin`, `gen-cash`;
  - tensão e tempo: `gen-heartbeat`, `gen-clock`, `gen-tick`;
  - interface: `gen-buzz` (celular vibrando), `gen-success`, `gen-fail`, `gen-lock`, `gen-paper`, `gen-glitch`.
- Para um som novo, acrescente uma receita em `scripts/generate-sfx.ts`.
- Só adicione arquivos de terceiros com licença que permita redistribuição (CC0, Pixabay) e registre em `CREDITS.md`.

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
