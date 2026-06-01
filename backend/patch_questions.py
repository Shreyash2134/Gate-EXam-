"""
Patch script: Fixes Q3 standard_solution text and adds 4 new questions
for the empty syllabus subtopics (8, 10, 11, 12).
Run once: python patch_questions.py
"""

import sys
sys.path.insert(0, '.')

from database import SessionLocal, Question, Topic

db = SessionLocal()

# ─────────────────────────────────────────────────────────────
# 1. Fix Q3 standard_solution (remove internal monologue noise)
# ─────────────────────────────────────────────────────────────
q3 = db.query(Question).filter_by(id=3).first()
if q3:
    q3.standard_solution = (
        "### Standard Rigorous Route:\n"
        "We are given the objective function:\n"
        "$$f(x, y) = x^2 + 2y^2$$\n"
        "We start at $(x_0, y_0) = (2, 2)$ and set learning rate $\\alpha = 0.1$.\n\n"
        "1. **Calculate the Gradient vector $\\nabla f(x, y)$:**\n"
        "   $$\\frac{\\partial f}{\\partial x} = 2x, \\quad \\frac{\\partial f}{\\partial y} = 4y "
        "\\implies \\nabla f(x, y) = \\begin{bmatrix} 2x \\\\ 4y \\end{bmatrix}$$\n\n"
        "2. **Evaluate the gradient at $(x_0, y_0) = (2, 2)$:**\n"
        "   $$\\nabla f(2, 2) = \\begin{bmatrix} 4 \\\\ 8 \\end{bmatrix}$$\n\n"
        "3. **Perform the Gradient Descent update step:**\n"
        "   $$x_1 = 2 - 0.1 \\times 4 = 1.6$$\n"
        "   $$y_1 = 2 - 0.1 \\times 8 = 1.2$$\n\n"
        "4. **Evaluate $f(x_1, y_1)$:**\n"
        "   $$f(1.6, 1.2) = (1.6)^2 + 2(1.2)^2 = 2.56 + 2.88 = \\mathbf{5.44}$$"
    )
    db.commit()
    print("✓ Fixed Q3 standard_solution")

# ─────────────────────────────────────────────────────────────
# 2. Lookup topic IDs
# ─────────────────────────────────────────────────────────────
sys_eqn = db.query(Topic).filter_by(name="Systems of Linear Equations").first()
bayes   = db.query(Topic).filter_by(name="Bayes Theorem & Conditional Prob").first()
dtrees  = db.query(Topic).filter_by(name="Decision Trees & SVMs").first()
search  = db.query(Topic).filter_by(name="Search Algorithms (A* & Pruning)").first()

print(f"Found topics: sys_eqn={sys_eqn.id}, bayes={bayes.id}, dtrees={dtrees.id}, search={search.id}")

