"""Erros em application/problem+json (docs/API.md e contracts/http-api.md)."""

from typing import Any

import psycopg
from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from sqlalchemy.exc import DBAPIError
from sqlalchemy.exc import TimeoutError as PoolTimeoutError
from starlette.exceptions import HTTPException
from starlette.responses import JSONResponse
from starlette.types import Scope

TITLES = {
    "validation_error": "Dados inválidos",
    "not_found": "Não encontrado",
    "method_not_allowed": "Método não permitido",
    "request_error": "Pedido recusado",
    "busy": "Registro ocupado",
    "payload_too_large": "Pedido grande demais",
    "unavailable": "Serviço indisponível",
    "internal_error": "Erro inesperado",
    "bad_origin": "Origem não permitida",
}
DETAILS = {
    "busy": "Outra ação está alterando este registro. Tente de novo.",
    "unavailable": "Não foi possível concluir agora. Tente de novo.",
}
HTTP_CODES = {404: "not_found", 405: "method_not_allowed"}

# a resposta de erro não pode ser muito maior que o pedido
MAX_ERRORS = 20
MAX_FIELD = 100

# SQLSTATE do PostgreSQL
BUSY = {"55P03", "40001", "40P01"}  # trava ocupada, serialização e deadlock
UNAVAILABLE = {"57014", "25P03"}  # tempo máximo da consulta e da transação parada
UNAVAILABLE_CLASSES = {"08", "53", "57", "58"}  # conexão, recursos e operação


def problem(
    scope: Scope,
    status: int,
    code: str,
    errors: list[dict[str, str]] | None = None,
    headers: dict[str, str] | None = None,
) -> JSONResponse:
    body: dict[str, Any] = {
        "type": "about:blank",
        "title": TITLES[code],
        "status": status,
        "code": code,
        "request_id": scope.get("state", {}).get("request_id", ""),
    }
    if code in DETAILS:
        body["detail"] = DETAILS[code]
    if errors:
        body["errors"] = errors
    return JSONResponse(
        body, status_code=status, headers=headers, media_type="application/problem+json"
    )


def _field(location: tuple[Any, ...], kind: str) -> str:
    # o primeiro item é a origem (body, query, path); em JSON quebrado o resto é a posição
    parts = location[1:]
    if kind == "json_invalid" or not parts:
        return str(location[0])
    return ".".join(str(part) for part in parts)[:MAX_FIELD]


async def _validation(request: Request, error: Exception) -> JSONResponse:
    assert isinstance(error, RequestValidationError)
    # só campo e motivo: nada do que foi enviado volta na resposta
    errors = [
        {"field": _field(tuple(item["loc"]), item["type"]), "code": item["type"]}
        for item in error.errors()[:MAX_ERRORS]
    ]
    return problem(request.scope, 422, "validation_error", errors)


async def _http(request: Request, error: Exception) -> JSONResponse:
    assert isinstance(error, HTTPException)
    if error.status_code == 400:  # o FastAPI não conseguiu ler o corpo
        errors = [{"field": "body", "code": "body_invalid"}]
        return problem(request.scope, 422, "validation_error", errors)
    code = HTTP_CODES.get(error.status_code, "request_error")
    headers = dict(error.headers) if error.headers else None
    return problem(request.scope, error.status_code, code, headers=headers)


async def _database(request: Request, error: Exception) -> JSONResponse:
    assert isinstance(error, DBAPIError)
    sqlstate: str | None = getattr(error.orig, "sqlstate", None)
    if sqlstate in BUSY:
        return problem(request.scope, 409, "busy")
    lost = error.connection_invalidated or (
        sqlstate is None and isinstance(error.orig, psycopg.OperationalError)
    )
    if lost or sqlstate in UNAVAILABLE or (sqlstate or "")[:2] in UNAVAILABLE_CLASSES:
        return problem(request.scope, 503, "unavailable")
    raise error  # defeito nosso: vira 500 sem detalhe


async def _pool_exhausted(request: Request, error: Exception) -> JSONResponse:
    return problem(request.scope, 503, "unavailable")


def register_error_handlers(app: FastAPI) -> None:
    app.add_exception_handler(RequestValidationError, _validation)
    app.add_exception_handler(HTTPException, _http)
    app.add_exception_handler(DBAPIError, _database)
    app.add_exception_handler(PoolTimeoutError, _pool_exhausted)
