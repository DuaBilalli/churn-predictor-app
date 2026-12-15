const GROUPS = [
  {
    title: "Profile",
    fields: [
      { name: "Geography", label: "Country", type: "choice", options: ["France", "Spain", "Germany"] },
      { name: "Gender", label: "Gender", type: "choice", options: ["Female", "Male"] },
      { name: "Age", label: "Age", type: "number", min: 18, max: 100 },
    ],
  },
  {
    title: "Finances",
    fields: [
      { name: "CreditScore", label: "Credit score", type: "number", min: 300, max: 900 },
      { name: "Balance", label: "Account balance (€)", type: "number", min: 0, step: "0.01" },
      { name: "EstimatedSalary", label: "Yearly salary (€)", type: "number", min: 0, step: "0.01" },
    ],
  },
  {
    title: "Relationship with the bank",
    fields: [
      { name: "Tenure", label: "Years as a customer", type: "number", min: 0, max: 10 },
      { name: "Point Earned", label: "Loyalty points", type: "number", min: 0 },
      { name: "NumOfProducts", label: "Products held", type: "choice", options: [1, 2, 3, 4] },
      { name: "Card Type", label: "Card type", type: "choice", options: ["SILVER", "GOLD", "PLATINUM", "DIAMOND"] },
      { name: "Satisfaction Score", label: "Satisfaction", type: "choice", options: [1, 2, 3, 4, 5] },
      { name: "IsActiveMember", label: "Active member", type: "switch" },
      { name: "HasCrCard", label: "Has a credit card", type: "switch" },
    ],
  },
];

export const DEFAULT_CUSTOMER = {
  CreditScore: 650, Geography: "France", Gender: "Female", Age: 40,
  Tenure: 5, Balance: 50000, NumOfProducts: 1, EstimatedSalary: 60000,
  "Satisfaction Score": 3, "Card Type": "GOLD", "Point Earned": 500,
  HasCrCard: 1, IsActiveMember: 1,
};

function formatOption(option) {
  return typeof option === "string"
    ? option.charAt(0) + option.slice(1).toLowerCase()
    : option;
}

function CustomerForm({ customer, onChange, onSubmit, loading }) {
  function update(name, value) {
    onChange({ ...customer, [name]: value });
  }

  function handleSubmit(event) {
    event.preventDefault(); // stop the page from reloading
    onSubmit();
  }

  function renderField(field) {
    const value = customer[field.name];

    if (field.type === "choice") {
      return (
        <div className="field" key={field.name}>
          <span className="label">{field.label}</span>
          <div className="choices" role="radiogroup" aria-label={field.label}>
            {field.options.map((option) => (
              <button
                key={option}
                type="button"
                role="radio"
                aria-checked={value === option}
                className={value === option ? "choice selected" : "choice"}
                onClick={() => update(field.name, option)}
              >
                {formatOption(option)}
              </button>
            ))}
          </div>
        </div>
      );
    }

    if (field.type === "switch") {
      return (
        <label className="switch-row" key={field.name}>
          <span className="label">{field.label}</span>
          <input
            type="checkbox"
            className="switch"
            checked={value === 1}
            onChange={(e) => update(field.name, e.target.checked ? 1 : 0)}
          />
        </label>
      );
    }

    return (
      <label className="field" key={field.name}>
        <span className="label">{field.label}</span>
        <input
          type="number"
          min={field.min}
          max={field.max}
          step={field.step ?? 1}
          value={value}
          onChange={(e) => update(field.name, Number(e.target.value))}
          required
        />
      </label>
    );
  }

  return (
    <form className="form" onSubmit={handleSubmit}>
      {GROUPS.map((group) => (
        <fieldset key={group.title} className="group">
          <legend>{group.title}</legend>
          <div className="group-fields">{group.fields.map(renderField)}</div>
        </fieldset>
      ))}

      <button type="submit" className="primary" disabled={loading}>
        {loading ? "Predicting…" : "Predict churn risk"}
      </button>
    </form>
  );
}

export default CustomerForm;