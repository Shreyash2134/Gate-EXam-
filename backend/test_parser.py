import os
import re
import json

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
        
    # Find Answer block
    answer_match = re.search(r':::\s*\{\.callout-note.*?title="Answer".*?\}(.*?):::', body, re.IGNORECASE | re.DOTALL)
    solution_match = re.search(r':::\s*\{\.callout-note.*?title="Solution[s]?".*?\}(.*?):::', body, re.IGNORECASE | re.DOTALL)
    
    question_text = body
    if answer_match:
        question_text = body[:answer_match.start()].strip()
    
    answer_text = answer_match.group(1).strip() if answer_match else ""
    solution_text = solution_match.group(1).strip() if solution_match else ""
    
    print(f"File: {filepath}")
    print(f"Question Length: {len(question_text)}")
    print(f"Answer: {answer_text}")
    print(f"Solution Length: {len(solution_text)}")
    
    # Try to find options in the question text or answer text
    # Options usually look like `- [ ] Option A`
    options_raw = re.findall(r'-\s+\[(x|\s)?\]\s+(.*)', answer_text if "- [" in answer_text else question_text)
    
    if options_raw:
        print(f"Found {len(options_raw)} options:")
        for idx, opt in enumerate(options_raw):
            is_correct = opt[0].lower() == 'x'
            print(f"  {chr(65+idx)}: {opt[1]} (Correct: {is_correct})")
    else:
        print("No options found, likely NAT.")
        
if __name__ == '__main__':
    parse_markdown('gate-da-repo/linear_algebra/bank/question-001.md')
    print("-" * 50)
    parse_markdown('gate-da-repo/linear_algebra/bank/question-027.md')
