# Quickstart: como validar o núcleo

Na Fase 0 só existe a base (API, página mínima e banco). O cenário de referência abaixo passa a valer conforme as fases do produto forem feitas.

## Pré-requisitos

Git, Node.js 24, [uv](https://docs.astral.sh/uv/) e PostgreSQL 17 nativo (ou um branch no Neon). Sem Docker. Ver [ARCHITECTURE.md](../../docs/ARCHITECTURE.md), seção 8.

## Validar a base (Fase 0)

Instalação e configuração em [RODAR.md](../../docs/RODAR.md). Comandos executados em 29/12/2026:

| O que confere | Pasta | Comando | Esperado |
|---|---|---|---|
| Bancos e papel restrito | `backend` | `uv run --env-file ../.env python -m scripts.setup_local_db` | `Banco pronto` duas vezes |
| Papel, tempos máximos e isolamento | `backend` | `uv run --env-file ../.env python -m scripts.check_environment` | `Ambiente conferido` |
| API | `backend` | `uv run --env-file ../.env pytest` | tudo passa |
| Interface | `frontend` | `npm test` | tudo passa |
| Tamanho do JavaScript | `frontend` | `npm run build` e `npm run size` | abaixo de 200 KB |
| Jornada no navegador | `frontend` | `npm run e2e` | tudo passa |

## Cenário de referência

Calculado à mão; serve de teste automático e de conferência sua.

### 1. Orçamento

Margem desejada de 25% → markup de **33,33%**.

| Etapa | Item | Custo | Preço |
|---|---|---:|---:|
| A | 100 un de material a R$ 12,00 | 1.200,00 | 1.599,96 |
| A | 10 diárias a R$ 200,00 | 2.000,00 | 2.666,60 |
| B | 50 m² de material a R$ 40,00 | 2.000,00 | 2.666,60 |
| B | 4 diárias a R$ 250,00 | 1.000,00 | 1.333,30 |
| **Total** | | **6.200,00** | **8.266,46** |

Margem efetiva: **25,00%**. Com desconto de R$ 66,46: total **8.200,00**, margem **24,39%**.

### 2. Aceite e obra

Enviar, abrir o link sem login e aceitar. Iniciar a obra duas vezes: deve existir **uma** obra, com custo previsto de 3.200,00 em A e 3.000,00 em B.

### 3. Parcelas

Informar saldo inicial de R$ 5.000,00.


Gerar 3 parcelas: **2.733,34 · 2.733,33 · 2.733,33**. Gerar de novo: recusado.

### 4. Execução

- Lançar material de R$ 1.300,00 na etapa A e dar baixa.
- Registrar 3 diárias de R$ 200,00 na etapa A, sem fechar.
- Informar progresso de 40% em A e 0% em B.
- Receber a primeira parcela.

### 5. Resultado esperado

| Indicador | Valor |
|---|---:|
| Contratado | 8.200,00 |
| Comprometido | 1.900,00 |
| Progresso da obra | 20,65% (exibição arredondada: 21%) |
| Etapa A: previsto já comprometido | 59,38%, contra 40% de progresso → **pede atenção** |
| Margem prevista e projetada | 24,39% |
| Lucro realizado | 1.433,34 |

### 6. Fechamento

Antes de fechar, o fluxo de caixa mostra saldo de **6.433,34**, saldo previsto após a 3ª parcela de **11.900,00** e **600,00** em diárias em aberto.

Fechar as diárias: nasce uma conta a pagar de R$ 600,00 e o comprometido **continua** 1.900,00. O saldo previsto passa a **11.300,00**. Cancelar e fechar de novo: mesmo resultado.

### 7. Supressão

Suprimir 20 m² de material a R$ 40,00 da etapa B, com a mesma margem, e aceitar.

| Indicador | Valor |
|---|---:|
| Valor suprimido | 1.066,64 |
| Contratado | 7.133,36 |
| Custo previsto | 5.400,00 (B: 2.200,00) |
| Margem prevista | 24,30% |
| Progresso da obra | 23,70% |
| Parcelado a mais que o contrato | 1.066,64 |

## Acessos que devem falhar

| Tentativa | Esperado |
|---|---|
| Empresa B pede a obra de A | Não encontrado |
| Usuário de campo pede o resultado | Sem permissão |
| Gestor gera parcelas | Sem permissão |
| Cliente lê a resposta do link público | Nenhum campo de custo |
| Concluir a obra antes do fechamento | Bloqueado |
| Aceitar aditivo de obra cancelada | Recusado |
| Na mesma obra e data: 1 diária em A, meia em B e mais meia sem etapa | A terceira é recusada: passaria de 1,5 |

## Falhas que devem ser tratadas

| Tentativa | Esperado |
|---|---|
| Nome com 10 mil caracteres no link público | Recusado no campo; nada gravado |
| Quantidade que faz o total passar de 999.999.999,99 | `422`, sem erro 500 |
| Corpo de 2 MB | `413` |
| Clicar duas vezes em salvar, ou repetir após queda de rede | Um só registro |
| Errar a senha muitas vezes forjando outro IP no cabeçalho | Bloqueado do mesmo jeito |
| Pedir redefinição com cabeçalho `Host` falso | O link do e-mail usa o endereço oficial |
| Forçar um erro no ambiente publicado | Só o código do erro, sem detalhe interno |
| Abrir a lista de obras com 200 obras | Mesmo número de consultas que com 1 |
