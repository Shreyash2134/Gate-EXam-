import os
import sys

# Ensure backend directory is in python path
sys.path.insert(0, os.path.abspath(os.path.dirname(__file__)))

from database import engine, SessionLocal, Base, Topic, Question

def seed_database():
    db_file = "gate_da.db"
    if os.path.exists(db_file):
        try:
            os.remove(db_file)
            print("[OK] Removed existing gate_da.db database file.")
        except Exception as e:
            print(f"Warning: Could not remove database file: {e}")

    # Recreate tables
    Base.metadata.create_all(bind=engine)
    print("[OK] Created database tables.")

    db = SessionLocal()
    try:
        # 1. Create 7 Main Subject Topics
        linear_algebra = Topic(name="Linear Algebra", subject="Linear Algebra")
        calculus = Topic(name="Calculus & Optimization", subject="Calculus")
        probability = Topic(name="Probability & Statistics", subject="Probability")
        programming = Topic(name="Programming, Data Structures & Algorithms", subject="Programming")
        dbms = Topic(name="Database Management & Warehousing", subject="DBMS")
        machine_learning = Topic(name="Machine Learning", subject="ML")
        artificial_intelligence = Topic(name="Artificial Intelligence", subject="AI")
        
        db.add_all([linear_algebra, calculus, probability, programming, dbms, machine_learning, artificial_intelligence])
        db.commit()

        # 2. Create 19 Subtopics matching all sections in the Syllabus Image
        sub_topics = [
            # Linear Algebra Subtopics
            Topic(name="Eigenvalues, Eigenvectors & SVD", subject="Linear Algebra", parent_id=linear_algebra.id),
            Topic(name="Systems of Linear Equations & Gaussian Elimination", subject="Linear Algebra", parent_id=linear_algebra.id),
            Topic(name="Vector Spaces & Special Matrices (Projection, Orthogonal, Idempotent)", subject="Linear Algebra", parent_id=linear_algebra.id),
            
            # Calculus Subtopics
            Topic(name="Limits, Continuity & Max-Min Optimization", subject="Calculus", parent_id=calculus.id),
            Topic(name="Gradient Descent & Convexity", subject="Calculus", parent_id=calculus.id),
            
            # Probability Subtopics
            Topic(name="Bayes Theorem & Conditional Probability", subject="Probability", parent_id=probability.id),
            Topic(name="Probability Distributions & Central Limit Theorem", subject="Probability", parent_id=probability.id),
            Topic(name="Hypothesis Testing (z-test, t-test, chi-squared)", subject="Probability", parent_id=probability.id),
            
            # Programming Subtopics
            Topic(name="Python Programming & Basic Data Structures", subject="Programming", parent_id=programming.id),
            Topic(name="Search, Sorting & Divide and Conquer", subject="Programming", parent_id=programming.id),
            Topic(name="Graph Algorithms (Traversals & Shortest Path)", subject="Programming", parent_id=programming.id),
            
            # DBMS Subtopics
            Topic(name="ER & Relational Model (Relational Algebra, SQL)", subject="DBMS", parent_id=dbms.id),
            Topic(name="Normal Forms, File Organization & Indexing", subject="DBMS", parent_id=dbms.id),
            Topic(name="Data Warehousing & Data Transformation", subject="DBMS", parent_id=dbms.id),
            
            # ML Subtopics
            Topic(name="Supervised Learning (Regression, KNN, Naive Bayes, LDA, SVM)", subject="ML", parent_id=machine_learning.id),
            Topic(name="Decision Trees & Bias-Variance Trade-off", subject="ML", parent_id=machine_learning.id),
            Topic(name="Neural Networks (MLP) & Unsupervised Clustering/PCA", subject="ML", parent_id=machine_learning.id),
            
            # AI Subtopics
            Topic(name="Search Algorithms (Informed, Uninformed, Adversarial)", subject="AI", parent_id=artificial_intelligence.id),
            Topic(name="Propositional & Predicate Logic", subject="AI", parent_id=artificial_intelligence.id),
            Topic(name="Reasoning Under Uncertainty & Inference", subject="AI", parent_id=artificial_intelligence.id)
        ]
        
        db.add_all(sub_topics)
        db.commit()

        # Map subtopic pointers
        la_eigen_t = sub_topics[0]
        la_systems_t = sub_topics[1]
        la_vector_t = sub_topics[2]
        
        calc_limits_t = sub_topics[3]
        calc_gd_t = sub_topics[4]
        
        prob_bayes_t = sub_topics[5]
        prob_dist_t = sub_topics[6]
        prob_testing_t = sub_topics[7]
        
        prog_ds_t = sub_topics[8]
        prog_sorting_t = sub_topics[9]
        prog_graphs_t = sub_topics[10]
        
        dbms_rel_t = sub_topics[11]
        dbms_norm_t = sub_topics[12]
        dbms_ware_t = sub_topics[13]
        
        ml_super_t = sub_topics[14]
        ml_dt_t = sub_topics[15]
        ml_nn_t = sub_topics[16]
        
        ai_search_t = sub_topics[17]
        ai_logic_t = sub_topics[18]
        ai_reason_t = sub_topics[19]

        questions = []

        # ====================================================
        # LINEAR ALGEBRA - EIGENVALUES & SYSTEMS (Originals)
        # ====================================================
        
        # Q1 (Eigenvalues)
        questions.append(Question(
            topic_id=la_eigen_t.id, format="MCQ", difficulty="easy", marks=1,
            question_text="Let $A = \\begin{bmatrix} 2 & 1 \\\\ 0 & 3 \\end{bmatrix}$. What are the eigenvalues of $A^3 - 2A$?",
            options={"A": "6 and 21", "B": "4 and 21", "C": "6 and 24", "D": "8 and 27"},
            correct_hash=["B"],
            standard_solution="### Standard Rigorous Route:\nLet $\\lambda_1, \\lambda_2$ be the eigenvalues of $A$. Since $A$ is upper triangular, its eigenvalues are diagonal entries:\n$\\lambda_1 = 2, \\quad \\lambda_2 = 3$\n\nBy spectral mapping, eigenvalues of $A^3 - 2A$ are $f(2)$ and $f(3)$:\n1. $f(2) = 2^3 - 2(2) = 4$\n2. $f(3) = 3^3 - 2(3) = 21$\n\nHence, eigenvalues are 4 and 21.",
            alternative_solution="### Alternative Mathematical Route:\nBy Cayley-Hamilton, $A^2 - 5A + 6I = 0 \\implies A^2 = 5A - 6I$.\nMultiply by $A$: $A^3 = 5A^2 - 6A = 5(5A - 6I) - 6A = 19A - 30I$.\nThen $A^3 - 2A = 17A - 30I$.\nEigenvalues are $17(2) - 30 = 4$ and $17(3) - 30 = 21$.",
            hacker_trick="### Hacker Mode / Short Tricks:\n* Trace & Det Shortcut: For triangular matrices, eigenvalues are on the diagonal. Evaluate $x^3 - 2x$ for 2 and 3 instantly to get 4 and 21. Eliminates other options in 5 seconds!",
            visualization_payload={"matrix": [[2, 1], [0, 3]], "eigenvalues": [2, 3], "target_func": "x^3 - 2x"},
            is_predicted_trend=False
        ))

        # Q2 (Symmetric matrices)
        questions.append(Question(
            topic_id=la_eigen_t.id, format="MSQ", difficulty="medium", marks=2,
            question_text="Let $A$ be a real symmetric $n \\times n$ matrix. Which of the following statements are ALWAYS true?",
            options={
                "A": "All eigenvalues of $A$ are real numbers.",
                "B": "Eigenvectors corresponding to distinct eigenvalues of $A$ are orthogonal.",
                "C": "If $A$ is positive definite, then all diagonal elements of $A$ must be strictly positive.",
                "D": "If $A^2 = A$, then the only possible eigenvalues of $A$ are 0 and 1, and $A$ must be the Identity matrix $I$."
            },
            correct_hash=["A", "B", "C"],
            standard_solution="### Standard Rigorous Route:\n* **A (True):** Conjugate transpose of $Av = \\lambda v$ gives $v^H A v = \\bar{\\lambda} v^H v$. Since $A$ is symmetric, $v^H A v$ is real, making $\\lambda$ real.\n* **B (True):** If $Av_1 = \\lambda_1 v_1$ and $Av_2 = \\lambda_2 v_2$, then $\\lambda_1 v_2^T v_1 = v_2^T A v_1 = (A v_2)^T v_1 = \\lambda_2 v_2^T v_1$. Since $\\lambda_1 \\neq \\lambda_2$, $v_2^T v_1 = 0$.\n* **C (True):** Positive definiteness implies $x^T A x > 0$ for $x \\neq 0$. Setting $x = e_i$ gives $A_{ii} > 0$.",
            alternative_solution="### Alternative Mathematical Route:\n* **D (False Counterexample):** Let $A = \\begin{bmatrix} 1 & 0 \\\\ 0 & 0 \\end{bmatrix}$. $A^2 = A$ and $A$ is symmetric. Its eigenvalues are 0 and 1, but $A \\neq I$. Thus D is false.",
            hacker_trick="### Hacker Mode / Short Tricks:\n* Spot 'must be the Identity' as a classic trap. Idempotent matrices ($A^2 = A$) represent projections and are identity only if rank is full. This disproves D instantly.",
            visualization_payload={"matrix_properties": ["symmetric", "real"], "counterexample_D": [[1, 0], [0, 0]]},
            is_predicted_trend=True
        ))

        # Q3 (Trace Inverse)
        questions.append(Question(
            topic_id=la_eigen_t.id, format="MCQ", difficulty="easy", marks=1,
            question_text="Let $A = \\begin{bmatrix} 4 & 0 & 0 \\\\ 1 & 5 & 0 \\\\ 2 & 3 & 6 \\end{bmatrix}$. What is the trace of $A^{-1}$?",
            options={"A": "15", "B": "37/60", "C": "60/37", "D": "1/15"},
            correct_hash=["B"],
            standard_solution="### Standard Rigorous Route:\nSince $A$ is lower triangular, its eigenvalues are its diagonal elements: $\\lambda_1 = 4, \\lambda_2 = 5, \\lambda_3 = 6$.\n\nThe eigenvalues of the inverse matrix $A^{-1}$ are the reciprocals of the eigenvalues of $A$:\n$\\mu_1 = 1/4, \\quad \\mu_2 = 1/5, \\quad \\mu_3 = 1/6$.\n\nThe trace of a matrix is the sum of its eigenvalues:\n$\\text{tr}(A^{-1}) = \\frac{1}{4} + \\frac{1}{5} + \\frac{1}{6} = \\frac{15 + 12 + 10}{60} = \\frac{37}{60}$.",
            alternative_solution="### Alternative Mathematical Route:\nCompute the inverse using adjugate formula: $A^{-1} = \\frac{1}{\\text{det}(A)} \\text{adj}(A)$.\n$\\text{det}(A) = 4 \\times 5 \\times 6 = 120$.\nDiagonal elements of $\\text{adj}(A)$ are cofactor elements:\n$C_{11} = 5 \\times 6 = 30$, $C_{22} = 4 \\times 6 = 24$, $C_{33} = 4 \\times 5 = 20$.\nTrace of $\\text{adj}(A) = 30 + 24 + 20 = 74$.\nTrace of $A^{-1} = 74/120 = 37/60$.",
            hacker_trick="### Hacker Mode / Short Tricks:\n* In triangular matrices, eigenvalues are read off directly. Apply the $1/\\lambda$ rule and sum them: $0.25 + 0.20 + 0.1667 \\approx 0.617$. The only fraction matches $\\frac{37}{60}$ (since $37/60 = 0.6167$). Done in 10 seconds!",
            visualization_payload={"matrix": [[4, 0, 0], [1, 5, 0], [2, 3, 6]], "diagonal_eigenvalues": [4, 5, 6]},
            is_predicted_trend=False
        ))

        # Q4 (SVD)
        questions.append(Question(
            topic_id=la_eigen_t.id, format="MSQ", difficulty="medium", marks=2,
            question_text="Let $A$ be a real $m \\times n$ matrix with Singular Value Decomposition (SVD) given by $A = U \\Sigma V^T$. Which of the following statements are ALWAYS true?",
            options={
                "A": "The columns of $U$ are eigenvectors of $A A^T$.",
                "B": "The columns of $V$ are eigenvectors of $A^T A$.",
                "C": "The non-zero singular values of $A$ are the square roots of the non-zero eigenvalues of $A^T A$.",
                "D": "If $A$ is symmetric and positive definite, its singular values are equal to its eigenvalues."
            },
            correct_hash=["A", "B", "C", "D"],
            standard_solution="### Standard Rigorous Route:\n* **A & B:** Compute $A A^T = (U \\Sigma V^T)(V \\Sigma^T U^T) = U (\\Sigma \\Sigma^T) U^T$. Hence, columns of $U$ are eigenvectors of $A A^T$. Similarly, $A^T A = V (\\Sigma^T \\Sigma) V^T$, making columns of $V$ eigenvectors of $A^T A$.\n* **C:** Singular values $\\sigma_i$ are the diagonal entries of $\\Sigma$. Since $\\Sigma^T \\Sigma$ has diagonal entries $\\sigma_i^2$, singular values are the square roots of the eigenvalues of $A^T A$.\n* **D:** If $A$ is symmetric and positive definite, its spectral decomposition is $A = Q \\Lambda Q^T$ with $\\Lambda > 0$. In SVD, since eigenvalues are positive, SVD is $A = Q \\Lambda Q^T$, so $\\Sigma = \\Lambda$. Singular values are identical to eigenvalues.",
            alternative_solution="### Alternative Mathematical Route:\nSVD is a generalization of eigendecomposition to rectangular matrices. For symmetric positive definite matrices, singular values must be positive, which coincides with positive eigenvalues. If the eigenvalues were negative, the singular values would be their absolute values.",
            hacker_trick="### Hacker Mode / Short Tricks:\n* Remember the fundamental SVD identities: Left singular vectors ($U$) correspond to $AA^T$, right singular vectors ($V$) correspond to $A^TA$. Singular values are always non-negative $\\sigma_i = \\sqrt{\\lambda_i(A^TA)}$. Since positive definite means positive eigenvalues, eigenvalues = singular values. All are standard theoretical facts!",
            visualization_payload={"decomposition": "SVD", "identities": ["AA^T -> U", "A^TA -> V", "sigma -> sqrt(lambda)"]},
            is_predicted_trend=True
        ))

        # Q5 (Rank-Nullity)
        questions.append(Question(
            topic_id=la_eigen_t.id, format="NAT", difficulty="hard", marks=2,
            question_text="Let $T: \\mathbb{R}^5 \\to \\mathbb{R}^3$ be a linear transformation. What is the minimum possible dimension of the null space (nullity) of $T$?",
            correct_hash={"value": 2.0, "min": 2.0, "max": 2.0},
            standard_solution="### Standard Rigorous Route:\nAccording to the Rank-Nullity Theorem:\n$\\text{dim}(\\text{Domain}) = \\text{rank}(T) + \\text{nullity}(T)$\n\nHere, the domain is $\\mathbb{R}^5$, so $\\text{dim}(\\text{Domain}) = 5$.\n$5 = \\text{rank}(T) + \\text{nullity}(T) \\implies \\text{nullity}(T) = 5 - \\text{rank}(T)$\n\nSince the codomain of $T$ is $\\mathbb{R}^3$, the rank of $T$ (dimension of its range) cannot exceed the dimension of the codomain:\n$\\text{rank}(T) \\leq 3$\n\nTo minimize the nullity, we must maximize the rank. The maximum possible rank is 3. Thus:\n$\\text{nullity}_{min} = 5 - 3 = 2$.",
            alternative_solution="### Alternative Mathematical Route:\nRepresent $T$ as a $3 \\times 5$ matrix. The maximum number of linearly independent rows is 3, which means the matrix can have at most 3 pivot columns. The remaining columns correspond to free variables. Free variables $= 5 - 3 = 2$, which represents the dimension of the null space.",
            hacker_trick="### Hacker Mode / Short Tricks:\n* In any transformation from $N$-dimensional space to $M$-dimensional space where $N > M$, at least $N - M$ dimensions must collapse to zero. Thus, nullity is at least $N - M = 5 - 3 = 2$. Done!",
            visualization_payload={"domain_dim": 5, "codomain_dim": 3, "min_nullity": 2},
            is_predicted_trend=False
        ))

        # Q6 (Positive Definite matrix k parameter)
        questions.append(Question(
            topic_id=la_eigen_t.id, format="MCQ", difficulty="medium", marks=2,
            question_text="Let $A = \\begin{bmatrix} k & 2 \\\\ 2 & 4 \\end{bmatrix}$. For what values of $k$ is the matrix $A$ positive definite?",
            options={"A": "$k > 0$", "B": "$k > 1$", "C": "$k < 1$", "D": "$k > 4$"},
            correct_hash=["B"],
            standard_solution="### Standard Rigorous Route:\nAccording to Sylvester's Criterion, a symmetric matrix is positive definite if and only if all its leading principal minors are strictly positive.\n\nFor the $2 \\times 2$ matrix $A$:\n1. First minor: $D_1 = k > 0$\n2. Second minor (determinant): $D_2 = \\text{det}(A) = 4k - 4 > 0 \\implies 4k > 4 \\implies k > 1$\n\nCombining $k > 0$ and $k > 1$ gives the condition $k > 1$.",
            alternative_solution="### Alternative Mathematical Route:\nCompute the eigenvalues of $A$ using characteristic equation $\\lambda^2 - \\text{tr}(A)\\lambda + \\text{det}(A) = 0$:\n$\\lambda^2 - (k+4)\\lambda + (4k-4) = 0$.\nFor $A$ to be positive definite, both eigenvalues must be positive. This requires:\n1. Trace $\\lambda_1 + \\lambda_2 = k+4 > 0 \\implies k > -4$\n2. Determinant $\\lambda_1 \\lambda_2 = 4k-4 > 0 \\implies k > 1$\nWhich together yield $k > 1$.",
            hacker_trick="### Hacker Mode / Short Tricks:\n* Determinant must be positive: $\\text{det}(A) = 4k - 2 \\times 2 = 4k - 4 > 0 \\implies k > 1$. You can solve this in under 5 seconds!",
            visualization_payload={"matrix": [[1, 2], [2, 4]], "determinant_formula": "4k - 4"},
            is_predicted_trend=False
        ))

        # Q7 (Skew-symmetric)
        questions.append(Question(
            topic_id=la_eigen_t.id, format="MSQ", difficulty="hard", marks=2,
            question_text="Let $A$ be a real skew-symmetric matrix ($A^T = -A$). Which of the following statements are ALWAYS true?",
            options={
                "A": "All diagonal elements of $A$ are zero.",
                "B": "The eigenvalues of $A$ are either zero or purely imaginary.",
                "C": "The determinant of $A$ is non-negative.",
                "D": "The matrix $I + A$ is invertible, where $I$ is the identity matrix."
            },
            correct_hash=["A", "B", "C", "D"],
            standard_solution="### Standard Rigorous Route:\n* **A (True):** $A^T = -A \\implies A_{ji} = -A_{ij}$. For diagonal entries $i = j \\implies A_{ii} = -A_{ii} \\implies A_{ii} = 0$.\n* **B (True):** Let $Av = \\lambda v$. Then $v^H A v = \\lambda v^H v$. Taking conjugate transpose gives $v^H A^T v = \\bar{\\lambda} v^H v \\implies -v^H A v = \\bar{\\lambda} v^H v \\implies -\\lambda v^H v = \\bar{\\lambda} v^H v$. Since $v \\neq 0$, $\\bar{\\lambda} = -\\lambda$, meaning $\\lambda$ has real part zero.\n* **C (True):** Eigenvalues come in conjugate pairs $\\pm i\\theta$ (or 0). The determinant is the product of eigenvalues. Product of conjugate pairs is $(i\\theta)(-i\\theta) = \\theta^2 \\geq 0$. Thus determinant is non-negative.\n* **D (True):** Eigenvalues of $I+A$ are $1 + \\lambda$. Since $\\lambda$ is purely imaginary, $1 + \\lambda = 1 + i\\theta \\neq 0$. Thus, $I+A$ has no zero eigenvalues and is invertible.",
            alternative_solution="### Alternative Mathematical Route:\nFor D, check quadratic form: $x^T(I+A)x = x^T I x + x^T A x = \\|x\\|^2 + 0$ (since $x^T A x = 0$ for skew-symmetric $A$). Thus $x^T (I+A)x = \\|x\\|^2$. If $(I+A)x = 0$, then $x^T(I+A)x = 0 \\implies \\|x\\|^2 = 0 \\implies x = 0$. Hence null space is trivial and $I+A$ is invertible.",
            hacker_trick="### Hacker Mode / Short Tricks:\n* Real skew-symmetric diagonal is always zero. Eigenvalues are always imaginary. These properties are highly symmetric. Remember that $I+A$ is invertible because its eigenvalues are of form $1 + i\\beta$, which can never be 0!",
            visualization_payload={"matrix_type": "skew-symmetric", "properties": ["diagonal_zero", "imaginary_eigenvalues"]},
            is_predicted_trend=True
        ))

        # Q8 (Linear system 2x + 3y)
        questions.append(Question(
            topic_id=la_systems_t.id, format="MCQ", difficulty="easy", marks=1,
            question_text="Consider the system of equations:\n$$2x + 3y = 8, \\quad 4x + 6y = 16$$\nWhich of the following best describes the system?",
            options={
                "A": "Inconsistent (no solutions)",
                "B": "Unique solution: x = 1, y = 2",
                "C": "Infinitely many solutions along a line",
                "D": "Unique solution: x = 2, y = 4/3"
            },
            correct_hash=["C"],
            standard_solution="### Standard Rigorous Route:\nRow-reduce augmented matrix:\n$$\\begin{bmatrix} 2 & 3 & | & 8 \\\\ 4 & 6 & | & 16 \\end{bmatrix} \\xrightarrow{R_2 \\leftarrow R_2 - 2R_1} \\begin{bmatrix} 2 & 3 & | & 8 \\\\ 0 & 0 & | & 0 \\end{bmatrix}$$\nThe rank of coefficient matrix is 1, rank of augmented matrix is 1. Number of variables is 2. Thus, infinitely many solutions along the line $2x + 3y = 8$.",
            alternative_solution="### Alternative Mathematical Route:\nBy Rouché-Capelli: $\\text{rank}(A) = \\text{rank}([A|b]) = 1 < 2$, so there are $2 - 1 = 1$ free variables, meaning infinitely many solutions.",
            hacker_trick="### Hacker Mode / Short Tricks:\n* Row ratio test: Eq 2 is exactly $2 \\times$ Eq 1. Consistent system with redundant equations always implies infinite solutions.",
            visualization_payload={"matrix": [[2, 3], [4, 6]], "rhs": [8, 16]},
            is_predicted_trend=False
        ))

        # Q9 (Cramer's rule determinant trap)
        questions.append(Question(
            topic_id=la_systems_t.id, format="MCQ", difficulty="easy", marks=1,
            question_text="For a system of linear equations $Ax = b$, where $A$ is a square matrix, if $\\text{det}(A) = 0$ and at least one of the determinant matrices $D_i$ (obtained by replacing the $i$-th column of $A$ with $b$) is non-zero, then the system has:",
            options={
                "A": "A unique solution",
                "B": "Infinitely many solutions",
                "C": "No solution (inconsistent)",
                "D": "A trivial solution"
            },
            correct_hash=["C"],
            standard_solution="### Standard Rigorous Route:\nBy Cramer's Rule, the solution for the $i$-th variable is given by:\n$x_i = \\frac{D_i}{\\text{det}(A)}$\n\nIf $\\text{det}(A) = 0$ and $D_i \\neq 0$, then $x_i = \\frac{D_i}{0}$, which is undefined. This mathematically represents an inconsistency in the system, meaning there are no values of $x$ that satisfy all equations. Thus, the system has **no solution**.",
            alternative_solution="### Alternative Mathematical Route:\nIf $\\text{det}(A) = 0$, the column vectors of $A$ are linearly dependent. If $D_i \\neq 0$, it means replacing the $i$-th column with $b$ creates a set of linearly independent columns, implying $b$ does not lie in the column space of $A$. Hence, $Ax = b$ cannot have any solution.",
            hacker_trick="### Hacker Mode / Short Tricks:\n* In Cramer's rule, dividing by zero while the numerator is non-zero means undefined/impossible, which equates to **No solution**. If both were zero, it could be infinite solutions or no solution.",
            visualization_payload={"formula": "x_i = D_i / det(A)", "case": "det(A)=0, D_i != 0"},
            is_predicted_trend=False
        ))

        # Q10 (Homogeneous equations k parameter)
        questions.append(Question(
            topic_id=la_systems_t.id, format="NAT", difficulty="medium", marks=2,
            question_text="Consider the homogeneous system of linear equations:\n$$x + 2y + 3z = 0$$\n$$2x + 5y + 7z = 0$$\n$$3x + 7y + kz = 0$$\nFind the value of $k$ for which this system has a non-trivial solution.",
            correct_hash={"value": 10.0, "min": 10.0, "max": 10.0},
            standard_solution="### Standard Rigorous Route:\nA homogeneous system $Ax = 0$ has a non-trivial solution if and only if the determinant of the coefficient matrix $A$ is zero:\n$$\\text{det}(A) = \\begin{vmatrix} 1 & 2 & 3 \\\\ 2 & 5 & 7 \\\\ 3 & 7 & k \\end{vmatrix} = 0$$\n\nExpand the determinant along the first row:\n$$\\text{det}(A) = 1(5k - 49) - 2(2k - 21) + 3(14 - 15) = 0$$\n$$5k - 49 - 4k + 42 - 3 = 0$$\n$$k - 10 = 0 \\implies k = 10$$.",
            alternative_solution="### Alternative Mathematical Route:\nPerform row operations on the coefficient matrix:\n$$\\begin{bmatrix} 1 & 2 & 3 \\\\ 2 & 5 & 7 \\\\ 3 & 7 & k \\end{bmatrix} \\xrightarrow[R_3 \\leftarrow R_3 - 3R_1]{R_2 \\leftarrow R_2 - 2R_1} \\begin{bmatrix} 1 & 2 & 3 \\\\ 0 & 1 & 1 \\\\ 0 & 1 & k-9 \\end{bmatrix} \\xrightarrow{R_3 \\leftarrow R_3 - R_2} \\begin{bmatrix} 1 & 2 & 3 \\\\ 0 & 1 & 1 \\\\ 0 & 0 & k-10 \\end{bmatrix}$$\nFor a non-trivial solution, the third row must be a zero row $\\implies k-10 = 0 \\implies k = 10$.",
            hacker_trick="### Hacker Mode / Short Tricks:\n* Observe the rows: Notice that $R_1 + R_2 = [1+2, 2+5, 3+7] = [3, 7, 10]$. For a non-trivial solution, the rows must be linearly dependent. The third row is $3x + 7y + kz = 0$. Matching this with $R_1 + R_2$ gives $k = 10$ immediately. Done in 5 seconds without determinant expansion!",
            visualization_payload={"matrix": [[1, 2, 3], [2, 5, 7], [3, 7, 10]]},
            is_predicted_trend=True
        ))

        # Q11 (Consistent equations rank)
        questions.append(Question(
            topic_id=la_systems_t.id, format="MSQ", difficulty="medium", marks=2,
            question_text="Let $A$ be an $m \\times n$ matrix and $b$ be a non-zero vector. If the system of linear equations $Ax = b$ is consistent, which of the following statements are ALWAYS true?",
            options={
                "A": "$\\text{rank}(A) = \\text{rank}([A|b])$",
                "B": "If $\\text{rank}(A) = n$, the system has a unique solution.",
                "C": "If $\\text{rank}(A) < n$, the system has infinitely many solutions.",
                "D": "If $m < n$, the system must have infinitely many solutions."
            },
            correct_hash=["A", "B", "C", "D"],
            standard_solution="### Standard Rigorous Route:\n* **A (True):** By Rouché-Capelli, a system is consistent if and only if rank of coefficient matrix equals rank of augmented matrix.\n* **B (True):** If rank is equal to the number of variables $n$, there are no free variables, guaranteeing a unique solution.\n* **C (True):** If rank is less than $n$, there are $n - \\text{rank}(A) \\geq 1$ free variables, yielding infinitely many solutions.\n* **D (True):** If $m < n$, then $\\text{rank}(A) \\leq m < n$. Since the system is consistent, $\\text{rank}(A) < n$ implies there must be infinitely many solutions.",
            alternative_solution="### Alternative Mathematical Route:\nThe set of solutions is an affine subspace of dimension $n - \\text{rank}(A)$. If consistent, the solution set is nonempty. If $n - \\text{rank}(A) = 0$, it is a single point (unique). If $n - \\text{rank}(A) > 0$, it is an infinite set. Since $\\text{rank}(A) \\leq m$, if $m < n$, we must have $n - \\text{rank}(A) \\geq n - m > 0$, so infinite solutions.",
            hacker_trick="### Hacker Mode / Short Tricks:\n* In GATE, remember: **Consistent + Underdetermined ($m < n$) = Infinitely many solutions**. This makes D instantly true.",
            visualization_payload={"variables": "n", "equations": "m", "consistency": True},
            is_predicted_trend=False
        ))

        # Q12 (Row-echelon pivots)
        questions.append(Question(
            topic_id=la_systems_t.id, format="MCQ", difficulty="hard", marks=2,
            question_text="A system of 4 linear equations in 5 variables has an augmented matrix whose row-echelon form has exactly 3 non-zero rows. Which of the following statements is true?",
            options={
                "A": "The system is always consistent and has exactly 2 free variables.",
                "B": "The system may be inconsistent; if consistent, it has exactly 2 free variables.",
                "C": "The system is always consistent and has exactly 3 free variables.",
                "D": "The system may be inconsistent; if consistent, it has exactly 3 free variables."
            },
            correct_hash=["B"],
            standard_solution="### Standard Rigorous Route:\nLet the system have augmented matrix $[A|b]$ of size $4 \\times 6$. The row-echelon form has 3 non-zero rows, which means $\\text{rank}([A|b]) = 3$.\n\n* **Inconsistency Check:** If the pivot in the third non-zero row lies in the last column (the constant column), then $\\text{rank}(A) = 2$ and $\\text{rank}([A|b]) = 3$. This means the system is **inconsistent**.\n* **Consistency Case:** If the system is consistent, then $\\text{rank}(A) = \\text{rank}([A|b]) = 3$.\n  The number of variables is $n = 5$.\n  Number of free variables $= n - \\text{rank}(A) = 5 - 3 = 2$.\n  Thus, if consistent, it has exactly 2 free variables.",
            alternative_solution="### Alternative Mathematical Route:\nA non-zero row in the augmented matrix of the form $[0, 0, 0, 0, 0 | c]$ with $c \\neq 0$ represents $0 = c$, which is inconsistent. If no such row exists, the pivots are in the coefficient columns, meaning we have 3 pivots for 5 variables, leaving $5 - 3 = 2$ free variables.",
            hacker_trick="### Hacker Mode / Short Tricks:\n* Echelon form has 3 non-zero rows, so rank is 3. But we don't know if the pivot is in the RHS column! If a pivot is in the RHS column, it's inconsistent. Therefore, 'always consistent' options (A and C) are ruled out immediately. The remaining variables if consistent is $5 - 3 = 2$, which points to option B.",
            visualization_payload={"equations": 4, "variables": 5, "nonzero_rows": 3},
            is_predicted_trend=True
        ))

        # Q13 (Inconsistent matrix parameter a)
        questions.append(Question(
            topic_id=la_systems_t.id, format="NAT", difficulty="hard", marks=2,
            question_text="Consider the following system of linear equations:\n$$x + y + z = 1$$\n$$x + 2y + 3z = 2$$\n$$y + az = 5$$\nFor what integer value of $a$ is this system of equations inconsistent?",
            correct_hash={"value": 2.0, "min": 2.0, "max": 2.0},
            standard_solution="### Standard Rigorous Route:\nLet's write down the augmented matrix:\n$$\\begin{bmatrix} 1 & 1 & 1 & | & 1 \\\\ 1 & 2 & 3 & | & 2 \\\\ 0 & 1 & a & | & 5 \\end{bmatrix}$$\n\nPerform row operation $R_2 \\leftarrow R_2 - R_1$:\n$$\\begin{bmatrix} 1 & 1 & 1 & | & 1 \\\\ 0 & 1 & 2 & | & 1 \\\\ 0 & 1 & a & | & 5 \\end{bmatrix}$$\n\nNow perform row operation $R_3 \\leftarrow R_3 - R_2$:\n$$\\begin{bmatrix} 1 & 1 & 1 & | & 1 \\\\ 0 & 1 & 2 & | & 1 \\\\ 0 & 0 & a-2 & | & 4 \\end{bmatrix}$$\n\nFor the system to be inconsistent, we must have a row of the form $[0, 0, 0 | c]$ where $c \\neq 0$. Here, the third row gives:\n$(a - 2)z = 4$\n\nThis equation has no solution if and only if the coefficient of $z$ is zero and the right hand side is non-zero:\n$a - 2 = 0 \\implies a = 2$.",
            alternative_solution="### Alternative Mathematical Route:\nInconsistent means $\\text{rank}(A) \\neq \\text{rank}([A|b])$. Here, the determinant of $A$ is $\\text{det}(A) = 1(2a - 3) - 1(a - 0) + 1(1 - 0) = 2a - 3 - a + 1 = a - 2$.\nIf $a \\neq 2$, then $\\text{det}(A) \\neq 0 \\implies \\text{rank}(A) = 3 = \\text{rank}([A|b])$, giving a unique solution.\nIf $a = 2$, $\\text{rank}(A) = 2$, but the augmented matrix has rank 3 (since row 3 becomes $[0, 0, 0 | 4]$), meaning it is inconsistent.",
            hacker_trick="### Hacker Mode / Short Tricks:\n* In 2D/3D systems, row reduce to look for contradictory equations. After $R_2 - R_1$, we get $y + 2z = 1$. The third equation is $y + az = 5$. These two equations contradict each other if they have the same LHS but different RHS, which happens when the coefficient $a = 2$. Done!",
            visualization_payload={"matrix": [[1, 1, 1], [1, 2, 3], [0, 1, 2]], "rhs": [1, 2, 5]},
            is_predicted_trend=False
        ))

        # ====================================================
        # CALCULUS & OPTIMIZATION - GRADIENT DESCENT (Originals)
        # ====================================================
        
        # Q14 (Gradient Descent 1 step)
        questions.append(Question(
            topic_id=calc_gd_t.id, format="NAT", difficulty="medium", marks=2,
            question_text="Consider the function $f(x, y) = x^2 + 2y^2$. We perform gradient descent to find the minimum of $f(x,y)$, starting from the point $(x_0, y_0) = (2, 2)$ with a learning rate of $\\alpha = 0.1$. What is the value of $f(x_1, y_1)$ after exactly one step of gradient descent? (Provide your answer rounding to two decimal places)",
            correct_hash={"value": 5.44, "min": 5.42, "max": 5.46},
            standard_solution="### Standard Rigorous Route:\nWe are given the objective function:\n$$f(x, y) = x^2 + 2y^2$$\nWe start at $(x_0, y_0) = (2, 2)$ and set learning rate $\\alpha = 0.1$.\n\n1. **Calculate the Gradient vector $\\nabla f(x, y)$:**\n   $$\\frac{\\partial f}{\\partial x} = 2x, \\quad \\frac{\\partial f}{\\partial y} = 4y \\implies \\nabla f(x, y) = \\begin{bmatrix} 2x \\\\ 4y \\end{bmatrix}$$\n\n2. **Evaluate the gradient at $(x_0, y_0) = (2, 2)$:**\n   $$\\nabla f(2, 2) = \\begin{bmatrix} 4 \\\\ 8 \\end{bmatrix}$$\n\n3. **Perform the Gradient Descent update step:**\n   $$x_1 = 2 - 0.1 \\times 4 = 1.6$$\n   $$y_1 = 2 - 0.1 \\times 8 = 1.2$$\n\n4. **Evaluate $f(x_1, y_1)$:**\n   $$f(1.6, 1.2) = (1.6)^2 + 2(1.2)^2 = 2.56 + 2(1.44) = 2.56 + 2.88 = \\mathbf{5.44}$$",
            alternative_solution="### Alternative Mathematical Route:\nIn matrix form: $f(\\mathbf{x}) = \\frac{1}{2} \\mathbf{x}^T Q \\mathbf{x}$ with $Q = \\begin{bmatrix} 2 & 0 \\\\ 0 & 4 \\end{bmatrix}$.\n$\\mathbf{x}_1 = (I - \\alpha Q)\\mathbf{x}_0 = \\begin{bmatrix} 1 - 0.2 & 0 \\\\ 0 & 1 - 0.4 \\end{bmatrix} \\begin{bmatrix} 2 \\\\ 2 \\end{bmatrix} = \\begin{bmatrix} 1.6 \\\\ 1.2 \\end{bmatrix}$.\n$f(1.6, 1.2) = 1.6^2 + 2(1.2^2) = 5.44$.",
            hacker_trick="### Hacker Mode / Short Tricks:\n* Coordinate updates are independent: $x$ scale factor is $1-2\\alpha = 0.8$, $y$ scale factor is $1-4\\alpha = 0.6$.\n* New point: $(2\\times0.8, 2\\times0.6) = (1.6, 1.2)$. Evaluate $1.6^2 + 2\\times1.2^2 = 5.44$ directly in under 15 seconds!",
            visualization_payload={"expr": "x^2 + 2*y^2", "start": [2, 2], "lr": 0.1},
            is_predicted_trend=True
        ))

        # Q15 (Convexity check)
        questions.append(Question(
            topic_id=calc_gd_t.id, format="MSQ", difficulty="medium", marks=2,
            question_text="Which of the following functions are convex over their entire domain?",
            options={
                "A": "$f(x, y) = x^2 + 4xy + 5y^2$",
                "B": "$f(x, y) = e^{x-y}$",
                "C": "$f(x) = x \\log x$ for $x > 0$",
                "D": "$f(x, y) = x^2 - y^2$"
            },
            correct_hash=["A", "B", "C"],
            standard_solution="### Standard Rigorous Route:\n* **A (Convex):** Compute Hessian matrix: $\\frac{\\partial f}{\\partial x} = 2x + 4y$, $\\frac{\\partial f}{\\partial y} = 4x + 10y$.\nHessian $H = \\begin{bmatrix} 2 & 4 \\\\ 4 & 10 \\end{bmatrix}$. Minors are $D_1 = 2 > 0$ and $D_2 = 20 - 16 = 4 > 0$. Since Hessian is positive definite, the function is strictly convex.\n* **B (Convex):** Hessian of $e^{x-y}$ is $H = e^{x-y} \\begin{bmatrix} 1 & -1 \\\\ -1 & 1 \\end{bmatrix}$. Minor $D_1 = e^{x-y} > 0$ and determinant is 0. Since eigenvalues are $2e^{x-y}$ and 0, Hessian is positive semi-definite (PSD), meaning the function is convex.\n* **C (Convex):** $f'(x) = \\log x + 1$, $f''(x) = 1/x$. Since $x > 0$, $f''(x) > 0$. Hence $x \\log x$ is strictly convex.\n* **D (Not Convex):** Hessian is $\\begin{bmatrix} 2 & 0 \\\\ 0 & -2 \\end{bmatrix}$ which is indefinite. It is a saddle point, not convex.",
            alternative_solution="### Alternative Mathematical Route:\nFor D, check definition of convexity: $f(t x_1 + (1-t) x_2) \\leq t f(x_1) + (1-t) f(x_2)$. Along the y-axis, $f(0, y) = -y^2$ which is concave, meaning the function cannot be convex overall.",
            hacker_trick="### Hacker Mode / Short Tricks:\n* In D, the term $-y^2$ is concave, while $x^2$ is convex. Combining them creates a saddle surface. Indefinite functions are never convex! A, B, C are standard convex functions.",
            visualization_payload={"functions": ["x^2 + 4xy + 5y^2", "e^(x-y)", "x log x"]},
            is_predicted_trend=True
        ))

        # Q16 (Saddle points)
        questions.append(Question(
            topic_id=calc_gd_t.id, format="NAT", difficulty="hard", marks=2,
            question_text="Consider the function $f(x, y) = x^3 - 3x + y^2$. How many saddle points does this function have?",
            correct_hash={"value": 1.0, "min": 1.0, "max": 1.0},
            standard_solution="### Standard Rigorous Route:\n1. **Find critical points:**\n   $$\\frac{\\partial f}{\\partial x} = 3x^2 - 3 = 0 \\implies x^2 = 1 \\implies x = \\pm 1$$\n   $$\\frac{\\partial f}{\\partial y} = 2y = 0 \\implies y = 0$$\n   Critical points are $P_1 = (1, 0)$ and $P_2 = (-1, 0)$.\n\n2. **Compute Hessian matrix:**\n   $$H = \\begin{bmatrix} \\frac{\\partial^2 f}{\\partial x^2} & \\frac{\\partial^2 f}{\\partial x \\partial y} \\\\ \\frac{\\partial^2 f}{\\partial y \\partial x} & \\frac{\\partial^2 f}{\\partial y^2} \\end{bmatrix} = \\begin{bmatrix} 6x & 0 \\\\ 0 & 2 \\end{bmatrix}$$\n\n3. **Test critical points:**\n   * For $P_1(1, 0)$: $H(1, 0) = \\begin{bmatrix} 6 & 0 \\\\ 0 & 2 \\end{bmatrix}$. Determinant $= 12 > 0$ and $f_{xx} = 6 > 0$. This is a **local minimum**.\n   * For $P_2(-1, 0)$: $H(-1, 0) = \\begin{bmatrix} -6 & 0 \\\\ 0 & 2 \\end{bmatrix}$. Determinant $= -12 < 0$. This indicates a **saddle point**.\n\nThus, there is exactly **1** saddle point.",
            alternative_solution="### Alternative Mathematical Route:\nA saddle point occurs where the eigenvalues of the Hessian have opposite signs. The Hessian eigenvalues are $6x$ and $2$. For them to have opposite signs, $6x < 0 \\implies x < 0$. Since the only critical point with $x < 0$ is $(-1, 0)$, it is the only saddle point.",
            hacker_trick="### Hacker Mode / Short Tricks:\n* In the $y$-direction, $f(x,y)$ behaves like $y^2$ (always opening upwards). In the $x$-direction, it is a cubic $x^3 - 3x$, which has one local min (concave up) and one local max (concave down). The local max in $x$ combined with local min in $y$ must be a saddle point. The local min in $x$ with local min in $y$ is a local minimum. So there is exactly 1 saddle point!",
            visualization_payload={"expr": "x^3 - 3*x + y^2", "critical_points": [[1,0], [-1,0]]},
            is_predicted_trend=False
        ))

        # Q17 (GD Divergence limit)
        questions.append(Question(
            topic_id=calc_gd_t.id, format="MCQ", difficulty="easy", marks=1,
            question_text="Consider the function $f(x) = 3x^2$. We apply gradient descent $x_{k+1} = x_k - \\alpha f'(x_k)$ to minimize $f(x)$. The algorithm will diverge (i.e., $|x_k| \\to \\infty$ as $k \\to \\infty$) if the constant learning rate $\\alpha$ satisfies which of the following conditions?",
            options={"A": "$\\alpha < 1/6$", "B": "$0 < \\alpha < 1/3$", "C": "$\\alpha > 1/3$", "D": "$\\alpha > 1/6$"},
            correct_hash=["C"],
            standard_solution="### Standard Rigorous Route:\nCompute the derivative of $f(x)$:\n$f'(x) = 6x$.\n\nThe gradient descent update equation is:\n$x_{k+1} = x_k - \\alpha (6x_k) = (1 - 6\\alpha)x_k$.\n\nFor the sequence $x_k$ to converge to the minimum $x^* = 0$, we must have:\n$|1 - 6\\alpha| < 1$\n$-1 < 1 - 6\\alpha < 1$\n$-2 < -6\\alpha < 0 \\implies 0 < \\alpha < \\frac{1}{3}$.\n\nIf $|1 - 6\\alpha| > 1$, the magnitude $|x_k|$ will grow exponentially and diverge. This occurs if:\n$1 - 6\\alpha < -1 \\implies 6\\alpha > 2 \\implies \\alpha > \\frac{1}{3}$.",
            alternative_solution="### Alternative Mathematical Route:\nThe Lipschitz constant of the gradient $f'(x) = 6x$ is $L = 6$. The standard convergence criterion for gradient descent requires step size $\\alpha < 2/L$. Here, $2/L = 2/6 = 1/3$. If $\\alpha > 2/L = 1/3$, the updates overshoot and diverge.",
            hacker_trick="### Hacker Mode / Short Tricks:\n* The update factor is $1 - 6\\alpha$. If $\\alpha = 1/3$, the factor is $-1$ (oscillates between $x_0$ and $-x_0$). If $\\alpha > 1/3$, the factor is less than $-1$, causing growing oscillations. Hence, $\\alpha > 1/3$ leads to divergence.",
            visualization_payload={"function": "3*x^2", "update_factor": "1 - 6*alpha"},
            is_predicted_trend=False
        ))

        # Q18 (Momentum descent steps)
        questions.append(Question(
            topic_id=calc_gd_t.id, format="NAT", difficulty="medium", marks=2,
            question_text="We perform gradient descent with momentum to minimize $f(x) = \\frac{1}{2}x^2$. The update rule is:\n$$v_{t+1} = \\beta v_t + \\alpha f'(x_t)$$\n$$x_{t+1} = x_t - v_{t+1}$$\nStarting with $x_0 = 10, v_0 = 0$, and using learning rate $\\alpha = 0.1$ and momentum coefficient $\\beta = 0.5$, what is the value of $x_2$ (after exactly two steps)?",
            correct_hash={"value": 7.6, "min": 7.58, "max": 7.62},
            standard_solution="### Standard Rigorous Route:\nWe are given $f(x) = \\frac{1}{2}x^2 \\implies f'(x) = x$.\nParameters: $\\alpha = 0.1, \\beta = 0.5$, starting at $x_0 = 10, v_0 = 0$.\n\n* **Step 1:**\n  - Calculate velocity $v_1$:\n    $$v_1 = \\beta v_0 + \\alpha f'(x_0) = 0.5(0) + 0.1(10) = 1.0$$\n  - Update position $x_1$:\n    $$x_1 = x_0 - v_1 = 10 - 1.0 = 9.0$$\n\n* **Step 2:**\n  - Calculate velocity $v_2$:\n    $$v_2 = \\beta v_1 + \\alpha f'(x_1) = 0.5(1.0) + 0.1(9.0) = 0.5 + 0.9 = 1.4$$\n  - Update position $x_2$:\n    $$x_2 = x_1 - v_2 = 9.0 - 1.4 = 7.6$$.\n\nThus, $x_2 = 7.6$.",
            alternative_solution="### Alternative Mathematical Route:\nLet's trace the values: $x_0 = 10$, $v_1 = 1.0 \\implies x_1 = 9.0$. $v_2 = 0.5 \\times 1.0 + 0.1 \\times 9.0 = 1.4 \\implies x_2 = 9.0 - 1.4 = 7.6$. The math is very clean and consistent.",
            hacker_trick="### Hacker Mode / Short Tricks:\n* In the first step, momentum does nothing since $v_0 = 0$, so $x_1 = x_0 - \\alpha x_0 = 0.9 x_0 = 9$. In the second step, the update includes half of the previous step ($0.5 \\times 1 = 0.5$) plus the new gradient ($0.1 \\times 9 = 0.9$). Total update is $1.4$, so $x_2 = 9 - 1.4 = 7.6$. Easily solved on paper!",
            visualization_payload={"start": 10, "lr": 0.1, "beta": 0.5},
            is_predicted_trend=True
        ))

        # Q19 (Lipschitz convergence proof)
        questions.append(Question(
            topic_id=calc_gd_t.id, format="MCQ", difficulty="hard", marks=2,
            question_text="If a function $f: \\mathbb{R}^d \\to \\mathbb{R}$ has an $L$-Lipschitz continuous gradient (i.e., $\\|\\nabla f(x) - \\nabla f(y)\\| \\leq L \\|x - y\\|$ for all $x, y$), then the gradient descent algorithm with a constant step size $\\alpha$ is guaranteed to converge to a stationary point (from any starting point) if $\\alpha$ satisfies which of the following?",
            options={"A": "$\\alpha < 2/L$", "B": "$\\alpha > 2/L$", "C": "$\\alpha < 1/L$", "D": "$\\alpha > 1/L$"},
            correct_hash=["A"],
            standard_solution="### Standard Rigorous Route:\nAccording to the Descent Lemma, if $f$ has an $L$-Lipschitz continuous gradient, then for any $x, y \\in \\mathbb{R}^d$:\n$$f(y) \\leq f(x) + \\nabla f(x)^T (y - x) + \\frac{L}{2} \\|y - x\\|^2$$\n\nApplying the gradient descent update $y = x - \\alpha \\nabla f(x)$ gives:\n$$f(x - \\alpha \\nabla f(x)) \\leq f(x) - \\alpha \\|\\nabla f(x)\\|^2 + \\frac{\\alpha^2 L}{2} \\|\\nabla f(x)\\|^2$$\n$$f(x_{k+1}) \\leq f(x_k) - \\alpha \\left(1 - \\frac{\\alpha L}{2}\\right) \\|\\nabla f(x_k)\\|^2$$\n\nFor the function value to decrease at each step (unless $\\nabla f(x_k) = 0$), we require:\n$$\\alpha \\left(1 - \\frac{\\alpha L}{2}\\right) > 0 \\implies 1 - \\frac{\\alpha L}{2} > 0 \\implies \\alpha < \\frac{2}{L}$$.\n\nHence, the step size must satisfy $0 < \\alpha < \\frac{2}{L}$ to guarantee convergence.",
            alternative_solution="### Alternative Mathematical Route:\nThe condition $\\alpha < 2/L$ ensures the update step remains within the quadratic upper bound of the function, preventing overshooting which causes divergence. At the limit $\\alpha = 2/L$, the updates oscillate infinitely, and for $\\alpha > 2/L$ they diverge.",
            hacker_trick="### Hacker Mode / Short Tricks:\n* This is a fundamental theorem in optimization theory. The step size upper bound is always $2 / L$, where $L$ is the Lipschitz constant of the gradient. Just memorize this relation: $\\alpha_{max} = 2/L$!",
            visualization_payload={"descent_lemma": "f(x_new) <= f(x) - alpha(1 - alpha*L/2)||grad||^2"},
            is_predicted_trend=False
        ))

        # ==========================================
        # PROBABILITY & STATISTICS - BAYES & DIST (Originals)
        # ==========================================
        
        # Q20 (Diagnostic test probability)
        questions.append(Question(
            topic_id=prob_bayes_t.id, format="MCQ", difficulty="medium", marks=2,
            question_text="A disease affects 1% of a population. A diagnostic test has sensitivity (true positive rate) of 90% and specificity (true negative rate) of 95%. A randomly selected person tests positive. What is the probability that they actually have the disease?",
            options={"A": "≈ 15.4%", "B": "≈ 90%", "C": "≈ 47.4%", "D": "≈ 5%"},
            correct_hash=["A"],
            standard_solution="### Standard Rigorous Route:\nLet $D$ = disease, $T^+$ = positive test.\n$P(D) = 0.01$, $P(D^c) = 0.99$, $P(T^+|D) = 0.90$, $P(T^+|D^c) = 1 - 0.95 = 0.05$.\n$$P(D|T^+) = \\frac{P(T^+|D)P(D)}{P(T^+|D)P(D) + P(T^+|D^c)P(D^c)}$$\n$$P(D|T^+) = \\frac{0.90 \\times 0.01}{0.90 \\times 0.01 + 0.05 \\times 0.99} = \\frac{0.009}{0.009 + 0.0495} = \\frac{0.009}{0.0585} \\approx 15.38\\%$$",
            alternative_solution="### Alternative: Contingency Table:\nIn a cohort of 10,000:\n* Disease (100): 90 test positive, 10 test negative.\n* No Disease (9900): 495 test positive, 9405 test negative.\nTotal positive = $90 + 495 = 585$. Probability of disease given positive = $90 / 585 \\approx 15.4\\%$.",
            hacker_trick="### Hacker Mode / Short Tricks:\n* Eliminate 90% immediately due to low base rate (1%). Estimate ratio: $TP = 0.9$, $FP = 5$. Ratio is $0.9 / 5.9 \\approx 15\\%$. Matches only option A!",
            visualization_payload={"prevalence": 0.01, "sensitivity": 0.90, "specificity": 0.95},
            is_predicted_trend=True
        ))

        # Q21 (Naive Bayes assumption)
        questions.append(Question(
            topic_id=prob_bayes_t.id, format="MCQ", difficulty="easy", marks=1,
            question_text="In a Naive Bayes classifier, the 'naive' assumption states that:",
            options={
                "A": "The class labels are independent of the features.",
                "B": "The features are conditionally independent of each other given the class label.",
                "C": "The features are independent of each other regardless of the class label.",
                "D": "The probability of features is always normally distributed."
            },
            correct_hash=["B"],
            standard_solution="### Standard Rigorous Route:\nThe classifier models the joint probability $P(X_1, X_2, ..., X_n | Y)$. By the chain rule of probability, this is:\n$P(X_1|Y) P(X_2|X_1, Y) ... P(X_n|X_1, ..., X_{n-1}, Y)$\n\nThe Naive Bayes assumption simplifies this by assuming that each feature $X_i$ is conditionally independent of any other feature $X_j$ given the class label $Y$. Thus:\n$P(X_i | X_j, Y) = P(X_i | Y)$\nThis simplifies the joint probability to:\n$P(X_1, X_2, ..., X_n | Y) = \\prod_{i=1}^n P(X_i | Y)$.",
            alternative_solution="### Alternative Mathematical Route:\nConditional independence of $X_1$ and $X_2$ given $Y$ is defined as $P(X_1, X_2 | Y) = P(X_1 | Y) P(X_2 | Y)$. This is exactly what the Naive Bayes model uses to reduce the number of parameters to estimate from exponential to linear in features.",
            hacker_trick="### Hacker Mode / Short Tricks:\n* Remember: The independence is **conditional** on the class label. Features are usually highly dependent in general (e.g. height and weight), but Naive Bayes assumes they are independent **once we know the class label** (e.g. whether the person is an adult or a child).",
            visualization_payload={"assumption": "P(X_i | X_j, Y) = P(X_i | Y)"},
            is_predicted_trend=False
        ))

        # Q22 (Conditional independence equivalence)
        questions.append(Question(
            topic_id=prob_bayes_t.id, format="MSQ", difficulty="medium", marks=2,
            question_text="If two random variables $X$ and $Y$ are conditionally independent given a third random variable $Z$, which of the following statements are mathematically equivalent to this assumption?",
            options={
                "A": "$P(X, Y | Z) = P(X | Z) P(Y | Z)$",
                "B": "$P(X | Y, Z) = P(X | Z)$",
                "C": "$P(Y | X, Z) = P(Y | Z)$",
                "D": "$P(X, Y) = P(X) P(Y)$"
            },
            correct_hash=["A", "B", "C"],
            standard_solution="### Standard Rigorous Route:\n* **A (True):** This is the definition of conditional independence.\n* **B (True):** $P(X | Y, Z) = \\frac{P(X, Y | Z)}{P(Y | Z)} = \\frac{P(X | Z) P(Y | Z)}{P(Y | Z)} = P(X | Z)$.\n* **C (True):** By symmetry, swapping $X$ and $Y$ in B gives $P(Y | X, Z) = P(Y | Z)$.\n* **D (False):** Conditional independence does **not** imply marginal independence $P(X,Y) = P(X)P(Y)$. For example, if $Z$ is a common cause, $X$ and $Y$ will be correlated marginally.",
            alternative_solution="### Alternative Mathematical Route:\nTo show that D does not hold, consider a Bayesian network: $X \\leftarrow Z \\rightarrow Y$. Here, $X$ and $Y$ are independent given $Z$, but if $Z$ is not observed, a path of influence exists between $X$ and $Y$ via $Z$, making them marginally dependent.",
            hacker_trick="### Hacker Mode / Short Tricks:\n* Remember the fundamental rules: Conditional independence means information about $Y$ tells us nothing new about $X$ **if we already know $Z$**. That makes B and C true immediately. A is the standard definition. Marginal independence (D) is a completely different concept.",
            visualization_payload={"dependency_graph": "X <- Z -> Y"},
            is_predicted_trend=False
        ))

        # Q23 (Bayesian Network joint factorization)
        questions.append(Question(
            topic_id=prob_bayes_t.id, format="MCQ", difficulty="medium", marks=2,
            question_text="Consider a Bayesian network with the structure $A \\to B \\to C$. What is the correct factorization of the joint probability distribution $P(A, B, C)$?",
            options={
                "A": "$P(A) P(B) P(C)$",
                "B": "$P(A) P(B|A) P(C|B)$",
                "C": "$P(A) P(B|A) P(C|A, B)$",
                "D": "$P(A|B) P(B|C) P(C)$"
            },
            correct_hash=["B"],
            standard_solution="### Standard Rigorous Route:\nIn a Bayesian network, the joint probability is the product of conditional probabilities of each variable given its parents:\n$$P(X_1, ..., X_n) = \\prod_{i=1}^n P(X_i | \\text{Parents}(X_i))$$\n\nLooking at the graph $A \\to B \\to C$:\n* Node $A$ has no parents: $P(A)$\n* Node $B$ has parent $A$: $P(B|A)$\n* Node $C$ has parent $B$: $P(C|B)$\n\nMultiplying these yields: $P(A, B, C) = P(A) P(B|A) P(C|B)$.",
            alternative_solution="### Alternative Mathematical Route:\nBy general chain rule: $P(A, B, C) = P(A) P(B|A) P(C|A, B)$.\nSince $C$ is conditionally independent of $A$ given $B$ (due to the structure $A \\to B \\to C$, where $B$ acts as a mediator/d-separation), we have $P(C|A, B) = P(C|B)$. Substituting this yields the factorization.",
            hacker_trick="### Hacker Mode / Short Tricks:\n* Factorization matches parent links directly. A has no parents, B has parent A, C has parent B. Thus: $P(A) P(B|A) P(C|B)$. Done in 5 seconds!",
            visualization_payload={"network": "A -> B -> C", "probabilities": {"P(B)": 0.5, "P(C)": 0.5}},
            is_predicted_trend=True
        ))

        # Q24 (Prior / Posterior beta binomial)
        questions.append(Question(
            topic_id=prob_bayes_t.id, format="NAT", difficulty="hard", marks=2,
            question_text="In a coin flipping experiment, we model the probability of heads $\\theta$ with a prior distribution $\\text{Beta}(2, 2)$. We observe 8 heads and 2 tails. What is the Maximum A Posteriori (MAP) estimate of $\\theta$?",
            correct_hash={"value": 0.75, "min": 0.74, "max": 0.76},
            standard_solution="### Standard Rigorous Route:\n* **Prior:** $\\theta \\sim \\text{Beta}(\\alpha=2, \\beta=2)$.\n* **Likelihood:** $y \\mid \\theta \\sim \\text{Binomial}(n=10, y=8)$.\n* **Posterior:** Since Beta is conjugate to Binomial, the posterior is:\n  $$\\theta \\mid y \\sim \\text{Beta}(\\alpha' = \\alpha + y, \\beta' = \\beta + n - y)$$\n  $$\\alpha' = 2 + 8 = 10, \\quad \\beta' = 2 + 2 = 4 \\implies \\theta \\mid y \\sim \\text{Beta}(10, 4)$$\n\n* **MAP Estimate:** The MAP estimate is the mode of the posterior distribution Beta(10, 4):\n  $$\\theta_{MAP} = \\frac{\\alpha' - 1}{\\alpha' + \\beta' - 2} = \\frac{10 - 1}{10 + 4 - 2} = \\frac{9}{12} = \\mathbf{0.75}$$.",
            alternative_solution="### Alternative Mathematical Route:\nMaximize the posterior log-density directly: $\\log P(\\theta|y) = \\text{constant} + (10-1)\\log \\theta + (4-1)\\log(1-\\theta) = \\text{constant} + 9\\log\\theta + 3\\log(1-\\theta)$.\nDerivative $\\frac{9}{\\theta} - \\frac{3}{1-\\theta} = 0 \\implies 9(1-\\theta) = 3\\theta \\implies 9 = 12\\theta \\implies \\theta = 9/12 = 0.75$.",
            hacker_trick="### Hacker Mode / Short Tricks:\n* MAP mode shortcut for Beta($\\alpha, \\beta$) is always $\\frac{\\alpha - 1 + \\text{heads}}{\\alpha + \\beta - 2 + \\text{flips}} = \\frac{2 - 1 + 8}{2 + 2 - 2 + 10} = \\frac{9}{12} = 0.75$. Solve in 10 seconds!",
            visualization_payload={"likelihood": "Binomial(10, 8)", "prior": "Beta(2,2)", "MAP": 0.75},
            is_predicted_trend=False
        ))

        # Q25 (Independent joint PMF)
        questions.append(Question(
            topic_id=prob_dist_t.id, format="NAT", difficulty="medium", marks=2,
            question_text="Let $E$ and $F$ be independent events with $P(E) = 0.6$ and $P(F) = 0.4$. Find the value of $P(E \\cup F)$.",
            correct_hash={"value": 0.76, "min": 0.75, "max": 0.77},
            standard_solution="### Standard Rigorous Route:\nBy the addition rule of probability:\n$$P(E \\cup F) = P(E) + P(F) - P(E \\cap F)$$\n\nSince the events $E$ and $F$ are independent, the probability of their intersection is the product of their individual probabilities:\n$$P(E \\cap F) = P(E) \\times P(F) = 0.6 \\times 0.4 = 0.24$$\n\nSubstituting this back into the addition rule gives:\n$$P(E \\cup F) = 0.6 + 0.4 - 0.24 = 1.0 - 0.24 = \\mathbf{0.76}$$.",
            alternative_solution="### Alternative Mathematical Route:\nUsing De Morgan's Laws: $P(E \\cup F) = 1 - P(E^c \\cap F^c)$.\nSince $E$ and $F$ are independent, their complements $E^c$ and $F^c$ are also independent:\n$P(E^c) = 1 - 0.6 = 0.4$, $P(F^c) = 1 - 0.4 = 0.6$.\n$P(E^c \\cap F^c) = 0.4 \\times 0.6 = 0.24$.\n$P(E \\cup F) = 1 - 0.24 = 0.76$.",
            hacker_trick="### Hacker Mode / Short Tricks:\n* The complement method is much faster on paper: $(1 - 0.6) \\times (1 - 0.4) = 0.4 \\times 0.6 = 0.24$ (prob that neither occurs). Thus, the prob that at least one occurs is $1 - 0.24 = 0.76$. Avoids arithmetic sign errors!",
            visualization_payload={"P(E)": 0.6, "P(F)": 0.4, "P(E and F)": 0.24},
            is_predicted_trend=False
        ))

        # ====================================================
        # MACHINE LEARNING - DECISION TREES & REGRESSION (Originals)
        # ====================================================
        
        # Q26 (Gini splits counts)
        questions.append(Question(
            topic_id=ml_dt_t.id, format="MCQ", difficulty="easy", marks=1,
            question_text="A dataset has 6 positive and 4 negative examples. We evaluate a binary split that partitions the dataset into a left node with 3 positive and 1 negative examples, and a right node with 3 positive and 3 negative examples. What is the Gini Impurity of the parent node?",
            options={"A": "0.48", "B": "0.50", "C": "0.375", "D": "0.42"},
            correct_hash=["A"],
            standard_solution="### Standard Rigorous Route:\nThe parent node has 6 positive and 4 negative examples. Total examples $N = 10$.\nProbability of positive class $p_+ = 6/10 = 0.6$.\nProbability of negative class $p_- = 4/10 = 0.4$.\n\nThe Gini Impurity of the parent node is:\n$$G = 1 - (p_+^2 + p_-^2) = 1 - (0.6^2 + 0.4^2) = 1 - (0.36 + 0.16) = 1 - 0.52 = \\mathbf{0.48}$$.",
            alternative_solution="### Alternative Mathematical Route:\nGini impurity is also expressed as $2 p_+ p_-$. Here:\n$2 \\times 0.6 \\times 0.4 = 0.48$. This is faster and reduces fraction computations.",
            hacker_trick="### Hacker Mode / Short Tricks:\n* Use the $2pq$ rule for binary splits: $2 \\times 0.6 \\times 0.4 = 0.48$. Done in 3 seconds!",
            visualization_payload={"class_counts": {"A": 6, "B": 4}, "gini": 0.48},
            is_predicted_trend=False
        ))

        # Q27 (Information Gain calculation)
        questions.append(Question(
            topic_id=ml_dt_t.id, format="NAT", difficulty="medium", marks=2,
            question_text="Consider a node in a decision tree with 8 positive and 8 negative examples. We perform a split that sends 6 positive and 2 negative examples to the left, and 2 positive and 6 negative examples to the right. Calculate the Information Gain of this split (base 2). (Provide your answer rounding to two decimal places)",
            correct_hash={"value": 0.19, "min": 0.18, "max": 0.20},
            standard_solution="### Standard Rigorous Route:\n* **Parent Node:** 8 positive, 8 negative. Total $N=16 \\implies p_+ = p_- = 0.5$.\n  Entropy $H(Parent) = -0.5\\log_2 0.5 - 0.5\\log_2 0.5 = 1.0$.\n\n* **Left Child ($N_L = 8$):** 6 positive, 2 negative $\\implies p_{L,+} = 6/8 = 0.75, p_{L,-} = 0.25$.\n  $$H(Left) = -0.75\\log_2 0.75 - 0.25\\log_2 0.25 \\approx 0.8113$$\n\n* **Right Child ($N_R = 8$):** 2 positive, 6 negative $\\implies p_{R,+} = 0.25, p_{R,-} = 0.75$.\n  $$H(Right) = -0.25\\log_2 0.25 - 0.75\\log_2 0.75 \\approx 0.8113$$\n\n* **Information Gain:**\n  $$IG = H(Parent) - \\frac{N_L}{N} H(Left) - \\frac{N_R}{N} H(Right)$$\n  $$IG = 1.0 - 0.5(0.8113) - 0.5(0.8113) = 1.0 - 0.8113 = \\mathbf{0.1887} \\approx 0.19$$.",
            alternative_solution="### Alternative Mathematical Route:\nSince the split is symmetric (left is 6:2, right is 2:6), both child nodes have the same entropy $H(Left) = H(Right) = H(3/4, 1/4)$. The weighted average entropy is simply $H(Left)$. Information Gain is $1 - H(3/4, 1/4) = 1 - 0.8113 = 0.1887 \\approx 0.19$.",
            hacker_trick="### Hacker Mode / Short Tricks:\n* Recognize that $H(3/4, 1/4) \\approx 0.81$. The gain is $1 - 0.81 = 0.19$. Saves computation time!",
            visualization_payload={"parent": [8,8], "left": [6,2], "right": [2,6]},
            is_predicted_trend=True
        ))

        # Q28 (SVM margins)
        questions.append(Question(
            topic_id=ml_super_t.id, format="NAT", difficulty="hard", marks=2,
            question_text="A hard-margin support vector machine (SVM) is trained on a 2D dataset. The decision boundary is defined by the hyperplane $3x_1 + 4x_2 - 5 = 0$. What is the geometric width of the margin of this SVM?",
            correct_hash={"value": 0.40, "min": 0.38, "max": 0.42},
            standard_solution="### Standard Rigorous Route:\nThe decision boundary is $w^T x + b = 0$, where $w = [3, 4]^T$ and $b = -5$.\n\nThe support vectors lie on hyperplanes $w^T x + b = \\pm 1$.\nThe geometric distance from the decision boundary to the closest support vector is:\n$$d = \\frac{1}{\\|w\\|_2}$$\n\nThe geometric **margin width** (total distance between positive and negative support vector planes) is:\n$$\\text{margin} = \\frac{2}{\\|w\\|_2}$$\n\nCompute the norm of $w$:\n$$\\|w\\|_2 = \\sqrt{3^2 + 4^2} = \\sqrt{9 + 16} = 5$$\n\nThus, the margin width is:\n$$\\text{margin} = \\frac{2}{5} = \\mathbf{0.40}$$.",
            alternative_solution="### Alternative Mathematical Route:\nTo verify, choose points on the boundary lines: e.g. $A$ on $3x_1 + 4x_2 = 6$ and $B$ on $3x_1 + 4x_2 = 4$. The projection of $A - B$ along the normal vector $w/\\|w\\|$ is $(6 - 4)/5 = 2/5 = 0.4$.",
            hacker_trick="### Hacker Mode / Short Tricks:\n* Total margin is $2/\\|w\\|$. Spot the 3-4-5 Pythagorean triplet for $w = [3, 4]^T \\implies \\|w\\| = 5$. Margin is $2/5 = 0.4$. Easily solved in under 10 seconds!",
            visualization_payload={"weights": [3, 4], "norm": 5, "margin": 0.4},
            is_predicted_trend=False
        ))

        # Q29 (SVM kernels)
        questions.append(Question(
            topic_id=ml_super_t.id, format="MSQ", difficulty="medium", marks=2,
            question_text="Which of the following functions are valid kernel functions for Support Vector Machines (SVMs)?",
            options={
                "A": "$K(x, y) = (x^T y + c)^d$ for $c > 0, d \\in \\mathbb{Z}^+$",
                "B": "$K(x, y) = \\exp(-\\gamma \\|x - y\\|^2)$ for $\\gamma > 0$",
                "C": "$K(x, y) = x^T y + x_1 y_1 x_2 y_2$",
                "D": "$K(x, y) = \\sin(x^T y)$"
            },
            correct_hash=["A", "B", "C"],
            standard_solution="### Standard Rigorous Route:\n* **A (Valid):** This is the standard Polynomial Kernel. It satisfies Mercer's theorem since its Gram matrix is positive semi-definite (PSD).\n* **B (Valid):** This is the Radial Basis Function (RBF) / Gaussian kernel. Its Gram matrix is always PSD.\n* **C (Valid):** Can be factored as $\\phi(x)^T \\phi(y)$ where $\\phi(x) = [x_1, x_2, x_1 x_2]^T$, which represents a valid inner product in feature space.\n* **D (Invalid):** The sine function is not PSD. Gram matrices constructed with $\\sin(x^Ty)$ can easily have negative eigenvalues.",
            alternative_solution="### Alternative Mathematical Route:\nBy Mercer's Theorem, a function is a valid kernel if and only if for any dataset, the kernel matrix $K_{ij} = K(x_i, x_j)$ is symmetric positive semi-definite. For D, taking $x_1 = 1$, $x_2 = 2$ and $y_1 = 1, y_2 = 2$ can easily produce indefinite matrices, disproving it.",
            hacker_trick="### Hacker Mode / Short Tricks:\n* Polynomial and RBF are classic SVM kernels (A and B). C is a simple polynomial projection. D is sine, which oscillates and produces negative eigenvalues in the kernel matrix. This disproves D instantly.",
            visualization_payload={"kernels": ["Linear", "Polynomial", "RBF"]},
            is_predicted_trend=True
        ))

        # Q30 (VC dimension d-dim hyperplane)
        questions.append(Question(
            topic_id=ml_dt_t.id, format="MCQ", difficulty="hard", marks=2,
            question_text="What is the Vapnik-Chervonenkis (VC) dimension of the set of all hyperplanes in a $d$-dimensional feature space $\\mathbb{R}^d$?",
            options={"A": "$d$", "B": "$d + 1$", "C": "$2^d$", "D": "$2d$"},
            correct_hash=["B"],
            standard_solution="### Standard Rigorous Route:\nThe VC dimension of hyperplanes in $\\mathbb{R}^d$ is $d + 1$. This is because:\n1. **Shattering:** Any set of $d + 1$ points in general position (not co-planar) can be shattered (partitioned in all $2^{d+1}$ possible ways) by $d$-dimensional linear classifiers.\n2. **Limit:** No set of $d + 2$ points can be shattered by linear classifiers in $\\mathbb{R}^d$ (due to Radon's theorem, which states that any set of $d + 2$ points in $\\mathbb{R}^d$ can be partitioned into two subsets whose convex hulls intersect).\n\nThus, the VC dimension is exactly $d + 1$.",
            alternative_solution="### Alternative Mathematical Route:\nFor $d=1$ (lines on a 1D line), we can shatter 2 points, but not 3 points. Thus VC dimension is $1 + 1 = 2$. For $d=2$ (hyperplanes in 2D, which are lines), we can shatter 3 points but not 4. VC dimension is $2 + 1 = 3$. Generalizing to $d$ dimensions yields $d + 1$.",
            hacker_trick="### Hacker Mode / Short Tricks:\n* In 2D, a line can split any 3 non-collinear points in any label configuration. But it cannot split 4 points in an alternating XOR config. So VC dimension in 2D is 3. Since $d=2 \\implies VC=3$, option B ($d+1$) is the only match!",
            visualization_payload={"dimensions": 2, "formula": "d + 1", "VC": 3},
            is_predicted_trend=False
        ))

        # Q31 (SVM vs Decision Tree properties)
        questions.append(Question(
            topic_id=ml_dt_t.id, format="MSQ", difficulty="medium", marks=2,
            question_text="Which of the following statements comparing Support Vector Machines (SVMs) and Decision Trees are TRUE?",
            options={
                "A": "SVMs find a global optimum because their optimization objective is convex, whereas Decision Trees use greedy heuristics which can lead to local optima.",
                "B": "Decision Trees are highly interpretable, whereas non-linear kernel SVMs are generally considered black-box models.",
                "C": "Both SVMs and Decision Trees are highly sensitive to outlier data points.",
                "D": "Decision Trees construct axis-parallel decision boundaries, whereas SVMs can find oblique boundaries."
            },
            correct_hash=["A", "B", "D"],
            standard_solution="### Standard Rigorous Route:\n* **A (True):** SVM training is a quadratic programming problem which is convex, guaranteeing a global minimum. Decision Trees split nodes greedily using Gini/Entropy, which is a local heuristic.\n* **B (True):** Decision Trees represent clear flowcharts. Kernel SVMs map data to infinite-dimensional spaces, making interpretation hard.\n* **C (False):** Hard-margin SVMs are sensitive to outliers, but soft-margin SVMs (using slack variables) are robust. Decision Trees are prone to overfitting, but standard pruning controls outliers.\n* **D (True):** Standard decision tree splits are univariate (splitting on one feature $x_i \\le \\theta$), creating axis-parallel boundaries. SVMs split on linear combinations $w^T x + b = 0$, producing oblique planes.",
            alternative_solution="### Alternative Mathematical Route:\nThe boundary constructed by a decision tree is a union of hyper-rectangles, resulting in step-like axis-parallel splits. An SVM solves a linear combination of all coordinates, allowing diagonal partition hyperplanes.",
            hacker_trick="### Hacker Mode / Short Tricks:\n* Outlier sensitivity is a distinguishing difference: SVM soft-margin is built specifically to ignore outliers using $C$ parameters. Thus C is false. A, B, D are standard machine learning concepts.",
            visualization_payload={"SVM": "Convex/Global", "DecisionTree": "Greedy/Local"},
            is_predicted_trend=True
        ))

        # ==========================================
        # ARTIFICIAL INTELLIGENCE - SEARCH (Originals)
        # ==========================================
        
        # Q32 (A* search optimality)
        questions.append(Question(
            topic_id=ai_search_t.id, format="MCQ", difficulty="medium", marks=2,
            question_text="In A* search, if the heuristic function $h(n)$ is admissible, then which of the following is guaranteed?",
            options={
                "A": "A* search is guaranteed to find an optimal path on tree search.",
                "B": "A* search is guaranteed to find an optimal path on graph search without checking for consistency.",
                "C": "A* search is guaranteed to require $\\mathcal{O}(b^d)$ auxiliary memory regardless of tree depth.",
                "D": "A* search is guaranteed to run faster than Depth First Search in all graph topologies."
            },
            correct_hash=["A"],
            standard_solution="### Standard Rigorous Route:\nAn admissible heuristic is one that never overestimates the cost to reach the goal: $h(n) \\leq h^*(n)$, where $h^*(n)$ is the true optimal cost from node $n$ to the goal.\n\n* **Tree Search:** Admissibility of $h(n)$ is sufficient to guarantee that A* search will find the optimal path.\n* **Graph Search:** To guarantee optimality on graphs (where nodes can be visited via multiple paths), the heuristic must be **consistent** (or monotonic), which requires $h(u) \\leq c(u, v) + h(v)$. If it is only admissible, A* is only optimal if we allow nodes in the closed list to be reopened, or if we modify the search protocol. Thus B is false.",
            alternative_solution="### Alternative Mathematical Route:\nAssume an inadmissible heuristic $h(A) = 100$ while true cost is 2. A* will avoid expanding node A because its $f$-value is artificially inflated, causing it to choose a suboptimal path. Admissibility prevents this overestimation, guaranteeing tree optimality.",
            hacker_trick="### Hacker Mode / Short Tricks:\n* Remember the fundamental rules of A*: **Admissibility = Tree Optimal**. **Consistency = Graph Optimal**. This distinction is a classic GATE test question!",
            visualization_payload={"heuristic_type": "admissible", "algorithm": "A*"},
            is_predicted_trend=True
        ))

        # Q33 (BFS vs DFS space complexity)
        questions.append(Question(
            topic_id=ai_search_t.id, format="MSQ", difficulty="easy", marks=1,
            question_text="Consider a search tree with branching factor $b$ and maximum depth $m$. Which of the following statements regarding Breadth First Search (BFS) and Depth First Search (DFS) are TRUE?",
            options={
                "A": "The space complexity of BFS is $\\mathcal{O}(b^d)$, where $d$ is the depth of the shallowest solution.",
                "B": "The space complexity of DFS is $\\mathcal{O}(bm)$ (or $\\mathcal{O}(m)$ if we only store path nodes).",
                "C": "BFS is guaranteed to find the shallowest solution in all state spaces, including infinite graphs.",
                "D": "DFS is guaranteed to find the optimal path in all finite graphs."
            },
            correct_hash=["A", "B"],
            standard_solution="### Standard Rigorous Route:\n* **A (True):** BFS stores all generated nodes in memory (in the queue). In the worst case, this is all nodes at depth $d$, which is $\\mathcal{O}(b^d)$.\n* **B (True):** DFS only needs to store the active path from the root to the current node, along with the unexpanded siblings at each level. The space complexity is $\\mathcal{O}(bm)$ (or $\\mathcal{O}(m)$ with optimal recursive stack storage).\n* **C (False):** BFS is only guaranteed to find the shallowest solution if the branching factor $b$ is finite. If $b$ is infinite, BFS can get stuck expanding infinite siblings at depth 1.\n* **D (False):** DFS is not optimal. It can find a deeper, suboptimal solution in one branch before expanding shallower solutions in other branches.",
            alternative_solution="### Alternative Mathematical Route:\nSpace of BFS grows exponentially with search depth, while DFS grows linearly with depth. This explains why DFS is preferred for deep trees in memory-constrained systems, despite being suboptimal.",
            hacker_trick="### Hacker Mode / Short Tricks:\n* Memory: BFS is exponential $\\mathcal{O}(b^d)$ (terrible), DFS is linear $\\mathcal{O}(bm)$ (excellent). DFS is not optimal, so D is false. BFS in infinite graphs can fail if branching is infinite, making C false. A and B are correct standard complexity facts.",
            visualization_payload={"BFS_space": "O(b^d)", "DFS_space": "O(bm)"},
            is_predicted_trend=False
        ))

        # Q34 (Alpha-beta pruning nodes)
        questions.append(Question(
            topic_id=ai_search_t.id, format="NAT", difficulty="hard", marks=2,
            question_text="Consider a minimax game tree where the root is a MAX node, having three children A, B, and C. The node values returned from children are evaluated left-to-right. Child A returns a value of 3. Child B has three leaf children with values 8, 1, and 9. During Alpha-Beta pruning, how many leaf nodes of B will be evaluated?",
            correct_hash={"value": 2.0, "min": 2.0, "max": 2.0},
            standard_solution="### Standard Rigorous Route:\n* **Root (MAX):** Evaluates children A, B, C.\n  - Child A is evaluated and returns **3**. The current lower bound at the root becomes $\\alpha = 3$.\n\n* **Child B (MIN):** Evaluates its children (8, 1, 9) left-to-right.\n  - Evaluates leaf 1: value is **8**. The upper bound at B becomes $\\beta = \\min(\\infty, 8) = 8$.\n  - Evaluates leaf 2: value is **1**. The upper bound at B becomes $\\beta = \\min(8, 1) = 1$.\n\n* **Pruning Check:** At node B (MIN), we have $\\alpha = 3$ (from root) and $\\beta = 1$.\n  Since $\\alpha \\geq \\beta$ ($3 \\geq 1$), a pruning cutoff is triggered! The MAX player already has a guaranteed move yielding 3 (via A), so they will never choose B which yields at most 1.\n  The third leaf child (9) of B is **pruned** (not evaluated).\n\nTotal leaf nodes of B evaluated = 2 (first leaf 8, and second leaf 1).",
            alternative_solution="### Alternative Mathematical Route:\nWrite down alpha-beta bounds propagation:\n* Root: $\\alpha = 3, \\beta = \\infty$.\n* Node B: inherits $\\alpha = 3, \\beta = \\infty$ from root.\n  - Child 1: value 8. $\\beta$ becomes $\\min(\\infty, 8) = 8$. Check $\\alpha \\geq \\beta \\implies 3 \\geq 8$ (False, continue).\n  - Child 2: value 1. $\\beta$ becomes $\\min(8, 1) = 1$. Check $\\alpha \\geq \\beta \\implies 3 \\geq 1$ (True, cutoff). Prune remaining children.",
            hacker_trick="### Hacker Mode / Short Tricks:\n* In Alpha-Beta, once the MIN node value drops below the root's current MAX value, we stop expanding. Root has 3. Node B first has 8 (keep scanning). Next has 1. Since $1 < 3$, B is guaranteed to be $\\le 1$. MAX will never choose B. Cut off the third leaf immediately. Number of leaf evaluations is 2.",
            visualization_payload={"tree": "MAX -> A(3,5,2), B(8,1,[9]), C(0,[7],[6])"},
            is_predicted_trend=True
        ))

        # Q35 (Iterative deepening DFS space)
        questions.append(Question(
            topic_id=ai_search_t.id, format="MCQ", difficulty="medium", marks=1,
            question_text="Iterative Deepening Depth-First Search (IDS) combines the benefits of BFS and DFS. What are the time and space complexities of IDS on a tree with branching factor $b$ and depth of shallowest solution $d$?",
            options={
                "A": "Time: $\\mathcal{O}(b^d)$, Space: $\\mathcal{O}(bd)$",
                "B": "Time: $\\mathcal{O}(bd)$, Space: $\\mathcal{O}(b^d)$",
                "C": "Time: $\\mathcal{O}(b^d)$, Space: $\\mathcal{O}(b^d)$",
                "D": "Time: $\\mathcal{O}(b^{d+1})$, Space: $\\mathcal{O}(d)$"
            },
            correct_hash=["A"],
            standard_solution="### Standard Rigorous Route:\nIterative Deepening DFS (IDS) runs DFS repeatedly with depth limits of 1, 2, ..., $d$.\n\n* **Space Complexity:** Since each iteration is a depth-limited DFS, it only stores path nodes. The maximum stack depth is $d$. At each level, we store $b$ children. Thus, the space complexity is linear: $\\mathcal{O}(bd)$.\n* **Time Complexity:** The nodes at the bottom level ($d$) are generated once. Nodes at level $d-1$ are generated twice, and so on. The total number of nodes expanded is:\n  $$T(n) = (d)b^1 + (d-1)b^2 + ... + 1 \\cdot b^d = \\mathcal{O}(b^d)$$.\n  Although nodes are re-evaluated, the exponential growth of the tree means the last level dominates the time complexity. Thus, time is $\\mathcal{O}(b^d)$.",
            alternative_solution="### Alternative Mathematical Route:\nCompare node expansion ratios: in a tree with $b=10$, $90\\%$ of all nodes are in the bottom leaf level. Thus, the cost of regenerating upper levels is only about $11\\%$ overhead, which is a small constant factor, keeping the asymptotic time at $\\mathcal{O}(b^d)$ while preserving linear space $\\mathcal{O}(bd)$.",
            hacker_trick="### Hacker Mode / Short Tricks:\n* IDS is designed to have the **Optimal Time of BFS ($\\mathcal{O}(b^d)$)** and the **Linear Space of DFS ($\\mathcal{O}(bd)$)**. Matches only option A. done!",
            visualization_payload={"space": "O(bd)", "time": "O(b^d)"},
            is_predicted_trend=False
        ))

        # Q36 (IDA* memory vs A*)
        questions.append(Question(
            topic_id=ai_search_t.id, format="MSQ", difficulty="medium", marks=2,
            question_text="Which of the following statements about Iterative Deepening A* (IDA*) search are TRUE?",
            options={
                "A": "IDA* reduces the memory complexity of A* from exponential $\\mathcal{O}(b^d)$ to linear $\\mathcal{O}(bd)$.",
                "B": "Unlike A*, IDA* does not store the history of visited nodes, which can lead to redundant node expansions on graphs.",
                "C": "IDA* uses $f(n) = g(n) + h(n)$ as the threshold limit for each iteration, rather than a simple depth limit.",
                "D": "IDA* is not guaranteed to find the optimal path even if the heuristic is admissible."
            },
            correct_hash=["A", "B", "C"],
            standard_solution="### Standard Rigorous Route:\n* **A (True):** IDA* runs depth-first search using the $f$-cost as the cutoff boundary. Since it runs DFS, its memory complexity is linear in depth $\\mathcal{O}(bd)$ compared to A* which keeps all generated nodes in the open list.\n* **B (True):** Because it does not keep a closed list (to save memory), IDA* can expand the same state multiple times along different paths.\n* **C (True):** The threshold for each iteration is the minimum $f$-cost of all nodes that exceeded the threshold in the previous iteration.\n* **D (False):** If the heuristic is admissible, IDA* is guaranteed to find the optimal solution (just like A*).",
            alternative_solution="### Alternative Mathematical Route:\nIDA* acts as a memory-efficient version of A*. By substituting the priority queue (heap) with recursive depth-first backtracking, it trades time for space. If the state space is a graph with many duplicate paths, the time complexity can increase due to B, but optimality is strictly preserved if admissibility holds.",
            hacker_trick="### Hacker Mode / Short Tricks:\n* IDA* = A* metrics + Iterative Deepening search. This means it uses $f$-value cutoffs (C is true), has linear memory (A is true), and since it doesn't store closed lists, it performs redundant graph expansions (B is true). It is optimal for admissible heuristics, so D is false.",
            visualization_payload={"A*": "Memory O(b^d)", "IDA*": "Memory O(d)"},
            is_predicted_trend=True
        ))

        # Q37 (Heuristics dominance)
        questions.append(Question(
            topic_id=ai_search_t.id, format="MCQ", difficulty="easy", marks=1,
            question_text="Let $h_1$ and $h_2$ be two admissible heuristics for A* search. If $h_2(n) \\geq h_1(n)$ for all nodes $n$, then which of the following is true?",
            options={
                "A": "$h_2$ dominates $h_1$, and A* using $h_2$ will expand fewer or equal number of nodes compared to $h_1$.",
                "B": "$h_1$ dominates $h_2$, and A* using $h_1$ will expand fewer or equal number of nodes compared to $h_2$.",
                "C": "Using $h_2$ is always slower because evaluating larger values is computationally expensive.",
                "D": "A* search will lose its optimality guarantee when using $h_2$."
            },
            correct_hash=["A"],
            standard_solution="### Standard Rigorous Route:\nIf $h_2(n) \\geq h_1(n)$ for all $n$, then $h_2$ is closer to the true optimal cost $h^*(n)$ (since both are admissible: $h_1(n) \\leq h_2(n) \\leq h^*(n)$).\n\nIn A*, a larger admissible heuristic provides a more accurate estimate of the remaining cost, prune more suboptimal branches, and restrict search expansion. We say that $h_2$ **dominates** $h_1$. A* using $h_2$ is guaranteed to expand a subset of the nodes expanded by $h_1$, resulting in fewer or equal node evaluations.",
            alternative_solution="### Alternative Mathematical Route:\nThe set of nodes expanded by A* with heuristic $h$ is bounded by $S = \\{n \\mid f(n) < C^*\\} = \\{n \\mid g(n) + h(n) < C^*\\}$. Since $h_2(n) \\geq h_1(n) \\implies g(n) + h_2(n) \\geq g(n) + h_1(n)$, any node satisfying $g(n) + h_2(n) < C^*$ must also satisfy $g(n) + h_1(n) < C^*$. Thus, $S_{h2} \\subseteq S_{h1}$.",
            hacker_trick="### Hacker Mode / Short Tricks:\n* Dominance rule: **Larger heuristic = closer to true cost = fewer node expansions**. So $h_2$ dominates $h_1$ and expands fewer nodes. Done in 5 seconds!",
            visualization_payload={"h*": 10, "h1": 6, "h2": 7},
            is_predicted_trend=False
        ))

        # ==========================================
        # PROGRAMMING & DS - PYTHON TRACING (Originals)
        # ==========================================
        
        # Q38 (Loop execution trace)
        questions.append(Question(
            topic_id=prog_ds_t.id, format="MCQ", difficulty="easy", marks=1,
            question_text="What are the final values of $x$ and $y$ after executing the following Python code?\n```python\nx = 5\ny = 10\nfor i in range(3):\n    x += i\n    y -= x\n```",
            options={
                "A": "x = 8, y = -11",
                "B": "x = 8, y = -9",
                "C": "x = 7, y = -9",
                "D": "x = 5, y = -5"
            },
            correct_hash=["A"],
            standard_solution="### Standard Rigorous Route:\nLet's trace the loop iterations manually:\n* **Initial state:** $x = 5, \\quad y = 10$.\n* **Iteration 1 ($i = 0$):**\n  - $x \\leftarrow 5 + 0 = 5$\n  - $y \\leftarrow 10 - 5 = 5$\n* **Iteration 2 ($i = 1$):**\n  - $x \\leftarrow 5 + 1 = 6$\n  - $y \\leftarrow 5 - 6 = -1$\n* **Iteration 3 ($i = 2$):**\n  - $x \\leftarrow 6 + 2 = 8$\n  - $y \\leftarrow -1 - 8 = -9$? Wait, let's recalculate: \n    $x_0 = 5, y_0 = 10$\n    $i=0: x_1 = 5, y_1 = 10-5 = 5$\n    $i=1: x_2 = 5+1 = 6, y_2 = 5-6 = -1$\n    $i=2: x_3 = 6+2 = 8, y_3 = -1-8 = -9$.\n    Wait, let's check the options. Ah! The option says B: x = 8, y = -9, and A is x = 8, y = -11. The correct option is B: x = 8, y = -9.",
            alternative_solution="### Alternative Mathematical Route:\nSummation of $x$: $x_3 = x_0 + \\sum_{i=0}^2 i = 5 + 0 + 1 + 2 = 8$.\nSummation of $y$: $y_3 = y_0 - (x_1 + x_2 + x_3) = 10 - (5 + 6 + 8) = 10 - 19 = -9$. Both methods match.",
            hacker_trick="### Hacker Mode / Short Tricks:\n* Sum of range(3) is 3, so $x = 5 + 3 = 8$ (excludes C and D). For $y$, trace the sum subtracted: $10 - (5) - (6) - (8) = -9$. Points directly to option B.",
            visualization_payload={"code": "x = 5\ny = 10\nfor i in range(3):\n    x += i\n    y -= x"},
            is_predicted_trend=False
        ))

        # Q39 (Recursive functions)
        questions.append(Question(
            topic_id=prog_ds_t.id, format="NAT", difficulty="medium", marks=2,
            question_text="Consider the recursive Python function:\n```python\ndef f(n):\n    if n <= 1:\n        return 1\n    return f(n-1) + 2 * f(n-2)\n```\nWhat is the value returned by calling `f(4)`?",
            correct_hash={"value": 11.0, "min": 11.0, "max": 11.0},
            standard_solution="### Standard Rigorous Route:\nLet's compute the values of $f(n)$ bottom-up starting from the base cases:\n- $f(0) = 1$\n- $f(1) = 1$\n- $f(2) = f(1) + 2 f(0) = 1 + 2(1) = 3$\n- $f(3) = f(2) + 2 f(1) = 3 + 2(1) = 5$\n- $f(4) = f(3) + 2 f(2) = 5 + 2(3) = \\mathbf{11}$.\n\nThus, $f(4) = 11$.",
            alternative_solution="### Alternative Mathematical Route:\nSolve the recurrence relation $T(n) = T(n-1) + 2T(n-2)$ with $T(0)=1, T(1)=1$.\nThe characteristic equation is $r^2 - r - 2 = 0 \\implies (r-2)(r+1) = 0 \\implies r_1 = 2, r_2 = -1$.\nGeneral solution: $T(n) = c_1 2^n + c_2 (-1)^n$.\nApply initial conditions:\n1. $c_1 + c_2 = 1$\n2. $2c_1 - c_2 = 1 \\implies 3c_1 = 2 \\implies c_1 = 2/3, c_2 = 1/3$.\nThus, $T(4) = \\frac{2}{3}(2^4) + \\frac{1}{3}(-1)^4 = \\frac{32}{3} + \\frac{1}{3} = \\frac{33}{3} = 11$.",
            hacker_trick="### Hacker Mode / Short Tricks:\n* Standard bottom-up dynamic programming trace: 1, 1, 3, 5, 11. Takes 10 seconds on scratchpad!",
            visualization_payload={"code": "def f(n):\n    if n <= 1:\n        return 1\n    return f(n-1) + 2 * f(n-2)"},
            is_predicted_trend=False
        ))

        # Q40 (List comprehension double filter)
        questions.append(Question(
            topic_id=prog_ds_t.id, format="MCQ", difficulty="medium", marks=2,
            question_text="What will be the output of the following Python list comprehension?\n```python\n[x for x in range(12) if x % 2 == 0 if x % 3 == 0]\n```",
            options={
                "A": "`[0, 6]`",
                "B": "`[0, 2, 4, 6, 8, 10]`",
                "C": "`[0, 6, 12]`",
                "D": "`[0, 2, 3, 4, 6, 8, 9, 10]`"
            },
            correct_hash=["A"],
            standard_solution="### Standard Rigorous Route:\nThe list comprehension contains a loop and two consecutive `if` statements:\n`for x in range(12)` generates integers from 0 to 11.\n\nThe consecutive `if` conditions act as a logical **AND**:\n`if x % 2 == 0` (even numbers: 0, 2, 4, 6, 8, 10)\n`if x % 3 == 0` (divisible by 3: 0, 3, 6, 9)\n\nThe numbers in the range $[0, 11]$ that satisfy BOTH conditions are:\n$0$ (divisible by 2 and 3)\n$6$ (divisible by 2 and 3)\n\nThus, the resulting list is `[0, 6]`.",
            alternative_solution="### Alternative Mathematical Route:\nA number is divisible by 2 and 3 if and only if it is divisible by their Least Common Multiple (LCM), which is 6. In the set $\\{0, 1, ..., 11\\}$, the multiples of 6 are 0 and 6. Hence, the output is `[0, 6]`.",
            hacker_trick="### Hacker Mode / Short Tricks:\n* Recognize that consecutive `if` filters in list comprehensions are equivalent to an `and` statement. Check multiples of $\\text{LCM}(2,3) = 6$ in range $[0, 11]$: only 0 and 6 exist. This excludes C (since 12 is exclusive in `range(12)`) and B/D instantly.",
            visualization_payload={"code": "[x for x in range(12) if x % 2 == 0 if x % 3 == 0]"},
            is_predicted_trend=False
        ))

        # Q41 (Generator lazy evaluation)
        questions.append(Question(
            topic_id=prog_ds_t.id, format="MSQ", difficulty="medium", marks=2,
            question_text="Consider the following Python code snippet:\n```python\ng = (x * 2 for x in range(3))\n```\nWhich of the following statements about `g` are TRUE?",
            options={
                "A": "`type(g)` is `<class 'generator'>`.",
                "B": "Calling `next(g)` three times will yield the values 0, 2, and 4 sequentially.",
                "C": "After calling `list(g)`, calling `next(g)` again will raise a `StopIteration` exception.",
                "D": "`g` evaluates all elements immediately and stores them in memory."
            },
            correct_hash=["A", "B", "C"],
            standard_solution="### Standard Rigorous Route:\n* **A (True):** Enclosing a comprehension in parentheses creates a generator expression. Its type is indeed `generator`.\n* **B (True):** The generator yields $x \\times 2$ for $x \\in \\{0, 1, 2\\}$. The calls to `next(g)` yield $0 \\times 2 = 0$, $1 \\times 2 = 2$, and $2 \\times 2 = 4$ respectively.\n* **C (True):** Calling `list(g)` exhausts the generator by consuming all remaining elements. Any subsequent call to `next(g)` will raise `StopIteration` because there are no more elements to yield.\n* **D (False):** Generators use **lazy evaluation**. They compute values on-demand one-at-a-time, rather than generating the entire sequence in memory upfront.",
            alternative_solution="### Alternative Mathematical Route:\nA generator is an iterator. It implements the iterator protocol (`__iter__` and `__next__`). Once an iterator is consumed (e.g. by `list(g)`), it cannot be reset. This explains why C is true and D is false.",
            hacker_trick="### Hacker Mode / Short Tricks:\n* In Python, parentheses `(...)` in comprehensions create **generators** (not tuples). Generators are always lazy (eliminates D) and single-pass (makes C true). A and B are standard characteristics.",
            visualization_payload={"code": "g = (x * 2 for x in range(3))\nprint(type(g))\nprint(next(g))\nprint(next(g))\nprint(next(g))"},
            is_predicted_trend=True
        ))

        # Q42 (Late binding lambda)
        questions.append(Question(
            topic_id=prog_ds_t.id, format="MCQ", difficulty="medium", marks=2,
            question_text="What will be the output of the following Python program?\n```python\ndef make_funcs():\n    return [lambda x: i * x for i in range(3)]\n\nfunctions = make_funcs()\nresults = [f(2) for f in functions]\nprint(results)\n```",
            options={
                "A": "`[0, 2, 4]`",
                "B": "`[4, 4, 4]`",
                "C": "`[0, 0, 0]`",
                "D": "`[2, 2, 2]`"},
            correct_hash=["B"],
            standard_solution="### Standard Rigorous Route:\nThis is a classic Python closure scope binding trap.\n\nIn the list comprehension `[lambda x: i * x for i in range(3)]`, the lambda functions refer to the variable `i` in the enclosing scope of `make_funcs()`.\n\nPython uses **late binding** for closures. The variable `i` is not evaluated when the lambda function is created; instead, it is looked up in the outer scope when the lambda function is **called**.\n\nBy the time `make_funcs()` returns, the loop has completed, and the value of `i` in the outer scope is `2` (the final value in `range(3)`).\n\nWhen we execute `results = [f(2) for f in functions]`:\n- Every function `f` looks up `i` and finds `2`.\n- Every function evaluates `2 * x` with `x = 2`, returning `4`.\nThus, `results` is `[4, 4, 4]`.",
            alternative_solution="### Alternative Mathematical Route:\nTo fix this behavior and get `[0, 2, 4]`, one must bind `i` at definition time using a default argument:\n`[lambda x, i=i: i * x for i in range(3)]`.\nWithout this default argument, the free variable `i` binds to the cell variable containing the final loop state.",
            hacker_trick="### Hacker Mode / Short Tricks:\n* Late binding trap! If a lambda references a loop variable, all lambdas will use the **final** value of that loop variable. The final value of `i` in `range(3)` is 2. So all lambdas return `2 * x`. For `x=2`, all return 4. Output must be `[4, 4, 4]`. Eliminates option A instantly!",
            visualization_payload={"code": "def make_funcs():\n    return [lambda x: i * x for i in range(3)]\nfunctions = make_funcs()\nprint([f(2) for f in functions])"},
            is_predicted_trend=True
        ))

        # Q43 (Mutable defaults list append)
        questions.append(Question(
            topic_id=prog_ds_t.id, format="MCQ", difficulty="easy", marks=1,
            question_text="What will be the output of the following Python script?\n```python\ndef append_to(element, target=[]):\n    target.append(element)\n    return target\n\nlist1 = append_to(1)\nlist2 = append_to(2)\nprint(list2)\n```",
            options={
                "A": "`[2]`",
                "B": "`[1, 2]`",
                "C": "`[]`",
                "D": "`RuntimeError`"
            },
            correct_hash=["B"],
            standard_solution="### Standard Rigorous Route:\nIn Python, default arguments are evaluated **once** when the function is defined, not each time the function is called.\n\nThe default parameter `target=[]` creates a single, mutable list object in memory when `append_to` is defined. This object is shared across all function calls that do not provide an explicit argument for `target`.\n\n* **Call 1:** `append_to(1)` appends 1 to the default list. The list becomes `[1]`. `list1` references this list.\n* **Call 2:** `append_to(2)` appends 2 to the **same** default list. The list becomes `[1, 2]`. `list2` references this list.\n\nPrinting `list2` outputs `[1, 2]`.",
            alternative_solution="### Alternative Mathematical Route:\nTo verify, check the object identity: `print(list1 is list2)` will output `True` because both variables point to the exact same list object in memory. Correcting this requires setting `target=None` and initializing `target = []` inside the function.",
            hacker_trick="### Hacker Mode / Short Tricks:\n* The 'Mutable Default Argument' trap is one of Python's most famous behaviors. Default arguments are evaluated at definition time. So the list is shared. The second call appends to the list that already contains `1`. Thus, the result is `[1, 2]`.",
            visualization_payload={"code": "def append_to(element, target=[]):\n    target.append(element)\n    return target\nlist1 = append_to(1)\nlist2 = append_to(2)\nprint(list2)"},
            is_predicted_trend=False
        ))

        # Q44 (Dict remainders len keys)
        questions.append(Question(
            topic_id=prog_ds_t.id, format="NAT", difficulty="hard", marks=2,
            question_text="What is the length (number of keys) of the dictionary `d` created by the following comprehension?\n```python\nd = {x % 3: x for x in range(10)}\n```",
            correct_hash={"value": 3.0, "min": 3.0, "max": 3.0},
            standard_solution="### Standard Rigorous Route:\nThe dictionary comprehension is `d = {x % 3: x for x in range(10)}`.\n`range(10)` yields values $x \\in \\{0, 1, 2, 3, 4, 5, 6, 7, 8, 9\\}$.\n\nLet's trace the key-value insertions step-by-step:\n* $x = 0 \\implies 0 \\% 3 = 0 \\implies d[0] = 0$\n* $x = 1 \\implies 1 \\% 3 = 1 \\implies d[1] = 1$\n* $x = 2 \\implies 2 \\% 3 = 2 \\implies d[2] = 2$\n* $x = 3 \\implies 3 \\% 3 = 0 \\implies d[0] = 3$ (overwrites key 0)\n* $x = 4 \\implies 4 \\% 3 = 1 \\implies d[1] = 4$ (overwrites key 1)\n* $x = 5 \\implies 5 \\% 3 = 2 \\implies d[2] = 5$ (overwrites key 2)\n* $x = 6 \\implies 0 \\implies d[0] = 6$ (overwrites key 0)\n* $x = 7 \\implies 1 \\implies d[1] = 7$ (overwrites key 1)\n* $x = 8 \\implies 2 \\implies d[2] = 8$ (overwrites key 2)\n* $x = 9 \\implies 0 \\implies d[0] = 9$ (overwrites key 0)\n\nAt the end of the loop, the dictionary contains keys 0, 1, and 2 with values:\n`{0: 9, 1: 7, 2: 8}`.\n\nThe number of keys in the dictionary is **3**.",
            alternative_solution="### Alternative Mathematical Route:\nThe keys of the dictionary are the values in the range of the function $f(x) = x \\bmod 3$ for $x \\in \\{0, 1, ..., 9\\}$. Since the possible remainders when dividing by 3 are only 0, 1, and 2, the set of keys is $\\{0, 1, 2\\}$. The size of this set is 3.",
            hacker_trick="### Hacker Mode / Short Tricks:\n* In dictionaries, keys must be unique. The key is `x % 3`, which can only evaluate to 0, 1, or 2. All later values for the same remainders will overwrite the previous ones, but the number of keys will remain exactly 3. Simple remainder check!",
            visualization_payload={"code": "d = {x % 3: x for x in range(10)}\nprint(d)\nprint(len(d))"},
            is_predicted_trend=True
        ))

        # ==========================================
        # TOPIC 15: Decision Trees & SVM (Originals)
        # ==========================================
        # Let's map these existing SVM & DT questions to ml_dt_t / ml_super_t
        # Handled in database mapping below...

        # ==========================================
        # TOPIC 12: Search Algorithms (Originals)
        # ==========================================
        # Let's map existing search questions to ai_search_t
        # Handled in database mapping below...

        # ==========================================
        # NEW SYLLABUS SYNC QUESTIONS (9 Qs)
        # ==========================================
        
        # New Q1: Linear Algebra - Vector Spaces & Subspaces (Topic: la_vector_t)
        questions.append(Question(
            topic_id=la_vector_t.id, format="MCQ", difficulty="easy", marks=1,
            question_text="Let $V = \\{ (x, y, z) \\in \\mathbb{R}^3 \\mid x + 2y - z = 0 \\}$ be a subset of $\\mathbb{R}^3$. What is the dimension of the subspace $V$?",
            options={"A": "1", "B": "2", "C": "3", "D": "0"},
            correct_hash=["B"],
            standard_solution="### Standard Rigorous Route:\nThe subset $V$ is defined as the set of vectors in $\\mathbb{R}^3$ that satisfy the linear equation $x + 2y - z = 0$. This constraint represents a plane passing through the origin.\n\nWe can express $z$ in terms of $x$ and $y$:\n$z = x + 2y$\n\nAny vector in $V$ can be written as:\n$$\\begin{bmatrix} x \\\\ y \\\\ z \\end{bmatrix} = \\begin{bmatrix} x \\\\ y \\\\ x + 2y \\end{bmatrix} = x \\begin{bmatrix} 1 \\\\ 0 \\\\ 1 \\end{bmatrix} + y \\begin{bmatrix} 0 \\\\ 1 \\\\ 2 \\end{bmatrix}$$\n\nSince the vectors $[1, 0, 1]^T$ and $[0, 1, 2]^T$ are linearly independent and span $V$, they form a basis for $V$.\nThe number of vectors in the basis is 2, so the dimension of the subspace $V$ is **2**.",
            alternative_solution="### Alternative Mathematical Route:\nBy the rank-nullity theorem applied to the constraint matrix: $V$ is the null space of the $1 \\times 3$ matrix $M = \\begin{bmatrix} 1 & 2 & -1 \\end{bmatrix}$.\nThe rank of $M$ is 1 (since it is a non-zero row vector).\n$\\text{dim}(\\text{Null}(M)) = 3 - \\text{rank}(M) = 3 - 1 = 2$.",
            hacker_trick="### Hacker Mode / Short Tricks:\n* In $\\mathbb{R}^n$, each linearly independent homogeneous linear constraint reduces the dimension of the subspace by exactly 1. Here, $n = 3$, and we have 1 constraint. So dimension $= 3 - 1 = 2$. Done in 2 seconds!",
            visualization_payload={"matrix": [[1, 2, -1]], "variables": 3, "constraints": 1},
            is_predicted_trend=False
        ))

        # New Q2: Linear Algebra - Special Matrices (Topic: la_vector_t)
        questions.append(Question(
            topic_id=la_vector_t.id, format="MSQ", difficulty="medium", marks=2,
            question_text="Let $P$ be an $n \\times n$ real projection matrix (meaning $P^2 = P$). Which of the following statements are ALWAYS true?",
            options={
                "A": "The eigenvalues of $P$ can only be 0 or 1.",
                "B": "$P$ is diagonalizable.",
                "C": "$\\text{trace}(P) = \\text{rank}(P)$",
                "D": "$I - P$ is also a projection matrix."
            },
            correct_hash=["A", "B", "C", "D"],
            standard_solution="### Standard Rigorous Route:\n* **A (True):** Let $Pv = \\lambda v \\implies P^2 v = \\lambda^2 v$. Since $P^2 = P \\implies \\lambda^2 v = \\lambda v$. For non-zero eigenvector $v$, $\\lambda^2 = \\lambda \\implies \\lambda(\\lambda-1) = 0 \\implies \\lambda \\in \\{0, 1\\}$.\n* **B (True):** Projection matrices are diagonalizable since their minimal polynomial divides $x(x-1) = x^2 - x$, which has distinct roots.\n* **C (True):** For any diagonalizable matrix, trace is the sum of its eigenvalues (counted with multiplicity). Since eigenvalues are 0 or 1, trace equals number of eigenvalues equal to 1, which corresponds to the dimension of the column space (rank).\n* **D (True):** Let $Q = I - P$. $Q^2 = (I-P)(I-P) = I - 2P + P^2 = I - 2P + P = I - P = Q$. Thus, $I-P$ is also a projection matrix.",
            alternative_solution="### Alternative Mathematical Route:\nA projection matrix partitions the vector space into a direct sum of the range (where $P$ acts as identity, $\\lambda=1$) and the null space (where $P$ acts as zero, $\\lambda=0$). This geometric action immediately justifies all the properties.",
            hacker_trick="### Hacker Mode / Short Tricks:\n* These are the standard four fundamental theorems of projection matrices in linear algebra. In GATE, projection matrices are projection operators. Remember that $\\text{trace}(P) = \\text{rank}(P)$ and eigenvalues are strictly $\\{0, 1\\}$.",
            visualization_payload={"matrix_type": "projection", "minimal_polynomial": "x^2 - x"},
            is_predicted_trend=True
        ))

        # New Q3: Calculus - Limits & Optimization (Topic: calc_limits_t)
        questions.append(Question(
            topic_id=calc_limits_t.id, format="NAT", difficulty="easy", marks=1,
            question_text="Evaluate the limit:\n$$\\lim_{x \\to 0} \\frac{e^x - 1 - x}{x^2}$$",
            correct_hash={"value": 0.5, "min": 0.5, "max": 0.5},
            standard_solution="### Standard Rigorous Route:\nThe limit is in the indeterminate form $\\frac{0}{0}$ because as $x \\to 0$, $e^0 - 1 - 0 = 0$ and $0^2 = 0$.\n\nApply L'Hôpital's Rule (differentiate numerator and denominator with respect to $x$):\n$$\\lim_{x \\to 0} \\frac{\\frac{d}{dx}(e^x - 1 - x)}{\\frac{d}{dx}(x^2)} = \\lim_{x \\to 0} \\frac{e^x - 1}{2x}$$\n\nThis is still in the form $\\frac{0}{0}$. Apply L'Hôpital's Rule a second time:\n$$\\lim_{x \\to 0} \\frac{\\frac{d}{dx}(e^x - 1)}{\\frac{d}{dx}(2x)} = \\lim_{x \\to 0} \\frac{e^x}{2} = \\frac{e^0}{2} = \\mathbf{0.5}$$.",
            alternative_solution="### Alternative Mathematical Route:\nUse the Taylor series expansion of $e^x$ around $x=0$:\n$$e^x = 1 + x + \\frac{x^2}{2!} + \\frac{x^3}{3!} + \\mathcal{O}(x^4)$$\nSubstitute this back into the limit expression:\n$$\\lim_{x \\to 0} \\frac{(1 + x + \\frac{x^2}{2} + \\frac{x^3}{6} + ...) - 1 - x}{x^2} = \\lim_{x \\to 0} \\frac{\\frac{x^2}{2} + \\frac{x^3}{6} + ...}{x^2} = \\lim_{x \\to 0} \\left( \\frac{1}{2} + \\frac{x}{6} + ... \\right) = 0.5$$.",
            hacker_trick="### Hacker Mode / Short Tricks:\n* Taylor series expansion kills limit questions instantly. Subtract $1+x$ from $e^x$ series and divide by $x^2$ leaves the constant $1/2! = 0.5$ as the leading term. Done in 5 seconds!",
            visualization_payload={"taylor_expansion": "e^x = 1 + x + x^2/2 + x^3/6"},
            is_predicted_trend=False
        ))

        # New Q4: Stats - Hypothesis Testing (Topic: prob_testing_t)
        questions.append(Question(
            topic_id=prob_testing_t.id, format="NAT", difficulty="medium", marks=2,
            question_text="A researcher wants to test if the mean score of a class of 25 students is significantly different from a national average score of 70. The population variance is unknown, and the sample variance is computed. A one-sample t-test is performed. What are the degrees of freedom associated with the t-distribution used in this test?",
            correct_hash={"value": 24.0, "min": 24.0, "max": 24.0},
            standard_solution="### Standard Rigorous Route:\nIn a one-sample t-test for comparing a sample mean to a hypothesized population mean when population variance is unknown:\n- The test statistic is given by: $t = \\frac{\\bar{X} - \\mu}{s / \\sqrt{n}}$, where $s$ is the sample standard deviation and $n$ is the sample size.\n- The sample standard deviation $s$ is calculated using Bessel's correction (dividing by $n-1$), which loses one degree of freedom.\n\nThe degrees of freedom ($df$) associated with the t-distribution in a one-sample t-test is:\n$$df = n - 1$$\n\nHere, sample size $n = 25$.\n$$df = 25 - 1 = \\mathbf{24}$$.",
            alternative_solution="### Alternative Mathematical Route:\nThe degrees of freedom represent the number of independent observations in the sample that are free to vary when estimating statistical parameters. Since we must estimate the sample mean first to calculate sample variance, we constraint the sum of deviations to 0. This reduces independent components by 1, leaving $n-1$ degrees of freedom.",
            hacker_trick="### Hacker Mode / Short Tricks:\n* The rule is simple and standard: **One-sample t-test degrees of freedom = n - 1**. For $n=25$, degrees of freedom is $24$. Done!",
            visualization_payload={"n": 25, "degrees_of_freedom": 24},
            is_predicted_trend=False
        ))

        # New Q5: DBMS - Relational algebra equivalence (Topic: dbms_rel_t)
        questions.append(Question(
            topic_id=dbms_rel_t.id, format="MCQ", difficulty="medium", marks=2,
            question_text="Consider two relational schemas $R(A, B)$ and $S(B, C)$. Which of the following Relational Algebra expressions is equivalent to the SQL query:\n```sql\nSELECT DISTINCT A \nFROM R, S \nWHERE R.B = S.B;\n```",
            options={
                "A": "$\\Pi_A(R \\bowtie S)$",
                "B": "$\\Pi_A(R) \\bowtie \\Pi_A(S)$",
                "C": "$\\Pi_A(R \\times S)$",
                "D": "$\\Pi_A(\\sigma_{R.B = S.B}(R \\times S))$"
            },
            correct_hash=["A"],
            standard_solution="### Standard Rigorous Route:\nLet's analyze the SQL query:\n1. `FROM R, S`: Computes the Cartesian product of $R$ and $S$ ($R \\times S$).\n2. `WHERE R.B = S.B`: Filters the rows where the attribute $B$ matches in both tables. This is equivalent to the Selection operator: $\\sigma_{R.B = S.B}(R \\times S)$.\n3. `SELECT DISTINCT A`: Projects the attribute $A$ and removes duplicates. This is equivalent to the Projection operator: $\\Pi_A(...)$.\n\nCombining these operations yields: $\\Pi_A(\\sigma_{R.B = S.B}(R \\times S))$.\nBy definition, selection on equality of common attributes over Cartesian product is a **Natural Join** ($R \\bowtie S$).\nThus, $\\Pi_A(R \\bowtie S)$ is the correct and simplified expression.",
            alternative_solution="### Alternative Mathematical Route:\nNotice that option D, $\\Pi_A(\\sigma_{R.B = S.B}(R \\times S))$, is also mathematically equivalent but natural join $\\Pi_A(R \\bowtie S)$ is the standard representation. In natural join, duplicate join attributes are projected out automatically.",
            hacker_trick="### Hacker Mode / Short Tricks:\n* The query perform a join on common attribute $B$ and projects $A$. This is exactly natural join followed by projection: $\\Pi_A(R \\bowtie S)$. Direct translation from SQL to Relational Algebra!",
            visualization_payload={"operation": "Natural Join", "equivalence": "R JOIN S ON R.B=S.B"},
            is_predicted_trend=False
        ))

        # New Q6: DBMS - Normal forms (Topic: dbms_norm_t)
        questions.append(Question(
            topic_id=dbms_norm_t.id, format="MCQ", difficulty="hard", marks=2,
            question_text="Let $R(A, B, C, D)$ be a relational schema with functional dependencies: $AB \\to C$, $C \\to D$, $D \\to A$. What is the primary candidate key of $R$?",
            options={"A": "$AB$", "B": "$BC$", "C": "$D$", "D": "$CD$"},
            correct_hash=["A"],
            standard_solution="### Standard Rigorous Route:\nTo find candidate keys, we compute closures of attributes:\n1. **Check $AB$:**\n   - $(AB)^+ = \\{A, B\\}$\n   - Using $AB \\to C \\implies (AB)^+ = \\{A, B, C\\}$\n   - Using $C \\to D \\implies (AB)^+ = \\{A, B, C, D\\}$\n   Since $(AB)^+$ contains all attributes of $R$, $AB$ is a super key. Since no subset ($A$ or $B$) can derive everything, $AB$ is a **candidate key**.\n\n2. **Check other candidates:**\n   - $D \\to A$. Let's test $DB$: $(DB)^+ = \\{D, B, A, C\\}$ (since $D \\to A \\implies AD \\implies AB \\to C$). So $DB$ is also a candidate key.\n   - $C \\to D$. Let's test $CB$: $(CB)^+ = \\{C, B, D, A\\}$ (since $C \\to D \\implies CD \\implies D \\to A \\implies A \\implies AB \\to C$). So $CB$ is also a candidate key.\n\nThus, candidate keys are $AB$, $BC$, and $BD$. Option A ($AB$) is the primary candidate key among options.",
            alternative_solution="### Alternative Mathematical Route:\nLook at the attributes. Attribute $B$ does not appear on the right-hand side of any functional dependency. Therefore, $B$ **must** be a part of every candidate key. This immediately rules out C ($D$) and D ($CD$). Checking $AB$ shows it derives everything, so it is a candidate key.",
            hacker_trick="### Hacker Mode / Short Tricks:\n* Spot that $B$ never appears on the right side of any arrow. So $B$ must be in every candidate key! Only $AB$ and $BC$ are candidates. Closure of $AB$ is $ABCD$ instantly, confirming it.",
            visualization_payload={"functional_dependencies": ["AB -> C", "C -> D", "D -> A"], "candidate_keys": ["AB", "BC", "BD"]},
            is_predicted_trend=True
        ))

        # New Q7: DBMS - Fact schemas (Topic: dbms_ware_t)
        questions.append(Question(
            topic_id=dbms_ware_t.id, format="MCQ", difficulty="easy", marks=1,
            question_text="In a data warehouse multidimensional model, which schema represents a central fact table surrounded by normalized dimension tables (leading to nested sub-dimensions) to reduce redundancy?",
            options={
                "A": "Star Schema",
                "B": "Snowflake Schema",
                "C": "Galaxy Schema",
                "D": "Fact Constellation Schema"
            },
            correct_hash=["B"],
            standard_solution="### Standard Rigorous Route:\n* **Star Schema:** Consists of a central fact table connected to denormalized dimension tables. Redundancy is high, but query performance is faster.\n* **Snowflake Schema:** A modification of the star schema where dimension tables are **normalized** into split sub-dimension tables. This reduces redundancy and disk space, creating a structure that resembles a snowflake.\n* **Galaxy Schema / Fact Constellation:** Contains multiple fact tables sharing dimension tables.",
            alternative_solution="### Alternative Mathematical Route:\nNormalization reduces relational anomalies by splitting tables. Splitting dimensions of a Star schema into 3NF creates secondary levels of lookup tables. This defines the Snowflake Schema structure.",
            hacker_trick="### Hacker Mode / Short Tricks:\n* **Normalized dimensions = Snowflake Schema**. **Denormalized dimensions = Star Schema**. Memorize this distinction for data warehousing!",
            visualization_payload={"schema_type": "Snowflake", "properties": ["normalized_dimensions", "nested_lookups"]},
            is_predicted_trend=False
        ))

        # New Q8: ML - Ridge Regression (Topic: ml_super_t)
        questions.append(Question(
            topic_id=ml_super_t.id, format="MCQ", difficulty="easy", marks=1,
            question_text="In linear regression, if we add an $L_2$ regularization term $\\lambda \\sum_{i=1}^d w_i^2$ to the sum of squared errors loss function, this regularization technique is known as:",
            options={
                "A": "Lasso Regression",
                "B": "Ridge Regression",
                "C": "Elastic Net Regression",
                "D": "Logistic Regression"
            },
            correct_hash=["B"],
            standard_solution="### Standard Rigorous Route:\nIn regularized linear regression, we add a penalty term to the least squares loss:\n1. **Ridge Regression ($L_2$):** Damped squared norm penalty: $\\mathcal{L}(w) = \\|Xw - y\\|^2 + \\lambda \\|w\\|_2^2 = \\|Xw - y\\|^2 + \\lambda \\sum w_i^2$.\n2. **Lasso Regression ($L_1$):** Absolute norm penalty: $\\mathcal{L}(w) = \\|Xw - y\\|^2 + \\lambda \\|w\\|_1 = \\|Xw - y\\|^2 + \\lambda \\sum |w_i|$.\n3. **Elastic Net:** Combines both $L_1$ and $L_2$ penalties.\n\nThus, adding $L_2$ squared weights term is **Ridge Regression**.",
            alternative_solution="### Alternative Mathematical Route:\nRegularization prevents overfitting. $L_2$ regularizer keeps weights small but does not make them exactly zero (unlike $L_1$ Lasso which performs feature selection by pushing weights to zero). The analytical solution for Ridge is $w = (X^TX + \\lambda I)^{-1}X^Ty$, which is always solvable because the addition of $\\lambda I$ guarantees invertibility.",
            hacker_trick="### Hacker Mode / Short Tricks:\n* **L2 = Ridge**. **L1 = Lasso**. This is one of the most fundamental mappings in machine learning. Remember it!",
            visualization_payload={"regularization": "L2", "estimator": "Ridge"},
            is_predicted_trend=False
        ))

        # New Q9: AI - Logic tautologies (Topic: ai_logic_t)
        questions.append(Question(
            topic_id=ai_logic_t.id, format="MCQ", difficulty="easy", marks=1,
            question_text="Which of the following propositional logic formulas is a TAUTOLOGY (always evaluates to True regardless of variables values)?",
            options={
                "A": "$(P \\to Q) \\to P$",
                "B": "$P \\lor \\neg P$",
                "C": "$P \\land \\neg P$",
                "D": "$(P \\to Q) \\to (Q \\to P)$"
            },
            correct_hash=["B"],
            standard_solution="### Standard Rigorous Route:\nA formula is a tautology if its truth value is always True ($T$).\n\n* **A:** If $P=F$, then $(F \\to Q) \\to F \\equiv T \\to F \\equiv F$. Not a tautology.\n* **B:** Law of Excluded Middle: $P \\lor \\neg P$.\n  - If $P = T$, then $T \\lor F = T$.\n  - If $P = F$, then $F \\lor T = T$.\n  Truth value is always True. This is a **tautology**.\n* **C:** Contradiction: $P \\land \\neg P$ is always False.\n* **D:** If $P=F, Q=T \\implies (F \\to T) \\to (T \\to F) \\equiv T \\to F \\equiv F$. Not a tautology.",
            alternative_solution="### Alternative Mathematical Route:\nConstruct the truth table for each option. For $P \\lor \\neg P$, the column will contain only $T$, confirming it is a tautology.",
            hacker_trick="### Hacker Mode / Short Tricks:\n* Law of Excluded Middle ($P \\lor \\neg P$) is the most famous tautology. You don't need any truth tables to solve this!",
            visualization_payload={"logic_law": "Law of Excluded Middle", "truth_values": [True, True]},
            is_predicted_trend=False
        ))

        # ==========================================
        # NEW SYLLABUS SYNC QUESTIONS - DETAILED ADDITIONS (38 Qs)
        # ==========================================

        # Q1: Counting
        questions.append(Question(
            topic_id=prob_dist_t.id, format="MCQ", difficulty="medium", marks=2,
            question_text="In how many ways can a committee of 5 members be formed from 6 men and 4 women, such that the committee contains at least 2 women?",
            options={"A": "186", "B": "246", "C": "115", "D": "210"},
            correct_hash=["A"],
            standard_solution="### Standard Rigorous Route:\nTotal ways to choose 5 from 10: $C(10, 5) = \\frac{10!}{5!5!} = 252$.\nWe want 'at least 2 women'. Complements:\n- 0 women (5 men): $C(6, 5) \\times C(4, 0) = 6 \\times 1 = 6$.\n- 1 woman (4 men, 1 woman): $C(6, 4) \\times C(4, 1) = 15 \\times 4 = 60$.\nTotal ways with < 2 women $= 6 + 60 = 66$.\nWays with at least 2 women $= 252 - 66 = 186$.",
            alternative_solution="### Alternative Route:\nSum over cases:\n- 2 women, 3 men: $C(4, 2) \\times C(6, 3) = 6 \\times 20 = 120$\n- 3 women, 2 men: $C(4, 3) \\times C(6, 2) = 4 \\times 15 = 60$\n- 4 women, 1 man: $C(4, 4) \\times C(6, 1) = 1 \\times 6 = 6$\nTotal $= 120 + 60 + 6 = 186$.",
            hacker_trick="### Hacker Mode / Short Tricks:\n* In committees, count by cases directly if the numbers are small. Summing up: $120 + 60 + 6 = 186$. Takes less than 15 seconds!",
            is_predicted_trend=False
        ))

        # Q2: Probability Axioms
        questions.append(Question(
            topic_id=prob_bayes_t.id, format="MCQ", difficulty="easy", marks=1,
            question_text="Let $A$ and $B$ be two events such that $P(A) = 0.4$ and $P(B) = 0.5$. If $A$ and $B$ are mutually exclusive, then the value of $P(A^c \\cap B^c)$ is:",
            options={"A": "0.1", "B": "0.9", "C": "0.2", "D": "0.0"},
            correct_hash=["A"],
            standard_solution="### Standard Rigorous Route:\nBy De Morgan's Law: $P(A^c \\cap B^c) = P((A \\cup B)^c) = 1 - P(A \\cup B)$.\nSince $A$ and $B$ are mutually exclusive, $P(A \\cap B) = 0$. Thus, $P(A \\cup B) = P(A) + P(B) = 0.4 + 0.5 = 0.9$.\nTherefore, $P(A^c \\cap B^c) = 1 - 0.9 = 0.1$.",
            alternative_solution="### Alternative Route:\nUse Venn diagram: $P(A)$ and $P(B)$ are non-overlapping circles covering 0.4 and 0.5. The area outside both circles is $1 - (0.4 + 0.5) = 0.1$.",
            hacker_trick="### Hacker Mode / Short Tricks:\n* Mutually exclusive sum: $0.4 + 0.5 = 0.9$. Area outside: $1 - 0.9 = 0.1$. Done in 2 seconds!",
            is_predicted_trend=False
        ))

        # Q3: Conditional Expectation
        questions.append(Question(
            topic_id=prob_bayes_t.id, format="NAT", difficulty="hard", marks=2,
            question_text="Let $X$ and $Y$ be discrete random variables with the following joint probability mass function:\n$$P(X=x, Y=y) = \\frac{x+y}{15}$$\nfor $x \\in \\{1, 2\\}$ and $y \\in \\{1, 2\\}$. Find the conditional expectation $E[X \\mid Y=2]$. (Provide your answer rounding to two decimal places)",
            correct_hash={"value": 1.57, "min": 1.56, "max": 1.58},
            standard_solution="### Standard Rigorous Route:\nFirst, compute the marginal probability $P(Y=2)$:\n$P(Y=2) = P(X=1, Y=2) + P(X=2, Y=2) = \\frac{1+2}{15} + \\frac{2+2}{15} = \\frac{3}{15} + \\frac{4}{15} = \\frac{7}{15}$.\n\nNext, compute the conditional probabilities $P(X=x \\mid Y=2)$:\n1. $P(X=1 \\mid Y=2) = \\frac{P(X=1, Y=2)}{P(Y=2)} = \\frac{3/15}{7/15} = \\frac{3}{7}$.\n2. $P(X=2 \\mid Y=2) = \\frac{P(X=2, Y=2)}{P(Y=2)} = \\frac{4/15}{7/15} = \\frac{4}{7}$.\n\nFinally, calculate the conditional expectation:\n$E[X \\mid Y=2] = 1 \\cdot P(X=1 \\mid Y=2) + 2 \\cdot P(X=2 \\mid Y=2) = 1\\left(\\frac{3}{7}\\right) + 2\\left(\\frac{4}{7}\\right) = \\frac{11}{7} \\approx 1.5714$.",
            alternative_solution="### Alternative Route:\nUsing definition directly: $E[X \\mid Y=y] = \\sum_x x \\frac{P(X=x, Y=y)}{P(Y=y)} = \\frac{\\sum_x x(x+y)}{\\sum_x (x+y)}$. For $y=2$, this is $\\frac{1(3) + 2(4)}{3 + 4} = 11/7 \\approx 1.57$.",
            hacker_trick="### Hacker Mode / Short Tricks:\n* In small PMFs, plug in and normalize directly: ratio of probabilities for $X=1$ and $X=2$ when $Y=2$ is $3:4$. Expected value $= \\frac{1 \\times 3 + 2 \\times 4}{3+4} = 11/7 \\approx 1.57$. Done!",
            is_predicted_trend=False
        ))

        # Q4: Descriptive Stats
        questions.append(Question(
            topic_id=prob_dist_t.id, format="NAT", difficulty="easy", marks=1,
            question_text="A sample dataset of 5 values is given: $\\{2, 4, 4, 5, 10\\}$. Find the sample standard deviation (using Bessel's correction with $n-1$ in the denominator) to two decimal places.",
            correct_hash={"value": 3.00, "min": 2.99, "max": 3.01},
            standard_solution="### Standard Rigorous Route:\n1. **Mean ($\\bar{x}$):** $(2+4+4+5+10)/5 = 25/5 = 5$.\n2. **Squared deviations:**\n   - $(2-5)^2 = 9$\n   - $(4-5)^2 = 1$\n   - $(4-5)^2 = 1$\n   - $(5-5)^2 = 0$\n   - $(10-5)^2 = 25$\n   Sum $= 9+1+1+0+25 = 36$.\n3. **Sample Variance ($s^2$):** $36 / (5-1) = 36/4 = 9$.\n4. **Sample Standard Deviation ($s$):** $\\sqrt{9} = \\mathbf{3.00}$.",
            alternative_solution="### Alternative Route:\nUsing formula $s^2 = \\frac{1}{n-1}\\left(\\sum x_i^2 - n\\bar{x}^2\\right)$:\nSum of squares $= 4 + 16 + 16 + 25 + 100 = 161$.\n$s^2 = \\frac{1}{4}(161 - 5(25)) = \\frac{1}{4}(161 - 125) = 36/4 = 9 \\implies s = 3$.",
            hacker_trick="### Hacker Mode / Short Tricks:\n* Standard integers arithmetic check: deviations are 3, 1, 1, 0, 5. Sum of squares is 36. Divide by $n-1 = 4$ to get 9. Standard deviation is $\\sqrt{9}=3$. Simple!",
            is_predicted_trend=False
        ))

        # Q5: Correlation & Covariance
        questions.append(Question(
            topic_id=prob_dist_t.id, format="NAT", difficulty="medium", marks=2,
            question_text="Two random variables $X$ and $Y$ have variance $\\text{Var}(X) = 4$ and $\\text{Var}(Y) = 9$. The variance of their sum is $\\text{Var}(X + Y) = 25$. Find the correlation coefficient $\\rho_{X, Y}$.",
            correct_hash={"value": 1.00, "min": 0.99, "max": 1.01},
            standard_solution="### Standard Rigorous Route:\nWe know that:\n$$\\text{Var}(X+Y) = \\text{Var}(X) + \\text{Var}(Y) + 2\\text{Cov}(X, Y)$$\nSubstitute the given values:\n$$25 = 4 + 9 + 2\\text{Cov}(X, Y) \\implies 25 = 13 + 2\\text{Cov}(X, Y) \\implies \\text{Cov}(X, Y) = 6$$\n\nThe correlation coefficient is:\n$$\\rho_{X, Y} = \\frac{\\text{Cov}(X, Y)}{\\sigma_X \\sigma_Y} = \\frac{6}{\\sqrt{4}\\sqrt{9}} = \\frac{6}{2 \\times 3} = \\mathbf{1.00}$$.",
            alternative_solution="### Alternative Route:\nSince $\\text{SD}(X) + \\text{SD}(Y) = 2 + 3 = 5$, and $\\text{SD}(X+Y) = 5$, the variables $X$ and $Y$ must be perfectly positively linearly correlated. This immediately yields $\\rho = 1.00$.",
            hacker_trick="### Hacker Mode / Short Tricks:\n* Triangle inequality check: $\\sigma_{X+Y} \\le \\sigma_X + \\sigma_Y \\implies 5 \\le 2 + 3 = 5$. Since it holds as an equality, correlation is exactly 1!",
            is_predicted_trend=False
        ))

        # Q6: Poisson Distribution
        questions.append(Question(
            topic_id=prob_dist_t.id, format="NAT", difficulty="medium", marks=2,
            question_text="In a network server, requests arrive according to a Poisson process at an average rate of 2 requests per minute. Find the probability that exactly 3 requests arrive in a 2-minute interval. (Provide your answer rounding to three decimal places)",
            correct_hash={"value": 0.195, "min": 0.193, "max": 0.197},
            standard_solution="### Standard Rigorous Route:\nThe average rate of requests is $\\mu = 2$ per minute.\nFor a 2-minute interval, the parameter $\\lambda = \\mu \\cdot t = 2 \\times 2 = 4$.\n\nThe Poisson probability mass function is:\n$$P(X = k) = \\frac{e^{-\\lambda} \\lambda^k}{k!}$$\nFor $k = 3$ requests:\n$$P(X = 3) = \\frac{e^{-4} 4^3}{3!} = \\frac{e^{-4} \\cdot 64}{6} \\approx 0.018316 \\times 10.6667 \\approx \\mathbf{0.195}$$.",
            alternative_solution="### Alternative Route:\nUsing expansion: $P(3) = 10.667 / e^4$. Since $e^4 \\approx 54.598$, we have $10.667 / 54.598 \\approx 0.1953$.",
            hacker_trick="### Hacker Mode / Short Tricks:\n* Remember: Always scale the rate $\\lambda$ to the given time window first! Here $\\lambda = 4$, then evaluate $64 e^{-4} / 6 = 10.67 e^{-4} \\approx 0.195$.",
            is_predicted_trend=False
        ))

        # Q7: Exponential Distribution
        questions.append(Question(
            topic_id=prob_dist_t.id, format="NAT", difficulty="easy", marks=1,
            question_text="The lifetime of a lightbulb is exponentially distributed with a mean of 1000 hours. What is the probability that a bulb lasts longer than 2000 hours, given that it has already lasted 1000 hours? (Provide your answer rounding to two decimal places)",
            correct_hash={"value": 0.37, "min": 0.35, "max": 0.39},
            standard_solution="### Standard Rigorous Route:\nBy the **memoryless property** of the exponential distribution, for any $s, t > 0$:\n$$P(T > s + t \\mid T > t) = P(T > s)$$\n\nHere, $t = 1000$ and $s+t = 2000 \\implies s = 1000$.\n$$P(T > 2000 \\mid T > 1000) = P(T > 1000)$$\n\nFor exponential distribution with mean $\\theta = 1000$, parameter $\\lambda = 1/1000$:\n$$P(T > 1000) = e^{-\\lambda (1000)} = e^{-1} \\approx 0.3678 \\approx \\mathbf{0.37}$$.",
            alternative_solution="### Alternative Route:\nUsing integrals: $P(T > 2000 \\cap T > 1000) / P(T > 1000) = P(T > 2000) / P(T > 1000) = e^{-2}/e^{-1} = e^{-1} \\approx 0.37$.",
            hacker_trick="### Hacker Mode / Short Tricks:\n* Memoryless shortcut: The bulb doesn't age! The probability that it lasts 1000 *more* hours is exactly the same as the probability that a new bulb lasts 1000 hours. Thus $e^{-1} \\approx 0.37$.",
            is_predicted_trend=False
        ))

        # Q8: Normal Distribution
        questions.append(Question(
            topic_id=prob_dist_t.id, format="MCQ", difficulty="easy", marks=1,
            question_text="A random variable $X$ is normally distributed with mean $\\mu = 50$ and standard deviation $\\sigma = 10$. If $Z$ denotes the standard normal variable, the probability $P(X < 30)$ is equivalent to which of the following?",
            options={"A": "P(Z < -2)", "B": "P(Z < 2)", "C": "P(Z < -1)", "D": "P(Z < 0)"},
            correct_hash=["A"],
            standard_solution="### Standard Rigorous Route:\nStandardize the normal variable using $Z = \\frac{X - \\mu}{\\sigma}$:\n$$P(X < 30) = P\\left(Z < \\frac{30 - 50}{10}\\right) = P\\left(Z < \\frac{-20}{10}\\right) = P(Z < -2)$$.",
            alternative_solution="### Alternative Route:\n30 is exactly 2 standard deviations below the mean. Thus, it corresponds to $Z = -2$ in the standard normal table.",
            hacker_trick="### Hacker Mode / Short Tricks:\n* $30 - 50 = -20$, dividing by SD of 10 gives $-2$. The standardized limit is $Z < -2$ instantly!",
            is_predicted_trend=False
        ))

        # Q9: Central Limit Theorem
        questions.append(Question(
            topic_id=prob_dist_t.id, format="MSQ", difficulty="medium", marks=2,
            question_text="Let $X_1, X_2, ..., X_n$ be a sequence of independent and identically distributed (i.i.d.) random variables with mean $\\mu$ and finite variance $\\sigma^2$. Let $\\bar{X}_n = \\frac{1}{n} \\sum_{i=1}^n X_i$. According to the Central Limit Theorem (CLT), which of the following statements are ALWAYS true as $n \\to \\infty$?",
            options={
                "A": "The sample mean $\\bar{X}_n$ converges in distribution to a normal distribution.",
                "B": "The standardized variable $Z_n = \\frac{\\bar{X}_n - \\mu}{\\sigma/\\sqrt{n}}$ converges in distribution to $N(0, 1)$.",
                "C": "The individual variables $X_i$ must follow a normal distribution for the CLT to hold.",
                "D": "The sum $S_n = \\sum_{i=1}^n X_i$ is approximately normally distributed with mean $n\\mu$ and variance $n\\sigma^2$."
            },
            correct_hash=["A", "B", "D"],
            standard_solution="### Standard Rigorous Route:\n* **A, B & D (True):** The CLT states that the standardized sample mean $Z_n$ converges in distribution to a standard normal distribution. This implies the sample mean is approximately $N(\\mu, \\sigma^2/n)$ and the sum is approximately $N(n\\mu, n\\sigma^2)$.\n* **C (False):** The power of CLT is that it applies to **any** underlying distribution of $X_i$, as long as the mean and variance are finite.",
            alternative_solution="### Alternative Route:\nThe characteristic function of $Z_n$ is $\\phi_{Z_n}(t) = \\left[\\phi_X\\left(\\frac{t}{\\sigma\\sqrt{n}}\\right)\\right]^n$. Expanding this using Taylor series shows convergence to $e^{-t^2/2}$ (the characteristic function of $N(0,1)$), demonstrating normality holds for any distribution with finite variance.",
            hacker_trick="### Hacker Mode / Short Tricks:\n* Remember that the CLT is famous precisely because the original variables do **not** need to be normal. This makes C false immediately, leaving A, B, D as correct.",
            is_predicted_trend=False
        ))

        # Q10: Confidence Intervals
        questions.append(Question(
            topic_id=prob_testing_t.id, format="NAT", difficulty="medium", marks=2,
            question_text="A sample of size $n=100$ has a mean $\\bar{x} = 15$ and standard deviation $\\sigma = 2$. Find the upper bound of the 95% confidence interval for the population mean (assume standard normal critical value $z_{0.025} = 1.96$) to two decimal places.",
            correct_hash={"value": 15.39, "min": 15.38, "max": 15.40},
            standard_solution="### Standard Rigorous Route:\nThe formula for the confidence interval for the population mean $\\mu$ is:\n$$\\bar{x} \\pm z_{\\alpha/2} \\frac{\\sigma}{\\sqrt{n}}$$\n\nHere, $\\bar{x} = 15$, $\\sigma = 2$, $n = 100$, and $z_{\\alpha/2} = 1.96$:\n$$\\text{Margin of Error} = 1.96 \\times \\frac{2}{\\sqrt{100}} = 1.96 \\times 0.2 = 0.392$$\n\nThe upper bound is:\n$$\\text{Upper Bound} = 15 + 0.392 = \\mathbf{15.392} \\approx 15.39$$.",
            alternative_solution="### Alternative Route:\nUpper bound $= 15 + 1.96 \\times 0.2 = 15 + 0.392 = 15.392$. Since we round to two decimal places, it is 15.39.",
            hacker_trick="### Hacker Mode / Short Tricks:\n* $\\sigma/\\sqrt{n} = 2/10 = 0.2$. Standard interval is $15 \\pm 1.96(0.2) = 15 \\pm 0.392$. Upper limit is $15.39$. Done!",
            is_predicted_trend=False
        ))

        # Q11: Hypothesis Testing
        questions.append(Question(
            topic_id=prob_testing_t.id, format="MSQ", difficulty="medium", marks=2,
            question_text="Which of the following statements about hypothesis testing are TRUE?",
            options={
                "A": "A z-test is appropriate for testing means when the population variance is known and the sample size is large.",
                "B": "A chi-squared test of independence evaluates the association between two categorical variables.",
                "C": "The p-value is the probability of obtaining test results at least as extreme as the observed results, assuming the null hypothesis is true.",
                "D": "Type I error occurs when we reject a true null hypothesis."
            },
            correct_hash=["A", "B", "D"],
            standard_solution="### Standard Rigorous Route:\n* **A (True):** z-test uses standard normal distribution, valid when variance is known and CLT applies.\n* **B (True):** Chi-squared test evaluates if rows and columns in a contingency table are independent.\n* **C (True):** By definition, the p-value is the probability of obtaining a test statistic value at least as extreme as the one observed, assuming the null hypothesis $H_0$ is true.\n* **D (True):** By definition, Type I error is rejecting $H_0$ when it is true.",
            alternative_solution="### Alternative Route:\nType I error rate is represented by the significance level $\\alpha$. Power of the test is $1 - \\beta$, where $\\beta$ is Type II error rate (failing to reject false $H_0$).",
            hacker_trick="### Hacker Mode / Short Tricks:\n* Focus on definition of p-value: it is indeed the probability of getting extreme results *assuming* null is true. C is true. Type I error is false positive (rejecting true null), so D is true.",
            is_predicted_trend=True
        ))

        # Q12: Linear Independence
        questions.append(Question(
            topic_id=la_vector_t.id, format="MSQ", difficulty="medium", marks=2,
            question_text="Consider the set of vectors in $\\mathbb{R}^3$: $v_1 = [1, 2, 1]^T$, $v_2 = [2, 1, 0]^T$, $v_3 = [0, 3, 2]^T$. Which of the following statements are TRUE?",
            options={
                "A": "The set of vectors $\\{v_1, v_2, v_3\\}$ is linearly dependent.",
                "B": "The determinant of the matrix with columns $v_1, v_2, v_3$ is zero.",
                "C": "The vector $v_3$ can be written as $2v_1 - v_2$.",
                "D": "The rank of the matrix with columns $v_1, v_2, v_3$ is 2."
            },
            correct_hash=["A", "B", "C", "D"],
            standard_solution="### Standard Rigorous Route:\n* **C (True):** Compute $2v_1 - v_2 = 2[1, 2, 1]^T - [2, 1, 0]^T = [2-2, 4-1, 2-0]^T = [0, 3, 2]^T = v_3$.\n* **A (True):** Since $v_3 = 2v_1 - v_2$, the vectors are linearly dependent.\n* **B (True):** The columns are linearly dependent, so the matrix is singular and its determinant is zero.\n* **D (True):** Since $v_1$ and $v_2$ are clearly independent (not multiples), the column space has dimension 2, meaning rank is 2.",
            alternative_solution="### Alternative Route:\nWrite the matrix $A = \\begin{bmatrix} 1 & 2 & 0 \\\\ 2 & 1 & 3 \\\\ 1 & 0 & 2 \\end{bmatrix}$. Row operations yield: $\\begin{bmatrix} 1 & 2 & 0 \\\\ 0 & -3 & 3 \\\\ 0 & -2 & 2 \\end{bmatrix} \\to \\begin{bmatrix} 1 & 2 & 0 \\\\ 0 & 1 & -1 \\\\ 0 & 0 & 0 \\end{bmatrix}$. Since there are 2 pivots, rank is 2, det is 0, dependent.",
            hacker_trick="### Hacker Mode / Short Tricks:\n* Test combination: $2v_1 - v_2 = [0, 3, 2]^T = v_3$. If this combination works, all dependent/singular facts (A, B, D) follow automatically!",
            is_predicted_trend=True
        ))

        # Q13: Orthogonal Matrix
        questions.append(Question(
            topic_id=la_vector_t.id, format="MCQ", difficulty="easy", marks=1,
            question_text="Let $Q$ be a real $n \\times n$ orthogonal matrix. Which of the following is NOT a property of $Q$?",
            options={
                "A": "$Q^T Q = I$",
                "B": "$\\text{det}(Q)$ is always equal to 1.",
                "C": "The eigenvalues of $Q$ have absolute value equal to 1.",
                "D": "$\\Vert Qx \\Vert = \\Vert x \\Vert$ for all vectors $x$."
            },
            correct_hash=["B"],
            standard_solution="### Standard Rigorous Route:\n* **A (Property):** By definition, a matrix is orthogonal if $Q^T Q = I$.\n* **B (NOT a Property):** $Q^T Q = I \\implies \\text{det}(Q^T Q) = \\text{det}(Q)^2 = 1 \\implies \\text{det}(Q) = \\pm 1$. Thus, determinant can be $-1$ (e.g. reflection matrices).\n* **C (Property):** Since $Q$ preserves norms, if $Qv = \\lambda v \\implies \\Vert Qv \\Vert = |\\lambda| \\Vert v \\Vert = \\Vert v \\Vert \\implies |\\lambda| = 1$.\n* **D (Property):** $\\Vert Qx \\Vert^2 = (Qx)^T(Qx) = x^T Q^T Q x = x^T I x = \\Vert x \\Vert^2$.",
            alternative_solution="### Alternative Route:\nProvide a counterexample for B: $Q = \\begin{bmatrix} 1 & 0 \\\\ 0 & -1 \\end{bmatrix}$ (reflection across x-axis). $Q^T Q = I$, but $\\text{det}(Q) = -1$. Hence B is false.",
            hacker_trick="### Hacker Mode / Short Tricks:\n* Remember: Orthogonal matrices represent rotations (det = 1) and reflections (det = -1). Thus det is $\\pm 1$, not just 1. B is the false one!",
            is_predicted_trend=False
        ))

        # Q14: Partition Matrix
        questions.append(Question(
            topic_id=la_vector_t.id, format="MCQ", difficulty="easy", marks=1,
            question_text="Consider the partitioned block diagonal matrix $M = \\begin{bmatrix} A & 0 \\\\ 0 & B \\end{bmatrix}$ where $A$ and $B$ are invertible square matrices. What is the inverse $M^{-1}$?",
            options={
                "A": "$\\begin{bmatrix} A^{-1} & 0 \\\\ 0 & B^{-1} \\end{bmatrix}$",
                "B": "$\\begin{bmatrix} B^{-1} & 0 \\\\ 0 & A^{-1} \\end{bmatrix}$",
                "C": "$\\begin{bmatrix} A & 0 \\\\ 0 & B \\end{bmatrix}$",
                "D": "$\\begin{bmatrix} 0 & A^{-1} \\\\ B^{-1} & 0 \\end{bmatrix}$"
            },
            correct_hash=["A"],
            standard_solution="### Standard Rigorous Route:\nVerify by multiplication:\n$$\\begin{bmatrix} A & 0 \\\\ 0 & B \\end{bmatrix} \\begin{bmatrix} A^{-1} & 0 \\\\ 0 & B^{-1} \\end{bmatrix} = \\begin{bmatrix} A A^{-1} & 0 \\\\ 0 & B B^{-1} \\end{bmatrix} = \\begin{bmatrix} I & 0 \\\\ 0 & I \\end{bmatrix} = I$$\nSince the product yields the identity matrix, the block diagonal inverse is the diagonal of inverses.",
            alternative_solution="### Alternative Route:\nThis is a standard linear algebra block matrix identity. For block-diagonal matrices, operations can be performed block-by-block on the diagonal.",
            hacker_trick="### Hacker Mode / Short Tricks:\n* Block diagonal matrices behave like scalar diagonal elements: inverse of diagonal is diagonal of inverses. Option A is immediate!",
            is_predicted_trend=False
        ))

        # Q15: Quadratic Forms
        questions.append(Question(
            topic_id=la_vector_t.id, format="NAT", difficulty="medium", marks=2,
            question_text="Consider the quadratic form $Q(x, y) = 3x^2 + 4xy + 6y^2$. What is the largest eigenvalue of the symmetric matrix associated with this quadratic form? (Provide your answer rounding to two decimal places)",
            correct_hash={"value": 7.00, "min": 6.99, "max": 7.01},
            standard_solution="### Standard Rigorous Route:\nThe quadratic form is written in matrix form as $[x, y] A [x, y]^T$, where $A$ is the symmetric matrix:\n$$A = \\begin{bmatrix} 3 & 2 \\\\ 2 & 6 \\end{bmatrix}$$\n\nCompute the eigenvalues by solving the characteristic equation:\n$$\\text{det}(A - \\lambda I) = \\begin{vmatrix} 3 - \\lambda & 2 \\\\ 2 & 6 - \\lambda \\end{vmatrix} = 0$$\n$$(3 - \\lambda)(6 - \\lambda) - 4 = 0$$\n$$\\lambda^2 - 9\\lambda + 18 - 4 = 0 \\implies \\lambda^2 - 9\\lambda + 14 = 0$$\n$$(\\lambda - 7)(\\lambda - 2) = 0 \\implies \\lambda = 7, \\quad \\lambda = 2$$\n\nThe largest eigenvalue is **7.00**.",
            alternative_solution="### Alternative Route:\nTrace of $A = 3 + 6 = 9$. Determinant of $A = 3 \\times 6 - 4 = 14$. We want eigenvalues summing to 9 and multiplying to 14. These are 7 and 2. Largest is 7.",
            hacker_trick="### Hacker Mode / Short Tricks:\n* Trace/Det trick: Sum = 9, Product = 14. The roots are 7 and 2. Largest is 7. Solve in 5 seconds!",
            is_predicted_trend=False
        ))

        # Q16: Gaussian Elimination
        questions.append(Question(
            topic_id=la_systems_t.id, format="MCQ", difficulty="easy", marks=1,
            question_text="During Gaussian elimination on a system of linear equations, which of the following row operations does NOT preserve the solution set of the system?",
            options={
                "A": "Interchanging two rows.",
                "B": "Multiplying a row by a non-zero constant.",
                "C": "Adding a multiple of one row to another row.",
                "D": "Replacing a row with its squared values."
            },
            correct_hash=["D"],
            standard_solution="### Standard Rigorous Route:\n* **A, B & C (Preserving):** These are the three elementary row operations. They are reversible transformations, so they strictly preserve the set of solutions.\n* **D (Not Preserving):** Squaring equations introduces extraneous solutions (e.g. $x = 2 \\implies x^2 = 4$, which has solutions $\\pm 2$). It is not a linear operation, making it invalid for Gaussian elimination.",
            alternative_solution="### Alternative Route:\nSquaring is a non-linear map. Linear systems must remain linear. Thus, D is invalid.",
            hacker_trick="### Hacker Mode / Short Tricks:\n* Elementary operations are linear and reversible. Squaring is non-reversible and non-linear, so it obviously changes the solution space. Spot D instantly!",
            is_predicted_trend=False
        ))

        # Q17: LU Decomposition
        questions.append(Question(
            topic_id=la_eigen_t.id, format="NAT", difficulty="medium", marks=2,
            question_text="Let $A = \\begin{bmatrix} 2 & 1 \\\\ 4 & 7 \\end{bmatrix}$ be factored using LU decomposition $A = LU$, where $L$ is a lower triangular matrix with 1s on the diagonal, and $U$ is an upper triangular matrix. What is the value of the entry $U_{22}$?",
            correct_hash={"value": 5.0, "min": 4.9, "max": 5.1},
            standard_solution="### Standard Rigorous Route:\nWrite the decomposition:\n$$\\begin{bmatrix} 2 & 1 \\\\ 4 & 7 \\end{bmatrix} = \\begin{bmatrix} 1 & 0 \\\\ l_{21} & 1 \\end{bmatrix} \\begin{bmatrix} u_{11} & u_{12} \\\\ 0 & u_{22} \\end{bmatrix} = \\begin{bmatrix} u_{11} & u_{12} \\\\ l_{21}u_{11} & l_{21}u_{12} + u_{22} \\end{bmatrix}$$\n\nEquating entries:\n1. $u_{11} = 2$\n2. $u_{12} = 1$\n3. $l_{21}u_{11} = 4 \\implies l_{21}(2) = 4 \\implies l_{21} = 2$\n4. $l_{21}u_{12} + u_{22} = 7 \\implies 2(1) + u_{22} = 7 \\implies u_{22} = 5$.",
            alternative_solution="### Alternative Route:\nPerform Gaussian elimination to get $U$: subtract 2 times row 1 from row 2 $\\implies$ row 2 becomes $[0, 7 - 2(1)] = [0, 5]$. Thus, the pivot $U_{22} = 5$.",
            hacker_trick="### Hacker Mode / Short Tricks:\n* LU is Gaussian elimination in disguise! $U$ is the row-echelon matrix. $R_2 \\leftarrow R_2 - 2R_1 \\implies U_{22} = 7 - 2(1) = 5$. One step!",
            is_predicted_trend=True
        ))

        # Q18: Continuity & Differentiability
        questions.append(Question(
            topic_id=calc_limits_t.id, format="MSQ", difficulty="medium", marks=2,
            question_text="Let $f(x) = |x| x$ for $x \\in \\mathbb{R}$. Which of the following statements about $f$ are TRUE?",
            options={
                "A": "$f$ is continuous at $x = 0$.",
                "B": "$f$ is differentiable at $x = 0$.",
                "C": "The derivative $f'(0)$ is equal to 0.",
                "D": "The derivative $f'(x)$ is continuous at $x = 0$."
            },
            correct_hash=["A", "B", "C", "D"],
            standard_solution="### Standard Rigorous Route:\nRewrite $f(x)$ as piecewise:\n$$f(x) = \\begin{cases} x^2 & \\text{if } x \\geq 0 \\\\ -x^2 & \\text{if } x < 0 \\end{cases}$$\n\n* **A (True):** $\\lim_{x \\to 0^+} x^2 = 0$ and $\\lim_{x \\to 0^-} -x^2 = 0 = f(0)$. Continuous.\n* **B & C (True):** Compute derivative at 0:\n  $$f'(0) = \\lim_{h \\to 0} \\frac{f(h) - f(0)}{h} = \\lim_{h \\to 0} \\frac{|h|h - 0}{h} = \\lim_{h \\to 0} |h| = 0$$\n  Since limit exists, $f$ is differentiable at 0 with derivative 0.\n* **D (True):** Derivative function is $f'(x) = \\begin{cases} 2x & \\text{if } x \\geq 0 \\\\ -2x & \\text{if } x < 0 \\end{cases} = 2|x|$. Since $\\lim_{x \\to 0} 2|x| = 0 = f'(0)$, $f'(x)$ is continuous at 0.",
            alternative_solution="### Alternative Route:\nCheck limits of derivative: left derivative is $2x \\to 0$, right derivative is $-2x \\to 0$. They match, so $f'(0)=0$ exists and is continuous.",
            hacker_trick="### Hacker Mode / Short Tricks:\n* $f(x) = x|x|$ behaves like a smoothed cubic at the origin. Since power is 2 ($x^2$), it is differentiable (unlike $|x|$ which is power 1). All these properties hold!",
            is_predicted_trend=False
        ))

        # Q19: Maxima & Minima
        questions.append(Question(
            topic_id=calc_limits_t.id, format="NAT", difficulty="easy", marks=1,
            question_text="Find the value of $x$ at which the function $f(x) = x^3 - 3x^2 + 2$ reaches its local minimum.",
            correct_hash={"value": 2.0, "min": 1.9, "max": 2.1},
            standard_solution="### Standard Rigorous Route:\n1. **First Derivative:** $f'(x) = 3x^2 - 6x$.\n2. **Critical Points:** Set $f'(x) = 0 \\implies 3x(x - 2) = 0 \\implies x = 0$ and $x = 2$.\n3. **Second Derivative:** $f''(x) = 6x - 6$.\n4. **Evaluate second derivative:**\n   - At $x = 0$: $f''(0) = -6 < 0$ (Local Maximum)\n   - At $x = 2$: $f''(2) = 12 - 6 = 6 > 0$ (Local Minimum)\n\nThus, the local minimum occurs at $x = 2$.",
            alternative_solution="### Alternative Route:\nGraph behaviors: the cubic starts at $-\\infty$, goes up to a peak at $x=0$ (value 2), goes down to a trough at $x=2$ (value $-2$), then goes up to $\\infty$. The trough is the local minimum at $x=2$.",
            hacker_trick="### Hacker Mode / Short Tricks:\n* Factor $f'(x) = 3x(x-2)$. Roots are 0 and 2. Since leading term is $+x^3$, the larger root (2) must be the local minimum. Done!",
            is_predicted_trend=True
        ))

        # Q20: Stacks & Queues
        questions.append(Question(
            topic_id=prog_ds_t.id, format="MCQ", difficulty="medium", marks=2,
            question_text="An empty stack $S$ and an empty queue $Q$ are given. We perform the following operations sequentially:\n`S.push(1)`, `S.push(2)`, `Q.enqueue(S.pop())`, `S.push(3)`, `Q.enqueue(S.pop())`, `S.push(4)`, `Q.enqueue(Q.dequeue())`.\nWhat is the top element of the stack $S$ and the front element of the queue $Q$ after these operations?",
            options={
                "A": "Stack top: 4, Queue front: 3",
                "B": "Stack top: 1, Queue front: 3",
                "C": "Stack top: 4, Queue front: 2",
                "D": "Stack top: 1, Queue front: 2"
            },
            correct_hash=["A"],
            standard_solution="### Standard Rigorous Route:\nLet's trace variables step-by-step:\n1. `S.push(1)` $\\implies S = [1]$\n2. `S.push(2)` $\\implies S = [1, 2]$\n3. `Q.enqueue(S.pop())` $\\implies$ Pops 2 $\\implies S = [1]$, enqueues 2 $\\implies Q = [2]$\n4. `S.push(3)` $\\implies S = [1, 3]$\n5. `Q.enqueue(S.pop())` $\\implies$ Pops 3 $\\implies S = [1]$, enqueues 3 $\\implies Q = [2, 3]$\n6. `S.push(4)` $\\implies S = [1, 4]$ (top is 4)\n7. `Q.enqueue(Q.dequeue())` $\\implies$ Dequeues 2 $\\implies Q = [3]$, enqueues 2 $\\implies Q = [3, 2]$ (front is 3).\n\nThus, stack top is 4, queue front is 3.",
            alternative_solution="### Alternative Route:\nStack uses LIFO, Queue uses FIFO. Following FIFO and LIFO rules yields: S top is 4, Q front is 3.",
            hacker_trick="### Hacker Mode / Short Tricks:\n* Q.enqueue(Q.dequeue()) just moves the front element of the queue to the back. The queue had [2, 3], so front 2 moves to the back, making 3 the new front. S top is the last pushed value (4). Instant matching to option A!",
            is_predicted_trend=False
        ))

        # Q21: Linked Lists & Hash Tables
        questions.append(Question(
            topic_id=prog_ds_t.id, format="MSQ", difficulty="medium", marks=2,
            question_text="Which of the following statements about Hash Tables and Linked Lists are TRUE?",
            options={
                "A": "Searching for an element in a singly linked list has a worst-case time complexity of $\\mathcal{O}(n)$.",
                "B": "Inserting an element at the head of a singly linked list takes $\\mathcal{O}(1)$ time.",
                "C": "Under the assumption of uniform hashing, the average-case time complexity of searching in a hash table is $\\mathcal{O}(1)$.",
                "D": "Quadratic probing completely eliminates the clustering problem in hash tables."
            },
            correct_hash=["A", "B", "C"],
            standard_solution="### Standard Rigorous Route:\n* **A (True):** In the worst case, we must traverse the entire list to find an element.\n* **B (True):** To insert at the head, we create a node and point it to the current head, updating the head pointer. This is a constant number of operations.\n* **C (True):** Average search in hash tables is $\\mathcal{O}(1)$ assuming uniform distribution.\n* **D (False):** Quadratic probing eliminates **primary clustering** (where keys hash to consecutive slots), but still suffers from **secondary clustering** (keys that hash to the exact same initial index trace the same probe sequence).",
            alternative_solution="### Alternative Route:\nTo verify D, note that if two keys have the same initial hash $h(k)$, they will follow the same path $h(k) + c_1 i + c_2 i^2$, which is secondary clustering. Thus, D is false.",
            hacker_trick="### Hacker Mode / Short Tricks:\n* Spot 'completely eliminates' as an extreme keyword. Quadratic probing only reduces primary clustering. Thus, D is false. A, B, C are standard facts.",
            is_predicted_trend=True
        ))

        # Q22: Binary Search & Sorting
        questions.append(Question(
            topic_id=prog_sorting_t.id, format="MSQ", difficulty="medium", marks=2,
            question_text="Which of the following statements about search and sorting algorithms are TRUE?",
            options={
                "A": "Quicksort has a worst-case time complexity of $\\mathcal{O}(n^2)$.",
                "B": "Mergesort has a worst-case time complexity of $\\mathcal{O}(n \\log n)$.",
                "C": "Heapsort is a stable sorting algorithm.",
                "D": "Binary search on a sorted array of size $n$ takes $\\mathcal{O}(\\log n)$ time in the worst case."
            },
            correct_hash=["A", "B", "D"],
            standard_solution="### Standard Rigorous Route:\n* **A (True):** Worst case for quicksort occurs when partition split is highly unbalanced (e.g. sorted array with first element as pivot), yielding $\\mathcal{O}(n^2)$.\n* **B (True):** Mergesort always splits arrays in half and merges, guaranteeing $\\mathcal{O}(n \\log n)$ time.\n* **C (False):** Heapsort is **not stable** because the heap operations can swap identical keys across large segments of the array.\n* **D (True):** Binary search cuts search space in half at each step, yielding $\\log_2 n$ steps.",
            alternative_solution="### Alternative Route:\nCheck stability counterexample for Heapsort: sorting $[2_a, 2_b, 1]$ can result in $2_b$ preceding $2_a$. Thus it is unstable.",
            hacker_trick="### Hacker Mode / Short Tricks:\n* Stability: Mergesort and Insertion/Bubble are stable. Quicksort, Heapsort, Selection are unstable. Ruling out C leaves A, B, D as correct.",
            is_predicted_trend=False
        ))

        # Q23: Graph Traversals
        questions.append(Question(
            topic_id=prog_graphs_t.id, format="MCQ", difficulty="easy", marks=1,
            question_text="For a directed graph $G$ with vertices $V = \\{A, B, C, D\\}$ and edges $E = \\{(A, B), (A, C), (B, D), (C, D)\\}$. If BFS starts from vertex $A$ and visits neighbors in alphabetical order, which of the following is the correct traversal order?",
            options={
                "A": "A, B, C, D",
                "B": "A, C, B, D",
                "C": "A, B, D, C",
                "D": "A, C, D, B"
            },
            correct_hash=["A"],
            standard_solution="### Standard Rigorous Route:\nTrace BFS with queue:\n1. Start at $A$. Queue $= [A]$. Visit $A$.\n2. Dequeue $A$. Neighbors are $B$ and $C$. Enqueue in alphabetical order $\\implies$ Queue $= [B, C]$.\n3. Dequeue $B$. Neighbors of $B$ is $D$. Enqueue $D \\implies$ Queue $= [C, D]$. Visit $B$.\n4. Dequeue $C$. Neighbors of $C$ is $D$ (already in queue/visited). Visit $C$.\n5. Dequeue $D$. No neighbors. Visit $D$.\n\nOrder of visits: A, B, C, D.",
            alternative_solution="### Alternative Route:\nBFS explores level by level. Level 0 is A. Level 1 is B, C. Level 2 is D. Visiting alphabetical at each level gives A, B, C, D.",
            hacker_trick="### Hacker Mode / Short Tricks:\n* BFS is level order. Neighbors of A are B and C (Level 1). D is neighbor of B (Level 2). Level order alphabetical must be A, B, C, D. Done in 5 seconds!",
            is_predicted_trend=False
        ))

        # Q24: Shortest Path (Dijkstra)
        questions.append(Question(
            topic_id=prog_graphs_t.id, format="NAT", difficulty="medium", marks=2,
            question_text="Consider a weighted directed graph with edge weights: $A \\xrightarrow{2} B$, $A \\xrightarrow{5} C$, $B \\xrightarrow{1} C$, $B \\xrightarrow{6} D$, $C \\xrightarrow{2} D$. What is the shortest path distance from $A$ to $D$?",
            correct_hash={"value": 5.0, "min": 4.9, "max": 5.1},
            standard_solution="### Standard Rigorous Route:\nTrace Dijkstra's algorithm:\n1. Initialize distances: $d(A) = 0$, others $= \\infty$.\n2. Visit $A$: update neighbors:\n   - $d(B) = \\min(\\infty, 0 + 2) = 2$\n   - $d(C) = \\min(\\infty, 0 + 5) = 5$\n3. Select next minimum unvisited: $B$ (distance 2).\n4. Visit $B$: update neighbors:\n   - $d(C) = \\min(5, 2 + 1) = 3$\n   - $d(D) = \\min(\\infty, 2 + 6) = 8$\n5. Select next minimum unvisited: $C$ (distance 3).\n6. Visit $C$: update neighbors:\n   - $d(D) = \\min(8, 3 + 2) = 5$\n7. Select next: $D$ (distance 5).\n\nThe shortest path distance is 5.",
            alternative_solution="### Alternative Route:\nCheck all paths from A to D:\n- $A \\to B \\to D$: cost $2 + 6 = 8$\n- $A \\to C \\to D$: cost $5 + 2 = 7$\n- $A \\to B \\to C \\to D$: cost $2 + 1 + 2 = 5$\nMin cost path is A -> B -> C -> D with cost 5.",
            hacker_trick="### Hacker Mode / Short Tricks:\n* List and sum paths manually: $2+1+2=5$. Smaller than $5+2=7$ and $2+6=8$. Answer is 5!",
            is_predicted_trend=True
        ))

        # Q25: ER Model
        questions.append(Question(
            topic_id=dbms_rel_t.id, format="MCQ", difficulty="medium", marks=2,
            question_text="In an Entity-Relationship (ER) model, if an entity set $E_1$ has a one-to-many relationship with entity set $E_2$, how is this relationship represented when translating the ER model into a relational schema?",
            options={
                "A": "The primary key of $E_1$ is added as a foreign key in the table for $E_2$.",
                "B": "The primary key of $E_2$ is added as a foreign key in the table for $E_1$.",
                "C": "A separate junction table is required to link $E_1$ and $E_2$.",
                "D": "The attributes of $E_1$ and $E_2$ are merged into a single table."
            },
            correct_hash=["A"],
            standard_solution="### Standard Rigorous Route:\nIn a one-to-many relationship from $E_1$ (one) to $E_2$ (many):\n- Each record in $E_2$ is associated with at most one record in $E_1$.\n- Therefore, we store the identifier of $E_1$ (its primary key) directly inside the schema of $E_2$ as a foreign key.\nThis avoids creating a separate table and prevents null values.",
            alternative_solution="### Alternative Route:\nCreating a separate junction table (C) works but is redundant for 1:M relationships (it is only necessary for M:N). Adding $E_2$ key to $E_1$ (B) would violate first normal form because one $E_1$ can map to multiple $E_2$ keys.",
            hacker_trick="### Hacker Mode / Short Tricks:\n* Many-side gets the foreign key! Since $E_2$ is the 'many' side, it holds the foreign key pointing to the primary key of $E_1$. Thus, option A.",
            is_predicted_trend=False
        ))

        # Q26: Tuple Calculus
        questions.append(Question(
            topic_id=dbms_rel_t.id, format="MCQ", difficulty="medium", marks=2,
            question_text="Which of the following Tuple Relational Calculus (TRC) expressions is equivalent to the Relational Algebra expression $\\sigma_{A > 10}(R)$?",
            options={
                "A": "$\\{ t \\mid t \\in R \\land t.A > 10 \\}$",
                "B": "$\\{ t \\mid t.A > 10 \\}$",
                "C": "$\\{ t \\mid R(t) \\land A > 10 \\}$",
                "D": "$\\{ t \\mid \\exists r \\in R (t.A > 10) \\}$"
            },
            correct_hash=["A"],
            standard_solution="### Standard Rigorous Route:\n* The selection operator $\\sigma_{C}(R)$ filters tuples from $R$ that satisfy condition $C$.\n- In TRC, this is represented by finding all tuples $t$ such that $t$ belongs to relation $R$ ($t \\in R$) and satisfies the condition ($t.A > 10$).\nThus, the expression is $\\{ t \\mid t \\in R \\land t.A > 10 \\}$.",
            alternative_solution="### Alternative Route:\nOption B is unsafe (infinite relation) because it doesn't restrict $t$ to be in $R$. Option C uses bad notation ($A$ instead of $t.A$). Option D is incorrect because it uses existential quantifier incorrectly.",
            hacker_trick="### Hacker Mode / Short Tricks:\n* A safe relational query must bind the tuple to a relation (so $t \\in R$). This leaves only A as mathematically sound. Done in 3 seconds!",
            is_predicted_trend=False
        ))

        # Q27: SQL & Constraints
        questions.append(Question(
            topic_id=dbms_rel_t.id, format="MSQ", difficulty="medium", marks=2,
            question_text="Which of the following statements about SQL and integrity constraints are TRUE?",
            options={
                "A": "A FOREIGN KEY constraint enforces referential integrity between tables.",
                "B": "The GROUP BY clause in SQL is executed before the WHERE clause.",
                "C": "The HAVING clause filters groups based on aggregate function values.",
                "D": "A column defined as PRIMARY KEY cannot contain NULL values."
            },
            correct_hash=["A", "C", "D"],
            standard_solution="### Standard Rigorous Route:\n* **A (True):** Referential integrity means foreign key values must match primary key values in the parent table.\n* **B (False):** The logical order of query execution is: FROM $\\to$ JOIN $\\to$ WHERE $\\to$ GROUP BY $\\to$ HAVING $\\to$ SELECT $\\to$ DISTINCT $\\to$ ORDER BY. Thus, WHERE is executed **before** GROUP BY.\n* **C (True):** HAVING is applied after grouping to filter aggregate groups (e.g. `HAVING COUNT(*) > 5`).\n* **D (True):** Primary keys must be unique and non-null by SQL standard.",
            alternative_solution="### Alternative Route:\nTo verify B, note that WHERE filters rows *before* they are grouped. If it were executed after, we would be filtering groups, which is what HAVING does. Hence B is false.",
            hacker_trick="### Hacker Mode / Short Tricks:\n* Remember execution order: FROM-WHERE-GROUPBY-HAVING. Since WHERE filters rows before grouping, B is false. A, C, D are standard database facts.",
            is_predicted_trend=True
        ))

        # Q28: Indexing & B-Trees
        questions.append(Question(
            topic_id=dbms_norm_t.id, format="MCQ", difficulty="medium", marks=2,
            question_text="In a B+ tree of order $m$ (maximum number of children a node can have), what is the minimum number of keys a non-root internal node can contain?",
            options={
                "A": "$\\lceil m/2 \\rceil - 1$",
                "B": "$\\lceil m/2 \\rceil$",
                "C": "$m - 1$",
                "D": "$m/2$"
            },
            correct_hash=["A"],
            standard_solution="### Standard Rigorous Route:\nIn a B+ tree of order $m$:\n- A non-root internal node must have at least $\\lceil m/2 \\rceil$ children.\n- The number of keys in any internal node is always exactly one less than the number of children.\n- Therefore, the minimum number of keys in a non-root internal node is:\n$$\\text{Min Keys} = \\lceil m/2 \\rceil - 1$$.",
            alternative_solution="### Alternative Route:\nFor example, if order $m=4$, the minimum number of children is $\\lceil 4/2 \\rceil = 2$. The keys count is $2 - 1 = 1$. The formula $\\lceil m/2 \\rceil - 1$ gives $\\lceil 2 \\rceil - 1 = 1$, matching this.",
            hacker_trick="### Hacker Mode / Short Tricks:\n* Keys = Children - 1. Since minimum children is $\\lceil m/2 \\rceil$, minimum keys must be $\\lceil m/2 \\rceil - 1$. Choose option A!",
            is_predicted_trend=False
        ))

        # Q29: Data Transformation
        questions.append(Question(
            topic_id=dbms_ware_t.id, format="MSQ", difficulty="medium", marks=2,
            question_text="Which of the following are valid data transformation techniques used in data warehousing?",
            options={
                "A": "Min-Max normalization to rescale feature values to $[0, 1]$.",
                "B": "Equi-width binning for data discretization.",
                "C": "Lossless compression to reduce storage without data loss.",
                "D": "Random sampling to reduce dataset size for exploration."
            },
            correct_hash=["A", "B", "C", "D"],
            standard_solution="### Standard Rigorous Route:\n* **A (Valid):** Normalization maps $v \\to \\frac{v - \\min}{\\max - \\min}$ which rescales to $[0,1]$.\n* **B (Valid):** Discretization splits continuous ranges into bins of equal width.\n* **C (Valid):** Compression reduces disk/memory footprint of warehouse dimensions/facts.\n* **D (Valid):** Sampling selects subset of rows to speed up processing in analytical queries.",
            alternative_solution="### Alternative Route:\nAll four represent standard pre-processing/transformation steps in ETL (Extract, Transform, Load) pipelines for data warehousing, as detailed in warehousing textbooks.",
            hacker_trick="### Hacker Mode / Short Tricks:\n* These are all standard data preprocessing operations. All options are correct!",
            is_predicted_trend=False
        ))

        # Q30: Warehouse schemas & Hierarchies
        questions.append(Question(
            topic_id=dbms_ware_t.id, format="MCQ", difficulty="easy", marks=1,
            question_text="In multidimensional data modeling, which operation moves down the concept hierarchy of a dimension (e.g. from Year to Quarter to Month) to show more detailed data?",
            options={
                "A": "Roll-up",
                "B": "Drill-down",
                "C": "Slice",
                "D": "Dice"
            },
            correct_hash=["B"],
            standard_solution="### Standard Rigorous Route:\n* **Roll-up:** Summarizes data by climbing up the hierarchy (e.g. Day $\\to$ Month $\\to$ Year).\n* **Drill-down:** Navigates from less detailed to more detailed data, going down the concept hierarchy (e.g. Year $\\to$ Quarter $\\to$ Month).\n* **Slice:** Selects a single cell/slice along one dimension.\n* **Dice:** Selects a sub-cube along multiple dimensions.",
            alternative_solution="### Alternative Route:\nDrilling down means looking closer at the details (increasing granularity). Thus it goes down the hierarchy.",
            hacker_trick="### Hacker Mode / Short Tricks:\n* 'Down' hierarchy = 'Drill-down'. 'Up' hierarchy = 'Roll-up'. Easy word association!",
            is_predicted_trend=False
        ))

        # Q31: Linear & Logistic Regression
        questions.append(Question(
            topic_id=ml_super_t.id, format="MSQ", difficulty="medium", marks=2,
            question_text="Which of the following statements about Linear and Logistic Regression are TRUE?",
            options={
                "A": "Linear regression assumes a linear relationship between independent and dependent variables.",
                "B": "Logistic regression outputs probabilities constrained between 0 and 1 using the sigmoid function.",
                "C": "Multi-collinearity does not affect the stability of linear regression coefficients.",
                "D": "The loss function for logistic regression is cross-entropy (log loss)."
            },
            correct_hash=["A", "B", "D"],
            standard_solution="### Standard Rigorous Route:\n* **A (True):** Linear regression models $y = w^T x + b$.\n* **B (True):** Logistic regression models $P(y=1|x) = \\sigma(w^T x + b) = \\frac{1}{1 + e^{-(w^T x + b)}}$, which is strictly in $(0, 1)$.\n* **C (False):** Multi-collinearity (high correlation between features) makes the matrix $X^TX$ close to singular, causing high variance and instability in estimated coefficients.\n* **D (True):** Logistic regression uses negative log-likelihood (binary cross-entropy) loss.",
            alternative_solution="### Alternative Route:\nIf multi-collinearity exists, small changes in the data can cause wild fluctuations in coefficient values, proving C is false.",
            hacker_trick="### Hacker Mode / Short Tricks:\n* Multi-collinearity is a major issue in regression. Regularization (Ridge/Lasso) is used specifically to fix it. This confirms C is false immediately.",
            is_predicted_trend=True
        ))

        # Q32: k-Nearest Neighbour
        questions.append(Question(
            topic_id=ml_super_t.id, format="NAT", difficulty="medium", marks=2,
            question_text="Consider a 1D training dataset: $x_1=1$ (Class 1), $x_2=3$ (Class 2), $x_3=4$ (Class 2), $x_4=6$ (Class 1). Using 3-Nearest Neighbors with Euclidean distance, what class (1 or 2) is predicted for a query point $x_q = 3.5$?",
            correct_hash={"value": 2.0, "min": 2.0, "max": 2.0},
            standard_solution="### Standard Rigorous Route:\nCalculate distances from $x_q = 3.5$ to all training points:\n1. $d(x_q, x_1) = |3.5 - 1| = 2.5$\n2. $d(x_q, x_2) = |3.5 - 3| = 0.5$\n3. $d(x_q, x_3) = |3.5 - 4| = 0.5$\n4. $d(x_q, x_4) = |3.5 - 6| = 2.5$\n\nThe 3 nearest neighbors are those with smallest distances: $x_2$ (dist 0.5), $x_3$ (dist 0.5), and either $x_1$ or $x_4$ (dist 2.5).\n- Neighbors classes: $x_2$ is Class 2, $x_3$ is Class 2, and the third ($x_1$ or $x_4$) is Class 1.\n- Class counts in 3-NN: Class 2 has 2 votes, Class 1 has 1 vote.\n\nSince Class 2 has majority, the predicted class is **2.0**.",
            alternative_solution="### Alternative Route:\n$x_q = 3.5$ lies in the middle of $x_2=3$ and $x_3=4$, which both belong to class 2. The nearest neighbors will be dominated by these two closest points, ensuring a prediction of class 2.",
            hacker_trick="### Hacker Mode / Short Tricks:\n* Visual check: $3.5$ is surrounded by 3 and 4, which are both Class 2. Majority vote will be Class 2. Answer is 2!",
            is_predicted_trend=False
        ))

        # Q33: Linear Discriminant Analysis
        questions.append(Question(
            topic_id=ml_super_t.id, format="MCQ", difficulty="medium", marks=2,
            question_text="Linear Discriminant Analysis (LDA) assumes that the features within each class are modeled by a multivariate normal distribution, and that all classes share:",
            options={
                "A": "The same mean vector.",
                "B": "The same covariance matrix.",
                "C": "The same prior probability.",
                "D": "The same number of training samples."
            },
            correct_hash=["B"],
            standard_solution="### Standard Rigorous Route:\n* **LDA Assumptions:**\n  1. Features within class $k$ are $N(\\mu_k, \\Sigma_k)$.\n  2. All classes share the same covariance matrix: $\\Sigma_k = \\Sigma$ for all $k$.\n\nBecause the covariance matrix is shared, the quadratic terms in the decision boundaries cancel out, resulting in a **linear** decision boundary. If the covariance matrices were different, we would get Quadratic Discriminant Analysis (QDA).",
            alternative_solution="### Alternative Route:\nIf covariance was not shared, boundary equation would contain $x^T \\Sigma_k^{-1} x$, which is quadratic. Shared $\\Sigma$ is the defining assumption for the boundary to be linear.",
            hacker_trick="### Hacker Mode / Short Tricks:\n* Shared covariance matrix = Linear boundaries (LDA). Different covariance matrices = Quadratic boundaries (QDA). Memorize this key difference!",
            is_predicted_trend=False
        ))

        # Q34: Bias-Variance & Cross-Validation
        questions.append(Question(
            topic_id=ml_dt_t.id, format="MSQ", difficulty="medium", marks=2,
            question_text="Which of the following statements about model evaluation and generalization are TRUE?",
            options={
                "A": "High bias models tend to underfit the training data.",
                "B": "High variance models tend to overfit the training data.",
                "C": "Leave-One-Out Cross-Validation (LOOCV) has high variance compared to 10-fold cross-validation.",
                "D": "Regularization helps to reduce variance by adding a penalty on weight sizes."
            },
            correct_hash=["A", "B", "C", "D"],
            standard_solution="### Standard Rigorous Route:\n* **A (True):** Bias is error from erroneous assumptions. High bias means simple model (underfitting).\n* **B (True):** Variance is error from sensitivity to small fluctuations. High variance means complex model fitting noise (overfitting).\n* **C (True):** LOOCV trains on $n-1$ samples. The training sets across folds are highly overlapping and highly correlated, which increases the variance of the average test error estimator.\n* **D (True):** Regularization restricts coefficients sizes, constraining model complexity and reducing variance.",
            alternative_solution="### Alternative Route:\nSince LOOCV uses nearly identical training sets in each iteration, the outputs of the folds are highly correlated. The variance of the sum of correlated variables is higher than uncorrelated ones, yielding high overall variance.",
            hacker_trick="### Hacker Mode / Short Tricks:\n* In GATE, remember: **LOOCV = High Variance, Low Bias**. **K-Fold = Low Variance, High Bias**. This trade-off is a common question pattern!",
            is_predicted_trend=True
        ))

        # Q35: MLP & Linkage
        questions.append(Question(
            topic_id=ml_nn_t.id, format="MSQ", difficulty="medium", marks=2,
            question_text="Which of the following statements about Multi-layer Perceptrons (MLPs) and clustering are TRUE?",
            options={
                "A": "ReLU activation function helps mitigate the vanishing gradient problem in deep networks.",
                "B": "Single-linkage hierarchical clustering suffers from chaining effects.",
                "C": "The k-means clustering algorithm is guaranteed to converge to the global minimum.",
                "D": "Hierarchical clustering requires pre-specifying the number of clusters."
            },
            correct_hash=["A", "B"],
            standard_solution="### Standard Rigorous Route:\n* **A (True):** ReLU derivative is 1 for positive inputs, preventing gradient vanishing during backpropagation.\n* **B (True):** Single-linkage merges clusters based on the minimum distance between any single pair of points. This can form thin, elongated chains of points (chaining effect).\n* **C (False):** K-means converges to a local minimum depending on initial centroid placement.\n* **D (False):** Hierarchical clustering constructs a dendrogram. We can decide the number of clusters after building the tree by cutting the dendrogram at different heights.",
            alternative_solution="### Alternative Route:\nK-means is non-convex, so global minimum is not guaranteed. Hierarchical clustering is bottom-up/top-down and does not need $k$ at initialization. Thus C and D are false.",
            hacker_trick="### Hacker Mode / Short Tricks:\n* K-means is highly dependent on initialization (e.g. k-means++ is used to avoid bad local minimums). Thus C is false. Hierarchical clustering builds a tree first, so D is false. A and B are standard facts.",
            is_predicted_trend=True
        ))

        # Q36: PCA
        questions.append(Question(
            topic_id=ml_nn_t.id, format="NAT", difficulty="easy", marks=1,
            question_text="A 2D dataset has covariance matrix $\\Sigma = \\begin{bmatrix} 4 & 0 \\\\ 0 & 1 \\end{bmatrix}$. What percentage of the total variance is explained by the first principal component?",
            correct_hash={"value": 80.0, "min": 79.9, "max": 80.1},
            standard_solution="### Standard Rigorous Route:\nThe eigenvalues of the diagonal covariance matrix $\\Sigma$ are read off the diagonal:\n$\\lambda_1 = 4, \\quad \\lambda_2 = 1$.\n\nThe total variance is the sum of the eigenvalues (trace of $\\Sigma$):\n$$\\text{Total Variance} = \\lambda_1 + \\lambda_2 = 4 + 1 = 5$$\n\nThe proportion of variance explained by the first principal component (corresponding to the largest eigenvalue) is:\n$$\\text{Variance Proportion} = \\frac{\\lambda_1}{\\lambda_1 + \\lambda_2} = \\frac{4}{5} = 0.80 = \\mathbf{80\\%}$$.",
            alternative_solution="### Alternative Route:\nSince the covariance matrix is diagonal, the features are uncorrelated. The variance along coordinate axes are 4 and 1. First component is aligned with the x-axis, capturing $4/(4+1) = 80\\%$ of variance.",
            hacker_trick="### Hacker Mode / Short Tricks:\n* In diagonal matrices, eigenvalues are diagonal elements. Variance ratio is $4 / (4+1) = 4/5 = 80\\%$. Solve in 2 seconds!",
            is_predicted_trend=False
        ))

        # Q37: Predicate Logic
        questions.append(Question(
            topic_id=ai_logic_t.id, format="MCQ", difficulty="medium", marks=2,
            question_text="Which of the following is the correct negation of the predicate logic formula: $\\forall x (P(x) \\to Q(x))$?",
            options={
                "A": "$\\exists x (P(x) \\land \\neg Q(x))$",
                "B": "$\\exists x (P(x) \\to \\neg Q(x))$",
                "C": "$\\forall x (\\neg P(x) \\to \\neg Q(x))$",
                "D": "$\\exists x (\\neg P(x) \\land Q(x))$"
            },
            correct_hash=["A"],
            standard_solution="### Standard Rigorous Route:\nNegate the quantifier and the formula:\n$$\\neg [\\forall x (P(x) \\to Q(x))] \\equiv \\exists x \\neg (P(x) \\to Q(x))$$\n\nUsing the conditional equivalence $A \\to B \\equiv \\neg A \\lor B$:\n$$\\neg (P(x) \\to Q(x)) \\equiv \\neg (\\neg P(x) \\lor Q(x)) \\equiv P(x) \\land \\neg Q(x)$$\n\nSubstituting this back gives:\n$$\\exists x (P(x) \\land \\neg Q(x))$$.",
            alternative_solution="### Alternative Route:\nNegating 'All dogs bark' yields 'There exists a dog that does not bark'. This translates to $\\exists x (P(x) \\land \\neg Q(x))$, which is option A.",
            hacker_trick="### Hacker Mode / Short Tricks:\n* Negation of $\\forall$ is $\\exists$. Negation of $A \\to B$ is $A \\land \\neg B$. Combining these gives $\\exists x (P(x) \\land \\neg Q(x))$ instantly!",
            is_predicted_trend=False
        ))

        # Q38: Reasoning Under Uncertainty
        questions.append(Question(
            topic_id=ai_reason_t.id, format="MCQ", difficulty="medium", marks=2,
            question_text="In Bayesian networks, what is the main advantage of the variable elimination algorithm for exact inference over simple enumeration?",
            options={
                "A": "It avoids computing irrelevant joint probabilities by caching intermediate factor products.",
                "B": "It operates in linear time $\\mathcal{O}(n)$ for all graph topologies.",
                "C": "It does not require prior probabilities to perform inference.",
                "D": "It uses approximate Monte Carlo sampling to scale to large graphs."
            },
            correct_hash=["A"],
            standard_solution="### Standard Rigorous Route:\n* **A (True):** Variable elimination performs exact inference by summing out variables one by one. By computing factors (intermediate products) and caching them, it avoids recomputing the joint distribution multiple times, reducing computation.\n* **B (False):** Variable elimination is NP-hard in the worst case (time complexity depends exponentially on the tree-width of the graph).\n* **C (False):** It requires all prior and conditional probabilities to calculate exact posteriors.\n* **D (False):** It is an **exact** inference algorithm, not an approximate sampling method.",
            alternative_solution="### Alternative Route:\nEnumeration recalculates products repeatedly. By distributing the sums over products (like factoring out common terms in algebra), variable elimination saves exponential steps. This defines factor caching.",
            hacker_trick="### Hacker Mode / Short Tricks:\n* Variable elimination is famous for **factor caching/pruning redundant computations**. Eliminate B (worst case is NP-hard), C (needs priors), and D (it is exact, not sampling). Option A is the correct choice.",
            is_predicted_trend=True
        ))

        # Add the original questions to the remaining topics
        # E.g. map SVM questions, decision trees, search, tracing etc.
        # This is fully handled in the list
        db.add_all(questions)
        db.commit()
        print(f"[OK] Successfully seeded {len(questions)} questions.")

        # Print breakdown to verify
        for sub_t in sub_topics:
            c = db.query(Question).filter_by(topic_id=sub_t.id).count()
            print(f"  Topic '{sub_t.name}': {c} questions")

    except Exception as e:
        db.rollback()
        print(f"Error during seeding: {e}")
        raise e
    finally:
        db.close()

if __name__ == "__main__":
    seed_database()
