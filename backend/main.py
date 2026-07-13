from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Dict, Any, Optional
from sqlalchemy.orm import Session
import json
import random
from datetime import datetime

from database import (
    SessionLocal, init_db, Topic, Question, UserTelemetryLog, 
    RankBoosterMetric, UserBookmark, UserProfile, MockTestSession, MockTestAnswer
)
from sandbox.tracer import trace_code_execution
from math_engine import generate_gradient_steps
from chat import router as chat_router

app = FastAPI(title="GATE DA Interactive Visualization & Rank-Booster Platform API")

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(chat_router)

@app.on_event("startup")
def on_startup():
    init_db()

# DB Dependency
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

# Request/Response Schemas
class SubmissionRequest(BaseModel):
    user_id: int = 1
    answer: Any
    elapsed_time_seconds: int
    scratchpad_stroke_count: int = 0

class CodeTraceRequest(BaseModel):
    code: str

class GradientDescentRequest(BaseModel):
    expr: str
    start_x: float
    start_y: float
    lr: float
    steps: int = 15

class ProfileRequest(BaseModel):
    name: str
    target_rank: int
    exam_date: Optional[str] = "2027-02-01"

class MockTestStartRequest(BaseModel):
    user_id: int = 1
    num_questions: int = 15

class MockAnswerRequest(BaseModel):
    question_id: int
    submitted_answer: Any
    is_marked_review: bool = False
    time_spent_seconds: int = 0

# Helper function to compute telemetry metrics updates
def update_rank_booster_metrics(db: Session, user_id: int, topic_id: int):
    attempts = db.query(UserTelemetryLog).join(Question).filter(
        UserTelemetryLog.user_id == user_id,
        Question.topic_id == topic_id
    ).all()
    
    if not attempts:
        return
        
    total_attempts = len(attempts)
    correct_attempts = sum(1 for a in attempts if a.is_correct)
    accuracy = (correct_attempts / total_attempts) * 100.0
    
    total_weighted_time = 0.0
    total_marks = 0.0
    
    msq_attempts = 0
    msq_trap_failures = 0
    
    for attempt in attempts:
        q = db.query(Question).filter(Question.id == attempt.question_id).first()
        if not q:
            continue
            
        marks = float(q.marks)
        total_weighted_time += attempt.elapsed_time_seconds
        total_marks += marks
        
        if q.format == "MSQ":
            msq_attempts += 1
            if not attempt.is_correct:
                submitted = set(attempt.submitted_answer or [])
                correct = set(q.correct_hash or [])
                if len(submitted.intersection(correct)) > 0:
                    msq_trap_failures += 1

    mean_sec_per_mark = (total_weighted_time / total_marks) if total_marks > 0 else 0.0
    
    edge_case_fail_index = 0.0
    if msq_attempts > 0:
        edge_case_fail_index = (msq_trap_failures / msq_attempts) * 100.0
        
    metric = db.query(RankBoosterMetric).filter_by(user_id=user_id, topic_id=topic_id).first()
    if not metric:
        metric = RankBoosterMetric(user_id=user_id, topic_id=topic_id)
        db.add(metric)
        
    metric.total_attempts_count = total_attempts
    metric.accuracy_percentage = round(accuracy, 2)
    metric.mean_seconds_per_mark = round(mean_sec_per_mark, 2)
    metric.edge_case_failure_index = round(edge_case_fail_index, 2)
    
    db.commit()

# Helper to grade a single question
def check_correctness(q: Question, answer: Any) -> bool:
    if q.format in ("MCQ", "MSQ"):
        correct_list = q.correct_hash if isinstance(q.correct_hash, list) else [q.correct_hash]
        submitted_list = answer if isinstance(answer, list) else [answer]
        
        correct_sorted = sorted([str(x).strip().upper() for x in correct_list])
        submitted_sorted = sorted([str(x).strip().upper() for x in submitted_list])
        
        return correct_sorted == submitted_sorted
        
    elif q.format == "NAT":
        correct_hash = q.correct_hash
        try:
            val_submitted = float(answer)
            if isinstance(correct_hash, dict) and "min" in correct_hash and "max" in correct_hash:
                return (correct_hash["min"] <= val_submitted <= correct_hash["max"])
            else:
                target_val = float(correct_hash["value"]) if isinstance(correct_hash, dict) else float(correct_hash)
                return abs(val_submitted - target_val) < 1e-4
        except (ValueError, TypeError):
            return False
    return False

