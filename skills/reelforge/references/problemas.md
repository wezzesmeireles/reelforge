# Problemas conhecidos e soluções

| Sintoma | Causa | Solução |
|---|---|---|
| `spawn ... chrome-headless-shell.exe ENOENT` no render | Caminho do projeto longo demais (Windows) | Copiar o headless shell para `%USERPROFILE%\.video-tools\chrome-headless-shell-win64\` e definir `REMOTION_BROWSER_EXECUTABLE` no `.env` (o `remotion.config.ts` já lê essa variável) |
| Áudio do ElevenLabs com ~8 s | Texto com parágrafos; o editor gerou só o primeiro bloco | Recarregar e colar tudo num único parágrafo |
| Segundo download não chega em Downloads | Permissão de "vários downloads" do painel | Pedir ao usuário para permitir/clicar no painel; conferir com `ls ~/Downloads/ElevenLabs_*` |
| Voz Paulo abre diálogo de upgrade | Voz premium, plano gratuito | Fechar e usar Will |
| Palavras alinhadas ≠ palavras do roteiro | A transcrição escreve "16º" e o roteiro "décimo sexto" | O `import-voice` já ancora cada trecho na primeira palavra do próximo; se persistir, conferir o texto de `script.json` contra o áudio real |
| Cenas se sobrepõem no timeline | Fronteira de trecho do Whisper no meio da pausa | Já tratado: a fronteira usa a maior pausa real; rodar o import de novo |
| Master falha: `wrapped_avframe` no muxer null | O loudnorm mede com o vídeo junto | A medição usa `-vn -c:a pcm_s16le -f null -` (já no `master.ts`) |
| Legenda estoura a largura | CAIXA ALTA ou página longa | Sem uppercase, no máximo 28 caracteres, 66 px |
| Texto colide com a legenda | Elementos abaixo de y≈1300 | Subir o elemento ou baixar `top` das legendas só se a área segura permitir |
| Notificação/título embaralhados ao puxar o anzol | Sobreposição | A bolha e o anzol já fazem fade enquanto são puxados |
| Duração bem acima de 60 s | Roteiro longo | Cortar palavras (alvo de ~150) ou `--tempo=1.08` no import; acima de 1,1 a voz fica artificial |
| TTS local (VoiceStudio) demora minutos | Roda em CPU | Não usar para voz; só para `transcribe` |
