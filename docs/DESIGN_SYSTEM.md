# Design system

**Situação: direção proposta.** Em 29/12/2026 o visual passou a seguir o modelo que você enviou (barra em cima, lateral, áreas brancas sobre fundo claro, azul como cor principal). Depois do seu retorno de que tinha cara de IA, a tela da obra deixou o conjunto de cartões e passou a ser lida como um cronograma físico-financeiro. Vira regra com a sua aprovação (T059 e T067). Exemplos: [visão geral da obra](telas/prototipos/obra.html) e [amostra](telas/prototipos/amostra.html).

## 1. Ideia central

Uma obra se controla comparando o que foi marcado com o que foi medido. O elemento próprio do ObraFlux é a **Régua**: uma escala horizontal, inspirada na trena, que mostra progresso e custo sobre a mesma medida.

```text
Alvenaria                                    R$ 18.400 de R$ 24.000
0        20        40        60        80       100
|····|····|····|····|····|····|····|····|····|····|
████████████████████████▌                            progresso 50%
                                      ▼              custo 77%
                                      27 pontos acima do progresso
```

Na tela, o progresso é a barra azul e o custo é a seta laranja, que fica vermelha quando a etapa pede atenção.

Em um segundo se vê se o dinheiro anda mais rápido que a obra. É onde a interface gasta sua ousadia; todo o resto permanece quieto.

Regras da Régua:

- Aparece no painel, na obra e na etapa, sempre com o mesmo significado. Não é decoração nem divisória.
- Sempre acompanhada dos números em texto. Leitores de tela recebem a frase completa.
- Custo acima de 100% ultrapassa o fim da escala, em vez de ser cortado.
- No celular, mantém a leitura com marcas a cada 50.
- Várias etapas usam **uma escala só**, no cabeçalho, com todas as barras alinhadas e a "Obra inteira" fechando a lista, sob traço duplo. Nesse formato os números vão de 20 em 20 e não há seta quando o custo é zero.

## 2. O que evitar

Fundo creme com serifa e terracota; preto com neon; gradiente roxo; cartões sem função, só para encher a tela; rótulos em maiúsculas sobre cada título; um cartão por assunto, todos iguais; o mesmo número em rosca, barra e Régua; seta depois de "Ver mais"; etiqueta colorida em tudo; faixa colorida de alerta; capacete, guindaste, planta azul e fita zebrada; números grandes sem contexto; emojis como ícone.

## 3. Cores

| Nome | Hex | Uso |
|---|---|---|
| Névoa | `#F4F6FB` | Fundo do app |
| Branco | `#FFFFFF` | Folhas e barras |
| Linha | `#E2E7F1` | Divisórias e trilho das barras |
| Contorno | `#7A849B` | Borda de campo e controle |
| Tinta | `#1B2437` | Texto |
| Tinta suave | `#556079` | Texto secundário |
| Azul | `#2552E0` | Ação principal, seleção, links, progresso e o que entra |
| Laranja | `#C2620A` | Custo em gráficos e na Régua. **Nunca** como texto |
| Verde | `#0B7A55` | Pago e recebido |
| Vermelho | `#C2311D` | Erro, atenção, vencido, estouro e ação destrutiva |

| Par | Contraste | Mínimo |
|---|---:|---:|
| Tinta sobre Névoa | 14,34 | 4,5 |
| Tinta suave sobre Névoa | 5,82 | 4,5 |
| Branco sobre Azul | 6,25 | 4,5 |
| Azul sobre Névoa | 5,78 | 4,5 |
| Vermelho sobre Névoa | 5,18 | 4,5 |
| Verde sobre verde claro (etiqueta) | 4,69 | 4,5 |
| Vermelho sobre vermelho claro (etiqueta) | 4,85 | 4,5 |
| Texto desabilitado sobre o fundo dele | 5,19 | 4,5 |
| Contorno sobre Névoa | 3,47 | 3,0 |
| Azul contra o trilho | 5,04 | 3,0 |
| Laranja contra o trilho | 3,36 | 3,0 |

Calculados em 29/12/2026 a partir de [tokens.css](telas/prototipos/tokens.css). Azul e laranja passaram no teste de daltonismo como par de gráfico. Na Régua, a seta leva um anel branco para se separar da barra azul.

Cor nunca é o único sinal: todo estado tem texto ou ícone. Lucro não fica verde, para não sugerir "tudo bem" sem contexto. Tema escuro fica fora da versão 1, mas os tokens são semânticos para permitir adicioná-lo.

## 4. Tipografia

