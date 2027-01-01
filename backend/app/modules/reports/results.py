"""Quanto cada obra custa, quanto sobra e quem precisa de atenção (RF-20, RF-21)."""

from datetime import date, timedelta
from decimal import Decimal
from uuid import UUID

from sqlalchemy import and_, func, select
from sqlalchemy.orm import Session

from app.core.errors import AppError
from app.core.money import ZERO, cents, margin_of
from app.modules.clients.models import Client
from app.modules.finance.models import FinanceEntry
from app.modules.identity.models import Organization
from app.modules.projects.models import Project
from app.modules.reports.cash import LOST, OF_PROJECT, OPEN, SIGNED, total_of
from app.modules.reports.schemas import (
    DashboardOut,
    ManagerResultOut,
    NextDaysOut,
    OverdueBillsOut,
    OverdueItemOut,
    OverdueListOut,
    ReasonOut,
    ResultOut,
    StageResultOut,
    WorkOut,
)
from app.modules.reports.service import (
    INCOME,
    Stage,
    approved_totals,
    attention,
    contracted,
    is_open_log,
    project_stages,
    reasons,
    spent,
)
from app.modules.workforce.models import WorkLog

RUNNING = ("planned", "active", "paused")
NEXT_DAYS = 30
SHOWN = 5  # vencidas de cada lado; o resto está no financeiro


def _progress(stages: list[Stage]) -> Decimal | None:
    """RN-12, a mesma conta de `projects`."""
    if not stages:
        return None
    planned = sum((stage.planned_cost for stage in stages), ZERO)
    if planned == 0:
        return cents(Decimal(sum(stage.progress for stage in stages)) / len(stages))
    return cents(sum((stage.progress * stage.planned_cost for stage in stages), ZERO) / planned)


# resultado


def result(
    db: Session, company: UUID, role: str | None, today: date, project_id: UUID
) -> ResultOut | ManagerResultOut:
    found = db.scalar(
        select(Project.id).where(Project.id == project_id, Project.organization_id == company)
    )
    if found is None:
        raise AppError(404, "not_found")
    contract = contracted(db, company, [project_id])[project_id]
    stages = project_stages(db, company, [project_id])[project_id]
    costs = spent(db, company, [project_id])[project_id]
    mine = and_(FinanceEntry.organization_id == company, FinanceEntry.project_id == project_id)
    moved = db.execute(
        select(
            total_of(FinanceEntry.amount, ~INCOME, FinanceEntry.paid_on.is_not(None)).label("paid"),
            total_of(FinanceEntry.amount, INCOME, FinanceEntry.paid_on.is_not(None)).label(
                "received"
            ),
            total_of(FinanceEntry.amount, FinanceEntry.category == "contract").label("charged"),
        ).where(mine, FinanceEntry.canceled_at.is_(None))
    ).one()
    logs = db.scalar(
        select(func.sum(WorkLog.amount)).where(
            WorkLog.organization_id == company,
            WorkLog.project_id == project_id,
            is_open_log(company),
        )
    )
    planned = sum((stage.planned_cost for stage in stages), ZERO)
    committed = sum(costs.values(), ZERO)
    measured = [stage.progress_updated_at for stage in stages if stage.progress_updated_at]
    shown = {
        "contracted": contract,
        "planned_cost": planned,
        "committed": committed,
        "paid": moved.paid,
        "open_work_logs": logs or ZERO,
        "planned_margin": margin_of(contract, planned),
        "projected_margin": margin_of(contract, max(planned, committed)),  # RN-25
        "stages": [
            StageResultOut(
                id=stage.id,
                planned_cost=stage.planned_cost,
                committed=costs.get(stage.id, ZERO),
                progress=stage.progress,
                progress_updated_at=stage.progress_updated_at,
                attention=attention(stage.planned_cost, costs.get(stage.id, ZERO), stage.progress),
                overdue=stage.progress < 100 and stage.due_on is not None and stage.due_on < today,
            )
            for stage in stages
        ],
        "unstaged_cost": costs.get(None, ZERO),  # RN-27
        "progress_updated_at": max(measured, default=None),
    }
    if role == "manager":  # o que vem de contas a receber não é dele
        return ManagerResultOut(**shown)
    return ResultOut(
        **shown,
        received=moved.received,
        realized_profit=moved.received - moved.paid,  # RN-33
        contract_receivables_gap=moved.charged - contract,  # RN-45
    )


# painel


def _severity(found: list[ReasonOut]) -> tuple[Decimal, int, int]:
    """Menor é mais grave: o maior estouro, depois o custo mais à frente, depois o atraso."""
    return (
        -max((r.amount for r in found if r.amount is not None), default=ZERO),
        -max((r.points for r in found if r.points is not None), default=0),
        -max((r.days for r in found if r.days is not None), default=0),
    )


