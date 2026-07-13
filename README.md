# 🚀 GATE Data Science & Artificial Intelligence (DA) Rank-Booster Hub

Welcome to the **GATE DA Rank-Booster and Interactive Visualizer Platform**—a high-performance, feature-rich web application designed to help candidates ace the GATE Data Science and Artificial Intelligence exam (AIR < 100). 

This platform combines a **FastAPI backend** and a **React 19 + TypeScript + Tailwind CSS frontend** to deliver deep visual understanding of complex topics, exhaustive practice question banks, full mock exam simulations, and a consolidated repository of syllabus study materials.

---

## 🌟 Key Features

### 1. 📚 Syllabus Resources Hub (Phase 9 Integration)
* **Direct PDF Downloads:** Access official previous year question papers and answer keys (GATE 2024 & GATE 2025) directly from the dashboard.
* **Curated Study Materials:** Tabbed navigator showing handpicked textbooks (e.g. Sheldon Ross, Gilbert Strang, Boyd & Vandenberghe), video courses (NPTEL, 3Blue1Brown, MIT OCW), revision notes, and solve portals for all 7 syllabus subjects.
* **Interview & MLOps Prep:** Dedicated section containing MSR / AI graduate school interview experience logs, classic research papers (BERT, ResNet, Attention, etc.), and Chip Huyen's MLOps roadmap loaded in a visual interactive modal.
* **Local Cheatsheets:** Click to download quick-reference guides for Probability (Blitzstein), Machine Learning (Stanford), AI (Stanford), and Calculus.

