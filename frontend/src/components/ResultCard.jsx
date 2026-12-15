import { useEffect, useRef } from "react";

const VERDICTS = {
  low: "Likely to stay",
  medium: "Worth keeping an eye on",
  high: "Likely to leave",
};

const FEATURE_NAMES = {
  CreditScore: "Credit score",
  Geography: "Country",
  Gender: "Gender",
  Age: "Age",
  Tenure: "Years as a customer",
  Balance: "Account balance",
  NumOfProducts: "Products held",
  HasCrCard: "Has a credit card",
  IsActiveMember: "Active member",
  EstimatedSalary: "Yearly salary",
  "Satisfaction Score": "Satisfaction",
  "Card Type": "Card type",
  "Point Earned": "Loyalty points",
  BalanceSalaryRatio: "Balance-to-salary ratio",
  IsZeroBalance: "Empty account",
  AgeGroup: "Age group",
  InactiveWithManyProducts: "Inactive with 2+ products",
};

const YES_NO = ["HasCrCard", "IsActiveMember", "IsZeroBalance", "InactiveWithManyProducts"];
const MONEY = ["Balance", "EstimatedSalary"];

function formatValue(feature, value) {
  if (YES_NO.includes(feature)) return value === 1 ? "Yes" : "No";
  if (MONEY.includes(feature)) return `€${Number(value).toLocaleString("en", { maximumFractionDigits: 0 })}`;
  if (typeof value === "number") return value.toLocaleString("en", { maximumFractionDigits: 2 });
  return value;
}

function ResultCard({ result }) {
  const percent = Math.round(result.probability * 100);
  const maxImpact = Math.max(...result.top_factors.map((f) => Math.abs(f.impact)));
  const ref = useRef(null);

  // on phones, scroll down to the result when it appears
  useEffect(() => {
    ref.current.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [result]);

  return (
    <section ref={ref} className={`result risk-${result.risk}`} aria-live="polite">
      <div className="gauge">
        <svg viewBox="0 0 200 110" aria-hidden="true">
          <path className="gauge-track" d="M20 100 A80 80 0 0 1 180 100" pathLength="100" />
          <path
            className="gauge-fill"
            d="M20 100 A80 80 0 0 1 180 100"
            pathLength="100"
            strokeDasharray={`${percent} 100`}
          />
        </svg>
        <p className="gauge-value">
          {percent}
          <span>%</span>
        </p>
      </div>

      <p className="verdict-note">chance of leaving the bank</p>
      <p className="verdict">{VERDICTS[result.risk]}</p>

      <h2 className="factors-title">What drove this prediction</h2>
      <ul className="factors">
        {result.top_factors.map((f) => {
          const width = `${(Math.abs(f.impact) / maxImpact) * 100}%`;
          return (
            <li key={f.feature} className={f.effect}>
              <div className="factor-text">
                <span>{FEATURE_NAMES[f.feature] ?? f.feature}</span>
                <b>{formatValue(f.feature, f.value)}</b>
              </div>
              <div className="factor-bar">
                <span style={{ width }} />
              </div>
              <p className="factor-effect">
                {f.effect === "increases" ? "Raises the risk" : "Lowers the risk"}
              </p>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export default ResultCard;