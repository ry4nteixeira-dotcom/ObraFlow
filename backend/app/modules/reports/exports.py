"""As planilhas (RF-22). Só leem; quem baixou fica na auditoria (SEC-17)."""

from datetime import date
from uuid import UUID

from sqlalchemy import and_, select
from sqlalchemy.orm import Session
from starlette.responses import Response

from app.core.spreadsheet import spreadsheet
from app.modules.audit import service as audit
from app.modules.finance.models import FinanceEntry
from app.modules.projects.models import Project, ProjectStage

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
