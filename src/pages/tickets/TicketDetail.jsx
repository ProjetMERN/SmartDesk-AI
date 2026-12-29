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
  updateTicketStatus,
  assignTicket,
  deleteTicket
} from "../../services/ticketService.js";

import SlaBadge from "../../components/SlaBadge.jsx";

import "./tickets.css";

export default function TicketDetail() {

  const { id } = useParams();

  const navigate = useNavigate();

  const user = useSelector(state => state.auth.user);

  const admin = user?.role === "admin";

  const [ticket, setTicket] = useState(null);

  const [users, setUsers] = useState([]);

  const [selected, setSelected] = useState([]);

  const [message, setMessage] = useState("");

  const load = async () => {

    const { data } = await getTicketById(id);

    setTicket(data);

    setSelected(data.assignedUsers.map(u => u._id));
  };

  useEffect(() => {

    load().catch(err => setMessage(
      err.response?.data?.message || err.message
    ));

    if (admin) {

      api.get("/users")
        .then(({ data }) => setUsers(data))
        .catch(err => setMessage(err.message));
    }

  }, [id, admin]);

  const action = async (callback) => {

    try {

      await callback();

      await load();

      setMessage("Opération réussie");

    } catch (err) {

      setMessage(
        err.response?.data?.message ||
        err.message
      );
    }
  };

  if (!ticket) {
    return <p>{message || "Chargement..."}</p>;
  }

  const assigned = ticket.assignedUsers.some(
    u => u._id === user?.id
  );

  const finished = [
    "resolved",
    "closed"
  ].includes(ticket.status);

  const editable =
    !finished &&
    (admin || ticket.reporter?._id === user?.id);

  let nextStatus = null;

  if (admin || assigned) {

    if (ticket.status === "assigned") {
      nextStatus = "in_progress";
    }

    if (ticket.status === "in_progress") {
      nextStatus = "resolved";
    }

    if (ticket.status === "resolved" && admin) {
      nextStatus = "closed";
    }
  }

  const handleDelete = async () => {

    if (!window.confirm("Supprimer ce ticket ?")) {
      return;
    }

    try {

      await deleteTicket(id);

      navigate("/tickets");

    } catch (err) {

      setMessage(
        err.response?.data?.message || err.message
      );
    }
  };

  return (

    <>

      <h1>{ticket.title}</h1>

      <p>{message}</p>

      <section>

        <p>{ticket.description}</p>

        <p>Équipement : {ticket.asset?.name}</p>

        <p>Statut : {ticket.status}</p>

        <p>Priorité : {ticket.priority}</p>

        <p>
          Techniciens : {
            ticket.assignedUsers.map(u => u.name).join(", ")
            || "Aucun"
          }
        </p>

        <p>
          Échéance : {
            ticket.dueDate
              ? new Date(ticket.dueDate).toLocaleString("fr-FR")
              : "Non définie"
          }
        </p>

        <SlaBadge state={ticket.slaState}/>

        {ticket.resolvedAt && (

          <p>
            Résolu le : {
              new Date(ticket.resolvedAt)
                .toLocaleString("fr-FR")
            }
          </p>
        )}

        {nextStatus && (

          <p>

            <button
              onClick={() => action(
                () => updateTicketStatus(id, nextStatus)
              )}
            >
              {nextStatus === "in_progress"
                ? "Prendre en charge"
                : nextStatus === "resolved"
                  ? "Marquer comme résolu"
                  : "Clôturer"}
            </button>

          </p>
        )}

      </section>

      {editable && (

        <section>

          <h2>Modifier le ticket</h2>

          <form onSubmit={e => {

            e.preventDefault();

            action(() => updateTicket(id, {
              title: ticket.title,
              description: ticket.description,
              priority: ticket.priority
            }));

          }}>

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

                  <option key={priority}>
                    {priority}
                  </option>

                ))}

            </select>

            <button>Enregistrer</button>

          </form>

        </section>
      )}

      {admin && !finished && (

        <section>

          <h2>Affectation</h2>

          <form onSubmit={e => {

            e.preventDefault();

            action(() => assignTicket(id, selected));

          }}>

            {users.map(u => (

              <label key={u._id}>

                <input
                  type="checkbox"

                  checked={selected.includes(u._id)}

                  onChange={e => {

                    setSelected(previous =>
                      e.target.checked
                        ? [...previous, u._id]
                        : previous.filter(x => x !== u._id)
                    );
                  }}
                />

                {u.name}

              </label>

            ))}

            <button>Affecter</button>

          </form>

        </section>
      )}

      {(admin || ticket.reporter?._id === user?.id) && (

        <button
          className="danger"
          onClick={handleDelete}
        >
          Supprimer le ticket
        </button>

      )}

    </>
  );
}