"""Backend regression tests. Every database used here is temporary."""

import os
import sqlite3
import tempfile
import unittest
from contextlib import closing
from datetime import timedelta
from pathlib import Path
from unittest.mock import patch
from uuid import uuid4

import httpx


class APITests(unittest.IsolatedAsyncioTestCase):
    @classmethod
    def setUpClass(cls):
        temp = tempfile.TemporaryDirectory()
        cls.addClassCleanup(temp.cleanup)
        cls.db_path = Path(temp.name) / "api-test.db"
        with patch.dict(os.environ, {
            "DATABASE_URL": f"sqlite+aiosqlite:///{cls.db_path.as_posix()}",
            "SECRET_KEY": "test-only-secret-not-for-production-12345",
            "ALGORITHM": "HS256",
            "ACCESS_TOKEN_EXPIRE_MINUTES": "30",
            "COOKIE_SECURE": "false",
            "COOKIE_SAMESITE": "lax",
            "CORS_ORIGINS": "http://localhost:3000",
        }):
            from app.database.db import engine
            from app.main import app

        if Path(engine.url.database) != cls.db_path:
            raise RuntimeError("Tests must use the isolated SQLite database")
        cls.app = app

    def assert_status(self, response, status):
        self.assertEqual(response.status_code, status, response.text)
        return response.json() if response.content else None

    def test_openreplay_settings(self):
        from pydantic import ValidationError

        from app.schemas.config import Settings

        with patch.dict(os.environ, {"SECRET_KEY": "test-only-secret-not-for-production-12345"}, clear=True):
            defaults = Settings(_env_file=None)
            self.assertIsNone(defaults.openreplay_base_url)
            self.assertIsNone(defaults.openreplay_api_key)
            self.assertIsNone(defaults.openreplay_portal_project_key)

            with patch.dict(os.environ, {
                "OPENREPLAY_BASE_URL": "https://openreplay.example.com/v2/api",
                "OPENREPLAY_API_KEY": "test-organization-key",
                "OPENREPLAY_PORTAL_PROJECT_KEY": "test-portal-project",
            }):
                configured = Settings(_env_file=None)
                self.assertEqual(str(configured.openreplay_base_url), "https://openreplay.example.com/v2/api")
                self.assertEqual(configured.openreplay_api_key.get_secret_value(), "test-organization-key")
                self.assertNotIn("test-organization-key", repr(configured))
                self.assertEqual(configured.openreplay_portal_project_key, "test-portal-project")

            with self.assertRaises(ValidationError):
                Settings(_env_file=None, openreplay_base_url="not-a-url")

    async def test_authentication_and_management(self):
        from app.auth import create_access_token

        async with self.app.router.lifespan_context(self.app):
            transport = httpx.ASGITransport(app=self.app)
            async with httpx.AsyncClient(transport=transport, base_url="http://testserver") as client:
                self.assert_status(await client.get("/api/users/me"), 401)
                self.assert_status(await client.post("/api/users/logout", headers={"Origin": "https://untrusted.example"}), 403)

                async def signup(email, name):
                    return self.assert_status(await client.post("/api/users/signup", headers={"Origin": "http://testserver"}, json={
                        "fullname": name,
                        "email": email,
                        "department": "Engineering",
                        "password": "test-password-123",
                    }), 201)

                admin = await signup("admin@example.com", "Test Admin")
                employee = await signup("employee@example.com", "Test Employee")
                other = await signup("other@example.com", "Other Employee")
                self.assertEqual(employee["department"], "Engineering")
                self.assertNotIn("password_hash", employee)
                for bad in ({"fullname": "   "}, {"password": "p" * 129}):
                    self.assert_status(await client.post("/api/users/signup", json={
                        "fullname": "Name", "email": "bad@example.com",
                        "department": "Engineering", "password": "test-password-123", **bad,
                    }), 422)

                with closing(sqlite3.connect(self.db_path)) as connection, connection:
                    connection.execute("UPDATE users SET role = 'super_admin' WHERE email = ?", (admin["email"],))

                async def login(user):
                    self.assert_status(await client.post("/api/users/token", data={
                        "username": user["email"], "password": "test-password-123",
                    }), 200)

                await login(employee)
                self.assert_status(await client.get("/api/solutions/access"), 403)
                self.assert_status(await client.get(f"/api/users/{other['id']}/solutions"), 403)
                self.assert_status(await client.post("/api/users/logout"), 200)
                self.assert_status(await client.get("/api/users/me"), 401)

                await login(admin)
                self.assert_status(await client.patch("/api/users/me", json={"role": "Default"}), 422)
                updated = self.assert_status(await client.patch("/api/users/me", json={
                    "fullname": "Updated Admin",
                }), 200)
                self.assertEqual(updated["fullname"], "Updated Admin")
                self.assertEqual(updated["nickname"], admin["nickname"])
                self.assertEqual(updated["role"], "super_admin")

                first = self.assert_status(await client.post("/api/solutions/", json={
                    "title": "First", "url": "https://example.com/one", "description": "Original",
                }), 201)
                second = self.assert_status(await client.post("/api/solutions/", json={
                    "title": "Second", "url": "https://example.com/two", "description": "Another solution",
                }), 201)
                path = f"/api/solutions/{first['id']}"
                changed = self.assert_status(await client.patch(path, json={"description": "Updated description"}), 200)
                self.assertEqual(changed["description"], "Updated description")
                self.assertEqual(changed["title"], "First")
                self.assertEqual(changed["url"], first["url"])
                self.assert_status(await client.patch(path, json={"title": "x" * 51}), 422)
                self.assert_status(await client.patch(path, json={"title": "   "}), 422)
                self.assert_status(await client.patch(path, json={"title": None}), 422)
                self.assert_status(await client.patch(path, json={"url": "not-a-url"}), 422)
                self.assert_status(await client.patch(path, json={"url": second["url"]}), 409)
                unchanged = self.assert_status(await client.patch(path, json={}), 200)
                self.assertEqual(unchanged["url"], first["url"])
                self.assertEqual(unchanged["description"], "Updated description")

                assignment = {"user_id": employee["id"], "solution_id": first["id"]}
                self.assert_status(await client.post("/api/solutions/access", json=assignment), 201)
                self.assert_status(await client.post("/api/solutions/access", json=assignment), 400)
                records = self.assert_status(await client.get("/api/solutions/access"), 200)
                self.assertEqual(len(records), 1)
                assigned = self.assert_status(await client.get(f"/api/users/{employee['id']}/solutions"), 200)
                self.assertEqual([row["id"] for row in assigned], [first["id"]])
                self.assertEqual(self.assert_status(await client.get(f"/api/users/{other['id']}/solutions"), 200), [])
                self.assert_status(await client.get(f"/api/users/{uuid4()}/solutions"), 404)
                all_solutions = self.assert_status(await client.get("/api/solutions/mine"), 200)
                self.assertEqual({row["id"] for row in all_solutions}, {first["id"], second["id"]})

                await login(employee)
                mine = self.assert_status(await client.get("/api/solutions/mine"), 200)
                self.assertEqual([row["id"] for row in mine], [first["id"]])
                self.assert_status(await client.post(f"{path}/launch"), 204)
                self.assert_status(await client.patch(path, json={"title": "Unauthorized"}), 403)

                async with httpx.AsyncClient(transport=transport, base_url="http://testserver") as bearer_client:
                    token = client.cookies.get("access_token")
                    self.assertIsNotNone(token)
                    self.assert_status(await bearer_client.get("/api/users/me", headers={"Authorization": f"Bearer {token}"}), 200)
                    expired = create_access_token({"sub": employee["id"]}, timedelta(seconds=0))
                    self.assert_status(await bearer_client.get("/api/users/me", headers={"Authorization": f"Bearer {expired}"}), 401)

                await login(admin)
                history = self.assert_status(await client.get(
                    "/api/admin/audit-events",
                    params={"user_id": employee["id"], "action": "solution.launched"},
                ), 200)
                self.assertEqual([row["target_id"] for row in history["items"]], [first["id"]])
                self.assert_status(await client.delete(f"/api/solutions/access/{employee['id']}/{first['id']}"), 204)
                self.assertEqual(self.assert_status(await client.get("/api/solutions/access"), 200), [])
                self.assert_status(await client.post("/api/solutions/access", json=assignment), 201)
                self.assert_status(await client.delete(path), 204)
                self.assertEqual(self.assert_status(await client.get("/api/solutions/access"), 200), [])
                self.assert_status(await client.delete(f"/api/users/{employee['id']}"), 204)

                docs = self.app.openapi()
                self.assertIn("APIKeyCookie", docs["components"]["securitySchemes"])
                self.assertIn("HTTPBearer", docs["components"]["securitySchemes"])

    async def test_existing_department_migration(self):
        from sqlalchemy.ext.asyncio import create_async_engine

        from app.database.db import ensure_department_column

        with tempfile.TemporaryDirectory() as temp:
            path = Path(temp) / "legacy.db"
            with closing(sqlite3.connect(path)) as connection, connection:
                connection.execute("CREATE TABLE users (id TEXT PRIMARY KEY, fullname TEXT NOT NULL)")
                connection.execute("INSERT INTO users VALUES ('old-user', 'Existing Employee')")
                connection.execute("CREATE TABLE user_solution_access (id TEXT PRIMARY KEY, user_id TEXT REFERENCES users(id))")
                connection.execute("INSERT INTO user_solution_access VALUES ('existing-access', 'old-user')")
            engine = create_async_engine(f"sqlite+aiosqlite:///{path.as_posix()}")
            try:
                async with engine.begin() as connection:
                    await connection.run_sync(ensure_department_column)
                    await connection.run_sync(ensure_department_column)
                with closing(sqlite3.connect(path)) as connection:
                    self.assertEqual(connection.execute("SELECT * FROM users").fetchall(), [("old-user", "Existing Employee", "Unspecified")])
                    self.assertEqual(connection.execute("SELECT * FROM user_solution_access").fetchall(), [("existing-access", "old-user")])
            finally:
                await engine.dispose()
