# Contratos HTTP: operações sensíveis

Rotas e convenções estão em [API.md](../../../docs/API.md). Aqui ficam os formatos onde um erro custa dinheiro ou vaza dado. O OpenAPI gerado será o contrato exato.

Dinheiro é texto decimal. Erros seguem `problem+json`.

## Falhas comuns a todas as rotas

| Situação | Resposta |
|---|---|
| Campo ausente, tipo errado, fora do limite ou com caractere nulo | `422`, com `errors[].field` |
| Valor calculado acima do máximo | `422 amount_too_large` |
| Corpo acima de 1 MB | `413 payload_too_large` |
| Registro travado por outra ação há mais de 3 s | `409 busy`; pode tentar de novo |
| Banco indisponível ou consulta acima de 5 s | `503 unavailable` |
| Muitas tentativas · cota de e-mail da empresa | `429 too_many_attempts` · `429 email_quota` |
| Qualquer outro erro | `500 internal_error`, só com `request_id` |

Depois de uma falha de rede, a tela repete a criação com o mesmo `id` e trata `409 already_exists` como sucesso.

## Rotas de operação (Fase 0)

`GET /health` é pública e não consulta o banco: `{ "status": "ok", "version": "<commit>" }`.

`GET /diag` é pública **só** com `DIAG_ENABLED` ligada; desligada, responde `404`. Faz uma consulta ao banco e devolve ao próprio chamador o que chegou dele, para descobrir qual valor é o IP real (SEC-23): `{ "status": "ok", "client": "…", "x_forwarded_for": "…" }`. Nada disso vai para o log.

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
| Orçamento não aprovado, sem obra ou supressão | `409 budget_not_ready` |
| Há parcela não cancelada do grupo anterior | `409 already_generated` |
| `count` fora de 1 a 60 | `422` |

Vencimento em dia inexistente no mês usa o último dia do mês.

## POST /public/budgets/decision (RF-10)

```json
{ "token": "…", "decision": "approved", "name": "Nome de quem decide", "note": null, "revision": 1 }
```

`200` devolve a visão do cliente. Nunca há campo de custo, markup ou margem.

| Situação | Resposta |
|---|---|
| Token inexistente ou revogado | `404 invalid_token` |
| Vencido · já decidido · substituído | `409 budget_expired` · `budget_decided` · `budget_superseded` |
| Obra concluída ou cancelada | `409 project_closed` |
| Supressão maior que o previsto ou o contratado | `409 suppression_exceeds` |
| Revisão diferente da atual | `409 stale_version` |
| Muitas tentativas | `429` |

As recusas `project_closed` e `suppression_exceeds` valem também para `POST /budgets/{id}/decision`.

## POST /invitations/accept (RF-03)

Sem conta: `{ "token": "…", "name": "Nome", "password": "…" }`. Com sessão do mesmo e-mail: `{ "token": "…" }`. `201` devolve a sessão já na empresa.

| Situação | Resposta |
|---|---|
| Convite inexistente, usado, revogado ou vencido | `404` |
| Conta existente sem sessão | `409 login_required` |
| Sessão de outro e-mail | `403` |

## POST /projects/{id}/addenda (RF-14, RF-38)

`{ "kind": "addition" | "suppression", "title": "…", "change_request_id": null }` cria um rascunho. Em supressão, cada etapa enviada no `PUT /budgets/{id}` leva `target_stage_id`. Obra concluída ou cancelada: `409 project_closed`.

## POST /budgets/{id}/notify-decision (RF-37)

Reenvia o aviso. Só para decisão externa ainda não avisada; caso contrário `409 nothing_to_notify`.

## POST /budgets/{id}/send-email (RF-24)

`202`: o envio roda depois da resposta. Quando o e-mail sai, `email_sent_at` do orçamento muda; se não sair, a data não muda e a tela oferece copiar o link. `409 budget_not_open` fora da espera por resposta, `409 client_without_email` e `429 email_quota`.

## POST /finance/entries/{id}/split (RF-16)

`{ "new_id": "uuid", "amount": "100.00", "due_on": "2027-02-10" }`. O valor vai para o novo lançamento e sai do original. Repetir o mesmo `new_id`: `409 already_exists`.

## PATCH /organization/cash-opening (RF-27)

Papéis: proprietário e administrador. `{ "balance": "5000.00", "date": "2027-01-01" }`. O saldo pode ser negativo; a data vai até hoje. Vai para a auditoria.

## GET /finance/cash-flow?from=&to=&group=week|month (RF-27)

