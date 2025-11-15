import pytest
from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_health_check():
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json() == {"status": "healthy", "service": "CogniSuite API"}

def test_root():
    response = client.get("/")
    assert response.status_code == 200
    assert "Welcome to CogniSuite API" in response.json()["message"]

def test_generate_data():
    response = client.post("/api/generate-data", json={
        "description": "Test data",
        "record_count": 5
    })
    assert response.status_code == 200
    data = response.json()
    assert "data" in data
    assert "schema" in data

def test_analyze_code():
    response = client.post("/api/analyze-code", json={
        "code": "def hello(): print('Hello World')",
        "language": "python"
    })
    assert response.status_code == 200
    data = response.json()
    assert "improvements" in data
    assert "quality_score" in data