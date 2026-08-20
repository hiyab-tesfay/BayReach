import os
import tempfile
from collections.abc import Generator
from pathlib import Path

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import delete

TEST_DATABASE = Path(tempfile.gettempdir()) / "bayreach-fastapi-tests.sqlite3"
os.environ["DATABASE_URL"] = f"sqlite+pysqlite:///{TEST_DATABASE}"
os.environ["ADMIN_PASSWORD"] = "test-admin-password"
os.environ["OPENAI_API_KEY"] = ""
os.environ["ENVIRONMENT"] = "test"

from app.database import Base, SessionLocal, engine  # noqa: E402
from app.main import app  # noqa: E402
from app.models import (  # noqa: E402
    AdminConfig,
    Bookmark,
    Category,
    Notification,
    Program,
    Review,
    Submission,
)

Base.metadata.create_all(bind=engine)


@pytest.fixture(autouse=True)
def clean_database() -> Generator[None, None, None]:
    with SessionLocal() as db:
        for model in [Bookmark, Review, Notification, Submission, AdminConfig, Category, Program]:
            db.execute(delete(model))
        db.commit()
    yield


@pytest.fixture
def client() -> Generator[TestClient, None, None]:
    with TestClient(app) as test_client:
        yield test_client


@pytest.fixture
def program() -> Generator[Program, None, None]:
    with SessionLocal() as db:
        item = Program(
            title="Bay Tech Internship",
            organization="BayReach Labs",
            category="stem",
            type="internship",
            city="Oakland",
            district="East Bay",
            is_free=True,
            grade_min=9,
            grade_max=12,
            description="A hands-on technology internship for Bay Area students.",
            application_url="https://example.com/apply",
            deadline="2099-09-01",
            career_pathway="Technology",
            tags=["coding", "technology"],
            latitude=37.8044,
            longitude=-122.2712,
            is_featured=True,
        )
        db.add(item)
        db.commit()
        db.refresh(item)
        yield item
