# Quickstart: como validar o núcleo

Ainda não existe aplicação. Os comandos entram na Fase 0, depois de testados.

## Pré-requisitos

Git, Node.js 24, [uv](https://docs.astral.sh/uv/) e PostgreSQL 17 nativo (ou um branch no Neon). Sem Docker. Ver [ARCHITECTURE.md](../../docs/ARCHITECTURE.md), seção 8.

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

Fechar as diárias: nasce uma conta a pagar de R$ 600,00 e o comprometido **continua** 1.900,00. Cancelar e fechar de novo: mesmo resultado.

## Acessos que devem falhar

| Tentativa | Esperado |
|---|---|
| Empresa B pede a obra de A | Não encontrado |
| Usuário de campo pede o resultado | Sem permissão |
| Gestor gera parcelas | Sem permissão |
| Cliente lê a resposta do link público | Nenhum campo de custo |
| Concluir a obra antes do fechamento | Bloqueado |