def get_correct_answer_representation(q: Question) -> str:
    if q.format in ("MCQ", "MSQ"):
        correct_list = q.correct_hash if isinstance(q.correct_hash, list) else [q.correct_hash]
        return ", ".join(sorted([str(x).strip().upper() for x in correct_list]))
    elif q.format == "NAT":
        if isinstance(q.correct_hash, dict):
            return str(q.correct_hash.get("value", q.correct_hash))
        return str(q.correct_hash)
    return ""

# API Endpoints
@app.get("/api/topics")
def get_topics(db: Session = Depends(get_db)):
    topics = db.query(Topic).all()
    topic_dict = {t.id: {"id": t.id, "name": t.name, "subject": t.subject, "parent_id": t.parent_id, "children": []} for t in topics}
    roots = []
    
    for t_id, t_data in topic_dict.items():
        p_id = t_data["parent_id"]
        if p_id and p_id in topic_dict:
            topic_dict[p_id]["children"].append(t_data)
        else:
            roots.append(t_data)
            
    return roots

@app.get("/api/questions")
def get_questions(
    topic_id: Optional[int] = None, 
    difficulty: Optional[str] = None, 
    format: Optional[str] = None,
    bookmarked_only: Optional[bool] = False,
    user_id: int = 1,
    db: Session = Depends(get_db)
):
    query = db.query(Question)
    if topic_id is not None:
        query = query.filter(Question.topic_id == topic_id)
    if difficulty is not None:
        query = query.filter(Question.difficulty == difficulty)
    if format is not None:
        query = query.filter(Question.format == format)
        
    if bookmarked_only:
        query = query.join(UserBookmark, UserBookmark.question_id == Question.id).filter(UserBookmark.user_id == user_id)
        
    questions = query.all()
    
    # Check which are bookmarked
    bookmarks = db.query(UserBookmark.question_id).filter(UserBookmark.user_id == user_id).all()
    bookmarked_ids = {b[0] for b in bookmarks}
    
    result = []
    for q in questions:
        result.append({
            "id": q.id,
            "topic_id": q.topic_id,
            "format": q.format,
            "question_text": q.question_text,
            "options": q.options,
            "is_predicted_trend": q.is_predicted_trend,
            "difficulty": q.difficulty,
            "marks": q.marks,
            "standard_solution": q.standard_solution,
            "alternative_solution": q.alternative_solution,
            "hacker_trick": q.hacker_trick,
            "visualization_payload": q.visualization_payload,
            "is_bookmarked": q.id in bookmarked_ids
        })
    return result

@app.get("/api/questions/{question_id}")
def get_question_details(question_id: int, user_id: int = 1, db: Session = Depends(get_db)):
    q = db.query(Question).filter(Question.id == question_id).first()
    if not q:
        raise HTTPException(status_code=404, detail="Question not found")
        
    is_bookmarked = db.query(UserBookmark).filter_by(user_id=user_id, question_id=question_id).first() is not None
    
    return {
        "id": q.id,
        "topic_id": q.topic_id,
        "format": q.format,
        "question_text": q.question_text,
        "options": q.options,
        "is_predicted_trend": q.is_predicted_trend,
        "difficulty": q.difficulty,
        "marks": q.marks,
        "standard_solution": q.standard_solution,
        "alternative_solution": q.alternative_solution,
        "hacker_trick": q.hacker_trick,
        "visualization_payload": q.visualization_payload,
        "is_bookmarked": is_bookmarked
    }

