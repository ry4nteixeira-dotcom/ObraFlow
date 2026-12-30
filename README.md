# ObraFlow

Sistema para empresas de obra e reforma: orçamento, obra, finanças, equipe e portal do cliente.

> O nome do produto é **ObraFlux**; o repositório se chama ObraFlow.

## Andamento

**Atualizado em 30/12/2026: as Fases 0 e 2 a 8 estão publicadas em <https://obraflux.onrender.com>. A landing (Fase 14) está em <https://obraflow.ry4nteixeira.workers.dev>.**

| Etapa | Situação |
|---|---|
| Documentos de planejamento | Corrigidos, com critérios de qualidade |
| Spec Kit 1.5.1 | Instalado |
| Constituição do projeto | Aprovada |
| Plano da versão 1 (`specs/001-nucleo`) | Aprovado |
| Tarefas (`tasks.md`) | Fase 0: 53 de 53 · Fase 1: 24 de 32 · Fase 2: 13 de 14 · Fases 3 a 8: publicadas |

### Versão 1 — núcleo

| Fase | Situação |
|---|---|
| 0. Fundação | Concluída e aprovada em 29/12/2026. Publicada, testada no seu computador e medida (o p95 passou da meta de 400 ms) |
| 1. Direção visual | Direção aprovada e composição B escolhida nas quatro telas-chave ([índice](docs/telas/prototipos/index.html)). O [teste da Régua](docs/telas/teste-regua.md) passou (5 de 5); falta a sua aprovação |
| 2. Identidade e empresas | Publicada em 30/12/2026; falta a sua aprovação |
| 3. Clientes e orçamentos | Publicada em 30/12/2026; falta a sua aprovação |
| 4. Proposta e aceite | Publicada em 30/12/2026; falta a sua aprovação |
| 5. Obras e alterações | Publicada em 30/12/2026; falta a sua aprovação |
| 6. Financeiro e fluxo de caixa | Publicada em 30/12/2026; falta a sua aprovação |
| 7. Equipe e diárias | Publicada em 30/12/2026; falta a sua aprovação |
| 8. Resultado e painel | Publicada em 30/12/2026; falta a sua aprovação |
| 9. Portão do piloto | Em andamento: cópia diária do banco ligada e conferida em 30/12/2026 ([BACKUP.md](docs/BACKUP.md)) e exclusão de dados a pedido escrita ([PRIVACIDADE.md](docs/PRIVACIDADE.md)); segurança conferida item a item ([resultado](docs/CONFERENCIA_SEGURANCA.md)); segunda etapa opcional na entrada e vigia do site |

### Versão 2

| Fase | Situação |
|---|---|
| 10. Fotos | Não iniciada |
| 11. Atividades e produtividade | Não iniciada |
| 12. Relatórios | Não iniciada |
| 13. Portal do cliente | Não iniciada |
| 14. Landing | Primeira versão em `landing/`, aprovada e publicada em 30/12/2026. Abertura e animações refeitas e aprovadas em 30/12/2026, no ramo, sem publicar |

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

O [plano](specs/001-nucleo/plan.md#critérios-de-qualidade) define critérios para tratamento de erros, segurança e velocidade. Os de erro e segurança da base têm teste, e o CI reprova segredo no repositório, dependência vulnerável, teste quebrado e SQL montado com texto. No servidor de destino, 95% das respostas saem em até 720 ms, acima da meta de 400 ms; a decisão sobre plano pago está em aberto.

## Como rodar

Os passos abaixo foram repetidos em 29/12/2026 num clone limpo em Linux, com um PostgreSQL 16 recém-criado. No CI rodam com PostgreSQL 17. Em 29/12/2026 a API e a interface também subiram no Windows 10, com o banco no Neon. **Os testes não foram rodados no Windows, e o macOS não foi testado.**

### 1. Programas necessários

Instale [Git](https://git-scm.com/downloads), [uv](https://docs.astral.sh/uv/getting-started/installation/) (ele baixa o Python certo), [Node.js 24](https://nodejs.org/) (mínimo 22.22) e [PostgreSQL 17](https://www.postgresql.org/download/). Sem Docker e sem conta paga. Opções por sistema em [ARCHITECTURE.md](docs/ARCHITECTURE.md), seção 8.

### 2. Baixar e configurar

```bash
git clone https://github.com/ry4nteixeira-dotcom/ObraFlow.git
```

```bash
cd ObraFlow
```

```bash
cp .env.example .env
```

Abra o `.env` e troque as duas senhas:

- a de `postgres` é a que você definiu ao instalar o PostgreSQL. Se ela tiver símbolos, escreva-os em código de URL: `@` vira `%40`, `#` vira `%23`, `:` vira `%3A` e `/` vira `%2F`;
- a de `obraflux_app` você escolhe agora. Use só letras e números.

**Sem PostgreSQL na máquina:** crie um ramo `dev` no Neon e use em `DATABASE_URL` o usuário `obraflux_app` com o endereço desse ramo (com `-pooler`). A linha termina em `sslmode=require`, sem sobras do exemplo. Pule o preparo do banco local, pois `scripts.setup_local_db` só aceita banco local. No Prompt de Comando do Windows, se a janela mostrar "Selecionar", aperte Enter.

### 3. API

Na pasta `backend`, instale as dependências:

```bash
uv sync
```

Crie os bancos de desenvolvimento e de teste (pode repetir sem perder dados):

```bash
uv run --env-file ../.env python -m scripts.setup_local_db
```

Suba a API e deixe este terminal aberto:

```bash
uv run --env-file ../.env uvicorn app.main:create_app --factory
```

Ela responde em <http://localhost:8000/api/v1/health>.

### 4. Interface

Em outro terminal, na pasta `frontend`:

```bash
npm ci
```

```bash
npm run dev
```

Abra <http://localhost:5173>. A página deve mostrar que o servidor respondeu.

### Testes e conferências

Na pasta `backend` (o teste da auditoria precisa de internet e da interface já instalada):

```bash
uv run --env-file ../.env pytest
```

```bash
uv run ruff check .
```

```bash
uv run ruff format --check .
```

```bash
uv run mypy
```

Na pasta `frontend`:

```bash
npm test
```

```bash
npm run lint
```

```bash
npm run format:check
```

```bash
npm run typecheck
```

O teste de ponta a ponta usa a interface compilada. Na primeira vez, instale os navegadores (este comando foi executado só no CI):

```bash
npx playwright install --with-deps chromium firefox webkit
```

```bash
npm run build
```

```bash
npm run e2e
```

### Depois de mudar o código

Mudou uma rota: gere de novo os tipos da interface, na pasta `backend`:

```bash
uv run python -m scripts.export_openapi
```

Chegou uma migração nova: aplique, na pasta `backend`:

```bash
uv run --env-file ../.env alembic upgrade head
```

## Documentação

Comece por [docs/README.md](docs/README.md). Fases em [docs/ROADMAP.md](docs/ROADMAP.md); plano atual em [specs/001-nucleo](specs/001-nucleo/plan.md).
