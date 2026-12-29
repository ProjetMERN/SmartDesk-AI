import { useState } from "react";

import {
  classifyIncident
} from "../services/aiService.js";

export default function AIAssistant({
  title,
  description,
  onApply
}) {

  const [loading, setLoading] = useState(false);

  const [analysis, setAnalysis] = useState(null);

  const [error, setError] = useState("");

  const analyze = async () => {

    const consent = window.confirm(
      "Le titre et la description seront envoyés à Gemini. " +
      "Vérifiez qu'ils ne contiennent aucune donnée confidentielle."
    );

    if (!consent) return;

    setLoading(true);
    setError("");
    setAnalysis(null);

    try {

      const { data } = await classifyIncident(
        title,
        description
      );

      setAnalysis(data);

    } catch (err) {

      setError(
        err.response?.data?.message ||
        "Analyse impossible"
      );

    } finally {

      setLoading(false);
    }
  };

  return (

    <div className="ai-assistant">

      <button
        type="button"
        disabled={
          loading ||
          !title.trim() ||
          !description.trim()
        }
        onClick={analyze}
      >
        {loading
          ? "Analyse en cours..."
          : "Analyser avec Gemini"}
      </button>

      {error && (
        <p className="error">{error}</p>
      )}

      {analysis && (

        <div className="ai-result">

          <h3>Suggestion IA</h3>

          <p>
            Catégorie : {analysis.category}
          </p>

          <p>
            Priorité : {analysis.priority}
          </p>

          <p>
            Résumé : {analysis.summary}
          </p>

          <p>
            Recommandation : {analysis.recommendation}
          </p>

          <small>
            Vérifiez la suggestion avant de l'appliquer.
          </small>

          <button
            type="button"
            onClick={() => onApply(analysis)}
          >
            Appliquer la suggestion
          </button>

        </div>
      )}

    </div>
  );
}