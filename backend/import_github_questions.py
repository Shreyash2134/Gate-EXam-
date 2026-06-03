import os
import re
import json
import glob
from database import engine, SessionLocal, Base, Topic, Question

# Subject folder to Topic Name mapping
SUBJECT_MAP = {
    'ai': 'Artificial Intelligence',
    'aptitude': 'General Aptitude',  # Need to check if this exists or add it
    'calculus': 'Calculus & Optimization',
    'dbms': 'Database Management & Warehousing',
    'linear_algebra': 'Linear Algebra',
    'machine_learning': 'Machine Learning',
    'pdsa': 'Programming, Data Structures & Algorithms',
    'prob_stats': 'Probability & Statistics'
}

def parse_markdown(filepath):
    with open(filepath, 'r', encoding='utf-8') as f:
        content = f.read()

    # Split frontmatter
    parts = content.split('---')
    if len(parts) >= 3:
        frontmatter = parts[1]
        body = '---'.join(parts[2:])
    else:
        body = content
        
    # Extract Answer block
    answer_match = re.search(r':::\s*\{\.callout-note.*?title="Answer".*?\}(.*?):::', body, re.IGNORECASE | re.DOTALL)
    
    # Extract Solution block (take everything after to handle nested :::)
    solution_match = re.search(r':::\s*\{\.callout-note.*?title="Solution[s]?".*?\}(.*)', body, re.IGNORECASE | re.DOTALL)
    
    question_text = body
    if answer_match:
        question_text = body[:answer_match.start()].strip()
    elif solution_match:
        question_text = body[:solution_match.start()].strip()
    
    answer_text = answer_match.group(1).strip() if answer_match else ""
    
    solution_text = ""
    if solution_match:
        solution_text = solution_match.group(1).strip()
        # Remove trailing :::
        while solution_text.endswith(':'):
            solution_text = solution_text[:-1].strip()
            
    # Parse options and determine type
    options_raw = re.findall(r'-\s+\[([xX\s]?)\]\s+(.*)', answer_text if "- [" in answer_text else question_text)
    
    q_format = "NAT"
    options_dict = None
    correct_hash = None
    
    if options_raw:
        options_dict = {}
        correct_list = []
        for idx, opt in enumerate(options_raw):
            letter = chr(65 + idx)
            options_dict[letter] = opt[1].strip()
            if opt[0].lower() == 'x':
                correct_list.append(letter)
        
        if len(correct_list) > 1:
            q_format = "MSQ"
        else:
            q_format = "MCQ"
            
        correct_hash = correct_list
        
        # Strip options from question text if they were in the question text
        # (Actually, better to leave them so the user sees the original formatting, 
        # but our UI renders options separately, so let's try to remove them if they are in the markdown)
        q_text_lines = question_text.split('\n')
        q_text_clean = []
        for line in q_text_lines:
            if not re.match(r'-\s+\[([xX\s]?)\]\s+', line.strip()):
                q_text_clean.append(line)
        question_text = '\n'.join(q_text_clean).strip()
    else:
        q_format = "NAT"
        # Extract numeric answer from answer_text
        # e.g. `$6$` -> `6`
        ans_val = answer_text.replace('$', '').strip()
        try:
            val = float(ans_val)
            correct_hash = {"value": val, "min": val, "max": val}
        except:
            # Maybe it's a range or exact string, keep as string or try to extract numbers
            nums = re.findall(r'-?\d+\.?\d*', ans_val)
            if nums:
                val = float(nums[0])
                correct_hash = {"value": val, "min": val, "max": val}
            else:
                correct_hash = {"value": ans_val}

    return {
        "format": q_format,
        "question_text": question_text,
        "options": options_dict,
        "correct_hash": correct_hash,
        "standard_solution": solution_text
    }

def main():
    db = SessionLocal()
    
    # Ensure Aptitude topic exists since it might not be seeded
    apt_topic = db.query(Topic).filter_by(name="General Aptitude").first()
    if not apt_topic:
        apt_topic = Topic(name="General Aptitude", subject="Aptitude")
        db.add(apt_topic)
        db.commit()
    
    repo_path = os.path.join(os.path.dirname(__file__), 'gate-da-repo')
    
    total_added = 0
    for folder, topic_name in SUBJECT_MAP.items():
        # Find the topic in db
        topic = db.query(Topic).filter_by(name=topic_name).first()
        if not topic:
            print(f"Warning: Topic '{topic_name}' not found. Skipping folder '{folder}'")
            continue
            
        bank_path = os.path.join(repo_path, folder, 'bank')
        if not os.path.exists(bank_path):
            print(f"Warning: Bank path '{bank_path}' not found.")
            continue
            
        md_files = glob.glob(os.path.join(bank_path, '*.md'))
        print(f"Found {len(md_files)} questions in {folder}...")
        
        for md_file in md_files:
            try:
                parsed = parse_markdown(md_file)
                if not parsed['correct_hash']:
                    print(f"Skipping {md_file} - could not parse answer.")
                    continue
                    
                q = Question(
                    topic_id=topic.id,
                    format=parsed['format'],
                    difficulty="medium", # default
                    marks=2, # default
                    question_text=parsed['question_text'],
                    options=parsed['options'],
                    correct_hash=parsed['correct_hash'],
                    standard_solution=parsed['standard_solution']
                )
                db.add(q)
                total_added += 1
            except Exception as e:
                print(f"Error parsing {md_file}: {e}")
                
    db.commit()
    db.close()
    print(f"Successfully added {total_added} questions to the database.")

if __name__ == "__main__":
    main()
