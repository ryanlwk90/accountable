"""Authentication and record attribution tests."""

import jwt
import pytest
from accountable.main import app
from fastapi.testclient import TestClient


def _make_token(secret: str, email: str = "alice@example.com") -> str:
    return jwt.encode({"sub": "user-123", "email": email, "aud": "authenticated"}, secret, algorithm="HS256")


@pytest.mark.parametrize(
    ("method", "path"),
    [
        ("GET", "/api/meta"),
        ("GET", "/api/organizations"),
        ("POST", "/api/organizations"),
        ("GET", "/api/contacts"),
        ("POST", "/api/contacts"),
        ("GET", "/api/deals"),
        ("POST", "/api/deals"),
        ("POST", "/api/activities"),
        ("GET", "/api/dashboard"),
    ],
)
def test_unauthenticated_requests_return_401(database, monkeypatch: pytest.MonkeyPatch, method: str, path: str) -> None:
    monkeypatch.delenv("ACCOUNTABLE_AUTH_MODE", raising=False)
    monkeypatch.setenv("SUPABASE_JWT_SECRET", "a" * 32)
    client = TestClient(app, base_url="http://localhost")

    kwargs: dict = {"json": {}} if method == "POST" else {}
    response = client.request(method, path, **kwargs)
    assert response.status_code == 401

    bad = client.request(method, path, headers={"Authorization": "Bearer not-a-jwt"}, **kwargs)
    assert bad.status_code == 401


def test_jwt_sets_attribution_and_ignores_body(database, monkeypatch: pytest.MonkeyPatch) -> None:
    secret = "a" * 32
    monkeypatch.delenv("ACCOUNTABLE_AUTH_MODE", raising=False)
    monkeypatch.setenv("SUPABASE_JWT_SECRET", secret)

    alice_client = TestClient(
        app,
        base_url="http://localhost",
        headers={"Authorization": f"Bearer {_make_token(secret, 'alice@example.com')}"},
    )
    bob_client = TestClient(
        app, base_url="http://localhost", headers={"Authorization": f"Bearer {_make_token(secret, 'bob@example.com')}"}
    )

    created = alice_client.post(
        "/api/organizations",
        json={"name": "Acme Corp", "created_by": "spoofed@example.com", "updated_by": "spoofed@example.com"},
    )
    assert created.status_code == 201
    org = created.json()
    assert org["created_by"] == "alice@example.com"
    assert org["updated_by"] == "alice@example.com"

    updated = bob_client.patch(f"/api/organizations/{org['id']}", json={"industry": "Tech"})
    assert updated.status_code == 200
    assert updated.json()["created_by"] == "alice@example.com"
    assert updated.json()["updated_by"] == "bob@example.com"


def test_activity_timeline_includes_created_by(api: TestClient) -> None:
    org = api.post("/api/organizations", json={"name": "Timeline Org"}).json()
    contact = api.post("/api/contacts", json={"name": "Jane Doe", "organization_id": org["id"]}).json()
    act = api.post(
        "/api/activities",
        json={"type": "note", "contact_id": contact["id"], "description": "Initial call"},
        headers={"Authorization": "Bearer test-user:carol@example.com"},
    )
    assert act.status_code == 201
    assert act.json()["created_by"] == "carol@example.com"

    detail = api.get(f"/api/contacts/{contact['id']}/timeline").json()
    entries = detail["entries"]
    assert len(entries) == 1
    assert entries[0]["created_by"] == "carol@example.com"
