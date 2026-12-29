import os

os.environ.setdefault("GEMINI_API_KEY", "ci-test-gemini-key")

from fastapi.testclient import TestClient  # noqa: E402
from app.main import app  # noqa: E402
from app.services.gemini_client import gemini_client  # noqa: E402

client = TestClient(app)


def test_health_check():
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json() == {"status": "healthy", "service": "CogniSuite API"}


def test_root():
    response = client.get("/")
    assert response.status_code == 200
    assert "Welcome to CogniSuite API" in response.json()["message"]


def test_generate_data(monkeypatch):
    async def mock_generate_data_schema(description: str, record_count: int = 5):
        return {
            "schema": {"id": "int", "name": "str"},
            "data": [{"id": i, "name": f"User {i}"} for i in range(record_count)],
        }

    monkeypatch.setattr(gemini_client, "generate_data_schema", mock_generate_data_schema)

    response = client.post(
        "/api/generate-data",
        json={"description": "Test data", "record_count": 5},
    )
    assert response.status_code == 200
    data = response.json()
    assert "data" in data
    assert "schema" in data
    assert len(data["data"]) == 5


def test_analyze_code(monkeypatch):
    async def mock_analyze_code(code: str, language: str = "python"):
        return {
            "improvements": ["Add docstrings"],
            "quality_score": 8.5,
            "complexity_analysis": "O(1) time complexity",
            "security_concerns": ["No major security issues found"],
        }

    monkeypatch.setattr(gemini_client, "analyze_code", mock_analyze_code)

    response = client.post(
        "/api/analyze-code",
        json={"code": "def hello(): print('Hello World')", "language": "python"},
    )
    assert response.status_code == 200
    data = response.json()
    assert "improvements" in data
    assert "quality_score" in data
