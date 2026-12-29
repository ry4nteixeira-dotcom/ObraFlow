# Trabalho com IA

## 1. Fluxo oficial

O Spec Kit conduz cada versão. Os documentos de `docs/` são a referência do produto; `specs/` diz o que será construído agora.

| Passo | Comando | Produz | Só avança se |
|---|---|---|---|
| 1. Princípios | `/speckit-constitution` | `.specify/memory/constitution.md` | Você aprovar |
| 2. Especificação | `/speckit-specify` e `/speckit-clarify` | `specs/NNN/spec.md` | Sem dúvida aberta que mude o que será feito |
| 3. Plano | `/speckit-plan` | `plan.md`, `research.md`, `data-model.md`, `contracts/`, `quickstart.md` | Você aprovar |
| 4. Tarefas | `/speckit-tasks` | `tasks.md`, por fase do ROADMAP | Toda RF e RN da fase ter tarefa |
| 5. Análise | `/speckit-analyze` | Relatório, sem alterar arquivos | Nenhum achado crítico |
| 6. Implementação | `/speckit-implement`, **uma fase por vez** | Código com testes | Você autorizar a fase |
| 7. Revisão | `code-review`, `security-review` | Achados corrigidos ou aceitos por escrito | Nenhum achado grave aberto |
| 8. Sobras | `/speckit-converge` | Tarefas do que faltou | — |

**Hoje:** passos 1 a 3 escritos para o núcleo e aprovados. O próximo é o 4.

Dentro do passo 6, cada tarefa segue: citar o requisito, escrever o teste, ver falhar, implementar o mínimo, rodar as verificações, atualizar documentação.

### Telas

**Decisão de 29/12/2026:** as fases B e C abaixo são feitas em protótipos HTML, em [docs/telas/prototipos/](telas/prototipos/), com os tokens do projeto. Onde o quadro do Figma é citado, vale o protótipo aprovado. O Figma fica opcional.

| Fase | Entrada | Saída | Só avança se |
|---|---|---|---|
| **A. Requisitos** | Problema e IDs de REQUIREMENTS | Critérios, estados, permissões e erros da entrega | Você aprovar |
| **B. Exploração no Figma Make** | Briefing da tela (seção 2) | 2 ou 3 direções realmente diferentes | Uma for escolhida e refinada |
| **C. Extração** | Quadro aprovado no Figma | `docs/telas/<tela>.md` (seção 3) | Não houver valor inventado nem conflito aberto |
| **D. Implementação** | Plano e especificação aprovados | Código com testes | Critérios e testes passarem |
| **E. Revisão** | Diferença e telas reais | Achados corrigidos ou aceitos por escrito | Nenhum achado grave aberto |

Tela-chave sem design aprovado não é implementada. As demais seguem um padrão aprovado (DESIGN_SYSTEM, seção 7) e uma especificação curta em `docs/telas/`. Backend e regras podem avançar em paralelo.

**Em conflito:** segurança e regras de negócio → requisitos aprovados → design aprovado → design system → skill. O protótipo nunca cria funcionalidade. Conflito é registrado e perguntado, não resolvido em silêncio.

## 2. Figma Make

O Figma Make é usado por você; o Claude prepara o briefing e critica o resultado. Modelo:

```text
Produto: ObraFlux. Tela: <nome>. Quem usa: <papel>, em <aparelho e situação>.
Pergunta que a tela responde: <uma frase>.
Conteúdo real: <dados plausíveis, incluindo nome longo, valor alto e lista vazia>.
Ações permitidas: <somente as dos RF citados>. Não crie outras funcionalidades.
Direção: cores, tipografia, espaço e Régua conforme anexo do design system.
Larguras: 360 e 1280 px.
Estados: conteúdo, vazio, carregando, erro, sucesso e sem permissão.
Movimento: apenas <itens do catálogo>.
Evite: cartões idênticos, gradientes, rótulos em maiúsculas, ícones decorativos.
Entregue 2 composições com hierarquias diferentes, não variações de cor.
```

A primeira resposta nunca é aprovada direto. Crítica mínima:

1. A pergunta da tela é respondida em 2 segundos?
2. Trocando o logo, poderia ser qualquer outro SaaS? Se sim, refazer.
3. Resiste a nome longo, zero itens e R$ 1.234.567,89?
4. Apareceu algo que não está nos requisitos? Remover ou virar proposta.
5. Funciona a 360 px, com o polegar?

## 3. Extração com Figma MCP

**Situação em 29/12/2026:** o servidor do Figma está configurado neste ambiente, mas **sem autorização**. Nenhum arquivo foi ou pode ser lido até você conectá-lo nas configurações de conectores do claude.ai.

