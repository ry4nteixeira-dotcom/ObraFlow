# Tasks: Núcleo da versão 1 · Fase 0 (Fundação)

**Entrada**: [plan.md](plan.md), [spec.md](spec.md), [research.md](research.md), [data-model.md](data-model.md), [contracts/http-api.md](contracts/http-api.md), [quickstart.md](quickstart.md)

**Situação**: 44 de 53 feitas em 29/12/2026, já na `main` (pull request 1). Da T047, o pull request está feito; falta o primeiro deploy. Na T040 falta apagar o ramo descartável no GitHub (a sessão não tem permissão). T044 a T047 e T049 a T051 dependem das suas contas e do seu computador. A T053 fecha a fase depois delas.

**Objetivo da fase**: projeto vazio rodando no seu computador, no CI e na internet ([ROADMAP](../../docs/ROADMAP.md), Fase 0). As próximas fases são acrescentadas aqui quando chegar a vez.

## Como ler

- `[P]`: pode ser feita em paralelo com outras `[P]` do mesmo bloco.
- **(você)**: precisa da sua conta, do seu computador ou da sua autorização.
- Não há marcador `[US]`: a Fase 0 é fundação e não entrega jornada de usuário.
- Onde há teste, ele vem antes e precisa falhar (constituição, princípio V).
- "Phase" aqui é um bloco dentro da Fase 0 do roadmap.

## O que autorizar a fase inclui

- **Instalar as dependências** listadas nas tarefas T002, T003 e T039.
- **Fazer commit e push** no ramo de implementação e no ramo descartável da T040, necessários para o CI rodar.
- **Não inclui** pull request, publicação, criação de contas nem contratação: cada um pede sua autorização própria.

A implementação pode começar na sessão na nuvem, sem esperar o seu computador. Ela tem PostgreSQL 16; o CI, com PostgreSQL 17, é a referência.

## Phase 1: Preparação

- [X] T001 Criar o ramo de implementação a partir de `docs/planejamento-mvp` e criar `.gitignore` e `.env.example` com as variáveis de `docs/ARCHITECTURE.md`, seção 10, usadas nesta fase (SEC-12)
- [X] T002 [P] Criar o projeto Python em `backend/pyproject.toml` e `backend/uv.lock`, com Python 3.13, FastAPI, Uvicorn, Pydantic 2, SQLAlchemy 2.1, Alembic, psycopg 3 e argon2-cffi; para desenvolvimento, pytest, httpx, mypy, pip-audit e Ruff com a regra S608 (SEC-27)
- [X] T003 [P] Criar o projeto web em `frontend/package.json`, `frontend/package-lock.json`, `frontend/tsconfig.json`, `frontend/eslint.config.js` e `frontend/vite.config.ts`, com TypeScript 5.9.3, `engines` de Node 22.22 ou superior e proxy de `/api`; React 19, Vite 8, Tailwind 4, TanStack Query 5, React Router 8, React Hook Form, Zod 4, Base UI e openapi-fetch; para desenvolvimento, openapi-typescript, Vitest, Testing Library, Playwright, axe, ESLint e Prettier
- [X] T004 Conferir que a instalação conjunta funciona e registrar versões e incompatibilidades em `specs/001-nucleo/research.md`
- [X] T005 [P] Criar `CLAUDE.md` a partir de `docs/CLAUDE.proposed.md`, sem o conteúdo da seção de comandos até eles serem testados

## Phase 2: Banco e isolamento

**Teste independente**: a API sobe com o papel restrito e se recusa a subir com o papel dono.

