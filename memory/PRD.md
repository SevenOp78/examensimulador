# PRD — Examen en línea estilo UNAM/IPN

## Problema original
"Quiero que hagas un examen en línea como los que hace el IPN o la UNAM para aplicárselos a mis alumnos. Debe verse igual que en la imagen y funcionar de la misma manera que los exámenes de admisión de la UNAM."

## Personas
- **Profesor (admin)**: crea exámenes, comparte código, revisa resultados.
- **Alumno**: ingresa con código, escribe su nombre, presenta el examen.

## Requerimientos (estáticos)
- Diseño visual idéntico a la imagen referencia (fondo blanco, sidebar negro con íconos, tabla numérica de navegación, título de materia, candados “Ver pregunta” y “Ver respuesta”).
- Solo una pregunta u opción puede estar desbloqueada a la vez.
- Materias: Matemáticas, Español, Historia, Física, Química, Biología, Geografía.
- Acceso por código + nombre del alumno (no requiere login alumno).
- Temporizador con auto-entrega.
- Marcar preguntas para revisar.
- Resultado/calificación al finalizar.
- Soporte para imágenes en preguntas (uso moderado).
- Banco de preguntas seed nivel admisión UNAM.

## Implementado (2026-05-31)
- Backend FastAPI (`/api/...`) con modelos `Question`, `Exam`, `Attempt` en MongoDB.
- Seed de 43 preguntas por defecto (≥6 por materia).
- Auth admin simple con `x-admin-token` (`profesor2026`).
- Endpoints: admin login, banco de preguntas, CRUD exámenes, resultados, flujo del alumno (start/get/answer/finish/result).
- Frontend React: Home, AdminLogin, AdminDashboard, ExamCreate (banco + preguntas personalizadas), ExamResultsAdmin, ExamStart, ExamTake (UNAM-like), ExamResult.
- Lock mechanism: estado único `unlocked` (pregunta o índice de opción).
- Tabla de navegación con estados: actual, contestada, marcada.
- Auto-entrega cuando expira el tiempo.

## Backlog
- P1: Generación automática de exámenes seleccionando N preguntas aleatorias por materia.
- P1: Exportar resultados a CSV.
- P2: Reglas anti-trampa (deshabilitar pegar, focus loss tracking).
- P2: Modo cámara real con WebRTC (actualmente decorativo).
- P2: Soporte LaTeX para fórmulas matemáticas.
