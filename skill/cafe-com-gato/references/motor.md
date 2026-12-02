# motor-v3: API para escrever o `video.js`

O canvas tem **1080 × 1920** (`W`, `H`) e roda a 60 fps. Arquivos do motor, na pasta `MOTOR`:

| Arquivo | O que tem |
|---|---|
| `lib.js` | texto, carimbos, contadores, mapas antigos |
| `core.js` | gato `cat()`, planos, transições, painel de comentário |
| `world.js` | legenda `captionRef` |
| `people.js` | salas |
| `info.js` | **kit de infográficos**, que é o principal |

Se precisar de algo novo e reutilizável, adicione em `info.js`. Se for só daquele vídeo, escreva no topo do próprio `video.js`.

## Estrutura do `video.js`

```js
// "E se ...?" — resumo
const HEROI = { ...CAT.laranja, shirt: '#2e7d32', hat: HAT.straw };   // figurino do gato do vídeo
function cenario(t, st, o = {}) { /* desenho reutilizado pelo vídeo (mapa, montanha...) */ }

window.VIDEO = {
  canal: '@cafecomgato', flags: [], loop: 0.35, motionBlur: 3, autoSplit: 0.85, capY: 1560,
  captionFn: (t, y) => { captionRef(t, y); timeTagI(t, [[2, 'DIA 1'], [4, 'DIA 3'], [5, 'DIA 5'], [7, 'DIA 10'], [8, 'UM MÊS DEPOIS']], 12); },
  hlColor: () => ['#ffd21f', '#1d1b3a'],
  setup() {
    VIDEO.scenes = [
      /*0 fala */ { shots: [ CATI(null, HEROI, {...capa...}, { punch: false }), SHOTI('palavra', (t, st) => {...}, { tr: 'zoom', cues: [[0.5, 'impacto', 0.5]] }) ] },
      ...
      /*N Comenta */ { shots: [ { at: null, noSplit: true, face: true, caption: false, tr: 'whip', draw: (t, st) => commentPanel(t, st, { word: 'RIO', typeAt: 0.25, bg: 'sala', peek: (t, st, e) => cat(W / 2, 330, 210, { ...HEROI, expr: e, look: [0, 1] }, t) }), cues: [[1.0, 'notificacao', 0.45]] } ] },
    ];
  },
};
```

- `VIDEO.scenes[k]` corresponde à cena k do roteiro, contando a partir de 0. Deixe a fala num comentário `/*k ... */`.
- `timeTagI(t, [[índiceCena, 'DIA 1'], ...], índiceDaVirada)` desenha a fita vermelha, que encolhe para o canto. Os índices são das cenas, não dos tempos.
- `autoSplit: 0.85`: um plano com mais de ~1,2 s vira automaticamente cortes de punch-in. `noSplit: true` desliga isso.

## Planos

O formato é `{ at, draw(t, st), face, react, tr, cues, flash, noSplit, punch, caption }`.

| Campo | O que faz |
|---|---|
| `at` | quando o plano começa: `null` = início da cena; `'palavra'` = quando essa palavra da fala é dita (sem acento, minúscula também funciona); `{ w: 'palavra', n: 2 }` = segunda ocorrência; número = segundos desde o início da cena |
| `draw(t, st)` | desenha o plano; `t` é o tempo global, `st` é o tempo desde o início do plano. Anime com `st` |
| `tr` | transição de entrada: `'cut'` (padrão, com punch), `'whip'`, `'zoom'` ou `'flash'`; para um flash branco, também `flash: true` |
| `cues` | efeitos sonoros extras: `[[segundosNoPlano, 'nome', volume]]` |
| `face: true` | conta como close de rosto |
| `react: true` | conta como plano de reação; a meta é ≥ 8 no vídeo |

**Atalhos (`info.js`):**
- `SHOTI(at, drawFn, extra)` cria um plano qualquer.
- `CATI(at, quem, opções, extra)` cria um close do gato e já marca `face: true`. As opções vão para `catI`:
  - `expr`, `talk`, `paw`, `hold` e `holdL` (adereços);
  - `R` (tamanho; o padrão é 380, e 470 é o close forte) e `y`;
  - `rot`, `dx`, `push`;
  - `bg: (t, st) => ...` desenha o fundo;
  - `after: (t, st) => ...` desenha por cima.

