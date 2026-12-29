"""Base de toda entrada da API (SEC-21; data-model.md, "Limites de entrada")."""

from typing import Any

from pydantic import BaseModel, ConfigDict, field_validator

DEFAULT_MAX_TEXT = 5000


def _reject_null(value: Any) -> None:
    if isinstance(value, str):
        if "\x00" in value:
            raise ValueError("caractere nulo")
    elif isinstance(value, dict):
        for key, item in value.items():
            _reject_null(key)
            _reject_null(item)
    elif isinstance(value, (list, tuple, set, frozenset)):
        for item in value:
            _reject_null(item)


class InputModel(BaseModel):
    """Recusa campo desconhecido e caractere nulo.

    Todo texto para em 5000 caracteres, salvo se o campo definir o próprio máximo.
    """

    model_config = ConfigDict(extra="forbid", str_max_length=DEFAULT_MAX_TEXT)

    @field_validator("*")
    @classmethod
    def _no_null_character(cls, value: Any) -> Any:
        _reject_null(value)
        return value
