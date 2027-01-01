"""Leituras que cruzam módulos (docs/ARCHITECTURE.md, seção 5). Aqui nada é alterado."""

from collections import defaultdict
from collections.abc import Collection, Mapping, Sequence
from datetime import date, datetime
from decimal import ROUND_HALF_UP, Decimal
from typing import NamedTuple, Protocol
from uuid import UUID

from sqlalchemy import ColumnElement, Select, and_, case, func, or_, select, union_all
from sqlalchemy.orm import Session

from app.core.money import HUNDRED, ZERO
from app.modules.budgets.models import Budget, BudgetStage
from app.modules.finance.models import FinanceEntry
from app.modules.projects.models import Project, ProjectStage
from app.modules.reports.schemas import Attention, ReasonOut
from app.modules.workforce.models import WorkLog

INCOME = FinanceEntry.direction == "receivable"
GAP_LIMIT = 10  # pontos entre o custo e o progresso (RN-26); a calibrar nos pilotos


def approved_totals(company: UUID) -> Select[UUID | None, Decimal]:
    """Por obra: orçamentos aprovados − supressões aprovadas (RN-10)."""
    signed = case((Budget.is_deduction, -Budget.price_total), else_=Budget.price_total)
    return (
        select(Budget.project_id, func.sum(signed).label("total"))
        .where(
            Budget.organization_id == company,
            Budget.status == "approved",
            Budget.project_id.is_not(None),
        )
        .group_by(Budget.project_id)
    )


def contracted(db: Session, company: UUID, projects: Collection[UUID]) -> dict[UUID, Decimal]:
    """Valor-base mais o que foi aprovado (RN-10)."""
    approved = approved_totals(company).where(Budget.project_id.in_(projects)).subquery()
    rows = db.execute(
        select(Project.id, Project.base_contract_amount + func.coalesce(approved.c.total, ZERO))
        .outerjoin(approved, approved.c.project_id == Project.id)
        .where(Project.organization_id == company, Project.id.in_(projects))
    )
    return {project: amount for project, amount in rows}


def _canceled_closing(company: UUID) -> ColumnElement[bool]:
    return WorkLog.finance_entry_id.in_(
        select(FinanceEntry.id).where(
            FinanceEntry.organization_id == company, FinanceEntry.canceled_at.is_not(None)
        )
    )


def is_closed_log(company: UUID) -> ColumnElement[bool]:
    """Diária que já é conta a pagar valendo (RN-21)."""
    return and_(WorkLog.finance_entry_id.is_not(None), ~_canceled_closing(company))


def is_open_log(company: UUID) -> ColumnElement[bool]:
    """Diária que ainda vira conta a pagar. Sem valor, não há o que fechar."""
    return and_(
        WorkLog.amount > 0,
        or_(WorkLog.finance_entry_id.is_(None), _canceled_closing(company)),
    )


def has_open_logs(db: Session, company: UUID, project_id: UUID) -> bool:
    found = db.scalar(
        select(WorkLog.id)
        .where(
            WorkLog.organization_id == company,
            WorkLog.project_id == project_id,
            is_open_log(company),
        )
        .limit(1)
    )
    return found is not None


def stages_in_use(db: Session, company: UUID, stages: Collection[UUID]) -> set[UUID]:
    """Etapas com lançamento, mesmo cancelado, com diária ou apontadas por supressão (RN-14)."""
    pointed = db.scalars(
        select(BudgetStage.target_stage_id)
        .where(BudgetStage.organization_id == company, BudgetStage.target_stage_id.in_(stages))
        .union(
            select(FinanceEntry.stage_id).where(
                FinanceEntry.organization_id == company, FinanceEntry.stage_id.in_(stages)
            ),
            select(WorkLog.stage_id).where(
                WorkLog.organization_id == company, WorkLog.stage_id.in_(stages)
            ),
        )
    )
    return {stage for stage in pointed if stage}


# atenção (RN-26, RN-38)

type Spent = dict[UUID, dict[UUID | None, Decimal]]
# uma obra só, ou a consulta que escolhe quais: o banco cruza sem receber a lista de volta
type Projects = Sequence[UUID] | Select[UUID]


