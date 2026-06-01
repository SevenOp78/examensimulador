import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { api } from "@/lib/api";
import { ArrowLeft } from "lucide-react";

export default function ExamResultsAdmin() {
  const { examId } = useParams();
  const [results, setResults] = useState([]);
  const [exam, setExam] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    api.get(`/admin/exams/${examId}/results`).then((r) => setResults(r.data));
    api.get(`/admin/exams/${examId}`).then((r) => setExam(r.data));
  }, [examId]);

  return (
    <div className="admin-shell">
      <div className="admin-header">
        <h1>Resultados — {exam?.title || ""}</h1>
        <button onClick={() => navigate("/admin/dashboard")} className="btn-ghost" style={{ color: "#fff", background: "transparent", borderColor: "#444" }}>
          <ArrowLeft size={14} /> Volver
        </button>
      </div>
      <div className="admin-container">
        <div className="admin-card">
          {results.length === 0 ? (
            <p style={{ color: "#666", textAlign: "center", padding: 30 }}>Aún no hay intentos finalizados.</p>
          ) : (
            <table className="exam-table" data-testid="results-table">
              <thead>
                <tr>
                  <th>Alumno</th>
                  <th>Calificación</th>
                  <th>Aciertos</th>
                  <th>Finalizado</th>
                </tr>
              </thead>
              <tbody>
                {results.map((r) => (
                  <tr key={r.id}>
                    <td style={{ fontWeight: 600 }}>{r.student_name}</td>
                    <td>
                      <span style={{ fontWeight: 800, color: r.score >= 60 ? "#16a34a" : "#dc2626" }}>
                        {r.score}%
                      </span>
                    </td>
                    <td>{r.correct_count} / {r.total_count}</td>
                    <td>{new Date(r.finished_at).toLocaleString("es-MX")}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
