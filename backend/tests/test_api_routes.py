from unittest.mock import AsyncMock, MagicMock
from fastapi.testclient import TestClient
from app.main import app
from app.db.session import get_db


async def mock_get_db():
    mock_session = AsyncMock()
    mock_execute_res = MagicMock()
    mock_execute_res.scalar.return_value = 0
    mock_execute_res.scalar_one_or_none.return_value = None
    mock_execute_res.scalars.return_value.all.return_value = []
    mock_execute_res.all.return_value = []
    mock_session.execute = AsyncMock(return_value=mock_execute_res)
    yield mock_session


app.dependency_overrides[get_db] = mock_get_db

client = TestClient(app)


def test_healthz_endpoint():
    response = client.get("/healthz")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "ok"
    assert data["service"] == "interloc-gateway"


def test_root_endpoint():
    response = client.get("/")
    assert response.status_code == 200
    data = response.json()
    assert "endpoints" in data
    assert data["endpoints"]["scan"] == "/api/v1/scan"
    assert data["endpoints"]["metrics"] == "/api/v1/metrics"


def test_scan_text_scam_detection():
    payload = {
        "text": "URGENT: Your electricity connection will be disconnected tonight at 10 PM. Call 9876543210 or pay Rs 9450 to discom@okaxis"
    }
    response = client.post("/api/v1/scan/text", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert data["risk_tier"] == "DANGEROUS"
    assert data["detected_category"] == "UTILITY_DISCONNECTION"
    assert "discom@okaxis" in data["extracted_entities"]["vpas"]
    assert 9450.0 in data["extracted_entities"]["amounts"]
    assert data["micro_lesson"] is not None


def test_scan_message_alias():
    payload = {
        "text": "URGENT electricity disconnection. Pay Rs 9450 to discom@okaxis"
    }
    response = client.post("/api/v1/scan/message", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert data["risk_tier"] == "DANGEROUS"


def test_scan_text_legitimate():
    payload = {"text": "Hey Animesh, are we still meeting for lunch at 1 PM today?"}
    response = client.post("/api/v1/scan/text", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert data["risk_tier"] == "SAFE"
    assert data["detected_category"] == "LEGITIMATE"


def test_scan_url_lookalike():
    payload = {"url": "https://sbi-online-kyc-verify.top/login"}
    response = client.post("/api/v1/scan/url", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert data["risk_tier"] == "DANGEROUS"
    assert data["is_lookalike"] is True
    assert data["impersonated_brand"] == "sbi"
    assert data["suspicious_tld"] is True


def test_scan_url_legitimate():
    payload = {"url": "https://www.hdfcbank.com"}
    response = client.post("/api/v1/scan/url", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert data["risk_tier"] == "SAFE"
    assert data["is_lookalike"] is False


def test_client_manifest_endpoint():
    response = client.get("/api/v1/client/manifest")
    assert response.status_code == 200
    data = response.json()
    assert data["version"] == "1.0.0"
    assert "publish_id" in data
    assert "bundle_url" in data
    assert "sha256_checksum" in data


def test_system_telemetry_metrics():
    response = client.get("/api/v1/metrics")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "OPERATIONAL"
    assert "sla_telemetry" in data
    assert data["sla_telemetry"]["sla_target_ms"] == 45
    assert "transaction_volume" in data
    assert "engine_manifest" in data
