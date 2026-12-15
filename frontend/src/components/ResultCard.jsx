const LABELS = {
  low: "Low risk",
  medium: "Medium risk",
  high: "High risk",
};

function ResultCard({ result }) {
  const percent = Math.round(result.probability * 100);

  return (
    <section className={`card result ${result.risk}`}>
      <p className="percent">{percent}%</p>
      <p className="risk">{LABELS[result.risk]} of churn</p>

      <h3>Main factors</h3>
      <ul className="factors">
        {result.top_factors.map((f) => (
          <li key={f.feature}>
            <span>
              {f.feature} = <b>{String(f.value)}</b>
            </span>
            <span className={f.effect}>
              {f.effect === "increases" ? "↑ raises risk" : "↓ lowers risk"}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default ResultCard;