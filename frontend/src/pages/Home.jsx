import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "@/lib/api";
import { toast } from "sonner";

export default function Home() {
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const start = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.post("/demo/start", { student_name: name.trim() || "Alumno demo" });
      navigate(`/exam/take/${res.data.attempt_id}`);
    } catch (err) {
      toast.error("No se pudo iniciar el examen");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="landing-wrap">
      <div className="landing-card" data-testid="home-card">
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 18 }}>
          <div style={{
            width: 46, height: 46, borderRadius: 8, background: "#1d3a8a",
            color: "#fff", display: "flex", alignItems: "center", justifyContent: "center",
            fontWeight: 800, fontSize: 18, letterSpacing: 0.5
          }}>IPN</div>
          <div>
            <div style={{ fontSize: 12, color: "#666", letterSpacing: 0.15, textTransform: "uppercase" }}>
              Simulador de admisión
            </div>
            <h1 style={{ margin: 0, fontSize: 26, fontWeight: 800 }}>Examen en línea</h1>
          </div>
        </div>
        <p className="landing-sub">
          Demo estilo IPN/UNAM. Tu nombre se mostrará durante el examen.
        </p>
        <form onSubmit={start}>
          <label className="label">Tu nombre (opcional)</label>
          <input
            data-testid="student-name-input"
            className="input-base"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Ej. Aníbal Santiago Salgado"
            autoFocus
          />
          <div style={{ height: 14 }} />
          <button data-testid="start-exam-btn" className="btn-dark" type="submit" disabled={loading}>
            {loading ? "Preparando examen..." : "Iniciar examen"}
          </button>
        </form>
        <p style={{ marginTop: 18, fontSize: 12, color: "#888", lineHeight: 1.5 }}>
          Antes de comenzar el examen se te pedirá permiso para activar tu cámara web (igual que en la prueba real). Puedes denegarlo y continuar de todos modos.
        </p>
      </div>
    </div>
  );
}
