import os
from datetime import datetime
from sqlalchemy import create_engine, Column, Integer, String, Text, Boolean, DateTime, ForeignKey, Numeric, JSON
from sqlalchemy.orm import declarative_base, sessionmaker, relationship

DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///gate_da.db")

engine = create_engine(
    DATABASE_URL, 
    connect_args={"check_same_thread": False} if DATABASE_URL.startswith("sqlite") else {}
)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

class Topic(Base):
    __tablename__ = "topics"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(255), nullable=False)
    subject = Column(String(100), nullable=False)  # 'Linear Algebra', 'Calculus', 'Probability', 'ML', 'AI', 'Programming'
    parent_id = Column(Integer, ForeignKey("topics.id", ondelete="SET NULL"), nullable=True)
    
    parent = relationship("Topic", remote_side=[id], backref="children")
    questions = relationship("Question", back_populates="topic")

class Question(Base):
    __tablename__ = "questions"
    
    id = Column(Integer, primary_key=True, index=True)
    topic_id = Column(Integer, ForeignKey("topics.id", ondelete="CASCADE"))
    format = Column(String(20), nullable=False)  # 'MCQ', 'MSQ', 'NAT'
    question_text = Column(Text, nullable=False)
    options = Column(JSON, nullable=True)  # {"A": "...", "B": "..."}
    correct_hash = Column(JSON, nullable=False)  # ["A"] or {"value": 4.5}
    standard_solution = Column(Text, nullable=False)
    alternative_solution = Column(Text, nullable=True)
    hacker_trick = Column(Text, nullable=True)
    visualization_payload = Column(JSON, nullable=True)
    is_predicted_trend = Column(Boolean, default=False)
    difficulty = Column(String(10), default="medium", nullable=False)  # 'easy', 'medium', 'hard'
    marks = Column(Integer, default=2, nullable=False)  # 1 or 2 marks

    topic = relationship("Topic", back_populates="questions")

class UserTelemetryLog(Base):
    __tablename__ = "user_telemetry_logs"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, nullable=False)
    question_id = Column(Integer, ForeignKey("questions.id", ondelete="CASCADE"))
    submitted_answer = Column(JSON, nullable=True)
    is_correct = Column(Boolean, nullable=False)
    elapsed_time_seconds = Column(Integer, nullable=False)
    scratchpad_stroke_count = Column(Integer, default=0)
    timestamp = Column(DateTime, default=datetime.utcnow)

class RankBoosterMetric(Base):
    __tablename__ = "rank_booster_metrics"
    
    user_id = Column(Integer, primary_key=True)
    topic_id = Column(Integer, ForeignKey("topics.id", ondelete="CASCADE"), primary_key=True)
    total_attempts_count = Column(Integer, default=0)
    accuracy_percentage = Column(Numeric(5, 2), default=0.00)
    mean_seconds_per_mark = Column(Numeric(6, 2), default=0.00)
    edge_case_failure_index = Column(Numeric(5, 2), default=0.00)

class UserBookmark(Base):
    __tablename__ = "user_bookmarks"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, nullable=False, default=1)
    question_id = Column(Integer, ForeignKey("questions.id", ondelete="CASCADE"), nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    
    question = relationship("Question")

class UserProfile(Base):
    __tablename__ = "user_profiles"
    
    user_id = Column(Integer, primary_key=True, default=1)
    name = Column(String(100), nullable=False)
    target_rank = Column(Integer, default=100)
    exam_date = Column(String(50), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

class MockTestSession(Base):
    __tablename__ = "mock_test_sessions"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, nullable=False, default=1)
    total_questions = Column(Integer, default=15)
    started_at = Column(DateTime, default=datetime.utcnow)
    submitted_at = Column(DateTime, nullable=True)
    score = Column(Numeric(5, 2), nullable=True)
    max_score = Column(Numeric(5, 2), nullable=True)
    time_spent_seconds = Column(Integer, default=0)
    
    answers = relationship("MockTestAnswer", back_populates="session", cascade="all, delete-orphan")

class MockTestAnswer(Base):
    __tablename__ = "mock_test_answers"
    
    id = Column(Integer, primary_key=True, index=True)
    session_id = Column(Integer, ForeignKey("mock_test_sessions.id", ondelete="CASCADE"), nullable=False)
    question_id = Column(Integer, ForeignKey("questions.id", ondelete="CASCADE"), nullable=False)
    submitted_answer = Column(JSON, nullable=True)
    is_correct = Column(Boolean, nullable=True)
    is_answered = Column(Boolean, default=False)
    is_marked_review = Column(Boolean, default=False)
    time_spent_seconds = Column(Integer, default=0)
    
    session = relationship("MockTestSession", back_populates="answers")
    question = relationship("Question")

def init_db():
    Base.metadata.create_all(bind=engine)
