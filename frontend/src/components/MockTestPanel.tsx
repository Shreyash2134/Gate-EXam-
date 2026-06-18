import React, { useState, useEffect, useRef } from 'react';
import { Play, Clipboard, CheckCircle2, AlertTriangle, Clock, RefreshCw, BookOpen, ChevronLeft, ChevronRight, Star } from 'lucide-react';
import { MathContent } from './MathContent';


interface Question {
  id: number;
  topic_id: number;
  format: string;
  question_text: string;
  options?: Record<string, string>;
  difficulty: string;
  marks: number;
  is_answered?: boolean;
  is_marked_review?: boolean;
  submitted_answer?: any;
  time_spent_seconds?: number;
}

interface MockSession {
  session_id: number;
  total_questions: number;
  started_at: string;
  questions: Question[];
}

interface ReviewQuestion {
  id: number;
  topic_id: number;
  format: string;
  question_text: string;
  options?: Record<string, string>;
  difficulty: string;
  marks: number;
  submitted_answer: any;
  is_correct: boolean;
  correct_answer: string;
  standard_solution: string;
  alternative_solution: string;
  hacker_trick: string;
  time_spent_seconds: number;
}

interface MockResult {
  session_id: number;
  total_questions: number;
  started_at: string;
  submitted_at: string;
  score: number;
  max_score: number;
  time_spent_seconds: number;
  questions: ReviewQuestion[];
}

