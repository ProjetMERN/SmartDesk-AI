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

const initialForm = {
  title: "",
  description: "",
  asset: "",
  category: "other",
  priority: "normal"
};

export default function TicketList() {

  const dispatch = useDispatch();

  const tickets = useSelector(
    state => state.tickets.items
  );

  const [form, setForm] = useState(initialForm);
  const [assets, setAssets] = useState([]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);

  const loadTickets = async () => {

    setLoading(true);

    try {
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
      .catch(() => setMessage(
        "Le module équipements doit être intégré"
      ));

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

  return (
    <>

      <h1>Gestion des incidents</h1>

      <p>{message}</p>

      <section>

        <h2>Créer un ticket</h2>

        <form onSubmit={handleSubmit}>

          <input
            name="title"
            placeholder="Titre de l'incident"
            value={form.title}
            onChange={handleChange}
            required
          />

          <textarea
            name="description"
            placeholder="Description"
            value={form.description}
            onChange={handleChange}
            required
          />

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

          <select
            name="category"
            value={form.category}
            onChange={handleChange}
          >
            <option value="other">Autre</option>
            <option value="network">Réseau</option>
            <option value="software">Logiciel</option>
            <option value="hardware">Matériel</option>
            <option value="access">Accès</option>
          </select>

          <select
            name="priority"
            value={form.priority}
            onChange={handleChange}
          >
            <option value="low">Faible</option>
            <option value="normal">Normale</option>
            <option value="high">Élevée</option>
            <option value="critical">Critique</option>
          </select>

          <button>Créer le ticket</button>

        </form>

      </section>

      <section>

        <h2>Liste des tickets ({tickets.length})</h2>

        {loading ? (

          <p>Chargement...</p>

        ) : (

          <table>

            <thead>
              <tr>
                <th>Titre</th>
                <th>Équipement</th>
                <th>Priorité</th>
                <th>Statut</th>
                <th>Détails</th>
              </tr>
            </thead>

            <tbody>

              {tickets.map(ticket => (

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
        )}

      </section>

    </>
  );
}