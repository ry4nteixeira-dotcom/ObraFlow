# ObraFlux — planejamento

**Situação em 29/12/2026: critérios de qualidade adicionados, aguardando aprovação.** Nada foi implementado.

Plano da versão 1: [specs/001-nucleo/plan.md](../specs/001-nucleo/plan.md). Princípios: [constitution.md](../.specify/memory/constitution.md).

## Leitura rápida

| Documento | Responde |
|---|---|
| [PRODUCT.md](PRODUCT.md) | Para quem é, o que entra em cada versão e o que fica fora |
| [REQUIREMENTS.md](REQUIREMENTS.md) | O que faz, regras, permissões e critérios |
| [ARCHITECTURE.md](ARCHITECTURE.md) | Como é construído, testado e hospedado sem Docker |
| [DATABASE.md](DATABASE.md) | Modelo de dados e isolamento |
| [API.md](API.md) | Convenções e rotas |
| [SECURITY.md](SECURITY.md) | Ameaças, controles e LGPD |
| [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md) | Identidade e componentes |
| [MOTION_GUIDELINES.md](MOTION_GUIDELINES.md) | Animações e parallax |
| [AI_WORKFLOW.md](AI_WORKFLOW.md) | Processo com Figma e auditoria das skills |
| [ROADMAP.md](ROADMAP.md) | Fases e critérios |
| [CLAUDE.proposed.md](CLAUDE.proposed.md) | Conteúdo proposto para o `CLAUDE.md` da raiz |

A sua lista de documentos foi mantida inteira. Acrescentei `AI_WORKFLOW.md`, para que a matriz de skills e o processo do Figma não inchem o `CLAUDE.md`.

**`AGENTS.md`:** desnecessário enquanto só o Claude Code trabalhar no projeto. Se outro agente entrar, o conteúdo passa para `AGENTS.md` e o `CLAUDE.md` vira uma linha, `@AGENTS.md`. Uma fonte, sem cópia.

## Diagnóstico

- No início não havia código, documentação nem referência visual. Os documentos estão agora no ramo `docs/planejamento-mvp` do repositório ObraFlow.
- Tudo é, portanto, **indefinido ou proposto**. Nada está implementado.
- Figma MCP configurado, porém sem autorização. Nenhum design foi lido.
- O Spec Kit foi instalado a pedido. As demais skills listadas no pedido não estão instaladas; há alternativas para parte delas.

**Escopo:** todas as funcionalidades pedidas estão especificadas (RF-01 a RF-39). A proposta é construir em duas versões: o núcleo primeiro; depois fotos, produtividade, relatórios e portal. Comprovantes continuam para depois.

## Contradições no pedido e como foram tratadas

| Contradição | Tratamento |
|---|---|
| Docker na stack × você não tem Docker | Docker retirado; PostgreSQL nativo ou Neon |
| "Não altere nada" × "gere os documentos em /docs" | Criados só documentos. O `CLAUDE.md` ficou como proposta, sem efeito |
| "Crie um MVP" × "não implemente" | Versão 1 definida e planejada, sem código |
| "Produto comercial" × "alternativas gratuitas" | Gratuito até o piloto, com regra de saída antes do primeiro pagante |
| "Quero parallax" × produto de dados financeiros | Só na landing |

## Decisões que dependem de você

| # | Pergunta | Proposta adotada | Se mudar |
|---|---|---|---|
| 1 | O público é pequena empresa de reforma? | Sim, 2 a 10 obras | Construtora maior muda escopo, papéis e concorrência |
| 2 | O cliente final aceita pelo link? | Sim, na versão 1 | Sem ele, a Fase 4 encolhe |
| 3 | Como o cliente entra no portal? | Link da obra e código por e-mail | Só o link é mais simples e menos seguro |
| 4 | Dados nos EUA durante o piloto? | Sim, com aviso | Brasil exige outra hospedagem, provavelmente paga |
| 5 | A direção visual e a Régua agradam? | Validar na Fase 1 | Só o DESIGN_SYSTEM muda |
| 6 | Instalar skills de Emil Kowalski e Jakub Krehel? | Sim, as duas coleções | Sem elas, seguem os documentos e as skills atuais |
| 7 | Núcleo primeiro ou tudo na versão 1? | Núcleo primeiro | Tudo junto adia o primeiro piloto |
| 8 | Só dono e administrador liberam o portal? | Sim | Gestor liberando pode ver contas a receber |
| 9 | Nome do produto? | ObraFlux nos documentos; o repositório é ObraFlow | Só textos mudam |

