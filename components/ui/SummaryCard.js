export default function SummaryCard({ label, value, icon, type, sub }) {
  return (
    <div className={`summary-card ${type}`}>
      {icon && <div className="summary-icon">{icon}</div>}
      <div className="summary-info">
        <div className="summary-label">{label}</div>
        <div className="summary-value">{value}</div>
        {sub && <div className="summary-sub">{sub}</div>}
      </div>
    </div>
  );
}

