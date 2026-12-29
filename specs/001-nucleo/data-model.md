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
| `budgets.installment_group` | Vazio até gerar; só muda se todas as parcelas do grupo estiverem canceladas |
| `budgets.is_deduction` | Só em aditivo |
| `budgets.sent_by` | Obrigatório fora do rascunho |
| `budgets.email_sent_at`, `.decision_notified_at` | Opcionais; preenchidos após envio bem-sucedido |
| `budget_stages.target_stage_id` | Obrigatório em supressão, da mesma obra; vazio nos demais |
| `budgets.change_request_id` | Só em aditivo; pedido da mesma obra |
| `budgets.client_id` | Igual ao da obra, quando há obra |
| `budget_items.quantity` | > 0, 4 casas |
| `budget_items.unit_cost` | ≥ 0, 2 casas |
| `budget_items.category` | `material`, `labor`, `equipment`, `subcontract`, `other` |
| `projects.status` | `planned`, `active`, `paused`, `completed`, `canceled` |
| `project_stages.progress` | 0 a 100 |
| `project_stages.planned_cost` | ≥ 0, também após supressão |
| `project_stages.progress_updated_at` | Muda só quando `progress` muda |
| `change_requests.description` | 2 a 2000 |
| `change_requests.status` | `open`, `declined`, `done` |
| `finance_entries.amount` | > 0 |
| `finance_entries.description` | 2 a 200 |
| `finance_entries.cancel_reason` | Obrigatório se cancelado |
| `workers.daily_rate` | ≥ 0 |
| `work_logs.day_fraction` | 0,5, 1 ou 1,5; um registro por profissional, obra, dia e etapa; soma até 1,5 |

## Limites de entrada

Valem na API (SEC-21, RNF-11); os de texto se repetem no banco ([DATABASE.md](../../docs/DATABASE.md)). São propostas.

| Campo | Máximo |
|---|---|
| Nomes de pessoa, cliente, obra, etapa, profissional e favorecido; título de orçamento | 160 (empresa: 120) |
| E-mail · senha | 254 · 128 (mínimo 12) |
| Documento · telefone · endereço | 20 · 30 · 300 |
| `clients.notes` · `budgets.terms` · `budgets.decision_note` | 2000 · 5000 · 1000 |
| Descrição de item · de lançamento · de alteração pedida | 300 · 200 · 2000 |
| Motivo de cancelamento · função na obra · ofício · unidade | 500 · 200 · 60 · 10 |
| Etapas · itens por orçamento | 50 · 500 |
| Diárias por envio · por fechamento · parcelas · itens por página | 100 · 500 · 60 · 100 |
| Texto sem limite próprio | 5000 |
| Quantidade | 1.000.000 |
| Qualquer valor em dinheiro, digitado **ou calculado** | 999.999.999,99; acima disso, `422 amount_too_large` |
| Datas | de 2000-01-01 a 2100-12-31 |

## Transições

- **Orçamento:** ver RN-04. Só rascunho é editável.
- **Obra:** ver RN-43. Concluir ou cancelar exige nenhuma diária em aberto (RN-13).
- **Lançamento:** em aberto → pago (baixa) → em aberto (estorno); em aberto → cancelado, sem volta.
- **Diária:** aberta → fechada (lançamento) → aberta, se o lançamento for cancelado.
