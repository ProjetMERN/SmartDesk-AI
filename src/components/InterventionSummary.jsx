import { useState } from "react";

import {

  summarizeIntervention

} from "../services/interventionService.js";

import "./interventionSummary.css";

export default function InterventionSummary({
  interventionId
}) {

  const [summary, setSummary] = useState(null);

  const [loading, setLoading] = useState(false);

  const [error, setError] = useState("");

  const generate = async () => {

    const consent = window.confirm(
      "Le compte rendu, la durée et le résultat seront envoyés à Gemini. " +
      "Vérifiez l'absence de données confidentielles."
    );

    if (!consent) return;

    setLoading(true);

    setError("");

    setSummary(null);

    try {

      const { data } = await summarizeIntervention(
        interventionId
      );

      setSummary(data);

    } catch (err) {

      setError(
        err.response?.data?.message ||
        "Synthèse impossible"
      );

    } finally {

      setLoading(false);
    }
  };

  return (

    <div className="intervention-ai">

      <button
        type="button"
        disabled={loading}
        onClick={generate}
      >

        {loading
          ? "Génération en cours..."
          : "Générer une synthèse IA"}

      </button>

      {error && (
        <p className="error">{error}</p>
      )}

      {summary && (

        <div className="summary-result">

          <h3>Synthèse de l'intervention</h3>

          <p>{summary.summary}</p>

          <h4>Actions effectuées</h4>

          <ul>

            {summary.actions.map((action, index) => (

              <li key={index}>
                {action}
              </li>

            ))}

          </ul>

          <h4>Recommandation</h4>

          <p>{summary.recommendation}</p>

          <small>
            Synthèse générée par IA, à vérifier.
          </small>

        </div>
      )}

    </div>
  );
}