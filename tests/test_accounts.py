"""Accounts own projects, and account sessions only see those projects' runs."""

import os
import tempfile
from datetime import datetime, timezone
from pathlib import Path

_db_dir = tempfile.mkdtemp()
os.environ["DATABASE_URL"] = f"sqlite:///{Path(_db_dir) / 'accounts.db'}"

from fastapi.testclient import TestClient  # noqa: E402

from backend.api.main import app  # noqa: E402
from backend.models.database import init_db  # noqa: E402

init_db()
client = TestClient(app)


def _signup(email: str = "builder@example.com") -> dict:
    response = client.post(
        "/auth/signup",
        json={"name": "Builder", "email": email, "password": "correct horse battery"},
    )
    assert response.status_code == 201, response.text
    return response.json()


def _trace(trace_id: str) -> dict:
    now = datetime.now(timezone.utc).isoformat()
    return {
        "id": trace_id,
        "workflow_id": "schedule-manager",
        "started_at": now,
        "completed_at": now,
        "status": "completed",
        "input_data": {},
        "metadata": {},
        "events": [],
        "validation_results": [],
    }


def test_signup_login_and_me():
    created = _signup()
    assert created["user"]["email"] == "builder@example.com"
    assert created["token"].startswith("swarmos_session_")
    assert "password" not in str(created).lower()

    duplicate = client.post(
        "/auth/signup",
        json={"name": "Again", "email": "BUILDER@example.com", "password": "another password"},
    )
    assert duplicate.status_code == 409

    wrong = client.post(
        "/auth/login", json={"email": "builder@example.com", "password": "wrong password"}
    )
    assert wrong.status_code == 401

    logged_in = client.post(
        "/auth/login", json={"email": "builder@example.com", "password": "correct horse battery"}
    )
    assert logged_in.status_code == 200
    headers = {"Authorization": f"Bearer {logged_in.json()['token']}"}
    assert client.get("/auth/me", headers=headers).json()["name"] == "Builder"


def test_anonymous_users_cannot_create_projects():
    assert client.post("/projects", json={"name": "Anonymous"}).status_code == 401
    assert client.post("/account/projects", json={"name": "Anonymous"}).status_code == 401


def test_an_existing_project_key_can_be_claimed_by_an_account():
    from backend.api.main import hash_key
    from backend.models.database import ProjectDB, SessionLocal

    db = SessionLocal()
    db.add(ProjectDB(id="legacy-project", name="Legacy project", key_hash=hash_key("swarmos_legacy_test")))
    db.commit()
    db.close()

    account = _signup("claim@example.com")
    headers = {"Authorization": f"Bearer {account['token']}"}
    claimed = client.post(
        "/account/projects/claim", json={"api_key": "swarmos_legacy_test"}, headers=headers
    )
    assert claimed.status_code == 200, claimed.text
    assert claimed.json()["name"] == "Legacy project"

    stranger = _signup("claim-stranger@example.com")
    stranger_headers = {"Authorization": f"Bearer {stranger['token']}"}
    conflict = client.post(
        "/account/projects/claim", json={"api_key": "swarmos_legacy_test"}, headers=stranger_headers
    )
    assert conflict.status_code == 409


def test_short_password_and_bad_email_are_rejected():
    assert client.post(
        "/auth/signup", json={"name": "A", "email": "a@example.com", "password": "short"}
    ).status_code == 400
    assert client.post(
        "/auth/signup", json={"name": "A", "email": "not-an-email", "password": "long enough"}
    ).status_code == 400


def test_account_projects_and_runs_stay_with_the_account():
    owner = _signup("owner@example.com")
    owner_headers = {"Authorization": f"Bearer {owner['token']}"}
    project = client.post(
        "/account/projects", json={"name": "Schedule Manager"}, headers=owner_headers
    )
    assert project.status_code == 201, project.text
    cli_key = project.json()["api_key"]
    cli_headers = {"Authorization": f"Bearer {cli_key}"}

    posted = client.post("/traces", json=_trace("account-trace"), headers=cli_headers)
    assert posted.status_code == 201

    assert client.get("/traces", headers=owner_headers).json()[0]["id"] == "account-trace"
    assert client.get("/traces/account-trace", headers=owner_headers).status_code == 200
    assert [item["name"] for item in client.get("/account/projects", headers=owner_headers).json()] == [
        "Schedule Manager"
    ]

    stranger = _signup("stranger@example.com")
    stranger_headers = {"Authorization": f"Bearer {stranger['token']}"}
    assert client.get("/traces", headers=stranger_headers).json() == []
    assert client.get("/traces/account-trace", headers=stranger_headers).status_code == 404

    rotated = client.post(
        f"/account/projects/{project.json()['id']}/rotate-key", headers=owner_headers
    )
    assert rotated.status_code == 200
    new_key = rotated.json()["api_key"]
    assert client.get("/projects/current", headers=cli_headers).status_code == 401
    assert client.get("/projects/current", headers={"Authorization": f"Bearer {new_key}"}).status_code == 200


def test_logout_ends_the_session():
    account = _signup("logout@example.com")
    headers = {"Authorization": f"Bearer {account['token']}"}
    assert client.post("/auth/logout", headers=headers).status_code == 204
    assert client.get("/auth/me", headers=headers).status_code == 401
