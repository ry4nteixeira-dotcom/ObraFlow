# Data model: núcleo da versão 1

Colunas, chaves e políticas estão em [DATABASE.md](../../docs/DATABASE.md), que é a fonte. Aqui ficam o recorte e as restrições que as tarefas precisam citar.

## Entidades do recorte

| Área | Tabelas | Fase |
|---|---|---|
| Identidade | `organizations`, `users`, `memberships`, `sessions`, `user_tokens`, `auth_throttle`, `invitations`, `org_counters`, `audit_log` | 2 |
| Orçamentos | `clients`, `budgets`, `budget_stages`, `budget_items` | 3 e 4 |
| Obras | `projects`, `project_stages`, `project_members`, `change_requests` | 5 |
| Financeiro | `finance_entries` | 6 |
| Equipe | `workers`, `work_logs`, `project_workers` | 7 |

Versão 2, já modeladas: `project_photos`, `service_types`, `activities`, `activity_workers`, `portal_codes`, `portal_sessions`. Cada tabela é criada na migração da sua fase.

## Restrições por campo

| Entity.field | Restrição |
|---|---|
| `organizations.name` | 2 a 120 caracteres |
| `organizations.cash_opening_balance`, `.cash_opening_date` | Ambos preenchidos ou ambos vazios |
| `memberships.role` | `owner`, `admin`, `manager`, `field`; um proprietário ativo |
| `clients.name` | 2 a 160 |
| `budgets.status` | `draft`, `sent`, `approved`, `rejected`, `superseded` |
| `budgets.markup_percent` | 0 a 999,99 |
| `budgets.discount_amount` | ≥ 0 e não supera a soma dos preços |
| `budgets.installment_group` | Vazio até gerar parcelas; depois não muda |
| `budgets.change_request_id` | Só em aditivo; pedido da mesma obra |
| `budgets.client_id` | Igual ao da obra, quando há obra |
| `budget_items.quantity` | > 0, 4 casas |
| `budget_items.unit_cost` | ≥ 0, 2 casas |
| `budget_items.category` | `material`, `labor`, `equipment`, `subcontract`, `other` |
| `projects.status` | `planned`, `active`, `paused`, `completed`, `canceled` |
| `project_stages.progress` | 0 a 100 |
| `change_requests.description` | 2 a 2000 |
| `change_requests.status` | `open`, `declined`, `done` |
| `finance_entries.amount` | > 0 |
| `finance_entries.description` | 2 a 200 |
| `finance_entries.cancel_reason` | Obrigatório se cancelado |
| `workers.daily_rate` | ≥ 0 |
| `work_logs.day_fraction` | 0,5, 1 ou 1,5; único por profissional, obra e dia |

## Transições

- **Orçamento:** ver RN-04. Só rascunho é editável.
- **Obra:** concluir ou cancelar exige nenhuma diária em aberto (RN-13); reabrir concluída exige administrador ou proprietário (RN-11).
- **Lançamento:** em aberto → pago (baixa) → em aberto (estorno); em aberto → cancelado, sem volta.
- **Diária:** aberta → fechada (lançamento) → aberta, se o lançamento for cancelado.
