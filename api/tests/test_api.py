from fastapi.testclient import TestClient
from api.main import app

client = TestClient(app)

CUSTOMER = {
    "CreditScore": 619, "Geography": "France", "Gender": "Female", "Age": 42,
    "Tenure": 2, "Balance": 0, "NumOfProducts": 1, "HasCrCard": 1,
    "IsActiveMember": 1, "EstimatedSalary": 101348.88,
    "Satisfaction Score": 2, "Card Type": "DIAMOND", "Point Earned": 464,
}

def test_health():
    r = client.get("/health")
    assert r.status_code == 200
    assert r.json() == {"status": "ok"}

def test_predict_valid_customer():
    r = client.post("/predict", json=CUSTOMER)
    assert r.status_code == 200
    body = r.json()
    assert 0 <= body["probability"] <= 1
    assert body["risk"] in {"low", "medium", "high"}
    assert len(body["top_factors"]) == 3

def test_predict_rejects_invalid_age():
    r = client.post("/predict", json={**CUSTOMER, "Age": 150})
    assert r.status_code == 422

def test_predict_rejects_unknown_country():
    r = client.post("/predict", json={**CUSTOMER, "Geography": "Italy"})
    assert r.status_code == 422