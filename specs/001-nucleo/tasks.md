# Tasks: Núcleo da versão 1 · Fase 0 (Fundação)

**Entrada**: [plan.md](plan.md), [spec.md](spec.md), [research.md](research.md), [data-model.md](data-model.md), [contracts/http-api.md](contracts/http-api.md), [quickstart.md](quickstart.md)

**Situação**: geradas, **implementação ainda não autorizada**.

**Objetivo da fase**: projeto vazio rodando no seu computador, no CI e na internet ([ROADMAP](../../docs/ROADMAP.md), Fase 0). As próximas fases são acrescentadas aqui quando chegar a vez.

## Como ler

- `[P]`: pode ser feita em paralelo com outras `[P]` do mesmo bloco.
- **(você)**: precisa da sua conta, do seu computador ou da sua autorização.
- Não há marcador `[US]`: a Fase 0 é fundação e não entrega jornada de usuário.
- Onde há teste, ele é escrito antes e precisa falhar (constituição, princípio V).
- "Phase" aqui é um bloco dentro da Fase 0 do roadmap.

**Dependências que serão instaladas** (autorizar a fase autoriza estas): FastAPI, Uvicorn, Pydantic 2, SQLAlchemy 2.1, Alembic, psycopg 3, argon2-cffi, pytest, httpx, Ruff, mypy, pip-audit; React 19, Vite 8, Tailwind 4, TanStack Query 5, React Router 8, React Hook Form, Zod 4, Base UI, openapi-typescript, openapi-fetch, Vitest, Testing Library, Playwright, axe, ESLint, Prettier; gitleaks no CI. TypeScript 5.9.3, Node 24, Python 3.13.

## Phase 1: Preparação

- [ ] T001 (você) Informar o sistema operacional e a memória do computador e registrar em `specs/001-nucleo/research.md`
- [ ] T002 (você) Instalar Git, Node.js 24, uv e PostgreSQL 17 conforme `docs/ARCHITECTURE.md`, seção 8; se o PostgreSQL falhar, usar um branch no Neon
- [ ] T003 (você) Criar as contas no Neon e no Render, ambas no leste dos EUA, conferir se o R2 pede cartão e anotar o resultado, sem segredos, em `specs/001-nucleo/research.md`
- [ ] T004 Criar o ramo de implementação a partir de `docs/planejamento-mvp` e criar `.gitignore` e `.env.example` com as variáveis de `docs/ARCHITECTURE.md`, seção 10, usadas nesta fase (SEC-12)
- [ ] T005 [P] Criar o projeto Python em `backend/pyproject.toml` e `backend/uv.lock`, com Ruff (incluindo a regra S608, SEC-27), mypy e pytest
- [ ] T006 [P] Criar o projeto web em `frontend/package.json`, `frontend/package-lock.json`, `frontend/tsconfig.json` e `frontend/vite.config.ts`, com `engines` de Node 22.22 ou superior, proxy de `/api`, ESLint, Prettier e Vitest
- [ ] T007 Conferir que a instalação conjunta funciona e registrar versões e incompatibilidades em `specs/001-nucleo/research.md`
- [ ] T008 [P] Criar `CLAUDE.md` a partir de `docs/CLAUDE.proposed.md`, sem o conteúdo da seção de comandos até eles serem testados

## Phase 2: Banco e isolamento

**Teste independente**: a API sobe com o papel restrito e se recusa a subir com o papel dono.

- [ ] T009 Criar o script do papel `obraflux_app`, com permissões e tempos máximos de `docs/DATABASE.md`, seção 3, e senha recebida por parâmetro, em `backend/scripts/create_app_role.sql` (RNF-12)
- [ ] T010 Escrever teste que confere os três tempos máximos na conexão da aplicação, em `backend/tests/integration/test_timeouts.py` (RNF-12)
- [ ] T011 Criar a primeira migração, apenas com `current_org_id()` e `current_user_id()` de `docs/DATABASE.md`, seção 4, em `backend/alembic/env.py` e `backend/alembic/versions/0001_context.py`, usando `MIGRATION_DATABASE_URL`
- [ ] T012 Escrever os testes de recusa de papel superusuário, com `BYPASSRLS`, dono de tabela ou membro do dono, em `backend/tests/integration/test_role_guard.py` (SEC-03)
- [ ] T013 Escrever o teste de catálogo que falha quando uma tabela com `organization_id` não tem RLS e política, provando a falha com uma tabela temporária, em `backend/tests/integration/test_rls_catalog.py` (SEC-02)
- [ ] T014 Criar conexão, sessão, aplicação do contexto no início de cada transação e a verificação de papel na subida, em `backend/app/core/db.py` (SEC-03; `docs/ARCHITECTURE.md`, seção 6)
- [ ] T015 Criar os dados de teste e conexões separadas de dono e aplicação em `backend/tests/conftest.py`, garantindo que os testes rodem como `obraflux_app`