@app.post("/api/questions/{question_id}/submit")
def submit_answer(question_id: int, request: SubmissionRequest, db: Session = Depends(get_db)):
    q = db.query(Question).filter(Question.id == question_id).first()
    if not q:
        raise HTTPException(status_code=404, detail="Question not found")

    is_correct = check_correctness(q, request.answer)
    correct_ans_repr = get_correct_answer_representation(q)

    # Log telemetry
    log = UserTelemetryLog(
        user_id=request.user_id,
        question_id=q.id,
        submitted_answer=request.answer,
        is_correct=is_correct,
        elapsed_time_seconds=request.elapsed_time_seconds,
        scratchpad_stroke_count=request.scratchpad_stroke_count
    )
    db.add(log)
    db.commit()
    
    # Recalculate rank booster metrics
    update_rank_booster_metrics(db, request.user_id, q.topic_id)
    
    return {
        "is_correct": is_correct,
        "correct_answer": correct_ans_repr,
        "telemetry_id": log.id
    }

# Bookmark management
@app.get("/api/bookmarks")
def get_bookmarks(user_id: int = 1, db: Session = Depends(get_db)):
    bookmarks = db.query(UserBookmark).filter(UserBookmark.user_id == user_id).all()
    return [b.question_id for b in bookmarks]

@app.post("/api/bookmarks/{question_id}")
def add_bookmark(question_id: int, user_id: int = 1, db: Session = Depends(get_db)):
    # Check if question exists
    q = db.query(Question).filter(Question.id == question_id).first()
    if not q:
        raise HTTPException(status_code=404, detail="Question not found")
        
    # Check if already bookmarked
    existing = db.query(UserBookmark).filter_by(user_id=user_id, question_id=question_id).first()
    if not existing:
        bookmark = UserBookmark(user_id=user_id, question_id=question_id)
        db.add(bookmark)
        db.commit()
    return {"status": "success", "message": "Question bookmarked"}

@app.delete("/api/bookmarks/{question_id}")
def remove_bookmark(question_id: int, user_id: int = 1, db: Session = Depends(get_db)):
    bookmark = db.query(UserBookmark).filter_by(user_id=user_id, question_id=question_id).first()
    if bookmark:
        db.delete(bookmark)
        db.commit()
    return {"status": "success", "message": "Bookmark removed"}

# Profile management
@app.get("/api/profile")
def get_profile(user_id: int = 1, db: Session = Depends(get_db)):
    profile = db.query(UserProfile).filter_by(user_id=user_id).first()
    if not profile:
        # Create default profile
        profile = UserProfile(user_id=user_id, name="GATE Aspirant", target_rank=100, exam_date="2027-02-01")
        db.add(profile)
        db.commit()
        db.refresh(profile)
        
    return {
        "name": profile.name,
        "target_rank": profile.target_rank,
        "exam_date": profile.exam_date
    }

@app.post("/api/profile")
def save_profile(request: ProfileRequest, user_id: int = 1, db: Session = Depends(get_db)):
    profile = db.query(UserProfile).filter_by(user_id=user_id).first()
    if not profile:
        profile = UserProfile(user_id=user_id)
        db.add(profile)
        
    profile.name = request.name
    profile.target_rank = request.target_rank
    profile.exam_date = request.exam_date
    db.commit()
    return {"status": "success", "message": "Profile updated successfully"}

# Mock Test Management
@app.post("/api/mocktest/start")
def start_mock_test(request: MockTestStartRequest, db: Session = Depends(get_db)):
    # Fetch all questions
    all_questions = db.query(Question).all()
    if not all_questions:
        raise HTTPException(status_code=404, detail="No questions available to generate mock test")
        
    # Sample balanced across topics if possible
    # We want min(request.num_questions, len(all_questions)) questions
    sample_size = min(request.num_questions, len(all_questions))
    
    # Simple selection: shuffle and select
    selected_questions = random.sample(all_questions, sample_size)
    
    # Create Mock Test Session
    session = MockTestSession(
        user_id=request.user_id,
        total_questions=sample_size,
        started_at=datetime.utcnow()
    )
    db.add(session)
    db.commit()
    db.refresh(session)
    
    # Create Mock Test Answer placeholders
    for q in selected_questions:
        ans_placeholder = MockTestAnswer(
            session_id=session.id,
            question_id=q.id,
            is_answered=False,
            is_marked_review=False
        )
        db.add(ans_placeholder)
    db.commit()
    
    # Return questions (stripped of correct answer & solutions)
    q_data_list = []
    # To return in deterministic order
    session_answers = db.query(MockTestAnswer).filter_by(session_id=session.id).all()
    for ans in session_answers:
        q = ans.question
        q_data_list.append({
            "id": q.id,
            "topic_id": q.topic_id,
            "format": q.format,
            "question_text": q.question_text,
            "options": q.options,
            "difficulty": q.difficulty,
            "marks": q.marks,
            "is_answered": ans.is_answered,
            "is_marked_review": ans.is_marked_review,
            "submitted_answer": ans.submitted_answer,
            "time_spent_seconds": ans.time_spent_seconds
        })
        
    return {
        "session_id": session.id,
        "total_questions": session.total_questions,
        "started_at": session.started_at,
        "questions": q_data_list
    }

