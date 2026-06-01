import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "@/lib/api";
import { toast } from "sonner";

export default function Home() {
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!code.trim()) return toast.error("Ingresa un código de acceso");
    setLoading(true);
    try {
      await api.get(`/exam/code/${code.trim().toUpperCase()}`);
      navigate(`/exam/${code.trim().toUpperCase()}`);
    } catch (err) {
      toast.error(err.response?.data?.detail || "Código no válido");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="landing-wrap">
      <div className="landing-card" data-testid="home-card">
        <h1 className="landing-title">Examen en línea</h1>
        <p className="landing-sub">
          Estilo UNAM • IPN — Ingresa el código que te proporcionó tu profesor para comenzar.
        </p>
        <form onSubmit={handleSubmit}>
          <input
            data-testid="access-code-input"
            className="code-input"
            placeholder="CÓDIGO"
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            maxLength={10}
          />
          <div style={{ height: 14 }} />
          <button
            data-testid="enter-exam-button"
            className="btn-dark"
            type="submit"
            disabled={loading}
          >
            {loading ? "Verificando..." : "Entrar al examen"}
          </button>
        </form>
        <div
          style={{
            marginTop: 22,
            display: "flex",
            justifyContent: "space-between",
            fontSize: 13,
            color: "#666",
          }}
        >
          <span>Si eres profesor:</span>
          <a
            data-testid="admin-link"
            href="/admin"
            style={{ color: "#111", fontWeight: 700, textDecoration: "underline" }}
          >
            Acceso administrador →
          </a>
        </div>
      </div>
    </div>
  );
}
