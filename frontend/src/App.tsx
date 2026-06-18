import { useState, useEffect, lazy, Suspense } from 'react';
import confetti from 'canvas-confetti';
import { 
  BookOpen, CheckCircle, XCircle, Clock, Zap, Cpu, Activity, GitMerge, Award, ChevronRight, Star, FileText, Keyboard, Grid, Book
} from 'lucide-react';

import { Scratchpad } from './components/Scratchpad';
import { CodeTracerView } from './components/CodeTracerView';
import { MathContent } from './components/MathContent';
import { ProfileSetup } from './components/ProfileSetup';
import { FormulaSheet } from './components/FormulaSheet';
import { BayesVisualizer } from './components/BayesVisualizer';
import { LinearAlgebraVisualizer } from './components/LinearAlgebraVisualizer';
import { SyllabusResources } from './components/SyllabusResources';
import PreparationTracker from './components/PreparationTracker';

// Lazy loaded heavy visual components
const MathPlotter = lazy(() => import('./components/MathPlotter').then(m => ({ default: m.MathPlotter })));
const AlgorithmicTrees = lazy(() => import('./components/AlgorithmicTrees').then(m => ({ default: m.AlgorithmicTrees })));
const MockTestPanel = lazy(() => import('./components/MockTestPanel').then(m => ({ default: m.MockTestPanel })));
const AnalyticsPanel = lazy(() => import('./components/AnalyticsPanel').then(m => ({ default: m.AnalyticsPanel })));

interface TopicNode {
  id: number;
  name: string;
  subject: string;
  parent_id: number | null;
  children: TopicNode[];
}

interface QuestionData {
  id: number;
  topic_id: number;
  format: 'MCQ' | 'MSQ' | 'NAT';
  question_text: string;
  options?: Record<string, string>;
  is_predicted_trend: boolean;
  difficulty: string;
  marks: number;
  standard_solution: string;
  alternative_solution?: string;
  hacker_trick?: string;
  visualization_payload?: any;
}

interface Profile {
  name: string;
  target_rank: number;
  exam_date: string;
}

const SuspenseLoader = () => (
  <div className="flex items-center justify-center p-12 text-xs text-gray-500 font-mono">
    <Zap className="animate-spin text-brandAccent mr-2" size={14} />
    Loading visual engine components...
  </div>
);

