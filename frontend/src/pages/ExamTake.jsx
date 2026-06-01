import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { api, SUBJECT_LABELS } from "@/lib/api";
import { toast } from "sonner";

function pad(n) {
  return n.toString().padStart(2, "0");
}

export default function ExamTake() {
  const { attemptId } = useParams();
  const navigate = useNavigate();
  const [exam, setExam] = useState(null);
  const [attempt, setAttempt] = useState(null);
  const [idx, setIdx] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [startTime, setStartTime] = useState(null);
  const [endTime, setEndTime] = useState(null);
  const finishedRef = useRef(false);
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const [camOk, setCamOk] = useState(false);

  // Load attempt + exam
  useEffect(() => {
    api
      .get(`/exam/attempt/${attemptId}`)
      .then((r) => {
        setExam(r.data.exam);
        setAttempt(r.data.attempt);
        const startedAt = new Date(r.data.attempt.started_at);
        setStartTime(startedAt);
        const endsAt = new Date(startedAt.getTime() + r.data.exam.duration_minutes * 60 * 1000);
        setEndTime(endsAt);
        const remaining = Math.max(0, Math.floor((endsAt - Date.now()) / 1000));
        setSecondsLeft(remaining);
      })
      .catch(() => {
        toast.error("Intento inválido");
        navigate("/");
      });
  }, [attemptId, navigate]);

  // Webcam
  const requestCam = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play().catch(() => {});
      }
      setCamOk(true);
    } catch (e) {
      setCamOk(false);
    }
  }, []);

  useEffect(() => {
    requestCam();
    return () => {
      if (streamRef.current) streamRef.current.getTracks().forEach((t) => t.stop());
    };
  }, [requestCam]);

  const finish = useCallback(async () => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    try {
      await api.post(`/exam/attempt/${attemptId}/finish`);
    } catch (e) {}
    if (streamRef.current) streamRef.current.getTracks().forEach((t) => t.stop());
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
    if (!current) return;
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

  const total = exam?.questions?.length || 0;
  const answered = attempt?.answers || {};

  const remainingObj = useMemo(() => {
    const s = secondsLeft;
    return {
      days: Math.floor(s / 86400),
      hours: Math.floor((s % 86400) / 3600),
      minutes: Math.floor((s % 3600) / 60),
      seconds: s % 60,
    };
  }, [secondsLeft]);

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

  // Build grid with 32 cols
  const cols = 32;
  const rows = Math.ceil(total / cols);
  const fmtTime = (d) =>
    d ? `${pad(d.getHours())}:${pad(d.getMinutes())}` : "--:--";

  return (
    <div className="ipn-shell">
      {/* Blue header bar */}
      <header className="ipn-topbar">
        <div className="ipn-brand">
          <div className="ipn-shield">IPN</div>
          <div className="ipn-tools">
            <span title="buscar">🔍</span>
            <span title="copy">⧉</span>
            <span title="search">🔎</span>
          </div>
        </div>
        <div className="ipn-student-name" data-testid="student-header-name">
          {(attempt?.student_name || "").toUpperCase()}
        </div>
      </header>

      <main className="ipn-main">
        {/* Top row: webcam + Examen info */}
        <div className="ipn-info-row">
          <div className="ipn-webcam">
            <video
              ref={videoRef}
              autoPlay
              muted
              playsInline
              data-testid="webcam-video"
            />
            {!camOk && (
              <div className="ipn-webcam-fallback">
                <span>Cámara desactivada</span>
                <button onClick={requestCam} className="ipn-link-btn" data-testid="enable-cam-btn">
                  Activar
                </button>
              </div>
            )}
          </div>
          <div className="ipn-info-block">
            <h1 className="ipn-title">Examen</h1>
            <div className="ipn-info-line">
              <span><b>Hora de inicio:</b> {fmtTime(startTime)}</span>
              <span style={{ marginLeft: 24 }}><b>Hora en que termina:</b> {fmtTime(endTime)}</span>
            </div>
            <div className="ipn-info-line" data-testid="time-remaining">
              <b>Tiempo restante:</b>{" "}
              <span style={{ marginLeft: 4 }}>
                <b>{pad(remainingObj.days)}</b> días, <b>{pad(remainingObj.hours)}</b> horas,{" "}
                <b>{pad(remainingObj.minutes)}</b> minutos, <b>{pad(remainingObj.seconds)}</b> segundos
              </span>
            </div>
            <div className="ipn-info-help">
              ¿Problemas con tu cámara web? Da{" "}
              <a href="#cam" onClick={(e) => { e.preventDefault(); requestCam(); }}>click aquí</a>{" "}
              para verificar tus dispositivos
            </div>
          </div>
        </div>

        {/* Question number grid */}
        <div className="ipn-qnav-wrap">
          <table className="ipn-qnav" data-testid="qnav-table">
            <tbody>
              {(() => {
                const out = [];
                for (let r = 0; r < rows; r++) {
                  const tds = [];
                  // First cell of first row is a small info icon (as in image)
                  for (let c = 0; c < cols; c++) {
                    const n = r * cols + c + 1;
                    if (r === 0 && c === 0) {
                      tds.push(
                        <td key={c} className="ipn-info-cell">
                          <span title="info">ⓘ</span>
                        </td>
                      );
                      continue;
                    }
                    const num = n - (r === 0 ? 1 : 0); // shift first row by 1 because info cell
                    // simpler: use n-1 indexing directly when not info cell
                    const realN = r === 0 ? c : r * cols + c; // 1-based after the info cell
                    const display = r === 0 ? c : (r * cols) + c - 1 + 1; // hmm easier: r*cols + c if no info shift
                    // Let's simplify: place numbers 1..total over the entire grid except cell (0,0).
                    const idxIn = r * cols + c - 1; // because (0,0) is info => first numbered cell is index 0 at (0,1)
                    if (idxIn < 0) continue;
                    if (idxIn >= total) {
                      // Show "Fin" at exactly the next cell after last question
                      if (idxIn === total) {
                        tds.push(<td key={c} className="ipn-fin-cell">Fin</td>);
                      } else {
                        tds.push(<td key={c} className="ipn-empty-cell" />);
                      }
                      continue;
                    }
                    const q = exam.questions[idxIn];
                    const isCurrent = idx === idxIn;
                    const isAns = answered[q.id] !== undefined;
                    const cls = [
                      "ipn-num-cell",
                      isCurrent ? "current" : "",
                      isAns ? "answered" : "",
                    ].filter(Boolean).join(" ");
                    tds.push(
                      <td
                        key={c}
                        className={cls}
                        onClick={() => setIdx(idxIn)}
                        data-testid={`qnav-cell-${idxIn + 1}`}
                      >
                        {idxIn + 1}
                      </td>
                    );
                  }
                  out.push(<tr key={r}>{tds}</tr>);
                }
                return out;
              })()}
            </tbody>
          </table>
        </div>

        {/* Question area */}
        <section className="ipn-question-area">
          <div className="ipn-subject-tag">{subjectLabel}</div>
          <div className="ipn-question-statement" data-testid="question-statement">
            <span style={{ fontWeight: 600, marginRight: 8 }}>{idx + 1})</span>
            {current.statement}
          </div>
          {current.image_url && (
            <img src={current.image_url} alt="" className="ipn-question-image" />
          )}
          <div className="ipn-options">
            {current.options.map((opt, oi) => {
              const isSelected = answered[current.id] === oi;
              const letter = "ABCD"[oi];
              return (
                <label
                  key={oi}
                  className={`ipn-option ${isSelected ? "selected" : ""}`}
                  onClick={() => saveAnswer(oi)}
                  data-testid={`option-${oi}`}
                >
                  <span className={`ipn-radio ${isSelected ? "checked" : ""}`} />
                  <span className="ipn-option-letter">{letter})</span>
                  <span className="ipn-option-text">{opt}</span>
                </label>
              );
            })}
          </div>
        </section>

        {/* Bottom nav */}
        <div className="ipn-bottom-nav">
          <button
            className="ipn-btn"
            onClick={() => setIdx((i) => Math.max(0, i - 1))}
            disabled={idx === 0}
            data-testid="prev-btn"
          >
            ← Anterior
          </button>
          <span className="ipn-progress">
            Pregunta <b>{idx + 1}</b> de <b>{total}</b>
          </span>
          <button
            className="ipn-btn"
            onClick={() => setIdx((i) => Math.min(total - 1, i + 1))}
            disabled={idx === total - 1}
            data-testid="next-btn"
          >
            Siguiente →
          </button>
          <button
            className="ipn-btn ipn-btn-primary"
            onClick={handleConfirmFinish}
            data-testid="finish-btn"
          >
            Terminar examen
          </button>
        </div>
      </main>
    </div>
  );
}