Pontos a saber:

- O Figma informa que, via MCP, a IA lê [o código de um arquivo do Make](https://www.figma.com/blog/design-context-everywhere-you-build/). Esse código é referência visual, não base para copiar.
- Contas [View e Collab têm até 6 chamadas por mês](https://developers.figma.com/docs/figma-mcp-server/rate-limits-access/). Confirme seu tipo de acesso antes de depender disso.
- Teste primeiro com um quadro e confira se os valores batem.

Sem MCP, o substituto é: capturas em 360 e 1280 px, valores copiados do painel de inspeção e estados separados. O que faltar é marcado como **não informado**.

Modelo de `docs/telas/<tela>.md`:

```text
Origem: link, quadro, versão e data da aprovação · Requisitos atendidos
Estrutura e ordem de leitura
Tokens usados (e valores fora do sistema, com decisão)
Medidas em 360 / 768 / 1280
Componentes: variantes e estados
Conteúdo: limites, truncamento, textos finais
Interação, foco e teclado
Movimento: gatilho, propriedades, duração, curva, interrupção, versão reduzida
Diferenças entre protótipo e requisitos
Não informado
```

## 4. Auditoria das skills pedidas

Verificado neste ambiente em 29/12/2026. A tabela é a auditoria feita **antes** da instalação. Depois, a seu pedido, foram instaladas em `.claude/skills/` a `emil-design-eng`, a `interface-review`, a `better-interface` e as sete `better-*` de que ela depende; origem e commit em [.claude/skills/ORIGEM.md](../.claude/skills/ORIGEM.md). Ainda em 29/12/2026 você pediu as demais: entraram as de web do Emil Kowalski, a `web-design-engineer`, a `landing-page-design`, a `figma-designer` e a `build-awwwards-quality-sites`, lidas e sem script. A recomendação da tabela continua valendo como limite de uso. Por fim, o UI UX Pro Max e o Unslop (o de interface, `heydamir/unslop`).

| Pedida | Situação encontrada | Leitura | Recomendação |
|---|---|---|---|
| `emil-design-eng` | Existe em [emilkowalski/skills](https://github.com/emilkowalski/skills) | SKILL.md completo | **Instalar** |
| `animate` | **Não existe mais**; foi incorporada à `emil-design-eng` | README | Usar a de cima |
| `web-design-engineer` | [ConardLi/garden-skills](https://github.com/ConardLi/garden-skills) | Início do SKILL.md | Não instalar: sobrepõe `frontend-design` |
| `landing-page-design` | [elayadesign/ai-design-skills](https://github.com/elayadesign/ai-design-skills) ("Elaya", não "Elia") | Início do SKILL.md | Instalar só na fase da landing, se necessário |
| `figma-designer` | Mesmo repositório | Início do SKILL.md | Só se o Claude for **desenhar dentro** do Figma |
| `build-awwwards-quality-sites` | [MengTo/Skills](https://github.com/MengTo/Skills) | SKILL.md | **Não usar**; conflito abaixo |
| `better-interface` e `interface-review` | [jakubkrehel/skills](https://github.com/jakubkrehel/skills) | SKILL.md; o da `interface-review`, em parte | **Instalar** a coleção: dependem das demais `better-*` |
| Unslop | Vários projetos com o mesmo nome. O de interface é [heydamir/unslop](https://github.com/heydamir/unslop); o "unslop" do diretório de plugins da Anthropic trata de **texto** em alemão e inglês | README | Opcional; você precisa confirmar qual queria |

### Conflitos encontrados

- **`build-awwwards-quality-sites` × nosso motion:** ela exige GSAP, um motor de rolagem suave e títulos revelados palavra por palavra. Nós decidimos CSS, sem sequestrar a rolagem.
- **`figma-designer` × tokens:** impõe nomes e escala próprios. Os nossos prevalecem.
- **`landing-page-design` × escopo:** o texto se declara aplicável a todo trabalho de interface e superior aos padrões. Aqui vale só para a landing.
- **`interface-review`** só roda quando **você** a chama. O Claude deve pedir, não fingir que executou.
- **`better-interface` × `emil-design-eng`:** as duas falam de movimento. Emil constrói; `better-*` revisa.

## 5. Matriz de uso

Instaladas hoje. As de design, pesquisa e texto, e a `brainstorming`, foram lidas por inteiro; das demais de processo, só o início do SKILL.md:

| Skill | Responsabilidade | Usar | Não usar | Fase | Combina com |
|---|---|---|---|---|---|
| `brainstorming` | Esclarecer intenção e abordagem | Funcionalidade nova ou mal definida | Correção clara ou decisão já aprovada | A | `writing-plans` |
| `user-research` | Roteiro e análise de entrevistas | Validar hipóteses e pilotos | Substituir conversa com cliente | A, piloto | — |
| `frontend-design` | Direção visual própria | Tela ou linguagem nova | Ajuste em tela já aprovada | B, D | `ux-copy` |
| `ux-copy` | Textos de interface | Erros, vazios, ações, confirmações | Documentação técnica | B, D | `frontend-design` |
| `design-critique` | Crítica de usabilidade e hierarquia | Resultado do Make, antes de aprovar | Revisão de código | B | `accessibility-review` |
| `design-handoff` | Especificação para implementar | Quadro aprovado | Design ainda em exploração | C | `design-system` |
| `design-system` | Tokens e componentes | Criar ou auditar componente comum | Decidir a direção da marca | C, E | `design-handoff` |
| `dataviz` | Gráficos e indicadores | Régua, painel e caixa | Telas sem dados visuais | B, D | `frontend-design` |
| `speckit-*` | Especificar, planejar, dividir e implementar | Toda versão e fase | Correção pequena e clara | A, D | `test-driven-development` |
| `writing-plans` e `executing-plans` | Alternativa da superpowers ao Spec Kit | Não usar neste projeto, para não haver dois fluxos | — | — | — |
| `test-driven-development` | Teste antes do código | Toda regra e correção | Protótipo descartável | D | — |
| `systematic-debugging` | Causa raiz | Falha ou comportamento inesperado | Funcionalidade nova | D, E | `test-driven-development` |
| `accessibility-review` | WCAG | Telas novas. O texto da skill cobre a 2.1; conferir também os critérios da 2.2 | Substituir teste de teclado | B, E | `design-critique` |
| `verification-before-completion` | Evidência antes de concluir | Sempre, antes de declarar pronto | — | E | Todas |
| `code-review` | Correção do código | Fim de cada fase | Revisão visual | E | `security-review` |
| `security-review` | Vulnerabilidades | Fim de cada fase | — | E | `code-review` |

De `dataviz`, `code-review` e `security-review` só havia a descrição acessível, não o arquivo; ler ao acionar pela primeira vez.

Instaladas no repositório em 29/12/2026:

| Skill | Responsabilidade | Usar | Não usar | Fase | Combina com |
|---|---|---|---|---|---|
| `emil-design-eng` | Construir movimento e acabamento | Componente interativo novo | Decidir layout ou marca | D | `frontend-design` |
| `better-interface` | Revisão ampla de tela | Fim de fase com interface | Construir | E | `better-*` |
| `interface-review` | Revisão visual da mudança | Você chama antes de integrar | Revisar lógica ou segurança | E | `code-review` |
| `break-ui`, `fix-layout-shift`, `mobile-native` | Dados extremos, saltos de layout, uso no celular | Tela pronta, antes da revisão | Decidir a direção | D, E | `better-interface` |
| `choreograph`, `gestures`, `improve-animations`, `animation-vocabulary`, `apple-design` | Movimento | Há movimento a construir ou corrigir | Tela sem movimento | D | `emil-design-eng` |
| `ui-research`, `prototype`, `pick-ui-library`, `learn-taste`, `ask-emil` | Pesquisa, variações e apoio | Sob pedido | Trocar a stack sem decisão | B, D | — |
| `web-design-engineer` | Direção e crítica de artefato web | No lugar da `frontend-design` | Junto com ela | B, D | `ux-copy` |
| `landing-page-design` | Estrutura e conversão | Só a página de apresentação | Telas do app (ela se declara aplicável a tudo) | B, D | `ux-copy` |
| `figma-designer` | Desenhar dentro do Figma | Com o conector do Figma autorizado | Protótipo em HTML | B | `design-system` |
| `ui-ux-pro-max` | Consulta a regras, paletas e letras | Conferir um ponto específico | Gerar outro design system por cima do nosso | B, E | `design-system` |
| `unslop` | Achar sinais de cara de IA | Tela pronta, antes de aprovar | Direção já aprovada | B, E | `frontend-design` |
| `build-awwwards-quality-sites` | Site de vitrine com movimento | Só a pedido | App e landing com a regra de só CSS | — | — |

**Limite:** no máximo uma skill de direção e uma de acabamento por tarefa. Três opiniões sobre a mesma tela produzem média, não identidade.

As do repositório (`.claude/skills/`) acompanham o código. As demais pertencem a este ambiente: no seu computador, precisam estar habilitadas lá; confira antes da Fase 0.