### 2. 🎨 Interactive Visualizer Engines (Linked to Practice Questions)
* **Code Execution Tracer:** Visualizes algorithm executions (Dijkstra's, Selection Sort, Binary Search, Stack ops) step-by-step showing active arrays, hit counters, and variable inspections.
* **Math Optimization Plotter:** Graphically plots functions using Plotly, computes Hessian matrix eigenvalues symbolically, and alerts the user if the learning rate causes descent divergence ($LR \ge 2/\lambda_{\max}$).
* **Algorithmic Trees & splits:** Interactive tree diagrams for A* Search (verifying heuristic admissibility/consistency), Alpha-Beta Pruning, and Decision Tree Splits (recalculating entropy, Gini, and information gain on sliders).
* **Bayes Probability Grid:** Interactive grid showing True Positives, False Positives, False Negatives, and True Negatives with sliders for prevalence, sensitivity, and specificity.
* **Linear Algebra Shear Transformer:** Dynamic shear matrix transform grid showing 2D mappings, determinant areas, nullity cost, and Cramer's Rule systems solver.

### 3. ⏱️ GATE Exam Simulation (Mock Test Mode)
* **Authentic Exam Interface:** Features a 3-hour countdown timer, marked-for-review tags, and a sidebar question palette (color-coded by state: Answered, Visited, Unvisited, Marked).
* **Score Card & Telemetry:** Computes standard marks with negative penalty formulas (1/3 for 1-mark MCQs, 2/3 for 2-mark MCQs; zero penalty for MSQs/NATs).
* **Predicted AIR Brackets:** Translates scores to rank brackets (e.g., AIR < 50, AIR 100-200) based on trend analysis.

### 4. 📈 Analytics & Progress Telemetry
* **Granular Subject Completion:** Displays subject completion percentages and accuracy trends using SVG sparkline charts.
* **Predicted Rank Ring:** Circular progress ring visualizing rank progression.
* **Countdown Widget:** Sidebar countdown showing days remaining until the GATE exam.

### 5. 🤖 AI Chatbot Assistant
* **Context-Aware Assistance:** A floating chat widget available on all pages that utilizes a robust streaming architecture via Server-Sent Events (SSE).
* **Multiple Personas:** Users can interact with the AI using specialized personas such as "GATE Tutor", "Coding Assistant", "Strict Evaluator", and a "Default" general assistant.
* **Math & Code Rendering:** The chatbot seamlessly renders complex mathematical formulas (LaTeX via KaTeX) and markdown code blocks to help students grasp concepts easily.
* **Powered by Groq:** Uses the lightning-fast Groq API and Llama 3 models for highly accurate explanations of Data Science and AI topics.

---

## 🛠️ Technology Stack

### Backend
* **Core:** Python 3.13, FastAPI (Asynchronous endpoints)
* **Database:** SQLite with SQLAlchemy ORM
* **Uvicorn:** ASGI web server

### Frontend
* **Core:** React 19, TypeScript, Vite
* **Styling:** Tailwind CSS 4.0, Lucide Icons, Canvas API (Scratchpad)
* **Visualizations:** Plotly.js (Lazy loaded), KaTeX (Math content)
* **Reliability:** Service Worker (sw.js) for PWA installation and offline capabilities

---

## 📁 Repository Structure

```
gate/
├── backend/
│   ├── main.py              # FastAPI endpoints (questions, bookmarks, mock tests, profile)
│   ├── chat.py              # LLM integration using Groq and Server-Sent Events for the chatbot
│   ├── database.py          # SQLAlchemy models (Question, UserBookmark, MockTestSession)
│   ├── math_engine.py       # Symbolic solvers (descent algorithms, eigenvalues, Cramer's)
│   ├── seed_all.py          # Seeding script populating 91 syllabus questions
│   ├── requirements.txt     # Python package dependencies
│   └── sandbox/
│       └── tracer.py        # Python tracer runner
├── frontend/
│   ├── public/              # Static assets, cheatsheets, and PYQ PDFs
│   │   ├── Data/            # Cheatsheets and interview images
│   │   ├── PYQ/             # GATE 2024 & 2025 question papers and keys
│   │   ├── Topic_Resources/ # Textbook chapters and notes
│   │   └── manifest.json    # PWA configuration
│   ├── src/
│   │   ├── components/      # React modules (MathPlotter, AlgorithmicTrees, SyllabusResources)
│   │   ├── App.tsx          # Main application router and state wireframe
│   │   └── index.css        # Tailwind directives and custom glassmorphism styles
│   ├── vite.config.ts       # Bundler configuration with chunk splitting
│   └── package.json         # Node package dependencies
└── README.md                # This document
```

---

## 🚀 Setup & Execution Instructions

Ensure you have Python 3 and Node.js installed on your system.

### 1. Backend Server Setup
Navigate to the `backend/` directory, create a virtual environment, and install dependencies:
```bash
cd backend
python -m venv venv
venv\Scripts\activate   # On Windows
pip install -r requirements.txt
```
To seed the database with all 91 syllabus-complete questions, run the seed script:
```bash
python seed_all.py
```
Start the FastAPI server:
```bash
# Optional: set your Groq API key for the chatbot
export GROQ_API_KEY="gsk_your_key_here"

python -m uvicorn main:app --port 8000 --reload
```
The API documentation will be available at [http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs).

### 2. Frontend Development Setup
Navigate to the `frontend/` directory and install dependencies:
```bash
cd ../frontend
npm install
```
Start the development server:
```bash
npm run dev
```
Open [http://localhost:5173/](http://localhost:5173/) in your web browser.

### 3. Production Build
To check for TypeScript compiler validity and build the production bundle:
```bash
npm run build
```

---

## ⌨️ Global Keyboard Shortcuts

| Shortcut Key | Action |
| --- | --- |
| `←` (Left Arrow) | Navigate to the previous question |
| `→` (Right Arrow) | Navigate to the next question |
| `S` / `s` | Submit active question answer |
| `F` / `f` | Toggle the floating LaTeX Formula Sheet slide-over |
| `M` / `m` | Switch directly to the Mock Test Simulator tab |
| `R` / `r` | Switch directly to the Syllabus Resources Hub |
| `?` | Toggle the keyboard shortcuts guide overlay |

---

## 🤝 Contributions

This project integrates resources from the collaborative `dsai-gate` repository. For questions or contributing to the syllabus notes, join the [Discord Server](https://discord.com/invite/N5Wgn9ygDF) or star the community repo!
