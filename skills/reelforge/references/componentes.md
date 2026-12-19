# Catálogo de componentes (template/src)

Todos os tempos (`at`, `until`, `pullAt`…) estão em **frames relativos à cena** e vêm de `cueFrame(ID, "palavra")`. Coordenadas em px no quadro de 1080×1920.

## Tempo: `src/lib/timeline.ts` (via `src/videos/<slug>/timeline.ts`)

- `cueFrame(sceneId, "palavra", nth?)`: frame relativo à cena. A busca é por prefixo e ignora acento e pontuação.
- `absFrame(...)`: frame absoluto, usado para SFX.
- `sceneFrames(id)`: `{from, duration}`, com a cena indo até o início da próxima.
- `scene(id)`: retorna `{start, voiceEnd, end, words}` em segundos.
- `sec(s)`: converte segundos em frames.
- `TOTAL_FRAMES`: duração da narração + `TAIL_SEC` (1,2 s).

## Animação: `src/animations`

- `springKeys(frame, fps, keys)` e `springKeysObj`: keyframes `{at, v}` interpolados por soma de molas. `stepKeys` muda o valor sem interpolar.
- `enter(frame, fps, at, cfg?)`: valor de 0→1 com mola. `inOut(frame, fps, at, outAt)` faz a entrada e a saída. `ease(frame, [a,b], [x,y])` interpola com easing.
- `SPRINGS`: `snappy`, `soft` etc.

## Personagem: `Victim.tsx` + `CharacterShot.tsx`

`<CharacterShot look faceY width duration zoomFrom zoomTo expr left right … />` enquadra o rig com zoom lento.

**Visuais (`look`):**
- `"ana"`: cabelo cacheado em coque, suéter;
- `"joao"`: cabelo curto, barba, uniforme.

**Expressões:** `EXPR.neutral`, `curious`, `happy`, `excited`, `worried`, `shocked`, `sad`, `thinking`, `determined`, `relieved`, `sick`. São numéricas e interpoladas, então dá para combinar.

**Mãos (IK de 2 ossos):**
- esquerda: `HAND.lRest`, `lChest`, `lChin`, `lMouth`, `lHead`, `lCheek` (susto), `lUp`, `lCheer`;
- direita: `rPhone`, `rPhoneClose`, `rShow`, `rUp`, `rRest`.
- Também aceita `{x, y}` livre.

**Props com keyframes:**
- `screen`: tela do celular, um de `off`, `chat`, `alert`, `pix`, `wait`, `shield`, `share`;
- `tremble`;
- `sick`: tom esverdeado e estrelas de tontura;
- `thermometer`;
- `bandage`.

**Props booleanas:** `hardHat`, `phone={false}` (tira o celular).

A piscada é determinística, não precisa animar.

Use `faceY` ≈ 1090–1235 e `width` ≈ 560–860. Mantenha o rosto acima das legendas (top 1340).

## Fundos: `Backgrounds.tsx`

- `OfficeBackdrop`
- `GraphicBackdrop accent`
- `HomeBackdrop mood="night|alert|calm"`
- `WorkplaceBackdrop mood="normal|alert"`
- `Particles count`
- `FilmFinish`: grão e vinheta. Fica uma vez no `Video.tsx`.

## Overlays: `Overlays.tsx`

- `AlertTitle at top line1 line2 pill tone="alert|gold" size2`: título de impacto.
- `GoldTitle at lines top size`
- `Stamp at text x y rotate color`: carimbo ("ERRADO", "MITO", "APROVADO").
- `BrandMark`: selo genérico (play num círculo), usado no `EndCard`.
- `LawCard kicker title body source icon`: cartão de destaque/citação (dado, regra, fonte). `icon` é `book`, `check`, `alert` ou `scales`.
- `LowerThird at outAt top`: nome, @perfil e slogan a partir de `BRAND`.
- `LightSweep at`: transição entre cenas, já aplicada no `Video.tsx`.
- `AlertPulse at duration`: flash vermelho.
- `FishingHook` + `NotifBubble (pullAt, turnRedAt)`: metáfora de isca, armadilha ou golpe.
- `FallingBox x y at`: acidente de trabalho.
- `EndCard progress drawFrom title? mark?`: cartão final com selo, chamada (`BRAND.cta` por padrão), assinatura (`BRAND`) e aviso. `mark="scales"` só para tema jurídico.
- `ScalesMark`: balança, só para tema jurídico.

## B-roll: `BRoll.tsx`

