from fastapi.testclient import TestClient

from app.database import SessionLocal
from app.models import Category, Program


def test_health_and_not_found_contract(client: TestClient) -> None:
    response = client.get("/api/healthz")
    assert response.status_code == 200
    assert response.json() == {"status": "ok"}

    missing = client.get("/api/does-not-exist")
    assert missing.status_code == 404
    assert missing.json() == {"error": "Not found"}

    openapi = client.get("/openapi.json")
    assert openapi.status_code == 200
    assert "/api/programs" in openapi.json()["paths"]


def test_categories_include_program_counts(client: TestClient, program: Program) -> None:
    with SessionLocal() as db:
        db.add(
            Category(
                name="STEM",
                slug="stem",
                icon="⚙️",
                description="Science and technology opportunities.",
            )
        )
        db.commit()

    response = client.get("/api/categories")
    assert response.status_code == 200
    assert response.json()[0]["count"] == 1


def test_program_filters_and_ratings(client: TestClient, program: Program) -> None:
    created = client.post(
        "/api/reviews",
        json={
            "programId": program.id,
            "rating": 5,
            "comment": "Excellent experience",
            "reviewerName": "Student",
            "gradeLevel": 11,
        },
    )
    assert created.status_code == 201

    response = client.get("/api/programs", params={"city": "Oakland", "isFree": "true"})
    assert response.status_code == 200
    assert len(response.json()) == 1
    assert response.json()[0]["title"] == "Bay Tech Internship"
    assert response.json()[0]["averageRating"] == 5.0
    assert response.json()[0]["reviewCount"] == 1

    detail = client.get(f"/api/programs/{program.id}")
    assert detail.status_code == 200
    assert detail.json()["applicationUrl"] == "https://example.com/apply"


def test_bookmark_lifecycle(client: TestClient, program: Program) -> None:
    payload = {"programId": program.id, "sessionId": "student-session"}
    first = client.post("/api/bookmarks", json=payload)
    duplicate = client.post("/api/bookmarks", json=payload)
    assert first.status_code == 201
    assert duplicate.status_code == 201
    assert duplicate.json()["id"] == first.json()["id"]

    listed = client.get("/api/bookmarks", params={"sessionId": "student-session"})
    assert listed.status_code == 200
    assert listed.json()[0]["program"]["title"] == "Bay Tech Internship"

    deleted = client.delete(f"/api/bookmarks/{first.json()['id']}")
    assert deleted.status_code == 204
    assert client.get("/api/bookmarks", params={"sessionId": "student-session"}).json() == []


def test_admin_program_delete_cascades(client: TestClient, program: Program) -> None:
    bookmark = client.post(
        "/api/bookmarks",
        json={"programId": program.id, "sessionId": "student-session"},
    )
    assert bookmark.status_code == 201

    deleted = client.delete(
        f"/api/admin/programs/{program.id}",
        headers={"x-admin-password": "test-admin-password"},
    )
    assert deleted.status_code == 204
    assert client.get("/api/bookmarks", params={"sessionId": "student-session"}).json() == []


def test_notifications_and_chat_configuration(client: TestClient, program: Program) -> None:
    subscribed = client.post(
        "/api/notifications/subscribe",
        json={
            "email": "STUDENT@example.com",
            "sessionId": "student-session",
            "programId": program.id,
        },
    )
    assert subscribed.status_code == 201
    assert subscribed.json()["notification"]["email"] == "student@example.com"

    duplicate = client.post(
        "/api/notifications/subscribe",
        json={
            "email": "student@example.com",
            "sessionId": "another-session",
            "programId": program.id,
        },
    )
    assert duplicate.status_code == 200
    assert duplicate.json()["message"] == "Already subscribed"

    chat = client.post("/api/chat", json={"message": "Show me coding programs"})
    assert chat.status_code == 503
    assert "OPENAI_API_KEY" in chat.json()["error"]


def test_submission_and_admin_workflow(client: TestClient) -> None:
    payload = {
        "orgName": "Community Org",
        "contactName": "Organizer",
        "contactEmail": "organizer@example.com",
        "title": "Community Leadership Lab",
        "category": "leadership",
        "type": "summer_program",
        "city": "Berkeley",
        "isFree": True,
        "gradeMin": 9,
        "gradeMax": 12,
        "description": "A leadership program for local high school students.",
        "applicationUrl": "https://example.com/leadership",
    }
    submitted = client.post("/api/submissions", json=payload)
    assert submitted.status_code == 201

    unauthorized = client.get("/api/admin/submissions")
    assert unauthorized.status_code == 401

    headers = {"x-admin-password": "test-admin-password"}
    submissions = client.get("/api/admin/submissions", headers=headers)
    assert submissions.status_code == 200
    submission_id = submissions.json()[0]["id"]

    approved = client.put(
        f"/api/admin/submissions/{submission_id}/approve",
        headers=headers,
    )
    assert approved.status_code == 200
    assert approved.json()["program"]["organization"] == "Community Org"

    stats = client.get("/api/admin/stats", headers=headers)
    assert stats.status_code == 200
    assert stats.json()["totalPrograms"] == 1
