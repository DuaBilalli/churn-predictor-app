import sys
from pathlib import Path
import joblib
import pandas as pd
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

ROOT = Path(__file__).resolve().parent.parent
sys.path.append(str(ROOT / "src"))

from predict import prepare_new_data
from api.schemas import Customer
from api.explain import Explainer

app = FastAPI(title="Bank Churn Predictor API")

ALLOWED_ORIGINS = [
    "https://churn-predictor-app-tau.vercel.app", # production frontend
    "http://localhost:5173" # local development
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"]
)

model = joblib.load(ROOT / "models" / "best_model.pkl")
explainer = Explainer(model)

def risk_level(p: float):
    if p<0.3:
        return "low"
    elif p<0.6:
        return "medium"
    
    return "high"

@app.get("/health")
def health():
    return {"status": "ok"}

@app.post("/predict")
def predict(customer: Customer):
    df = pd.DataFrame([customer.model_dump(by_alias=True)])
    X = prepare_new_data(df)
    p = float(model.predict_proba(X)[0,1])
    return {"probability": round(p,4), "risk": risk_level(p), "top_factors": explainer.top_factors(X)}