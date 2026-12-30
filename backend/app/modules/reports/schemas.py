"""Leituras que cruzam módulos (contracts/http-api.md)."""

from datetime import date
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field

from app.core.schemas import MoneyOut

Group = Literal["week", "month"]


class OpeningOut(BaseModel):
    balance: MoneyOut
    date: date


class PeriodOut(BaseModel):
    start: date
    realized_in: MoneyOut
    realized_out: MoneyOut
    expected_in: MoneyOut
    expected_out: MoneyOut
    balance: MoneyOut | None  # só até hoje (RN-37)
    projected_balance: MoneyOut | None  # de hoje em diante (RN-42)


class OverdueOut(BaseModel):
    model_config = ConfigDict(serialize_by_alias=True)

    income: MoneyOut = Field(serialization_alias="in")
    out: MoneyOut


class CashFlowOut(BaseModel):
    opening: OpeningOut | None
    today_balance: MoneyOut | None
    periods: list[PeriodOut]
    overdue: OverdueOut
    canceled_projects_in: MoneyOut
    unclosed_work_logs: MoneyOut
