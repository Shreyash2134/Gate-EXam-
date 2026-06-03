import fitz # PyMuPDF
import re
import os
import sys

# Ensure backend directory is in python path
sys.path.insert(0, os.path.abspath(os.path.dirname(__file__)))
from database import engine, SessionLocal, Topic, Question

PDF_DIR = r"C:\Users\shrey\Desktop\gate\GO CLASSES DA TEST SERIES"

def get_topic_for_file(filename, db):
    name = filename.lower()
    if 'dsa' in name or 'data structure' in name:
        t = "Programming, Data Structures & Algorithms"
    elif 'machine learning' in name:
        t = "Machine Learning"
    elif 'python' in name:
        t = "Python Programming & Basic Data Structures"
    elif 'linear algebra' in name:
        t = "Linear Algebra"
    elif 'fundamental' in name:
        t = "General Aptitude"
    else:
        t = "General Aptitude"
        
    topic = db.query(Topic).filter_by(name=t).first()
    return topic.id if topic else 1 # fallback

def parse_pdf(filepath, topic_id, db):
    doc = fitz.open(filepath)
    full_text = ""
    for page in doc:
        full_text += page.get_text("text") + "\n"
        
    # Questions start with "Q #" followed by a number
    blocks = re.split(r'Q #\d+\s+', full_text)
    
    questions_added = 0
    for block in blocks[1:]: # skip the first block which is summary
        try:
            lines = block.split('\n')
            
            q_type = "MCQ"
            if "Multiple Select Type" in lines[0]:
                q_type = "MSQ"
            elif "Numerical Answer Type" in lines[0] or "Numerical Answer" in block:
                q_type = "NAT"
                
            # Find Correct Answer
            # Typically looks like "Correct Answer: A" or "Correct Answer: B;C" or "Correct Answer: 4"
            ans_match = re.search(r'Correct Answer:\s*([A-D;0-9\.-]+)', block)
            correct_ans = ans_match.group(1).strip() if ans_match else ""
            
            correct_hash = None
            if q_type in ["MCQ", "MSQ"]:
                if ';' in correct_ans:
                    correct_hash = correct_ans.split(';')
                elif correct_ans in ['A', 'B', 'C', 'D']:
                    correct_hash = [correct_ans]
                else:
                    # Fallback if something weird happened
                    correct_hash = ["A"]
            elif q_type == "NAT":
                try:
                    val = float(correct_ans)
                    correct_hash = {"value": val, "min": val, "max": val}
                except:
                    correct_hash = {"value": 0} # Dummy fallback
            
            if not correct_hash:
                continue
                
            # Remove the last line which usually contains "Your Answer: Correct Answer: ... Discuss"
            clean_block = re.sub(r'Your Answer:.*?Discuss', '', block, flags=re.DOTALL).strip()
            
            q = Question(
                topic_id=topic_id,
                format=q_type,
                difficulty="medium",
                marks=2,
                question_text=clean_block,
                options={}, # Store options inside question text due to OCR fragility
                correct_hash=correct_hash,
                standard_solution="No solution provided in PDF."
            )
            db.add(q)
            questions_added += 1
        except Exception as e:
            print(f"Failed to parse a question block in {filepath}: {e}")
            
    return questions_added

def main():
    db = SessionLocal()
    
    total_added = 0
    for file in os.listdir(PDF_DIR):
        if file.endswith('.pdf'):
            filepath = os.path.join(PDF_DIR, file)
            topic_id = get_topic_for_file(file, db)
            added = parse_pdf(filepath, topic_id, db)
            print(f"Added {added} questions from {file}")
            total_added += added
            
    db.commit()
    db.close()
    print(f"Successfully added {total_added} questions from PDFs.")

if __name__ == '__main__':
    main()
