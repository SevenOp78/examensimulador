import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { api, SUBJECT_LABELS } from "@/lib/api";
import { CheckCircle2, XCircle, MinusCircle } from "lucide-react";

export default function ExamResult() {
  const { attemptId } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);

  useEffect(() => {
    api.get(`/exam/attempt/${attemptId}/result`).then((r) => setData(r.data));
  }, [attemptId]);

  if (!data) return <div style={{ padding: 40 }}>Cargando resultados...</div>;

  const pass = data.score >= 60;
  // group by subject
  const bySubject = {};
  for (const d of data.detail) {
    if (!bySubject[d.subject]) bySubject[d.subject] = { total: 0, correct: 0, items: [] };
    bySubject[d.subject].total++;
    if (d.is_correct) bySubject[d.subject].correct++;
    bySubject[d.subject].items.push(d);
  }

  return (
    <div className="admin-shell">
      <div className="admin-header">
        <h1>Resultados — {data.exam_title}</h1>
        <button onClick={() => navigate("/")} className="btn-ghost" style={{ color: "#fff", background: "transparent", borderColor: "#444" }}>
          Salir
        </button>
      </div>
      <div className="admin-container">
        <div className="score-hero" data-testid="score-hero">
          <div style={{ color: "#666", marginBottom: 6 }}>Alumno: <b>{data.student_name}</b></div>
          <div className={`score-big ${pass ? "pass" : "fail"}`}>{data.score}%</div>
          <div style={{ marginTop: 6, fontSize: 16, color: "#444" }}>
            {data.correct_count} de {data.total_count} respuestas correctas
          </div>
          <div style={{ marginTop: 10, fontWeight: 600, color: pass ? "#16a34a" : "#dc2626" }}>
            {pass ? "Aprobado" : "No aprobado"}
          </div>
        </div>

        {Object.entries(bySubject).map(([sub, group]) => (
          <div className="admin-card" key={sub}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <h3 style={{ margin: 0 }}>{SUBJECT_LABELS[sub] || sub}</h3>
              <span style={{ fontWeight: 700 }}>
                {group.correct} / {group.total}
              </span>
            </div>
            <div style={{ marginTop: 12 }}>
              {group.items.map((q, i) => (
                <div key={q.question_id} style={{ borderTop: "1px solid #eee", padding: "12px 0" }}>
                  <div style={{ display: "flex", gap: 8, alignItems: "flex-start" }}>
                    {q.is_correct ? (
                      <CheckCircle2 size={18} color="#16a34a" />
                    ) : q.selected_index === null || q.selected_index === undefined ? (
                      <MinusCircle size={18} color="#9ca3af" />
                    ) : (
                      <XCircle size={18} color="#dc2626" />
                    )}
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 600 }}>{q.statement}</div>
                      <div style={{ marginTop: 6, fontSize: 14 }}>
                        {q.options.map((op, oi) => (
                          <div
                            key={oi}
                            style={{
                              padding: "3px 0",
                              color:
                                oi === q.correct_index
                                  ? "#16a34a"
                                  : oi === q.selected_index
                                  ? "#dc2626"
                                  : "#444",
                              fontWeight:
                                oi === q.correct_index || oi === q.selected_index ? 700 : 400,
                            }}
                          >
                            {"ABCD"[oi]}) {op}
                            {oi === q.correct_index ? "  ✓ correcta" : ""}
                            {oi === q.selected_index && oi !== q.correct_index
                              ? "  ✗ tu respuesta"
                              : ""}
                          </div>
                        ))}
                      </div>
                      {q.explanation && (
                        <div style={{ marginTop: 6, fontSize: 13, color: "#555", fontStyle: "italic" }}>
                          {q.explanation}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
