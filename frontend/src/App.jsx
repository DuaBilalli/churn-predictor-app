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
      if (!response.ok) {
        throw new Error(`The prediction API returned an error (${response.status}). Check the values and try again.`);
      }
      setResult(await response.json());
    } catch (err) {
      setError(
        err instanceof TypeError
          ? "Couldn't reach the prediction API. Make sure it's running, then try again."
          : err.message
      );
    } finally {
      setLoading(false);
    }
  }

  function loadExample(name) {
    setCustomer(EXAMPLES[name]);
    predict(EXAMPLES[name]);
  }

  return (
    <div className="page">
      <header className="header">
        <p className="brand">Churn Predictor</p>
        <h1>Will this customer leave the bank?</h1>
        <p className="intro">
          Enter a customer's details to get a churn estimate from a Random Forest
          model, along with the factors that pushed it up or down.
        </p>
        <div className="examples">
          <button type="button" className="ghost" onClick={() => loadExample("high")}>
            Load a high-risk customer
          </button>
          <button type="button" className="ghost" onClick={() => loadExample("low")}>
            Load a low-risk customer
          </button>
        </div>
      </header>

      <main className="layout">
        <CustomerForm
          customer={customer}
          onChange={setCustomer}
          onSubmit={() => predict(customer)}
          loading={loading}
        />

        <aside className="panel">
          {loading && <p className="panel-message">Calculating the risk…</p>}
          {error && <p className="panel-message error">{error}</p>}
          {result && <ResultCard result={result} />}
          {!loading && !error && !result && (
            <p className="panel-message">
              Fill in the form, or load an example customer, to see their churn risk here.
            </p>
          )}
        </aside>
      </main>

      <footer className="footer">
        Built with React, FastAPI and scikit-learn.{" "}
        <a href="https://github.com/DuaBilalli/churn-predictor-app" target="_blank" rel="noreferrer">
          View the source on GitHub
        </a>
      </footer>
    </div>
  );
}

export default App;