import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { api } from "@/lib/api";
import { toast } from "sonner";

export default function ExamStart() {
  const { code } = useParams();
  const navigate = useNavigate();
  const [exam, setExam] = useState(null);
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api
      .get(`/exam/code/${code}`)
      .then((r) => setExam(r.data))
      .catch(() => {
        toast.error("Código no válido");
        navigate("/");
      });
  }, [code, navigate]);

  const start = async (e) => {
    e.preventDefault();
    if (!name.trim()) return toast.error("Escribe tu nombre completo");
    setLoading(true);
    try {
      const res = await api.post("/exam/start", { access_code: code, student_name: name });
      navigate(`/exam/take/${res.data.attempt_id}`);
    } catch (err) {
      toast.error(err.response?.data?.detail || "Error al iniciar");
    } finally {
      setLoading(false);
    }
  };

  if (!exam) return null;

  return (
    <div className="landing-wrap">
      <div className="landing-card" data-testid="exam-start-card">
        <h1 className="landing-title">{exam.title}</h1>
        <p className="landing-sub">
          {exam.question_count} preguntas • {exam.duration_minutes} minutos
        </p>
        <ul style={{ background: "#f7f7f7", padding: "14px 22px", borderRadius: 10, fontSize: 14, color: "#333", lineHeight: 1.7 }}>
          <li>Cada pregunta y cada opción está bloqueada inicialmente.</li>
          <li>Da clic en el candado para desbloquear una a la vez.</li>
          <li>Puedes marcar preguntas para revisar antes de terminar.</li>
          <li>Al concluir el tiempo, el examen se entrega automáticamente.</li>
        </ul>
        <form onSubmit={start}>
          <label className="label" style={{ marginTop: 16 }}>Tu nombre completo</label>
          <input
            data-testid="student-name-input"
            className="input-base"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Nombre y apellido"
            autoFocus
          />
          <div style={{ height: 14 }} />
          <button data-testid="start-exam-btn" className="btn-dark" disabled={loading}>
            {loading ? "Iniciando..." : "Comenzar examen"}
          </button>
        </form>
      </div>
    </div>
  );
}
