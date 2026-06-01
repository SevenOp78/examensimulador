import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { api, SUBJECT_LABELS } from "@/lib/api";
import { toast } from "sonner";
import {
  Lock,
  Unlock,
  Flag,
  Camera,
  User,
  Circle,
  FileText,
  Pencil,
  HelpCircle,
  Settings,
} from "lucide-react";

export default function ExamTake() {
  const { attemptId } = useParams();
  const navigate = useNavigate();
  const [exam, setExam] = useState(null);
  const [attempt, setAttempt] = useState(null);
  const [idx, setIdx] = useState(0);
  // unlock key: "Q" for question, "0".."3" for options. Only one at a time.
  const [unlocked, setUnlocked] = useState(null);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const finishedRef = useRef(false);

  useEffect(() => {
    api
      .get(`/exam/attempt/${attemptId}`)
      .then((r) => {
        setExam(r.data.exam);
        setAttempt(r.data.attempt);
        const startedAt = new Date(r.data.attempt.started_at).getTime();
        const endsAt = startedAt + r.data.exam.duration_minutes * 60 * 1000;
        const remaining = Math.max(0, Math.floor((endsAt - Date.now()) / 1000));
        setSecondsLeft(remaining);
      })
      .catch(() => {
        toast.error("Intento inválido");
        navigate("/");
      });
  }, [attemptId, navigate]);

  // reset unlock when changing question
  useEffect(() => {
    setUnlocked(null);
  }, [idx]);

  const finish = useCallback(async () => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    try {
      await api.post(`/exam/attempt/${attemptId}/finish`);
    } catch (e) {}
    navigate(`/exam/result/${attemptId}`);
  }, [attemptId, navigate]);

  // Timer
  useEffect(() => {
    if (!exam) return;
    const t = setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          clearInterval(t);
          finish();
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [exam, finish]);

  const current = exam?.questions?.[idx];

  const saveAnswer = async (selected_index) => {
    setAttempt((a) => ({
      ...a,
      answers: { ...(a?.answers || {}), [current.id]: selected_index },
    }));
    try {
      await api.post(`/exam/attempt/${attemptId}/answer`, {
        question_id: current.id,
        selected_index,
      });
    } catch (e) {}
  };

  const toggleMark = async () => {
    if (!current) return;
    const isMarked = attempt?.marked?.includes(current.id);
    setAttempt((a) => ({
      ...a,
      marked: isMarked
        ? a.marked.filter((m) => m !== current.id)
        : [...(a.marked || []), current.id],
    }));
    try {
      await api.post(`/exam/attempt/${attemptId}/answer`, {
        question_id: current.id,
        marked: !isMarked,
      });
    } catch (e) {}
  };

  const fmt = (s) => {
    const h = Math.floor(s / 3600).toString().padStart(2, "0");
    const m = Math.floor((s % 3600) / 60).toString().padStart(2, "0");
    const ss = (s % 60).toString().padStart(2, "0");
    return `${h}:${m}:${ss}`;
  };

  const total = exam?.questions?.length || 0;
  const answered = attempt?.answers || {};
  const marked = attempt?.marked || [];

  // Build the cell numbers array (top navigation table)
  const cells = useMemo(() => Array.from({ length: total }, (_, i) => i + 1), [total]);

  if (!exam || !current) {
    return <div style={{ padding: 40 }}>Cargando examen...</div>;
  }

  const subjectLabel = SUBJECT_LABELS[current.subject] || current.subject;

  const handleConfirmFinish = () => {
    const unanswered = total - Object.keys(answered).length;
    const msg =
      unanswered > 0
        ? `Tienes ${unanswered} preguntas sin responder. ¿Terminar de todos modos?`
        : "¿Terminar examen?";
    if (window.confirm(msg)) finish();
  };

  return (
    <div className="exam-shell">
      {/* Left black icons sidebar */}
      <div className="exam-sidebar" aria-hidden="true">
        <div className="sidebar-icon"><User size={18} /></div>
        <div className="sidebar-icon"><Circle size={18} /></div>
        <div className="sidebar-icon"><FileText size={18} /></div>
        <div className="sidebar-icon"><Pencil size={18} /></div>
        <div className="sidebar-icon"><HelpCircle size={18} /></div>
        <div className="sidebar-icon"><Settings size={18} /></div>
        <div style={{ flex: 1 }} />
        <div className="sidebar-icon"><Camera size={18} /></div>
      </div>

      <div className="exam-main">
        {/* Top fake URL bar */}
        <div className="exam-url">https://evaluacionesonline.examenes.unam/exam</div>

        {/* Top: cam + webcam help (decorative as in image) */}
        <div className="exam-topbar" style={{ marginTop: 6 }}>
          <div style={{ flex: 1 }} />
          <div className="cam-box">
            <div className="cam-thumb">
              <div style={{ display: "flex", flexDirection: "column", gap: 6, alignItems: "center" }}>
                <span style={{ fontSize: 10 }}>● REC 00:03</span>
                <span style={{ fontSize: 10 }}>●●</span>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 6, alignItems: "center" }}>
                <span style={{ fontSize: 10 }}>86%</span>
                <span style={{ fontSize: 10 }}>86%</span>
              </div>
            </div>
            <div className="cam-help">
              ¿Problemas con tu cámara web?
              <br />
              Da <a href="#cam">clic aquí</a> para reiniciar la cámara web
            </div>
          </div>
        </div>

        {/* Question navigation table */}
        <table className="qnav-table" data-testid="qnav-table">
          <tbody>
            {(() => {
              const cols = 24;
              const rows = [];
              for (let r = 0; r < Math.ceil(cells.length / cols); r++) {
                rows.push(
                  <tr key={r}>
                    {Array.from({ length: cols }).map((_, c) => {
                      const n = r * cols + c + 1;
                      if (n > cells.length) return <td key={c} style={{ background: "#fafafa" }} />;
                      const qid = exam.questions[n - 1].id;
                      const isCurrent = idx === n - 1;
                      const isAns = answered[qid] !== undefined;
                      const isMark = marked.includes(qid);
                      const cls = [
                        isCurrent ? "current" : "",
                        isAns ? "answered" : "",
                        isMark ? "marked" : "",
                      ]
                        .filter(Boolean)
                        .join(" ");
                      return (
                        <td
                          key={c}
                          className={cls}
                          onClick={() => setIdx(n - 1)}
                          data-testid={`qnav-cell-${n}`}
                        >
                          {n}
                        </td>
                      );
                    })}
                  </tr>
                );
              }
              return rows;
            })()}
          </tbody>
        </table>

        {/* Subject title */}
        <h2 className="subject-title" data-testid="subject-title">{subjectLabel}</h2>

        {/* Question */}
        <div className="question-row">
          <div className="question-number">{idx + 1})</div>
          <div style={{ flex: 1 }}>
            {unlocked === "Q" ? (
              <div className="question-text" data-testid="question-text">
                {current.statement}
              </div>
            ) : (
              <div
                className="locked-block"
                onClick={() => setUnlocked("Q")}
                data-testid="unlock-question"
              >
                <Lock size={18} className="lock-ico" />
                <span>Ver pregunta</span>
              </div>
            )}
            {current.image_url && unlocked === "Q" && (
              <img src={current.image_url} alt="" className="question-image" />
            )}
          </div>
        </div>

        {/* Options */}
        <div className="options-list" data-testid="options-list">
          {current.options.map((opt, oi) => {
            const isOpen = unlocked === String(oi);
            const isSelected = answered[current.id] === oi;
            const letter = "ABCD"[oi];
            return (
              <div className="option-row" key={oi}>
                <span
                  className={`option-radio ${isSelected ? "checked" : ""}`}
                  onClick={() => isOpen && saveAnswer(oi)}
                  data-testid={`option-radio-${oi}`}
                />
                <span className="option-letter">{letter})</span>
                {isOpen ? (
                  <span
                    className="option-text"
                    data-testid={`option-text-${oi}`}
                    onClick={() => saveAnswer(oi)}
                    style={{ cursor: "pointer" }}
                  >
                    {opt}
                  </span>
                ) : (
                  <span
                    className="locked-block"
                    onClick={() => setUnlocked(String(oi))}
                    data-testid={`unlock-option-${oi}`}
                  >
                    <Lock size={16} className="lock-ico" />
                    <span>Ver respuesta</span>
                  </span>
                )}
              </div>
            );
          })}
        </div>

        {/* Bottom controls */}
        <div className="exam-controls">
          <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
            <button
              className="btn-ghost"
              onClick={() => setIdx((i) => Math.max(0, i - 1))}
              data-testid="prev-btn"
            >
              ← Anterior
            </button>
            <button
              className="btn-ghost"
              onClick={() => setIdx((i) => Math.min(total - 1, i + 1))}
              data-testid="next-btn"
            >
              Siguiente →
            </button>
            <button
              className={`mark-btn ${marked.includes(current.id) ? "active" : ""}`}
              onClick={toggleMark}
              data-testid="mark-btn"
            >
              <Flag size={14} />
              {marked.includes(current.id) ? "Marcada para revisar" : "Marcar para revisar"}
            </button>
          </div>
          <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
            <span
              className={`timer-pill ${secondsLeft < 300 ? "warn" : ""}`}
              data-testid="timer"
            >
              ⏱ {fmt(secondsLeft)}
            </span>
            <button
              className="btn-dark"
              style={{ width: "auto", padding: "10px 22px" }}
              onClick={handleConfirmFinish}
              data-testid="finish-btn"
            >
              Terminar examen
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