## Phase 3: Base da API

**Teste independente**: pedidos inválidos recebem a resposta de `contracts/http-api.md`, "Falhas comuns a todas as rotas", sem detalhe interno.

- [ ] T016 [P] Escrever testes de configuração ausente ou inválida impedindo a subida, em `backend/tests/unit/test_config.py`
- [ ] T017 [P] Escrever testes de `422`, `413` com corpo de 2 MB (com e sem `Content-Length`), caractere nulo, campo desconhecido, `409 busy`, `503` e `500` só com `request_id`, e de que o log traz o modelo da rota em vez do caminho, usando rotas criadas apenas no teste, em `backend/tests/integration/test_errors.py` (RNF-11, RNF-12, SEC-11, SEC-21, SEC-25)
- [ ] T018 [P] Escrever testes de CSP, HSTS, `frame-ancestors`, `nosniff`, `Cache-Control: no-store` na API, ausência de CORS e `/docs` e `/openapi.json` desligados em produção, em `backend/tests/integration/test_headers.py` (SEC-13, SEC-25)
- [ ] T019 Ler e validar as variáveis de ambiente em `backend/app/core/config.py`
- [ ] T020 [P] Criar o modelo base de entrada, que rejeita campo desconhecido e caractere nulo, em `backend/app/core/schemas.py` (SEC-21)
- [ ] T021 [P] Criar os erros `problem+json` e a tradução de erros do banco em `backend/app/core/errors.py` (RNF-11, RNF-12)
- [ ] T022 [P] Criar logs em JSON com `request_id`, modelo da rota, status e duração, sem o log de acesso do Uvicorn, que registra o caminho cru, em `backend/app/core/logging.py` (SEC-11)
- [ ] T023 [P] Criar o Argon2id com os parâmetros de SEC-05 em `backend/app/core/security.py`
- [ ] T024 Criar o limite de corpo, os cabeçalhos e a compressão em `backend/app/core/middleware.py` (SEC-13, SEC-21, SEC-25, RNF-15)
- [ ] T025 Montar a aplicação com `GET /api/v1/health` (`{"status": "ok", "version": "<commit>"}`, sem consultar o banco, para não impedir o Neon de suspender) e registrar na subida a duração de um cálculo de senha e de uma consulta, em `backend/app/main.py`
- [ ] T026 Criar os pacotes vazios dos módulos da versão 1 em `backend/app/modules/` e o teste de fronteiras de `docs/ARCHITECTURE.md`, seção 5, provando que ele reprova uma importação proibida, em `backend/tests/unit/test_boundaries.py`

## Phase 4: Base da interface

**Teste independente**: a página mínima mostra carregando, sucesso e erro com nova tentativa.

- [ ] T027 Gerar o cliente da API a partir do OpenAPI com `backend/scripts/export_openapi.py`, gravando em `frontend/src/lib/api/schema.d.ts`
- [ ] T028 Escrever testes dos estados da página, do aviso após 5 s, da desistência após 90 s e da tela geral de erro, em `frontend/src/app/App.test.tsx` (RNF-12, RNF-15)
- [ ] T029 Criar o cliente HTTP com tempo máximo de 90 s em `frontend/src/lib/api/client.ts` (RNF-12)
- [ ] T030 Criar a página mínima, sem cor, espaço ou fonte inventados, com `lang="pt-BR"` e tela geral de erro, em `frontend/index.html`, `frontend/src/app/App.tsx` e `frontend/src/app/ErrorBoundary.tsx` (constituição VII, RNF-08)
- [ ] T031 Escrever testes de cache, compressão e rota inexistente, em `backend/tests/integration/test_static.py` (RNF-15)
- [ ] T032 Servir a interface compilada pela API: arquivos com hash com cache longo, `index.html` sem cache e rota desconhecida de `/api` como `404`, em `backend/app/core/static.py`
- [ ] T033 [P] Criar a conferência do JavaScript inicial, que falha acima de 200 KB comprimidos, provando a falha com um limite menor, em `frontend/scripts/check-bundle-size.mjs` (RNF-15)
- [ ] T034 [P] Criar o teste de ponta a ponta com axe nos três navegadores, em 320, 360, 768 e 1280 px, com teclado e movimento reduzido, em `frontend/e2e/smoke.spec.ts` (RNF-04, RNF-05, RNF-07)

