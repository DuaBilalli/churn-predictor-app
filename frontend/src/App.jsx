import { useState } from "react";
import "./App.css";
import CustomerForm, { DEFAULT_CUSTOMER } from "./components/CustomerForm";
import ResultCard from "./components/ResultCard";

const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:8000";

const EXAMPLES = {
  high: {
    CreditScore: 619, Geography: "Germany", Gender: "Female", Age: 42,
    Tenure: 8, Balance: 132796.04, NumOfProducts: 3, EstimatedSalary: 191821.35,
    "Satisfaction Score": 5, "Card Type": "SILVER", "Point Earned": 845,
    HasCrCard: 1, IsActiveMember: 1,
  },
  low: {
    CreditScore: 726, Geography: "France", Gender: "Female", Age: 24,
    Tenure: 6, Balance: 0, NumOfProducts: 2, EstimatedSalary: 54724.03,
    "Satisfaction Score": 4, "Card Type": "GOLD", "Point Earned": 477,
    HasCrCard: 1, IsActiveMember: 1,
  },
};

function App() {
  const [customer, setCustomer] = useState(DEFAULT_CUSTOMER);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  async function predict(data) {
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const response = await fetch(`${API_URL}/predict`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error(`Server error (${response.status})`);
      setResult(await response.json());
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  function loadExample(name) {
    setCustomer(EXAMPLES[name]);
    predict(EXAMPLES[name]);
  }

  return (
    <main className="container">
      <h1>Churn Predictor</h1>
      <p className="subtitle">
        Predict whether a bank customer is likely to leave.
      </p>

      <div className="examples">
        <button type="button" className="secondary" onClick={() => loadExample("high")}>
          Try a high-risk customer
        </button>
        <button type="button" className="secondary" onClick={() => loadExample("low")}>
          Try a low-risk customer
        </button>
      </div>

      <CustomerForm
        customer={customer}
        onChange={setCustomer}
        onSubmit={() => predict(customer)}
      />

      {loading && <p className="status">Predicting…</p>}
      {error && <p className="status error">{error}</p>}
      {result && <ResultCard result={result} />}
    </main>
  );
}

export default App;