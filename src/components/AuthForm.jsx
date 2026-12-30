import { useState } from "react";

import { useDispatch } from "react-redux";

import {
  Link,
  useNavigate
} from "react-router-dom";

import api from "../services/api.js";

import {
  loginSuccess
} from "../redux/authSlice.js";

export default function AuthForm({ register = false }) {
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: ""
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setLoading(true);

    try {
      const endpoint = register
        ? "/auth/register"
        : "/auth/login";

      const { data } = await api.post(
        endpoint,
        form
      );

      dispatch(loginSuccess(data));

      navigate("/tickets");

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Connexion impossible"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">

      <form className="card" onSubmit={handleSubmit}>

        <h1>SmartDesk AI</h1>

        <h2>
          {register ? "Inscription" : "Connexion"}
        </h2>

        {error && (
          <p className="error">{error}</p>
        )}

        {register && (
          <input
            name="name"
            placeholder="Nom complet"
            value={form.name}
            onChange={handleChange}
            required
          />
        )}

        <input
          name="email"
          type="email"
          placeholder="Adresse email"
          value={form.email}
          onChange={handleChange}
          required
        />

        <input
          name="password"
          type="password"
          placeholder="Mot de passe"
          value={form.password}
          onChange={handleChange}
          required
        />

        <button disabled={loading}>
          {loading
            ? "Chargement..."
            : register
              ? "Créer un compte"
              : "Se connecter"}
        </button>

        <Link to={register ? "/login" : "/register"}>
          {register
            ? "Déjà inscrit ?"
            : "Créer un compte"}
        </Link>

      </form>

    </div>
  );
}