class StageLike(Protocol):
    """O que a atenção lê de uma etapa: serve a tupla daqui e a linha que `projects` já leu."""

    @property
    def id(self) -> UUID: ...
    @property
    def name(self) -> str: ...
    @property
    def planned_cost(self) -> Decimal: ...
    @property
    def progress(self) -> int: ...


class Stage(NamedTuple):
    id: UUID
    name: str
    planned_cost: Decimal
    progress: int
    progress_updated_at: datetime | None
    due_on: date | None


def spent(db: Session, company: UUID, projects: Projects) -> Spent:
    """Comprometido por obra e etapa: contas não canceladas e diárias ainda abertas (RN-23)."""
    bills = select(
        FinanceEntry.project_id.label("project"),
        FinanceEntry.stage_id.label("stage"),
        FinanceEntry.amount.label("amount"),
    ).where(
        FinanceEntry.organization_id == company,
        FinanceEntry.project_id.in_(projects),
        ~INCOME,
        FinanceEntry.canceled_at.is_(None),
    )
    logs = select(WorkLog.project_id, WorkLog.stage_id, WorkLog.amount).where(
        WorkLog.organization_id == company,
        WorkLog.project_id.in_(projects),
        is_open_log(company),
    )
    both = union_all(bills, logs).subquery()
    found: Spent = defaultdict(dict)
    for row in db.execute(
        select(both.c.project, both.c.stage, func.sum(both.c.amount).label("amount")).group_by(
            both.c.project, both.c.stage
        )
    ):
        found[row.project][row.stage] = row.amount
    return found


def project_stages(db: Session, company: UUID, projects: Projects) -> dict[UUID, list[Stage]]:
    found: dict[UUID, list[Stage]] = defaultdict(list)
    for project, *stage in db.execute(
        select(ProjectStage.project_id, *(getattr(ProjectStage, name) for name in Stage._fields))
        .where(ProjectStage.organization_id == company, ProjectStage.project_id.in_(projects))
        .order_by(ProjectStage.project_id, ProjectStage.position)
    ):
        found[project].append(Stage(*stage))
    return found


def attention(planned: Decimal, committed: Decimal, progress: int) -> list[Attention]:
    """RN-26. Passar do previsto já diz tudo: a distância do progresso não se repete."""
    if committed > planned:
        return ["over_planned"]
    # comprometido ÷ previsto − progresso > 10 pontos, sem dividir nem arredondar
    if planned > 0 and committed * HUNDRED > (progress + GAP_LIMIT) * planned:
        return ["cost_ahead"]
    return []


def _points(planned: Decimal, committed: Decimal, progress: int) -> int:
    ahead = committed * HUNDRED / planned - progress
    return int(ahead.quantize(Decimal(1), ROUND_HALF_UP))


def reasons(
    stages: Sequence[StageLike], costs: dict[UUID | None, Decimal], due_on: date | None, today: date
) -> list[ReasonOut]:
    found = []
    for stage in stages:
        cost = costs.get(stage.id, ZERO)
        for kind in attention(stage.planned_cost, cost, stage.progress):
            over = kind == "over_planned"
            found.append(
                ReasonOut(
                    kind=kind,
                    stage=stage.name,
                    amount=cost - stage.planned_cost if over else None,
                    points=None if over else _points(stage.planned_cost, cost, stage.progress),
                )
            )
    if due_on and due_on < today:
        found.append(ReasonOut(kind="late", days=(today - due_on).days))
    return found


def alerts(
    db: Session,
    company: UUID,
    stages: Mapping[UUID, Sequence[StageLike]],
    due: Mapping[UUID, date | None],
    today: date,
) -> dict[UUID, tuple[Decimal, list[ReasonOut]]]:
    """Comprometido e motivos de atenção (RN-26, RN-38) das obras pedidas, para a lista."""
    costs = spent(db, company, list(stages))
    return {
        project: (
            sum(costs[project].values(), ZERO),
            reasons(stages[project], costs[project], due.get(project), today),
        )
        for project in stages
    }
