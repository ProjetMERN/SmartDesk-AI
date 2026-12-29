import {

  ResponsiveContainer,

  BarChart,

  Bar,

  PieChart,

  Pie,

  Cell,

  CartesianGrid,

  XAxis,

  YAxis,

  Tooltip,

  Legend

} from "recharts";

const colors = [

  "#2563eb",

  "#16a34a",

  "#f59e0b",

  "#dc2626",

  "#7c3aed"

];

const translations = {

  open: "Ouvert",

  assigned: "Affecté",

  in_progress: "En cours",

  resolved: "Résolu",

  closed: "Clôturé",

  network: "Réseau",

  software: "Logiciel",

  hardware: "Matériel",

  access: "Accès",

  other: "Autre",

  critical: "Critique",

  high: "Élevée",

  normal: "Normale",

  low: "Faible",

  operational: "Opérationnel",

  maintenance: "Maintenance",

  out_of_service: "Hors service"
};

export default function AnalyticsChart({

  title,

  data = [],

  type = "bar"

}) {

  const formattedData = data.map(item => ({

    ...item,

    name:
      translations[item.name] ||
      item.name
  }));

  return (

    <section className="chart-card">

      <h3>{title}</h3>

      {formattedData.length === 0 ? (

        <p>Aucune donnée disponible.</p>

      ) : (

        <ResponsiveContainer
          width="100%"
          height={280}
        >

          {type === "pie" ? (

            <PieChart>

              <Pie

                data={formattedData}

                dataKey="value"

                nameKey="name"

                outerRadius={95}

                label
              >

                {formattedData.map((item, index) => (

                  <Cell
                    key={`${item.name}-${index}`}
                    fill={colors[index % colors.length]}
                  />

                ))}

              </Pie>

              <Tooltip />

              <Legend />

            </PieChart>

          ) : (

            <BarChart data={formattedData}>

              <CartesianGrid strokeDasharray="3 3"/>

              <XAxis dataKey="name"/>

              <YAxis allowDecimals={false}/>

              <Tooltip/>

              <Bar
                dataKey="value"
                name="Nombre"
                fill="#2563eb"
                radius={[5, 5, 0, 0]}
              />

            </BarChart>

          )}

        </ResponsiveContainer>

      )}

    </section>
  );
}