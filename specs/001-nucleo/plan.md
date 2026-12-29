# Implementation Plan: Núcleo da versão 1

**Branch**: `001-nucleo` | **Date**: 2026-12-29 | **Spec**: [spec.md](./spec.md)

**Situação:** aprovado em 29/12/2026. A implementação de cada fase ainda pede autorização. O trabalho de planejamento está no ramo Git `docs/planejamento-mvp`; `001-nucleo` é o nome da pasta do Spec Kit.

## Summary

SaaS multiempresa que liga orçamento, aceite, obra, diárias e finanças para mostrar a margem antes do fim da obra. Monólito modular: uma API em FastAPI que serve a interface React, um PostgreSQL com isolamento por RLS, sem Docker.

## Technical Context

**Language/Version**: Python 3.13; TypeScript 5.9.3; Node.js 24

**Primary Dependencies**: FastAPI, Pydantic 2, SQLAlchemy 2.1 síncrono, Alembic, psycopg 3, argon2-cffi; React 19, Vite 8, Tailwind 4, TanStack Query 5, React Router 8, React Hook Form, Zod 4, Base UI, openapi-typescript

**Storage**: PostgreSQL 17 (Neon, CI e computador local). Arquivos só na versão 2

**Testing**: pytest em PostgreSQL real, Vitest, Testing Library, Playwright com axe

**Target Platform**: navegador (celular a partir de 360 px e computador); API em Linux no Render

**Project Type**: aplicação web

**Performance Goals**: p95 < 400 ms aquecida; LCP < 2,5 s; INP < 200 ms. Detalhes em [Critérios de qualidade](#critérios-de-qualidade)

**Constraints**: sem Docker; custo zero até o piloto, exceto domínio; dados nos EUA no piloto

**Scale/Scope**: 3 a 5 empresas no piloto; volume de teste de 200 obras e 20 mil lançamentos por empresa; 31 requisitos funcionais

## Constitution Check

Constituição v1.0.0. Conferida antes e depois do desenho.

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

## Critérios de qualidade

Uma fase só termina quando as linhas dela passam. O texto completo está nos IDs: RNF em [REQUIREMENTS.md](../../docs/REQUIREMENTS.md), SEC em [SECURITY.md](../../docs/SECURITY.md). Os números são propostas ainda não medidas.

### Validação e tratamento de erros

| Critério | Como se prova | Fase | ID |
|---|---|---|---|
| Entrada inválida nunca gera erro 500; o campo errado é apontado | Valores ruins em cada rota: vazio, gigante, negativo, data absurda, caractere nulo | 2 a 8 | RNF-11 |
| Texto, lista, valor e data têm limite | Um teste no limite e outro um passo acima | 2 a 8 | SEC-21 |
| Clique duplo ou rede caindo não duplica nem perde o digitado | Falha simulada no envio | 2 a 8 | RNF-12 |
| Nada fica travado esperando para sempre | Consulta lenta, trava ocupada e e-mail fora do ar | 0, 4 e 6 | RNF-12 |
| Toda tela trata carregando, vazio, erro e sem permissão | Teste de componente por estado | 2 a 8 | REQUIREMENTS §5 |

### Segurança e brechas

| Brecha | Proteção e prova | Fase | ID |
|---|---|---|---|
| Uma empresa ler dados de outra | Teste cruzado em cada rota e tabela | 0 e 2 a 8 | SEC-01 a SEC-03 |
| Adivinhar senha, inclusive forjando o IP | Limite por conta e IP, com cabeçalho forjado no teste | 2 | SEC-06, SEC-23 |
| Descobrir quem tem conta pelo tempo de resposta | Mesmo cálculo para e-mail inexistente | 2 | SEC-08, SEC-26 |
| Encher o sistema ou gastar a cota de e-mail | Pedido de 2 MB e envio além da cota recusados | 0, 2 e 4 | SEC-21, SEC-22 |
| E-mail com link para site falso | Cabeçalho `Host` forjado não muda o link | 2 e 4 | SEC-24 |
| Erro revelar o interior do sistema | Erro forçado em produção mostra só o código | 0 | SEC-25 |
| Injeção de SQL e fórmula em planilha | Regra S608 do Ruff, filtros em lista fixa e CSV neutralizado | 0 e 6 | SEC-27, SEC-16 |
| Segredo vazado ou dependência vulnerável | Varredura e auditoria no CI bloqueiam a entrega | 0 | SEC-12, SEC-15 |
| Perder o banco | Restauração ensaiada | 9 | SEC-14 |

### Latência e velocidade

| Meta | Como se prova | Fase | ID |
|---|---|---|---|
| API com p95 < 400 ms, com 10 requisições simultâneas | Carga com o volume de teste | 8 e 9 | RNF-02 |
| Entrar < 2 s; CSV < 5 s; fechar 500 diárias < 2 s | Carga | 2, 6, 7 e 9 | RNF-13 |
| Listar 50 linhas não faz 50 consultas | Contagem de consultas no teste | 2 a 8 | RNF-14 |
| Conteúdo principal < 2,5 s e toque < 200 ms no celular | Lighthouse e aparelho real | 4, 8 e 9 | RNF-03 |
| Primeiro carregamento leve: JavaScript ≤ 200 KB | Tamanho do build conferido no CI | 0 a 9 | RNF-15 |
| Sem cadeia de requisições, porque o servidor fica nos EUA | Aba de rede em cada tela nova | 2 a 8 | RNF-15 |

**Risco de velocidade:** o servidor gratuito tem [0,1 CPU e 512 MB](https://render.com/docs/free) e dorme após 15 minutos, levando cerca de 1 minuto para voltar. As metas acima valem com ele aquecido e podem não caber nele. Por isso a Fase 0 já mede o tempo de uma rota e do cálculo de senha. Se não couber, o plano pago de US$ 7 por mês (0,5 CPU) é uma decisão sua, porque muda o princípio VIII. Na primeira visita com o servidor dormindo, quem aparece é a página de espera do Render, não a nossa.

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
└── tasks.md          # Fase 0 (/speckit-tasks)
```

### Source Code (repository root)

```text
backend/
├── app/
│   ├── core/         # config, db, security, errors, logging, money,
│   │                 # schemas, middleware, static
│   └── modules/      # identity, clients, budgets, projects, finance,
│                     # workforce, reports, audit
├── alembic/
├── scripts/          # banco local, papel, ambiente, auditoria, medição
└── tests/
frontend/
├── src/              # app, features, ui, lib, styles
├── scripts/          # tamanho do build
└── e2e/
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

[tasks.md](tasks.md) é gerado fase a fase; hoje contém a Fase 0 e a Fase 1, esta ainda não aprovada. Detalhe da Fase 1: [fase-1-design.md](fase-1-design.md).

## Complexity Tracking

Sem violações.