@app.get("/api/mocktest/{session_id}")
def get_mock_test_session(session_id: int, db: Session = Depends(get_db)):
    session = db.query(MockTestSession).filter_by(id=session_id).first()
    if not session:
        raise HTTPException(status_code=404, detail="Mock test session not found")
        
    answers = db.query(MockTestAnswer).filter_by(session_id=session_id).all()
    
    q_data_list = []
    for ans in answers:
        q = ans.question
        q_data_list.append({
            "id": q.id,
            "topic_id": q.topic_id,
            "format": q.format,
            "question_text": q.question_text,
            "options": q.options,
            "difficulty": q.difficulty,
            "marks": q.marks,
            "is_answered": ans.is_answered,
            "is_marked_review": ans.is_marked_review,
            "submitted_answer": ans.submitted_answer,
            "time_spent_seconds": ans.time_spent_seconds
        })
        
    return {
        "session_id": session.id,
        "total_questions": session.total_questions,
        "started_at": session.started_at,
        "submitted_at": session.submitted_at,
        "score": float(session.score) if session.score is not None else None,
        "max_score": float(session.max_score) if session.max_score is not None else None,
        "time_spent_seconds": session.time_spent_seconds,
        "questions": q_data_list
    }

@app.post("/api/mocktest/{session_id}/answer")
def save_mock_test_answer(session_id: int, request: MockAnswerRequest, db: Session = Depends(get_db)):
    session = db.query(MockTestSession).filter_by(id=session_id).first()
    if not session:
        raise HTTPException(status_code=404, detail="Mock test session not found")
        
    if session.submitted_at is not None:
        raise HTTPException(status_code=400, detail="Cannot edit answers for an already submitted mock test")
        
    ans = db.query(MockTestAnswer).filter_by(session_id=session_id, question_id=request.question_id).first()
    if not ans:
        raise HTTPException(status_code=404, detail="Question not associated with this session")
        
    ans.submitted_answer = request.submitted_answer
    ans.is_marked_review = request.is_marked_review
    ans.time_spent_seconds = request.time_spent_seconds
    ans.is_answered = request.submitted_answer is not None and request.submitted_answer != "" and request.submitted_answer != []
    
    db.commit()
    return {"status": "success", "message": "Answer saved"}

@app.post("/api/mocktest/{session_id}/submit-all")
def submit_mock_test(session_id: int, db: Session = Depends(get_db)):
    session = db.query(MockTestSession).filter_by(id=session_id).first()
    if not session:
        raise HTTPException(status_code=404, detail="Mock test session not found")
        
    if session.submitted_at is not None:
        # Already submitted, return existing review
        return get_mock_test_review(session_id, db)
        
    answers = db.query(MockTestAnswer).filter_by(session_id=session_id).all()
    
    total_score = 0.0
    max_possible_score = 0.0
    total_time_spent = 0
    
    for ans in answers:
        q = ans.question
        q_marks = float(q.marks)
        max_possible_score += q_marks
        total_time_spent += ans.time_spent_seconds
        
        # Check correctness
        if not ans.is_answered or ans.submitted_answer is None or ans.submitted_answer == "" or ans.submitted_answer == []:
            ans.is_correct = False
            # No negative marking for unattempted
        else:
            is_corr = check_correctness(q, ans.submitted_answer)
            ans.is_correct = is_corr
            
            if is_corr:
                total_score += q_marks
            else:
                # Negative marking for incorrect MCQ
                if q.format == "MCQ":
                    total_score -= (q_marks / 3.0)
                    
        # Log to general telemetry so it affects overall dashboard analytics
        telemetry = UserTelemetryLog(
            user_id=session.user_id,
            question_id=q.id,
            submitted_answer=ans.submitted_answer,
            is_correct=ans.is_correct,
            elapsed_time_seconds=ans.time_spent_seconds,
            scratchpad_stroke_count=0  # Mock test doesn't require scratchpad count
        )
        db.add(telemetry)
        
    session.submitted_at = datetime.utcnow()
    session.score = round(total_score, 2)
    session.max_score = round(max_possible_score, 2)
    session.time_spent_seconds = total_time_spent
    db.commit()
    
    # Recalculate rank metrics for each topic tested
    topics_tested = {ans.question.topic_id for ans in answers}
    for topic_id in topics_tested:
        update_rank_booster_metrics(db, session.user_id, topic_id)
        
    return get_mock_test_review(session_id, db)

