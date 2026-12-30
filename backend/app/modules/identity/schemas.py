"""Entradas e saídas de identidade (specs/001-nucleo/data-model.md, "Limites de entrada")."""

from typing import Annotated, Literal
from uuid import UUID

from pydantic import BaseModel, StringConstraints

from app.core.schemas import InputModel

Role = Literal["owner", "admin", "manager", "field"]

Email = Annotated[
    str,
    StringConstraints(
        strip_whitespace=True, to_lower=True, max_length=254, pattern=r"^[^@\s]+@[^@\s]+\.[^@\s]+$"
    ),
]
PersonName = Annotated[str, StringConstraints(strip_whitespace=True, min_length=2, max_length=160)]
CompanyName = Annotated[str, StringConstraints(strip_whitespace=True, min_length=2, max_length=120)]
NewPassword = Annotated[str, StringConstraints(min_length=12, max_length=128)]
OldPassword = Annotated[str, StringConstraints(min_length=1, max_length=128)]
Token = Annotated[str, StringConstraints(min_length=20, max_length=100)]


class SignupIn(InputModel):
    name: PersonName
    email: Email
    password: NewPassword
    organization_name: CompanyName


class LoginIn(InputModel):
    email: Email
    password: OldPassword


class TokenIn(InputModel):
    token: Token


class EmailIn(InputModel):
    email: Email


class ResetPasswordIn(InputModel):
    token: Token
    password: NewPassword


class ActiveOrganizationIn(InputModel):
    organization_id: UUID


class UserOut(BaseModel):
    id: UUID
    name: str
    email: str
    email_verified: bool


class OrganizationRef(BaseModel):
    id: UUID
    name: str
    role: Role


class MeOut(BaseModel):
    user: UserOut
    organization: OrganizationRef | None
    organizations: list[OrganizationRef]
