---
name: cafe-com-gato
description: Produz um Short vertical completo do canal Café com Gato (@cafecomgato) no formato "E se...?" com gatos antropomórficos — roteiro, falas para as vozes, animação no motor-v3, render 60 fps, métricas, capa e textos de postagem. Use quando o usuário ativar /cafe-com-gato, ou pedir "faz um vídeo", "novo short", "vídeo E se...", "vídeo dos gatinhos", dando um tema e/ou uma duração.
---

# Café com Gato: vídeo "E se...?" pronto

O usuário passa **tema** e **duração** (ex.: "E se o Brasil ficasse no Polo Norte, 50 s"). Você entrega o **vídeo pronto**, sem perguntas de confirmação. A única parada é a das **vozes**, quando não houver créditos no ElevenLabs (passo 3).

- Sem duração, use **50 s**.
- Sem tema, invente um seguindo as regras do passo 2 e siga em frente.

Tudo roda no PC do usuário (Windows, PowerShell).

**Pasta do motor (`MOTOR`):** `C:\cafe-com-gato\motor-v3` (troque pelo caminho onde você clonou o repositório)

Nas instruções abaixo, `MOTOR` é essa pasta; os comandos rodam dentro dela. Antes de qualquer comando `node`, rode:

```powershell
Set-Location "C:\cafe-com-gato\motor-v3"   # o mesmo caminho do MOTOR; o Node precisa estar no PATH
```

## Cuidados do ambiente

O Windows (Smart App Control) pode bloquear o Chromium do Playwright e o numpy. Por isso:
- Use só o Chrome instalado (o render já faz isso) e o ffmpeg que o próprio motor acha.

Outros cuidados com o PowerShell e com os renders:
- **Nunca** rode dois renders ou duas transcrições em paralelo, porque eles se matam. Use um processo em segundo plano por vez.
- Não use `| Select -First` em cima do `node`: isso mata o processo. Use `| Out-String`.
- Não crie funções PowerShell de uma letra, como `R`: elas colidem com aliases. Edite arquivos com a ferramenta Edit.

Use a lista de tarefas do app com estes passos:

1. Roteiro
2. Vozes
3. video.js
4. Montar e alinhar
5. Folha de revisão
6. Render
7. Métricas
8. Entrega

## 1. Projeto

Crie uma pasta curta e sem acento em `projetos/<slug>/`, com `vozes/` dentro, por exemplo `projetos/polo-norte/vozes/`.

## 2. Roteiro

Grave em `projetos/<slug>/roteiro.json`. As regras completas e um exemplo estão em [references/roteiro.md](references/roteiro.md); leia antes de escrever. O essencial:

- **Primeira fala = título = a pergunta "E se...?"**.
- Depois vem **um número real** que dá escala ao tema.
- Escala fixa, uma fala para cada salto: **DIA 1 → DIA 3 → DIA 5 → DIA 10 → UM MÊS DEPOIS**. Cada salto é mais absurdo que o anterior.
- Entre os dias, **2 ou 3 falas do Gato**: piada curta e reativa, com o figurino do papel que ele faz no tema.
- Vem então **a virada**: "E o mais absurdo..." com um fato real e surpreendente.
- A última fala é **"Comenta PALAVRA se..."**: uma palavra só, ligada ao tema.
- O tema é **geográfico, com acontecimento absurdo**: mapa, distância, temperatura, população, país, oceano.
  - Nada de futebol, chefe, escritório ou política.
  - A ideia é autoral.
- Nunca peça inscrição. Sem emojis.
- Tamanho: **≈ 2,45 palavras por segundo** de duração, contando todas as falas. Por exemplo, 50 s dá ≈ 120 palavras.

## 3. Vozes

Há duas vozes: `Narrador` e `Gato`. Verifique os créditos com a ferramenta de uso do ElevenLabs (`account_get_usage`, se o conector existir).

**Com créditos (≥ total de caracteres + 20%):**
1. Gere um MP3 por voz com `creative_generate_speech` (modelo eleven_v3), com todas as falas daquela voz na ordem e uma linha em branco entre elas.
2. Use as vozes que o usuário já usa: Narrador = **Benjamin** e Gato = **Viraj**. Ache o ID com `creative_list_voices`. Alternativas: Harry e Bobby.
3. Salve como `vozes/narrador_a.mp3` e `vozes/gato_a.mp3`.

**Sem créditos (o caso comum; o plano grátis esgota):** mande ao usuário uma única mensagem com:
- o título;
- as falas agrupadas por voz, em texto puro, sem asteriscos e sem tags, uma linha em branco entre as falas, na ordem;
- a sugestão de voz.

Exemplo:

```
NARRADOR (Benjamin)
E se o Rio Amazonas corresse ao contrário?

Ele joga duzentos milhões de litros de água no mar. Por segundo.
...

GATO (Viraj)
Ué, meu barco tá indo de ré!
...
```

