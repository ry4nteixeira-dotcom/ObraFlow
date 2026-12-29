from collections.abc import Callable, Iterator

import pytest
from fastapi import FastAPI
from sqlalchemy.engine import URL

from app.core.config import Settings, load_settings
from app.main import create_app

MakeSettings = Callable[..., Settings]
MakeApp = Callable[..., FastAPI]


@pytest.fixture
def make_settings(app_url: URL) -> MakeSettings:
    def build(**environ: str) -> Settings:
        base = {
            "DATABASE_URL": app_url.set(drivername="postgresql").render_as_string(
                hide_password=False
            ),
            "APP_ENV": "test",
            "APP_ORIGIN": "http://localhost:5173",
        }
        return load_settings(base | environ)

    return build


@pytest.fixture
def make_app(make_settings: MakeSettings) -> Iterator[MakeApp]:
    built: list[FastAPI] = []

    def build(**environ: str) -> FastAPI:
        built.append(create_app(make_settings(**environ)))
        return built[-1]

    yield build
    for application in built:
        application.state.engine.dispose()
