"""Envio de e-mail pela Resend. Sem chave, fora de produção, é impresso no terminal."""

import json
import logging
import sys
import urllib.request
from typing import Protocol

from app.core.logging import log

RESEND_URL = "https://api.resend.com/emails"
TIMEOUT_SECONDS = 5  # RNF-12


class Mailer(Protocol):
    def send(self, to: str, subject: str, text: str) -> None: ...


class ConsoleMailer:
    """Só em desenvolvimento e teste: a mensagem tem o link com o token."""

    def send(self, to: str, subject: str, text: str) -> None:
        print(f"--- e-mail para {to}: {subject}\n{text}\n---", file=sys.stdout, flush=True)


class DisabledMailer:
    """Produção sem chave: nada sai e nada é escrito, porque o texto tem token (SEC-11)."""

    def send(self, to: str, subject: str, text: str) -> None:
        log("email_not_configured", logging.WARNING)


class ResendMailer:
    def __init__(self, api_key: str, sender: str) -> None:
        self.api_key = api_key
        self.sender = sender

    def send(self, to: str, subject: str, text: str) -> None:
        body = {"from": self.sender, "to": [to], "subject": subject, "text": text}
        request = urllib.request.Request(
            RESEND_URL,
            data=json.dumps(body).encode(),
            headers={
                "Authorization": f"Bearer {self.api_key}",
                "Content-Type": "application/json",
                "User-Agent": "obraflux",
            },
        )
        try:
            urllib.request.urlopen(request, timeout=TIMEOUT_SECONDS).close()
        except Exception as error:  # a ação já foi gravada: a pessoa pode pedir de novo
            log("email_failed", logging.ERROR, error=type(error).__name__)
