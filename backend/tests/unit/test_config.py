import pytest

from app.core.config import ConfigError, load_settings
from app.main import create_app

VALID = {
    "DATABASE_URL": "postgresql://obraflux_app:s3nh4-secreta@localhost:5432/obraflux",
    "APP_ENV": "development",
    "APP_ORIGIN": "http://localhost:5173",
}


def test_valid_environment_loads_with_diag_off() -> None:
    settings = load_settings(VALID)

    assert settings.app_env == "development"
    assert settings.diag_enabled is False
    assert settings.version == "dev"


def test_version_is_the_deployed_commit() -> None:
    assert load_settings(VALID | {"RENDER_GIT_COMMIT": "abc123"}).version == "abc123"


@pytest.mark.parametrize("name", sorted(VALID))
@pytest.mark.parametrize("value", [None, ""])
def test_missing_variable_stops_the_start(name: str, value: str | None) -> None:
    environ = dict(VALID)
    if value is None:
        del environ[name]
    else:
        environ[name] = value

    with pytest.raises(ConfigError, match=name):
        load_settings(environ)


@pytest.mark.parametrize(
    ("name", "changes"),
    [
        ("APP_ENV", {"APP_ENV": "prod"}),
        ("APP_ORIGIN", {"APP_ORIGIN": "localhost"}),
        ("APP_ORIGIN", {"APP_ORIGIN": "https://exemplo.com/app"}),
        ("APP_ORIGIN", {"APP_ENV": "production"}),
        ("DATABASE_URL", {"DATABASE_URL": "mysql://u:s3nh4-secreta@localhost/x"}),
        ("DATABASE_URL", {"DATABASE_URL": "s3nh4-secreta"}),
        ("DIAG_ENABLED", {"DIAG_ENABLED": "talvez"}),
    ],
)
def test_invalid_value_stops_the_start(name: str, changes: dict[str, str]) -> None:
    with pytest.raises(ConfigError, match=name) as error:
        load_settings(VALID | changes)

    assert "s3nh4-secreta" not in str(error.value)


def test_application_does_not_start_without_configuration(monkeypatch: pytest.MonkeyPatch) -> None:
    for name in VALID:
        monkeypatch.delenv(name, raising=False)

    with pytest.raises(ConfigError):
        create_app()