- [X] T006 Criar o script do papel `obraflux_app`, com permissões e tempos máximos de `docs/DATABASE.md`, seção 3, e senha recebida por parâmetro, em `backend/scripts/create_app_role.sql` (RNF-12)
- [X] T007 Criar a primeira migração, apenas com `current_org_id()` e `current_user_id()` de `docs/DATABASE.md`, seção 4, em `backend/alembic/env.py` e `backend/alembic/versions/0001_context.py`, usando `MIGRATION_DATABASE_URL`
- [X] T008 Criar o script que monta os bancos locais de desenvolvimento e de teste (cria o banco, roda `create_app_role.sql` e as migrações), que funcione em Windows, macOS e Linux, em `backend/scripts/setup_local_db.py`, e executá-lo no ambiente da implementação
- [X] T009 Criar a preparação dos testes, com conexões separadas de dono e aplicação, garantindo que os testes rodem como `obraflux_app`, em `backend/tests/conftest.py`
- [X] T010 Escrever teste que confere os três tempos máximos na conexão da aplicação, em `backend/tests/integration/test_timeouts.py` (RNF-12)
- [X] T011 Escrever os testes de recusa de papel superusuário, com `BYPASSRLS`, dono de tabela ou membro do dono, em `backend/tests/integration/test_role_guard.py` (SEC-03)
- [X] T012 Escrever o teste de catálogo que falha quando uma tabela com `organization_id` não tem RLS e política, provando a falha com uma tabela temporária, em `backend/tests/integration/test_rls_catalog.py` (SEC-02)
- [X] T013 Criar conexão, sessão, aplicação do contexto no início de cada transação e a verificação de papel na subida, em `backend/app/core/db.py` (SEC-03; `docs/ARCHITECTURE.md`, seção 6)

## Phase 3: Base da API

**Teste independente**: pedidos inválidos recebem a resposta de `contracts/http-api.md`, "Falhas comuns a todas as rotas", sem detalhe interno.

- [X] T014 [P] Escrever testes de configuração ausente ou inválida impedindo a subida, em `backend/tests/unit/test_config.py`
- [X] T015 [P] Escrever testes de `422`, `413` com corpo de 2 MB (com e sem `Content-Length`), caractere nulo, campo desconhecido, texto acima do máximo padrão, `409 busy`, `503` e `500` só com `request_id`, e de que o log traz o modelo da rota em vez do caminho, usando rotas criadas apenas no teste, em `backend/tests/integration/test_errors.py` (RNF-11, RNF-12, SEC-11, SEC-21, SEC-25)
- [X] T016 [P] Escrever testes de CSP, HSTS, `frame-ancestors`, `nosniff`, `Cache-Control: no-store` na API, compressão, ausência de CORS, `/docs` e `/openapi.json` desligados em produção e da rota de medição (`404` quando desligada; ligada, só os campos de `contracts/http-api.md`), em `backend/tests/integration/test_headers.py` (SEC-13, SEC-25, RNF-15)
- [X] T017 [P] Escrever teste que confere que a senha é guardada em Argon2id com 19 MiB, 2 iterações e paralelismo 1, e que senha errada não confere, em `backend/tests/unit/test_security.py` (SEC-05)
- [X] T018 Ler e validar as variáveis de ambiente, com `DIAG_ENABLED` desligada por padrão, em `backend/app/core/config.py`
- [X] T019 [P] Criar o modelo base de entrada, que rejeita campo desconhecido e caractere nulo e limita todo texto a 5000 caracteres quando o campo não define o seu, em `backend/app/core/schemas.py` (SEC-21; `data-model.md`, "Limites de entrada")
- [X] T020 [P] Criar os erros `problem+json` e a tradução de erros do banco em `backend/app/core/errors.py` (RNF-11, RNF-12)
- [X] T021 [P] Criar logs em JSON com `request_id`, modelo da rota, status e duração, sem o log de acesso do Uvicorn, que registra o caminho cru, em `backend/app/core/logging.py` (SEC-11)
- [X] T022 [P] Criar o Argon2id com os parâmetros de SEC-05 em `backend/app/core/security.py`
- [X] T023 Criar o limite de corpo, os cabeçalhos e a compressão em `backend/app/core/middleware.py` (SEC-13, SEC-21, SEC-25, RNF-15)
- [X] T024 Montar a aplicação em `backend/app/main.py`, com `GET /api/v1/health` (sem consultar o banco, para não impedir o Neon de suspender) e a rota de medição `GET /api/v1/diag`, ambas como em `contracts/http-api.md`, registrando na subida a duração de um cálculo de senha e de uma consulta
- [X] T025 Criar os pacotes vazios dos módulos da versão 1 em `backend/app/modules/` e o teste de fronteiras de `docs/ARCHITECTURE.md`, seção 5, provando que ele reprova uma importação proibida, em `backend/tests/unit/test_boundaries.py`

## Phase 4: Base da interface

**Teste independente**: a página mínima mostra carregando, sucesso e erro com nova tentativa.

