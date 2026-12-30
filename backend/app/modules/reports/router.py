"""Rotas das leituras que cruzam módulos (docs/API.md)."""

from typing import Annotated

from fastapi import APIRouter, Query
from starlette.responses import Response

from app.core.auth import Admin, Db
from app.core.schemas import Day
from app.modules.reports import cash, exports
from app.modules.reports.schemas import CashFlowOut, Group

router = APIRouter(prefix="/api/v1")


@router.get("/finance/cash-flow")
def cash_flow(
    actor: Admin,
    db: Db,
    first: Annotated[Day, Query(alias="from")],
    last: Annotated[Day, Query(alias="to")],
    group: Group = "month",
) -> CashFlowOut:
    return cash.cash_flow(db, actor.company, actor.today, first, last, group)


@router.get("/exports/finance.csv", response_class=Response)
def export_finance(
    actor: Admin, db: Db, due_from: Day | None = None, due_to: Day | None = None
) -> Response:
    return exports.finance(db, actor.company, actor.user_id, actor.today, due_from, due_to)


@router.get("/exports/work-logs.csv", response_class=Response)
def export_work_logs(
    actor: Admin, db: Db, date_from: Day | None = None, date_to: Day | None = None
) -> Response:
    return exports.work_logs(db, actor.company, actor.user_id, date_from, date_to)