## Phase 5: CI e publicação

**Teste independente**: uma alteração em `main` chega à internet sozinha, e uma falha de teste impede isso.

- [ ] T035 Criar o CI com PostgreSQL do executor, papel restrito, migração, testes, Ruff, mypy, ESLint, build, tamanho do JavaScript, ponta a ponta e cliente da API sem diferença, em `.github/workflows/ci.yml`, com ações de terceiros fixadas por commit
- [ ] T036 Acrescentar ao CI a varredura de segredos (gitleaks em versão fixa) e a auditoria (`pip-audit` e `npm audit --audit-level=high`), que bloqueiam a entrega; exceção só com motivo escrito, em `.github/workflows/ci.yml` (SEC-12, SEC-15)
- [ ] T037 Conferir, em um ramo descartável, que o CI reprova um segredo falso, um teste quebrado e um SQL montado com texto (SEC-12, SEC-27), e registrar o resultado em `specs/001-nucleo/research.md`
- [ ] T038 Criar o script que confere papel, tempos máximos e isolamento com uma tabela temporária, e apaga a tabela ao final, em `backend/scripts/check_environment.py` (SEC-02, SEC-03)
- [ ] T039 (você) Criar no Neon o banco e o papel, rodar `check_environment.py` pelo pooler, cadastrar os segredos no GitHub e no Render e registrar o resultado, sem segredos, em `specs/001-nucleo/research.md`
- [ ] T040 Criar a publicação (mesmos testes, migração com o papel dono, deploy no Render e espera até `/api/v1/health` mostrar o novo commit) em `.github/workflows/deploy.yml`, com os comandos de build e início do Render em `render.yaml`
- [ ] T041 (você) Autorizar o pull request para `main` e fazer o primeiro deploy; se o Render não compilar a interface, aplicar o plano B de `docs/ARCHITECTURE.md`, seção 9, e registrar em `specs/001-nucleo/research.md`
- [ ] T042 Criar o script de 10 requisições simultâneas em `backend/scripts/measure_latency.py` e registrar em `specs/001-nucleo/research.md` o tempo no servidor, o tempo visto do Brasil e os tempos de senha e consulta da subida (RNF-02, RNF-13); se não couber, a decisão sobre o plano pago é sua
- [ ] T043 Conferir no Render qual valor de `X-Forwarded-For` é o IP real, com um cabeçalho forjado e registro temporário do seu próprio IP, removido em seguida, e registrar em `specs/001-nucleo/research.md` (SEC-23, usado na Fase 2)

## Phase 6: Fechamento

- [ ] T044 [P] Escrever em `README.md` como instalar e rodar, e preencher os comandos em `CLAUDE.md` e `specs/001-nucleo/quickstart.md`, só com comandos executados (RNF-09)
- [ ] T045 (você) Subir o projeto no seu computador seguindo apenas o `README.md`, sem Docker e sem custo, e anotar o que faltou em `specs/001-nucleo/research.md` (RNF-09, RNF-10)
- [ ] T046 Rodar `code-review` e `security-review`, corrigir achados graves e conferir a página em 360 e 1280 px, registrando o que não foi verificado em `specs/001-nucleo/research.md`
- [ ] T047 Atualizar o andamento em `README.md` e `docs/ROADMAP.md` e pedir a sua aprovação da demonstração

## Dependências

```text
Preparação → Banco e isolamento → Base da API → Base da interface → CI e publicação → Fechamento
```

- T001 antes de T002. T003 antes de T039.
- T009 antes de T010 a T015. T011 e T015 antes dos testes de integração passarem.
- T019 antes de T024 e T025. T025 antes de T027.
- T035 antes de T036, T037 e T040. T039 e T040 antes de T041. T041 antes de T042 e T043.

## Paralelismo

- T005, T006 e T008 depois de T004.
- T016, T017 e T018; depois T020 a T023.
- T033 e T034 depois de T032.

## Estratégia

1. **Primeiro marco**: T001 a T026, API local com isolamento provado.
2. **Segundo marco**: até T037, interface mínima e CI.
3. **Terceiro marco**: até T047, publicado e medido.

Cada marco pode ser demonstrado e é um bom ponto para você revisar.

## Fora desta fase

Contas e empresas (Fase 2), qualquer tabela de negócio, design das telas (Fase 1, pode correr em paralelo), fotos e portal.
