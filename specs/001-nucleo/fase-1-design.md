# Plano da Fase 1 · Direção visual

**Situação: aprovado em 29/12/2026.** A [amostra](../../docs/telas/prototipos/amostra.html) e a [visão geral da obra](../../docs/telas/prototipos/obra.html) tiveram a direção aprovada em 30/12/2026 (T059). Os componentes, a navegação e os quatro padrões estão prontos e aguardam a sua aprovação (T067). As quatro telas-chave estão desenhadas em duas versões cada e esperam a sua escolha: comece pelo [índice](../../docs/telas/prototipos/index.html). As tarefas estão em [tasks.md](tasks.md).

## Objetivo e aceitação

Provar que a identidade do ObraFlux funciona nas telas difíceis, antes de programá-las ([ROADMAP](../../docs/ROADMAP.md), Fase 1).

A fase termina quando:

- as quatro telas-chave e os quatro padrões estão aprovados por você;
- cada especificação em `docs/telas/` não tem valor inventado;
- ao menos 3 de 5 pessoas do público entendem a Régua sem explicação.

Os tokens e os padrões liberam a Fase 2. O teste da Régua só precisa passar antes da Fase 5.

## Decisões de 29/12/2026

**1. Nome:** **ObraFlux**. O repositório continua se chamando ObraFlow.

**2. Onde desenhar:** opção A, protótipos em HTML. As opções eram:

| Opção | Como funciona | Custo |
|---|---|---|
| **A. Protótipos em HTML (recomendada)** | Eu monto as telas com os tokens do projeto; você abre no celular, escolhe e pede ajustes | Muda o ROADMAP e o AI_WORKFLOW, que falam em Figma |
| B. Figma Make (plano atual) | Você gera as telas, eu escrevo o pedido e critico | O conector do Figma não está ligado nesta sessão; os valores teriam de ser extraídos à mão ou por capturas |

Com a A, os valores saem dos próprios tokens, sem etapa de extração. Os protótipos são descartáveis, não são código do produto.

**3. Onde ver:** no site publicado, em `/prototipos/obra.html` e `/prototipos/amostra.html`. Autorizado em 29/12/2026. São públicos, têm só dados fictícios e saem quando as telas de verdade existirem.

**4. Visual:** seguir o modelo que você enviou (painel de gestão de obra com barra em cima, lateral e cartões). Do modelo vêm a organização e o estilo; nome, conteúdo e dados são do ObraFlux, e só entra o que tem requisito (ficaram de fora o sino de avisos, os relatórios e os arquivos).

**5. Skills:** `emil-design-eng`, `interface-review` e as `better-*` instaladas em `.claude/skills/` ([origem](../../.claude/skills/ORIGEM.md)). Depois, a seu pedido, as demais citadas no início; os limites de uso estão no `CLAUDE.md`.

**6. Menos cara de IA:** em 29/12/2026, com `frontend-design` e `ux-copy`, a visão geral virou carimbo, cronograma com uma Régua só e contas como extrato. Saíram a rosca, o cartão de prazo, as barras do financeiro, as setas e as etiquetas.

**7. Redesenho completo:** ainda em 29/12/2026, você pediu para refazer todo o visual com `design-critique`, `frontend-design`, `better-ui` e `emil-design-eng`, o que vale mais que o limite de duas skills por tarefa. A crítica apontou a paleta comum de SaaS, a Régua com cara de barra de progresso e a resposta da tela escondida. Ficou uma moldura azul, uma folha branca e a Régua desenhada como trena; saíram o laranja, o carimbo e as folhas separadas. Quatro cores de moldura foram comparadas com o azul (azul escuro, petróleo, tinta e verde); o azul ficou por ser o do seu modelo.

**8. Movimento:** em 30/12/2026 você pediu "animações simples, mas que fazem o site parecer caro". A resposta foi um gesto só, a trena sendo puxada, e uma folha que desliza entre as telas ([MOTION_GUIDELINES](../../docs/MOTION_GUIDELINES.md)). O app da Fase 2 recebeu o mesmo movimento, porque usa as mesmas folhas de estilo.

**9. Escolhas provisórias:** você pediu para eu avançar sem esperar. Nas quatro telas **sugiro a versão A**, e a especificação foi escrita para ela; o motivo está no começo de cada uma. Nada foi programado a partir disso: trocar para a B só custa reescrever o texto.

| Tela | A (sugerida) | B |
|---|---|---|
| [Painel](../../docs/telas/painel.md) | Todas as obras na mesma escala | Uma obra por vez |
| [Proposta](../../docs/telas/proposta-publica.md) | Documento, com o aceite no pé | Total e aceite primeiro |
| [Editor](../../docs/telas/editor-orcamento.md) | Planilha com o preço à vista | O dinheiro primeiro, com a divisa que se puxa |
| [Hoje](../../docs/telas/hoje.md) | Equipe primeiro | Etapa primeiro |

## Direção

Vale o [DESIGN_SYSTEM](../../docs/DESIGN_SYSTEM.md): moldura Azul, folha Branca, Trena só no serviço medido, Tinta, Verde e Vermelho; fonte Archivo em duas larguras; espaço 4 a 64. A direção foi aprovada em 30/12/2026.

- Um só elemento chama atenção, a **Régua**. O resto é quieto.
- Texto alinhado à esquerda; dinheiro e quantidades à direita, com algarismos tabulares.
- O painel não abre com quatro cartões de números. Abre com as obras que pedem ação.
- Cada tela tem duas composições com **hierarquias diferentes**, não variações de cor.

## Telas-chave