**Sons:**
- Do kit, com variações automáticas: `whoosh`, `pop`, `ding`, `impacto`, `pino`, `brilho`.
- Sons próprios do projeto ficam em `projetos/<slug>/sons/<nome>.mp3`: `apito`, `buzz`, `chuva`, `click`, `notificacao`, `plim`, `queda`, `scratch`, `susto`, `swoosh`, `torcida`, `tum`, `var`. Se `projetos/amazonas-reverso/sons` existir, copie essa pasta inteira para o projeto novo.
- Som que não existe é pulado sem erro, e o vídeo sai sem ele. Música de fundo: `projetos/<slug>/musica.mp3` ou `assets/musica/fundo.mp3`; sem nenhuma, o vídeo sai só com voz e efeitos.

## Gato: `cat(x, y, R, o, t)`

**Expressões e patas:**
- `expr`: `normal`, `shock`, `happy`, `laugh`, `worried`, `angry`, `sad`, `smug`, `cry`, `love`.
- `talk: true`: a boca segue a voz.
- `look: [dx, dy]`: direção do olhar.
- `body: true`: corpo com camisa. Cor da camisa em `shirt: '#hex'`.
- `paw`: `up`, `wave`, `point`, `mug`, `face`.
- `hold: (t, k, R) => {...}`: adereço na pata direita; `holdL` na esquerda. Exemplo: vara de pesca.

**Pelagens prontas (`CAT`):** `laranja`, `branco`, `cinza`, `preto`, `onca`. Use `{ ...CAT.cinza, shirt: '#123' }`.

**Figurino:**
- `hat: HAT.helmet | captain | straw | crown | lifeguard | sleep`;
- `cap: '#cor'` e `capBack`;
- `glasses: '#cor'`;
- `headphones: '#cor'`;
- `bow: '#cor'`;
- `xale`, `pearls`, `badge: '#cor'`, `tuft: '#cor'`;
- cores próprias: `fur`, `fur2`, `white`, `belly`.

**Personagem:** **todo personagem é gato.** Bebê vira gato bebê (R menor), avó vira gata com xale e pérolas, profissional vira gato com o figurino da profissão. Nunca use `person()` nem `face()` humanos.

## Fundos e cenários (`info.js`)

| Grupo | Funções |
|---|---|
| Fundos | `gridBg(t, c1, c2)`, `hotBg(t, k)`, `coldBg(t)`, `nightBg(t)`, `skyBg(t, c1, c2)`, `oceanBg(t, c1, c2)`, `burst(t, c1, c2)` (raios), `catBg(t, 'blue'/'red'/'yellow'/'green'/'purple'/'dark'/'orange')` |
| Cenários | `skyline(t, y, cor)`, `speedLines(t, dir, n)` |
| Efeitos | `glowBall`, `sunIcon(x, y, r, t)`, `moonIcon`, `spray(t, st, x, y, dir)`, `waterRise(t, st, nível)`, `hearts2(t, st, n, cores)`, `zzz(t, x, y)`, `arrowR(x, y, len, t, cor, dir)` |

## Infográficos (o coração do estilo)

