# Componentes

**Situação: proposta (T061), aguardando a sua aprovação (T067).** Amostra: [componentes.html](prototipos/componentes.html). Estilos: [componentes.css](prototipos/componentes.css) e [base.css](prototipos/base.css), só com tokens.

Todo componente interativo tem alvo mínimo de 44 px, foco visível de 2 px (azul na folha, branco na moldura) e efeito de sobre só com mouse.

| Componente | Variantes | Estados | Teclado e leitor de tela |
|---|---|---|---|
| Botão | principal, secundário, discreto, perigo; na moldura | padrão, sobre, foco, pressionado, desabilitado, enviando (`aria-busy`) | Enter e espaço; o texto é o verbo |
| Link de ação | — | padrão, foco | Quando a ação não merece um botão |
| Campo | texto, e-mail, senha, área, número | vazio, preenchido, foco, inválido, desabilitado | Rótulo sempre visível; erro ligado por `aria-describedby` |
| Seletor | nativo | como o campo | O do sistema, que funciona melhor no celular |
| Data | nativa | como o campo | O do sistema |
| Dinheiro | com "R$" | como o campo | `inputmode="decimal"`; o valor vai como texto |
| Quantidade | até 4 casas | como o campo | `inputmode="decimal"` |
| Caixa de seleção | — | marcada, desmarcada, foco | Nativa; o rótulo inteiro é clicável |
| Diálogo | decisão, decisão com motivo | aberto, enviando, erro | `<dialog>`: foco preso, Esc fecha; no celular sobe de baixo |
| Painel lateral | — | aberto, fechado | Só entra quando uma tela pedir (editor de orçamento) |
| Menu | conta, "Mais" | aberto, fechado, item atual | `popover` nativo: Esc e toque fora fecham |
| Aviso | neutro, sucesso, erro | — | `role="status"` ou `role="alert"`, sempre com ícone e texto |
| Abas | links | atual, foco | São endereços: voltar do navegador funciona |
| Lista | linhas; no celular, empilhada | carregando, vazia, vazia por filtro, erro, sem permissão | Lista ou tabela de verdade |
| Paginação | anterior e próxima | desabilitado nas pontas | `nav` com nome |
| Situação | ativo, esperando, problema | — | Ícone e palavra |
| Estado vazio | primeira vez, filtro, sem permissão | — | Título, uma frase e a ação |
| Esqueleto | — | — | Sem animação; um `role="status"` avisa que carrega |
| Régua | obra, etapa | ver [DESIGN_SYSTEM §1](../DESIGN_SYSTEM.md#1-ideia-central) | Números e frase sempre em texto |
| Resumo de valores | até hoje, até o fim | — | `dl` com o sinal da conta |

A interface usa os elementos nativos onde eles bastam (`dialog`, `popover`, `select`, data). O Base UI entra quando um comportamento não existir no navegador.