| Tela | Pergunta que responde | Composição A | Composição B | Casos difíceis |
|---|---|---|---|---|
| Painel (RF-21, RN-44) | Qual obra precisa de mim? | Lista de obras, cada uma com Régua e motivo | Fila de atenção: o motivo em uma frase primeiro, obras em dia compactas | Gestor sem caixa; obra sem valor contratado; 200 obras; primeira vez |
| Proposta pública (RF-09, RF-10; RN-06, RN-08, RN-45) | O que vou receber e quanto custa? | Documento: itens por etapa, total e aceite no fim | Resumo primeiro: total, validade e aceite no topo | Vencida; substituída; já decidida; supressão; impressão A4 |
| Editor de orçamento (RF-06, RF-23; RN-01 a RN-07, RN-28) | Quanto custa, por quanto vendo e quanto sobra? | Tabela com totais fixos | Uma etapa aberta por vez, item em painel lateral | 50 etapas e 500 itens; celular, um item por vez; edição simultânea; falha de rede |
| Hoje, do campo (RF-18, RF-39; RN-20, RN-41, RN-43) | Quem trabalhou e quanto avançou? | Equipe primeiro | Etapa primeiro | Nenhum valor em dinheiro; internet ruim; limite de 1,5 diária; obra pausada |

A marca da empresa cliente, na proposta, é só o nome: nenhum requisito prevê envio de logotipo.

**Conteúdo:** só dados fictícios. A primeira obra é o [cenário de referência](quickstart.md), que já tem contas conferidas. Os extremos usam os [limites de entrada](data-model.md#limites-de-entrada): nome com 160 caracteres e R$ 999.999.999,99.

## Padrões e componentes

Lista, formulário, detalhe e diálogo, mais a navegação e os componentes do DESIGN_SYSTEM, seção 7, com os estados de [REQUIREMENTS §5](../../docs/REQUIREMENTS.md). São feitos **antes** das telas-chave, porque é deles que a Fase 2 depende.

## Lacunas encontradas

A fase precisa resolver estes pontos:

| Lacuna | Por que importa | Proposta |
|---|---|---|
| No cenário de referência, a obra inteira fica com custo 10 pontos à frente do progresso, exatamente no limite, mas a etapa A passa (59% contra 40%) | Uma Régua só da obra não mostra por que há alerta | A linha do painel cita a etapa que causou o alerta |
| Régua com custo muito acima de 100% | "Ultrapassa o fim da escala" não diz até onde | Reservar um trecho além de 100, com marca de corte; o número sempre exato |
| Régua para o campo | O custo vem de dinheiro, que esse papel não recebe | Variante só de progresso |
| Palavra para o custo na tela | "Comprometido" pode não ser entendido; "gasto" estaria errado, pois inclui o que não foi pago | Testar no teste da Régua |
| A barra inferior tem "4 destinos", sem dizer quais | Define a navegação | Painel, Obras, Orçamentos e Financeiro; o resto em "Mais" |
| Faltam cores de sobre, pressionado, desabilitado e situação, sombra e ícones | Os componentes exigem esses estados | Completar os tokens; poucos ícones em SVG próprio, sem dependência nova |
| Preço unitário na proposta | Só o preço da linha tem regra (RN-01) | Mostrar o preço da linha |
| A paleta anterior tinha um par abaixo de 4,5 | Texto secundário sobre divisória reprovaria | Resolvido na paleta nova; contrastes no DESIGN_SYSTEM, seção 3 |

## Revisão de cada tela

1. As cinco perguntas do [AI_WORKFLOW](../../docs/AI_WORKFLOW.md), seção 2.
2. `design-critique`: primeira impressão, uso, hierarquia e consistência.
3. `accessibility-review`, somando os critérios da WCAG 2.2 que a skill não cobre, em especial foco escondido pela barra fixa (2.4.11) e tamanho do alvo (2.5.8).
4. Capturas em 360 e 1280 px, sem quebra em 320 e 768; teclado; movimento reduzido.
5. axe, já instalado no projeto.

Leitor de tela e aparelho real não podem ser verificados daqui; ficam registrados como não verificados.

## Teste da Régua (você aplica)

Cinco donos ou gestores de pequenas empresas de reforma, 10 minutos cada, no celular, sem explicar a barra:

1. "O que você entende desta tela?"
2. "Qual obra você olharia primeiro? Por quê?"
3. Apontando a Régua: "O que isto está dizendo?"

Passa quem diz, sem ajuda, que o custo está na frente do andamento. Anote também quanto tempo levou para achar a obra (meta: 10 segundos, SC-004). Não anote nome nem contato, só o papel e as respostas. Com menos de 3 de 5, muda-se a ideia, não o usuário.

## Skills

No máximo uma de direção e uma de acabamento por tarefa.

| Trabalho | Direção | Revisão |
|---|---|---|
| Amostra e Régua | `dataviz` | `accessibility-review` |
| Tokens, componentes e padrões | `design-system` | `accessibility-review` |
| Telas-chave | `frontend-design` | `design-critique` |
| Textos | `ux-copy` | — |
| Especificações | `design-handoff` | — |
| Teste da Régua | `user-research` | — |

`emil-design-eng` faz o acabamento de movimento. A `interface-review` só roda quando você a chama, com `/interface-review`.

## O que autorizar a fase inclui

- Criar protótipos e especificações em `docs/telas/`.
- Baixar a fonte Archivo (licença OFL) para os protótipos.
- Publicar os protótipos em uma página privada, para você abrir no celular.
- Commit e push no ramo de trabalho.
- **Não inclui** instalar dependência ou skill, código do produto, pull request ou publicação do site.

## Fora desta fase

Código de `frontend/` e `backend/`, tema escuro, landing e telas da versão 2.
