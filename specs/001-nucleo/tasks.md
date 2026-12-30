# Tasks: Núcleo da versão 1 · Fases 0 e 1

**Entrada**: [plan.md](plan.md), [spec.md](spec.md), [research.md](research.md), [data-model.md](data-model.md), [contracts/http-api.md](contracts/http-api.md), [quickstart.md](quickstart.md)

**Situação**: 48 de 53 feitas em 29/12/2026, com o primeiro deploy no ar. Faltam a T044 (conferir o cartão do R2), T049 a T051 (seu computador e medição) e a T053, que fecha a fase.

**Objetivo da fase**: projeto vazio rodando no seu computador, no CI e na internet ([ROADMAP](../../docs/ROADMAP.md), Fase 0). As próximas fases são acrescentadas aqui quando chegar a vez. A [Fase 1](#fase-1-direção-visual) está no fim, aprovada em 29/12/2026.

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
- [X] T040 Conferir, em um ramo descartável apagado em seguida, que o CI reprova um segredo falso, um teste quebrado e um SQL montado com texto (SEC-12, SEC-27), e registrar o resultado em `specs/001-nucleo/research.md`
- [X] T041 Criar o script que confere papel, tempos máximos e isolamento com uma tabela temporária, e apaga a tabela ao final, em `backend/scripts/check_environment.py` (SEC-02, SEC-03)
- [X] T042 Criar a publicação (mesmos testes, migração com o papel dono, `check_environment.py` pelo pooler do Neon, chamada do deploy no Render e espera até `/api/v1/health` mostrar o novo commit) em `.github/workflows/deploy.yml`, com os comandos de build e início em `render.yaml`, com a publicação automática do Render desligada
- [X] T043 Criar o script de 10 requisições simultâneas a `/api/v1/health` e `/api/v1/diag` em `backend/scripts/measure_latency.py` (RNF-02)
- [X] T044 (você) Criar as contas no Neon e no Render, ambas no leste dos EUA, conferir se o R2 pede cartão e anotar o resultado, sem segredos, em `specs/001-nucleo/research.md`
- [X] T045 (você) Criar no Neon o banco em PostgreSQL 17 e, no editor SQL, o papel de `backend/scripts/create_app_role.sql`, colocando a senha à mão; cadastrar `DATABASE_URL` e `MIGRATION_DATABASE_URL` nos segredos do GitHub e registrar, sem segredos, em `specs/001-nucleo/research.md`
- [X] T046 (você) Criar no Render o serviço apontando para `main`, com os comandos de `render.yaml`, e **desligar a publicação automática** (um primeiro build com erro é esperado, pois a `main` ainda não tem código); cadastrar as variáveis de `docs/ARCHITECTURE.md`, seção 10, e guardar o endereço de deploy (deploy hook) nos segredos do GitHub; registrar em `specs/001-nucleo/research.md`
- [X] T047 (você) Autorizar o pull request para `main`, fazer o primeiro deploy e conferir o resultado de `check_environment.py` e que no Render só o CI publica; se o Render não compilar a interface, aplicar o plano B de `docs/ARCHITECTURE.md`, seção 9, e registrar em `specs/001-nucleo/research.md`

## Phase 6: Seu computador, medição e fechamento

- [X] T048 Escrever em `README.md` como instalar e rodar, e preencher os comandos em `CLAUDE.md` e `specs/001-nucleo/quickstart.md`, só com comandos executados (RNF-09)
- [X] T049 (você) Informar o sistema operacional e a memória do computador e instalar Git, Node.js 24, uv e PostgreSQL 17 conforme `docs/ARCHITECTURE.md`, seção 8 (ou usar um branch no Neon); registrar em `specs/001-nucleo/research.md`
- [X] T050 (você) Subir o projeto seguindo apenas o `README.md`, sem Docker e sem custo, e anotar o que faltou em `specs/001-nucleo/research.md` (RNF-09, RNF-10)
- [X] T051 (você) Ligar `DIAG_ENABLED` no Render, rodar `measure_latency.py` do seu computador, chamar `/api/v1/diag` com um `X-Forwarded-For` forjado e **desligar em seguida**; registrar em `specs/001-nucleo/research.md` o tempo no servidor, o tempo visto do Brasil, os tempos da subida e qual valor é o IP real (RNF-02, RNF-13, SEC-23). O volume de teste só existe nas Fases 8 e 9; se o tempo já não couber, a decisão sobre o plano pago é sua
- [X] T052 Rodar `code-review` e `security-review`, corrigir achados graves e conferir a página em 360 e 1280 px, registrando o que não foi verificado em `specs/001-nucleo/research.md`
- [X] T053 Atualizar o andamento em `README.md` e `docs/ROADMAP.md` e pedir a sua aprovação da demonstração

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

# Fase 1: Direção visual

**Situação**: aprovada em 29/12/2026. Feitas: T054 a T066, T068, T071, T074, T077, T080, T083 e T084. A direção foi aprovada em 30/12/2026. **Dependem de você**: aprovar componentes e padrões (T067), escolher a versão de cada tela (T069, T075, T078, T081), aplicar o teste da Régua (T072) e aprovar a fase (T085).

**Objetivo e critérios**: [fase-1-design.md](fase-1-design.md). Sem código de produto. Os marcadores `[US2]`, `[US5]` e `[US6]` são as jornadas de [spec.md](spec.md). Nas telas, o papel do teste que vem antes é cumprido pelos critérios de aceitação, escritos antes do desenho.

## Marco 1: Direção

**Teste independente**: uma página de amostra mostra cores, tipos, espaços e a Régua em todos os casos.

- [X] T054 (você) Confirmar o nome do produto e onde desenhar (protótipos em HTML ou Figma Make); registrar em `specs/001-nucleo/fase-1-design.md` e, se mudar o processo, atualizar `docs/ROADMAP.md` e `docs/AI_WORKFLOW.md`
- [X] T055 Baixar a fonte Archivo, guardar a licença junto e conferir o `tnum`, em `docs/telas/prototipos/fonts/`
- [X] T056 Escrever os tokens de `docs/DESIGN_SYSTEM.md`, seções 3 a 5, e de `docs/MOTION_GUIDELINES.md`, seção 2, em `docs/telas/prototipos/tokens.css`, completando os que faltam (sobre, pressionado, desabilitado, situação, sombra e ícones), cada valor novo marcado como proposta
- [X] T057 Calcular o contraste de todo par de cores usado, inclusive os novos, e registrar em `docs/DESIGN_SYSTEM.md`, seção 3
- [X] T058 Criar a amostra em `docs/telas/prototipos/amostra.html`, com a Régua em: zero; atenção (40% e 59%); 100%; custo de 130% e de 400%; sem custo previsto; só progresso, para o campo, que nunca vê dinheiro (REQUIREMENTS §3); e 360 px (RN-26)
- [X] T059 (você) Aprovar ou pedir ajuste da direção, vendo a amostra no celular e no computador. 29/12/2026: primeiro ajuste pedido (seguir o modelo enviado); feito em `obra.html` e nos tokens. Segundo ajuste ("cara de IA"): tela refeita como cronograma de obra. Terceiro ajuste (redesenhar tudo): moldura azul, folha branca e a Régua como trena, em `obra.html` e `amostra.html`. Direção aprovada em 30/12/2026 ("Podemos avançar, siga o plano")

## Marco 2: Componentes e padrões (libera a Fase 2)

**Teste independente**: cada padrão mostra carregando, vazio, erro, sem permissão e conteúdo, só com tokens.

- [X] T060 Escrever os textos de ações, erros, vazios e confirmações em `docs/telas/textos.md` (REQUIREMENTS §5, RNF-11, RNF-12)
- [X] T061 Documentar os componentes e seus estados em `docs/telas/componentes.md`, com amostra em `docs/telas/prototipos/componentes.html` (RNF-04)
- [X] T062 Definir a navegação por largura e por papel, inclusive os quatro destinos da barra inferior, em `docs/telas/navegacao.md` e `docs/telas/prototipos/navegacao.html` (RNF-05)
- [X] T063 [P] Desenhar o padrão de lista em `docs/telas/padrao-lista.md` e `docs/telas/prototipos/padrao-lista.html`
- [X] T064 [P] Desenhar o padrão de formulário em `docs/telas/padrao-formulario.md` e `docs/telas/prototipos/padrao-formulario.html`
- [X] T065 [P] Desenhar o padrão de detalhe em `docs/telas/padrao-detalhe.md` e `docs/telas/prototipos/padrao-detalhe.html`
- [X] T066 [P] Desenhar o padrão de diálogo em `docs/telas/padrao-dialogo.md` e `docs/telas/prototipos/padrao-dialogo.html`
- [ ] T067 (você) Aprovar tokens, componentes, navegação e padrões; essas partes de `docs/DESIGN_SYSTEM.md` passam de proposta a regra

## Marco 3: Telas-chave e teste da Régua

**Teste independente**: cada tela é escolhida entre duas composições e ganha uma especificação sem valor inventado, no modelo de `docs/AI_WORKFLOW.md`, seção 3.

- [X] T068 [US6] Escrever critérios, estados e permissões e criar as duas composições do painel em `docs/telas/prototipos/painel-a.html` e `painel-b.html`, revisadas e conferidas (RF-21, RN-26, RN-38, RN-44)
- [X] T069 [US6] (você) Escolher e ajustar a composição do painel. **Escolhida a B, em 30/12/2026**
- [X] T070 [US6] Escrever a especificação em `docs/telas/painel.md`. Fechada com a versão B, em 30/12/2026
- [X] T071 [US6] Escrever o roteiro e a ficha do teste da Régua em `docs/telas/teste-regua.md`
- [x] T072 [US6] (você) Aplicar o teste a 5 pessoas do público e anotar as respostas em `docs/telas/teste-regua.md`, sem nome nem contato
- [ ] T073 [US6] Ajustar a Régua conforme o resultado; com menos de 3 de 5, propor outra ideia em `docs/DESIGN_SYSTEM.md`, seção 1
- [X] T074 [US2] Escrever critérios, estados e permissões e criar as duas composições da proposta pública, com impressão A4 e o momento do aceite, em `docs/telas/prototipos/proposta-a.html` e `proposta-b.html`, revisadas e conferidas (RF-09, RF-10, RN-06, RN-08, RN-09, RN-45)
- [X] T075 [US2] (você) Escolher e ajustar a composição da proposta. **Escolhida a B, em 30/12/2026**
- [X] T076 [US2] Escrever a especificação em `docs/telas/proposta-publica.md`, para a composição B
- [X] T077 [US2] Escrever critérios, estados e permissões e criar as duas composições do editor de orçamento em `docs/telas/prototipos/editor-a.html` e `editor-b.html`, revisadas e conferidas (RF-06, RF-23, RN-01 a RN-07, RN-28)
- [X] T078 [US2] (você) Escolher e ajustar a composição do editor. **Escolhida a B, em 30/12/2026**
- [X] T079 [US2] Escrever a especificação em `docs/telas/editor-orcamento.md`, para a composição B
- [X] T080 [US5] Escrever critérios, estados e permissões e criar as duas composições de "Hoje" em `docs/telas/prototipos/hoje-a.html` e `hoje-b.html`, revisadas e conferidas (RF-18, RF-39, RN-20, RN-41, RN-43)
- [X] T081 [US5] (você) Escolher e ajustar a composição de "Hoje". **Escolhida a B, em 30/12/2026**
- [X] T082 [US5] Escrever a especificação em `docs/telas/hoje.md`. Fechada com a versão B, em 30/12/2026

## Marco 4: Fechamento

- [X] T083 Revisar o conjunto: WCAG 2.2, 320, 360, 768 e 1280 px, teclado, movimento reduzido e conteúdo extremo; registrar o não verificado em `specs/001-nucleo/research.md` (RNF-04, RNF-05)
- [X] T084 Conferir que todo valor das especificações vem de um token e que todo RF e RN citado existe; registrar em `specs/001-nucleo/research.md`
- [ ] T085 Atualizar `docs/DESIGN_SYSTEM.md`, `docs/ROADMAP.md` e `README.md` e pedir a sua aprovação da fase

## Dependências da Fase 1

```text
Direção → Componentes e padrões → Telas-chave e teste da Régua → Fechamento
```

- A Fase 1 não depende das tarefas abertas da Fase 0.
- T054 antes de todas. T055 antes de T056. T056 antes de T057 e T058. T059 antes do marco 2.
- T060 e T061 antes de T063 a T066. T067 libera a Fase 2.
- Em cada tela: criar, escolher, especificar, nessa ordem. As telas seguem a ordem painel, proposta, editor e "Hoje".
- T068 antes de T071; T071 antes de T072; T072 antes de T073. O teste pode correr enquanto as outras telas são feitas.


# Fase 2: Identidade e empresas

**Situação**: autorizada em 30/12/2026 ("siga o plano e implemente o máximo que der"), no ramo `feat/fase-2-identidade`. Requisitos: RF-01 a RF-04. Critérios em [ROADMAP](../../docs/ROADMAP.md), Fase 2.

**Antes de publicar** (você): cadastrar `THROTTLE_KEY` no Render e definir `CLIENT_IP_HOPS` depois da medição da T051 (sem isso, todos os visitantes dividem o mesmo limite por IP, inclusive 5 cadastros por hora); para e-mails de verdade, o domínio e as variáveis `RESEND_API_KEY` e `EMAIL_FROM`. Sem isso, o site publicado não envia confirmação nem convite.

**Limites propostos** (SEC-06, SEC-22), a calibrar: entrar, 10 por conta e 30 por IP em 15 min; redefinir, 5 por conta e 10 por IP em 15 min; aceitar convite, 10 por IP em 15 min; cadastro, 5 por IP por hora; e-mails, 20 por empresa por dia.

- [X] T086 Migração `0002` com as tabelas de identidade, `audit_log`, políticas e permissões (DATABASE §5, §8 e §9; SEC-01, SEC-02)
- [X] T087 Configuração nova, origem obrigatória nos métodos que alteram dados e declaração de permissão em toda rota (SEC-07, SEC-09)
- [X] T088 Cadastro, entrada, saída e sessão (RF-01, RF-02; SEC-04, SEC-05, SEC-08, SEC-26)
- [X] T089 Limite de tentativas e IP do proxy (SEC-06, SEC-22, SEC-23)
- [X] T090 Confirmação de e-mail e senha nova, com envio após o commit (RF-01, RF-02; SEC-24, SEC-26)
- [X] T091 Empresa ativa e dados da empresa (RF-04)
- [X] T092 Pessoas, papéis e passagem de propriedade, com auditoria (REQUIREMENTS §3; SEC-17)
- [X] T093 Convites (RF-03; SEC-22)
- [X] T094 Isolamento e matriz de papéis em todas as rotas (RNF-01)
- [X] T095 Telas de conta: cadastrar, entrar, confirmar e-mail e senha nova
- [X] T096 Início, navegação, troca de empresa, pessoas, convites e dados da empresa
- [X] T097 Aceitar convite
- [X] T098 Rodar `code-review` e `security-review`, conferir em 360 e 1280 px, teclado e movimento reduzido
- [ ] T099 Atualizar documentação e `README.md` e pedir a sua aprovação da fase


# Fases 3 a 8: o núcleo

**Situação**: autorizadas juntas em 30/12/2026 ("faça o máximo até onde der, seguindo o roadmap"), sem publicar. Cada fase fica no próprio ramo, criado a partir do anterior, e termina com testes, revisão de segurança e este arquivo atualizado. O projeto é de **portfólio**: não haverá clientes reais, e só entram dados fictícios.

**Decidido com você em 30/12/2026**: composição B nas quatro telas-chave · telefone e e-mail da empresa na proposta · linha de assinatura só no papel · itens e etapas na ordem de criação · o encarregado registra até 7 dias para trás · seguir sem esperar o teste da Régua (T072), sabendo que ela pode ser redesenhada.

**Para decidir depois**: conta de demonstração, domínio e envio de e-mail de verdade.

**Antes de publicar** (você), além do que a Fase 2 já pede: cadastrar `PUBLIC_LINK_KEY` no Render, diferente da `THROTTLE_KEY`. Sem ela, a API não sobe.

## Fase 3: Clientes e orçamentos

Ramo `feat/fase-3-orcamentos`. RF-05 a RF-08 e RF-23; RN-01 a RN-07 e RN-28.

- [X] T100 Contas em `core/money.py`: arredondamento, markup, margem e limite, com os casos do cenário de referência em um arquivo que a tela também usa (RN-01 a RN-03, RN-28)
- [X] T101 Migração `0003`: `clients`, `budgets`, `budget_stages` e `budget_items`, com políticas, permissões e limites (DATABASE §6, §7 e §9)
- [X] T102 Clientes: cadastrar, buscar, editar, arquivar e desarquivar (RF-05)
- [X] T103 Orçamentos: criar, abrir, salvar inteiro com `lock_version`, excluir e listar (RF-06; RN-01, RN-02, RN-05, RN-07)
- [X] T104 Duplicar, revisar e enviar (RF-07, RF-08; RN-04 a RN-06)
- [X] T105 Isolamento, papéis, limites de entrada, consultas por requisição e edição simultânea (RNF-01, RNF-11, RNF-14)
- [X] T106 [P] Navegação por papel, com "Mais" no celular (navegacao.md)
- [X] T107 [P] Telas de clientes: lista, formulário e detalhe
- [X] T108 Lista de orçamentos e orçamento novo
- [X] T109 Editor, composição B: a divisa do preço, etapas que abrem e o painel do item (T079)
- [X] T110 Ponta a ponta do orçamento de referência, 40 itens só com o teclado, 320 a 1280 px e axe

## Fase 4: Proposta e aceite

Ramo `feat/fase-4-aceite`. RF-09, RF-10, RF-24 e RF-37; RN-06, RN-08 e RN-09; SEC-10, SEC-11, SEC-22 e SEC-24.

- [X] T111 Link público: chave própria, token derivado, só o hash no banco e função que traduz o token (SEC-10)
- [X] T112 Visão do cliente sem custo, markup nem margem, e decisão pelo link com limite de tentativas (RF-09, RF-10; RN-08)
- [X] T113 Decisão registrada pela equipe, com origem e auditoria (RF-10; SEC-17)
- [X] T114 E-mail da proposta e aviso da decisão, depois do commit, com reenvio do que falhar (RF-24, RF-37)
- [X] T115 Página pública, composição B, com impressão em A4 (T076)
- [X] T116 Na tela do orçamento enviado: copiar link, mandar por e-mail, registrar decisão e reenviar aviso
- [X] T117 Ponta a ponta do aceite pelo celular, vencida, substituída, decisão dupla e textos gigantes

## Fase 5: Obras e alterações

Ramo `feat/fase-5-obras`. RF-11 a RF-14, RF-26, RF-38 e RF-39; RN-10 a RN-12, RN-14, RN-31, RN-38, RN-43 e RN-45.

- [X] T118 Migração `0005`: `projects`, `project_stages`, `project_members`, `change_requests` e as colunas de aditivo
- [X] T119 Iniciar obra do orçamento, uma vez só, e cadastrar obra em andamento (RF-11, RF-12)
- [X] T120 Etapas, prazos, progresso e situações (RF-13; RN-12, RN-14, RN-43)
- [X] T121 Aditivo e supressão, aplicados na mesma transação do aceite (RF-14, RF-38; RN-10, RN-11, RN-45)
- [X] T122 Alterações pedidas e acesso de campo por obra, sem valores (RF-26, RF-39; SEC-09)
- [X] T123 Régua em React, lista de obras e visão geral da obra
- [X] T124 Telas de etapas, aditivos, alterações pedidas, acesso de campo e obra nova
- [X] T125 Concorrência, isolamento, papéis e ponta a ponta do aceite até a obra

## Fase 6: Financeiro e fluxo de caixa

Ramo `feat/fase-6-financeiro`. RF-15, RF-16, RF-22 (lançamentos), RF-27 e RF-36; RN-15 a RN-19, RN-32, RN-37, RN-40 e RN-42; SEC-16 e SEC-17.

- [X] T126 Migração `0006`: `finance_entries` e o grupo de parcelas do orçamento
- [X] T127 Lançar, parcelar, editar, dar baixa, estornar, cancelar e dividir (RF-15, RF-16)
- [X] T128 Parcelas do orçamento aprovado e saldo inicial do caixa (RF-36, RF-27)
- [X] T129 Fluxo de caixa realizado e previsto (RF-27; RN-32, RN-37, RN-42)
- [X] T130 CSV de lançamentos, sem fórmula escondida (RF-22; SEC-16)
- [X] T131 Telas: contas a pagar e a receber, lançamento, caixa e lançamentos da obra
- [X] T132 Concorrência, papéis (gestor só vê contas a pagar de obra), isolamento e ponta a ponta

## Fase 7: Equipe e diárias

Ramo `feat/fase-7-equipe`. RF-17 a RF-19, RF-22 (diárias) e RF-29; RN-13, RN-20 a RN-22, RN-35, RN-41 e RN-43.

- [X] T133 Migração `0007`: `workers`, `project_workers` e `work_logs`
- [X] T134 Profissionais e atribuição às obras (RF-17, RF-29)
- [X] T135 Diárias em lote, com limite por obra e dia, e correção (RF-18; RN-20, RN-41, RN-43)
- [X] T136 Fechamento com prévia, tudo ou nada, e bloqueio de obra com diária aberta (RF-19; RN-13, RN-21)
- [X] T137 Hoje, composição B, com a trena que se puxa (T082)
- [X] T138 Telas: profissionais, diárias da obra e fechamento; CSV de diárias
- [X] T139 Campo não recebe valor em nenhuma resposta, concorrência, rede caindo e ponta a ponta

## Fase 8: Resultado e painel

Ramo `feat/fase-8-resultado`. RF-20 a RF-22; RN-23 a RN-27, RN-33, RN-38 e RN-44; RNF-02 e RNF-14.

- [X] T140 Resultado da obra, com cada parcela da conta (RF-20; RN-23 a RN-27, RN-33)
- [X] T141 Painel na ordem da RN-44 e caixa dos próximos 30 dias (RF-21)
- [X] T142 CSV de clientes e de orçamentos (RF-22)
- [X] T143 Painel, composição B, com a ordem pela margem (T070)
- [X] T144 Resultado na tela da obra, com cada número levando aos lançamentos
- [X] T145 Cenário de referência inteiro, da proposta à supressão, na API e no navegador
- [X] T146 Carga com 200 obras e 20 mil lançamentos, com `backend/scripts/measure_volume.py`; números em `research.md` (RNF-02, RNF-13)
- [ ] T147 Revisão final de código e de segurança, documentação e pedido da sua aprovação

## Fase 9 — Portão do piloto (começada em 30/12/2026, a seu pedido)

- [x] T148 Cópia diária, cifrada e conferida do banco, guardada no GitHub (SEC-14, RNF-06): primeira execução verde em 30/12/2026, com 22 tabelas recuperadas
- [x] T149 (você) Cadastrar `BACKUP_PASSPHRASE` e guardar a senha fora do GitHub
- [ ] T150 Ensaiar a troca para um banco recuperado, antes do piloto (RNF-06): ensaiada no computador por teste automatizado em 30/12/2026; falta no Neon e no Render
- [x] T151 Exclusão a pedido e encerramento de empresa, ensaiados no banco de teste (SEC-20): `backend/scripts/privacy.py`
- [x] T152 Conferência de `docs/SECURITY.md` item a item e tentativa de cruzar empresas: [resultado](../../docs/CONFERENCIA_SEGURANCA.md)
- [x] T153 Segunda etapa na entrada, opcional, com códigos de recuperação (SEC-28)
- [x] T154 Vigia do site publicado e aviso opcional de erro por e-mail (Fase 9)
- [x] T155 Cabeçalhos `Referrer-Policy`, `Permissions-Policy` e `Cross-Origin-Opener-Policy` (SEC-13)
- [ ] T156 Termos e política de privacidade revisados por advogado e publicados (rascunhos em `docs/`)
