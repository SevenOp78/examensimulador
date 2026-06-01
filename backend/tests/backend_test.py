"""
Backend regression tests for Examen UNAM platform.
Covers: admin auth, question bank, exam CRUD, student attempt flow, results.
"""
import os
import pytest
import requests

BASE_URL = os.environ.get("REACT_APP_BACKEND_URL")
if not BASE_URL:
    # fall back to frontend/.env file
    from pathlib import Path
    env_path = Path("/app/frontend/.env")
    for line in env_path.read_text().splitlines():
        if line.startswith("REACT_APP_BACKEND_URL="):
            BASE_URL = line.split("=", 1)[1].strip()
            break
BASE_URL = BASE_URL.rstrip("/")
API = f"{BASE_URL}/api"

ADMIN_PASSWORD = "profesor2026"
ADMIN_HEADERS = {"x-admin-token": ADMIN_PASSWORD, "Content-Type": "application/json"}


@pytest.fixture(scope="session")
def session():
    s = requests.Session()
    return s


# ---------------- Admin auth ----------------
class TestAdminAuth:
    def test_admin_login_success(self, session):
        r = session.post(f"{API}/admin/login", json={"password": ADMIN_PASSWORD}, timeout=30)
        assert r.status_code == 200, r.text
        data = r.json()
        assert data.get("token") == ADMIN_PASSWORD

    def test_admin_login_wrong_password(self, session):
        r = session.post(f"{API}/admin/login", json={"password": "wrong"}, timeout=30)
        assert r.status_code == 401

    def test_admin_questions_unauthorized(self, session):
        r = session.get(f"{API}/admin/questions", timeout=30)
        assert r.status_code == 401


# ---------------- Question bank ----------------
class TestQuestionBank:
    def test_list_questions_authorized(self, session):
        r = session.get(f"{API}/admin/questions", headers=ADMIN_HEADERS, timeout=30)
        assert r.status_code == 200
        data = r.json()
        assert isinstance(data, list)
        assert len(data) >= 40, f"Expected >=40 seeded questions, got {len(data)}"
        subjects = {q["subject"] for q in data}
        expected = {"matematicas", "espanol", "historia", "fisica", "quimica", "biologia", "geografia"}
        assert expected.issubset(subjects), f"Missing subjects: {expected - subjects}"
        # ensure no _id leaks
        assert all("_id" not in q for q in data)


# ---------------- Exam create + student full flow ----------------
@pytest.fixture(scope="module")
def created_exam():
    s = requests.Session()
    # fetch question bank
    r = s.get(f"{API}/admin/questions", headers=ADMIN_HEADERS, timeout=30)
    assert r.status_code == 200
    questions = r.json()
    assert len(questions) >= 5
    qids = [q["id"] for q in questions[:5]]
    payload = {"title": "TEST_Exam_Regression", "duration_minutes": 60, "question_ids": qids}
    r = s.post(f"{API}/admin/exams", headers=ADMIN_HEADERS, json=payload, timeout=30)
    assert r.status_code == 200, r.text
    exam = r.json()
    assert "access_code" in exam and len(exam["access_code"]) == 6
    assert exam["question_count"] == 5
    yield exam, qids, questions
    # teardown
    try:
        s.delete(f"{API}/admin/exams/{exam['id']}", headers=ADMIN_HEADERS, timeout=30)
    except Exception:
        pass