new_questions = [

    # ── Q5: Systems of Linear Equations – MCQ ──────────────
    Question(
        topic_id=sys_eqn.id,
        format="MCQ",
        question_text=(
            "Consider the system of equations:\n"
            "$$2x + 3y = 8, \\quad 4x + 6y = 16$$\n"
            "Which of the following best describes the system?"
        ),
        options={
            "A": "Inconsistent (no solutions)",
            "B": "Unique solution: x = 1, y = 2",
            "C": "Infinitely many solutions along a line",
            "D": "Unique solution: x = 2, y = 4/3"
        },
        correct_hash=["C"],
        standard_solution=(
            "### Standard Rigorous Route:\n"
            "Write the augmented matrix and row-reduce:\n"
            "$$\\begin{bmatrix} 2 & 3 & | & 8 \\\\ 4 & 6 & | & 16 \\end{bmatrix}$$\n\n"
            "Perform $R_2 \\leftarrow R_2 - 2R_1$:\n"
            "$$\\begin{bmatrix} 2 & 3 & | & 8 \\\\ 0 & 0 & | & 0 \\end{bmatrix}$$\n\n"
            "The second equation is **identically zero**. This means the two equations are **linearly dependent** — "
            "the second is simply twice the first. The system therefore has **infinitely many solutions**:\n"
            "$$y = t \\quad (\\text{free parameter}), \\quad x = \\frac{8 - 3t}{2}$$\n"
            "The solution set is an **infinite line** in the $xy$-plane."
        ),
        alternative_solution=(
            "### Alternative Mathematical Route:\n"
            "Compute the rank of the coefficient matrix and augmented matrix:\n"
            "$$A = \\begin{bmatrix} 2 & 3 \\\\ 4 & 6 \\end{bmatrix}, \\quad [A|b] = \\begin{bmatrix} 2 & 3 & 8 \\\\ 4 & 6 & 16 \\end{bmatrix}$$\n\n"
            "$\\text{det}(A) = 2 \\times 6 - 3 \\times 4 = 12 - 12 = 0$, so $\\text{rank}(A) = 1$.\n\n"
            "Since $b = 4 \\times [2, 3]^T / 2$... i.e., $b$ is in the column space of $A$, $\\text{rank}([A|b]) = 1$ also.\n\n"
            "By the **Rouché–Capelli theorem**: $\\text{rank}(A) = \\text{rank}([A|b]) < n = 2$, so there are "
            "$n - \\text{rank}(A) = 1$ free variable → **infinitely many solutions**."
        ),
        hacker_trick=(
            "### Hacker Mode / Short Tricks:\n"
            "* **Row Ratio Test:** Spot that equation 2 = 2 × equation 1. When the coefficient ratios AND RHS ratio are all equal, "
            "it's immediately **infinite solutions**. No need to actually row-reduce.\n"
            "* **Determinant of 2×2:** $\\text{det} = ad - bc = (2)(6) - (3)(4) = 0$. A zero determinant in a square coefficient matrix "
            "means **no unique solution**. Then check if RHS is consistent → infinite solutions (consistent) or no solutions (inconsistent).\n"
            "* Here $16/8 = 2$ (consistent), so the answer is **C: Infinitely many solutions** — decided in < 10 seconds!"
        ),
        visualization_payload={"matrix": [[2, 3], [4, 6]], "rhs": [8, 16]},
        is_predicted_trend=False
    ),

    # ── Q6: Bayes Theorem – MCQ ────────────────────────────
    Question(
        topic_id=bayes.id,
        format="MCQ",
        question_text=(
            "A disease affects 1% of a population. A diagnostic test has sensitivity "
            "(true positive rate) of 90% and specificity (true negative rate) of 95%. "
            "A randomly selected person tests positive. What is the probability that they actually have the disease?"
        ),
        options={
            "A": "≈ 15.4%",
            "B": "≈ 90%",
            "C": "≈ 47.4%",
            "D": "≈ 5%"
        },
        correct_hash=["A"],
        standard_solution=(
            "### Standard Rigorous Route (Bayes' Theorem):\n"
            "Let $D$ = has disease, $T^+$ = tests positive.\n\n"
            "**Given:**\n"
            "* $P(D) = 0.01$, $P(D^c) = 0.99$\n"
            "* $P(T^+ | D) = 0.90$ (sensitivity)\n"
            "* $P(T^- | D^c) = 0.95$ $\\implies P(T^+ | D^c) = 0.05$ (false positive rate)\n\n"
            "**Apply Bayes' Theorem:**\n"
            "$$P(D | T^+) = \\frac{P(T^+ | D) \\cdot P(D)}{P(T^+)}$$\n\n"
            "**Total probability of testing positive:**\n"
            "$$P(T^+) = P(T^+|D)P(D) + P(T^+|D^c)P(D^c)$$\n"
            "$$= 0.90 \\times 0.01 + 0.05 \\times 0.99 = 0.009 + 0.0495 = 0.0585$$\n\n"
            "**Posterior probability:**\n"
            "$$P(D | T^+) = \\frac{0.90 \\times 0.01}{0.0585} = \\frac{0.009}{0.0585} \\approx 0.1538 \\approx 15.4\\%$$"
        ),
        alternative_solution=(
            "### Alternative: Frequency / Contingency Table Method:\n"
            "Imagine testing 10,000 people:\n"
            "* **100** have disease: 90 test $+$ (TP), 10 test $-$ (FN)\n"
            "* **9900** are healthy: $9900 \\times 0.05 = 495$ test $+$ (FP), 9405 test $-$ (TN)\n\n"
            "Total positive tests = $90 + 495 = 585$\n\n"
            "$$P(D | T^+) = \\frac{90}{585} \\approx 0.1538 = 15.38\\%$$\n\n"
            "This is known as the **base rate neglect** paradox — despite 90% sensitivity, a rare disease "
            "means most positives are false positives!"
        ),
        hacker_trick=(
            "### Hacker Mode / Short Tricks:\n"
            "* **Eliminate option B immediately:** 90% would be the case only if the base rate were very high. "
            "Since prevalence is only 1%, option B is obviously wrong.\n"
            "* **Quick numerics:** $TP = 0.9 \\times 1 = 0.9$, $FP = 5 \\times 0.99 \\approx 4.95$. "
            "Ratio $= 0.9 / (0.9 + 4.95) \\approx 0.9/5.85 \\approx 15\\%$.\n"
            "* This classic counterintuitive result is a **guaranteed GATE MSQ trap** — always use the full Bayes formula!"
        ),
        visualization_payload={"prevalence": 0.01, "sensitivity": 0.90, "specificity": 0.95},
        is_predicted_trend=True
    ),

    # ── Q7: Decision Trees & SVMs – MCQ ────────────────────
    Question(
        topic_id=dtrees.id,
        format="MCQ",
        question_text=(
            "A decision tree is trained on a binary classification dataset. "
            "At a particular node, the dataset has 10 samples: 6 from class A and 4 from class B. "
            "What is the Gini impurity of this node?"
        ),
        options={
            "A": "0.48",
            "B": "0.50",
            "C": "0.24",
            "D": "0.36"
        },
        correct_hash=["A"],
        standard_solution=(
            "### Standard Rigorous Route:\n"
            "The **Gini Impurity** for a node with $k$ classes is defined as:\n"
            "$$G = 1 - \\sum_{i=1}^{k} p_i^2$$\n"
            "where $p_i$ is the proportion of samples belonging to class $i$.\n\n"
            "At this node:\n"
            "* $p_A = 6/10 = 0.6$\n"
            "* $p_B = 4/10 = 0.4$\n\n"
            "**Compute Gini:**\n"
            "$$G = 1 - (p_A^2 + p_B^2) = 1 - (0.6^2 + 0.4^2) = 1 - (0.36 + 0.16) = 1 - 0.52 = \\mathbf{0.48}$$"
        ),
        alternative_solution=(
            "### Alternative Route (Entropy comparison):\n"
            "For comparison, the **Entropy** at this node would be:\n"
            "$$H = -\\sum p_i \\log_2(p_i) = -(0.6 \\log_2 0.6 + 0.4 \\log_2 0.4)$$\n"
            "$$= -(0.6 \\times (-0.737) + 0.4 \\times (-1.322)) = 0.442 + 0.529 = 0.971 \\text{ bits}$$\n\n"
            "The Gini impurity $G = 0.48$ and entropy $H = 0.971$ are both at roughly similar levels (neither "
            "is pure). Maximum Gini impurity for a 2-class problem is $0.5$ (at $p = 0.5$), reached when "
            "classes are perfectly balanced."
        ),
        hacker_trick=(
            "### Hacker Mode / Short Tricks:\n"
            "* **Gini = $1 - \\sum p_i^2$** — memorize this formula! For a 2-class problem: "
            "$G = 1 - p^2 - (1-p)^2 = 2p(1-p)$.\n"
            "* Substituting $p = 0.6$: $G = 2 \\times 0.6 \\times 0.4 = 0.48$ — computed in one step.\n"
            "* **Max Gini = 0.5** (at $p = 0.5$), **Min Gini = 0** (pure node). "
            "This formula is strictly faster than the entropy formula for GATE NAT questions."
        ),
        visualization_payload={"class_counts": {"A": 6, "B": 4}, "gini": 0.48},
        is_predicted_trend=False
    ),

    # ── Q8: A* Search Algorithm – MSQ ──────────────────────
    Question(
        topic_id=search.id,
        format="MSQ",
        question_text=(
            "Which of the following statements about the A* search algorithm are **ALWAYS** true, "
            "given that the heuristic function $h(n)$ is **admissible** (never overestimates true cost)?"
        ),
        options={
            "A": "A* is guaranteed to find the optimal (shortest-cost) solution.",
            "B": "A* is complete — it will always find a solution if one exists in a finite graph.",
            "C": "If $h(n) = 0$ for all nodes, A* degenerates to Uniform Cost Search (Dijkstra's).",
            "D": "A* with an inadmissible heuristic can never find the optimal path."
        },
        correct_hash=["A", "B", "C"],
        standard_solution=(
            "### Standard Rigorous Route:\n\n"
            "**Statement A (True):** An admissible heuristic never overestimates the true cost. "
            "This property ensures A* never expands a suboptimal node before all cheaper-or-equal paths "
            "have been explored. Formal proof uses the f-value monotonicity property.\n\n"
            "**Statement B (True):** In a finite graph with non-negative edge costs, A* will eventually "
            "expand all reachable nodes. Since the goal is reachable, A* will find it. This holds even with "
            "an admissible but non-consistent heuristic.\n\n"
            "**Statement C (True):** If $h(n) = 0$, then $f(n) = g(n) + 0 = g(n)$. A* therefore selects "
            "the node with minimum path cost from start, which is exactly Dijkstra's/UCS behavior.\n\n"
            "**Statement D (False):** This is a subtle trap. An inadmissible heuristic **may** still find "
            "the optimal path by coincidence, especially if the suboptimality is confined to irrelevant "
            "nodes. However, it is not *guaranteed* to be optimal. So it 'can' find it, it just doesn't "
            "guarantee it."
        ),
        alternative_solution=(
            "### Alternative Route — Key Invariants:\n"
            "The f-value of any node on the optimal path is bounded: $f(n) \\leq f^*$ "
            "(where $f^*$ is the optimal cost), provided $h$ is admissible.\n\n"
            "This means the goal node is always expanded with $f = f^*$ **before** any suboptimal node "
            "with $f > f^*$. The OPEN list always contains a frontier path with $f \\leq f^*$, ensuring "
            "A* cannot terminate prematurely on a non-optimal solution."
        ),
        hacker_trick=(
            "### Hacker Mode / Short Tricks (MSQ Trap Defense):\n"
            "* **Option D is the classic MSQ trap**: it says 'can never find optimal path.' But an "
            "inadmissible heuristic *might* find optimal by coincidence — it just doesn't *guarantee* it.\n"
            "* **Memory trick:** $h = 0$ → UCS/Dijkstra. $h = h^*$ (perfect heuristic) → expands only "
            "the optimal path. $h > h^*$ (inadmissible) → might miss optimal.\n"
            "* A*, BFS, DFS, UCS: always know which search is **complete**, **optimal**, "
            "and what their **space complexity** is — these triplets are GATE favorites."
        ),
        visualization_payload={"heuristic_type": "admissible", "algorithm": "A*"},
        is_predicted_trend=True
    )
]

db.add_all(new_questions)
db.commit()
print(f"✓ Added {len(new_questions)} new questions.")

# Verify counts
for tid, name in [(sys_eqn.id, "Systems of Lin Eq"), (bayes.id, "Bayes Theorem"),
                   (dtrees.id, "Decision Trees"), (search.id, "Search Algorithms")]:
    c = db.query(Question).filter_by(topic_id=tid).count()
    print(f"  Topic {tid} ({name}): {c} question(s)")

db.close()
print("\n✓ All done. Restart the backend server to pick up changes if needed.")
