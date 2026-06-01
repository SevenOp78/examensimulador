import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api, SUBJECT_LABELS } from "@/lib/api";
import { toast } from "sonner";
import { ArrowLeft, Plus, Trash2 } from "lucide-react";

const EMPTY_Q = {
  subject: "matematicas",
  statement: "",
  options: ["", "", "", ""],
  correct_index: 0,
  image_url: "",
  explanation: "",
};

export default function ExamCreate() {
  const navigate = useNavigate();
  const [title, setTitle] = useState("");
  const [duration, setDuration] = useState(120);
  const [bank, setBank] = useState([]);
  const [filter, setFilter] = useState("all");
  const [selectedIds, setSelectedIds] = useState([]);
  const [custom, setCustom] = useState([]); // list of {subject, statement, options, correct_index, ...}

  useEffect(() => {
    api.get("/admin/questions").then((r) => setBank(r.data));
  }, []);

  const toggle = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const addCustom = () => setCustom((c) => [...c, { ...EMPTY_Q, options: ["", "", "", ""] }]);
  const updCustom = (i, patch) =>
    setCustom((c) => c.map((q, idx) => (idx === i ? { ...q, ...patch } : q)));
  const updCustomOption = (i, oi, val) =>
    setCustom((c) =>
      c.map((q, idx) =>
        idx === i ? { ...q, options: q.options.map((o, oo) => (oo === oi ? val : o)) } : q
      )
    );
  const rmCustom = (i) => setCustom((c) => c.filter((_, idx) => idx !== i));

  const submit = async () => {
    if (!title.trim()) return toast.error("Coloca un título");
    const validCustom = custom.filter(
      (q) => q.statement.trim() && q.options.every((o) => o.trim())
    );
    if (selectedIds.length === 0 && validCustom.length === 0)
      return toast.error("Selecciona o agrega al menos una pregunta");
    try {
      const res = await api.post("/admin/exams", {
        title: title.trim(),
        duration_minutes: Number(duration) || 120,
        question_ids: selectedIds,
        custom_questions: validCustom.map((q) => ({
          subject: q.subject,
          statement: q.statement.trim(),
          options: q.options.map((o) => o.trim()),
          correct_index: Number(q.correct_index),
          image_url: q.image_url?.trim() || null,
          explanation: q.explanation?.trim() || null,
        })),
      });
      toast.success(`Examen creado. Código: ${res.data.access_code}`);
      navigate("/admin/dashboard");
    } catch (err) {
      toast.error(err.response?.data?.detail || "Error al crear");
    }
  };

  const filtered = filter === "all" ? bank : bank.filter((q) => q.subject === filter);

  return (
    <div className="admin-shell">
      <div className="admin-header">
        <h1>Crear nuevo examen</h1>
        <button onClick={() => navigate("/admin/dashboard")} className="btn-ghost" style={{ color: "#fff", background: "transparent", borderColor: "#444" }}>
          <ArrowLeft size={14} /> Volver
        </button>
      </div>
      <div className="admin-container">
        <div className="admin-card">
          <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 16 }}>
            <div>
              <label className="label">Título del examen</label>
              <input
                data-testid="exam-title-input"
                className="input-base"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ej. Examen diagnóstico — 5° semestre"
              />
            </div>
            <div>
              <label className="label">Duración (min)</label>
              <input
                data-testid="exam-duration-input"
                className="input-base"
                type="number"
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
              />
            </div>
          </div>
        </div>

        <div className="admin-card">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
            <h3 style={{ margin: 0 }}>Banco de preguntas ({bank.length})</h3>
            <select
              className="input-base"
              style={{ width: 220 }}
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              data-testid="bank-filter"
            >
              <option value="all">Todas las materias</option>
              {Object.entries(SUBJECT_LABELS).map(([k, v]) => (
                <option key={k} value={k}>{v}</option>
              ))}
            </select>
          </div>
          <div style={{ maxHeight: 380, overflowY: "auto" }}>
            {filtered.map((q) => (
              <div
                key={q.id}
                className={`qpill ${selectedIds.includes(q.id) ? "selected" : ""}`}
                onClick={() => toggle(q.id)}
                data-testid={`bank-q-${q.id}`}
              >
                <input
                  type="checkbox"
                  checked={selectedIds.includes(q.id)}
                  onChange={() => toggle(q.id)}
                  style={{ marginTop: 4 }}
                />
                <div style={{ flex: 1 }}>
                  <span className="subject-tag">{SUBJECT_LABELS[q.subject] || q.subject}</span>
                  <div style={{ fontSize: 14, marginTop: 4 }}>{q.statement}</div>
                </div>
              </div>
            ))}
          </div>
          <p style={{ marginTop: 8, fontSize: 13, color: "#666" }}>
            Seleccionadas: <b>{selectedIds.length}</b>
          </p>
        </div>

        <div className="admin-card">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
            <h3 style={{ margin: 0 }}>Preguntas personalizadas (pega las que generaste con IA)</h3>
            <button onClick={addCustom} className="btn-ghost" data-testid="add-custom-q-btn">
              <Plus size={14} /> Agregar
            </button>
          </div>
          {custom.map((q, i) => (
            <div key={i} className="qpill" style={{ display: "block" }} data-testid={`custom-q-${i}`}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                <select
                  className="input-base"
                  style={{ width: 200 }}
                  value={q.subject}
                  onChange={(e) => updCustom(i, { subject: e.target.value })}
                >
                  {Object.entries(SUBJECT_LABELS).map(([k, v]) => (
                    <option key={k} value={k}>{v}</option>
                  ))}
                </select>
                <button onClick={() => rmCustom(i)} className="btn-ghost">
                  <Trash2 size={14} color="#dc2626" />
                </button>
              </div>
              <label className="label">Enunciado</label>
              <textarea
                className="input-base"
                rows={2}
                value={q.statement}
                onChange={(e) => updCustom(i, { statement: e.target.value })}
              />
              <label className="label" style={{ marginTop: 10 }}>URL de imagen (opcional)</label>
              <input
                className="input-base"
                value={q.image_url}
                onChange={(e) => updCustom(i, { image_url: e.target.value })}
                placeholder="https://..."
              />
              <div style={{ marginTop: 10 }}>
                {q.options.map((op, oi) => (
                  <div key={oi} style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 6 }}>
                    <input
                      type="radio"
                      name={`correct-${i}`}
                      checked={q.correct_index === oi}
                      onChange={() => updCustom(i, { correct_index: oi })}
                    />
                    <span style={{ fontWeight: 700, width: 20 }}>{"ABCD"[oi]})</span>
                    <input
                      className="input-base"
                      value={op}
                      onChange={(e) => updCustomOption(i, oi, e.target.value)}
                      placeholder={`Opción ${"ABCD"[oi]}`}
                    />
                  </div>
                ))}
              </div>
              <label className="label" style={{ marginTop: 10 }}>Explicación (opcional)</label>
              <textarea
                className="input-base"
                rows={2}
                value={q.explanation}
                onChange={(e) => updCustom(i, { explanation: e.target.value })}
              />
            </div>
          ))}
        </div>

        <div style={{ textAlign: "right" }}>
          <button onClick={submit} className="btn-dark" style={{ width: "auto", padding: "12px 28px" }} data-testid="save-exam-btn">
            Crear examen
          </button>
        </div>
      </div>
    </div>
  );
}
