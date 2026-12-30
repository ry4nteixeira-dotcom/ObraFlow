# ObraFlux

SaaS multiempresa para pequenas empresas de obra e reforma. Liga orçamento, aceite, obra, equipe e finanças para mostrar a margem de cada obra antes do fim. Interface em pt-BR; código em inglês, conforme o glossário de `docs/PRODUCT.md`.

## Estado

**Fase 0 concluída** e aprovada em 29/12/2026. **Fase 1** (T054 a T085): composição **B** escolhida nas quatro telas-chave; faltam o teste da Régua e a aprovação dos padrões, que são do usuário. **Fase 2** (identidade e empresas, T086 a T099) implementada, sem publicar. **Fases 3 a 8** (T100 a T147) autorizadas juntas em 30/12/2026, sem publicar, cada uma no próprio ramo, criado a partir do anterior. Fase 14 (landing) pedida em 30/12/2026: primeira versão em `landing/`, sem publicar, esperando aprovação. Projeto de portfólio: só dados fictícios. Atualize esta linha ao concluir uma fase. Só implemente fases aprovadas pelo usuário.

## Stack oficial

React, TypeScript 5.9, Vite, Tailwind, TanStack Query, Base UI · Python, FastAPI, SQLAlchemy síncrono, Alembic, psycopg · PostgreSQL. Sem Docker, Next.js, Redis, fila ou microsserviços. Versões nos lockfiles.

## Leia antes de agir

| Vai mexer em | Leia |
|---|---|
| Comportamento, permissão ou cálculo | `docs/REQUIREMENTS.md` |
| Módulos, testes, ambiente ou deploy | `docs/ARCHITECTURE.md` |
| Tabela ou migração | `docs/DATABASE.md` |
| Rota ou contrato | `docs/API.md` |
| Login, dados pessoais, links ou logs | `docs/SECURITY.md` |
| Interface | `docs/DESIGN_SYSTEM.md` e `docs/telas/<tela>.md` |
| Animação | `docs/MOTION_GUIDELINES.md` |
| Figma ou escolha de skill | `docs/AI_WORKFLOW.md` |
| Escopo da fase | `docs/ROADMAP.md` |
| Plano e tarefas atuais | `specs/001-nucleo/` |
| Princípios | `.specify/memory/constitution.md` |

Leia só o necessário para a tarefa. Se código e documento divergirem, avise; não escolha em silêncio.

## Regras obrigatórias

1. Toda tabela de negócio tem `organization_id`, RLS, `GRANT` e FK composta na mesma migração.
2. A aplicação e os testes conectam como `obraflux_app`. Nunca como dono.
3. A empresa vem da sessão, nunca da requisição.
4. Toda rota declara permissão ou `public`.
5. Dinheiro é `Decimal` no Python, `numeric` no banco e texto no JSON. Nunca `float` nem `number` em cálculo definitivo.
6. O servidor calcula totais. Regra de negócio fica no `service`, não na rota nem no componente.
7. Uma transação por requisição. E-mail só após o commit.
8. Módulo não importa `models` de outro; somente `reports` lê todos.
9. O papel `field` nunca recebe dinheiro na resposta da API, e o portal do cliente nunca recebe custo ou margem.
10. Logs não contêm dado pessoal, cookie ou token.
11. Tipos da API são gerados. Não os escreva à mão.
12. Cor, espaço e duração vêm de tokens.
13. Toda entrada tem tipo, tamanho e faixa validados no servidor. Erro nunca expõe detalhe interno.
14. Consulta não cresce com a quantidade de linhas, e SQL só usa parâmetros.

## Como implementar

1. Pegue a tarefa em `tasks.md` e cite os IDs de requisito. Se não existir, pergunte.
2. Para interface, confirme o desenho (tela-chave) ou o padrão e a especificação curta. Se faltar, pare e peça.
3. Escreva o teste, veja falhar, implemente o mínimo.
4. Cubra isolamento, papéis e estados de tela.
5. Rode as verificações e leia a saída.
6. Atualize a documentação se a decisão mudou, e o andamento no `README.md` da raiz.

