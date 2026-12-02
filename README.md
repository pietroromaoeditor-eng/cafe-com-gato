# Café com Gato: Shorts "E se...?" com gatos, feitos pelo Claude Code

Uma **skill do Claude Code** e o **motor de animação** que ela usa para produzir Shorts verticais (1080×1920, 60 fps) no formato do canal **@cafecomgato**:

- **Pergunta:** "E se...?" (ex.: *E se o Rio Amazonas corresse ao contrário?*).
- **Escala absurda:** DIA 1 → DIA 3 → DIA 5 → DIA 10 → UM MÊS DEPOIS.
- **Personagens:** todos são **gatos** com o figurino do papel.
- **Visual:** um infográfico por frase (contadores, mapas, globo, termômetro, carimbos) e um visual novo a cada ~0,7 s.
- **Fim:** uma virada com um fato real e "Comenta PALAVRA".

Você diz o tema e a duração; o Claude escreve o roteiro, monta a animação no ritmo da voz, renderiza, mede as métricas e entrega o vídeo com a capa e os textos de postagem.

```
/cafe-com-gato E se o Brasil ficasse no Polo Norte, 50 segundos
```

Nada de IA de vídeo: a animação é desenhada em código (Canvas 2D) e gravada pelo Chrome.

## O que tem aqui

```
skill/cafe-com-gato/   a skill (SKILL.md + referências: roteiro, API do motor, YouTube)
motor-v3/              motor de animação, render, métricas, montagem das vozes
  info.js              kit de infográficos (mapas, globo, contadores, gatos com figurino)
  core.js              o gato, planos, transições, painel de comentário
  vozes_auto.mjs       corta as falas de cada MP3 por alinhamento de texto (Whisper) e sincroniza
  projetos/amazonas-reverso/   exemplo completo (roteiro.json + video.js)
ferramentas-ia/        Whisper rodando no Chrome (WebAssembly), para o tempo de cada palavra
```

## Requisitos

- **Windows** e PowerShell. O motor foi feito e testado no Windows.
- **[Node.js](https://nodejs.org) 18 ou mais novo**, no PATH.
- **Google Chrome** instalado, no caminho padrão. Se estiver em outro lugar, defina a variável `CHROME_PATH`.
- **[Claude Code](https://claude.com/claude-code)**.
- **Vozes:** um MP3 por voz (Narrador e Gato), gerados no ElevenLabs ou onde você preferir.

## Instalação

1. Baixe o repositório em `C:\cafe-com-gato` (botão **Code → Download ZIP** e descompacte), ou:
   ```powershell
   git clone https://github.com/pietroromaoeditor-eng/cafe-com-gato C:\cafe-com-gato
   ```
2. Instale as dependências:
   ```powershell
   cd C:\cafe-com-gato\motor-v3; npm install
   cd C:\cafe-com-gato\ferramentas-ia; npm install
   ```
3. Instale a skill:
   ```powershell
   Copy-Item C:\cafe-com-gato\skill\cafe-com-gato "$env:USERPROFILE\.claude\skills\" -Recurse
   ```
4. Se você não usou `C:\cafe-com-gato`, abra `%USERPROFILE%\.claude\skills\cafe-com-gato\SKILL.md` e troque a linha **Pasta do motor (`MOTOR`)** pelo seu caminho.
5. Abra o Claude Code e digite `/cafe-com-gato` com o tema e a duração.

## Como funciona

1. **Roteiro:** o Claude escreve o `roteiro.json`, com ~2,45 palavras por segundo de vídeo.
2. **Vozes:** ele te passa as falas separadas por voz. Você gera os dois MP3s e manda. Se o conector do ElevenLabs estiver ligado e com créditos, ele gera sozinho.
3. **Animação:** o `video.js` do projeto, montado com o kit de infográficos.
4. **Sincronia:** `node vozes_auto.mjs <projeto> --alvo 50` transcreve, corta, alinha e estica com pausas se o vídeo ficou curto.
5. **Revisão:** `node render.mjs <projeto> --snap shots` gera a folha de revisão, com um quadro por plano.
6. **Render:** `node render.mjs <projeto>` gera o vídeo em 60 fps, com o áudio em −14 LUFS.
7. **Métricas:** `node measure.mjs <projeto>` confere a duração, a mediana dos planos, as reações, o quadro 0 e o volume.

## Sons e música

**Não vêm no repositório.** Sem eles, o vídeo sai com a voz e sem efeitos. Para usar os seus:

- **Efeitos do motor:** `motor-v3/assets/sons/<nome>_1.wav` (`whoosh`, `pop`, `ding`, `impacto`, `pino`, `brilho`; pode ter `_2`, `_3`...).
- **Efeitos por projeto:** `motor-v3/projetos/<projeto>/sons/<nome>.mp3`.
- **Música de fundo:** `motor-v3/assets/musica/fundo.mp3` (geral) ou `motor-v3/projetos/<projeto>/musica.mp3` (só naquele vídeo).

## Créditos

- **Fontes:** Anton (via `@fontsource/anton`) e Montserrat, ambas com licença SIL Open Font License.
- **Gravação:** Playwright + Google Chrome.
- **Vídeo:** ffmpeg (`ffmpeg-static`).
- **Transcrição:** Whisper via Transformers.js, rodando no navegador.
