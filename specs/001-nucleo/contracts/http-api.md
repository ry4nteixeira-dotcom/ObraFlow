# Contratos HTTP: operações sensíveis

Rotas e convenções estão em [API.md](../../../docs/API.md). Aqui ficam os formatos onde um erro custa dinheiro ou vaza dado. O OpenAPI gerado será o contrato exato.

Dinheiro é texto decimal. Erros seguem `problem+json`.

## POST /budgets/{id}/receivables (RF-36)

Papéis: proprietário e administrador.

```json
{ "count": 3, "first_due_on": "2027-01-10" }
```

`201`:

```json
{ "installment_group": "uuid", "entries": [
  { "installment_no": 1, "amount": "2733.34", "due_on": "2027-01-10" },
  { "installment_no": 2, "amount": "2733.33", "due_on": "2027-02-10" },
  { "installment_no": 3, "amount": "2733.33", "due_on": "2027-03-10" } ] }
```

| Situação | Resposta |
|---|---|
| Orçamento não aprovado ou sem obra | `409 budget_not_ready` |
| Parcelas já geradas | `409 already_generated` |
| `count` fora de 1 a 60 | `422` |

Vencimento em dia inexistente no mês usa o último dia do mês.

## POST /public/budgets/{token}/decision (RF-10)

```json
{ "decision": "approved", "name": "Nome de quem decide", "note": null, "revision": 1 }
```

`200` devolve a visão do cliente. Nunca há campo de custo, markup ou margem.

| Situação | Resposta |
|---|---|
| Token inexistente ou revogado | `404` |
| Vencido ou já decidido | `409` |
| Revisão diferente da atual | `409 stale_version` |
| Muitas tentativas | `429` |

## PATCH /organization/cash-opening (RF-27)

Papéis: proprietário e administrador. `{ "balance": "5000.00", "date": "2027-01-01" }`. Vai para a auditoria.

## GET /finance/cash-flow?from=&to=&group=week|month (RF-27)

```json
{ "opening": { "balance": "5000.00", "date": "2027-01-01" },
  "periods": [ { "start": "2027-01-01",
    "realized_in": "2733.34", "realized_out": "1300.00",
    "expected_in": "0.00", "expected_out": "0.00",
    "balance": "6433.34" } ],
  "overdue": { "in": "0.00", "out": "0.00" } }
```

Sem saldo inicial, `opening` e `balance` são `null`.

## POST /work-logs/closing (RF-19)

```json
{ "work_log_ids": ["uuid"], "due_on": "2027-01-08" }
```

Qualquer ID alterado ou já fechado: `409` e nada é gravado.

## GET /projects/{id}/result (RF-20)

```json
{ "contracted": "8200.00", "planned_cost": "6200.00", "committed": "1900.00",
  "paid": "1300.00", "received": "2733.34", "open_work_logs": "600.00",
  "planned_margin": "24.39", "projected_margin": "24.39",
  "realized_profit": "1433.34",
  "stages": [ { "id": "uuid", "planned_cost": "3200.00", "committed": "1900.00",
    "progress": 40, "attention": ["cost_ahead"], "overdue": false } ],
  "unstaged_cost": "0.00", "progress_updated_at": "2027-01-05T12:00:00Z" }
```

Gestor recebe tudo, menos `received` e `realized_profit`, que dependem de contas a receber.
