from fastapi import FastAPI, APIRouter, HTTPException, Depends, Header
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
import random
import string
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional
import uuid
from datetime import datetime, timezone


ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

ADMIN_PASSWORD = os.environ.get('ADMIN_PASSWORD', 'profesor2026')

app = FastAPI()
api_router = APIRouter(prefix="/api")


# ============= MODELS =============
class Question(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    subject: str  # matematicas, espanol, historia, fisica, quimica, biologia, geografia
    statement: str
    options: List[str]
    correct_index: int
    image_url: Optional[str] = None
    explanation: Optional[str] = None


class QuestionCreate(BaseModel):
    subject: str
    statement: str
    options: List[str]
    correct_index: int
    image_url: Optional[str] = None
    explanation: Optional[str] = None


class Exam(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    title: str
    access_code: str
    duration_minutes: int = 120
    questions: List[Question] = []
    created_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())


class ExamCreate(BaseModel):
    title: str
    duration_minutes: int = 120
    question_ids: List[str] = []  # pick from bank
    custom_questions: List[QuestionCreate] = []  # add new ones inline


class ExamSummary(BaseModel):
    id: str
    title: str
    access_code: str
    duration_minutes: int
    question_count: int
    created_at: str


class Attempt(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    exam_id: str
    student_name: str
    answers: dict = {}  # question_id -> selected_index
    marked: List[str] = []  # question_ids marked for review
    score: Optional[float] = None
    correct_count: Optional[int] = None
    total_count: Optional[int] = None
    started_at: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())
    finished_at: Optional[str] = None


class StartAttemptIn(BaseModel):
    access_code: str
    student_name: str


class AnswerIn(BaseModel):
    question_id: str
    selected_index: Optional[int] = None  # None = unanswered
    marked: Optional[bool] = None


class AdminLoginIn(BaseModel):
    password: str


# ============= HELPERS =============
def generate_code(n=6):
    return ''.join(random.choices(string.ascii_uppercase + string.digits, k=n))


def require_admin(x_admin_token: Optional[str] = Header(None)):
    if x_admin_token != ADMIN_PASSWORD:
        raise HTTPException(status_code=401, detail="No autorizado")
    return True


# ============= ADMIN AUTH =============
@api_router.post("/admin/login")
async def admin_login(body: AdminLoginIn):
    if body.password != ADMIN_PASSWORD:
        raise HTTPException(status_code=401, detail="Contraseña incorrecta")
    return {"token": ADMIN_PASSWORD}


# ============= QUESTION BANK =============
@api_router.get("/admin/questions", dependencies=[Depends(require_admin)])
async def list_questions(subject: Optional[str] = None):
    q = {} if not subject else {"subject": subject}
    docs = await db.questions.find(q, {"_id": 0}).to_list(2000)
    return docs


@api_router.post("/admin/questions", dependencies=[Depends(require_admin)])
async def create_question(body: QuestionCreate):
    qst = Question(**body.model_dump())
    await db.questions.insert_one(qst.model_dump())
    return qst


@api_router.delete("/admin/questions/{qid}", dependencies=[Depends(require_admin)])
async def delete_question(qid: str):
    await db.questions.delete_one({"id": qid})
    return {"ok": True}


# ============= EXAMS =============
@api_router.get("/admin/exams", dependencies=[Depends(require_admin)])
async def list_exams():
    docs = await db.exams.find({}, {"_id": 0}).to_list(500)
    result = []
    for d in docs:
        result.append({
            "id": d["id"],
            "title": d["title"],
            "access_code": d["access_code"],
            "duration_minutes": d["duration_minutes"],
            "question_count": len(d.get("questions", [])),
            "created_at": d["created_at"],
        })
    return result


@api_router.post("/admin/exams", dependencies=[Depends(require_admin)])
async def create_exam(body: ExamCreate):
    selected: List[Question] = []
    # pull from bank
    if body.question_ids:
        docs = await db.questions.find({"id": {"$in": body.question_ids}}, {"_id": 0}).to_list(2000)
        # preserve order requested
        by_id = {d["id"]: d for d in docs}
        for qid in body.question_ids:
            if qid in by_id:
                selected.append(Question(**by_id[qid]))
    # add custom
    for cq in body.custom_questions:
        qobj = Question(**cq.model_dump())
        await db.questions.insert_one(qobj.model_dump())
        selected.append(qobj)

    if not selected:
        raise HTTPException(status_code=400, detail="Selecciona al menos una pregunta")

    code = generate_code(6)
    while await db.exams.find_one({"access_code": code}):
        code = generate_code(6)

    exam = Exam(
        title=body.title,
        access_code=code,
        duration_minutes=body.duration_minutes,
        questions=selected,
    )
    await db.exams.insert_one(exam.model_dump())
    return {
        "id": exam.id,
        "title": exam.title,
        "access_code": exam.access_code,
        "duration_minutes": exam.duration_minutes,
        "question_count": len(exam.questions),
        "created_at": exam.created_at,
    }


@api_router.delete("/admin/exams/{exam_id}", dependencies=[Depends(require_admin)])
async def delete_exam(exam_id: str):
    await db.exams.delete_one({"id": exam_id})
    await db.attempts.delete_many({"exam_id": exam_id})
    return {"ok": True}


@api_router.get("/admin/exams/{exam_id}", dependencies=[Depends(require_admin)])
async def admin_get_exam(exam_id: str):
    doc = await db.exams.find_one({"id": exam_id}, {"_id": 0})
    if not doc:
        raise HTTPException(status_code=404, detail="Examen no encontrado")
    return doc


@api_router.get("/admin/exams/{exam_id}/results", dependencies=[Depends(require_admin)])
async def exam_results(exam_id: str):
    docs = await db.attempts.find({"exam_id": exam_id, "finished_at": {"$ne": None}}, {"_id": 0}).to_list(2000)
    docs.sort(key=lambda x: x.get("finished_at") or "", reverse=True)
    return docs


# ============= STUDENT FLOW =============
@api_router.get("/exam/code/{code}")
async def get_exam_by_code(code: str):
    code = code.upper().strip()
    doc = await db.exams.find_one({"access_code": code}, {"_id": 0})
    if not doc:
        raise HTTPException(status_code=404, detail="Código no válido")
    return {
        "id": doc["id"],
        "title": doc["title"],
        "duration_minutes": doc["duration_minutes"],
        "question_count": len(doc.get("questions", [])),
    }


@api_router.post("/exam/start")
async def start_attempt(body: StartAttemptIn):
    code = body.access_code.upper().strip()
    exam = await db.exams.find_one({"access_code": code}, {"_id": 0})
    if not exam:
        raise HTTPException(status_code=404, detail="Código no válido")
    if not body.student_name.strip():
        raise HTTPException(status_code=400, detail="Nombre requerido")
    attempt = Attempt(exam_id=exam["id"], student_name=body.student_name.strip())
    await db.attempts.insert_one(attempt.model_dump())
    return {"attempt_id": attempt.id, "exam_id": exam["id"]}


@api_router.get("/exam/attempt/{attempt_id}")
async def get_attempt(attempt_id: str):
    att = await db.attempts.find_one({"id": attempt_id}, {"_id": 0})
    if not att:
        raise HTTPException(status_code=404, detail="Intento no encontrado")
    exam = await db.exams.find_one({"id": att["exam_id"]}, {"_id": 0})
    if not exam:
        raise HTTPException(status_code=404, detail="Examen no encontrado")
    # Strip correct_index from questions for security while in progress
    safe_questions = []
    for q in exam["questions"]:
        safe_questions.append({
            "id": q["id"],
            "subject": q["subject"],
            "statement": q["statement"],
            "options": q["options"],
            "image_url": q.get("image_url"),
        })
    return {
        "attempt": att,
        "exam": {
            "id": exam["id"],
            "title": exam["title"],
            "duration_minutes": exam["duration_minutes"],
            "questions": safe_questions,
        },
    }


@api_router.post("/exam/attempt/{attempt_id}/answer")
async def save_answer(attempt_id: str, body: AnswerIn):
    att = await db.attempts.find_one({"id": attempt_id})
    if not att:
        raise HTTPException(status_code=404, detail="Intento no encontrado")
    if att.get("finished_at"):
        raise HTTPException(status_code=400, detail="Examen ya finalizado")

    answers = att.get("answers", {})
    marked = att.get("marked", [])
    if body.selected_index is not None:
        answers[body.question_id] = body.selected_index
    if body.marked is True and body.question_id not in marked:
        marked.append(body.question_id)
    if body.marked is False and body.question_id in marked:
        marked = [m for m in marked if m != body.question_id]
    await db.attempts.update_one(
        {"id": attempt_id},
        {"$set": {"answers": answers, "marked": marked}}
    )
    return {"ok": True, "answers": answers, "marked": marked}


@api_router.post("/exam/attempt/{attempt_id}/finish")
async def finish_attempt(attempt_id: str):
    att = await db.attempts.find_one({"id": attempt_id})
    if not att:
        raise HTTPException(status_code=404, detail="Intento no encontrado")
    if att.get("finished_at"):
        return await _build_result(att)

    exam = await db.exams.find_one({"id": att["exam_id"]})
    if not exam:
        raise HTTPException(status_code=404, detail="Examen no encontrado")

    answers = att.get("answers", {})
    total = len(exam["questions"])
    correct = 0
    detail = []
    for q in exam["questions"]:
        sel = answers.get(q["id"])
        is_correct = sel is not None and sel == q["correct_index"]
        if is_correct:
            correct += 1
        detail.append({
            "question_id": q["id"],
            "statement": q["statement"],
            "options": q["options"],
            "subject": q["subject"],
            "correct_index": q["correct_index"],
            "selected_index": sel,
            "is_correct": is_correct,
            "explanation": q.get("explanation"),
        })
    score = round((correct / total) * 100, 2) if total else 0.0
    finished_at = datetime.now(timezone.utc).isoformat()
    await db.attempts.update_one(
        {"id": attempt_id},
        {"$set": {
            "score": score,
            "correct_count": correct,
            "total_count": total,
            "finished_at": finished_at,
        }}
    )
    return {
        "attempt_id": attempt_id,
        "student_name": att["student_name"],
        "score": score,
        "correct_count": correct,
        "total_count": total,
        "exam_title": exam["title"],
        "detail": detail,
    }


async def _build_result(att):
    exam = await db.exams.find_one({"id": att["exam_id"]})
    detail = []
    for q in exam["questions"]:
        sel = att.get("answers", {}).get(q["id"])
        detail.append({
            "question_id": q["id"],
            "statement": q["statement"],
            "options": q["options"],
            "subject": q["subject"],
            "correct_index": q["correct_index"],
            "selected_index": sel,
            "is_correct": sel == q["correct_index"],
            "explanation": q.get("explanation"),
        })
    return {
        "attempt_id": att["id"],
        "student_name": att["student_name"],
        "score": att.get("score"),
        "correct_count": att.get("correct_count"),
        "total_count": att.get("total_count"),
        "exam_title": exam["title"],
        "detail": detail,
    }


@api_router.get("/exam/attempt/{attempt_id}/result")
async def get_result(attempt_id: str):
    att = await db.attempts.find_one({"id": attempt_id}, {"_id": 0})
    if not att:
        raise HTTPException(status_code=404, detail="Intento no encontrado")
    if not att.get("finished_at"):
        raise HTTPException(status_code=400, detail="Examen no finalizado")
    return await _build_result(att)


# ============= SEED =============
from seed_data import DEFAULT_QUESTIONS

@app.on_event("startup")
async def seed_questions():
    count = await db.questions.count_documents({"seed": True})
    if count == 0:
        for q in DEFAULT_QUESTIONS:
            doc = {
                "id": str(uuid.uuid4()),
                "subject": q["subject"],
                "statement": q["statement"],
                "options": q["options"],
                "correct_index": q["correct_index"],
                "image_url": q.get("image_url"),
                "explanation": q.get("explanation"),
                "seed": True,
            }
            await db.questions.insert_one(doc)
        logger.info(f"Seeded {len(DEFAULT_QUESTIONS)} default questions")


@api_router.post("/demo/start")
async def demo_start(body: dict):
    """Quick demo: creates an attempt using ALL seeded questions."""
    name = (body.get("student_name") or "Alumno demo").strip()
    if not name:
        name = "Alumno demo"
    # Find or create a "demo" exam containing all seeded questions
    demo = await db.exams.find_one({"is_demo": True})
    if not demo:
        seed_qs = await db.questions.find({"seed": True}, {"_id": 0}).to_list(2000)
        exam = Exam(
            title="Examen demo IPN/UNAM",
            access_code="DEMO",
            duration_minutes=180,
            questions=[Question(**q) for q in seed_qs],
        )
        doc = exam.model_dump()
        doc["is_demo"] = True
        await db.exams.insert_one(doc)
        demo = doc
    attempt = Attempt(exam_id=demo["id"], student_name=name)
    await db.attempts.insert_one(attempt.model_dump())
    return {"attempt_id": attempt.id, "exam_id": demo["id"]}


@api_router.get("/subjects")
async def get_subjects():
    return [
        {"key": "matematicas", "label": "Matemáticas"},
        {"key": "espanol", "label": "Español"},
        {"key": "historia", "label": "Historia"},
        {"key": "fisica", "label": "Física"},
        {"key": "quimica", "label": "Química"},
        {"key": "biologia", "label": "Biología"},
        {"key": "geografia", "label": "Geografía"},
    ]


@api_router.get("/")
async def root():
    return {"message": "Examen UNAM API"}


app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)


@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
