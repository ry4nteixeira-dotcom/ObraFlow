"""Rotas de orçamento (docs/API.md)."""

from uuid import UUID

from fastapi import APIRouter

from app.core.auth import Db, Office, Pages
from app.core.schemas import Search
from app.modules.budgets import service
from app.modules.budgets.schemas import (
    BudgetIn,
    BudgetOut,
    BudgetsOut,
    DuplicateIn,
    NewBudgetIn,
    SendIn,
    StatusFilter,
)

router = APIRouter(prefix="/api/v1/budgets")


@router.get("")
def list_budgets(
    actor: Office,
    db: Db,
    pages: Pages,
    status: StatusFilter | None = None,
    client_id: UUID | None = None,
    search: Search = "",
) -> BudgetsOut:
    return service.budgets(db, actor, status, client_id, search, pages)


@router.post("", status_code=201)
def create_budget(data: NewBudgetIn, actor: Office, db: Db) -> BudgetOut:
    return service.create(db, actor, data)


@router.get("/{budget_id}")
def read_budget(budget_id: UUID, actor: Office, db: Db) -> BudgetOut:
    return service.read(db, actor, budget_id)


@router.put("/{budget_id}")
def save_budget(budget_id: UUID, data: BudgetIn, actor: Office, db: Db) -> BudgetOut:
    return service.save(db, actor, budget_id, data)


@router.delete("/{budget_id}", status_code=204)
def delete_budget(budget_id: UUID, actor: Office, db: Db) -> None:
    service.remove(db, actor, budget_id)


@router.post("/{budget_id}/duplicate", status_code=201)
def duplicate_budget(budget_id: UUID, data: DuplicateIn, actor: Office, db: Db) -> BudgetOut:
    return service.duplicate(db, actor, budget_id, data)


@router.post("/{budget_id}/revise", status_code=201)
def revise_budget(budget_id: UUID, actor: Office, db: Db) -> BudgetOut:
    return service.revise(db, actor, budget_id)


@router.post("/{budget_id}/send")
def send_budget(budget_id: UUID, data: SendIn, actor: Office, db: Db) -> BudgetOut:
    return service.send(db, actor, budget_id, data.lock_version)
