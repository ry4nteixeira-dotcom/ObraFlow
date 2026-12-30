"""As planilhas (RF-22). Só leem; quem baixou fica na auditoria (SEC-17)."""

from datetime import date
from decimal import Decimal
from uuid import UUID

from sqlalchemy import and_, select
from sqlalchemy.orm import Session
from starlette.responses import Response

from app.core.spreadsheet import spreadsheet
from app.modules.audit import service as audit
from app.modules.finance.models import FinanceEntry
from app.modules.projects.models import Project, ProjectStage
from app.modules.reports.service import is_closed_log
from app.modules.workforce.models import Worker, WorkLog

DIRECTIONS = {"payable": "A pagar", "receivable": "A receber"}
CATEGORIES = {
    "material": "Material",
    "labor": "Mão de obra",
    "equipment": "Equipamento",
    "subcontract": "Terceirizado",
    "tax": "Imposto",
    "overhead": "Despesa da empresa",
    "contract": "Contrato",
    "other": "Outro",
}
METHODS = {
    "pix": "Pix",
    "cash": "Dinheiro",
    "transfer": "Transferência",
    "card": "Cartão",
    "boleto": "Boleto",
    "other": "Outro",
}


def _record(db: Session, company: UUID, user_id: UUID, name: str) -> None:
    audit.record(db, company, user_id, f"export.{name}", "organization", company)


def finance(
    db: Session,
    company: UUID,
    user_id: UUID,
    today: date,
    due_from: date | None,
    due_to: date | None,
) -> Response:
    entry = FinanceEntry
    query = (
        select(
            entry.direction,
            entry.due_on,
            entry.description,
            entry.counterparty,
            Project.name.label("project"),
            ProjectStage.name.label("stage"),
            entry.category,
            entry.amount,
            entry.issued_on,
            entry.paid_on,
            entry.payment_method,
            entry.installment_no,
            entry.installment_count,
            entry.canceled_at,
            entry.cancel_reason,
        )
        .outerjoin(
            Project,
            and_(Project.organization_id == company, Project.id == entry.project_id),
        )
        .outerjoin(
            ProjectStage,
            and_(ProjectStage.organization_id == company, ProjectStage.id == entry.stage_id),
        )
        .where(entry.organization_id == company)
        .order_by(entry.due_on, entry.created_at, entry.id)
    )
    if due_from:
        query = query.where(entry.due_on >= due_from)
    if due_to:
        query = query.where(entry.due_on <= due_to)

    def situation(paid_on: date | None, canceled: bool, due_on: date) -> str:
        if canceled:
            return "Cancelado"
        if paid_on:
            return "Pago"
        return "Vencido" if due_on < today else "Em aberto"

    rows = [
        (
            DIRECTIONS[row.direction],
            row.due_on,
            row.description,
            row.counterparty,
            row.project,
            row.stage,
            CATEGORIES[row.category],
            row.amount,
            situation(row.paid_on, row.canceled_at is not None, row.due_on),
            row.paid_on,
            METHODS.get(row.payment_method or ""),
            f"{row.installment_no} de {row.installment_count}" if row.installment_no else None,
            row.issued_on,
            row.cancel_reason,
        )
        for row in db.execute(query)
    ]
    _record(db, company, user_id, "finance")
    header = (
        "Tipo",
        "Vencimento",
        "Descrição",
        "Fornecedor ou pagador",
        "Obra",
        "Etapa",
        "Categoria",
        "Valor",
        "Situação",
        "Pago em",
        "Forma",
        "Parcela",
        "Emissão",
        "Motivo do cancelamento",
    )
    return spreadsheet("lancamentos.csv", header, rows)


def work_logs(
    db: Session, company: UUID, user_id: UUID, date_from: date | None, date_to: date | None
) -> Response:
    log = WorkLog
    query = (
        select(
            log.work_date,
            Worker.name.label("worker"),
            Worker.trade,
            Project.name.label("project"),
            ProjectStage.name.label("stage"),
            log.day_fraction,
            log.rate_snapshot,
            log.amount,
            is_closed_log(company).label("closed"),
        )
        .join(Worker, and_(Worker.organization_id == company, Worker.id == log.worker_id))
        .join(Project, and_(Project.organization_id == company, Project.id == log.project_id))
        .outerjoin(
            ProjectStage,
            and_(ProjectStage.organization_id == company, ProjectStage.id == log.stage_id),
        )
        .where(log.organization_id == company)
        .order_by(log.work_date, Worker.name, log.id)
    )
    if date_from:
        query = query.where(log.work_date >= date_from)
    if date_to:
        query = query.where(log.work_date <= date_to)

    def situation(closed: bool, amount: Decimal) -> str:
        if closed:
            return "Fechada"
        return "Em aberto" if amount else "Sem valor"

    rows = [
        (
            row.work_date,
            row.worker,
            row.trade,
            row.project,
            row.stage,
            f"{row.day_fraction.normalize():f}".replace(".", ","),
            row.rate_snapshot,
            row.amount,
            situation(row.closed, row.amount),
        )
        for row in db.execute(query)
    ]
    _record(db, company, user_id, "work_logs")
    header = (
        "Data",
        "Profissional",
        "Ofício",
        "Obra",
        "Etapa",
        "Diárias",
        "Valor do dia",
        "Valor",
        "Situação",
    )
    return spreadsheet("diarias.csv", header, rows)
