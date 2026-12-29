# Research: núcleo da versão 1

Consultas feitas em 2026-12-29 nos registros do npm e do PyPI. Nada foi instalado.

## Compatibilidade de versões

| Pacote | Última | Exigência declarada | Decisão |
|---|---|---|---|
| typescript | 7.1.2 | — | **Fixar 5.9.3** |
| openapi-typescript | 7.13.0 | `typescript ^5.x` | Motivo do 5.9 |
| typescript-eslint | 8.79.0 | `typescript <6.1.0` | Motivo do 5.9 |
| react-router | 8.5.5 | Node ≥22.22.0; React ≥19.2.7 | Usar Node 24 |
| vite | 8.4.6 | Node ^20.19 ou ≥22.12 | OK |
| @vitejs/plugin-react | 6.4.0 | Vite ^8 | OK |
| @tailwindcss/vite | 4.3.5 | Vite 5 a 8 | OK |
| vitest | 5.1.2 | Node ^22.12, ^24 ou ≥26 | OK |
| eslint | 10.17.0 | Node ^20.19, ^22.13 ou ≥24 | OK |
| @base-ui/react | 1.10.0 | React 17 a 19 | OK |
| fastapi 0.170.2, sqlalchemy 2.1.10, pillow 13.0.0, uvicorn 0.58.0 | — | Python ≥3.11 | Python 3.13 |

**Limite:** são as exigências que cada pacote declara. A instalação conjunta só se prova na Fase 0.

## Decisões

### TypeScript 5.9
- **Decision**: fixar 5.9.3.
- **Rationale**: a geração do cliente da API (D-09) depende de `openapi-typescript`, que não aceita 6 nem 7.
- **Alternatives considered**: TypeScript 6 (ainda recusado pelo `openapi-typescript`); escrever tipos à mão (contraria a regra de tipos gerados).

### Node 24
- **Decision**: Node 24, com mínimo 22.22 em `engines`.
- **Rationale**: atende todas as exigências acima.
- **Alternatives considered**: "22 ou superior", que o documento dizia antes e aceitaria versões que o React Router 8 recusa.

### Parcelas geradas a partir do orçamento
- **Decision**: o módulo `budgets` chama `finance`; o orçamento guarda `installment_group` e é travado durante a geração.
- **Rationale**: impede gerar duas vezes sem fazer `finance` conhecer orçamentos.
- **Alternatives considered**: gerar automaticamente no aceite (no link público ainda não há obra nem plano de pagamento); coluna `budget_id` em lançamentos (criaria ciclo).

### Saldo de caixa
- **Decision**: um saldo inicial com data, por empresa.
- **Rationale**: é o mínimo para o saldo acumulado significar algo.
- **Alternatives considered**: várias contas com transferências (não pedido); omitir o saldo acumulado (deixaria o RF-27 sem sentido).

### Stack mantida
As escolhas D-01 a D-10 de [ARCHITECTURE.md](../../docs/ARCHITECTURE.md) seguem válidas, com seus motivos e gatilhos de revisão.

## Pendências que só a Fase 0 resolve

| Pendência | Como resolver | Plano B |
|---|---|---|
| Render compila o frontend no ambiente Python? | Primeiro deploy vazio | Compilar no GitHub Actions |
| RLS com o pooler do Neon | Teste de isolamento contra o Neon | Conexão direta |
| Instalação do PostgreSQL no seu computador | Seguir o README | Branch no Neon |
| Ativar o R2 pede cartão? | Conferir na conta | Escolher outro armazenamento para o backup |

Nenhum item `NEEDS CLARIFICATION` bloqueia o plano. O sistema operacional é necessário antes das tarefas da Fase 0.
