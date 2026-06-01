import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "@/lib/api";
import { toast } from "sonner";
import { Trash2, Plus, BarChart3, LogOut, Copy } from "lucide-react";

export default function AdminDashboard() {
  const [exams, setExams] = useState([]);
  const navigate = useNavigate();

  const load = async () => {
    try {
      const res = await api.get("/admin/exams");
      setExams(res.data);
    } catch (err) {
      if (err.response?.status === 401) {
        localStorage.removeItem("admin_token");
        navigate("/admin");
      }
    }
  };

  useEffect(() => {
    load();
  }, []);

  const remove = async (id) => {
    if (!window.confirm("¿Eliminar este examen? Se borrarán todos los intentos.")) return;
    await api.delete(`/admin/exams/${id}`);
    toast.success("Examen eliminado");
    load();
  };

  const copy = (code) => {
    const url = `${window.location.origin}/exam/${code}`;
    navigator.clipboard.writeText(url);
    toast.success("Enlace copiado");
  };

  const logout = () => {
    localStorage.removeItem("admin_token");
    navigate("/admin");
  };

  return (
    <div className="admin-shell">
      <div className="admin-header">
        <h1>Panel del profesor — Exámenes</h1>
        <button data-testid="admin-logout-btn" onClick={logout} className="btn-ghost" style={{ color: "#fff", background: "transparent", borderColor: "#444" }}>
          <LogOut size={14} style={{ verticalAlign: "middle", marginRight: 6 }} />
          Salir
        </button>
      </div>
      <div className="admin-container">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
          <h2 style={{ margin: 0 }}>Mis exámenes</h2>
          <button
            data-testid="create-exam-btn"
            className="btn-dark"
            style={{ width: "auto", padding: "10px 18px" }}
            onClick={() => navigate("/admin/exam/new")}
          >
            <Plus size={16} style={{ verticalAlign: "middle", marginRight: 6 }} />
            Crear examen
          </button>
        </div>
        <div className="admin-card">
          {exams.length === 0 ? (
            <p style={{ color: "#666", textAlign: "center", padding: "30px 0" }}>
              Aún no tienes exámenes. Crea uno para empezar.
            </p>
          ) : (
            <table className="exam-table" data-testid="exams-table">
              <thead>
                <tr>
                  <th>Título</th>
                  <th>Código</th>
                  <th>Preguntas</th>
                  <th>Duración</th>
                  <th>Creado</th>
                  <th style={{ textAlign: "right" }}>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {exams.map((e) => (
                  <tr key={e.id} data-testid={`exam-row-${e.id}`}>
                    <td style={{ fontWeight: 600 }}>{e.title}</td>
                    <td>
                      <span className="code-chip">{e.access_code}</span>
                      <button
                        onClick={() => copy(e.access_code)}
                        className="btn-ghost"
                        style={{ marginLeft: 8, padding: "4px 8px", fontSize: 12 }}
                        data-testid={`copy-link-${e.id}`}
                      >
                        <Copy size={12} style={{ verticalAlign: "middle" }} /> Copiar enlace
                      </button>
                    </td>
                    <td>{e.question_count}</td>
                    <td>{e.duration_minutes} min</td>
                    <td>{new Date(e.created_at).toLocaleDateString("es-MX")}</td>
                    <td style={{ textAlign: "right" }}>
                      <button
                        className="btn-ghost"
                        style={{ marginRight: 6 }}
                        onClick={() => navigate(`/admin/exam/${e.id}/results`)}
                        data-testid={`view-results-${e.id}`}
                      >
                        <BarChart3 size={14} /> Resultados
                      </button>
                      <button
                        className="btn-ghost"
                        onClick={() => remove(e.id)}
                        data-testid={`delete-exam-${e.id}`}
                      >
                        <Trash2 size={14} color="#dc2626" />
                      </button>
                    </td>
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
