import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "@/lib/api";
import { toast } from "sonner";

export default function AdminLogin() {
  const [pwd, setPwd] = useState("");
  const navigate = useNavigate();
  const submit = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post("/admin/login", { password: pwd });
      localStorage.setItem("admin_token", res.data.token);
      toast.success("Bienvenido profesor");
      navigate("/admin/dashboard");
    } catch (err) {
      toast.error(err.response?.data?.detail || "Contraseña incorrecta");
    }
  };
  return (
    <div className="landing-wrap">
      <div className="landing-card" data-testid="admin-login-card">
        <h1 className="landing-title">Panel del profesor</h1>
        <p className="landing-sub">Ingresa tu contraseña para administrar exámenes.</p>
        <form onSubmit={submit}>
          <input
            data-testid="admin-password-input"
            className="code-input"
            type="password"
            placeholder="CONTRASEÑA"
            value={pwd}
            onChange={(e) => setPwd(e.target.value)}
          />
          <div style={{ height: 14 }} />
          <button data-testid="admin-login-button" className="btn-dark" type="submit">
            Entrar
          </button>
        </form>
        <p style={{ marginTop: 16, fontSize: 12, color: "#999" }}>
          Por defecto: profesor2026
        </p>
      </div>
    </div>
  );
}
