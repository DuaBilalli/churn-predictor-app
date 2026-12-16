# Churn Predictor: Bank Customer Churn App

A full-stack ML web app that predicts whether a bank customer will leave and explains which factors drove each prediction.

**🔗 Live demo:** https://churn-predictor-app-tau.vercel.app
**📄 API docs:** https://churn-predictor-api-4bfl.onrender.com/docs

> The API runs on Render's free tier. After a period of inactivity, the first request can take up to a minute while the server wakes up.

![Churn Predictor screenshot](docs/screenshot.png)

## Features

- Predicts a customer's churn probability and labels the risk as low, medium or high
- Explains every prediction with the 3 most influential factors (SHAP)
- Validates input on the server (allowed ranges and categories)
- One-click example customers (high risk and low risk) for a quick demo
- Mobile-first, responsive interface
- Automated API tests

## Tech Stack

| Layer | Tools |
|-------|-------|
| Machine learning | Python, pandas, scikit-learn, imbalanced-learn (SMOTE), SHAP |
| Backend | FastAPI, Pydantic, pytest |
| Frontend | React (Vite), CSS |
| Deployment | Docker + Render (API), Vercel (frontend) |

## Architecture

```
┌──────────────────────┐   POST /predict   ┌──────────────────────────────────┐
│   React app          │ ────────────────▶ │   FastAPI (Docker on Render)     │
│   (Vercel)           │ ◀──────────────── │                                  │
└──────────────────────┘   JSON response   │  1. Validate input (Pydantic)    │
                                           │  2. Same feature engineering     │
                                           │     as in training               │
                                           │  3. Random Forest pipeline       │
                                           │     → churn probability          │
                                           │  4. SHAP → top 3 factors         │
                                           └──────────────────────────────────┘
```

- The trained model is saved as a single scikit-learn pipeline (preprocessing + model), so the API applies exactly the same transformations used during training.
- The API reuses the training code's feature engineering instead of duplicating it, which keeps training and inference consistent.
- CORS only allows requests from the deployed frontend and from localhost.

## API

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/health` | Health check |
| POST | `/predict` | Churn probability, risk level and top factors for one customer |

**Example request:**

```json
{
  "CreditScore": 619, "Geography": "France", "Gender": "Female", "Age": 42,
  "Tenure": 2, "Balance": 0, "NumOfProducts": 1, "HasCrCard": 1,
  "IsActiveMember": 1, "EstimatedSalary": 101348.88,
  "Satisfaction Score": 2, "Card Type": "DIAMOND", "Point Earned": 464
}
```

**Example response:**

```json
{
  "probability": 0.61,
  "risk": "high",
  "top_factors": [
    {"feature": "Age", "value": 42, "impact": 0.0887, "effect": "increases"},
    {"feature": "NumOfProducts", "value": 1, "impact": 0.0617, "effect": "increases"},
    {"feature": "IsActiveMember", "value": 1, "impact": -0.0459, "effect": "decreases"}
  ]
}
```

Invalid input (for example `"Age": 150` or an unknown country) returns `422` with a description of the problem.

## The Model

- **Data:** 10,000 bank customers from a public Kaggle dataset
- **Data leakage:** the `Complain` column was removed. It matches churn almost perfectly (0.996 correlation) and would not be available before a customer leaves.
- **Feature engineering:** balance-to-salary ratio, zero-balance flag, age groups, inactive members with 2+ products
- **Class imbalance:** SMOTE, applied only inside cross-validation folds
- **Model selection:** Logistic Regression, Decision Tree, Random Forest and XGBoost compared with 5-fold cross-validation. Random Forest performed best and was tuned with RandomizedSearchCV.

**Test set results (Random Forest, threshold 0.5):**

| ROC-AUC | Precision | Recall | F1 | Accuracy |
|---------|-----------|--------|----|----------|
| 0.857 | 0.62 | 0.63 | 0.62 | 0.84 |

The API reports a risk level instead of a simple yes/no, because in churn prediction missing a customer who is about to leave usually costs more than a false alarm.

📊 The full ML analysis (EDA findings, leakage investigation, threshold analysis and SHAP plots) is in the notebooks of this repo and in the original project: [bank-customer-churn-prediction](https://github.com/DuaBilalli/bank-customer-churn-prediction).

## Project Structure

```
churn-predictor-app/
├── api/                    # FastAPI backend
│   ├── main.py             # /health and /predict endpoints
│   ├── schemas.py          # input validation
│   ├── explain.py          # per-prediction SHAP explanations
│   ├── requirements.txt    # backend-only dependencies
│   └── tests/              # API tests
├── frontend/               # React app (Vite)
│   └── src/
│       ├── App.jsx
│       └── components/     # CustomerForm, ResultCard
├── src/                    # ML pipeline: preprocessing, training, evaluation
├── notebooks/              # EDA, feature engineering, SHAP analysis
├── models/best_model.pkl   # trained pipeline
├── data/
├── reports/
├── Dockerfile              # backend container
└── requirements.txt        # full ML dependencies
```

## Run Locally

**1. Clone and install**

```
git clone https://github.com/DuaBilalli/churn-predictor-app
cd churn-predictor-app
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
```

**2. Start the API**

```
uvicorn api.main:app --reload
```

Open http://localhost:8000/docs

**3. Start the frontend** (in a second terminal, requires Node.js)

```
cd frontend
npm install
npm run dev
```

Open http://localhost:5173

**4. Run the tests**

```
python -m pytest api/tests -v
```

**5. Retrain the model** (optional)

```
python src/train.py
```

## Deployment

- **Backend:** Render builds the `Dockerfile` and redeploys automatically on every push to `main`.
- **Frontend:** Vercel builds the `frontend/` folder on every push. The API address is set with the `VITE_API_URL` environment variable.