@app.get("/api/mocktest/{session_id}/review")
def get_mock_test_review(session_id: int, db: Session = Depends(get_db)):
    session = db.query(MockTestSession).filter_by(id=session_id).first()
    if not session:
        raise HTTPException(status_code=404, detail="Mock test session not found")
        
    if session.submitted_at is None:
        raise HTTPException(status_code=400, detail="Mock test session has not been submitted yet")
        
    answers = db.query(MockTestAnswer).filter_by(session_id=session_id).all()
    
    q_review_list = []
    for ans in answers:
        q = ans.question
        q_review_list.append({
            "id": q.id,
            "topic_id": q.topic_id,
            "format": q.format,
            "question_text": q.question_text,
            "options": q.options,
            "difficulty": q.difficulty,
            "marks": q.marks,
            "submitted_answer": ans.submitted_answer,
            "is_correct": ans.is_correct,
            "correct_answer": get_correct_answer_representation(q),
            "standard_solution": q.standard_solution,
            "alternative_solution": q.alternative_solution,
            "hacker_trick": q.hacker_trick,
            "time_spent_seconds": ans.time_spent_seconds
        })
        
    return {
        "session_id": session.id,
        "total_questions": session.total_questions,
        "started_at": session.started_at,
        "submitted_at": session.submitted_at,
        "score": float(session.score),
        "max_score": float(session.max_score),
        "time_spent_seconds": session.time_spent_seconds,
        "questions": q_review_list
    }

# Detailed progress trends endpoint
@app.get("/api/progress")
def get_detailed_progress(user_id: int = 1, db: Session = Depends(get_db)):
    topics = db.query(Topic).filter(Topic.parent_id != None).all()
    result = []
    
    for t in topics:
        metric = db.query(RankBoosterMetric).filter_by(user_id=user_id, topic_id=t.id).first()
        
        # Get recent 10 logs for trend
        logs = db.query(UserTelemetryLog).filter_by(user_id=user_id).join(Question).filter(Question.topic_id == t.id).order_by(UserTelemetryLog.timestamp.desc()).limit(10).all()
        # Reverse to chronological order
        recent_trend = [1 if l.is_correct else 0 for l in reversed(logs)]
        
        result.append({
            "topic_id": t.id,
            "topic_name": t.name,
            "subject": t.subject,
            "total_attempts": metric.total_attempts_count if metric else 0,
            "accuracy": float(metric.accuracy_percentage) if metric else 0.0,
            "seconds_per_mark": float(metric.mean_seconds_per_mark) if metric else 0.0,
            "recent_trend": recent_trend
        })
    return result

@app.post("/api/trace")
def run_code_trace(request: CodeTraceRequest):
    try:
        trace = trace_code_execution(request.code)
        return {"status": "success", "trace": trace}
    except Exception as e:
        return {"status": "error", "message": str(e)}

@app.post("/api/math/gradient-descent")
def calculate_gd(request: GradientDescentRequest):
    try:
        data = generate_gradient_steps(
            expr_str=request.expr,
            start_x=request.start_x,
            start_y=request.start_y,
            lr=request.lr,
            steps=request.steps
        )
        return {"status": "success", "data": data}
    except Exception as e:
        return {"status": "error", "message": str(e)}