- [X] T026 Gerar o cliente da API a partir do OpenAPI com `backend/scripts/export_openapi.py`, gravando em `frontend/src/lib/api/schema.d.ts`
- [X] T027 Escrever testes dos estados carregando, sucesso e erro com nova tentativa, do aviso após 5 s, da desistência após 90 s e da tela geral de erro, em `frontend/src/app/App.test.tsx` (RNF-12, RNF-15)
- [X] T028 Escrever teste que roda o ESLint sobre um trecho com HTML bruto (`dangerouslySetInnerHTML` e `innerHTML`) e espera reprovação, em `frontend/src/lint.test.ts` (SEC-13)
- [X] T029 Criar a regra `no-restricted-syntax` que proíbe HTML bruto, sem dependência nova, em `frontend/eslint.config.js` (SEC-13)
- [X] T030 Criar o cliente HTTP com tempo máximo de 90 s em `frontend/src/lib/api/client.ts` (RNF-12)
- [X] T031 Criar a página mínima, com os estados carregando, sucesso e erro com nova tentativa, o aviso de que o servidor pode estar acordando após 5 s, `lang="pt-BR"` e tela geral de erro, sem cor, espaço ou fonte inventados, em `frontend/index.html`, `frontend/src/app/App.tsx` e `frontend/src/app/ErrorBoundary.tsx` (constituição VII, RNF-08, RNF-15)
- [X] T032 Escrever testes de cache dos arquivos e de rota inexistente, em `backend/tests/integration/test_static.py` (RNF-15)
- [X] T033 Servir a interface compilada pela API em `backend/app/core/static.py`: arquivos com hash com `Cache-Control: public, max-age=31536000, immutable`, `index.html` com `no-cache` e rota desconhecida de `/api` como `404`
- [X] T034 [P] Criar a conferência do JavaScript inicial, que falha acima de 200 KB comprimidos, provando a falha com um limite menor, em `frontend/scripts/check-bundle-size.mjs` (RNF-15)
- [X] T035 [P] Criar o teste de ponta a ponta com axe nos três navegadores, em 320, 360, 768 e 1280 px, com teclado e movimento reduzido, em `frontend/e2e/smoke.spec.ts` (RNF-04, RNF-05, RNF-07)

## Phase 5: CI e publicação

**Teste independente**: uma alteração em `main` chega à internet só pelo CI aprovado; uma falha de teste impede a publicação.

- [X] T036 Escrever teste que roda a auditoria sobre arquivos de exemplo com uma versão de vulnerabilidade publicada, sem instalá-la, e espera reprovação nos dois ecossistemas, em `backend/tests/integration/test_audit_gate.py` e `backend/tests/fixtures/audit/` (SEC-15)
- [X] T037 Criar o portão de auditoria (`pip-audit` e `npm audit --audit-level=high`), com exceção só com motivo escrito, em `backend/scripts/audit.py` (SEC-15)
- [X] T038 Criar o CI com PostgreSQL 17 do executor, papel restrito, migração, testes, Ruff, mypy, ESLint, build, tamanho do JavaScript, ponta a ponta e cliente da API sem diferença, em `.github/workflows/ci.yml`, com ações de terceiros fixadas por commit
- [X] T039 Acrescentar ao CI a varredura de segredos (gitleaks em versão fixa) e o portão de auditoria, que bloqueiam a entrega, em `.github/workflows/ci.yml` (SEC-12, SEC-15)
- [ ] T040 Conferir, em um ramo descartável apagado em seguida, que o CI reprova um segredo falso, um teste quebrado e um SQL montado com texto (SEC-12, SEC-27), e registrar o resultado em `specs/001-nucleo/research.md`
- [X] T041 Criar o script que confere papel, tempos máximos e isolamento com uma tabela temporária, e apaga a tabela ao final, em `backend/scripts/check_environment.py` (SEC-02, SEC-03)
- [X] T042 Criar a publicação (mesmos testes, migração com o papel dono, `check_environment.py` pelo pooler do Neon, chamada do deploy no Render e espera até `/api/v1/health` mostrar o novo commit) em `.github/workflows/deploy.yml`, com os comandos de build e início em `render.yaml`, com a publicação automática do Render desligada
- [X] T043 Criar o script de 10 requisições simultâneas a `/api/v1/health` e `/api/v1/diag` em `backend/scripts/measure_latency.py` (RNF-02)
- [ ] T044 (você) Criar as contas no Neon e no Render, ambas no leste dos EUA, conferir se o R2 pede cartão e anotar o resultado, sem segredos, em `specs/001-nucleo/research.md`
- [ ] T045 (você) Criar no Neon o banco em PostgreSQL 17 e, no editor SQL, o papel de `backend/scripts/create_app_role.sql`, colocando a senha à mão; cadastrar `DATABASE_URL` e `MIGRATION_DATABASE_URL` nos segredos do GitHub e registrar, sem segredos, em `specs/001-nucleo/research.md`
- [ ] T046 (você) Criar no Render o serviço apontando para `main`, com os comandos de `render.yaml`, e **desligar a publicação automática** (um primeiro build com erro é esperado, pois a `main` ainda não tem código); cadastrar as variáveis de `docs/ARCHITECTURE.md`, seção 10, e guardar o endereço de deploy (deploy hook) nos segredos do GitHub; registrar em `specs/001-nucleo/research.md`
- [ ] T047 (você) Autorizar o pull request para `main`, fazer o primeiro deploy e conferir o resultado de `check_environment.py` e que no Render só o CI publica; se o Render não compilar a interface, aplicar o plano B de `docs/ARCHITECTURE.md`, seção 9, e registrar em `specs/001-nucleo/research.md`

