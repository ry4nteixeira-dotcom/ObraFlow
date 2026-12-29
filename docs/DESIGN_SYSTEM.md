# Design system

**Situação: direção proposta.** Vira regra após a aprovação das telas-chave e dos padrões no Figma (Fase 1). As proporções de contraste foram calculadas; o resto precisa ser visto em tela.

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

Em um segundo se vê se o dinheiro anda mais rápido que a obra. É onde a interface gasta sua ousadia; todo o resto permanece quieto.

Regras da Régua:

- Aparece no painel, na obra e na etapa, sempre com o mesmo significado. Não é decoração nem divisória.
- Sempre acompanhada dos números em texto. Leitores de tela recebem a frase completa.
- Custo acima de 100% ultrapassa o fim da escala, em vez de ser cortado.
- No celular, mantém a leitura com marcas a cada 50.

## 2. O que evitar

Fundo creme com serifa e terracota; preto com neon; gradiente roxo; cartões idênticos com a mesma sombra; rótulos em maiúsculas sobre cada título; capacete, guindaste, planta azul e fita zebrada; números grandes sem contexto; emojis como ícone.

## 3. Cores

| Nome | Hex | Uso |
|---|---|---|
| Cal | `#F4F6F5` | Fundo do app |
| Branco | `#FFFFFF` | Superfícies de trabalho |
| Cimento | `#CBD3D0` | Divisórias (decorativas) |
| Brita | `#7F8C87` | Borda de campo e controle |
| Grafite | `#1D2624` | Texto |
| Grafite médio | `#55625E` | Texto secundário |
| Garrafa | `#0F4C43` | Ação principal, seleção, links |
| Trena | `#F5B800` | Régua e destaque raro. **Nunca** como texto |
| Zarcão | `#B5301A` | Erro, vencido, estouro e ação destrutiva |

| Par | Contraste | Mínimo |
|---|---:|---:|
| Grafite sobre Cal | 14,28 | 4,5 |
| Grafite médio sobre Cal | 5,87 | 4,5 |
| Branco sobre Garrafa | 9,84 | 4,5 |
| Grafite sobre Trena | 8,66 | 4,5 |
| Zarcão sobre Cal | 5,69 | 4,5 |
| Brita sobre Cal | 3,22 | 3,0 |
| Trena sobre Cal | **1,65** | 3,0 |
| Grafite médio sobre Cimento | **4,18** | 4,5 |
| Grafite sobre Cimento | 10,16 | 3,0 |
| Zarcão sobre Trena | 3,45 | 3,0 |

Conferido em 29/12/2026, incluindo os estados propostos em [tokens.css](telas/prototipos/tokens.css): o pior texto ativo é Zarcão sobre a seleção (5,11) e o desabilitado dá 4,80. Grafite médio não vai sobre Cimento. A barra da Régua contra o trilho dá 1,17: quem separa as duas é o contorno em Grafite.

O último par **reprova**. A Trena na Régua sempre recebe contorno ou marca em Grafite, e nunca carrega informação sozinha.

Cor nunca é o único sinal: todo estado tem texto ou ícone. Lucro não é verde, para não competir com a Garrafa e não sugerir "tudo bem" sem contexto. Tema escuro fica fora da versão 1, mas os tokens são semânticos para permitir adicioná-lo.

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
- **Raio:** 4 em campos e botões, 8 em painéis flutuantes, 0 em tabelas e faixas. Raios iguais em tudo são proibidos.
- **Profundidade:** sombra só no que flutua de verdade (menu, diálogo, aviso). Conteúdo na página usa espaço e divisória.
- **Alvo de toque:** mínimo de 44 × 44 px.

## 6. Layout

| Largura | Navegação | Conteúdo |
|---|---|---|
| Até 767 px | Barra inferior com 4 destinos e "Mais" | Uma coluna; ação principal fixa ao alcance do polegar |
| 768 a 1199 px | Lateral recolhida | Uma ou duas colunas |
| A partir de 1200 px | Lateral aberta | Lista e detalhe quando ajudar a comparar |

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

Cada um documenta: padrão, sobre, foco, pressionado, desabilitado, carregando e erro. Foco visível em Garrafa, com 2 px e afastamento de 2 px. Comportamento e acessibilidade vêm do Base UI; aparência é nossa.

## 8. Texto

- Verbo que diz o que acontece: "Enviar orçamento", não "Confirmar". O aviso repete: "Orçamento enviado".
- Erro diz o que houve e como resolver. Sem pedir desculpas.
- Vazio convida à ação: "Nenhuma obra ainda. Aprove um orçamento ou cadastre uma obra em andamento."
- Moeda `R$ 1.250,90`, data `29/12/2026`. Frases em caixa normal.
