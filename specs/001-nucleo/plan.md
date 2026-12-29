# Implementation Plan: Núcleo da versão 1

**Branch**: `001-nucleo` | **Date**: 2026-12-29 | **Spec**: [spec.md](./spec.md)

**Situação:** aguardando aprovação. O trabalho de planejamento está no ramo Git `docs/planejamento-mvp`; `001-nucleo` é o nome da pasta do Spec Kit.

## Summary

SaaS multiempresa que liga orçamento, aceite, obra, diárias e finanças para mostrar a margem antes do fim da obra. Monólito modular: uma API em FastAPI que serve a interface React, um PostgreSQL com isolamento por RLS, sem Docker.

## Technical Context

**Language/Version**: Python 3.13; TypeScript 5.9.3; Node.js 24

**Primary Dependencies**: FastAPI, Pydantic 2, SQLAlchemy 2.1 síncrono, Alembic, psycopg 3, argon2-cffi; React 19, Vite 8, Tailwind 4, TanStack Query 5, React Router 8, React Hook Form, Zod 4, Base UI, openapi-typescript

**Storage**: PostgreSQL 16 ou superior (Neon no ambiente publicado). Arquivos só na versão 2

**Testing**: pytest em PostgreSQL real, Vitest, Testing Library, Playwright com axe

**Target Platform**: navegador (celular a partir de 360 px e computador); API em Linux no Render

**Project Type**: aplicação web

**Performance Goals**: p95 < 400 ms aquecida; LCP < 2,5 s; INP < 200 ms

**Constraints**: sem Docker; custo zero até o piloto, exceto domínio; dados nos EUA no piloto

**Scale/Scope**: 3 a 5 empresas no piloto; volume de teste de 200 obras e 20 mil lançamentos por empresa; 31 requisitos funcionais

## Constitution Check

Constituição v0.1.0, ainda proposta. Conferida antes e depois do desenho.

| Princípio | Como o plano cumpre | Situação |
|---|---|---|
| I. Aprovação | Só documentos; cada fase pede autorização | Passa |
| II. Sem requisitos inventados | Recorte por RF; itens do arquiteto marcados com **A** | Passa |
| III. Isolamento | RLS e FK composta; conferido em banco temporário | Passa no SQL; falta teste por rota (Fase 2) |
| IV. Dinheiro e papéis | `numeric`, texto no JSON, esquemas sem valor para campo | Passa no desenho |
| V. Teste antes | Testes por fase no ROADMAP | A verificar na execução |
| VI. Monólito | Uma API, um banco; dependências sem ciclo | Passa |
| VII. Design aprovado | Quatro telas-chave e quatro padrões na Fase 1 | **Pendente**: Figma sem autorização |
| VIII. Gratuito | Só o domínio é pago | Passa |

Nenhuma violação a justificar.

## Project Structure

### Documentation (this feature)

```text
specs/001-nucleo/
├── spec.md
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/http-api.md
└── tasks.md          # ainda não gerado (/speckit-tasks)
```

### Source Code (repository root)

```text
backend/
├── app/
│   ├── core/         # config, db, security, errors, logging, money
│   └── modules/      # identity, clients, budgets, projects, finance,
│                     # workforce, reports, audit
├── alembic/
└── tests/
frontend/
└── src/              # app, features, ui, lib, styles
docs/telas/           # especificação por tela
```

**Structure Decision**: aplicação web em `backend/` e `frontend/`, com um só deploy. Detalhes em [ARCHITECTURE.md](../../docs/ARCHITECTURE.md), seções 4 e 5. `portal/` e `landing/` só na versão 2.

## Fases

Objetivo, aceitação e riscos de cada uma estão no [ROADMAP.md](../../docs/ROADMAP.md).

| Fase | Entrega demonstrável | Depende de |
|---|---|---|
| 0 Fundação | Projeto vazio rodando local, no CI e publicado | Sistema operacional, contas |
| 1 Design | Telas-chave aprovadas | Figma ou capturas |
| 2 Identidade | Entrar, convidar, isolar | 0, tokens da 1, domínio |
| 3 Orçamentos | Montar e revisar | 2 |
| 4 Aceite | Cliente aceita pelo celular | 3 |
| 5 Obras | Aceite vira obra; aditivos e supressões | 4, Régua testada |
| 6 Financeiro | Parcelas, contas e caixa | 5 |
| 7 Equipe | Diárias e fechamento | 5, 6 |
| 8 Resultado | Margem e painel | 6, 7 |
| 9 Portão do piloto | Backup, termos, revisão final | 2 a 8 |

`tasks.md` é gerado fase a fase, começando pela Fase 0.

## Complexity Tracking

Sem violações.