**Archivo**, variável, licença OFL, hospedada junto do app. Uma família só: larguras expandidas nos títulos dão caráter, e a largura normal funciona em tabelas. O arquivo da fonte inclui o recurso de algarismos tabulares (`tnum`), **obrigatório** em dinheiro, datas e quantidades.

| Token | Tamanho / linha | Peso | Largura | Uso |
|---|---|---|---|---|
| `display` | 40 / 44 | 650 | 112% | Landing e proposta |
| `title-1` | 28 / 34 | 650 | 108% | Título de página |
| `title-2` | 20 / 28 | 600 | 104% | Seção |
| `body` | 16 / 24 | 400 | 100% | Texto e campos |
| `ui` | 14 / 20 | 500 | 100% | Tabelas e botões |
| `caption` | 13 / 18 | 400 | 100% | Apoio |

Campos usam 16 px no celular, para evitar zoom automático no iOS. Texto corrido até 70 caracteres por linha.

## 5. Espaço, forma e profundidade

- **Espaçamento:** 4, 8, 12, 16, 24, 32, 48, 64. Proximidade agrupa antes de borda ou caixa.
- **Raio:** 6 em campos e botões, 8 em folhas, redondo em etiquetas, 0 em linhas de tabela.
- **Profundidade:** folha não tem sombra, só um fio em volta; sombra só no que flutua (menu, diálogo, aviso).
- **Contas:** escritas como extrato, com o resultado sob traço duplo. Cada número aparece uma vez na tela.
- **Alvo de toque:** mínimo de 44 × 44 px.

## 6. Layout

| Largura | Navegação | Conteúdo |
|---|---|---|
| Até 767 px | Barra inferior com 4 destinos e "Mais" | Uma coluna; ação principal fixa ao alcance do polegar |
| 768 a 1199 px | Lateral recolhida | Uma ou duas colunas |
| A partir de 1200 px | Lateral aberta | Lista e detalhe quando ajudar a comparar |

A barra de cima leva os destinos principais e a conta; a lateral leva as seções da obra aberta, só com texto quando aberta e só com ícone quando recolhida.

**Obra:** nome, depois um carimbo como o de uma planta (cliente, situação, início, entrega), a frase sobre o que pede atenção, o cronograma das etapas, as contas, as diárias e os lançamentos.

No celular, tabela vira lista estruturada, não rolagem horizontal. O editor de orçamento é a exceção mais difícil: no celular edita um item por vez, e precisa ser validado antes de codificar.

**Painel:** abre com as obras que pedem atenção, em ordem, com os motivos (custo à frente do progresso, prazo vencido), e não com quatro cartões de números. Cada linha é uma obra com sua Régua, seguida de vencidos e caixa.

**Página pública da proposta:** é a vitrine da empresa cliente, não do ObraFlux. O nome dela vem em primeiro plano, e a nossa marca fica discreta no rodapé.

**Papel de campo:** abre direto em "Hoje", com a obra atribuída, a equipe e o progresso.

## 7. Padrões e componentes

As telas-chave têm desenho próprio. Todas as outras usam um destes padrões:

| Padrão | Estrutura | Exemplos |
|---|---|---|
| Lista | Título, ação principal, filtros, linhas, paginação | Clientes, lançamentos, profissionais |
| Formulário | Uma coluna, grupos por assunto, ação fixa no celular | Cliente, obra, lançamento |
| Detalhe | Resumo no topo, seções, ações do estado atual | Obra, orçamento enviado |
| Diálogo | Uma decisão, verbo no botão, consequência descrita | Cancelar, gerar parcelas, fechar diárias |

Se uma tela não couber em nenhum, ela vira tela-chave e precisa de desenho.

Componentes da versão 1:

Botão, campo, seletor, data, dinheiro, quantidade, caixa de seleção, diálogo, painel lateral, menu, aviso, abas, tabela/lista, paginação, etiqueta de situação, estado vazio, esqueleto, Régua e resumo de valores.

Cada um documenta: padrão, sobre, foco, pressionado, desabilitado, carregando e erro. Foco visível em Azul, com 2 px e afastamento de 2 px. Comportamento e acessibilidade vêm do Base UI; aparência é nossa.

## 8. Texto

- Verbo que diz o que acontece: "Enviar orçamento", não "Confirmar". O aviso repete: "Orçamento enviado".
- Erro diz o que houve e como resolver. Sem pedir desculpas.
- Vazio convida à ação: "Nenhuma obra ainda. Aprove um orçamento ou cadastre uma obra em andamento."
- Moeda `R$ 1.250,90`, data `29/12/2026`. Frases em caixa normal.
