# ObraFlow

Sistema para empresas de obra e reforma: orçamento, obra, finanças, equipe e portal do cliente.

> Os documentos em `docs/` usam o nome **ObraFlux**. O nome final ainda será confirmado.

## Andamento

**Atualizado em 29/12/2026: segundo marco da Fase 0 pronto, com a página mínima, o CI e a publicação preparada. Nada foi publicado ainda e não há funcionalidades do produto.**

| Etapa | Situação |
|---|---|
| Documentos de planejamento | Corrigidos, com critérios de qualidade |
| Spec Kit 1.5.1 | Instalado |
| Constituição do projeto | Aprovada |
| Plano da versão 1 (`specs/001-nucleo`) | Aprovado |
| Tarefas (`tasks.md`) | Fase 0: 42 de 53 feitas |

### Versão 1 — núcleo

| Fase | Situação |
|---|---|
| 0. Fundação | Em andamento: API, página mínima e CI prontos; faltam as contas, a publicação e o seu computador |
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

O [plano](specs/001-nucleo/plan.md#critérios-de-qualidade) define critérios para tratamento de erros, segurança e velocidade. Os de erro e segurança da base têm teste, e o CI reprova segredo no repositório, dependência vulnerável, teste quebrado e SQL montado com texto. Velocidade ainda não foi medida no servidor de destino.

## Como rodar

Testado em Linux, e no CI. As instruções para um computador do zero são conferidas na T048 a T050.

É preciso ter [uv](https://docs.astral.sh/uv/), Node.js 24 (mínimo 22.22) e PostgreSQL 17. Copie `.env.example` para `.env` e troque as duas senhas: a de `postgres` é a do seu PostgreSQL, e a de `obraflux_app` você escolhe, sem caracteres especiais.

São dois terminais: um para a API e outro para a interface.

### API

Na pasta `backend`, instale as dependências:

```bash
uv sync
```

Crie os bancos de desenvolvimento e de teste:

```bash
uv run --env-file ../.env python -m scripts.setup_local_db
```

Suba a API (responde em <http://localhost:8000/api/v1/health>):

```bash
uv run --env-file ../.env uvicorn app.main:create_app --factory
```

### Interface

Na pasta `frontend`, instale as dependências:

```bash
npm ci
```

Suba a interface em <http://localhost:5173>:

```bash
npm run dev
```

### Testes

Na pasta `backend` (o teste da auditoria precisa de internet e das dependências da interface instaladas):

```bash
uv run --env-file ../.env pytest
```

Na pasta `frontend`:

```bash
npm test
```

Para o teste de ponta a ponta, compile antes:

```bash
npm run build
```

```bash
npx playwright install --with-deps chromium firefox webkit
```

```bash
npm run e2e
```

Depois de mudar uma rota, gere de novo os tipos da interface, na pasta `backend`:

```bash
uv run python -m scripts.export_openapi
```

## Documentação

Comece por [docs/README.md](docs/README.md). Fases em [docs/ROADMAP.md](docs/ROADMAP.md); plano atual em [specs/001-nucleo](specs/001-nucleo/plan.md).
