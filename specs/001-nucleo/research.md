# Research: núcleo da versão 1

Consultas feitas em 2026-12-29 nos registros do npm e do PyPI. A instalação conjunta foi feita no mesmo dia (T004).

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

**Limite:** são as exigências que cada pacote declara. A instalação conjunta foi conferida abaixo.

### Instalação conjunta (T004, 2026-12-29, Linux na sessão na nuvem)

| Parte | Instalado | Conferido |
|---|---|---|
| API | Python 3.13.18; fastapi 0.170.2, starlette 1.11.2, pydantic 2.14.4, sqlalchemy 2.1.10, alembic 1.20.1, psycopg 3.3.11, argon2-cffi 25.1.0, uvicorn 0.58.0 | importação e `pip-audit` sem vulnerabilidades |
| Interface | Node 22.24.0; typescript 5.9.3, vite 8.4.6, react 19.3.1, react-router 8.5.5, tailwindcss 4.3.5, zod 4.6.7, vitest 5.1.2, eslint 10.17.0 | `tsc`, `vite build`, um teste com jsdom, `eslint` e `npm audit` sem vulnerabilidades |

Nenhuma incompatibilidade. Versões exatas em `backend/uv.lock` e `frontend/package-lock.json`.

Além do listado nas tarefas, entraram os complementos sem os quais as peças pedidas não funcionam: `psycopg[binary]`, `react-dom`, `@vitejs/plugin-react`, `@tailwindcss/vite`, `jsdom`, `@testing-library/dom` e `user-event`, `@axe-core/playwright`, `@eslint/js`, `typescript-eslint` e os tipos de React e Node.

**Não conferido:** Node 24 (a sessão tem a 22.24, que atende o mínimo), Windows e macOS.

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

## Qualidade: segurança, erros e velocidade

