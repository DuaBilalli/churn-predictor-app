import { useState } from "react";

const FIELDS = [
  { name: "CreditScore", label: "Credit score", type: "number", min: 300, max: 900 },
  { name: "Geography", label: "Country", type: "select", options: ["France", "Spain", "Germany"] },
  { name: "Gender", label: "Gender", type: "select", options: ["Female", "Male"] },
  { name: "Age", label: "Age", type: "number", min: 18, max: 100 },
  { name: "Tenure", label: "Years with the bank", type: "number", min: 0, max: 10 },
  { name: "Balance", label: "Balance (€)", type: "number", min: 0, step: "0.01" },
  { name: "NumOfProducts", label: "Number of products", type: "number", min: 1, max: 4 },
  { name: "EstimatedSalary", label: "Estimated salary (€)", type: "number", min: 0, step: "0.01" },
  { name: "Satisfaction Score", label: "Satisfaction (1–5)", type: "number", min: 1, max: 5 },
  { name: "Card Type", label: "Card type", type: "select", options: ["SILVER", "GOLD", "PLATINUM", "DIAMOND"] },
  { name: "Point Earned", label: "Points earned", type: "number", min: 0 },
  { name: "HasCrCard", label: "Has a credit card", type: "checkbox" },
  { name: "IsActiveMember", label: "Active member", type: "checkbox" },
];

export const DEFAULT_CUSTOMER = {
  CreditScore: 650, Geography: "France", Gender: "Female", Age: 40,
  Tenure: 5, Balance: 50000, NumOfProducts: 1, EstimatedSalary: 60000,
  "Satisfaction Score": 3, "Card Type": "GOLD", "Point Earned": 500,
  HasCrCard: 1, IsActiveMember: 1,
};

function CustomerForm({ onSubmit }) {
  const [customer, setCustomer] = useState(DEFAULT_CUSTOMER);

  function handleChange(field, event) {
    let value;
    if (field.type === "checkbox") value = event.target.checked ? 1 : 0;
    else if (field.type === "number") value = Number(event.target.value);
    else value = event.target.value;

    setCustomer({ ...customer, [field.name]: value });
  }

  function handleSubmit(event) {
    event.preventDefault(); // stop the page from reloading
    onSubmit(customer);
  }

  return (
    <form className="card form" onSubmit={handleSubmit}>
      {FIELDS.map((field) => (
        <label key={field.name} className={field.type === "checkbox" ? "check" : "field"}>
          <span>{field.label}</span>

          {field.type === "select" ? (
            <select
              value={customer[field.name]}
              onChange={(e) => handleChange(field, e)}
            >
              {field.options.map((o) => <option key={o}>{o}</option>)}
            </select>
          ) : field.type === "checkbox" ? (
            <input
              type="checkbox"
              checked={customer[field.name] === 1}
              onChange={(e) => handleChange(field, e)}
            />
          ) : (
            <input
              type="number"
              min={field.min}
              max={field.max}
              step={field.step ?? 1}
              value={customer[field.name]}
              onChange={(e) => handleChange(field, e)}
              required
            />
          )}
        </label>
      ))}

      <button type="submit">Predict churn</button>
    </form>
  );
}

export default CustomerForm;