## Phase 6: Seu computador, medição e fechamento

- [X] T048 Escrever em `README.md` como instalar e rodar, e preencher os comandos em `CLAUDE.md` e `specs/001-nucleo/quickstart.md`, só com comandos executados (RNF-09)
- [ ] T049 (você) Informar o sistema operacional e a memória do computador e instalar Git, Node.js 24, uv e PostgreSQL 17 conforme `docs/ARCHITECTURE.md`, seção 8 (ou usar um branch no Neon); registrar em `specs/001-nucleo/research.md`
- [ ] T050 (você) Subir o projeto seguindo apenas o `README.md`, sem Docker e sem custo, e anotar o que faltou em `specs/001-nucleo/research.md` (RNF-09, RNF-10)
- [ ] T051 (você) Ligar `DIAG_ENABLED` no Render, rodar `measure_latency.py` do seu computador, chamar `/api/v1/diag` com um `X-Forwarded-For` forjado e **desligar em seguida**; registrar em `specs/001-nucleo/research.md` o tempo no servidor, o tempo visto do Brasil, os tempos da subida e qual valor é o IP real (RNF-02, RNF-13, SEC-23). O volume de teste só existe nas Fases 8 e 9; se o tempo já não couber, a decisão sobre o plano pago é sua
- [X] T052 Rodar `code-review` e `security-review`, corrigir achados graves e conferir a página em 360 e 1280 px, registrando o que não foi verificado em `specs/001-nucleo/research.md`
- [ ] T053 Atualizar o andamento em `README.md` e `docs/ROADMAP.md` e pedir a sua aprovação da demonstração

## Dependências

```text
Preparação → Banco e isolamento → Base da API → Base da interface → CI e publicação → Seu computador e fechamento
```

- Nada até a T043 depende de contas suas nem do seu computador.
- T006 e T007 antes de T008; T008 e T009 antes de T010 a T013.
- T018 antes de T023 e T024. T024 antes de T026.
- T028 antes de T029. T036 antes de T037; T037 e T038 antes de T039; T039 antes de T040.
- T041 antes de T042. T044 antes de T045 e T046. T042 antes de T046. T045 e T046 antes de T047.
- T047 antes de T051. T048 antes de T049 e T050. T043 e T049 antes de T051.

## Paralelismo

- T002, T003 e T005 depois de T001.
- T014 a T017; depois T019 a T022.
- T034 e T035 depois de T033.

## Estratégia

1. **Primeiro marco**: T001 a T025, API local com isolamento provado.
2. **Segundo marco**: até T043, interface mínima, CI e publicação preparada, tudo sem contas suas.
3. **Terceiro marco**: até T053, publicado, medido e no seu computador.

Cada marco pode ser demonstrado e é um bom ponto para você revisar.

## Fora desta fase

Contas de usuário e empresas (Fase 2), qualquer tabela de negócio, design das telas (Fase 1, pode correr em paralelo), fotos e portal.
