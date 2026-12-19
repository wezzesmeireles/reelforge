<div align="center">

<img src="docs/banner.svg" alt="ReelForge — do roteiro ao Reels pronto, em um pedido" width="100%"/>

<br/>

[![Claude Code](https://img.shields.io/badge/Claude_Code-skill-C5A572?style=for-the-badge&logo=anthropic&logoColor=0B1426)](https://docs.claude.com/en/docs/claude-code)
[![Remotion](https://img.shields.io/badge/Remotion-4.0-0B1426?style=for-the-badge&logo=react&logoColor=E6CFA0)](https://www.remotion.dev)
[![ElevenLabs](https://img.shields.io/badge/ElevenLabs-voz-1C2E52?style=for-the-badge&logoColor=white)](https://elevenlabs.io)
[![License: MIT](https://img.shields.io/badge/licença-MIT-E6CFA0?style=for-the-badge)](LICENSE)

**Peça ao Claude um Reels sobre qualquer assunto. Receba o MP4 pronto para postar.**<br/>
Roteiro, narração, personagem animado, legendas palavra a palavra, efeitos sonoros, trilha original e áudio masterizado.

[Nichos](#-para-qualquer-nicho) · [Instalar](#-instalação) · [Como usar](#-como-usar) · [O que sai](#-o-que-você-recebe) · [Como funciona](#%EF%B8%8F-como-funciona) · [FAQ](#-faq)

</div>

---

## 🎬 Feito com ReelForge

<div align="center">
<table>
  <tr>
    <td align="center"><img src="docs/demo-auxilio.gif" width="220" alt="Personagem passando mal e sofrendo acidente no trabalho"/><br/><sub><b>Gancho com ação</b><br/>o personagem vive a história</sub></td>
    <td align="center"><img src="docs/demo-golpe.gif" width="220" alt="Personagem recebendo notificação de golpe"/><br/><sub><b>Metáforas visuais</b><br/>anzol, carimbo, alertas</sub></td>
    <td align="center"><img src="docs/demo-infografico.gif" width="220" alt="Infográfico animado com legendas"/><br/><sub><b>Infográficos + legendas</b><br/>sincronizados à fala</sub></td>
  </tr>
</table>
</div>

> Cada animação é ancorada numa **palavra da narração**. Quando o narrador diz "acidente", a caixa cai naquele exato frame.
>
> <sub>Estes demos são de um canal de conteúdo jurídico, o primeiro a usar o ReelForge. A skill serve para **qualquer nicho**: veja abaixo.</sub>

---

## 🌎 Para qualquer nicho

O ReelForge adapta paleta, cenário, personagem e chamada final ao tema de cada vídeo:

| Nicho | Exemplo de pedido |
|---|---|
| 💰 **Finanças** | *"reels mostrando como os juros do cartão viram uma bola de neve"* |
| 🩺 **Saúde e bem-estar** | *"3 hábitos que estragam seu sono, com o personagem virando na cama"* |
| 🍳 **Gastronomia** | *"o erro que deixa o arroz empapado, em 45 segundos"* |
| 💻 **Tecnologia** | *"explica o que é IA generativa pra quem nunca usou"* |
| 📈 **Marketing e negócios** | *"por que seu Instagram não cresce: 3 motivos"* |
| 🎓 **Educação** | *"como funciona a fotossíntese, estilo animação"* |
| 🧠 **Curiosidades** | *"por que o céu é azul? com o personagem olhando pra cima"* |
| ⚖️ **Direito** | *"o que fazer se a companhia aérea perder sua mala"* |
| 🛍️ **Produto / loja** | *"vídeo apresentando meu curso de confeitaria"* |

---

## 🧊 Agora também em 3D

Peça *"faz em 3D"*. O ReelForge monta tudo dentro de um mundo 3D: títulos em letras 3D que entram uma a uma, cartões de vidro flutuando, chão espelhado, névoa e câmera de cinema que orbita e viaja entre as etapas. Tudo é feito em código (Three.js), sem modelos de terceiros.

<div align="center">
<table>
  <tr>
    <td align="center"><img src="docs/demo-3d-golpe.gif" width="220" alt="Carta de crédito 3D virando GOLPE"/><br/><sub><b>Virada no gancho</b><br/>a carta "garantida" vira GOLPE</sub></td>
    <td align="center"><img src="docs/demo-3d-sorteio.gif" width="220" alt="Globo de sorteio 3D com cartão da lei"/><br/><sub><b>Explicação com objeto real</b><br/>globo do sorteio + cartão da lei</sub></td>
    <td align="center"><img src="docs/demo-3d-banco.gif" width="220" alt="Pergunta final em letras 3D"/><br/><sub><b>Tudo em 3D</b><br/>letras 3D, balão e seta</sub></td>
  </tr>
</table>
</div>

Kit 3D pronto: moedas, carta de crédito, celular, contrato com assinatura animada, globo de sorteio, martelo de leilão, calendário, outdoor, escudo, prédio, documentos, balança e balão de comentário.

---

## ⚡ Instalação

Escolha **um** dos caminhos abaixo. Todos instalam a mesma skill.

### 1. Plugin do Claude Code (recomendado)

Dentro do Claude Code, digite:

```text
/plugin marketplace add wezzesmeireles/reelforge
/plugin install reelforge@reelforge
```

Para atualizar depois: `/plugin marketplace update reelforge`.

<details>
<summary><b>🪐 Complemento opcional: vídeos de espaço e ciência (espaco-em-codigo)</b></summary>

<br/>

O mesmo marketplace também oferece o plugin [**espaco-em-codigo**](https://github.com/paullabs/espaco-em-codigo), um estúdio 3D de planetas, estrelas, marés e explosões:

```text
/plugin install espaco-em-codigo@reelforge
```

> ⚠️ Ele é um projeto **separado, com licença própria**: todo vídeo publicado com ele precisa levar a marca d’água do canal do autor, e não pode ser vendido como produto. Leia a [licença](https://github.com/paullabs/espaco-em-codigo/blob/main/LICENSE) antes de usar. O ReelForge só aponta para o repositório dele; nenhum código dele está aqui.

</details>

### 2. Um comando no terminal

**🪟 Windows** (PowerShell)

```powershell
irm https://raw.githubusercontent.com/wezzesmeireles/reelforge/main/install.ps1 | iex
```

**🍎 macOS · 🐧 Linux** (terminal)

```bash
curl -fsSL https://raw.githubusercontent.com/wezzesmeireles/reelforge/main/install.sh | sh
```

O instalador copia a skill para `~/.claude/skills/reelforge`, junto com o comando `/reelforge-atualizar`. Se já existir uma versão, ela vai para um backup.

### 3. Manual

```bash
git clone https://github.com/wezzesmeireles/reelforge.git
cp -r reelforge/skills/reelforge ~/.claude/skills/
```

<details>
<summary><b>Usa o app Claude (claude.ai / desktop) em vez do Claude Code?</b></summary>

<br/>

Baixe o `reelforge.skill` na página de [**Releases**](https://github.com/wezzesmeireles/reelforge/releases/latest). Depois envie o arquivo na área de **Skills** das configurações do app.

Para renderizar, o app precisa de acesso a um computador com Node.js, ou seja, o modo Code do app desktop.

</details>

---

## 🔄 Como atualizar

Escolha o jeito que combina com a forma como você instalou. Em todos, a versão nova vale a partir da **próxima sessão** do Claude Code.

| Você instalou… | Para atualizar |
|---|---|
| **Pelo instalador ou manual** | dentro do Claude Code, digite **`/reelforge-atualizar`**, ou peça *"atualiza a ReelForge"* |
| **Pelo plugin** | `/plugin marketplace update reelforge` |

Prefere o terminal? Um comando só:

**🪟 Windows** (PowerShell)

```powershell
irm https://raw.githubusercontent.com/wezzesmeireles/reelforge/main/update.ps1 | iex
```

**🍎 macOS · 🐧 Linux** (terminal)

```bash
curl -fsSL https://raw.githubusercontent.com/wezzesmeireles/reelforge/main/update.sh | sh
```

O atualizador:
- compara a sua versão (arquivo `VERSION` da skill) com a última release do GitHub;
- **só baixa se houver novidade**, e mostra o que mudou;
- guarda a versão anterior num backup em `~/.claude/reelforge-backups/` (fora da pasta de skills; fica só o mais recente).

Para reinstalar mesmo assim, defina `REELFORGE_FORCE=1` antes do comando (no PowerShell: `$env:REELFORGE_FORCE = "1"`).

---

## 🚀 Como usar

Depois de instalar, abra o Claude Code numa pasta vazia e peça em linguagem natural:

```text
cria um reels animado com 5 dicas pra economizar no mercado
```

```text
faz um vídeo de 60s explicando juros compostos, com o personagem perdendo dinheiro no cartão
```

```text
na cena 3, faz o personagem tropeçar quando ele fala "cuidado"
```

O Claude então:

1. 📝 **Escreve o roteiro** em 6 cenas (~150 palavras ≈ 60 s): explicativo, lista, história ou mito vs verdade. Também confere os fatos.
2. 🎙️ **Gera a narração** no ElevenLabs, sozinho, pelo navegador do app ou pela API.
3. ⏱️ **Alinha cada palavra** do áudio: legendas e animações ficam no frame certo.
4. 🎨 **Anima as cenas**: personagem com expressões e gestos, infográficos, b-roll, transições.
5. 🔊 **Faz o som**: efeitos sonoros em cada evento e trilha original gerada por código.
6. 🎚️ **Renderiza e masteriza**: H.264 1080×1920 e loudness de streaming (-14 LUFS).

---

## 📦 O que você recebe

| Arquivo | Para quê |
|---|---|
| `output/<slug>.mp4` | vídeo final: 1080×1920, 30 fps, H.264 + AAC 48 kHz, -14 LUFS, true peak ≤ -1 dBTP |
| `output/<slug>-thumbnail.png` | capa vertical |
| `output/<slug>.srt` | legendas para subir junto |
| `output/<slug>-narracao.wav` | narração limpa |
| `ROTEIRO-<slug>.md` | roteiro + fontes conferidas |

---

## ⚙️ Como funciona

```mermaid
flowchart LR
    A([💬 Pedido]) --> B[📝 Roteiro<br/>script.json]
    B --> C[🎙️ ElevenLabs<br/>voz Will · v4]
    C --> D[⏱️ Alinhamento<br/>palavra por palavra]
    D --> E[🎨 Cenas Remotion<br/>cueFrame&#40;'palavra'&#41;]
    D --> F[🎵 Trilha original<br/>sintetizada]
    E --> G[🎬 Render H.264]
    F --> G
    G --> H[🎚️ Master<br/>loudnorm 2 passagens]
    H --> I([📱 MP4 pronto])

    style A fill:#C5A572,stroke:#8F7446,color:#0B1426
    style I fill:#C5A572,stroke:#8F7446,color:#0B1426
```

<details>
<summary><b>🧩 Peças prontas que vêm no modelo</b></summary>

<br/>

| Grupo | Componentes |
|---|---|
| **Personagem** | rig SVG com braços em cinemática inversa; 11 expressões (feliz, chocado, doente…); 13 poses de mão; piscadas; celular com telas; capacete, curativo, termômetro, tontura |
| **Cenários** | casa (noite / alerta / calma), local de trabalho, escritório, fundo gráfico, partículas, grão de filme |
| **Overlays** | título de alerta, carimbo, cartão de citação, lower third, anzol + notificação, caixa caindo, cartão final |
| **B-roll** | conversa de WhatsApp, Pix, calendário, contrato, checklist |
| **Infográficos** | troca de nome, contador de dias, requisitos, linha do tempo de pagamento, atestado, pedido online, escolha de caminhos |
| **3D** | palco com reflexos e sombras, câmera com keyframes e tranco; 15 objetos prontos e texto em textura |
| **Som** | 19 efeitos Pixabay + 19 efeitos **sintetizados em código** (moeda, caixa registradora, carimbo, braam, batimento, relógio, impacto 3D…) + ducking automático da trilha |

</details>

<details>
<summary><b>📁 Estrutura do repositório</b></summary>

<br/>

```text
reelforge/
├── .claude-plugin/          # manifesto de plugin + marketplace
├── skills/reelforge/
│   ├── SKILL.md             # o "cérebro": o passo a passo que o Claude segue
│   ├── references/          # componentes, ElevenLabs, problemas conhecidos
│   └── template/            # projeto Remotion completo: 4 vídeos de exemplo (2D e 3D) e kit 3D
├── skills/reelforge-atualizar/   # o comando /reelforge-atualizar
├── install.ps1 / install.sh      # instalar
├── update.ps1 / update.sh        # atualizar (só baixa se houver versão nova)
└── docs/                    # banner e demos
```

</details>

---

## 🧰 Requisitos

| | |
|---|---|
| **Claude Code** | CLI, desktop ou extensão de IDE |
| **Node.js** | 20.19+ ou 22.13+ |
| **ElevenLabs** | conta gratuita (o Claude usa pelo navegador do app) **ou** chave de API no `.env` |
| **Transcrição** *(só no fluxo pelo navegador)* | CLI do VoiceStudio (faster-whisper local). Pelo fluxo da API não é preciso, porque os tempos já vêm do ElevenLabs |

O Chrome headless e o FFmpeg já vêm com o Remotion e são baixados no `npm ci`. Os vídeos 3D usam WebGL: com placa de vídeo, o render usa a GPU (ANGLE). Sem ela, use `REMOTION_GL=swangle` (mais lento).

---

## ❓ FAQ

<details>
<summary><b>Preciso saber programar?</b></summary>
<br/>Não. Você pede em português e o Claude escreve e roda tudo. O código fica disponível caso você queira mexer.
</details>

<details>
<summary><b>Posso trocar a voz, as cores ou o personagem?</b></summary>
<br/>Sim. É só pedir ao Claude, ou editar direto:

- **Voz:** em `references/elevenlabs.md`.
- **Assinatura e chamada final** (nome, @perfil, slogan, "SIGA PARA MAIS"): em `src/config/brand.ts`.
- **Cores:** cada vídeo pode ter a sua paleta em `src/videos/<slug>/palette.ts`.
- **Visual do personagem:** em `src/components/Victim.tsx`.
</details>

<details>
<summary><b>Quanto custa?</b></summary>
<br/>

- **ReelForge:** grátis (MIT).
- **Narração de 60 s:** ~900 créditos do ElevenLabs. O plano gratuito tem ~10 mil por mês.
- **Remotion:** gratuito para indivíduos e pequenas empresas. Veja a [licença do Remotion](https://www.remotion.dev/license).
</details>

<details>
<summary><b>O render falha no Windows com <code>ENOENT</code></b></summary>
<br/>O caminho da pasta é longo demais para o Chrome headless. Copie o <code>chrome-headless-shell-win64</code> para um caminho curto e aponte <code>REMOTION_BROWSER_EXECUTABLE</code> no <code>.env</code> para ele. O Claude faz isso sozinho; veja <code>references/problemas.md</code>.
</details>

---

## 🙏 Créditos

- [Remotion](https://www.remotion.dev): vídeo em React.
- [ElevenLabs](https://elevenlabs.io): voz.
- Efeitos sonoros: [Pixabay](https://pixabay.com/sound-effects/), sob a Pixabay Content License (veja `CREDITS.md`). Os efeitos não estão cobertos pela licença MIT.
- Efeitos `gen-*.wav` e trilha musical: originais, sintetizados pelo próprio projeto (MIT).
- 3D: [Three.js](https://threejs.org) (MIT) via [@remotion/three](https://www.remotion.dev/docs/three).
- Complemento opcional [espaco-em-codigo](https://github.com/paullabs/espaco-em-codigo): projeto de terceiros, com licença própria.

<div align="center">
<br/>
<sub>Feito com ☕ e <b>Claude Code</b> · se curtir, deixa uma ⭐</sub>
</div>
