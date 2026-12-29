export default function StatisticsCard({
  label,
  value,
  color = "blue"
}) {

  return (

    <div className={`kpi-card ${color}`}>

      <p>{label}</p>

      <h2>{value ?? "—"}</h2>

    </div>
  );
}