- `PhoneChat messages contact`: conversa de WhatsApp.
- `PixTransfer at amount`
- `CalendarFlip at until`
- `ContractDoc at highlightAt title clause`
- `Checklist items at`
- `Icon name="receipt|doc|ad|chat|share"`

## Infográficos: `Infographics.tsx` (nasceram no exemplo do INSS, mas são reaproveitáveis)

- `NameSwap oldName newName`: nome popular → nome oficial.
- `DayCounter days label source`: contador de dias.
- `Requirements contribAt contribUntil exceptionAt source`: requisitos e exceções.
- `PayTimeline companyAt inssAt source`: quem paga em cada período.
- `MedicalCert checks[]`: atestado com itens marcados.
- `OnlineRequest label`: tela de pedido online ("Meu INSS").
- `PathChoice options[]`: dois caminhos (recurso administrativo / Justiça).

## Legendas e som

- `Captions timeline terms top`: legenda palavra a palavra com destaque. `CaptionTerm = {words: [minúsculas sem acento, com pontuação colada], tone}`. Copie as palavras do `timeline.json` normalizadas.
- `SoundDesign slug tl sfx`: toca a narração, a trilha com ducking durante a fala e a lista de SFX.
  - `Sfx = {file, at (frame absoluto), volume, trimBefore?, duration?}`.
  - Arquivos em `public/assets/sfx/`: `whoosh`, `whoosh-short`, `whoosh-cinematic`, `impact-bass-1/2`, `glitch-1/2/3`, `pop`, `click`, `click-soft`, `ping`, `chime`, `sparkle`, `error`, `notification`, `riser`, `typing`, `key-press`.
  - A licença é Pixabay; ver `CREDITS.md`.

## 3D: `src/components/three/Kit3D.tsx`

| Peça | Uso |
|---|---|
| `Stage3D cam shake alarm orbit world floorY` | mundo 3D: chão espelhado (Reflector), névoa, grade, barras de luz, poeira, feixe, luzes e reflexos (RoomEnvironment); `world={false}` = canvas transparente |
| `Text3D text size depth mat at exitAt maxWidth stagger` | título em letras 3D extrudadas (Droid Sans Bold, com acentos), entrada letra a letra |
| `Panel3D at exitAt kicker title body source tone width` | painel de vidro 3D para lei, dica ou pergunta |
| `Arrow3D` | seta 3D quicando ("comenta aí") |
| `Coin`, `CoinRain at count seed spread y0` | moedas; chuva determinística |
| `Card3D front` | carta/cartão com frente dourada e verso "GOLPE" (gire 180° no eixo y) |
| `Phone3D message from show` | celular com balão de mensagem |
| `Paper3D title sign` | contrato; `sign` 0→1 desenha a assinatura |
| `LotteryGlobe spin out` | globo de sorteio; `out` 0→1 solta a bola sorteada |
| `Gavel strikeAt` | martelo que bate no frame indicado |
| `Calendar3D label` | calendário (ex.: "?") |
| `Billboard3D text sub cross` | anúncio; `cross` 0→1 cobre com X vermelho |
| `Shield3D label`, `Bank3D label rise`, `CheckBadge`, `DocCard label color`, `Scales3D tilt`, `Bubble3D text` | lei, instituição, selo, documento, balança, comentário |
| `useTextTexture(w,h,draw,deps)`, `useEnter(at)` | texto em textura; mola 0→1 |

Peças 2D de apoio no exemplo 3D (`golpe-consorcio-3d/ui.tsx`): `Window` (troca títulos no mesmo lugar), `StepPill` (etapa numerada) e `QuestionCard` (pergunta final + "comenta aí").

## Exemplos completos

Os dois exemplos são de conteúdo jurídico só porque foram os primeiros vídeos feitos. A técnica (personagem + evento visual na palavra + infográfico + legenda) vale para qualquer nicho.

- `src/videos/golpe-do-consorcio/`: Ana, golpe, anzol, Pix, contrato, checklist.
- `src/videos/reelforge-promo/`: paleta própria (`palette.ts`), prompt digitado, terminal, linha de produção, celular com mini-reels e CTA "comente REEL".
- `src/videos/golpe-consorcio-3d/`: o mesmo tema do golpe, todo em 3D, com câmera viajando entre etapas.
- `src/videos/auxilio-doenca/`: João no trabalho, tontura + caixa caindo, infográficos do INSS, `Joao.tsx` (reação reutilizável).