class TestExamFlow:
    def test_exam_created(self, created_exam):
        exam, _, _ = created_exam
        assert exam["id"]
        assert exam["access_code"]

    def test_get_exam_by_code_valid(self, session, created_exam):
        exam, _, _ = created_exam
        r = session.get(f"{API}/exam/code/{exam['access_code']}", timeout=30)
        assert r.status_code == 200
        data = r.json()
        assert data["title"] == "TEST_Exam_Regression"
        assert data["duration_minutes"] == 60
        assert data["question_count"] == 5

    def test_get_exam_by_code_invalid(self, session):
        r = session.get(f"{API}/exam/code/NOPE99", timeout=30)
        assert r.status_code == 404

    def test_start_attempt_missing_name(self, session, created_exam):
        exam, _, _ = created_exam
        r = session.post(f"{API}/exam/start", json={"access_code": exam["access_code"], "student_name": "   "}, timeout=30)
        assert r.status_code == 400

    def test_full_student_lifecycle(self, session, created_exam):
        exam, qids, questions = created_exam
        # start
        r = session.post(f"{API}/exam/start", json={"access_code": exam["access_code"], "student_name": "TEST_Alumno"}, timeout=30)
        assert r.status_code == 200
        attempt_id = r.json()["attempt_id"]

        # get attempt — must NOT include correct_index
        r = session.get(f"{API}/exam/attempt/{attempt_id}", timeout=30)
        assert r.status_code == 200
        data = r.json()
        assert "exam" in data and "attempt" in data
        for q in data["exam"]["questions"]:
            assert "correct_index" not in q, "SECURITY: correct_index leaked in attempt fetch"

        # Build answers — first 3 correct, last 2 wrong
        # Need correct_index from admin questions list (we have them via 'questions')
        bank_by_id = {q["id"]: q for q in questions}
        answers_plan = []
        for i, qid in enumerate(qids):
            correct = bank_by_id[qid]["correct_index"]
            if i < 3:
                sel = correct
            else:
                # pick a wrong option
                sel = (correct + 1) % len(bank_by_id[qid]["options"])
            answers_plan.append((qid, sel))
            r = session.post(f"{API}/exam/attempt/{attempt_id}/answer", json={"question_id": qid, "selected_index": sel}, timeout=30)
            assert r.status_code == 200

        # mark one for review
        r = session.post(f"{API}/exam/attempt/{attempt_id}/answer", json={"question_id": qids[0], "marked": True}, timeout=30)
        assert r.status_code == 200
        assert qids[0] in r.json()["marked"]

        # result before finish -> 400
        r = session.get(f"{API}/exam/attempt/{attempt_id}/result", timeout=30)
        assert r.status_code == 400

        # finish
        r = session.post(f"{API}/exam/attempt/{attempt_id}/finish", timeout=30)
        assert r.status_code == 200
        finish_data = r.json()
        assert finish_data["correct_count"] == 3
        assert finish_data["total_count"] == 5
        assert finish_data["score"] == 60.0

        # finish again -> same result, idempotent
        r2 = session.post(f"{API}/exam/attempt/{attempt_id}/finish", timeout=30)
        assert r2.status_code == 200
        assert r2.json()["correct_count"] == 3

        # cannot answer after finish
        r = session.post(f"{API}/exam/attempt/{attempt_id}/answer", json={"question_id": qids[0], "selected_index": 0}, timeout=30)
        assert r.status_code == 400

        # full result
        r = session.get(f"{API}/exam/attempt/{attempt_id}/result", timeout=30)
        assert r.status_code == 200
        result = r.json()
        assert result["score"] == 60.0
        assert len(result["detail"]) == 5
        assert all("correct_index" in d for d in result["detail"])

        # admin results lists this attempt
        r = session.get(f"{API}/admin/exams/{exam['id']}/results", headers=ADMIN_HEADERS, timeout=30)
        assert r.status_code == 200
        results = r.json()
        assert any(a["id"] == attempt_id for a in results)
        assert all(a.get("finished_at") for a in results)


class TestDelete:
    def test_delete_exam_cleans_attempts(self, session):
        # create a throwaway exam
        rq = session.get(f"{API}/admin/questions", headers=ADMIN_HEADERS, timeout=30)
        qids = [q["id"] for q in rq.json()[:2]]
        r = session.post(f"{API}/admin/exams", headers=ADMIN_HEADERS,
                         json={"title": "TEST_ToDelete", "duration_minutes": 30, "question_ids": qids}, timeout=30)
        assert r.status_code == 200
        exam = r.json()
        # create an attempt
        r = session.post(f"{API}/exam/start", json={"access_code": exam["access_code"], "student_name": "TEST_X"}, timeout=30)
        assert r.status_code == 200
        attempt_id = r.json()["attempt_id"]
        # delete
        r = session.delete(f"{API}/admin/exams/{exam['id']}", headers=ADMIN_HEADERS, timeout=30)
        assert r.status_code == 200
        # exam by code -> 404
        r = session.get(f"{API}/exam/code/{exam['access_code']}", timeout=30)
        assert r.status_code == 404
        # attempt cleaned
        r = session.get(f"{API}/exam/attempt/{attempt_id}", timeout=30)
        assert r.status_code in (404,)


class TestCreateExamValidation:
    def test_create_exam_no_questions_rejected(self, session):
        r = session.post(f"{API}/admin/exams", headers=ADMIN_HEADERS,
                         json={"title": "TEST_Empty", "duration_minutes": 10, "question_ids": []}, timeout=30)
        assert r.status_code == 400
