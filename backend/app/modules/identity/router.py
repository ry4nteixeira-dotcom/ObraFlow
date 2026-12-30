"""Rotas de conta e sessão (docs/API.md)."""

from datetime import timedelta

from fastapi import APIRouter, BackgroundTasks, Depends, Request, Response

from app.core.auth import (
    Db,
    SignedIn,
    clear_session_cookie,
    client_ip,
    public,
    session_token,
    set_session_cookie,
    settings_of,
)
from app.modules.identity import mail, service
from app.modules.identity.schemas import (
    EmailIn,
    LoginIn,
    MeOut,
    ResetPasswordIn,
    SignupIn,
    TokenIn,
)
from app.modules.identity.throttle import Throttle

router = APIRouter(prefix="/api/v1")

QUARTER = timedelta(minutes=15)
HOUR = timedelta(hours=1)
OPEN = [Depends(public)]


def throttle_of(request: Request) -> Throttle:
    throttle: Throttle = request.app.state.throttle
    return throttle


@router.post("/auth/signup", status_code=201, dependencies=OPEN)
def signup(
    data: SignupIn, request: Request, response: Response, db: Db, tasks: BackgroundTasks
) -> MeOut:
    throttle_of(request).check("signup:ip", client_ip(request), 5, HOUR)
    user, organization_id = service.signup(db, data)
    token = service.start_session(db, user.id, organization_id, session_token(request))
    set_session_cookie(response, request, token)
    link = service.create_user_token(db, user.id, "verify_email")
    origin = settings_of(request).app_origin
    tasks.add_task(mail.send_verification, request.app.state.mailer, origin, user.email, link)
    return service.me(db, user.id, organization_id)


@router.post("/auth/login", dependencies=OPEN)
def login(data: LoginIn, request: Request, response: Response, db: Db) -> MeOut:
    throttle = throttle_of(request)
    throttle.check("login:account", data.email, 10, QUARTER)
    throttle.check("login:ip", client_ip(request), 30, QUARTER)
    user = service.authenticate(db, data)
    organization_id = service.first_organization(db, user.id)
    token = service.start_session(db, user.id, organization_id, session_token(request))
    set_session_cookie(response, request, token)
    return service.me(db, user.id, organization_id)


@router.post("/auth/logout", status_code=204, dependencies=OPEN)
def logout(request: Request, response: Response, db: Db) -> None:
    token = session_token(request)
    if token:
        service.end_session(db, token)
    clear_session_cookie(response, request)


@router.post("/auth/verify-email", status_code=204, dependencies=OPEN)
def verify_email(data: TokenIn, db: Db) -> None:
    service.verify_email(db, data.token)


@router.post("/auth/resend-verification", status_code=202, response_class=Response)
def resend_verification(
    request: Request, actor: SignedIn, db: Db, tasks: BackgroundTasks
) -> Response:
    throttle_of(request).check("verify:account", str(actor.user_id), 3, HOUR)
    found = service.unverified_email(db, actor.user_id)
    if found:
        origin = settings_of(request).app_origin
        tasks.add_task(mail.send_verification, request.app.state.mailer, origin, *found)
    return Response(status_code=202, background=tasks)


@router.post("/auth/forgot-password", status_code=202, response_class=Response, dependencies=OPEN)
def forgot_password(data: EmailIn, request: Request, db: Db, tasks: BackgroundTasks) -> Response:
    throttle = throttle_of(request)
    throttle.check("reset:account", data.email, 5, QUARTER)
    throttle.check("reset:ip", client_ip(request), 10, QUARTER)
    found = service.password_reset_token(db, data.email)
    if found:  # o envio roda depois da resposta: o tempo não revela quem tem conta (SEC-08)
        origin = settings_of(request).app_origin
        tasks.add_task(mail.send_password_reset, request.app.state.mailer, origin, *found)
    return Response(status_code=202, background=tasks)


@router.post("/auth/reset-password", status_code=204, dependencies=OPEN)
def reset_password(data: ResetPasswordIn, request: Request, db: Db) -> None:
    throttle_of(request).check("reset-use:ip", client_ip(request), 10, QUARTER)
    service.reset_password(db, data.token, data.password)


@router.get("/me")
def me(actor: SignedIn, db: Db) -> MeOut:
    return service.me(db, actor.user_id, actor.organization_id)
