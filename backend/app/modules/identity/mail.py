"""Textos dos e-mails de conta. Links montados com APP_ORIGIN, nunca com o Host (SEC-24).

O token vai depois do `#`, que o navegador não envia ao servidor: não aparece em log de acesso.
Os e-mails de conta não repetem o que foi digitado, para ninguém usar o ObraFlux para mandar
texto a terceiros.
"""

from app.core.email import Mailer


def send_verification(mailer: Mailer, origin: str, to: str, token: str) -> None:
    mailer.send(
        to,
        "Confirme seu e-mail no ObraFlux",
        "Confirme seu e-mail para convidar pessoas e enviar orçamentos:\n"
        f"{origin}/confirmar-email#{token}\n\n"
        "O link vale 24 horas. Se você não criou esta conta, ignore esta mensagem.",
    )


def send_password_reset(mailer: Mailer, origin: str, to: str, token: str) -> None:
    mailer.send(
        to,
        "Redefinir sua senha do ObraFlux",
        "Para escolher uma senha nova, abra:\n"
        f"{origin}/redefinir-senha#{token}\n\n"
        "O link vale 1 hora. Se você não pediu, ignore: a senha continua a mesma.",
    )
