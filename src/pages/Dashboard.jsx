import {
  useEffect,
  useState
} from "react";

import { Link } from "react-router-dom";

import {

  getDashboard

} from "../services/dashboardService.js";

import StatisticsCard
  from "../components/StatisticsCard.jsx";

import AnalyticsChart
  from "../components/AnalyticsChart.jsx";

import "./dashboard.css";

export default function Dashboard() {

  const [data, setData] = useState(null);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  const load = async () => {

    setLoading(true);

    setError("");

    try {

      const response = await getDashboard();

      setData(response.data);

    } catch (err) {

      setError(
        err.response?.data?.message ||
        "Impossible de charger les statistiques"
      );

    } finally {

      setLoading(false);
    }
  };

  useEffect(() => {

    load();

  }, []);

  if (loading) {
    return <p>Chargement du dashboard...</p>;
  }

  if (error) {

    return (

      <section>

        <p className="error">{error}</p>

        <button onClick={load}>
          Réessayer
        </button>

      </section>
    );
  }

  if (!data) return null;

  const { kpis } = data;

  return (

    <div className="dashboard">

      <div className="dashboard-header">

        <div>

          <h1>Tableau de bord</h1>

          <p>Suivi des incidents et performances du support</p>

        </div>

        <button onClick={load}>
          Actualiser
        </button>

      </div>

      <div className="kpi-grid">

        <StatisticsCard
          label="Total tickets"
          value={kpis.totalTickets}
        />

        <StatisticsCard
          label="Tickets actifs"
          value={kpis.activeTickets}
          color="orange"
        />

        <StatisticsCard
          label="Tickets résolus"
          value={kpis.resolvedTickets}
          color="green"
        />

        <StatisticsCard
          label="SLA dépassés"
          value={kpis.overdueTickets}
          color="red"
        />

        <StatisticsCard
          label="Équipements"
          value={kpis.totalAssets}
        />

        <StatisticsCard
          label="Interventions"
          value={kpis.totalInterventions}
        />

        <StatisticsCard
          label="Taux de résolution"
          value={`${kpis.resolutionRate} %`}
          color="green"
        />

        <StatisticsCard
          label="Respect SLA"
          value={kpis.slaRate == null
            ? "Non mesurable"
            : `${kpis.slaRate} %`}
          color="green"
        />

        <StatisticsCard
          label="Temps moyen de résolution"
          value={kpis.avgResolutionHours == null
            ? "Non mesurable"
            : `${kpis.avgResolutionHours} h`}
        />

      </div>

      <p className="dashboard-note">
        SLA mesurable sur {
          kpis.measuredResolvedTickets
        } ticket(s) terminé(s).
      </p>

      <div className="charts-grid">

        <AnalyticsChart

          title="Tickets par statut"

          data={data.byStatus}

          type="pie"
        />

        <AnalyticsChart

          title="Tickets par priorité"

          data={data.byPriority}
        />

        <AnalyticsChart

          title="Incidents par catégorie"

          data={data.byCategory}
        />

        <AnalyticsChart

          title="État des équipements"

          data={data.byAssetStatus}

          type="pie"
        />

        <AnalyticsChart

          title="Équipements les plus concernés"

          data={data.topAssets}
        />

      </div>

      <section>

        <h2>Incidents récents</h2>

        <div className="table-wrapper">

          <table>

            <thead>

              <tr>

                <th>Titre</th>

                <th>Équipement</th>

                <th>Priorité</th>

                <th>Statut</th>

                <th>Action</th>

              </tr>

            </thead>

            <tbody>

              {data.recentTickets.map(ticket => (

                <tr key={ticket._id}>

                  <td>{ticket.title}</td>

                  <td>{ticket.asset?.name}</td>

                  <td>{ticket.priority}</td>

                  <td>{ticket.status}</td>

                  <td>

                    <Link to={`/tickets/${ticket._id}`}>
                      Consulter
                    </Link>

                  </td>

                </tr>
              ))}

            </tbody>

          </table>

        </div>

      </section>

    </div>
  );
}