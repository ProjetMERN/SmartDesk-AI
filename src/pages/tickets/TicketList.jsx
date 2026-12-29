import {
  useEffect,
  useState
} from "react";

import {
  useDispatch,
  useSelector
} from "react-redux";

import { Link } from "react-router-dom";

import api from "../../services/api.js";

import {
  getTickets,
  createTicket
} from "../../services/ticketService.js";

import {
  setTickets
} from "../../redux/ticketSlice.js";

import AIAssistant
  from "../../components/AIAssistant.jsx";

import SlaBadge
  from "../../components/SlaBadge.jsx";

import "./tickets.css";

const initialForm = {

  title: "",

  description: "",

  asset: "",

  category: "other",

  priority: "normal"
};

const priorities = [
  "low",
  "normal",
  "high",
  "critical"
];

const categories = [
  "other",
  "network",
  "hardware",
  "software",
  "access"
];

const statuses = [
  "open",
  "assigned",
  "in_progress",
  "resolved",
  "closed"
];

export default function TicketList() {

  const dispatch = useDispatch();

  const tickets = useSelector(
    state => state.tickets.items
  );

  const [form, setForm] = useState(initialForm);

  const [assets, setAssets] = useState([]);

  const [message, setMessage] = useState("");

  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");

  const [priorityFilter, setPriorityFilter] = useState("");

  const [statusFilter, setStatusFilter] = useState("");

  const [slaFilter, setSlaFilter] = useState("");

  const loadTickets = async () => {

    try {

      setLoading(true);

      const { data } = await getTickets();

      dispatch(setTickets(data));

    } catch (err) {

      setMessage(
        err.response?.data?.message ||
        err.message
      );

    } finally {

      setLoading(false);
    }
  };

  useEffect(() => {

    loadTickets();

    api.get("/assets")
      .then(({ data }) => setAssets(data))
      .catch(err => setMessage(err.message));

  }, []);

  const handleChange = (e) => {

    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {

    e.preventDefault();

    try {

      await createTicket(form);

      setForm(initialForm);

      setMessage("Ticket créé avec succès");

      await loadTickets();

    } catch (err) {

      setMessage(
        err.response?.data?.message ||
        err.message
      );
    }
  };

  const filteredTickets = tickets.filter(ticket => {

    const matchesSearch =
      `${ticket.title} ${ticket.description}`
        .toLowerCase()
        .includes(search.toLowerCase());

    const matchesPriority =
      !priorityFilter ||
      ticket.priority === priorityFilter;

    const matchesStatus =
      !statusFilter ||
      ticket.status === statusFilter;

    const matchesSla =
      !slaFilter ||
      ticket.slaState === slaFilter;

    return (
      matchesSearch &&
      matchesPriority &&
      matchesStatus &&
      matchesSla
    );
  });

  return (

    <>

      <h1>Gestion intelligente des incidents</h1>

      <p>{message}</p>

      <section>

        <h2>Nouveau ticket</h2>

        <form onSubmit={handleSubmit}>

          <input
            name="title"
            placeholder="Titre"
            value={form.title}
            onChange={handleChange}
            maxLength={200}
            required
          />

          <textarea
            name="description"
            placeholder="Description"
            value={form.description}
            onChange={handleChange}
            maxLength={3000}
            required
          />

          <AIAssistant

            key={`${form.title}:${form.description}`}

            title={form.title}

            description={form.description}

            onApply={analysis => {

              setForm(previous => ({
                ...previous,

                category: analysis.category,

                priority: analysis.priority
              }));
            }}
          />

          <label>Équipement</label>

          <select
            name="asset"
            value={form.asset}
            onChange={handleChange}
            required
          >

            <option value="">
              Choisir un équipement
            </option>

            {assets.map(asset => (

              <option
                key={asset._id}
                value={asset._id}
              >
                {asset.name}
              </option>

            ))}

          </select>

          <label>Catégorie</label>

          <select
            name="category"
            value={form.category}
            onChange={handleChange}
          >

            {categories.map(category => (

              <option
                key={category}
                value={category}
              >
                {category}
              </option>

            ))}

          </select>

          <label>Priorité</label>

          <select
            name="priority"
            value={form.priority}
            onChange={handleChange}
          >

            {priorities.map(priority => (

              <option
                key={priority}
                value={priority}
              >
                {priority}
              </option>

            ))}

          </select>

          <button>Créer le ticket</button>

        </form>

      </section>

      <section>

        <h2>Tickets ({filteredTickets.length})</h2>

        <div className="ticket-filters">

          <input
            placeholder="Rechercher..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />

          <select
            value={priorityFilter}
            onChange={e => setPriorityFilter(e.target.value)}
          >

            <option value="">Toutes les priorités</option>

            {priorities.map(priority => (
              <option key={priority}>{priority}</option>
            ))}

          </select>

          <select
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value)}
          >

            <option value="">Tous les statuts</option>

            {statuses.map(status => (
              <option key={status}>{status}</option>
            ))}

          </select>

          <select
            value={slaFilter}
            onChange={e => setSlaFilter(e.target.value)}
          >

            <option value="">Tous les SLA</option>

            <option value="on_track">Dans les délais</option>

            <option value="warning">Échéance proche</option>

            <option value="overdue">Dépassés</option>

            <option value="met">Respectés</option>

            <option value="unknown">Non déterminés</option>

          </select>

          <button onClick={loadTickets}>
            Actualiser
          </button>

        </div>

        {loading ? (

          <p>Chargement...</p>

        ) : (

          <div className="table-wrapper">

            <table>

              <thead>
                <tr>
                  <th>Titre</th>
                  <th>Équipement</th>
                  <th>Priorité</th>
                  <th>Statut</th>
                  <th>Échéance</th>
                  <th>SLA</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>

                {filteredTickets.map(ticket => (

                  <tr key={ticket._id}>

                    <td>{ticket.title}</td>

                    <td>{ticket.asset?.name}</td>

                    <td>{ticket.priority}</td>

                    <td>{ticket.status}</td>

                    <td>
                      {ticket.dueDate
                        ? new Date(ticket.dueDate)
                            .toLocaleString("fr-FR")
                        : "Non définie"}
                    </td>

                    <td>
                      <SlaBadge state={ticket.slaState}/>
                    </td>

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
        )}

      </section>

    </>
  );
}