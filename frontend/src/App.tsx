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
  const [activeTab, setActiveTab] = useState<'practice' | 'sandboxes' | 'analytics' | 'mocktest' | 'resources'>('practice');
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
    <div className="flex h-screen w-screen overflow-hidden bg-darkBg text-gray-200">
      {/* Profile Modal */}
      <ProfileSetup 
        onProfileSaved={handleProfileSaved} 
        triggerOpen={profileModalOpen} 
        onClose={() => setProfileModalOpen(false)} 
      />

      {/* Keyboard Shortcuts Overlay Modal */}
      {showShortcutsModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-darkBg/90 border border-borderDark/80 rounded-3xl p-6 shadow-2xl max-w-sm w-full relative">
            <h3 className="text-sm font-bold text-gray-200 flex items-center gap-2 mb-4 uppercase tracking-wider">
              <Keyboard size={16} className="text-brandPrimary" /> Keyboard Shortcuts
            </h3>
            <ul className="text-xs text-gray-400 space-y-3">
              <li className="flex justify-between items-center pb-2 border-b border-borderDark/30">
                <span>Navigate Previous Question</span>
                <kbd className="px-1.5 py-0.5 rounded bg-darkBg border border-borderDark text-gray-300 font-bold">←</kbd>
              </li>
              <li className="flex justify-between items-center pb-2 border-b border-borderDark/30">
                <span>Navigate Next Question</span>
                <kbd className="px-1.5 py-0.5 rounded bg-darkBg border border-borderDark text-gray-300 font-bold">→</kbd>
              </li>
              <li className="flex justify-between items-center pb-2 border-b border-borderDark/30">
                <span>Submit Answer</span>
                <kbd className="px-1.5 py-0.5 rounded bg-darkBg border border-borderDark text-gray-300 font-bold">S</kbd>
              </li>
              <li className="flex justify-between items-center pb-2 border-b border-borderDark/30">
                <span>Toggle Formula Sheet</span>
                <kbd className="px-1.5 py-0.5 rounded bg-darkBg border border-borderDark text-gray-300 font-bold">F</kbd>
              </li>
              <li className="flex justify-between items-center pb-2 border-b border-borderDark/30">
                <span>Go to Mock Test</span>
                <kbd className="px-1.5 py-0.5 rounded bg-darkBg border border-borderDark text-gray-300 font-bold">M</kbd>
              </li>
              <li className="flex justify-between items-center pb-2 border-b border-borderDark/30">
                <span>Go to Syllabus Resources</span>
                <kbd className="px-1.5 py-0.5 rounded bg-darkBg border border-borderDark text-gray-300 font-bold">R</kbd>
              </li>
              <li className="flex justify-between items-center">
                <span>Show/Hide Shortcuts Help</span>
                <kbd className="px-1.5 py-0.5 rounded bg-darkBg border border-borderDark text-gray-300 font-bold">?</kbd>
              </li>
            </ul>
            <button
              onClick={() => setShowShortcutsModal(false)}
              className="mt-5 w-full bg-darkBg/60 border border-borderDark rounded-xl py-2 text-xs font-bold hover:border-gray-500 text-gray-300 transition-all"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* Floating Formula Sheet Slide-over */}
      <FormulaSheet isOpen={formulaSheetOpen} onClose={() => setFormulaSheetOpen(false)} />

      {/* 1. SIDEBAR: SYLLABUS TAXONOMY TREE */}
      <aside className="w-72 bg-[#09090f] border-r border-borderDark flex flex-col h-full flex-shrink-0 select-none">
        
        {/* Logo / Header */}
        <div className="p-5 border-b border-borderDark flex items-center gap-3">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-brandPrimary to-brandAccent flex items-center justify-center shadow-glow">
            <Zap className="text-white fill-white/10" size={16} />
          </div>
          <div>
            <h1 className="font-bold text-sm tracking-tight text-white">GATE DA Rank-Booster</h1>
            <span className="text-[10px] text-brandAccent font-semibold tracking-wider uppercase">AIR &lt; 100 Edition</span>
          </div>
        </div>

        {/* Sidebar Profile Card */}
        {profile && (
          <div className="mx-4 my-3 p-3 rounded-2xl bg-darkBg/40 border border-borderDark/60 flex items-center justify-between group relative overflow-hidden transition-all duration-300 hover:border-brandPrimary/40">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-brandPrimary to-brandAccent flex items-center justify-center text-[10px] font-black text-white shadow-glow">
                {getInitials(profile.name)}
              </div>
              <div className="overflow-hidden">
                <div className="font-black text-xs text-gray-200 truncate max-w-[110px]" title={profile.name}>{profile.name}</div>
                <div className="text-[8px] text-gray-500 font-black tracking-widest uppercase">TARGET AIR {profile.target_rank}</div>
              </div>
            </div>
            
            <div className="text-right shrink-0">
              <div className="text-xs font-black text-brandAccent">
                {daysToGate >= 0 ? daysToGate : 0}
              </div>
              <div className="text-[7px] text-gray-600 font-black uppercase tracking-widest">DAYS LEFT</div>
            </div>

            {/* Quick Edit Overlay */}
            <button 
              onClick={() => setProfileModalOpen(true)}
              className="absolute inset-0 w-full h-full bg-darkBg/80 opacity-0 group-hover:opacity-100 transition-all duration-200 flex items-center justify-center text-[9px] font-black text-brandPrimary uppercase tracking-widest border border-brandPrimary/30 rounded-2xl"
            >
              Edit Settings
            </button>
          </div>
        )}

        {/* Syllabus Hierarchy list */}
        <div className="flex-grow overflow-auto p-4 flex flex-col gap-4">
          <div className="text-[10px] uppercase font-bold text-gray-500 tracking-wider">GATE Syllabus Taxonomy</div>
          
          <nav className="flex flex-col gap-3">
            {topics.map(subject => (
              <div key={subject.id} className="flex flex-col gap-1">
                {/* Subject Label */}
                <div className="flex items-center gap-1.5 px-2 py-1 text-xs font-semibold text-gray-400">
                  <BookOpen size={13} className="text-brandPrimary" />
                  <span>{subject.name}</span>
                </div>
                
                {/* Child Subtopics */}
                <div className="pl-3.5 border-l border-borderDark flex flex-col gap-0.5">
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
                        className={`flex items-center justify-between text-left px-2.5 py-1.5 rounded-lg text-xs transition-all ${
                          isSelected 
                            ? 'bg-brandPrimary/15 text-brandPrimary border border-brandPrimary/30 font-semibold' 
                            : 'text-gray-400 hover:text-gray-200 hover:bg-[#12121e]'
                        }`}
                      >
                        <span className="truncate pr-1">{sub.name}</span>
                        <ChevronRight size={11} className={`flex-shrink-0 transition-transform ${isSelected ? 'rotate-90' : ''}`} />
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </nav>
        </div>

        {/* Global tab navigator */}
        <div className="p-4 border-t border-borderDark flex flex-col gap-1.5">
          <button
            onClick={() => setActiveTab('practice')}
            className={`w-full py-2 px-3 rounded-xl text-xs font-bold transition-all flex items-center gap-2 border ${
              activeTab === 'practice' 
                ? 'bg-brandPrimary border-brandPrimary text-white shadow-glow' 
                : 'bg-panelBg/45 border-borderDark text-gray-400 hover:text-white hover:border-borderDark/80'
            }`}
          >
            <BookOpen size={14} />
            Question Practice
          </button>
          
          <button
            onClick={() => setActiveTab('mocktest')}
            className={`w-full py-2 px-3 rounded-xl text-xs font-bold transition-all flex items-center gap-2 border ${
              activeTab === 'mocktest' 
                ? 'bg-brandPrimary border-brandPrimary text-white shadow-glow' 
                : 'bg-panelBg/45 border-borderDark text-gray-400 hover:text-white hover:border-borderDark/80'
            }`}
          >
            <FileText size={14} />
            Full Mock Exam
          </button>
          
          <button
            onClick={() => setActiveTab('sandboxes')}
            className={`w-full py-2 px-3 rounded-xl text-xs font-bold transition-all flex items-center gap-2 border ${
              activeTab === 'sandboxes' 
                ? 'bg-brandPrimary border-brandPrimary text-white shadow-glow' 
                : 'bg-panelBg/45 border-borderDark text-gray-400 hover:text-white hover:border-borderDark/80'
            }`}
          >
            <Cpu size={14} />
            Visualization Sandboxes
          </button>
          
          <button
            onClick={() => setActiveTab('analytics')}
            className={`w-full py-2 px-3 rounded-xl text-xs font-bold transition-all flex items-center gap-2 border ${
              activeTab === 'analytics' 
                ? 'bg-brandPrimary border-brandPrimary text-white shadow-glow' 
                : 'bg-panelBg/45 border-borderDark text-gray-400 hover:text-white hover:border-borderDark/80'
            }`}
          >
            <Award size={14} />
            AIR &lt; 100 Analytics
          </button>
          
          <button
            onClick={() => setActiveTab('resources')}
            className={`w-full py-2 px-3 rounded-xl text-xs font-bold transition-all flex items-center gap-2 border ${
              activeTab === 'resources' 
                ? 'bg-brandPrimary border-brandPrimary text-white shadow-glow' 
                : 'bg-panelBg/45 border-borderDark text-gray-400 hover:text-white hover:border-borderDark/80'
            }`}
          >
            <Book size={14} />
            Syllabus Resources
          </button>
        </div>
      </aside>

      {/* 2. MAIN WORKSPACE AREA */}
      <main className="flex-grow flex flex-col h-full overflow-hidden bg-darkBg">
        
        {/* Top Navbar */}
        <header className="h-16 border-b border-borderDark px-6 flex items-center justify-between flex-shrink-0 bg-[#09090f]/35">
          <div className="flex items-center gap-2">
            <span className="text-xs text-gray-500 font-mono">Workspace /</span>
            <span className="text-xs text-white capitalize font-semibold tracking-wide">
              {activeTab === 'practice' ? 'Question Practice Mode' : 
               activeTab === 'mocktest' ? 'GATE Exam Simulation' :
               activeTab === 'sandboxes' ? 'Interactive Sandboxes' : 
               activeTab === 'resources' ? 'Syllabus Resources Hub' : 'Rank-Booster Telemetry Hub'}
            </span>
          </div>
          
          <div className="flex items-center gap-4">
            {activeTab === 'practice' && (
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#111122] border border-borderDark text-xs font-mono">
                <Clock size={13} className="text-brandAccent" />
                <span>Elapsed: {formatTimer(timerSeconds)}</span>
              </div>
            )}
            
            {/* Formula sheet button */}
            <button
              onClick={() => setFormulaSheetOpen(prev => !prev)}
              className="px-3 py-1.5 border border-borderDark rounded-xl hover:border-brandPrimary/40 transition-all text-xs font-bold text-gray-400 hover:text-white flex items-center gap-1.5"
            >
              <FileText size={14} /> Formula Sheet <kbd className="text-[9px] bg-darkBg/60 px-1 border border-borderDark rounded">F</kbd>
            </button>

            {/* Shortcuts help button */}
            <button
              onClick={() => setShowShortcutsModal(true)}
              className="p-2 border border-borderDark rounded-xl hover:border-brandPrimary/40 transition-all text-gray-400 hover:text-white"
              title="Keyboard Shortcuts"
            >
              <Keyboard size={14} />
            </button>

            <div className="flex items-center gap-1.5 text-xs text-gray-400">
              <span className="w-2 h-2 rounded-full bg-brandGreen animate-pulse" />
              <span className="font-medium text-gray-300">Antigravity Runtime Safe</span>
            </div>
          </div>
        </header>

        {/* Content Body */}
        <section className="flex-grow overflow-auto p-6">
          
          {/* TAB 1: QUESTION PRACTICE MODE */}
          {activeTab === 'practice' && (
            <div className="flex flex-col gap-5 h-full">
              
              {/* Sleek Practice Filter Bar */}
              <div className="glass-panel border border-borderDark/60 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4 bg-[#09090f]/30">
                <div className="flex flex-wrap items-center gap-6 text-xs">
                  {/* Format Filter */}
                  <div className="flex items-center gap-2">
                    <span className="text-gray-500 font-bold uppercase text-[9px] tracking-wider">Format:</span>
                    <div className="flex bg-darkBg border border-borderDark/60 rounded-lg p-0.5 text-[10px]">
                      {['all', 'MCQ', 'MSQ', 'NAT'].map((fmt) => (
                        <button
                          key={fmt}
                          onClick={() => setFilterFormat(fmt)}
                          className={`px-2 py-1 rounded transition-colors ${
                            filterFormat === fmt ? 'bg-brandPrimary text-white font-bold' : 'text-gray-400 hover:text-white'
                          }`}
                        >
                          {fmt.toUpperCase()}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Difficulty Filter */}
                  <div className="flex items-center gap-2">
                    <span className="text-gray-500 font-bold uppercase text-[9px] tracking-wider">Difficulty:</span>
                    <div className="flex bg-darkBg border border-borderDark/60 rounded-lg p-0.5 text-[10px]">
                      {['all', 'easy', 'medium', 'hard'].map((diff) => (
                        <button
                          key={diff}
                          onClick={() => setFilterDifficulty(diff)}
                          className={`px-2 py-1 rounded transition-colors ${
                            filterDifficulty === diff ? 'bg-brandPrimary text-white font-bold' : 'text-gray-400 hover:text-white'
                          }`}
                        >
                          {diff.toUpperCase()}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-4 text-xs">
                  {/* Bookmark Toggle Filter */}
                  <label className="flex items-center gap-2 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={filterBookmarked}
                      onChange={(e) => setFilterBookmarked(e.target.checked)}
                      className="rounded border-borderDark text-brandAccent focus:ring-brandAccent bg-darkBg"
                    />
                    <span className={`flex items-center gap-1 ${filterBookmarked ? 'text-brandAccent font-bold' : 'text-gray-400'}`}>
                      <Star size={12} fill={filterBookmarked ? 'currentColor' : 'none'} /> Bookmarked Only
                    </span>
                  </label>

                  {/* Predicted Trend Filter */}
                  <label className="flex items-center gap-2 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={filterPredictedTrend}
                      onChange={(e) => setFilterPredictedTrend(e.target.checked)}
                      className="rounded border-borderDark text-brandAccent focus:ring-brandAccent bg-darkBg"
                    />
                    <span className={`font-bold ${filterPredictedTrend ? 'text-brandAccent' : 'text-gray-400'}`}>
                      Predicted Trend Only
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
                      {/* The Question Card */}
                      <div className="glass-panel rounded-2xl p-6 border border-borderDark relative overflow-hidden">
                        <div className="flex items-center justify-between mb-4 pb-3 border-b border-borderDark/25">
                          <div className="flex items-center gap-2">
                            <span className="px-2.5 py-0.5 rounded-full text-[10px] bg-brandPrimary/10 border border-brandPrimary/20 text-brandPrimary font-bold uppercase tracking-wider">
                              {activeQuestion.format} • {activeQuestion.marks} Mark(s)
                            </span>
                            
                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${
                              activeQuestion.difficulty === 'easy' ? 'bg-brandGreen/25 text-brandGreen' :
                              activeQuestion.difficulty === 'medium' ? 'bg-brandAccent/25 text-brandAccent' :
                              'bg-brandRed/25 text-brandRed'
                            }`}>
                              {activeQuestion.difficulty === 'easy' ? '🟢 Easy' : activeQuestion.difficulty === 'medium' ? '🟡 Medium' : '🔴 Hard'}
                            </span>
                            
                            {activeQuestion.is_predicted_trend && (
                              <span className="px-2 py-0.5 rounded-full bg-brandAccent/10 border border-brandAccent/20 text-brandAccent text-[9px] font-bold uppercase tracking-widest animate-pulse">
                                Predicted Trend Q
                              </span>
                            )}
                          </div>

                          {/* Bookmark Star Toggle */}
                          <button
                            onClick={() => toggleBookmark(activeQuestion.id)}
                            className={`p-2 rounded-xl border transition-all ${
                              bookmarkedList.includes(activeQuestion.id)
                                ? 'bg-brandAccent/20 border-brandAccent text-brandAccent'
                                : 'bg-darkBg/20 border-borderDark text-gray-500 hover:text-gray-300'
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
                          <div className="flex flex-col gap-2.5">
                            {Object.entries(activeQuestion.options || {}).map(([key, val]) => {
                              const isSelected = selectedOptions.includes(key);
                              return (
                                <button
                                  key={key}
                                  onClick={() => toggleOption(key)}
                                  className={`w-full flex items-center justify-between text-left p-3.5 rounded-xl border text-xs transition-all ${
                                    isSelected 
                                      ? 'bg-brandPrimary/10 border-brandPrimary text-white font-semibold' 
                                      : 'border-borderDark bg-[#12121e]/40 text-gray-300 hover:border-gray-600 hover:text-white'
                                  }`}
                                >
                                  <span className="flex items-center gap-3">
                                    <span className={`w-6 h-6 rounded-lg flex items-center justify-center text-[10px] font-mono font-bold ${
                                      isSelected ? 'bg-brandPrimary text-white' : 'bg-darkBg border border-borderDark text-gray-500'
                                    }`}>
                                      {key}
                                    </span>
                                    <MathContent content={val} className="leading-relaxed" />
                                  </span>
                                </button>
                              );
                            })}
                          </div>
                        ) : (
                          <div className="flex flex-col gap-2.5 max-w-sm">
                            <label className="text-[11px] text-gray-400 font-bold uppercase tracking-wider">Input Numerical Answer</label>
                            <input
                              type="number"
                              step="any"
                              value={natAnswer}
                              onChange={(e) => setNatAnswer(e.target.value)}
                              className="bg-darkBg border border-borderDark rounded-xl px-4 py-3 text-sm text-gray-200 focus:outline-none focus:border-brandPrimary/60"
                              placeholder="e.g. 5.44"
                            />
                          </div>
                        )}

                        {/* Submit Trigger */}
                        {!submissionResult?.submitted ? (
                          <button
                            onClick={handleSubmit}
                            disabled={isSubmitting || (activeQuestion.format !== 'NAT' && selectedOptions.length === 0) || (activeQuestion.format === 'NAT' && !natAnswer)}
                            className="mt-6 px-5 py-2.5 rounded-xl bg-brandPrimary text-white hover:bg-brandPrimary/80 transition-colors text-xs font-bold disabled:opacity-40 shadow-glow"
                          >
                            {isSubmitting ? 'Evaluating answer...' : 'Submit Answer'}
                          </button>
                        ) : (
                          <div className="mt-6 flex items-center gap-3">
                            <div className={`p-2.5 rounded-xl border flex items-center gap-2 text-xs font-semibold ${
                              submissionResult.isCorrect 
                                ? 'bg-brandGreen/10 border-brandGreen/25 text-brandGreen' 
                                : 'bg-brandRed/10 border-brandRed/25 text-brandRed'
                            }`}>
                              {submissionResult.isCorrect ? <CheckCircle size={16} /> : <XCircle size={16} />}
                              <span>{submissionResult.isCorrect ? 'Correct Answer!' : `Incorrect! Correct answer was: ${submissionResult.correctAnswer}`}</span>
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
                              className="border border-borderDark px-4 py-2.5 rounded-xl hover:border-brandPrimary/40 transition-colors text-xs font-bold"
                            >
                              Next Question
                            </button>
                          </div>
                        )}
                      </div>

                      {/* Multi-Route Solution panel (Shown after submit) */}
                      {submissionResult?.submitted && (
                        <div className="glass-panel rounded-2xl p-5 border border-borderDark flex flex-col gap-3">
                          <div className="flex items-center justify-between border-b border-borderDark pb-2">
                            <h4 className="font-semibold text-gray-200 text-sm">Multi-Route Solution Engine</h4>
                            
                            {/* Tabs */}
                            <div className="flex bg-darkBg rounded-lg p-1 border border-borderDark text-[10px]">
                              <button
                                onClick={() => setSolutionTab('standard')}
                                className={`px-2 py-0.5 rounded transition-colors ${
                                  solutionTab === 'standard' ? 'bg-brandPrimary text-white font-bold' : 'text-gray-400 hover:text-white'
                                }`}
                              >
                                Standard Proof
                              </button>
                              <button
                                onClick={() => setSolutionTab('alternative')}
                                className={`px-2 py-0.5 rounded transition-colors ${
                                  solutionTab === 'alternative' ? 'bg-brandPrimary text-white font-bold' : 'text-gray-400 hover:text-white'
                                }`}
                              >
                                Alternate Route
                              </button>
                              <button
                                onClick={() => setSolutionTab('hacker')}
                                className={`px-2 py-0.5 rounded transition-colors ${
                                  solutionTab === 'hacker' ? 'bg-brandPrimary text-white font-bold' : 'text-gray-400 hover:text-white'
                                }`}
                              >
                                Hacker Tricks
                              </button>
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

        </section>
      </main>
    </div>
  );
}