Já decididas na segunda análise: supressão na versão 1 (RN-45), saldo previsto no fluxo de caixa (RN-42) e dia dividido entre etapas (RN-20). As regras de situação da obra (RN-43) e de ordem do painel (RN-44) são propostas minhas: revise-as.

## Informações que faltam

Sistema operacional do seu computador; marca ou domínio existentes; acesso a empresas para entrevista; faixa de preço pretendida; tipo de conta no Figma; quem mais trabalha no projeto.

## Riscos principais

| Risco | Probabilidade | Impacto | Resposta |
|---|---|---|---|
| Problema suposto, sem conversa com cliente | Alta | Alto | 5 entrevistas durante as Fases 0 e 1 |
| Escopo amplo para uma pessoa (39 requisitos, 15 fases) | Alta | Alto | Núcleo primeiro; pilotos com dados reais só depois da Fase 9 |
| Vazamento entre empresas | Baixa | Crítico | RLS, FK composta e teste por rota |
| Aviso de atenção disparar por compra adiantada | Média | Médio | Conferir nas entrevistas e calibrar nos pilotos |
| Margem calculada errada | Média | Crítico | Regras exatas e cenário conferido à mão |
| Progresso não atualizado distorce alertas | Alta | Médio | Mostrar data da última atualização e simplificar o registro |
| Primeiro acesso lento no plano gratuito | Certa | Médio | Avisar pilotos; migrar antes de cobrar |
| Metas de velocidade não caberem no servidor gratuito | Média | Médio | Medir na Fase 0; pagar US$ 7/mês é decisão sua |
| Mudança nos planos gratuitos | Média | Médio | Peças substituíveis: PostgreSQL e Python comuns |
| Dependências muito novas incompatíveis | Média | Baixo | Resolver e travar versões na Fase 0 |

## Revisão de coerência

| Verificação | Resultado |
|---|---|
| SQL de DATABASE.md aplicado em PostgreSQL 16 temporário | Passou, sem erro |
| Leitura e alteração cruzadas entre duas empresas, sob o papel da aplicação | Zero linhas |
| Inserção cruzada, FK cruzada, alteração da auditoria, revisão duplicada | Rejeitadas pelo banco |
| IDs citados existem; todo RF tem rota (ou é aviso) e fase; toda RN e SEC está no roadmap | Conferido por script |
| Contraste da paleta | Calculado; um par reprova e tem regra de uso |

Corrigido durante a revisão: cancelar um fechamento criava dependência circular entre `finance` e `workforce`; e dividir um lançamento de fechamento poderia contar a diária duas vezes. A situação da diária passou a ser derivada, e a divisão foi proibida nesse caso.

Não verificado: funcionamento em Neon e Render, a instalação conjunta das versões (só as exigências declaradas foram conferidas), limites de planos gratuitos dentro das contas e o design em tela.

## Próxima etapa

Depois de responder às decisões:

```text
Aprovo o planejamento, com estas decisões:
1. Público: <...>  2. Aceite por link: <...>  3. Acesso ao portal: <...>
4. Dados nos EUA no piloto: <...>  5. Direção visual: <...>  6. Skills: <...>
7. Versões: <...>  8. Portal só dono e admin: <...>  9. Nome: <...>
Meu computador usa <Windows | macOS | Linux>.

Atualize os documentos, a constituição e specs/001-nucleo com essas decisões
e copie docs/CLAUDE.proposed.md para CLAUDE.md. Depois rode /speckit-tasks
só para a Fase 0 e /speckit-analyze. Não escreva código nem instale nada.
```
