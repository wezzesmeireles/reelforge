# Narração no ElevenLabs pelo navegador do app

O Claude gera o áudio sozinho, sem pedir ao usuário. Use o navegador do app (`mcp__Claude_Browser__*`) com a conta ElevenLabs em que o usuário já entrou (o plano gratuito tem ~10 mil créditos/mês; um vídeo de 60 s gasta ~900).

## Passo a passo

1. Abra `https://elevenlabs.io/app/speech-synthesis/text-to-speech` com `preview_start` + url.
   - Se aparecer tela de login, peça ao usuário para entrar no painel. Nunca digite senha.
2. **Voz:** selecione **Will – Slow, Confident and Distant**.
   - "Paulo – Expressive and Confident" é premium e fica bloqueada no plano gratuito; o diálogo de upgrade deve ser fechado sem pagar.
3. **Modelo:** Eleven v4, com os ajustes padrão (Stability 50%, Similarity 75%). O nome do arquivo baixado sai com `_s50_sim75_v4`.
4. **Texto:** cole a narração inteira como **um único parágrafo**, sem quebras de linha.
   - Separe as cenas com `...` para criar respiros naturais.
   - Não use `<break>`.
   - Com parágrafos separados, o editor divide em blocos e só gera o primeiro: o áudio sai com ~8 s. Foi o problema "áudio saiu pequeno". Se acontecer, recarregue a página e cole de novo num parágrafo só.
5. Clique em **Generate** e espere terminar. Confirme que a duração exibida é de ~60–65 s.
6. Baixe o MP3 (botão de download do item gerado). O arquivo vai para `~/Downloads\ElevenLabs_<data>_Will - Slow, Confident and Distant_pvc_s50_sim75_v4.mp3`.
   - O primeiro download salva sozinho; os seguintes podem ficar presos esperando permissão de "vários downloads".
   - Se o arquivo não aparecer em ~20 s, verifique se o painel está visível (`tabs_context`) e peça ao usuário para permitir o download no painel.
7. Mova o arquivo para `public/assets/<slug>/narracao-original.mp3` e rode `npm run voice:import -- <slug>`.

## Alternativa por API

`npm run voice:api -- <slug>` usa `/v1/text-to-speech/{voice}/with-timestamps`, com cache em `cache/elevenlabs`. Precisa de `ELEVENLABS_API_KEY` e `ELEVENLABS_VOICE_ID` no `.env`. O usuário ainda não forneceu as chaves: peça a ele, nunca invente e nunca commite o `.env`.
