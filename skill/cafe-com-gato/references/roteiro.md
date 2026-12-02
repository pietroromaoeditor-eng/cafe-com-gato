# Roteiro "E se...?" — regras e exemplo

## Formato do `roteiro.json`

```json
{
 "titulo": "E se o Rio Amazonas corresse ao contrário?",
 "palavra_comentario": "RIO",
 "cenas": [ { "voz": "Narrador", "fala": "..." }, { "voz": "Gato", "fala": "..." } ]
}
```

- `voz` aceita só dois valores: `"Narrador"` ou `"Gato"`. Os nomes dos MP3s precisam começar com esse nome.
- Em `fala`, o trecho entre `*asteriscos*` fica amarelo na legenda.
  - Marque 1 ou 2 palavras-chave por fala: números, lugares e a palavra do absurdo.
  - Marque `*Dia um.*`, `*Dia três.*`, `*Dia cinco.*`, `*Dia dez.*` e `*Um mês depois*`.
- Escreva os números **por extenso** ("duzentos milhões", "cinco mil"). A voz lê melhor assim, e o corte automático entende as duas formas.
- Cada cena é uma fala. Mantenha cada fala com no máximo ~16 palavras, e a maioria entre 6 e 12.

## Esqueleto (13 cenas ≈ 50 s)

| # | Voz | Função |
|---|---|---|
| 0 | Narrador | Pergunta "E se...?" (= título, = capa) |
| 1 | Narrador | Fato real com número que dá escala ("Ele joga duzentos milhões de litros... Por segundo.") |
| 2 | Narrador | *Dia um.* Primeira consequência visível |
| 3 | Gato | Reação curta e engraçada do gato que vive aquilo, com o figurino do papel |
| 4 | Narrador | *Dia três.* Consequência maior, com um lugar real |
| 5 | Narrador | *Dia cinco.* Algo absurdo com um número |
| 6 | Gato | Segunda reação, um exagero ou interesse de gato (peixe, soneca, caixa) |
| 7 | Narrador | *Dia dez.* O efeito chega no Brasil / no espectador |
| 8 | Narrador | *Um mês depois*... o ápice absurdo |
| 9 | Narrador | "E o mais absurdo: ..." (gancho da virada) |
| 10 | Narrador | A virada: fato REAL e surpreendente que amarra tudo |
| 11 | Gato | Fecho cômico |
| 12 | Narrador | "Comenta *PALAVRA* se ..." |

Ajustes pela duração (≈ 2,45 palavras/s, somando todas as falas):
- **30–40 s:** tire uma fala do Gato e junte as cenas 9 e 10. Fica com ~10 cenas e 75–95 palavras.
- **45–55 s:** use o esqueleto acima, com 110–135 palavras.
- **60–90 s:** detalhe cada dia em 2 falas (consequência + número) e ponha 1 fala do Gato a mais. Fica com 150–220 palavras.

## Regras de conteúdo
- **Tema:** geografia + acontecimento absurdo.
  - Exemplos: planeta, país, rio, oceano, clima, distância, população, fronteira.
  - Proibido: futebol, chefe/escritório, política.
  - A ideia tem que ser autoral; não copie exemplos que o usuário mandar.
- **Fatos:** os números e a virada têm que ser **reais e checáveis**.
  - Na dúvida, pesquise (WebSearch) antes.
  - O absurdo está na premissa, não nos dados.
- **Gato:**
  - Personagem com papel no tema (pescador, astronauta, salva-vidas, capitão, turista, agricultor...).
  - Fala curta, de 4 a 9 palavras, reativa e engraçada.
  - Pode repetir a frase para dar ênfase ("Gato não nada! Gato não nada!").
- **Palavra do comentário:** uma palavra só, maiúscula, ligada ao tema (RIO, NOITE, SECO, ÁFRICA, AÇAÍ).
- **Proibido:** pedir inscrição ou like, usar emoji, e "Dia 2/4" (a escala é 1, 3, 5, 10, mês).

## Exemplo aprovado (53,8 s, todas as métricas ✅)

```json
{
 "titulo": "E se o Rio Amazonas corresse ao contrário?",
 "palavra_comentario": "RIO",
 "cenas": [
  { "voz": "Narrador", "fala": "E se o Rio *Amazonas* corresse ao *contrário*?" },
  { "voz": "Narrador", "fala": "Ele joga *duzentos milhões* de litros de água no mar. Por *segundo*." },
  { "voz": "Narrador", "fala": "*Dia um.* A água *para*... e começa a *subir*." },
  { "voz": "Gato", "fala": "Ué, meu barco tá indo de *ré*!" },
  { "voz": "Narrador", "fala": "*Dia três.* A água chega no *Peru*. E o Peru vira um *lago*." },
  { "voz": "Narrador", "fala": "*Dia cinco.* Os *peixes* sobem os *Andes*. A *cinco mil* metros de altura." },
  { "voz": "Gato", "fala": "Peixe na *montanha*? Melhor dia da minha vida!" },
  { "voz": "Narrador", "fala": "*Dia dez.* O Norte do Brasil *seca*. E a floresta fica com *sede*." },
  { "voz": "Narrador", "fala": "*Um mês depois*... o Amazonas deságua no *Pacífico*." },
  { "voz": "Narrador", "fala": "E o mais absurdo: isso já aconteceu *de verdade*." },
  { "voz": "Narrador", "fala": "Há *milhões de anos*, o Amazonas corria pro Pacífico. Até os *Andes* subirem e virarem o rio de lado." },
  { "voz": "Gato", "fala": "Então o rio só tá voltando pra *casa*?" },
  { "voz": "Narrador", "fala": "Comenta *RIO* se você não sabia disso." }
 ]
}
```

Outros roteiros já usados (não repita os temas) ficam em `MOTOR\projetos\*\roteiro.json`:
- buraco;
- terra-parada;
- brasil-ilha;
- antartida;
- amazonia-pais;
- amazonas-reverso;
- vo-influencer.

Liste a pasta antes de escolher um tema.
