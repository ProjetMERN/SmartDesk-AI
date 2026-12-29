import {
  useEffect,
  useState
} from "react";

import api from "../services/api.js";

const initialForm = {
  phone: "",
  department: "",
  skills: ""
};

export default function Profile() {

  const [form, setForm] = useState(initialForm);
  const [message, setMessage] = useState("");

  useEffect(() => {
    api.get("/profiles/me")
      .then(({ data }) => {
        if (data) {
          setForm({
            phone: data.phone,
            department: data.department,
            skills: data.skills.join(", ")
          });
        }
      })
      .catch(err => setMessage(err.message));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {

      await api.put("/profiles/me", {
        phone: form.phone,
        department: form.department,

        skills: form.skills
          .split(",")
          .map(skill => skill.trim())
          .filter(Boolean)
      });

      setMessage("Profil enregistré");

    } catch (err) {
      setMessage(
        err.response?.data?.message ||
        "Erreur d'enregistrement"
      );
    }
  };

  const remove = async () => {
    try {
      await api.delete("/profiles/me");

      setForm(initialForm);
      setMessage("Profil supprimé");

    } catch (err) {
      setMessage(err.message);
    }
  };

  return (
    <section>

      <h1>Mon profil</h1>

      <form onSubmit={handleSubmit}>

        <label>Téléphone</label>

        <input
          value={form.phone}
          onChange={e => setForm({
            ...form,
            phone: e.target.value
          })}
        />

        <label>Département</label>

        <input
          value={form.department}
          onChange={e => setForm({
            ...form,
            department: e.target.value
          })}
        />

        <label>Compétences séparées par une virgule</label>

        <input
          value={form.skills}
          onChange={e => setForm({
            ...form,
            skills: e.target.value
          })}
        />

        <button>Enregistrer</button>

        <button
          type="button"
          className="danger"
          onClick={remove}
        >
          Supprimer le profil
        </button>

        <p>{message}</p>

      </form>

    </section>
  );
}