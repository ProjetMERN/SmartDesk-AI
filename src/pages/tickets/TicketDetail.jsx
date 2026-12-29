import {
  useEffect,
  useState
} from "react";

import { useSelector } from "react-redux";

import {
  useParams,
  useNavigate
} from "react-router-dom";

import api from "../../services/api.js";

import {
  getTicketById,
  updateTicket,
  deleteTicket,
  assignTicket
} from "../../services/ticketService.js";

export default function TicketDetail() {

  const { id } = useParams();

  const navigate = useNavigate();

  const user = useSelector(state => state.auth.user);

  const admin = user?.role === "admin";

  const [ticket, setTicket] = useState(null);

  const [users, setUsers] = useState([]);

  const [selected, setSelected] = useState([]);

  const [message, setMessage] = useState("");

  const loadTicket = async () => {

    try {

      const { data } = await getTicketById(id);

      setTicket(data);

      setSelected(
        data.assignedUsers.map(u => u._id)
      );

    } catch (err) {
      setMessage(
        err.response?.data?.message || err.message
      );
    }
  };

  useEffect(() => {

    loadTicket();

    if (admin) {
      api.get("/users")
        .then(({ data }) => setUsers(data))
        .catch(err => setMessage(err.message));
    }

  }, [id, admin]);

  const save = async (e) => {

    e.preventDefault();

    try {

      const update = {
        title: ticket.title,
        description: ticket.description,
        priority: ticket.priority
      };

      if (admin) {
        update.status = ticket.status;
      }

      await updateTicket(id, update);

      setMessage("Ticket modifié");

      await loadTicket();

    } catch (err) {
      setMessage(err.response?.data?.message);
    }
  };

  const assign = async (e) => {

    e.preventDefault();

    try {

      await assignTicket(id, selected);

      setMessage("Techniciens affectés");

      await loadTicket();

    } catch (err) {
      setMessage(err.response?.data?.message);
    }
  };

  const remove = async () => {

    if (!window.confirm("Supprimer ce ticket ?")) {
      return;
    }

    try {

      await deleteTicket(id);

      navigate("/tickets");

    } catch (err) {
      setMessage(err.response?.data?.message);
    }
  };

  if (!ticket) {
    return <p>{message || "Chargement..."}</p>;
  }

  const editable =
    admin ||
    ticket.reporter?._id === user?.id;

  return (
    <>

      <h1>{ticket.title}</h1>

      <p>{message}</p>

      <section>

        <p>Description : {ticket.description}</p>

        <p>Équipement : {ticket.asset?.name}</p>

        <p>Déclarant : {ticket.reporter?.name}</p>

        <p>Statut : {ticket.status}</p>

        <p>
          Techniciens : {
            ticket.assignedUsers
              .map(u => u.name)
              .join(", ") || "Aucun"
          }
        </p>

      </section>

      {editable && (

        <section>

          <h2>Modifier le ticket</h2>

          <form onSubmit={save}>

            <input
              value={ticket.title}
              onChange={e => setTicket({
                ...ticket,
                title: e.target.value
              })}
              required
            />

            <textarea
              value={ticket.description}
              onChange={e => setTicket({
                ...ticket,
                description: e.target.value
              })}
              required
            />

            <select
              value={ticket.priority}
              onChange={e => setTicket({
                ...ticket,
                priority: e.target.value
              })}
            >
              {["low", "normal", "high", "critical"]
                .map(priority => (
                  <option key={priority} value={priority}>
                    {priority}
                  </option>
              ))}
            </select>

            {admin && (

              <select
                value={ticket.status}
                onChange={e => setTicket({
                  ...ticket,
                  status: e.target.value
                })}
              >
                {[
                  "open",
                  "assigned",
                  "in_progress",
                  "resolved",
                  "closed"
                ].map(status => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>

            )}

            <button>Enregistrer</button>

            <button
              type="button"
              className="danger"
              onClick={remove}
            >
              Supprimer
            </button>

          </form>

        </section>

      )}

      {admin && (

        <section>

          <h2>Affectation des techniciens</h2>

          <form onSubmit={assign}>

            {users.map(u => (

              <label key={u._id}>

                <input
                  type="checkbox"

                  checked={selected.includes(u._id)}

                  onChange={e => {

                    if (e.target.checked) {
                      setSelected([...selected, u._id]);
                    } else {
                      setSelected(
                        selected.filter(id => id !== u._id)
                      );
                    }
                  }}
                />

                {u.name} — {u.email}

              </label>

            ))}

            <button>Affecter les utilisateurs</button>

          </form>

        </section>

      )}

    </>
  );
}