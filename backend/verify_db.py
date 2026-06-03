import os
import sys

# Ensure backend directory is in python path
sys.path.insert(0, os.path.abspath(os.path.dirname(__file__)))

from database import engine, SessionLocal, Topic, Question
db = SessionLocal()

total_q = db.query(Question).count()
print(f"Total questions in database: {total_q}")

topics = db.query(Topic).all()
for topic in topics:
    count = db.query(Question).filter_by(topic_id=topic.id).count()
    if count > 0:
        print(f"Topic {topic.name}: {count} questions")
        
q = db.query(Question).filter_by(format="MSQ").first()
if q:
    print("\nSample MSQ Question:")
    print(q.question_text[:100] + "...")
    print("Options:", q.options)
    print("Answer:", q.correct_hash)

db.close()
