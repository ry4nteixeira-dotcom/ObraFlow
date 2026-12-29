# Constituição do ObraFlux

**Situação: proposta.** Reúne regras que você já declarou e regras propostas no planejamento. Passa a valer quando você aprovar.

## Core Principles

### I. Aprovação antes de implementar
Nenhum código de produto, dependência, configuração ou migração sem aprovação explícita da fase. Commit, push, pull request, deploy e instalação de scripts ou skills de terceiros também exigem autorização.

### II. Sem requisitos inventados
Toda entrega cita IDs de `docs/REQUIREMENTS.md`. O que não foi pedido entra como proposta marcada e só vale depois de aprovado. O que não se sabe é declarado como não informado.

### III. Isolamento entre empresas (inegociável)
Toda tabela de negócio tem `organization_id`, política de RLS, `GRANT` e chave estrangeira composta na mesma migração. A aplicação e os testes conectam como `obraflux_app`, nunca como dono do banco. A empresa vem da sessão, nunca da requisição.

### IV. Dinheiro exato e visibilidade por papel
`Decimal` no Python, `numeric` no banco e texto no JSON. O servidor calcula os totais. O papel `field` nunca recebe valores em resposta alguma, e o cliente final nunca recebe custo ou margem.

### V. Teste antes do código
Toda regra de negócio (RN) e todo controle de segurança (SEC) têm um teste que falhou antes de passar. Toda rota tem teste de isolamento e de permissão. Testes de integração usam PostgreSQL real.

### VI. Simplicidade: monólito modular
Uma API, um banco e um deploy. Sem microsserviços, fila, Redis ou Docker. Não há abstração para um único uso. Um módulo não importa os `models` de outro; somente `reports` lê todos.

### VII. Design aprovado, nunca inventado
Cor, espaço, tipografia e duração vêm de tokens. Telas-chave só são implementadas com design aprovado; as demais seguem um padrão aprovado e uma especificação curta. Se o Figma não puder ser lido, a limitação é informada e a referência é pedida.

### VIII. Gratuito até o piloto
Desenvolvimento e piloto usam serviços gratuitos, com uma exceção declarada: o domínio próprio para envio de e-mail. Antes do primeiro cliente pagante, a infraestrutura passa a ser paga.

## Restrições de tecnologia

React, TypeScript, Vite, Tailwind, TanStack Query e Base UI na interface. Python, FastAPI, SQLAlchemy síncrono, Alembic e psycopg na API. PostgreSQL no banco. As versões são fixadas em lockfile. Trocar uma peça da stack exige aprovação.

## Fluxo de trabalho e portões

1. Especificar, planejar e dividir em tarefas pelo Spec Kit, em `specs/`.
2. Analisar a coerência (`/speckit-analyze`) e resolver achados críticos.
3. Implementar somente a fase aprovada.
4. Revisar com `code-review` e `security-review`, e conferir as telas em 360 e 1280 px.
5. Informar o que não foi verificado e atualizar o andamento no `README.md`.

Nenhuma empresa real usa o produto antes do portão do piloto: backup restaurado em ensaio, termos e política publicados e `docs/SECURITY.md` conferido item a item.

## Governance

Esta constituição prevalece sobre skills e planos. Para detalhes, valem os documentos de `docs/`; em conflito, segurança e regras de negócio vêm primeiro. Alterar um princípio exige pedido explícito, registro do motivo e nova versão: MAJOR remove ou redefine princípio, MINOR acrescenta, PATCH esclarece. Toda revisão de fase confere o cumprimento.

**Version**: 0.1.0 | **Ratified**: TODO(RATIFICATION_DATE): aguarda sua aprovação | **Last Amended**: 2026-12-29
