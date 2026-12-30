"""Permissão declarada em toda rota (SEC-09; docs/REQUIREMENTS.md, seção 3)."""

from collections.abc import Callable
from typing import Any

from fastapi import FastAPI
from fastapi.dependencies.models import Dependant
from fastapi.routing import APIRoute, iter_route_contexts

MARK = "obraflux_permission"


def declares(permission: str) -> Callable[[Callable[..., Any]], Callable[..., Any]]:
    def mark(dependency: Callable[..., Any]) -> Callable[..., Any]:
        setattr(dependency, MARK, permission)
        return dependency

    return mark


@declares("public")
def public() -> None:
    """Rota aberta de propósito. Use em `dependencies=[Depends(public)]`."""


def _declared(dependant: Dependant) -> bool:
    return any(
        getattr(child.call, MARK, None) is not None or _declared(child)
        for child in dependant.dependencies
    )


def routes_without_permission(app: FastAPI) -> list[str]:
    missing = []
    # o FastAPI guarda as rotas incluídas dentro de outro objeto: só assim aparecem todas
    for route in iter_route_contexts(app.routes):
        path = route.path or ""
        if not isinstance(route.original_route, APIRoute) or not path.startswith("/api/"):
            continue
        if not _declared(route.dependant):
            missing += [f"{method} {path}" for method in sorted(route.methods or ())]
    return sorted(missing)
