import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { api } from "@/lib/api";
import { toast } from "sonner";
import { Lock, Search, Plus, Star, Bell, Heart } from "lucide-react";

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
  // unlock state: 'Q' for question, '0'..'3' for options, null = nothing unlocked
  const [unlocked, setUnlocked] = useState(null);
  const finishedRef = useRef(false);
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const [camOk, setCamOk] = useState(false);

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

  // reset unlock when changing question
  useEffect(() => {
    setUnlocked(null);
  }, [idx]);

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

  // Build TWO fake folios from the attempt id (stable per attempt)
  const rawId = (attemptId || "00000000").replace(/-/g, "");
  // Folio numérico (solo dígitos), 10 dígitos
  const numFolio =
    "FOLIO " +
    (rawId.replace(/[^0-9]/g, "") + "0000000000").slice(0, 10);
  // Folio alfanumérico (mezcla)
  const alphaFolio = "FOLIO-" + rawId.slice(0, 10).toUpperCase();
  const nameUpper = (attempt?.student_name || "ALUMNO").toUpperCase();
  // SVG-based repeating background: 2 columns side by side, each with a different folio
  const colWidth = 360;
  const buildCol = (folio, xOffset) => `
    <g transform='rotate(-28 ${xOffset + 180} 120) translate(${xOffset} 0)' fill='%23000' font-family='Arial, sans-serif' font-size='13' font-weight='700'>
      <text x='0' y='20'>${nameUpper} · ${folio}</text>
      <text x='0' y='48'>${nameUpper} · ${folio}</text>
      <text x='0' y='76'>${nameUpper} · ${folio}</text>
      <text x='0' y='104'>${nameUpper} · ${folio}</text>
      <text x='0' y='132'>${nameUpper} · ${folio}</text>
      <text x='0' y='160'>${nameUpper} · ${folio}</text>
      <text x='0' y='188'>${nameUpper} · ${folio}</text>
      <text x='0' y='216'>${nameUpper} · ${folio}</text>
      <text x='0' y='244'>${nameUpper} · ${folio}</text>
    </g>`;
  const wmSvg = `
    <svg xmlns='http://www.w3.org/2000/svg' width='${colWidth * 2}' height='260' viewBox='0 0 ${colWidth * 2} 260'>
      ${buildCol(numFolio, 0)}
      ${buildCol(alphaFolio, colWidth)}
    </svg>`.replace(/\n/g, "").replace(/\s+</g, "<").trim();
  const wmUrl = `url("data:image/svg+xml;utf8,${encodeURIComponent(wmSvg)}")`;

  const handleConfirmFinish = () => {
    const unanswered = total - Object.keys(answered).length;
    const msg =
      unanswered > 0
        ? `Tienes ${unanswered} preguntas sin responder. ¿Terminar de todos modos?`
        : "¿Terminar examen?";
    if (window.confirm(msg)) finish();
  };

  const cols = 32;
  const rows = Math.ceil((total + 1) / (cols - 1)) + 1; // generous
  const fmtTime = (d) => (d ? `${pad(d.getHours())}:${pad(d.getMinutes())}` : "--:--");

  return (
    <div className="ipn-shell">
      {/* Watermark layer */}
      <div
        className="ipn-watermark"
        aria-hidden="true"
        style={{ backgroundImage: wmUrl }}
      />

      {/* Blue header bar */}
      <header className="ipn-topbar">
        <div className="ipn-brand">
          <img src="/ipn-logo.png" alt="IPN" className="ipn-shield-img" />
          <div className="ipn-tools">
            <Search size={16} className="tool-ico" />
            <Plus size={16} className="tool-ico" />
            <Star size={16} className="tool-ico" />
            <Bell size={16} className="tool-ico" />
            <Heart size={16} className="tool-ico" />
          </div>
        </div>
        <div className="ipn-student-name" data-testid="student-header-name">
          <span className="ipn-folio-chip" data-testid="header-folio-num">{numFolio}</span>
          <span className="ipn-folio-chip" data-testid="header-folio-alpha">{alphaFolio}</span>
          <span>{nameUpper}</span>
        </div>
      </header>

      <main className="ipn-main">
        {/* Top row: webcam + Examen info */}
        <div className="ipn-info-row">
          <div className="ipn-webcam">
            <video ref={videoRef} autoPlay muted playsInline data-testid="webcam-video" />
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
              <b className="time-red">Tiempo restante:</b>{" "}
              <span style={{ marginLeft: 4 }}>
                <b className="time-red">{pad(remainingObj.days)}</b>{" "}
                <span className="time-red">días,</span>{" "}
                <b className="time-red">{pad(remainingObj.hours)}</b>{" "}
                <span className="time-red">horas,</span>{" "}
                <b className="time-red">{pad(remainingObj.minutes)}</b>{" "}
                <span className="time-red">minutos,</span>{" "}
                <b className="time-red">{pad(remainingObj.seconds)}</b>{" "}
                <span className="time-red">segundos</span>
              </span>
            </div>
            <div className="ipn-info-help">
              ¿Problemas con tu cámara web? Da{" "}
              <a href="#cam" onClick={(e) => { e.preventDefault(); requestCam(); }}>click aquí</a>{" "}
              para verificar tus dispositivos
            </div>
          </div>
        </div>

        {/* Number grid */}
        <div className="ipn-qnav-wrap">
          <table className="ipn-qnav" data-testid="qnav-table">
            <tbody>
              {(() => {
                const out = [];
                for (let r = 0; r < rows; r++) {
                  const tds = [];
                  for (let c = 0; c < cols; c++) {
                    if (r === 0 && c === 0) {
                      tds.push(
                        <td key={c} className="ipn-info-cell">ⓘ</td>
                      );
                      continue;
                    }
                    const idxIn = r * cols + c - 1;
                    if (idxIn >= total) {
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
                  // skip trailing all-empty rows (after Fin)
                  const hasContent = tds.some(
                    (t) => t.props.className !== "ipn-empty-cell"
                  );
                  if (hasContent) out.push(<tr key={r}>{tds}</tr>);
                }
                return out;
              })()}
            </tbody>
          </table>
        </div>

        {/* Question area — NO subject label */}
        <section className="ipn-question-area">
          <div className="ipn-question-row">
            <span className="ipn-q-number">{idx + 1})</span>
            {unlocked === "Q" ? (
              <div className="ipn-question-statement" data-testid="question-statement">
                {current.statement}
                {current.image_url && (
                  <img src={current.image_url} alt="" className="ipn-question-image" />
                )}
              </div>
            ) : (
              <button
                className="ipn-locked-link"
                onClick={() => setUnlocked("Q")}
                data-testid="unlock-question"
              >
                <Lock size={14} /> Ver pregunta
              </button>
            )}
          </div>

          <div className="ipn-options">
            {current.options.map((opt, oi) => {
              const isOpen = unlocked === String(oi);
              const isSelected = answered[current.id] === oi;
              const letter = "ABCD"[oi];
              return (
                <div className="ipn-option" key={oi} data-testid={`option-${oi}`}>
                  <span
                    className={`ipn-radio ${isSelected ? "checked" : ""}`}
                    onClick={() => isOpen && saveAnswer(oi)}
                    data-testid={`option-radio-${oi}`}
                  />
                  <span className="ipn-option-letter">{letter})</span>
                  {isOpen ? (
                    <span
                      className="ipn-option-text"
                      onClick={() => saveAnswer(oi)}
                      data-testid={`option-text-${oi}`}
                    >
                      {opt}
                    </span>
                  ) : (
                    <button
                      className="ipn-locked-link small"
                      onClick={() => setUnlocked(String(oi))}
                      data-testid={`unlock-option-${oi}`}
                    >
                      <Lock size={12} /> Ver respuesta
                    </button>
                  )}
                </div>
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