**Na mesma resposta, antes de parar, já escreva o `video.js` (passo 4).** Ele não depende dos tempos, então o usuário só espera o render depois de mandar os MP3s.

Quando os MP3s chegarem:
1. Copie para `vozes/narrador_a.mp3` e `vozes/gato_a.mp3`. O nome tem que começar com o nome da voz.
2. Se o usuário mandar com outro nome (ex.: `benjamin.mp3`), identifique pela ordem ou pelo conteúdo.

## 4. video.js

Grave em `projetos/<slug>/video.js`. A API do motor, as regras de layout e as receitas de plano estão em [references/motor.md](references/motor.md); leia antes de escrever. Use como modelo um projeto pronto, de preferência `projetos/amazonas-reverso/video.js`. Também servem `brasil-ilha`, `terra-parada`, `antartida`, `amazonia-pais` e `buraco`.

O que não pode faltar:
- **Visual:** um visual novo a cada ~0,7 s e **um infográfico por frase** (contador, mapa, globo, barras, termômetro, carimbo, pino).
  - Pelo menos 2 planos por fala, presos a palavras da fala (`at: 'palavra'`).
- **Personagens:** todo personagem é um **gato com o figurino do papel** (`CAT.*` + `HAT.*` + `shirt`).
  - Nunca use humanos.
  - Nunca use emojis.
- **Fita vermelha dos dias:** `captionFn` com `timeTagI`, usando os índices das cenas de DIA 1/3/5/10/MÊS. Ela some na cena da virada.
- **Quadro 0:** close do gato + `capaTitle` com a pergunta em 3 linhas. É a capa.
- **Final:** a última cena é `commentPanel({ word })`.
- **Reação:** pelo menos 8 planos com `react: true`, que são closes de reação do gato.

## 5. Montar as vozes e alinhar

```powershell
node vozes_auto.mjs <slug> --alvo <duração>
```

O script faz quatro coisas:
- transcreve cada voz com Whisper base;
- corta as falas por alinhamento de texto;
- se o vídeo ficou curto, estica com pausas;
- roda o `align`.

Confira as linhas "Narrador 3: ..." impressas, porque cada uma tem que ser a fala certa.
- Se um corte errar, use os tempos de `vozes/<voz>_a.palavras.json` e rode `node montar_vozes.mjs <slug> narrador=narrador_a gato=gato_a "cortes_narrador=t1,t2,..." "cortes_gato=..."`.
- Depois rode `node align.mjs <slug>`.

Se a saída disser **LONGO**, aceite até alvo+5 s. Acima disso, avise o usuário na entrega.

## 6. Folha de revisão

```powershell
node render.mjs <slug> --snap shots
```

Abra `projetos/<slug>/snaps/folha.jpg` com Read e olhe quadro a quadro. Procure:
- texto cortado na borda;
- carimbo ou contador por cima da fita vermelha (y < 300) ou da legenda (y 1450–1700);
- plano vazio ou repetido;
- erro de JavaScript no log.

Corrija o que achar e gere a folha de novo até ficar limpa.

## 7. Render e métricas

Rode **sozinho e em segundo plano**, porque leva alguns minutos:

```powershell
node render.mjs <slug>
```

Depois:

```powershell
node measure.mjs <slug>
```

Esses comandos geram três coisas:
- `projetos/<slug>/video_final.mp4`;
- `capa.jpg`;
- `medidas.md`.

As metas são:
- 46–55 s, ou o alvo pedido;
- mediana dos planos ≤ 0,9 s;
- ≥ 8 reações;
- quadro 0 com rosto;
- −14 LUFS;
- comentário de 1 palavra.

Se algo falhar, corrija o `video.js` e renderize de novo. O render já gera a `capa.jpg` a partir do quadro 0.

## 8. Entrega

1. Copie o vídeo para a pasta acima do `MOTOR`, como `<Título curto>.mp4`, com a capa junto (`<Título curto> - capa.jpg`).
2. Envie os dois ao usuário com SendUserFile.
3. Na mensagem final, em português, inclua:
   - **Título** (a pergunta);
   - **Descrição:** gancho de 1 linha + "Comenta PALAVRA ..." + `#shorts #curiosidades #geografia #gatos`;
   - **Comentário fixado** sugerido;
   - a tabela de métricas;
   - **Checagem de 48 h:** quem ficou, até onde viu, onde a curva cai;
   - o lembrete de que o canal posta **todo dia às 10h**.

## 9. Programar no YouTube (só se o usuário pedir)

Use o Claude in Chrome, com o usuário já logado no Studio do canal. O passo a passo está em [references/youtube.md](references/youtube.md).

**Regra do usuário:** antes de escolher a data, **sempre** confira a lista de Shorts. O vídeo novo vai no primeiro dia livre depois do último programado, às 10:00.