export const MockTestPanel: React.FC = () => {
  // States
  const [gameState, setGameState] = useState<'setup' | 'testing' | 'submitted'>('setup');
  const [numQuestions, setNumQuestions] = useState(15);
  const [loading, setLoading] = useState(false);
  const [session, setSession] = useState<MockSession | null>(null);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [timeLeft, setTimeLeft] = useState(10800); // 3 hours in seconds
  const [answers, setAnswers] = useState<Record<number, any>>({});
  const [markedReview, setMarkedReview] = useState<Record<number, boolean>>({});
  const [visited, setVisited] = useState<Record<number, boolean>>({});
  const [result, setResult] = useState<MockResult | null>(null);
  
  // Ref for timer
  const timerRef = useRef<any>(null);
  const timeSpentRef = useRef<Record<number, number>>({});
  const lastActiveTimeRef = useRef<number>(Date.now());

  // Bookmark status cache
  const [bookmarkedList, setBookmarkedList] = useState<number[]>([]);

  // Load Bookmarks on mount
  useEffect(() => {
    fetchBookmarks();
  }, []);

  const fetchBookmarks = async () => {
    try {
      const res = await fetch('http://localhost:8000/api/bookmarks');
      if (res.ok) {
        const data = await res.json();
        setBookmarkedList(data);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const toggleBookmark = async (qId: number) => {
    const isBookmarked = bookmarkedList.includes(qId);
    try {
      if (isBookmarked) {
        await fetch(`http://localhost:8000/api/bookmarks/${qId}`, { method: 'DELETE' });
        setBookmarkedList(prev => prev.filter(id => id !== qId));
      } else {
        await fetch(`http://localhost:8000/api/bookmarks/${qId}`, { method: 'POST' });
        setBookmarkedList(prev => [...prev, qId]);
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Track time spent per question
  useEffect(() => {
    if (gameState !== 'testing') return;
    
    const interval = setInterval(() => {
      const now = Date.now();
      const delta = Math.round((now - lastActiveTimeRef.current) / 1000);
      if (delta > 0 && session) {
        const currentQId = session.questions[currentIdx].id;
        timeSpentRef.current[currentQId] = (timeSpentRef.current[currentQId] || 0) + delta;
      }
      lastActiveTimeRef.current = now;
    }, 1000);

    return () => clearInterval(interval);
  }, [gameState, currentIdx, session]);

  // Countdown timer
  useEffect(() => {
    if (gameState === 'testing' && timeLeft > 0) {
      timerRef.current = setTimeout(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            handleAutoSubmit();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [gameState, timeLeft]);

  // Format time (seconds -> hh:mm:ss)
  const formatTime = (secs: number) => {
    const h = Math.floor(secs / 3600);
    const m = Math.floor((secs % 3600) / 60);
    const s = secs % 60;
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  // Start Test
  const startMockTest = async () => {
    setLoading(true);
    try {
      const res = await fetch('http://localhost:8000/api/mocktest/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ num_questions: numQuestions }),
      });
      if (res.ok) {
        const data: MockSession = await res.json();
        setSession(data);
        setAnswers({});
        setMarkedReview({});
        setVisited({ [data.questions[0].id]: true });
        
        // Initialize time trackers
        timeSpentRef.current = {};
        data.questions.forEach(q => {
          timeSpentRef.current[q.id] = 0;
        });
        
        setCurrentIdx(0);
        setTimeLeft(10800); // 3 hours
        lastActiveTimeRef.current = Date.now();
        setGameState('testing');
      }
    } catch (e) {
      console.error(e);
      alert("Failed to start mock test. Please check if the backend is running.");
    } finally {
      setLoading(false);
    }
  };

  // Handle single answer save to backend
  const saveAnswer = async (qId: number, ansValue: any, isReview: boolean) => {
    if (!session) return;
    
    try {
      await fetch(`http://localhost:8000/api/mocktest/${session.session_id}/answer`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question_id: qId,
          submitted_answer: ansValue,
          is_marked_review: isReview,
          time_spent_seconds: timeSpentRef.current[qId] || 0
        }),
      });
    } catch (e) {
      console.error("Failed to sync answer with backend:", e);
    }
  };

  // Input changes
  const handleMCQSelect = (option: string) => {
    if (!session) return;
    const qId = session.questions[currentIdx].id;
    setAnswers(prev => ({ ...prev, [qId]: [option] }));
  };

  const handleMSQSelect = (option: string) => {
    if (!session) return;
    const qId = session.questions[currentIdx].id;
    const currentAnswers = (answers[qId] || []) as string[];
    let newAnswers;
    if (currentAnswers.includes(option)) {
      newAnswers = currentAnswers.filter(o => o !== option);
    } else {
      newAnswers = [...currentAnswers, option];
    }
    setAnswers(prev => ({ ...prev, [qId]: newAnswers }));
  };

  const handleNATChange = (val: string) => {
    if (!session) return;
    const qId = session.questions[currentIdx].id;
    setAnswers(prev => ({ ...prev, [qId]: val }));
  };

  // Actions
  const handleClear = () => {
    if (!session) return;
    const qId = session.questions[currentIdx].id;
    setAnswers(prev => {
      const copy = { ...prev };
      delete copy[qId];
      return copy;
    });
    setMarkedReview(prev => ({ ...prev, [qId]: false }));
    saveAnswer(qId, null, false);
  };

  const handleMarkReview = () => {
    if (!session) return;
    const qId = session.questions[currentIdx].id;
    setMarkedReview(prev => ({ ...prev, [qId]: true }));
    saveAnswer(qId, answers[qId] || null, true);
    
    // Go to next
    if (currentIdx < session.questions.length - 1) {
      handleNavigate(currentIdx + 1);
    }
  };

  const handleSaveNext = () => {
    if (!session) return;
    const qId = session.questions[currentIdx].id;
    
    // Ensure we unmark review when explicitly saved
    setMarkedReview(prev => ({ ...prev, [qId]: false }));
    saveAnswer(qId, answers[qId] || null, false);

    // Go to next
    if (currentIdx < session.questions.length - 1) {
      handleNavigate(currentIdx + 1);
    }
  };

  const handleNavigate = (idx: number) => {
    if (!session) return;
    setCurrentIdx(idx);
    const qId = session.questions[idx].id;
    setVisited(prev => ({ ...prev, [qId]: true }));
  };

  // Submissions
  const handleAutoSubmit = () => {
    submitMockTest(true);
  };

  const handleUserSubmit = () => {
    if (!session) return;
    const unanswered = session.questions.length - Object.keys(answers).length;
    let msg = "Are you sure you want to submit the mock test?";
    if (unanswered > 0) {
      msg = `You have ${unanswered} unanswered question(s). Are you sure you want to submit?`;
    }
    if (window.confirm(msg)) {
      submitMockTest(false);
    }
  };

  const submitMockTest = async (isAuto: boolean = false) => {
    if (!session) return;
    setLoading(true);
    
    try {
      // First save time spent for current question
      const currentQId = session.questions[currentIdx].id;
      const now = Date.now();
      const delta = Math.round((now - lastActiveTimeRef.current) / 1000);
      if (delta > 0) {
        timeSpentRef.current[currentQId] = (timeSpentRef.current[currentQId] || 0) + delta;
      }
      
      // Submit all answers to make sure the latest is synced
      for (const q of session.questions) {
        await saveAnswer(q.id, answers[q.id] || null, markedReview[q.id] || false);
      }

      // Final submit call
      const res = await fetch(`http://localhost:8000/api/mocktest/${session.session_id}/submit-all`, {
        method: 'POST',
      });
      if (res.ok) {
        const data: MockResult = await res.json();
        setResult(data);
        setGameState('submitted');
        if (isAuto) {
          alert("Time is up! Your mock test has been auto-submitted.");
        }
      }
    } catch (e) {
      console.error(e);
      alert("Failed to submit test. Please check your network connectivity.");
    } finally {
      setLoading(false);
    }
  };

  const exitResultView = () => {
    setGameState('setup');
    setSession(null);
    setResult(null);
  };

  // Rank estimate helper
  const getAIRRankEstimate = (score: number, maxScore: number) => {
    const pct = (score / maxScore) * 100;
    if (pct >= 85) return "AIR 1 - 10 (Double Digit Dominance)";
    if (pct >= 70) return "AIR 11 - 100 (Elite Rank Range)";
    if (pct >= 55) return "AIR 101 - 500 (Solid Gate Qualifier)";
    if (pct >= 40) return "AIR 501 - 1500 (Competent)";
    return "AIR 1500+ (Requires Focused Re-evaluation)";
  };

  // Helper to resolve question status color (palette grid)
  const getPaletteStatus = (qId: number) => {
    const hasAns = answers[qId] !== undefined && answers[qId] !== null && answers[qId] !== '' && (Array.isArray(answers[qId]) ? answers[qId].length > 0 : true);
    const isMarked = markedReview[qId];
    const isVisited = visited[qId];

    if (hasAns && isMarked) return 'bg-purple-600 border-purple-400 text-white'; // Answered & Marked Review (Purple)
    if (isMarked) return 'bg-purple-800/80 border-purple-600 text-white'; // Marked Review without Answer
    if (hasAns) return 'bg-brandGreen border-brandGreen text-white'; // Answered
    if (isVisited) return 'bg-brandRed border-brandRed text-white'; // Visited but not answered (Red)
    return 'bg-darkBg/50 border-borderDark text-gray-500 hover:border-gray-500'; // Not visited (Grey)
  };

  return (
    <div className="w-full h-full text-gray-300 flex flex-col">
      {/* 1. SETUP PAGE */}
      {gameState === 'setup' && (
        <div className="flex-1 max-w-4xl mx-auto w-full py-12 px-6 flex flex-col justify-center animate-fadeIn">
          <div className="glass-panel-elevated rounded-[2rem] p-10 relative overflow-hidden group">
            {/* Animated Glow decorations */}
            <div className="absolute -top-32 -left-32 w-64 h-64 bg-brandPrimary/20 rounded-full blur-[80px] pointer-events-none group-hover:bg-brandPrimary/30 transition-all duration-700" />
            <div className="absolute -bottom-32 -right-32 w-64 h-64 bg-brandAccent/20 rounded-full blur-[80px] pointer-events-none group-hover:bg-brandAccent/30 transition-all duration-700" />
            <div className="absolute inset-0 border-[1px] border-white/5 rounded-[2rem] pointer-events-none" />

            <div className="relative z-10 flex flex-col md:flex-row items-center gap-12">
              {/* Left Column: Graphics / Icon */}
              <div className="md:w-[40%] flex flex-col items-center text-center">
                <div className="relative">
                  <div className="absolute inset-0 bg-gradient-to-tr from-brandPrimary to-brandAccent blur-xl opacity-40 animate-pulseGlow rounded-full" />
                  <div className="relative w-28 h-28 rounded-3xl bg-gradient-to-tr from-brandPrimary to-brandAccent flex items-center justify-center shadow-2xl mb-6 border border-white/10">
                    <Clipboard size={48} className="text-white drop-shadow-md" />
                  </div>
                </div>
                <h2 className="text-2xl font-black text-white tracking-tight mb-2">GATE MOCK SIMULATION</h2>
                <p className="text-gray-400 text-sm leading-relaxed">
                  Practice under real time constraints with official GATE-style grading rules. Experience the exact exam environment.
                </p>
              </div>

              {/* Right Column: Config */}
              <div className="flex-1 w-full space-y-8">
                <div>
                  <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-4 flex items-center gap-2">
                    <span className="w-4 h-[2px] bg-brandPrimary rounded-full"></span>
                    Select Test Length
                  </h3>
                  <div className="grid grid-cols-3 gap-4">
                    {[15, 30, 44].map((num) => (
                      <button
                        key={num}
                        onClick={() => setNumQuestions(num)}
                        className={`relative py-4 px-2 rounded-2xl border transition-all duration-300 flex flex-col items-center overflow-hidden ${
                          numQuestions === num
                            ? 'bg-brandPrimary/10 border-brandPrimary shadow-[0_0_20px_rgba(139,92,246,0.15)] text-white transform scale-[1.02]'
                            : 'bg-surfaceBg/40 border-white/5 hover:border-white/10 hover:bg-white/5 text-gray-400 hover:text-gray-200'
                        }`}
                      >
                        {numQuestions === num && (
                          <div className="absolute inset-0 bg-gradient-to-r from-brandPrimary/20 to-transparent shimmer opacity-50" />
                        )}
                        <span className="text-2xl font-black relative z-10">{num}</span>
                        <span className="text-[10px] uppercase font-bold tracking-wider mt-1 relative z-10">Questions</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-4 bg-surfaceBg/50 border border-white/5 rounded-2xl p-6 backdrop-blur-sm">
                  <h4 className="text-xs font-bold text-white flex items-center gap-2 uppercase tracking-wider">
                    <AlertTriangle size={16} className="text-brandAmber" /> Official GATE DA Marking Rules
                  </h4>
                  <ul className="text-xs text-gray-400 space-y-3 leading-relaxed">
                    <li className="flex items-start gap-2">
                      <span className="text-brandViolet font-black">•</span>
                      <span><strong>MCQ:</strong> 1 or 2 marks. Negative marking applies: <strong className="text-brandRed">-1/3 mark</strong> (1-mark Qs) and <strong className="text-brandRed">-2/3 mark</strong> (2-mark Qs).</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-brandCyan font-black">•</span>
                      <span><strong>MSQ:</strong> 2 marks. Must select ALL correct options. <strong className="text-brandGreen">No negative marks</strong>.</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="text-brandAmber font-black">•</span>
                      <span><strong>NAT:</strong> 1 or 2 marks. Provide a numeric value. <strong className="text-brandGreen">No negative marks</strong>.</span>
                    </li>
                  </ul>
                </div>

                <button
                  onClick={startMockTest}
                  disabled={loading}
                  className="relative w-full overflow-hidden group bg-gradient-to-r from-brandPrimary to-brandAccent hover:opacity-90 active:scale-[0.98] text-white font-black text-sm rounded-2xl py-4 flex items-center justify-center gap-2 shadow-lg shadow-brandPrimary/25 transition-all duration-300 border border-white/10"
                >
                  <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300 ease-out" />
                  <span className="relative z-10 flex items-center gap-2">
                    {loading ? (
                      <>
                        <RefreshCw className="animate-spin" size={18} /> INITIALIZING EXAM ENGINE...
                      </>
                    ) : (
                      <>
                        <Play size={18} fill="currentColor" /> START FULL TEST SIMULATION
                      </>
                    )}
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 2. ACTIVE TEST SIMULATOR PAGE */}
      {gameState === 'testing' && session && (
        <div className="flex-1 flex overflow-hidden">
          {/* Main Question Panel (Left 70%) */}
          <div className="flex-1 flex flex-col bg-darkBg/20 border-r border-borderDark/40">
            {/* Header: Timer + Stats */}
            <div className="px-6 py-4 border-b border-borderDark/30 bg-darkBg/40 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="bg-brandPrimary/20 text-brandPrimary border border-brandPrimary/30 text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider">
                  Question {currentIdx + 1} of {session.questions.length}
                </span>
                <span className="bg-darkBg/60 text-gray-400 border border-borderDark/60 text-xs font-semibold px-3 py-1 rounded-full">
                  {session.questions[currentIdx].format} • {session.questions[currentIdx].marks} Mark(s)
                </span>
                <span className={`text-xs font-bold px-2 py-0.5 rounded ${
                  session.questions[currentIdx].difficulty === 'easy' ? 'bg-brandGreen/20 text-brandGreen' :
                  session.questions[currentIdx].difficulty === 'medium' ? 'bg-brandAccent/20 text-brandAccent' :
                  'bg-brandRed/20 text-brandRed'
                }`}>
                  {session.questions[currentIdx].difficulty.toUpperCase()}
                </span>
              </div>

              {/* Timer Widget */}
              <div className={`flex items-center gap-2 px-4 py-2 border rounded-xl font-mono text-sm font-bold ${
                timeLeft < 600 ? 'bg-brandRed/15 border-brandRed text-brandRed animate-pulse' :
                timeLeft < 1800 ? 'bg-brandAccent/15 border-brandAccent text-brandAccent' :
                'bg-darkBg border-borderDark text-gray-300'
              }`}>
                <Clock size={16} />
                <span>{formatTime(timeLeft)}</span>
              </div>
            </div>

            {/* Question Text Body */}
            <div className="flex-1 p-8 overflow-y-auto space-y-6">
              <div className="flex items-start justify-between">
                <div className="flex-1 pr-6">
                  <MathContent 
                    content={session.questions[currentIdx].question_text} 
                    className="text-base text-gray-200 leading-relaxed font-medium"
                  />
                </div>
                {/* Bookmark Toggle */}
                <button
                  onClick={() => toggleBookmark(session.questions[currentIdx].id)}
                  className={`p-2.5 rounded-xl border transition-all ${
                    bookmarkedList.includes(session.questions[currentIdx].id)
                      ? 'bg-brandAccent/20 border-brandAccent text-brandAccent shadow-md'
                      : 'bg-darkBg/20 border-borderDark text-gray-500 hover:text-gray-300'
                  }`}
                  title="Bookmark Question"
                >
                  <Star size={18} fill={bookmarkedList.includes(session.questions[currentIdx].id) ? "currentColor" : "none"} />
                </button>
              </div>

              {/* Answer Input Controls */}
              <div className="pt-4 border-t border-borderDark/20">
                <h4 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-4">Select or input your answer:</h4>

                {/* MCQ (Radio buttons) */}
                {session.questions[currentIdx].format === 'MCQ' && session.questions[currentIdx].options && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                    {Object.entries(session.questions[currentIdx].options).map(([key, value]) => {
                      const curQId = session.questions[currentIdx].id;
                      const isSelected = (answers[curQId] || [])[0] === key;
                      return (
                        <button
                          key={key}
                          onClick={() => handleMCQSelect(key)}
                          className={`flex items-start gap-3 p-4 rounded-xl border text-left transition-all ${
                            isSelected
                              ? 'bg-brandPrimary/10 border-brandPrimary text-gray-100 shadow-md shadow-brandPrimary/5'
                              : 'bg-darkBg/30 border-borderDark hover:border-gray-500 text-gray-400'
                          }`}
                        >
                          <span className={`w-5 h-5 rounded-full border flex items-center justify-center text-xs font-bold mt-0.5 shrink-0 ${
                            isSelected ? 'bg-brandPrimary border-transparent text-white' : 'border-gray-600 text-gray-500'
                          }`}>
                            {key}
                          </span>
                          <MathContent content={value} className="text-xs md:text-sm pt-0.5 leading-relaxed" />
                        </button>
                      );
                    })}
                  </div>
                )}

                {/* MSQ (Checkboxes) */}
                {session.questions[currentIdx].format === 'MSQ' && session.questions[currentIdx].options && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                    {Object.entries(session.questions[currentIdx].options).map(([key, value]) => {
                      const curQId = session.questions[currentIdx].id;
                      const isSelected = ((answers[curQId] || []) as string[]).includes(key);
                      return (
                        <button
                          key={key}
                          onClick={() => handleMSQSelect(key)}
                          className={`flex items-start gap-3 p-4 rounded-xl border text-left transition-all ${
                            isSelected
                              ? 'bg-brandAccent/10 border-brandAccent text-gray-100 shadow-md shadow-brandAccent/5'
                              : 'bg-darkBg/30 border-borderDark hover:border-gray-500 text-gray-400'
                          }`}
                        >
                          <span className={`w-5 h-5 rounded border flex items-center justify-center text-xs font-bold mt-0.5 shrink-0 ${
                            isSelected ? 'bg-brandAccent border-transparent text-white' : 'border-gray-600 text-gray-500'
                          }`}>
                            {isSelected ? '✓' : ''}
                          </span>
                          <span className="text-xs font-bold text-gray-300 mt-0.5 shrink-0">{key}:</span>
                          <MathContent content={value} className="text-xs md:text-sm pt-0.5 leading-relaxed" />
                        </button>
                      );
                    })}
                  </div>
                )}

                {/* NAT (Numerical Input) */}
                {session.questions[currentIdx].format === 'NAT' && (
                  <div className="max-w-xs space-y-2">
                    <input
                      type="number"
                      step="any"
                      placeholder="Enter numerical value"
                      value={answers[session.questions[currentIdx].id] || ''}
                      onChange={(e) => handleNATChange(e.target.value)}
                      className="w-full bg-darkBg/30 border border-borderDark rounded-xl px-4 py-3 text-sm text-gray-200 focus:outline-none focus:border-brandPrimary transition-all placeholder:text-gray-600"
                    />
                    <p className="text-[10px] text-gray-500 leading-normal">
                      Provide a single decimal or integer value. For rounded answers, 2-decimal precision (e.g. 5.44) is standard for GATE.
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Bottom Nav Bar */}
            <div className="px-6 py-4 border-t border-borderDark/30 bg-darkBg/40 flex items-center justify-between">
              <div className="flex gap-2">
                <button
                  onClick={handleClear}
                  className="px-4 py-2.5 rounded-xl border border-borderDark text-xs font-bold hover:border-gray-500 hover:text-gray-300 transition-all"
                >
                  Clear Response
                </button>
                <button
                  onClick={handleMarkReview}
                  className="px-4 py-2.5 rounded-xl bg-purple-950/40 border border-purple-800 text-purple-300 text-xs font-bold hover:bg-purple-900/40 transition-all"
                >
                  Mark for Review & Next
                </button>
              </div>

              <div className="flex gap-2">
                <button
                  disabled={currentIdx === 0}
                  onClick={() => handleNavigate(currentIdx - 1)}
                  className="p-2.5 rounded-xl border border-borderDark text-gray-500 hover:text-gray-300 hover:border-gray-500 disabled:opacity-30 disabled:pointer-events-none transition-all"
                >
                  <ChevronLeft size={16} />
                </button>
                <button
                  disabled={currentIdx === session.questions.length - 1}
                  onClick={() => handleNavigate(currentIdx + 1)}
                  className="p-2.5 rounded-xl border border-borderDark text-gray-500 hover:text-gray-300 hover:border-gray-500 disabled:opacity-30 disabled:pointer-events-none transition-all"
                >
                  <ChevronRight size={16} />
                </button>
                <button
                  onClick={handleSaveNext}
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-brandPrimary to-brandAccent hover:opacity-90 active:scale-95 text-white text-xs font-bold shadow-md shadow-brandPrimary/10 transition-all"
                >
                  Save & Next
                </button>
              </div>
            </div>
          </div>

          {/* Question Palette Sidebar (Right 30%) */}
          <div className="w-80 flex flex-col bg-darkBg/40 overflow-y-auto">
            {/* Header section status */}
            <div className="p-6 border-b border-borderDark/30">
              <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-4">Question Palette</h3>
              
              <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-[10px] text-gray-400">
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded bg-brandGreen border border-brandGreen block" />
                  <span>Answered</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded bg-brandRed border border-brandRed block" />
                  <span>Not Answered</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded bg-purple-600 border border-purple-400 block" />
                  <span>Marked Review</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded bg-darkBg border border-borderDark block" />
                  <span>Not Visited</span>
                </div>
              </div>
            </div>

            {/* Questions Grid */}
            <div className="flex-1 p-6">
              <div className="grid grid-cols-5 gap-2">
                {session.questions.map((q, idx) => (
                  <button
                    key={q.id}
                    onClick={() => handleNavigate(idx)}
                    className={`w-10 h-10 rounded-lg border text-xs font-black flex items-center justify-center transition-all ${
                      getPaletteStatus(q.id)
                    } ${
                      currentIdx === idx ? 'ring-2 ring-brandPrimary ring-offset-2 ring-offset-darkBg' : ''
                    }`}
                  >
                    {idx + 1}
                  </button>
                ))}
              </div>
            </div>

            {/* Submit Block */}
            <div className="p-6 border-t border-borderDark/30">
              <button
                onClick={handleUserSubmit}
                disabled={loading}
                className="w-full bg-brandRed hover:bg-brandRed/80 text-white font-black text-xs rounded-xl py-3.5 flex items-center justify-center gap-1.5 shadow-lg shadow-brandRed/10 transition-all"
              >
                {loading ? <RefreshCw className="animate-spin" size={14} /> : null}
                SUBMIT EXAM PAPER
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 3. SUBMITTED RESULT PAGE */}
      {gameState === 'submitted' && result && (
        <div className="flex-1 overflow-y-auto py-10 px-6 max-w-5xl mx-auto w-full space-y-8 animate-fade-in">
          {/* Top Scorecard Widget */}
          <div className="bg-darkBg/60 border border-borderDark/80 rounded-3xl p-8 shadow-2xl relative overflow-hidden backdrop-blur-md">
            <div className="absolute top-0 right-0 w-32 h-32 bg-brandGreen/10 rounded-full blur-3xl" />
            <div className="absolute bottom-0 left-0 w-32 h-32 bg-brandPrimary/10 rounded-full blur-3xl" />

            <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-8">
              <div className="space-y-2 text-center md:text-left">
                <div className="flex items-center justify-center md:justify-start gap-2 text-brandGreen font-bold text-sm">
                  <CheckCircle2 size={18} /> MOCK EXAM COMPLETED
                </div>
                <h2 className="text-3xl font-black text-gray-100 tracking-wide uppercase">Your Score Card</h2>
                <div className="text-xs text-gray-400 font-semibold tracking-wider uppercase">
                  Rank Estimation & Performance breakdown
                </div>
              </div>

              {/* Score Display Circle */}
              <div className="flex items-center gap-6">
                <div className="flex flex-col items-center justify-center w-28 h-28 rounded-full border-4 border-brandPrimary bg-darkBg text-center shadow-lg shadow-brandPrimary/10">
                  <span className="text-2xl font-black text-gray-100">{result.score}</span>
                  <span className="text-[10px] text-gray-500 font-bold border-t border-borderDark pt-0.5 mt-0.5 px-3">
                    MAX: {result.max_score}
                  </span>
                </div>

                <div className="space-y-1">
                  <div className="text-xs text-gray-500 font-bold uppercase tracking-wider">Estimated AIR Bracket:</div>
                  <div className="text-sm font-black text-brandPrimary bg-brandPrimary/15 border border-brandPrimary/20 px-3 py-1.5 rounded-xl">
                    {getAIRRankEstimate(result.score, result.max_score)}
                  </div>
                  <div className="text-[10px] text-gray-400 pt-1 leading-normal max-w-xs">
                    *Estimated using accuracy weights, negative marking penalty, and time spent parameters.
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Metrics Cards */}
            <div className="grid grid-cols-3 gap-4 mt-8 pt-8 border-t border-borderDark/40">
              <div className="bg-darkBg/40 border border-borderDark/40 rounded-2xl p-4 text-center">
                <div className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-1">Total Questions</div>
                <div className="text-xl font-black text-gray-200">{result.total_questions}</div>
              </div>
              <div className="bg-darkBg/40 border border-borderDark/40 rounded-2xl p-4 text-center">
                <div className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-1">Time Spent</div>
                <div className="text-xl font-black text-gray-200">{Math.floor(result.time_spent_seconds / 60)} min</div>
              </div>
              <div className="bg-darkBg/40 border border-borderDark/40 rounded-2xl p-4 text-center">
                <div className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-1">Average Accuracy</div>
                <div className="text-xl font-black text-gray-200">
                  {Math.round((result.questions.filter(q => q.is_correct).length / result.total_questions) * 100)}%
                </div>
              </div>
            </div>
          </div>

          {/* Detailed Question Review Section */}
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-1 flex items-center gap-2">
              <BookOpen size={16} className="text-brandPrimary" /> DETAILED PAPER REVIEW
            </h3>

            <div className="space-y-6">
              {result.questions.map((q, idx) => {
                const isCorrect = q.is_correct;
                const hasAnswered = q.submitted_answer !== null && q.submitted_answer !== "" && (Array.isArray(q.submitted_answer) ? q.submitted_answer.length > 0 : true);

                return (
                  <div 
                    key={q.id} 
                    className={`bg-darkBg/40 border rounded-3xl p-6 space-y-4 transition-all duration-300 ${
                      !hasAnswered ? 'border-borderDark/60 opacity-80' :
                      isCorrect ? 'border-brandGreen/60 hover:border-brandGreen/100 shadow-md shadow-brandGreen/5' : 
                      'border-brandRed/60 hover:border-brandRed/100 shadow-md shadow-brandRed/5'
                    }`}
                  >
                    {/* Q Header */}
                    <div className="flex items-center justify-between border-b border-borderDark/20 pb-3">
                      <div className="flex items-center gap-2.5">
                        <span className={`text-xs font-black w-6 h-6 rounded-full flex items-center justify-center ${
                          !hasAnswered ? 'bg-gray-800 text-gray-400' :
                          isCorrect ? 'bg-brandGreen text-white' : 'bg-brandRed text-white'
                        }`}>
                          {idx + 1}
                        </span>
                        <span className="text-xs font-bold text-gray-300 uppercase tracking-wider">
                          Question {idx + 1} • {q.format} • {q.marks} Mark(s)
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wider ${
                          !hasAnswered ? 'bg-gray-800 text-gray-500' :
                          isCorrect ? 'bg-brandGreen/20 text-brandGreen' : 'bg-brandRed/20 text-brandRed'
                        }`}>
                          {!hasAnswered ? 'UNATTEMPTED' : isCorrect ? 'CORRECT' : 'INCORRECT'}
                        </span>
                        <button
                          onClick={() => toggleBookmark(q.id)}
                          className={`p-1.5 rounded-lg border transition-all ${
                            bookmarkedList.includes(q.id)
                              ? 'bg-brandAccent/20 border-brandAccent text-brandAccent'
                              : 'bg-darkBg/20 border-borderDark text-gray-500 hover:text-gray-300'
                          }`}
                          title="Bookmark Question"
                        >
                          <Star size={14} fill={bookmarkedList.includes(q.id) ? "currentColor" : "none"} />
                        </button>
                      </div>
                    </div>

                    {/* Question Content */}
                    <MathContent content={q.question_text} className="text-sm text-gray-200 font-medium" />

                    {/* Options (if multiple choice) */}
                    {q.options && (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs md:text-sm pl-2">
                        {Object.entries(q.options).map(([key, value]) => (
                          <div key={key} className="flex items-start gap-2 text-gray-400">
                            <span className="font-bold text-gray-200">{key}:</span>
                            <MathContent content={value} className="leading-relaxed" />
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Submission review block */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3 p-4 bg-darkBg/20 border border-borderDark/40 rounded-2xl text-xs">
                      <div>
                        <span className="text-gray-500 font-bold block uppercase tracking-wider mb-0.5">Your Submission:</span>
                        <span className={`font-black ${
                          !hasAnswered ? 'text-gray-600' :
                          isCorrect ? 'text-brandGreen' : 'text-brandRed'
                        }`}>
                          {!hasAnswered ? 'None' : Array.isArray(q.submitted_answer) ? q.submitted_answer.join(', ') : String(q.submitted_answer)}
                        </span>
                      </div>
                      <div>
                        <span className="text-gray-500 font-bold block uppercase tracking-wider mb-0.5">Correct Answer:</span>
                        <span className="font-black text-brandGreen">{q.correct_answer}</span>
                      </div>
                      <div>
                        <span className="text-gray-500 font-bold block uppercase tracking-wider mb-0.5">Time Spent:</span>
                        <span className="font-black text-gray-400">{q.time_spent_seconds} seconds</span>
                      </div>
                    </div>

                    {/* Tabbed Explanations Accordion */}
                    <div className="space-y-2 mt-4">
                      {/* Standard Solution */}
                      <details className="bg-darkBg/30 border border-borderDark/20 rounded-xl group overflow-hidden">
                        <summary className="px-4 py-3 text-xs font-bold text-gray-400 hover:text-gray-200 cursor-pointer flex items-center justify-between group-open:bg-darkBg/40 select-none">
                          <span>RIGOROUS STANDARD ROUTE</span>
                          <span className="text-gray-500 transition-transform group-open:rotate-180">▼</span>
                        </summary>
                        <div className="p-4 border-t border-borderDark/10">
                          <MathContent content={q.standard_solution} className="text-xs md:text-sm" />
                        </div>
                      </details>

                      {/* Alternative Solution */}
                      {q.alternative_solution && (
                        <details className="bg-darkBg/30 border border-borderDark/20 rounded-xl group overflow-hidden">
                          <summary className="px-4 py-3 text-xs font-bold text-gray-400 hover:text-gray-200 cursor-pointer flex items-center justify-between group-open:bg-darkBg/40 select-none">
                            <span>ALTERNATIVE MATHEMATICAL PATHWAY</span>
                            <span className="text-gray-500 transition-transform group-open:rotate-180">▼</span>
                          </summary>
                          <div className="p-4 border-t border-borderDark/10">
                            <MathContent content={q.alternative_solution} className="text-xs md:text-sm" />
                          </div>
                        </details>
                      )}

                      {/* Hacker Trick */}
                      {q.hacker_trick && (
                        <details className="bg-brandAccent/5 border border-brandAccent/20 rounded-xl group overflow-hidden">
                          <summary className="px-4 py-3 text-xs font-bold text-brandAccent hover:opacity-80 cursor-pointer flex items-center justify-between group-open:bg-brandAccent/10 select-none">
                            <span>HACKER MODE / SHORTCUT TRICKS</span>
                            <span className="text-brandAccent transition-transform group-open:rotate-180">▼</span>
                          </summary>
                          <div className="p-4 border-t border-brandAccent/10">
                            <MathContent content={q.hacker_trick} className="text-xs md:text-sm" />
                          </div>
                        </details>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex justify-center pt-4">
            <button
              onClick={exitResultView}
              className="bg-gradient-to-r from-brandPrimary to-brandAccent hover:opacity-90 active:scale-95 text-white font-black text-sm rounded-xl px-8 py-3.5 shadow-lg shadow-brandPrimary/10 transition-all"
            >
              EXIT REVIEW & BACK TO SETUP
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