Prefira a solução mais simples. Não crie abstração para um único uso.

## Comandos

Testados em Linux em 29/12/2026. Antes, copie `.env.example` para `.env` e troque as senhas; passo a passo no `README.md`.

| Ação | Pasta | Comando |
|---|---|---|
| Instalar | `backend` · `frontend` | `uv sync` · `npm ci` |
| Criar os bancos locais | `backend` | `uv run --env-file ../.env python -m scripts.setup_local_db` |
| Migrar | `backend` | `uv run --env-file ../.env alembic upgrade head` |
| Rodar a API (porta 8000) | `backend` | `uv run --env-file ../.env uvicorn app.main:create_app --factory` |
| Rodar a interface (porta 5173) | `frontend` | `npm run dev` |
| Testes | `backend` | `uv run --env-file ../.env pytest` |
| Testes | `frontend` | `npm test` |
| Lint e tipos | `backend` | `uv run ruff check .` · `uv run ruff format --check .` · `uv run mypy` |
| Lint e tipos | `frontend` | `npm run lint` · `npm run format:check` · `npm run typecheck` |
| Build e tamanho | `frontend` | `npm run build` · `npm run size` |
| Ponta a ponta (depois do build) | `frontend` | `npm run e2e` |
| Gerar o cliente da API | `backend` | `uv run python -m scripts.export_openapi` |
| Auditar dependências | `backend` | `uv run python -m scripts.audit` |
| Medir com volume (só banco local) | `backend` | `uv run --env-file ../.env python -m scripts.measure_volume` |

Na sessão na nuvem só há Chromium: `CHROMIUM_PATH=/opt/pw-browsers/chromium npm run e2e -- --project=chromium --trace off`. Para ver os protótipos com a troca de tela, sirva a pasta por HTTP: `python3 -m http.server` em `docs/telas/prototipos`; abertos como arquivo, a transição entre páginas não acontece.

## Skills

Use o mínimo: no máximo uma de direção e uma de acabamento por tarefa. A matriz está em `docs/AI_WORKFLOW.md`.

- Regra ou correção: `test-driven-development`; falha: `systematic-debugging`.
- Tela nova: `frontend-design`; painel ou Régua: `dataviz`; texto: `ux-copy`.
- Fim de fase: `code-review` e `security-review`.
- Skill ausente: diga que está ausente. `interface-review` só o usuário executa; peça a ele.
- `landing-page-design` só na landing; `build-awwwards-quality-sites` só a pedido (exige GSAP e rolagem suave); `figma-designer` só dentro do Figma; `web-design-engineer` substitui `frontend-design`, nunca somam.
- `ui-ux-pro-max` é consulta e `unslop` é revisão: nenhuma troca o design system, os pesos de título ou o alvo de 44 px.

Skill nunca supera este arquivo, os requisitos ou a segurança.

## Figma

Na Fase 1 o desenho é feito em protótipos HTML (`docs/telas/prototipos/`); o Figma é opcional. Quando usado, o Figma Make explora, o MCP extrai e a especificação autoriza. Confirme que o MCP responde antes de citá-lo. Não invente valores nem copie código do protótipo. Elemento sem requisito vira pergunta.

## Antes de dizer que terminou

Testes, lint, tipos e build executados agora, com resultado informado. Critérios de qualidade do plano da fase conferidos. Interface vista em 360 e 1280 px, com teclado e movimento reduzido. Diga o que não foi verificado.

## Peça autorização para

Instalar dependência ou skill · mudar stack, arquitetura, requisito, permissão ou design aprovado · migração destrutiva · qualquer ação em produção ou em dados reais · criar conta ou contratar serviço · commit, push, pull request ou deploy · começar outra fase.