```json
{ "opening": { "balance": "5000.00", "date": "2027-01-01" },
  "today_balance": "6433.34",
  "periods": [ { "start": "2027-01-01",
    "realized_in": "2733.34", "realized_out": "1300.00",
    "expected_in": "0.00", "expected_out": "0.00",
    "balance": "6433.34", "projected_balance": "6433.34" },
    { "start": "2027-02-01",
    "realized_in": "0.00", "realized_out": "0.00",
    "expected_in": "2733.33", "expected_out": "0.00",
    "balance": null, "projected_balance": "9166.67" } ],
  "overdue": { "in": "0.00", "out": "0.00" },
  "canceled_projects_in": "0.00",
  "unclosed_work_logs": "600.00" }
```

Exemplo com hoje em janeiro de 2027. Os períodos vêm inteiros: de segunda a domingo, ou do dia 1º ao último do mês, no máximo 60. `today_balance` é o saldo de hoje, mesmo que o intervalo não inclua hoje. Sem saldo inicial, `opening`, `today_balance`, `balance` e `projected_balance` são `null`. `balance` só existe até o período de hoje, e `projected_balance`, dele em diante. `overdue.out` já está dentro do saldo previsto; `overdue.in` não (RN-42).

## POST /work-logs/closing (RF-19)

```json
{ "work_log_ids": ["uuid"], "fingerprint": "…", "due_on": "2027-01-08" }
```

`fingerprint` vem da prévia e muda se qualquer diária mudar de pessoa, obra, etapa, dia ou valor. Qualquer ID alterado ou já fechado: `409 closing_changed` e nada é gravado. `201` devolve quantas contas nasceram e o total. Vale mesmo em obra encerrada (RN-13).

## POST /work-logs/batch (RF-18)

```json
{ "project_id": "uuid", "work_date": "2026-12-29", "logs": [
  { "worker_id": "uuid", "stage_id": "uuid", "day_fraction": "1" },
  { "worker_id": "uuid", "stage_id": null, "day_fraction": "0" } ] }
```

Cada linha diz quanto deve ficar; zero tira. `200` devolve a folha do dia, sem valores. Até 100 linhas por envio.

Diária de quem tem valor do dia igual a zero não vira conta: não entra na prévia nem trava o encerramento da obra.

## GET /projects/{id}/result (RF-20)

```json
{ "contracted": "8200.00", "planned_cost": "6200.00", "committed": "1900.00",
  "paid": "1300.00", "received": "2733.34", "open_work_logs": "600.00",
  "planned_margin": "24.39", "projected_margin": "24.39",
  "realized_profit": "1433.34",
  "stages": [ { "id": "uuid", "planned_cost": "3200.00", "committed": "1900.00",
    "progress": 40, "progress_updated_at": "2027-01-05T12:00:00Z",
    "attention": ["cost_ahead"], "overdue": false } ],
  "unstaged_cost": "0.00", "progress_updated_at": "2027-01-05T12:00:00Z",
  "contract_receivables_gap": "0.00" }
```

`attention` de cada etapa é `over_planned` (passou do previsto) ou `cost_ahead` (custo mais de 10 pontos na frente do progresso), nunca os dois.

`contract_receivables_gap` é contas a receber de contrato não canceladas menos contratado: positivo significa parcelado a mais. Gestor recebe tudo, menos `received`, `realized_profit` e `contract_receivables_gap`, que dependem de contas a receber.

## GET /dashboard (RF-21)

```json
{ "works": [ { "id": "uuid", "name": "Reforma do apartamento 302", "client_name": "…",
    "status": "active", "due_on": "2027-02-26", "progress": "20.65",
    "progress_updated_at": "2026-12-27T12:00:00Z", "contracted": "8200.00",
    "planned_cost": "6200.00", "committed": "1900.00",
    "planned_margin": "24.39", "projected_margin": "24.39",
    "reasons": [ { "kind": "cost_ahead", "stage": "Alvenaria", "amount": null,
      "points": 19, "days": null } ] } ],
  "overdue": { "payable": { "count": 3, "total": "5380.00", "items": [ … ] }, "receivable": null },
  "cash": { "until": "2027-01-28", "today_balance": "6433.34", "incoming": "2733.33",
    "outgoing": "1980.40", "projected_balance": "7186.27", "overdue_in": "0.00",
    "canceled_projects_in": "0.00", "open_work_logs": "600.00" } }
```

`works` vem na ordem da RN-44, só com obras planejadas, ativas ou pausadas. `reasons` tem `over_planned` (com `amount`), `cost_ahead` (com `points`) e `late` (com `days`). `overdue.items` traz as 5 mais antigas de cada lado; `count` e `total` são de todas. Para o gestor, `cash` e `overdue.receivable` são `null`, e `payable` só tem contas de obra.