| Função | O que faz |
|---|---|
| `counterCard(x, y, t, t0, valor, fmt, sub, { dur, col, size })` | contador subindo. `t0 = t - st` para começar no início do plano. Exemplo: `counterCard(W/2, 360, t, t - st, 200, v => Math.round(v) + ' MILHÕES', 'DE LITROS', { dur: 1.2, col: '#4fc3ff' })` |
| `stamp(texto, x, y, size, t, t0, cor, rot)` | carimbo que bate. Use `t0 = t - st + 0.1` |
| `thermoI(t, st, valor, { cold, white, sub, dur })` | termômetro de tela cheia |
| `hBars(t, st, [[rótulo, valor, cor, 'texto'], ...], { y0, gap })` | barras comparativas |
| `gauge(t, st, valor, max, rótulo, { cy, dur })` | velocímetro |
| `pinAt(x, y, t, t0, rótulo, cor, size)` | pino com ondas |
| `brFlag(x, y, s)` | bandeira do Brasil |
| `txt(s, x, y, size, { fill, sw, sc, alpha, align, font: 'Mont', weight: 900 })` | texto com contorno. `sc: pop(t, t - st + 0.2)` faz o texto pular |
| `txtParts([[palavra, cor], ...], x, y, size, o)` | texto com palavras em cores diferentes |
| `capaTitle([[...linha1], [...linha2], [...linha3]], y0, size)` | título da capa no quadro 0, em 3 linhas |

**Mapas planos:**
- `const pr = projLL(lon0, lat0, escalaPxPorGrau, cx, cy)` cria a projeção.
- Para desenhar: `polyLL(MAPA.BR, pr, preenchimento, contorno, lw)` e `lineLL(pontos, pr, cor, lw, progresso)`.
- O que existe em `MAPA`:
  - continentes `BR`, `SA`, `AF`, `NA`, `EU`, `AU`, `AN`;
  - `AMZ` (Amazônia) e `RIO_AM` (rio Amazonas);
  - `CITY['São Paulo' | 'Rio' | 'Santos' | 'Recife' | 'Belém' | 'Porto Alegre' | 'Brasília' | 'Manaus' | 'Lima' | 'Luanda' | 'Assunção' | 'Buenos Aires' | 'Copacabana']`, que são pares [lon, lat].
- Para um polígono novo (país, lago), escreva os pontos [lon, lat] no próprio vídeo.

**Globo:** `globe(t, cx, cy, R, rotLon, { tilt, lands, landCol: { AN: '#cor' }, night, over: (P) => ..., oceanFn, br })`. Ele devolve `P([lon, lat]) → [x, y, visível]`.

**Easings e utilidades:**
- `clamp(x)` e `lerp(a, b, p)`;
- `prog(t, t0, dur)` (de 0 a 1) e `pop(t, t0)` (escala com rebote);
- `eOut`, `eIO`, `eBack`;
- `rnd(i)`, determinístico;
- `rrect(x, y, w, h, r)`;
- `ctx`, `PI`.

## Layout (erros que já aconteceram)
- **Topo (y 80–300):** é da fita vermelha do dia. Não coloque título nem contador ali durante as cenas de DIA. Carimbos ficam em **y ≈ 360**. Contadores e títulos, em **y 450–560** ou mais embaixo.
- **Legenda (y ≈ 1450–1700):** não coloque texto importante nessa faixa.
- **Bordas:** rótulos no máximo a ~90 px da borda. Título longo vai em 2 ou 3 linhas, porque o punch-in do autoSplit amplia em 16% e corta as bordas.
- **Cores:** a fonte Anton vai com contorno `sw` de ~12–20. Use amarelo `#ffd21f` para destaque, vermelho `#e5262c` e azul `#4fc3ff`.
- **Ritmo:** um visual diferente a cada ~0,7 s. Cada fala do narrador tem 2 ou 3 planos, um deles com um infográfico que ilustra a palavra dita. Cada fala do Gato tem 2 closes (`CATI`), um deles com `react: true` e uma expressão mais forte (R 470).
- **Prova:** a cena da virada usa `burst` + texto "O MAIS / ABSURDO" e depois um flash com gatos chocados (`paw: 'face'`).

## Ciclo de revisão
- `node render.mjs <slug> --snap shots` gera `snaps/folha.jpg`, com um quadro por plano. Abra com Read.
- `node render.mjs <slug> --snap 1.2,3.4` gera quadros em tempos específicos.
- `node render.mjs <slug> --snap 1 --meta` atualiza só os metadados (`shots.json`) para o `measure`, sem renderizar o vídeo.
- Erros de JavaScript aparecem como `[página] ...` no log do render. Corrija e rode de novo.
