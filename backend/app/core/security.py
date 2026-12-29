"""Senhas com Argon2id (SEC-05)."""

from argon2 import PasswordHasher
from argon2.exceptions import VerificationError

# 19 MiB, 2 iterações, paralelismo 1
_hasher = PasswordHasher(time_cost=2, memory_cost=19 * 1024, parallelism=1)


def hash_password(password: str) -> str:
    return _hasher.hash(password)


def verify_password(password_hash: str, password: str) -> bool:
    try:
        return _hasher.verify(password_hash, password)
    except (VerificationError, ValueError):  # senha errada ou hash danificado
        return False