def _works(db: Session, company: UUID, today: date) -> list[WorkOut]:
    running = and_(Project.organization_id == company, Project.status.in_(RUNNING))
    approved = approved_totals(company).subquery()
    rows = db.execute(
        select(
            Project.id,
            Project.name,
            Client.name.label("client_name"),
            Project.status,
            Project.due_on,
            (Project.base_contract_amount + func.coalesce(approved.c.total, ZERO)).label(
                "contract"
            ),
        )
        .join(Client, and_(Client.organization_id == company, Client.id == Project.client_id))
        .outerjoin(approved, approved.c.project_id == Project.id)
        .where(running)
    ).all()
    these = select(Project.id).where(running)
    stages, by_project = project_stages(db, company, these), spent(db, company, these)
    works = []
    for row in rows:
        own, costs = stages[row.id], by_project[row.id]
        planned = sum((stage.planned_cost for stage in own), ZERO)
        committed = sum(costs.values(), ZERO)
        measured = [stage.progress_updated_at for stage in own if stage.progress_updated_at]
        works.append(
            WorkOut(
                id=row.id,
                name=row.name,
                client_name=row.client_name,
                status=row.status,
                due_on=row.due_on,
                progress=_progress(own),
                progress_updated_at=max(measured, default=None),
                contracted=row.contract,
                planned_cost=planned,
                committed=committed,
                planned_margin=margin_of(row.contract, planned),
                projected_margin=margin_of(row.contract, max(planned, committed)),
                reasons=reasons(own, costs, row.due_on, today),
            )
        )
    # RN-44: quem precisa de atenção, da menor margem para a maior; sem contrato, por último.
    # Com a mesma margem, o alerta mais grave vem antes
    works.sort(
        key=lambda work: (
            not work.reasons,
            work.projected_margin is None,
            work.projected_margin or ZERO,
            _severity(work.reasons),
            work.name.casefold(),
        )
    )
    return works


def _overdue(db: Session, company: UUID, today: date, admin: bool) -> OverdueBillsOut:
    where = [FinanceEntry.organization_id == company, OPEN, FinanceEntry.due_on < today]
    if not admin:  # o gestor só vê contas a pagar de obra (RN-44)
        where += [~INCOME, FinanceEntry.project_id.is_not(None)]
    side = FinanceEntry.direction
    late = (
        select(
            FinanceEntry.id,
            side,
            FinanceEntry.description,
            FinanceEntry.counterparty,
            FinanceEntry.due_on,
            FinanceEntry.amount,
            Project.name.label("project_name"),
            func.count().over(partition_by=side).label("many"),
            func.sum(FinanceEntry.amount).over(partition_by=side).label("total"),
            func.row_number()
            .over(partition_by=side, order_by=(FinanceEntry.due_on, FinanceEntry.id))
            .label("place"),
        )
        .outerjoin(Project, OF_PROJECT)
        .where(*where)
        .subquery()
    )
    groups = {
        name: OverdueListOut(count=0, total=ZERO, items=[]) for name in ("payable", "receivable")
    }
    for row in db.execute(select(late).where(late.c.place <= SHOWN).order_by(late.c.place)):
        group = groups[row.direction]
        group.count, group.total = row.many, row.total
        group.items.append(
            OverdueItemOut(
                id=row.id,
                description=row.description,
                counterparty=row.counterparty,
                project_name=row.project_name,
                due_on=row.due_on,
                amount=row.amount,
            )
        )
    return OverdueBillsOut(
        payable=groups["payable"], receivable=groups["receivable"] if admin else None
    )


def _next_days(db: Session, company: UUID, today: date) -> NextDaysOut:
    """O caixa dos próximos 30 dias, com as mesmas regras do fluxo (RN-42)."""
    until = today + timedelta(days=NEXT_DAYS)
    waiting = (
        select(func.coalesce(func.sum(WorkLog.amount), ZERO))
        .where(WorkLog.organization_id == company, is_open_log(company))
        .scalar_subquery()
    )
    company_row = db.execute(
        select(Organization.cash_opening_balance, waiting.label("logs")).where(
            Organization.id == company
        )
    ).one()
    soon = FinanceEntry.due_on <= until
    moved = db.execute(
        select(
            total_of(
                SIGNED,
                FinanceEntry.paid_on.is_not(None),
                FinanceEntry.paid_on >= Organization.cash_opening_date,
            ).label("since"),
            total_of(
                FinanceEntry.amount, OPEN, INCOME, ~LOST, soon, FinanceEntry.due_on >= today
            ).label("incoming"),
            total_of(FinanceEntry.amount, OPEN, ~INCOME, soon).label("outgoing"),
            total_of(FinanceEntry.amount, OPEN, INCOME, ~LOST, FinanceEntry.due_on < today).label(
                "late"
            ),
            total_of(FinanceEntry.amount, OPEN, LOST).label("lost"),
        )
        .join(Organization, Organization.id == FinanceEntry.organization_id)
        .outerjoin(Project, OF_PROJECT)
        .where(FinanceEntry.organization_id == company)
    ).one()
    opening = company_row.cash_opening_balance
    balance = None if opening is None else opening + moved.since
    return NextDaysOut(
        until=until,
        today_balance=balance,
        incoming=moved.incoming,
        outgoing=moved.outgoing,
        projected_balance=None if balance is None else balance + moved.incoming - moved.outgoing,
        overdue_in=moved.late,
        canceled_projects_in=moved.lost,
        open_work_logs=company_row.logs,
    )


def dashboard(db: Session, company: UUID, role: str | None, today: date) -> DashboardOut:
    admin = role != "manager"
    return DashboardOut(
        works=_works(db, company, today),
        overdue=_overdue(db, company, today, admin),
        cash=_next_days(db, company, today) if admin else None,
    )
