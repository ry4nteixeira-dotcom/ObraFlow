"""Leituras que cruzam módulos (docs/ARCHITECTURE.md, seção 5). Aqui nada é alterado."""

from collections.abc import Collection
from decimal import Decimal
from uuid import UUID

from sqlalchemy import case, func, select
from sqlalchemy.orm import Session

from app.core.money import ZERO
from app.modules.budgets.models import Budget, BudgetStage
from app.modules.finance.models import FinanceEntry
from app.modules.projects.models import Project


def contracted(db: Session, company: UUID, projects: Collection[UUID]) -> dict[UUID, Decimal]:
    """Valor-base + orçamentos aprovados − supressões aprovadas (RN-10)."""
    signed = case((Budget.is_deduction, -Budget.price_total), else_=Budget.price_total)
    rows = db.execute(
        select(Project.id, Project.base_contract_amount + func.coalesce(func.sum(signed), ZERO))
        .outerjoin(
            Budget,
            (Budget.organization_id == Project.organization_id)
            & (Budget.project_id == Project.id)
            & (Budget.status == "approved"),
        )
        .where(Project.organization_id == company, Project.id.in_(projects))
        .group_by(Project.id)
    )
    return {project: amount for project, amount in rows}


def stages_in_use(db: Session, company: UUID, stages: Collection[UUID]) -> set[UUID]:
    """Etapas com lançamento, mesmo cancelado, ou que alguma supressão aponta (RN-14)."""
    pointed = db.scalars(
        select(BudgetStage.target_stage_id)
        .where(BudgetStage.organization_id == company, BudgetStage.target_stage_id.in_(stages))
        .union(
            select(FinanceEntry.stage_id).where(
                FinanceEntry.organization_id == company, FinanceEntry.stage_id.in_(stages)
            )
        )
    )
    return {stage for stage in pointed if stage}