### Servidor gratuito e metas de tempo
- **Decision**: manter o Render Free no plano e medir já na Fase 0.
- **Rationale**: a [documentação do Render](https://render.com/docs/free) informa 0,1 CPU e 512 MB; o plano pago de entrada tem 0,5 CPU por US$ 7 ao mês ([preços](https://render.com/pricing), consultados em 29/12/2026).
- **Alternatives considered**: pagar desde o início (contraria o princípio VIII); afrouxar as metas sem medir.

### Cálculo de senha
- **Decision**: Argon2id com 19 MiB, 2 iterações e paralelismo 1; no máximo 4 ao mesmo tempo.
- **Rationale**: é o mínimo do [guia da OWASP](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html) e limita a memória gasta em 512 MB.
- **Alternatives considered**: parâmetros maiores (lentos demais em 0,1 CPU).

### Tempos máximos no papel do banco
- **Decision**: `statement_timeout`, `lock_timeout` e `idle_in_transaction_session_timeout` definidos no papel `obraflux_app`.
- **Rationale**: valem para toda conexão da aplicação, sem depender de cada rota lembrar.
- **Alternatives considered**: definir por requisição (um comando a mais e fácil de esquecer).

### Menos escrita por requisição
- **Decision**: `sessions.last_seen_at` é atualizado no máximo a cada 5 minutos.
- **Rationale**: evita uma gravação em toda leitura, sem efeito na expiração de 7 dias.
- **Alternatives considered**: atualizar sempre.

### Teste de carga
- **Decision**: script próprio com `httpx` e dados semeados.
- **Rationale**: não acrescenta ferramenta.
- **Alternatives considered**: k6 ou Locust, se o script não bastar.

### Versão do banco
- **Decision**: PostgreSQL 17 no Neon, no CI e no computador local.
- **Rationale**: os documentos divergiam entre 16 e 17; testar numa versão e publicar em outra esconde diferenças.
- **Alternatives considered**: "16 ou superior" (deixa cada ambiente diferente). A sessão na nuvem tem a 16; o CI é a referência.

### Rota de medição
- **Decision**: `/api/v1/diag`, desligada por padrão.
- **Rationale**: o Render gratuito não roda comandos avulsos, e `/health` não consulta o banco, então não mede uma rota real.
- **Alternatives considered**: medir só na subida (sem requisições simultâneas); registrar o IP em log (dado pessoal).

## Primeiro marco (T001 a T025, 2026-12-29)

Implementado e testado na sessão na nuvem, com Linux e PostgreSQL 16.

Escolhas feitas durante a implementação:

| Escolha | Motivo | Se estiver errada |
|---|---|---|
| `httpx` mantido; o aviso do Starlette que sugere `httpx2` foi silenciado | `httpx2` é uma dependência nova, ainda não aprovada | Uma versão futura do Starlette pode exigir a troca |
| Comandos preparados desligados no psycopg | O pooler do Neon pode não aceitá-los | Perde-se um pouco de velocidade |
| Versão em `/health` vem de `RENDER_GIT_COMMIT` | Variável que o Render define; não verificado | A publicação não reconhece o novo commit (T042) |
| `/diag` só existe quando ligada | Desligada, é um `404` de verdade | Nenhum custo |
| Caractere nulo no endereço responde `422` | SEC-21 | Nenhum custo |
| `/docs` fora de produção sai sem CSP | A página usa script externo | Só afeta o desenvolvimento |
| Resposta de erro traz no máximo 20 campos, com até 100 caracteres cada | Um pedido de 200 KB gerava 4,4 MB de resposta | O formulário mostra só os 20 primeiros erros |
| Corpo ilegível responde `422` (antes `400`) | O contrato não prevê `400` | Nenhum custo |

Menores, deixados para depois:

- `setup_local_db` confere o endereço da URL, mas não um `?host=` na consulta.
- Não há tempo máximo para um corpo enviado muito devagar.
- Senha com caractere especial precisa ser codificada na URL do `.env`.

Para a T042: iniciar o Uvicorn com `--no-server-header`. O limite de 4 cálculos de senha simultâneos (SEC-26) é da Fase 2.

**Não verificado:** PostgreSQL 17, Windows, macOS, o pooler do Neon e o Render.

## Segundo marco (T026 a T043, 2026-12-29)

O CI no GitHub passou com PostgreSQL 17.12, Node 24.22.3 e Chromium, Firefox e WebKit. Primeira página: 80,1 KB de JavaScript comprimido, para um limite de 200 KB.

### O CI reprova o que deve (T040)

Três defeitos plantados de uma vez no ramo descartável `tmp/t040-verificacao-ci` (commit `9b0c2af`):

| Defeito | Quem reprovou |
|---|---|
| Segredo falso, gerado na hora | gitleaks, regra `generic-api-key` |
| Teste que afirma `1 + 1 == 3` | pytest |
| Consulta montada com texto | Ruff, regra S608 |

A varredura olha o histórico de **todos os ramos**: enquanto o ramo descartável existir, todos os ramos são reprovados. O proxy da sessão recusou apagá-lo (HTTP 403).

### Escolhas feitas durante a implementação

| Escolha | Motivo | Se estiver errada |
|---|---|---|
| A página usa só o estilo padrão do navegador | Não há design aprovado (constituição VII) | Fica crua até a Fase 1 |
| A tela mostra os 7 primeiros caracteres da versão | Um commit inteiro quase estoura 320 px | Nenhum custo |
| Sem repetição automática; consulta mesmo quando o navegador se diz offline | Repetir somaria prazos de 90 s; pausar deixaria "Carregando" para sempre | A pessoa toca em "Tentar de novo" |
| A API serve a interface por código próprio, não por `app.frontend()` do FastAPI | O embutido daria a página para um endereço desconhecido de `/api` aberto no navegador | Cerca de 30 linhas a manter |
| Em produção a API não sobe sem a interface compilada | Sem isso o site ficaria em branco com a saúde em dia | Um build quebrado mantém a versão anterior no ar |
| Auditoria Python reprova qualquer falha que já tenha correção | O `pip-audit` não informa a gravidade; é mais estrito que a SEC-15 | Uma falha leve bloqueia até atualizar ou registrar exceção com motivo |
| "KB" da conferência de tamanho são 1000 bytes | Igual ao que o Vite mostra | Limite 2,4% mais apertado |
| O CI instala o PostgreSQL 17 no executor, sem Docker | Decisão D-10 | Cerca de 40 s a mais por bloco |
| O CI roda a cada push, menos na `main`, que passa pelo `deploy.yml` | Não rodar duas vezes | Gasta cerca de 8 minutos da cota do GitHub Actions por push |
| No Render, o `uv` é instalado pelo comando de build | O `uv.lock` fica em `backend/`, e o Render só o detecta na raiz | O build falha no primeiro deploy (T047) |

### Para as tarefas com as suas contas (T044 a T047)

| Onde | Nome | Conteúdo |
|---|---|---|
| Segredo no GitHub | `DATABASE_URL` | Papel `obraflux_app`, pelo pooler do Neon |
| Segredo no GitHub | `MIGRATION_DATABASE_URL` | Papel dono, conexão direta |
| Segredo no GitHub | `RENDER_DEPLOY_HOOK` | Endereço de deploy do Render |
| Variável no GitHub | `APP_URL` | Endereço público do site |
| Variável no Render | `APP_ORIGIN` | O mesmo endereço, com `https` |
| Variável no Render | `DATABASE_URL` | O mesmo valor do segredo |

A documentação do Render não abre nesta sessão. O que o `render.yaml` supõe (`autoDeployTrigger`, o parâmetro `ref` do endereço de deploy, Node no ambiente Python) veio de resultados de busca e se confirma no primeiro deploy.

Menores, deixados para depois:

- Depois de "Tentar de novo", o foco do teclado volta para o início da página.
- `measure_latency` com número de rodadas inválido mostra um erro técnico.
- Publicar de novo o mesmo commit é dado como concluído antes de o novo deploy terminar.
- `check_environment` interrompido à força pode deixar uma tabela `env_check_*` no banco.
- A página não tem ícone (depende do design).

**Não verificado:** Render, Neon e o `deploy.yml`, que só roda na `main`; Windows e macOS; leitor de tela e celular de verdade.

## Terceiro marco, parte sem contas (T048 e T052, 2026-12-29)

### Instalação do zero (T048)

Clone limpo em Linux, com um PostgreSQL 16 recém-criado em outra porta, seguindo o `README.md`.

- **Defeito encontrado e corrigido:** um PostgreSQL configurado sem idioma nasce em `SQL_ASCII`. Os bancos herdavam isso e o preparo parava com um `TypeError` do SQLAlchemy. O script agora cria os bancos em UTF8 e recusa, com mensagem, um banco já existente em outra codificação.
- Senha do `postgres` com `@`, `#`, `:` e `/` funciona escrita em código de URL.
- `npx playwright install` não foi executado aqui; só no CI.

### Revisões (T052)

`code-review` (nível alto) e `security-review`, feitas pelo próprio autor, sem segundo revisor. **Nenhum achado grave.** A de segurança não encontrou falha alta nem média; os scripts de terceiros em `.specify/` ficaram de fora.

Achados menores, deixados para depois:

- Safari anterior ao 17.4 não consegue falar com o servidor (`AbortSignal.any`). Está fora da RNF-07, que pede as duas últimas versões.
- `/health` e `/diag` não declaram `public`; a marcação nasce com as permissões, na Fase 2.
- Os itens já listados no segundo marco.

Corrigidos antes da primeira publicação, com teste que falhou antes: um `RENDER_DEPLOY_HOOK` sem `https://` aparecia com a chave no rastro de erro, uma resposta de saúde cortada durante a troca de versão encerrava a publicação como falha, e um `APP_URL` digitado errado fazia a publicação esperar 15 minutos e culpar o log do Render.

A página foi vista em 360 e 1280 px, com sucesso e erro. Teclado e movimento reduzido são cobertos pelo teste de ponta a ponta.

**Não verificado:** Windows, macOS, Render, Neon, `deploy.yml`, leitor de tela e celular de verdade.

## Primeira ida à `main` (2026-12-29)

O pull request 1 foi mesclado (`b2b75f3`), com a sua autorização para lançar. O `deploy.yml` rodou pela primeira vez: o CI chamado por ele funcionou (API 176, interface 24, ponta a ponta 42), o job de segredos reprovou pelo segredo falso do ramo `tmp/t040-verificacao-ci` e o job **Migrar, conferir e publicar** foi pulado. **Nada foi publicado.**

Para publicar: apagar o ramo descartável, fazer a T045 e a T046 e, na aba Actions, mandar rodar de novo todos os jobs da execução **Publicar**. O `render.yaml` já está na `main` e descreve o serviço.

## Primeiro deploy (2026-12-29)

Contas no Neon e no Render criadas, ambas no leste dos EUA (N. Virginia e Virginia). Papel `obraflux_app` criado pelo editor SQL e segredos e variável cadastrados no GitHub. O serviço nasceu do `render.yaml` (Blueprint), e o Render compilou a interface: o plano B não foi necessário. O `deploy.yml` passou inteiro, com a conferência de papel, tempos máximos e isolamento pelo pooler, e o site respondeu à saúde no commit `b2b75f3`.

Problemas no caminho:

- Valores recusados na subida (`DATABASE_URL` e `APP_ORIGIN` digitados errados).
- Senha trocada no Neon sem as aspas, e depois refeita.
- Um deploy disparado pela troca de variável ficou 18 minutos sem abrir a porta e falhou, sem erro no log. Causa não identificada; a tentativa seguinte ficou Live.
- A espera do `deploy.py` compara só o commit: republicar o mesmo commit passa mesmo que a versão antiga ainda responda.

O banco é PostgreSQL 17.12 (`show server_version`). Falta conferir se ativar o R2 pede cartão.

## Computador de desenvolvimento (2026-12-29)

Windows, 6 GB de RAM. Usar o PostgreSQL 17 nativo (opção A de `docs/ARCHITECTURE.md`, seção 8). Programas ainda não instalados.

### Onde paramos para rodar no computador

**Resolvido em 29/12/2026**: ver a seção seguinte. O caminho foi um branch `dev` no Neon (opção B) em vez do PostgreSQL nativo. O branch copia tabelas, papéis e senhas do principal, sem mexer no banco do site. Os passos:

1. No Neon, criar o branch `dev` e copiar o endereço em **Connect**.
2. Clonar o repositório (`git clone -b feat/fase-0-fundacao`), copiar `.env.example` para `.env` e preencher `DATABASE_URL` (`obraflux_app`) e `MIGRATION_DATABASE_URL` (`neondb_owner`) com esse endereço. O `.env` não vai para o repositório.
3. Em `backend`: `uv sync` e `uv run --env-file ../.env uvicorn app.main:create_app --factory`.

Não usar `scripts.setup_local_db`, que só aceita banco local.

## Computador, medição e fechamento (T044, T049 a T051, 29/12/2026)

**No seu computador** (Windows 10, 6 GB): API e interface subiram com o banco num ramo `dev` do Neon, sem PostgreSQL instalado. A página mostrou "Servidor no ar". Os testes automáticos não foram rodados no Windows.

O que faltou ou atrapalhou (T050):

- O `README.md` não ensinava a opção do Neon (acrescentada).
- Clicar dentro do Prompt de Comando pausa o programa ("Selecionar" no título) até apertar Enter.
- Ao colar o endereço, sobrou o fim da linha antiga no `.env`, e a API recusou o `sslmode`.
- O `uv` avisou `failed to parse environment file`; a API subiu mesmo assim. Causa não identificada.

**Medição no Render** (do seu computador, 30 requisições por rota, 10 por vez, todas `200`):

| Rota | Aquecimento | p50 | p95 | Máximo |
|---|---|---|---|---|
| `/api/v1/health` | 986 ms | 251 ms | **720 ms** | 731 ms |
| `/api/v1/diag` (com banco) | 187 ms | 263 ms | **592 ms** | 648 ms |

- As duas passam da meta de p95 de 400 ms (RNF-02). Decidir sobre plano pago fica em aberto, com nova medição quando houver rotas reais.
- No log, o `health` sem carga leva cerca de 1 ms dentro da aplicação. Isso sugere que o tempo está na rede e na hospedagem; sob 10 requisições juntas não foi medido.
- Na subida: cálculo de senha 130,9 ms; consulta ao banco 5,4 ms.
- **IP real (SEC-23):** com um `X-Forwarded-For` forjado, chegaram 4 endereços, e o seu foi o 2º, depois do falso. Logo `CLIENT_IP_HOPS=3`.
- A `/diag` foi desligada em seguida e conferida (`404`). O `CLIENT_IP_HOPS` foi cadastrado por você e ainda não foi exercitado.

**R2:** a ativação pede cartão. Nada foi ativado. Antes do backup (Fase 9), decidir entre cadastrar o cartão ou outro armazenamento.

**Aprovação:** você aprovou a Fase 0 em 29/12/2026.

## Fase 8: carga (T146)

Medido em 30/12/2026 no ambiente de desenvolvimento (4 núcleos, API e banco na mesma máquina), com 200 obras, 20 mil lançamentos e 2.400 diárias numa empresa só, 100 requisições por rota, 10 por vez:

| Leitura | p50 | p95 |
|---|---|---|
| Painel (160 obras em andamento) | 239 ms | 324 ms |
| Lista de obras | 134 ms | 200 ms |
| Resultado de uma obra | 96 ms | 107 ms |
| Contas em aberto | 92 ms | 107 ms |
| Busca nas contas | 256 ms | 285 ms |
| Fluxo de caixa do ano | 110 ms | 122 ms |
| Folha do dia | 91 ms | 106 ms |

- Todas dentro da meta de 400 ms (RNF-02). Na primeira medição o painel deu 465 ms; ele carregava objetos inteiros e mandava a lista de obras de volta ao banco. Corrigido, com o mesmo resultado.
- RNF-13: entrar, p95 de 70 ms (4 por vez, porque o limite de tentativas recusa mais); planilha com 20 mil linhas, 2,6 s (meta de 5 s); fechar 500 diárias, 0,2 s (meta de 2 s).
- **Isto não vale para o servidor gratuito**, que tem 0,1 CPU e já passava da meta sem nenhuma conta para fazer. Medir lá depois de publicar.

## Pendências que só a Fase 0 resolvia

| Pendência | Resposta |
|---|---|
| Render compila o frontend no ambiente Python? | Sim; o site está no ar |
| RLS com o pooler do Neon | Conferido a cada publicação por `check_environment.py` |
| Instalação do PostgreSQL no seu computador | Trocada por um branch no Neon |
| Ativar o R2 pede cartão? | Sim. Armazenamento do backup a decidir antes da Fase 9 |
| As metas de tempo cabem em 0,1 CPU? | A de 400 ms, não: p95 de 720 e 592 ms. Plano pago em aberto |
| Qual valor de `X-Forwarded-For` é confiável no Render? | O terceiro de trás para frente: `CLIENT_IP_HOPS=3` |
| Os tempos máximos do papel valem pelo pooler do Neon? | Conferido a cada publicação por `check_environment.py` |

## Fase 2: o que foi decidido e o que falta conferir (30/12/2026)

- **Estilo**: a interface importa as folhas de `docs/telas/prototipos/`, fonte única dos padrões.
- **Sem Tailwind nem Base UI**: nenhum foi instalado; `<dialog>` e `popover` atenderam. A stack oficial ainda os cita.
- **Convite**: a consulta passou a `POST /public/invitations`, para o token não entrar em log de acesso.
- **Revisões**: a `code-review` achou quatro falhas (limite furado por pedidos simultâneos, convite dado como enviado, links de senha antigos válidos e token no caminho), todas corrigidas com teste. A análise de segurança do ramo foi feita sem subagentes e não achou outra falha explorável.
- **Corrigido depois (30/12/2026)**: com a página rolada, a tela seguinte abria no meio. Agora começa do topo, e voltar devolve o lugar em que a pessoa estava.
- **Em aberto, para decidir**: convites feitos por um administrador continuam válidos depois que ele é removido. Eles aparecem em "Convites esperando" e podem ser cancelados.
- **Não verificado**: Firefox e WebKit (só o CI roda), leitor de tela, envio real pela Resend, `CLIENT_IP_HOPS` no Render e o site publicado.

## Fase 1: telas-chave e movimento (30/12/2026)

Conferência das oito composições (T083 e T084), em cada situação do seletor "Situações":

| O que | Como | Resultado |
|---|---|---|
| WCAG 2.2 AA | axe em 172 combinações de tela, situação e largura (320 e 1280 px), com movimento reduzido | Nenhum problema. Corrigidos no caminho: lista de dados do editor malformada e alvo coberto pela barra |
| Larguras | 320, 360, 768 e 1280 px | Sem rolagem lateral, inclusive com nome de 160 caracteres e R$ 999.999.999,99 |
| Teclado | Orçamento montado só com ele; painel, diálogo e trena com setas e Esc | Funciona, e o foco volta a quem abriu |
| Toque | Puxar a trena com o dedo; rolar por cima dela | Puxa de 5 em 5; rolar não muda o valor |
| Contas do editor | Cenário de referência | 6.200,00 de custo, 8.200,00 de total, 24,39% de margem; 30% de markup vira 23,08% |
| Papel | A4, com 4 e com 72 itens | Sem etapa cortada nem título sozinho |
| Dado proibido | Busca no documento inteiro | A proposta não tem custo, markup, margem nem lucro; "Hoje" não tem dinheiro |
| Valores | Busca de cor, duração e curva fora de `tokens.css`; requisitos citados; links | Nenhum valor solto, 44 requisitos citados existem, nenhum link quebrado |
| Troca de tela | 18 idas entre páginas, 4 vezes cada, em Chromium | Todas se movem, com a página nova inteira. Antes, uma em cada dez era cancelada e quase todas começavam pela metade |
| Navegadores | Testes de ponta a ponta no CI, em Chromium, Firefox e WebKit | Passaram nos três (`a79d9f0`). Antes, o CI apontou três falhas, corrigidas: duas no teste, que media a tela no meio de uma animação, e uma na trena, cujo texto do custo surgia apagado |

Decisões tomadas sem você, para confirmar:

- A versão **A** é a sugerida nas quatro telas; os motivos estão em cada especificação.
- A abertura da trena, a troca de tela e a ordenação passaram a se mover, a seu pedido de "animações simples, mas que fazem o site parecer caro".
- O telefone, o e-mail da empresa e a linha de assinatura no papel entraram na proposta sem requisito escrito.
- A visão geral da obra ganhou a barra inferior azul e a ordem de destinos de `navegacao.md`.

**Não verificado:** leitor de tela, celular de verdade (dedo com luva, sol, internet ruim), fluidez em aparelho intermediário, digitação com 500 itens num computador comum e alto contraste do Windows.


## Revisão de código das Fases 3 a 8 (T147, parcial em 30/12/2026)

Corrigidos com teste: contrato negativo ao baixar o valor-base; obra com mais de 50 etapas travada; 500 ao mover conta de obra; aviso com valor indo para quem virou Campo; supressão recusada sem explicação; marcas perdidas na tela Hoje (ao salvar, ao recarregar a lista e à meia-noite); e-mail longo empurrando a tela.

**Ainda por corrigir:**

1. `EditorPage.tsx`: o diálogo de envio mostra o e-mail do cliente anterior quando o cliente foi trocado e não salvo.
2. `Results.tsx` (`SearchBox`): o texto da busca volta ao anterior e perde letras em celular lento.
3. Formulários que abrem com dado velho do cache (`EntryFormPage`, `CrewPage`, `WorkerFormPage`, `ClientFormPage`); dividir conta não invalida a original.
4. `AppLayout.tsx`: trocar de empresa ou sair com algo por salvar perde o trabalho sem perguntar.
5. `WorkerFormPage.tsx`: "Valor do dia" vazio vira R$ 0,00 sem aviso.
6. `EditorPage.tsx`: excluir rascunho alterado pergunta "Salvar antes de sair?" sobre o que já foi excluído.
7. `BalanceChart.tsx`: a tela do caixa quebra ao trocar o período com o ponteiro sobre o gráfico.

A revisão de segurança (`security-review`) das Fases 3 a 8 ainda não foi feita.
