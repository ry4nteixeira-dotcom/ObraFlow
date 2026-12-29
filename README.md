# ObraFlow

Sistema para empresas de obra e reforma: orçamento, obra, finanças, equipe e portal do cliente.

> Os documentos em `docs/` usam o nome **ObraFlux**. O nome final ainda será confirmado.

## Andamento

**Atualizado em 29/12/2026: plano aprovado e tarefas da Fase 0 geradas. Ainda não há código do produto.**

| Etapa | Situação |
|---|---|
| Documentos de planejamento | Corrigidos, com critérios de qualidade |
| Spec Kit 1.5.1 | Instalado |
| Constituição do projeto | Aprovada |
| Plano da versão 1 (`specs/001-nucleo`) | Aprovado |
| Tarefas (`tasks.md`) | Fase 0: 53 tarefas, analisadas e corrigidas |

### Versão 1 — núcleo

| Fase | Situação |
|---|---|
| 0. Fundação | Tarefas prontas, aguardando autorização |
| 1. Direção visual | Não iniciada |
| 2. Identidade e empresas | Não iniciada |
| 3. Clientes e orçamentos | Não iniciada |
| 4. Proposta e aceite | Não iniciada |
| 5. Obras e alterações | Não iniciada |
| 6. Financeiro e fluxo de caixa | Não iniciada |
| 7. Equipe e diárias | Não iniciada |
| 8. Resultado e painel | Não iniciada |
| 9. Portão do piloto | Não iniciada |

### Versão 2

| Fase | Situação |
|---|---|
| 10. Fotos | Não iniciada |
| 11. Atividades e produtividade | Não iniciada |
| 12. Relatórios | Não iniciada |
| 13. Portal do cliente | Não iniciada |
| 14. Landing | Não iniciada |

## Funcionalidades planejadas

A divisão em versões foi aprovada com o plano.

| Área | Versão 1 | Versão 2 |
|---|---|---|
| Orçamentos | Serviços, materiais e mão de obra, custo e margem automáticos, PDF, envio, aprovação e rejeição | |
| Obras | Etapas, prazos, conclusão, despesas, alterações do cliente, aditivos e supressões | Fotos de progresso |
| Financeiro | Contas a pagar e receber, parcelas, fluxo de caixa com saldo previsto, custo estimado × real, lucro por obra | Relatórios |
| Equipe | Cadastro, atribuição, diárias | Atividades, produtividade, histórico |
| Portal do cliente | | Orçamento, aprovação, andamento, fotos, pagamentos |

## Tecnologia prevista

React e TypeScript, Python e FastAPI, PostgreSQL. Sem Docker. Detalhes em [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## Qualidade

O [plano](specs/001-nucleo/plan.md#critérios-de-qualidade) define critérios para tratamento de erros, segurança e velocidade. Nenhum foi medido ainda, porque não há aplicação.

## Como rodar

Ainda não há aplicação para rodar. As instruções entram na Fase 0.

## Documentação

Comece por [docs/README.md](docs/README.md). Fases em [docs/ROADMAP.md](docs/ROADMAP.md); plano atual em [specs/001-nucleo](specs/001-nucleo/plan.md).
