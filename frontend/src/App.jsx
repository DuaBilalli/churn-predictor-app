import { useState } from "react";
import "./App.css";
import CustomerForm from "./components/CustomerForm";
import ResultCard from "./components/ResultCard";

const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:8000";

function App() {
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  async function handlePredict(customer) {
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const response = await fetch(`${API_URL}/predict`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(customer),
      });
      if (!response.ok) throw new Error(`Server error (${response.status})`);
      setResult(await response.json());
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="container">
      <h1>Churn Predictor</h1>
      <p className="subtitle">
        Predict whether a bank customer is likely to leave.
      </p>

      <CustomerForm onSubmit={handlePredict} />

      {loading && <p className="status">Predicting…</p>}
      {error && <p className="status error">{error}</p>}
      {result && <ResultCard result={result} />}
    </main>
  );
}

export default App;