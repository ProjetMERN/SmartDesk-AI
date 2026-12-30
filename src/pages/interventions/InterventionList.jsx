import {
  useEffect,
  useState
} from "react";

import { useSelector } from "react-redux";

import api from "../../services/api.js";

import {
  getInterventions,
  createIntervention,
  updateIntervention,
  deleteIntervention
} from "../../services/interventionService.js";
import InterventionSummary
  from "../../components/InterventionSummary.jsx";
const initialForm = {
  ticket: "",
  description: "",
  duration: 15,
  result: "pending"
};

export default function InterventionList() {

  const user = useSelector(
    state => state.auth.user
  );

  const [items, setItems] = useState([]);

  const [tickets, setTickets] = useState([]);

  const [form, setForm] = useState(initialForm);

  const [editing, setEditing] = useState(null);

  const [message, setMessage] = useState("");

  const load = async () => {

    try {

      const { data } = await getInterventions();

      setItems(data);

      const ticketResponse = await api.get("/tickets");

      const allowedTickets = ticketResponse.data.filter(
        ticket =>
          user?.role === "admin" ||
          ticket.assignedUsers.some(
            u => u._id === user?.id
          )
      );

      setTickets(allowedTickets);

    } catch (err) {

      setMessage(
        err.response?.data?.message ||
        err.message
      );
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleChange = (e) => {

    const { name, value } = e.target;

    setForm({
      ...form,
      [name]: name === "duration"
        ? Number(value)
        : value
    });
  };

  const handleSubmit = async (e) => {

    e.preventDefault();

    try {

      if (editing) {

        await updateIntervention(editing, {
          description: form.description,
          duration: form.duration,
          result: form.result
        });

      } else {

        await createIntervention(form);

      }

      setMessage("Intervention enregistrée");

      setForm(initialForm);

      setEditing(null);

      await load();

    } catch (err) {

      setMessage(
        err.response?.data?.message ||
        err.message
      );
    }
  };

  const handleEdit = (item) => {

    setEditing(item._id);

    setForm({
      ticket: item.ticket._id,
      description: item.description,
      duration: item.duration,
      result: item.result
    });
  };

  const handleDelete = async (id) => {

    if (!window.confirm("Supprimer cette intervention ?")) {
      return;
    }

    try {

      await deleteIntervention(id);

      await load();

    } catch (err) {

      setMessage(
        err.response?.data?.message ||
        err.message
      );
    }
  };

  return (
    <>

      <h1>Interventions techniques</h1>

      <p>{message}</p>

      <section>

        <h2>
          {editing
            ? "Modifier une intervention"
            : "Nouvelle intervention"}
        </h2>

        <form onSubmit={handleSubmit}>

          <label>Ticket</label>

          <select
            name="ticket"
            value={form.ticket}
            onChange={handleChange}
            disabled={Boolean(editing)}
            required
          >

            <option value="">
              Choisir un ticket affecté
            </option>

            {tickets.map(ticket => (

              <option
                key={ticket._id}
                value={ticket._id}
              >
                {ticket.title}
              </option>

            ))}

          </select>

          <label>Compte rendu</label>

          <textarea
            name="description"
            value={form.description}
            onChange={handleChange}
            required
          />

          <label>Durée en minutes</label>

          <input
            type="number"
            name="duration"
            min="1"
            value={form.duration}
            onChange={handleChange}
            required
          />

          <label>Résultat</label>

          <select
            name="result"
            value={form.result}
            onChange={handleChange}
          >
            <option value="pending">En attente</option>
            <option value="resolved">Résolu</option>
            <option value="failed">Échec</option>
          </select>

          <button>Enregistrer</button>

          {editing && (

            <button
              type="button"
              onClick={() => {
                setEditing(null);
                setForm(initialForm);
              }}
            >
              Annuler
            </button>

          )}

        </form>

      </section>

      <h2>Historique des interventions</h2>

      {items.map(item => {

        const editable =
          user?.role === "admin" ||
          item.technician?._id === user?.id;

        return (

          <section key={item._id}>

            <h3>{item.ticket?.title}</h3>

            <p>{item.description}</p>

            <p>
              Technicien : {item.technician?.name}
            </p>

            <p>Durée : {item.duration} min</p>

            <p>Résultat : {item.result}</p>
            <InterventionSummary
              key={`${item._id}-${item.updatedAt}`}

              interventionId={item._id}
            />
            {editable && (

              <div className="actions">

                <button
                  onClick={() => handleEdit(item)}
                >
                  Modifier
                </button>

                <button
                  className="danger"
                  onClick={() => handleDelete(item._id)}
                >
                  Supprimer
                </button>

              </div>

            )}

          </section>

        );
      })}

    </>
  );
}
