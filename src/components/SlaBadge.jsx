const labels = {

  on_track: "Dans les délais",

  warning: "Échéance proche",

  overdue: "SLA dépassé",

  met: "SLA respecté",

  unknown: "Non déterminé"
};

export default function SlaBadge({ state }) {

  return (

    <span className={`sla-badge ${state || "unknown"}`}>

      {labels[state] || "Non déterminé"}

    </span>
  );
}