export default function App() {
  const [topics, setTopics] = useState<TopicNode[]>([]);
  const [selectedTopicId, setSelectedTopicId] = useState<number | null>(null);
  const [questions, setQuestions] = useState<QuestionData[]>([]);
  const [activeQuestion, setActiveQuestion] = useState<QuestionData | null>(null);
  
  // Navigation tabs
  const [activeTab, setActiveTab] = useState<'practice' | 'sandboxes' | 'analytics' | 'mocktest' | 'resources' | 'tracker'>('practice');
  const [sandboxTab, setSandboxTab] = useState<'code' | 'optimization' | 'trees' | 'probability' | 'linear_algebra'>('code');
  const [solutionTab, setSolutionTab] = useState<'standard' | 'alternative' | 'hacker'>('standard');
  
  // Practice filter states
  const [filterFormat, setFilterFormat] = useState<string>('all');
  const [filterDifficulty, setFilterDifficulty] = useState<string>('all');
  const [filterBookmarked, setFilterBookmarked] = useState<boolean>(false);
  const [filterPredictedTrend, setFilterPredictedTrend] = useState<boolean>(false);

  // Profile states
  const [profile, setProfile] = useState<Profile | null>(null);
  const [daysToGate, setDaysToGate] = useState(0);
  const [profileModalOpen, setProfileModalOpen] = useState(false);

  // Bookmarks state
  const [bookmarkedList, setBookmarkedList] = useState<number[]>([]);

  // Formula sheet state
  const [formulaSheetOpen, setFormulaSheetOpen] = useState(false);

  // Shortcuts overlay state
  const [showShortcutsModal, setShowShortcutsModal] = useState(false);

  // Practice states
  const [selectedOptions, setSelectedOptions] = useState<string[]>([]);
  const [natAnswer, setNatAnswer] = useState('');
  const [timerSeconds, setTimerSeconds] = useState(0);
  const [strokeCount, setStrokeCount] = useState(0);
  const [isTimerActive, setIsTimerActive] = useState(false);
  const [submissionResult, setSubmissionResult] = useState<{
    submitted: boolean;
    isCorrect: boolean;
    correctAnswer: string;
  } | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Calculate days difference
  const calculateDaysToGate = (dateStr: string) => {
    const today = new Date();
    const examDate = new Date(dateStr);
    const diff = examDate.getTime() - today.getTime();
    return Math.ceil(diff / (1000 * 60 * 60 * 24));
  };

  // Load syllabus tree topics and profile on mount
  useEffect(() => {
    fetch('http://localhost:8000/api/topics')
      .then(res => res.json())
      .then(data => {
        setTopics(data);
        if (data.length > 0 && data[0].children.length > 0) {
          setSelectedTopicId(data[0].children[0].id);
        }
      })
      .catch(err => console.error('Error fetching topics:', err));

    fetchBookmarks();
  }, []);

  // Fetch bookmarks
  const fetchBookmarks = async () => {
    try {
      const res = await fetch('http://localhost:8000/api/bookmarks');
      if (res.ok) {
        const data = await res.json();
        setBookmarkedList(data);
      }
    } catch (e) {
      console.error('Failed to load bookmarks:', e);
    }
  };

  // Toggle bookmark on question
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

  // Load questions based on topic and filters
  const fetchQuestions = async () => {
    if (selectedTopicId === null) return;
    
    setSubmissionResult(null);
    setSelectedOptions([]);
    setNatAnswer('');
    setTimerSeconds(0);
    setStrokeCount(0);
    stopTimer();

    let url = `http://localhost:8000/api/questions?topic_id=${selectedTopicId}`;
    if (filterFormat !== 'all') url += `&format=${filterFormat}`;
    if (filterDifficulty !== 'all') url += `&difficulty=${filterDifficulty}`;
    if (filterBookmarked) url += `&bookmarked_only=true`;

    try {
      const res = await fetch(url);
      const data = await res.json();
      
      let filteredData = data;
      if (filterPredictedTrend) {
        filteredData = data.filter((q: any) => q.is_predicted_trend);
      }

      setQuestions(filteredData);
      if (filteredData.length > 0) {
        loadQuestion(filteredData[0]);
      } else {
        setActiveQuestion(null);
      }
    } catch (err) {
      console.error('Error loading questions:', err);
    }
  };

  // Trigger query load when selected topic or filters change
  useEffect(() => {
    fetchQuestions();
  }, [selectedTopicId, filterFormat, filterDifficulty, filterBookmarked, filterPredictedTrend]);

  // Practice Timer loop
  useEffect(() => {
    let interval: any = null;
    if (isTimerActive) {
      interval = setInterval(() => {
        setTimerSeconds(prev => prev + 1);
      }, 1000);
    } else {
      if (interval) clearInterval(interval);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isTimerActive]);

  // Global Keyboard Shortcuts Listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ignore when user is actively entering text
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return;
      }

      if (e.key === 'ArrowLeft') {
        const idx = questions.findIndex(q => q.id === activeQuestion?.id);
        if (idx > 0) loadQuestion(questions[idx - 1]);
      } else if (e.key === 'ArrowRight') {
        const idx = questions.findIndex(q => q.id === activeQuestion?.id);
        if (idx !== -1 && idx < questions.length - 1) loadQuestion(questions[idx + 1]);
      } else if (e.key === 's' || e.key === 'S') {
        if (activeTab === 'practice' && !submissionResult?.submitted) {
          handleSubmit();
        }
      } else if (e.key === 'f' || e.key === 'F') {
        setFormulaSheetOpen(prev => !prev);
      } else if (e.key === 'm' || e.key === 'M') {
        setActiveTab('mocktest');
      } else if (e.key === 'r' || e.key === 'R') {
        setActiveTab('resources');
      } else if (e.key === '?') {
        setShowShortcutsModal(prev => !prev);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [questions, activeQuestion, activeTab, submissionResult, selectedOptions, natAnswer, timerSeconds, strokeCount]);

  const loadQuestion = (q: QuestionData) => {
    setActiveQuestion(q);
    setSubmissionResult(null);
    setSelectedOptions([]);
    setNatAnswer('');
    setTimerSeconds(0);
    setStrokeCount(0);
    setSolutionTab('standard');
    startTimer();
  };

  const startTimer = () => setIsTimerActive(true);
  const stopTimer = () => setIsTimerActive(false);

  const toggleOption = (opt: string) => {
    if (activeQuestion?.format === 'MCQ') {
      setSelectedOptions([opt]);
    } else {
      setSelectedOptions(prev => 
        prev.includes(opt) ? prev.filter(x => x !== opt) : [...prev, opt]
      );
    }
  };

  const handleSubmit = async () => {
    if (!activeQuestion) return;
    setIsSubmitting(true);
    stopTimer();
    
    const ans = activeQuestion.format === 'NAT' ? natAnswer : selectedOptions;
    
    try {
      const res = await fetch(`http://localhost:8000/api/questions/${activeQuestion.id}/submit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          answer: ans,
          elapsed_time_seconds: timerSeconds,
          scratchpad_stroke_count: strokeCount
        })
      });
      const result = await res.json();
      
      setSubmissionResult({
        submitted: true,
        isCorrect: result.is_correct,
        correctAnswer: result.correct_answer
      });
      
      if (result.is_correct) {
        // High-performance particle physics confetti
        confetti({
          particleCount: 80,
          spread: 60,
          origin: { y: 0.8 },
          colors: ['#a855f7', '#6366f1', '#10b981']
        });
      }
    } catch (err) {
      console.error('Submission failed:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatTimer = (sec: number) => {
    const mins = Math.floor(sec / 60);
    const secs = sec % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  const handleProfileSaved = (p: Profile) => {
    setProfile(p);
    setDaysToGate(calculateDaysToGate(p.exam_date));
  };

  const getInitials = (fullName: string) => {
    return fullName
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-darkBg text-gray-200 relative">
      {/* Animated Background Orbs */}
      <div className="bg-orb bg-orb-1" />
      <div className="bg-orb bg-orb-2" />
      <div className="bg-orb bg-orb-3" />
      {/* Profile Modal */}
      <ProfileSetup 
        onProfileSaved={handleProfileSaved} 
        triggerOpen={profileModalOpen} 
        onClose={() => setProfileModalOpen(false)} 
      />

      {/* Keyboard Shortcuts Overlay Modal */}
      {showShortcutsModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-md p-4 animate-fade-in">
          <div className="glass-panel-elevated border border-borderMid rounded-3xl p-7 shadow-2xl max-w-sm w-full relative animate-scale-in">
            {/* Glow top line */}
            <div className="glow-line-h mb-5 absolute top-0 left-8 right-8 rounded-full" />
            <h3 className="text-sm font-bold text-white flex items-center gap-2.5 mb-5 tracking-wide">
              <span className="p-1.5 rounded-lg bg-brandPrimary/20 border border-brandPrimary/30">
                <Keyboard size={14} className="text-brandPrimary" />
              </span>
              Keyboard Shortcuts
            </h3>
            <ul className="text-xs text-textSecondary space-y-2.5">
              {[
                { label: 'Previous Question', key: '←' },
                { label: 'Next Question', key: '→' },
                { label: 'Submit Answer', key: 'S' },
                { label: 'Toggle Formula Sheet', key: 'F' },
                { label: 'Go to Mock Test', key: 'M' },
                { label: 'Syllabus Resources', key: 'R' },
                { label: 'Show/Hide Shortcuts', key: '?' },
              ].map(({ label, key }) => (
                <li key={key} className="flex justify-between items-center py-2 border-b border-borderDark/40 last:border-0">
                  <span className="text-textSecondary">{label}</span>
                  <kbd className="px-2.5 py-1 rounded-lg bg-surfaceBg border border-borderMid text-white font-bold font-mono text-[11px] shadow-sm">{key}</kbd>
                </li>
              ))}
            </ul>
            <button
              onClick={() => setShowShortcutsModal(false)}
              className="mt-5 w-full btn-ghost rounded-xl py-2.5 text-xs font-bold transition-all"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* Floating Formula Sheet Slide-over */}
      <FormulaSheet isOpen={formulaSheetOpen} onClose={() => setFormulaSheetOpen(false)} />

      {/* 1. SIDEBAR: SYLLABUS TAXONOMY TREE */}
      <aside className="w-72 bg-[#060610]/95 border-r border-borderDark/80 flex flex-col h-full flex-shrink-0 select-none relative z-10 backdrop-blur-sm">
        
        {/* Logo / Header */}
        <div className="p-5 border-b border-borderDark/60 flex items-center gap-3.5">
          <div className="relative">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-brandPrimary via-brandViolet to-brandAccent flex items-center justify-center shadow-glow animate-pulse-glow">
              <Zap className="text-white" size={17} fill="rgba(255,255,255,0.3)" />
            </div>
            <div className="absolute -inset-0.5 rounded-xl bg-gradient-to-tr from-brandPrimary to-brandAccent opacity-30 blur-sm -z-10" />
          </div>
          <div>
            <h1 className="font-black text-sm tracking-tight text-white leading-tight">GATE DA Platform</h1>
            <span className="text-[9px] bg-gradient-to-r from-brandPrimary to-brandAccent bg-clip-text text-transparent font-black tracking-[0.2em] uppercase">AIR &lt; 100 Edition</span>
          </div>
        </div>

        {/* Sidebar Profile Card */}
        {profile && (
          <div className="mx-3 my-3 p-3.5 rounded-2xl border border-borderDark/60 flex items-center justify-between group relative overflow-hidden transition-all duration-300 hover:border-brandPrimary/30 bg-gradient-to-br from-surfaceBg to-panelBg">
            {/* Subtle gradient shimmer */}
            <div className="absolute inset-0 bg-gradient-to-r from-brandPrimary/0 via-brandPrimary/5 to-brandViolet/0 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
            <div className="flex items-center gap-2.5 relative">
              <div className="relative">
                <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-brandPrimary to-brandAccent flex items-center justify-center text-[11px] font-black text-white shadow-glow">
                  {getInitials(profile.name)}
                </div>
                <div className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-brandGreen border-2 border-panelBg" />
              </div>
              <div className="overflow-hidden">
                <div className="font-bold text-xs text-white truncate max-w-[100px]" title={profile.name}>{profile.name}</div>
                <div className="text-[9px] text-textMuted font-semibold tracking-widest uppercase">Target AIR {profile.target_rank}</div>
              </div>
            </div>
            
            <div className="text-right shrink-0 relative">
              <div className="text-sm font-black text-transparent bg-gradient-to-b from-brandCyan to-brandPrimary bg-clip-text">
                {daysToGate >= 0 ? daysToGate : 0}
              </div>
              <div className="text-[8px] text-textMuted font-bold uppercase tracking-widest">DAYS LEFT</div>
            </div>

            {/* Quick Edit Overlay */}
            <button 
              onClick={() => setProfileModalOpen(true)}
              className="absolute inset-0 w-full h-full bg-panelBg/90 backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-all duration-200 flex items-center justify-center text-[10px] font-bold text-brandPrimary uppercase tracking-widest rounded-2xl border border-brandPrimary/20"
            >
              ✏️ Edit Profile
            </button>
          </div>
        )}

        {/* Syllabus Hierarchy list */}
        <div className="flex-grow overflow-auto p-3 flex flex-col gap-3 custom-scrollbar">
          <div className="flex items-center gap-2 px-2 py-1">
            <div className="h-px flex-1 bg-gradient-to-r from-brandPrimary/30 to-transparent" />
            <div className="text-[9px] uppercase font-bold text-textMuted tracking-[0.15em]">Syllabus</div>
            <div className="h-px flex-1 bg-gradient-to-l from-brandPrimary/30 to-transparent" />
          </div>
          
          <nav className="flex flex-col gap-2">
            {topics.map(subject => (
              <div key={subject.id} className="flex flex-col gap-0.5">
                {/* Subject Label */}
                <div className="flex items-center gap-2 px-2.5 py-2 rounded-lg">
                  <div className="w-4 h-4 rounded-md bg-brandPrimary/15 flex items-center justify-center">
                    <BookOpen size={10} className="text-brandPrimary" />
                  </div>
                  <span className="text-[10px] font-bold text-textMuted uppercase tracking-wider">{subject.name}</span>
                </div>
                
                {/* Child Subtopics */}
                <div className="flex flex-col gap-0.5 pl-2">
                  {subject.children.map(sub => {
                    const isSelected = selectedTopicId === sub.id;
                    return (
                      <button
                        key={sub.id}
                        onClick={() => {
                          setSelectedTopicId(sub.id);
                          if (activeTab !== 'practice') {
                            setActiveTab('practice');
                          }
                        }}
                        className={`topic-item flex items-center justify-between text-left px-3 py-2 rounded-lg text-xs transition-all duration-200 ${
                          isSelected 
                            ? 'active bg-gradient-to-r from-brandPrimary/20 to-brandViolet/10 text-white border border-brandPrimary/30 font-semibold shadow-sm' 
                            : 'text-textSecondary hover:text-textPrimary hover:bg-surfaceBg/80'
                        }`}
                      >
                        <span className="truncate pr-1">{sub.name}</span>
                        {isSelected ? (
                          <div className="w-1.5 h-1.5 rounded-full bg-brandPrimary flex-shrink-0 shadow-glow-sm" />
                        ) : (
                          <ChevronRight size={10} className="flex-shrink-0 opacity-40" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </nav>
        </div>

        {/* Global tab navigator */}
        <div className="p-3 border-t border-borderDark/60">
          <div className="flex items-center gap-2 mb-2.5 px-1">
            <div className="h-px flex-1 bg-gradient-to-r from-borderMid to-transparent" />
            <span className="text-[9px] text-textMuted uppercase tracking-[0.15em] font-bold">Navigation</span>
            <div className="h-px flex-1 bg-gradient-to-l from-borderMid to-transparent" />
          </div>
          <div className="flex flex-col gap-1">
            {([
              { key: 'practice', icon: BookOpen, label: 'Question Practice' },
              { key: 'mocktest', icon: FileText, label: 'Full Mock Exam' },
              { key: 'sandboxes', icon: Cpu, label: 'Visualizations' },
              { key: 'analytics', icon: Award, label: 'Performance Analytics' },
              { key: 'resources', icon: Book, label: 'Syllabus Resources' },
              { key: 'tracker', icon: Activity, label: 'Prep Tracker' },
            ] as const).map(({ key, icon: Icon, label }) => (
              <button
                key={key}
                onClick={() => setActiveTab(key)}
                className={`nav-item w-full py-2.5 px-3.5 rounded-xl text-xs font-semibold transition-all duration-200 flex items-center gap-2.5 ${
                  activeTab === key 
                    ? 'active bg-gradient-to-r from-brandPrimary/20 to-brandViolet/10 text-white border border-brandPrimary/40 shadow-glow-sm' 
                    : 'text-textSecondary hover:text-textPrimary hover:bg-surfaceBg/80 border border-transparent'
                }`}
              >
                <div className={`p-1 rounded-lg transition-all ${activeTab === key ? 'bg-brandPrimary/30' : 'bg-white/5'}`}>
                  <Icon size={12} />
                </div>
                {label}
              </button>
            ))}
          </div>
        </div>
      </aside>

      {/* 2. MAIN WORKSPACE AREA */}
      <main className="flex-grow flex flex-col h-full overflow-hidden bg-darkBg relative z-10">
        
        {/* Top Navbar — Premium */}
        <header className="h-14 border-b border-borderDark/60 px-6 flex items-center justify-between flex-shrink-0" style={{background: 'rgba(6,6,16,0.85)', backdropFilter: 'blur(20px)'}}>
          {/* Breadcrumb */}
          <div className="flex items-center gap-2.5">
            <div className="flex items-center gap-1.5 text-xs">
              <span className="text-textMuted font-mono">Workspace</span>
              <ChevronRight size={12} className="text-textMuted" />
              <span className="font-semibold text-white tracking-wide">
                {activeTab === 'practice' ? 'Question Practice' : 
                 activeTab === 'mocktest' ? 'GATE Exam Simulation' :
                 activeTab === 'sandboxes' ? 'Interactive Sandboxes' : 
                 activeTab === 'resources' ? 'Syllabus Resources' :
                 activeTab === 'tracker' ? 'Preparation Tracker' :
                 'Performance Analytics'}
              </span>
            </div>
            {activeTab === 'practice' && (
              <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-brandPrimary/10 border border-brandPrimary/20 text-xs font-mono text-brandCyan">
                <Clock size={11} />
                <span>{formatTimer(timerSeconds)}</span>
              </div>
            )}
          </div>
          
          <div className="flex items-center gap-2">
            {/* Formula sheet button */}
            <button
              onClick={() => setFormulaSheetOpen(prev => !prev)}
              className="btn-ghost px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all"
            >
              <FileText size={13} />
              Formulas
              <kbd className="text-[9px] bg-panelBg px-1.5 py-0.5 border border-borderMid rounded-md font-mono">F</kbd>
            </button>

            {/* Shortcuts help button */}
            <button
              onClick={() => setShowShortcutsModal(true)}
              className="btn-ghost p-2 rounded-xl transition-all"
              title="Keyboard Shortcuts"
            >
              <Keyboard size={14} />
            </button>

            {/* Status indicator */}
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-brandGreen/10 border border-brandGreen/20 text-xs">
              <span className="w-1.5 h-1.5 rounded-full bg-brandGreen animate-pulse" />
              <span className="font-medium text-brandGreen">Live</span>
            </div>
          </div>
        </header>

        {/* Content Body */}
        <section className="flex-grow overflow-auto p-5 custom-scrollbar">
          
          {/* TAB 1: QUESTION PRACTICE MODE */}
          {activeTab === 'practice' && (
            <div className="flex flex-col gap-4 h-full animate-fade-in">
              
              {/* Premium Practice Filter Bar */}
              <div className="glass-panel-elevated border border-borderDark/60 rounded-2xl p-3.5 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-4 text-xs">
                  {/* Format Filter */}
                  <div className="flex items-center gap-2.5">
                    <span className="text-textMuted font-bold uppercase text-[9px] tracking-wider">Type</span>
                    <div className="flex bg-darkBg/80 border border-borderDark rounded-lg p-0.5">
                      {['all', 'MCQ', 'MSQ', 'NAT'].map((fmt) => (
                        <button
                          key={fmt}
                          onClick={() => setFilterFormat(fmt)}
                          className={`px-3 py-1.5 rounded-md text-[10px] font-bold transition-all duration-200 ${
                            filterFormat === fmt 
                              ? fmt === 'MCQ' ? 'bg-brandPrimary/80 text-white shadow-glow-sm'
                                : fmt === 'MSQ' ? 'bg-brandCyan/70 text-white'
                                : fmt === 'NAT' ? 'bg-brandAmber/70 text-white'
                                : 'bg-brandPrimary text-white shadow-glow-sm'
                              : 'text-textMuted hover:text-textPrimary'
                          }`}
                        >
                          {fmt === 'all' ? 'All' : fmt}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="w-px h-5 bg-borderDark" />

                  {/* Difficulty Filter */}
                  <div className="flex items-center gap-2.5">
                    <span className="text-textMuted font-bold uppercase text-[9px] tracking-wider">Level</span>
                    <div className="flex bg-darkBg/80 border border-borderDark rounded-lg p-0.5">
                      {['all', 'easy', 'medium', 'hard'].map((diff) => (
                        <button
                          key={diff}
                          onClick={() => setFilterDifficulty(diff)}
                          className={`px-3 py-1.5 rounded-md text-[10px] font-bold transition-all duration-200 ${
                            filterDifficulty === diff 
                              ? diff === 'easy' ? 'bg-brandGreen/70 text-white'
                                : diff === 'medium' ? 'bg-brandAmber/70 text-white'
                                : diff === 'hard' ? 'bg-brandRed/70 text-white'
                                : 'bg-brandPrimary text-white'
                              : 'text-textMuted hover:text-textPrimary'
                          }`}
                        >
                          {diff === 'all' ? 'All' : diff.charAt(0).toUpperCase() + diff.slice(1)}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3 text-xs">
                  <label className="flex items-center gap-2 cursor-pointer select-none px-3 py-1.5 rounded-lg border border-borderDark hover:border-brandAccent/40 transition-all">
                    <input
                      type="checkbox"
                      checked={filterBookmarked}
                      onChange={(e) => setFilterBookmarked(e.target.checked)}
                      className="rounded border-borderDark text-brandAccent focus:ring-brandAccent bg-darkBg"
                    />
                    <span className={`flex items-center gap-1.5 font-semibold ${filterBookmarked ? 'text-brandAccent' : 'text-textMuted'}`}>
                      <Star size={11} fill={filterBookmarked ? 'currentColor' : 'none'} /> Bookmarked
                    </span>
                  </label>

                  <label className="flex items-center gap-2 cursor-pointer select-none px-3 py-1.5 rounded-lg border border-borderDark hover:border-brandViolet/40 transition-all">
                    <input
                      type="checkbox"
                      checked={filterPredictedTrend}
                      onChange={(e) => setFilterPredictedTrend(e.target.checked)}
                      className="rounded border-borderDark text-brandAccent focus:ring-brandAccent bg-darkBg"
                    />
                    <span className={`font-semibold ${filterPredictedTrend ? 'text-brandViolet' : 'text-textMuted'}`}>
                      🔥 Predicted Trends
                    </span>
                  </label>
                </div>
              </div>

              {/* Questions Workspace grid */}
              <div className="grid grid-cols-1 xl:grid-cols-5 gap-6 items-start flex-grow">
                {/* Question & Solution Panel (3 Columns) */}
                <div className="xl:col-span-3 flex flex-col gap-5">
                  {activeQuestion ? (
                    <>
                      {/* The Question Card — Premium */}
                      <div className="glass-panel-elevated rounded-2xl p-6 border border-borderDark/70 relative overflow-hidden transition-all duration-300">
                        {/* Decorative top gradient line */}
                        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-brandPrimary/60 to-transparent" />
                        
                        <div className="flex items-center justify-between mb-5 pb-4 border-b border-borderDark/40">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wide ${
                              activeQuestion.format === 'MCQ' ? 'badge-mcq' :
                              activeQuestion.format === 'MSQ' ? 'badge-msq' : 'badge-nat'
                            }`}>
                              {activeQuestion.format}
                            </span>
                            
                            <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wide ${
                              activeQuestion.difficulty === 'easy' ? 'badge-easy' :
                              activeQuestion.difficulty === 'medium' ? 'badge-medium' : 'badge-hard'
                            }`}>
                              {activeQuestion.difficulty}
                            </span>

                            <span className="px-2.5 py-1 rounded-full text-[10px] font-semibold bg-white/5 border border-white/8 text-textSecondary">
                              {activeQuestion.marks} mark{activeQuestion.marks > 1 ? 's' : ''}
                            </span>
                            
                            {activeQuestion.is_predicted_trend && (
                              <span className="px-2.5 py-1 rounded-full bg-brandViolet/15 border border-brandViolet/30 text-brandViolet text-[9px] font-bold uppercase tracking-widest flex items-center gap-1">
                                <span className="w-1.5 h-1.5 rounded-full bg-brandViolet animate-pulse" /> Predicted
                              </span>
                            )}
                          </div>

                          {/* Bookmark Star Toggle */}
                          <button
                            onClick={() => toggleBookmark(activeQuestion.id)}
                            className={`p-2 rounded-xl border transition-all duration-200 ${
                              bookmarkedList.includes(activeQuestion.id)
                                ? 'bg-brandAmber/20 border-brandAmber/50 text-brandAmber shadow-sm'
                                : 'bg-transparent border-borderDark text-textMuted hover:text-white hover:border-borderMid'
                            }`}
                            title="Bookmark Question"
                          >
                            <Star size={14} fill={bookmarkedList.includes(activeQuestion.id) ? "currentColor" : "none"} />
                          </button>
                        </div>
                        
                        <MathContent 
                          content={activeQuestion.question_text}
                          className="text-gray-100 text-sm mb-6 font-medium leading-relaxed"
                        />

                        {/* Options or NAT inputs */}
                        {activeQuestion.format === 'MCQ' || activeQuestion.format === 'MSQ' ? (
                          <div className="flex flex-col gap-2">
                            {Object.entries(activeQuestion.options || {}).map(([key, val]) => {
                              const isSelected = selectedOptions.includes(key);
                              return (
                                <button
                                  key={key}
                                  onClick={() => toggleOption(key)}
                                  className={`option-item w-full flex items-center text-left p-4 rounded-xl text-sm transition-all duration-200 ${
                                    isSelected ? 'selected' : ''
                                  }`}
                                >
                                  <span className="flex items-center gap-3.5 w-full">
                                    <span className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-mono font-bold flex-shrink-0 transition-all ${
                                      isSelected 
                                        ? 'bg-brandPrimary text-white shadow-glow-sm' 
                                        : 'bg-surfaceBg border border-borderMid text-textMuted'
                                    }`}>
                                      {key}
                                    </span>
                                    <MathContent content={val} className="leading-relaxed text-xs text-textPrimary" />
                                  </span>
                                </button>
                              );
                            })}
                          </div>
                        ) : (
                          <div className="flex flex-col gap-2.5 max-w-xs">
                            <label className="text-[10px] text-textMuted font-bold uppercase tracking-wider">Numerical Answer</label>
                            <input
                              type="number"
                              step="any"
                              value={natAnswer}
                              onChange={(e) => setNatAnswer(e.target.value)}
                              className="bg-surfaceBg border border-borderMid rounded-xl px-4 py-3 text-sm text-textPrimary focus:outline-none focus:border-brandPrimary/60 focus:ring-1 focus:ring-brandPrimary/30 placeholder-textMuted transition-all"
                              placeholder="e.g. 5.44"
                            />
                          </div>
                        )}

                        {/* Submit Trigger */}
                        {!submissionResult?.submitted ? (
                          <button
                            onClick={handleSubmit}
                            disabled={isSubmitting || (activeQuestion.format !== 'NAT' && selectedOptions.length === 0) || (activeQuestion.format === 'NAT' && !natAnswer)}
                            className="mt-6 btn-primary px-6 py-3 rounded-xl text-sm font-bold disabled:opacity-40 disabled:cursor-not-allowed disabled:transform-none flex items-center gap-2"
                          >
                            {isSubmitting ? (
                              <><Zap size={14} className="animate-spin" /> Evaluating...</>
                            ) : (
                              <><CheckCircle size={14} /> Submit Answer</>
                            )}
                          </button>
                        ) : (
                          <div className="mt-6 flex items-center gap-3 flex-wrap animate-scale-in">
                            <div className={`px-4 py-2.5 rounded-xl border flex items-center gap-2.5 text-sm font-bold flex-1 ${
                              submissionResult.isCorrect 
                                ? 'bg-brandGreen/10 border-brandGreen/30 text-brandGreen shadow-glow-green' 
                                : 'bg-brandRed/10 border-brandRed/30 text-brandRed'
                            }`}>
                              {submissionResult.isCorrect 
                                ? <><CheckCircle size={18} /> <span>Correct! Well done.</span></> 
                                : <><XCircle size={18} /> <span>Incorrect. Answer: <strong>{submissionResult.correctAnswer}</strong></span></>
                              }
                            </div>
                            
                            <button
                              onClick={() => {
                                const idx = questions.findIndex(q => q.id === activeQuestion.id);
                                if (idx !== -1 && idx < questions.length - 1) {
                                  loadQuestion(questions[idx + 1]);
                                } else {
                                  fetchQuestions();
                                }
                              }}
                              className="btn-ghost px-5 py-2.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all"
                            >
                              Next <ChevronRight size={14} />
                            </button>
                          </div>
                        )}
                      </div>

                      {/* Multi-Route Solution panel (Shown after submit) */}
                      {submissionResult?.submitted && (
                        <div className="glass-panel-elevated rounded-2xl p-5 border border-borderDark/60 flex flex-col gap-4 animate-fade-in">
                          {/* Top line glow */}
                          <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-brandCyan/40 to-transparent" />
                          <div className="flex items-center justify-between pb-3 border-b border-borderDark/40">
                            <div className="flex items-center gap-2.5">
                              <div className="p-1.5 rounded-lg bg-brandCyan/15 border border-brandCyan/20">
                                <Zap size={13} className="text-brandCyan" />
                              </div>
                              <h4 className="font-bold text-white text-sm">Solution Engine</h4>
                            </div>
                            
                            {/* Tabs */}
                            <div className="flex bg-darkBg/80 rounded-lg p-1 border border-borderDark/60">
                              {([['standard', 'Standard'], ['alternative', 'Alternate'], ['hacker', '⚡ Tricks']] as const).map(([k, label]) => (
                                <button
                                  key={k}
                                  onClick={() => setSolutionTab(k)}
                                  className={`px-3 py-1 rounded-md text-[10px] font-bold transition-all ${
                                    solutionTab === k 
                                      ? 'bg-brandPrimary text-white shadow-glow-sm' 
                                      : 'text-textMuted hover:text-textPrimary'
                                  }`}
                                >
                                  {label}
                                </button>
                              ))}
                            </div>
                          </div>

                          {/* Rendering selected Solution Tab */}
                          <div className="text-xs leading-relaxed text-gray-300 overflow-auto max-h-[320px] p-1.5">
                            {solutionTab === 'standard' && (
                              <MathContent
                                content={activeQuestion.standard_solution}
                                className="text-gray-300"
                              />
                            )}
                            {solutionTab === 'alternative' && (
                              activeQuestion.alternative_solution 
                                ? <MathContent content={activeQuestion.alternative_solution} className="text-gray-300" />
                                : <span className="text-gray-500 italic">No alternative mathematical route necessary for this syllabus node.</span>
                            )}
                            {solutionTab === 'hacker' && (
                              activeQuestion.hacker_trick 
                                ? <MathContent content={activeQuestion.hacker_trick} className="text-gray-300" />
                                : <span className="text-gray-500 italic">No eigenvalue trace shortcuts or boundary invariants apply to this topic.</span>
                            )}
                          </div>

                          {/* Automatic visualization bindings */}
                          {activeQuestion.visualization_payload && (
                            <div className="border-t border-borderDark mt-4 pt-4">
                              <h5 className="text-[11px] font-semibold uppercase text-brandAccent tracking-wider mb-3">Linked Step-by-Step Visualizer</h5>
                              
                              <Suspense fallback={<SuspenseLoader />}>
                                {/* If it's a python execution tracer question */}
                                {activeQuestion.visualization_payload.code && (
                                  <CodeTracerView initialCode={activeQuestion.visualization_payload.code} />
                                )}
                                
                                {/* If it's a mathematical optimization question */}
                                {activeQuestion.visualization_payload.expr && (
                                  <MathPlotter 
                                    initialExpr={activeQuestion.visualization_payload.expr}
                                    initialStartX={activeQuestion.visualization_payload.start?.[0]}
                                    initialStartY={activeQuestion.visualization_payload.start?.[1]}
                                    initialLr={activeQuestion.visualization_payload.lr}
                                  />
                                )}

                                {/* If it's an Alpha-Beta search tree question */}
                                {(activeQuestion.visualization_payload.tree || activeQuestion.visualization_payload.alphaBeta) && (
                                  <AlgorithmicTrees initialAlgo="alphabeta" />
                                )}

                                {/* If it's an A* search tree question */}
                                {(activeQuestion.visualization_payload.heuristic_type || activeQuestion.visualization_payload.algorithm === 'A*') && (
                                  <AlgorithmicTrees initialAlgo="astar" />
                                )}

                                {/* If it's a Decision Tree splitting question */}
                                {(activeQuestion.visualization_payload.class_counts || activeQuestion.visualization_payload.parent) && (
                                  <AlgorithmicTrees initialAlgo="decisiontree" />
                                )}

                                {/* If it's a Bayes Theorem probability diagnostic question */}
                                {(activeQuestion.visualization_payload.prevalence !== undefined) && (
                                  <BayesVisualizer 
                                    initialPrevalence={activeQuestion.visualization_payload.prevalence}
                                    initialSensitivity={activeQuestion.visualization_payload.sensitivity}
                                    initialSpecificity={activeQuestion.visualization_payload.specificity}
                                  />
                                )}

                                {/* If it's a Linear Algebra transformation/equations question */}
                                {activeQuestion.visualization_payload.matrix && (
                                  <LinearAlgebraVisualizer 
                                    initialMatrix={activeQuestion.visualization_payload.matrix}
                                    initialRhs={activeQuestion.visualization_payload.rhs || []}
                                  />
                                )}
                              </Suspense>
                            </div>
                          )}
                        </div>
                      )}
                    </>
                  ) : (
                    <div className="glass-panel rounded-2xl p-6 border border-borderDark flex flex-col items-center justify-center text-gray-400 text-xs min-h-[300px]">
                      <span>No questions match the current filter selection.</span>
                      <button 
                        onClick={() => {
                          setFilterFormat('all');
                          setFilterDifficulty('all');
                          setFilterBookmarked(false);
                          setFilterPredictedTrend(false);
                        }}
                        className="mt-3 text-xs bg-darkBg border border-borderDark rounded-xl px-4 py-2 hover:border-gray-500 text-white"
                      >
                        Reset Filters
                      </button>
                    </div>
                  )}
                </div>

                {/* Side: Workspace Virtual Scratchpad (2 Columns) */}
                <div className="xl:col-span-2 h-full">
                  <Scratchpad 
                    onStrokeCountChange={setStrokeCount} 
                    strokeCount={strokeCount} 
                  />
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: FULL MOCK EXAM MODE */}
          {activeTab === 'mocktest' && (
            <Suspense fallback={<SuspenseLoader />}>
              <MockTestPanel />
            </Suspense>
          )}

          {/* TAB 3: VISUALIZATION SANDBOXES */}
          {activeTab === 'sandboxes' && (
            <div className="flex flex-col gap-5 h-full">
              
              {/* Sandbox selector bar */}
              <div className="flex bg-[#111122] rounded-xl p-1.5 border border-borderDark text-xs self-start gap-1">
                <button
                  onClick={() => setSandboxTab('code')}
                  className={`px-3 py-1.5 rounded-lg font-bold transition-all flex items-center gap-1.5 ${
                    sandboxTab === 'code' ? 'bg-brandPrimary text-white' : 'text-gray-400 hover:text-white'
                  }`}
                >
                  <Cpu size={14} />
                  Code Execution Tracer
                </button>
                <button
                  onClick={() => setSandboxTab('optimization')}
                  className={`px-3 py-1.5 rounded-lg font-bold transition-all flex items-center gap-1.5 ${
                    sandboxTab === 'optimization' ? 'bg-brandPrimary text-white' : 'text-gray-400 hover:text-white'
                  }`}
                >
                  <Activity size={14} />
                  Math Optimization Plotter
                </button>
                <button
                  onClick={() => setSandboxTab('trees')}
                  className={`px-3 py-1.5 rounded-lg font-bold transition-all flex items-center gap-1.5 ${
                    sandboxTab === 'trees' ? 'bg-brandPrimary text-white' : 'text-gray-400 hover:text-white'
                  }`}
                >
                  <GitMerge size={14} />
                  Algorithmic Trees
                </button>
                <button
                  onClick={() => setSandboxTab('probability')}
                  className={`px-3 py-1.5 rounded-lg font-bold transition-all flex items-center gap-1.5 ${
                    sandboxTab === 'probability' ? 'bg-brandPrimary text-white' : 'text-gray-400 hover:text-white'
                  }`}
                >
                  <Activity size={14} />
                  Probability/Bayes
                </button>
                <button
                  onClick={() => setSandboxTab('linear_algebra')}
                  className={`px-3 py-1.5 rounded-lg font-bold transition-all flex items-center gap-1.5 ${
                    sandboxTab === 'linear_algebra' ? 'bg-brandPrimary text-white' : 'text-gray-400 hover:text-white'
                  }`}
                >
                  <Grid size={14} />
                  Linear Algebra
                </button>
              </div>

              {/* Sandbox Content Render */}
              <div className="flex-grow">
                <Suspense fallback={<SuspenseLoader />}>
                  {sandboxTab === 'code' && <CodeTracerView />}
                  {sandboxTab === 'optimization' && <MathPlotter />}
                  {sandboxTab === 'trees' && <AlgorithmicTrees />}
                  {sandboxTab === 'probability' && <BayesVisualizer />}
                  {sandboxTab === 'linear_algebra' && <LinearAlgebraVisualizer />}
                </Suspense>
              </div>
            </div>
          )}

          {/* TAB 4: AIR < 100 ANALYTICS HUB */}
          {activeTab === 'analytics' && (
            <Suspense fallback={<SuspenseLoader />}>
              <AnalyticsPanel />
            </Suspense>
          )}

          {/* TAB 5: SYLLABUS RESOURCES HUB */}
          {activeTab === 'resources' && (
            <SyllabusResources />
          )}

          {/* TAB 6: PREPARATION TRACKER */}
          {activeTab === 'tracker' && (
            <PreparationTracker />
          )}

        </section>
      </main>
    </div>
  );
}
