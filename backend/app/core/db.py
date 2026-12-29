from sqlalchemy.engine import URL, make_url


def sqlalchemy_url(url: str) -> URL:
    """Aceita o formato dos provedores (postgresql://) e usa o driver psycopg 3."""
    parsed = make_url(url)
    if parsed.drivername in ("postgresql", "postgres"):
        parsed = parsed.set(drivername="postgresql+psycopg")
    return parsed