@app.get("/api/analytics")
def get_user_analytics(user_id: int = 1, db: Session = Depends(get_db)):
    metrics = db.query(RankBoosterMetric).filter(RankBoosterMetric.user_id == user_id).all()
    logs = db.query(UserTelemetryLog).filter(UserTelemetryLog.user_id == user_id).all()
    
    if not logs:
        return {
            "total_attempts": 0,
            "overall_accuracy": 0.0,
            "avg_seconds_per_mark": 0.0,
            "msq_trap_index": 0.0,
            "scratchpad_chaos_rating": "N/A (No submissions)",
            "scratchpad_chaos_score": 0.0,
            "topic_breakdown": []
        }
        
    total_attempts = len(logs)
    overall_accuracy = (sum(1 for l in logs if l.is_correct) / total_attempts) * 100.0
    
    total_weighted_time = 0.0
    total_marks = 0.0
    for l in logs:
        q = db.query(Question).filter(Question.id == l.question_id).first()
        if q:
            marks = float(q.marks)
            total_weighted_time += l.elapsed_time_seconds
            total_marks += marks
            
    avg_sec_per_mark = (total_weighted_time / total_marks) if total_marks > 0 else 0.0
    
    msq_metrics = [m.edge_case_failure_index for m in metrics if m.edge_case_failure_index > 0]
    avg_msq_trap_index = sum(msq_metrics) / len(msq_metrics) if msq_metrics else 0.0
    
    nat_logs = db.query(UserTelemetryLog).join(Question).filter(
        UserTelemetryLog.user_id == user_id,
        Question.format == "NAT"
    ).all()
    
    scratchpad_chaos_score = 0.0
    chaos_rating = "Healthy (Optimal scratchpad work)"
    
    if nat_logs:
        avg_strokes = sum(nl.scratchpad_stroke_count for nl in nat_logs) / len(nat_logs)
        if avg_strokes == 0:
            scratchpad_chaos_score = 85.0
            chaos_rating = "High Risk (Blind NAT Calculations - No scratchpad scratch detected)"
        elif avg_strokes > 150:
            scratchpad_chaos_score = 70.0
            chaos_rating = "Chaotic (Overcrowded Scratchpad - High risk of sign/arithmetic errors)"
        elif avg_strokes < 25:
            scratchpad_chaos_score = 45.0
            chaos_rating = "Moderate Risk (Minimal rough work - Potential computation oversight)"
        else:
            scratchpad_chaos_score = 15.0
            chaos_rating = "Elite (Structured and clean scratchpad calculations)"

    topic_breakdown = []
    for m in metrics:
        t = db.query(Topic).filter(Topic.id == m.topic_id).first()
        if t:
            topic_breakdown.append({
                "topic_id": m.topic_id,
                "topic_name": t.name,
                "subject": t.subject,
                "total_attempts": m.total_attempts_count,
                "accuracy": float(m.accuracy_percentage),
                "seconds_per_mark": float(m.mean_seconds_per_mark),
                "msq_trap_index": float(m.edge_case_failure_index)
            })

    return {
        "total_attempts": total_attempts,
        "overall_accuracy": round(overall_accuracy, 2),
        "avg_seconds_per_mark": round(avg_sec_per_mark, 2),
        "msq_trap_index": round(avg_msq_trap_index, 2),
        "scratchpad_chaos_rating": chaos_rating,
        "scratchpad_chaos_score": round(scratchpad_chaos_score, 2),
        "topic_breakdown": topic_breakdown
    }


@app.delete('/api/analytics/reset')
def reset_analytics(user_id: int = 1, db: Session = Depends(get_db)):
    try:
        db.query(MockTestAnswer).delete()
        db.query(MockTestSession).delete()
        db.query(UserTelemetryLog).filter(UserTelemetryLog.user_id == user_id).delete()
        db.query(RankBoosterMetric).filter(RankBoosterMetric.user_id == user_id).delete()
        db.commit()
        return {'status': 'success', 'message': 'Analytics reset successfully'}
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=str(e))
