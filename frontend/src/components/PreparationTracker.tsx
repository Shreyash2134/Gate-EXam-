import React, { useState, useEffect, useMemo } from 'react';
import { 
  GraduationCap, RotateCcw, Download, Upload, BookOpen, CheckCircle2, RefreshCw,
  ChevronDown, ChevronRight, Target, Award
} from 'lucide-react';
import { allSyllabi } from '../data/syllabi';

const SUBJECT_COLORS: Record<string, string> = {
  'Engineering Mathematics': 'from-violet-500/20 to-purple-500/10 border-violet-500/30',
  'Digital Logic': 'from-cyan-500/20 to-blue-500/10 border-cyan-500/30',
  'Computer Organization and Architecture': 'from-orange-500/20 to-amber-500/10 border-orange-500/30',
  'Programming and Data Structures': 'from-green-500/20 to-emerald-500/10 border-green-500/30',
  'Algorithms': 'from-indigo-500/20 to-blue-500/10 border-indigo-500/30',
  'Theory of Computation': 'from-pink-500/20 to-rose-500/10 border-pink-500/30',
  'Compiler Design': 'from-yellow-500/20 to-amber-500/10 border-yellow-500/30',
  'Operating System': 'from-red-500/20 to-rose-500/10 border-red-500/30',
  'Databases': 'from-teal-500/20 to-cyan-500/10 border-teal-500/30',
  'Computer Networks': 'from-blue-500/20 to-indigo-500/10 border-blue-500/30',
  'Probability and Statistics': 'from-violet-500/20 to-fuchsia-500/10 border-violet-500/30',
  'Programming, Data Structures & Algorithms': 'from-emerald-500/20 to-green-500/10 border-emerald-500/30',
  'Database Management & Warehousing': 'from-teal-500/20 to-cyan-500/10 border-teal-500/30',
  'Machine Learning': 'from-brandPrimary/20 to-brandViolet/10 border-brandPrimary/30',
  'Artificial Intelligence': 'from-rose-500/20 to-pink-500/10 border-rose-500/30',
};

const SUBJECT_ACCENT: Record<string, string> = {
  'Engineering Mathematics': '#8b5cf6',
  'Digital Logic': '#06b6d4',
  'Computer Organization and Architecture': '#f97316',
  'Programming and Data Structures': '#10b981',
  'Algorithms': '#6366f1',
  'Theory of Computation': '#ec4899',
  'Compiler Design': '#f59e0b',
  'Operating System': '#ef4444',
  'Databases': '#14b8a6',
  'Computer Networks': '#3b82f6',
  'Probability and Statistics': '#a855f7',
  'Programming, Data Structures & Algorithms': '#10b981',
  'Database Management & Warehousing': '#14b8a6',
  'Machine Learning': '#6366f1',
  'Artificial Intelligence': '#f43f5e',
};

function RadialProgress({ percentage, size = 80 }: { percentage: number; size?: number }) {
  const r = (size - 12) / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ - (percentage / 100) * circ;

  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="rotate-[-90deg]">
        <defs>
          <linearGradient id="progressGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#6366f1" />
            <stop offset="100%" stopColor="#a855f7" />
          </linearGradient>
        </defs>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth={8} />
        <circle
          cx={size / 2} cy={size / 2} r={r}
          fill="none" stroke="url(#progressGrad)" strokeWidth={8}
          strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={offset}
          style={{ transition: 'stroke-dashoffset 1s cubic-bezier(0.4, 0, 0.2, 1)' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-sm font-black text-white leading-none">{percentage}%</span>
      </div>
    </div>
  );
}

export default function PreparationTracker() {
  const [examType, setExamType] = useState<'DA'>('DA');
  const [activeSubject, setActiveSubject] = useState<string>('');
  const [progress, setProgress] = useState<any>({});
  const [expandedTopics, setExpandedTopics] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const saved = localStorage.getItem('trackerProgress');
    if (saved) {
      try { setProgress(JSON.parse(saved)); } catch (e) { /* ignore */ }
    }
  }, []);

  useEffect(() => {
    const subjects = Object.keys(allSyllabi[examType]);
    if (subjects.length > 0 && (!activeSubject || !subjects.includes(activeSubject))) {
      setActiveSubject(subjects[0]);
    }
  }, [examType, activeSubject]);

  useEffect(() => {
    if (Object.keys(progress).length > 0) {
      localStorage.setItem('trackerProgress', JSON.stringify(progress));
    }
  }, [progress]);

  const toggleSubtopic = (subject: string, topic: string, subtopic: string, type: 'completed' | 'revised') => {
    setProgress((prev: any) => {
      const pExam = prev[examType] || {};
      const pSubj = pExam[subject] || {};
      const pTop = pSubj[topic] || {};
      const pSub = pTop[subtopic] || { completed: false, revised: false };

      // Play a small sound or animation effect here if we wanted, but we'll stick to CSS
      return {
        ...prev,
        [examType]: {
          ...pExam,
          [subject]: {
            ...pSubj,
            [topic]: {
              ...pTop,
              [subtopic]: {
                ...pSub,
                [type]: !pSub[type]
              }
            }
          }
        }
      };
    });
  };

  const getSubtopicState = (subject: string, topic: string, subtopic: string) =>
    progress[examType]?.[subject]?.[topic]?.[subtopic] || { completed: false, revised: false };

  const toggleTopicExpand = (topic: string) =>
    setExpandedTopics(prev => ({ ...prev, [topic]: !(prev[topic] !== false) }));

  const stats = useMemo(() => {
    let total = 0, completed = 0, revised = 0;
    const subjects = allSyllabi[examType];
    for (const [sn, topics] of Object.entries(subjects)) {
      for (const [tn, subtopics] of Object.entries(topics as Record<string, string[]>)) {
        for (const sub of subtopics) {
          total++;
          const st = progress[examType]?.[sn]?.[tn]?.[sub] || { completed: false, revised: false };
          if (st.completed) completed++;
          if (st.revised) revised++;
        }
      }
    }
    return { total, completed, revised, percentage: total > 0 ? Math.round((completed / total) * 100) : 0 };
  }, [examType, progress]);

  const subjectStats = useMemo(() => {
    const subjects = allSyllabi[examType];
    const result: Record<string, { total: number; completed: number; percentage: number }> = {};
    for (const [sn, topics] of Object.entries(subjects)) {
      let total = 0, completed = 0;
      for (const [tn, subtopics] of Object.entries(topics as Record<string, string[]>)) {
        for (const sub of subtopics) {
          total++;
          if (progress[examType]?.[sn]?.[tn]?.[sub]?.completed) completed++;
        }
      }
      result[sn] = { total, completed, percentage: total > 0 ? Math.round((completed / total) * 100) : 0 };
    }
    return result;
  }, [examType, progress]);

  const handleReset = () => {
    if (window.confirm('Reset all progress for this exam?')) {
      setProgress((p: any) => { const n = { ...p }; n[examType] = {}; return n; });
    }
  };

  const handleExport = () => {
    const a = document.createElement('a');
    a.href = 'data:application/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(progress, null, 2));
    a.download = `gate_tracker_${examType}_progress.json`;
    a.click();
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try { setProgress(JSON.parse(ev.target?.result as string)); alert('Progress imported!'); }
      catch { alert('Invalid file.'); }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const currentSyllabus = allSyllabi[examType];
  const activeTopics = activeSubject
    ? (currentSyllabus[activeSubject as keyof typeof currentSyllabus] as Record<string, string[]> || {})
    : {};

  return (
    <div className="flex flex-col h-full overflow-y-auto custom-scrollbar animate-fadeIn">
      <div className="p-6 max-w-7xl mx-auto w-full flex flex-col gap-8">

        {/* ─────────────── HEADER ─────────────── */}
        <div className="glass-panel-elevated rounded-3xl border border-white/5 bg-gradient-to-br from-surfaceBg via-panelBg to-darkBg p-8 relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-64 h-64 bg-brandViolet/20 rounded-full blur-[80px] pointer-events-none group-hover:bg-brandViolet/30 transition-all duration-700" />
          <div className="absolute bottom-0 left-0 w-48 h-48 bg-brandCyan/10 rounded-full blur-[60px] pointer-events-none" />
          
          <div className="relative flex flex-col md:flex-row items-start md:items-center justify-between gap-6 z-10">
            <div className="flex items-center gap-5">
              <div className="relative">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-brandViolet to-brandCyan flex items-center justify-center shadow-lg shadow-brandViolet/20 animate-pulseGlow">
                  <GraduationCap className="text-white drop-shadow-md" size={32} />
                </div>
              </div>
              <div>
                <h1 className="text-3xl font-black text-white tracking-tight">GATE DA Mastery Tracker</h1>
                <p className="text-sm text-gray-400 mt-1 font-medium">Track your preparation journey down to the micro-topic level.</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex items-center bg-black/40 rounded-xl p-1.5 border border-white/10 shadow-inner">
                <button
                    className="px-6 py-2 text-sm font-black rounded-lg transition-all duration-300 bg-gradient-to-r from-brandViolet to-brandCyan text-white shadow-[0_0_15px_rgba(139,92,246,0.4)]">
                  GATE DA
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* ─────────────── STAT CARDS ─────────────── */}
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {/* Overall Progress — Radial */}
          <div className="glass-panel-elevated rounded-2xl p-6 flex flex-col items-center justify-center gap-2 group hover:border-white/10 transition-all duration-300">
            <RadialProgress percentage={stats.percentage} size={100} />
            <div className="text-center mt-2">
              <div className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Global Progress</div>
              <div className="text-sm font-bold text-white mt-1">{stats.completed} <span className="text-gray-500 font-medium">/ {stats.total} subtopics</span></div>
            </div>
          </div>

          <div className="glass-panel-elevated rounded-2xl p-6 relative overflow-hidden group hover:border-white/10 transition-all duration-300">
            <div className="absolute top-0 right-0 w-24 h-24 bg-brandGreen/10 rounded-full blur-2xl group-hover:bg-brandGreen/20 transition-all duration-500" />
            <div className="flex items-center justify-between mb-4 relative z-10">
              <span className="text-[11px] text-gray-400 font-bold uppercase tracking-widest">Completed</span>
              <div className="p-2 rounded-xl bg-brandGreen/10 border border-brandGreen/20">
                <CheckCircle2 size={16} className="text-brandGreen" />
              </div>
            </div>
            <div className="text-4xl font-black text-white relative z-10 tracking-tighter">{stats.completed}</div>
            <div className="text-xs text-gray-400 mt-1 font-medium relative z-10">Subtopics finished</div>
            <div className="mt-4 h-1.5 bg-black/40 rounded-full overflow-hidden shadow-inner relative z-10">
              <div className="h-full bg-gradient-to-r from-brandGreen to-emerald-400 rounded-full shadow-[0_0_10px_rgba(16,185,129,0.5)] transition-all duration-1000 ease-out" style={{ width: `${stats.percentage}%` }} />
            </div>
          </div>

          <div className="glass-panel-elevated rounded-2xl p-6 relative overflow-hidden group hover:border-white/10 transition-all duration-300">
            <div className="absolute top-0 right-0 w-24 h-24 bg-brandCyan/10 rounded-full blur-2xl group-hover:bg-brandCyan/20 transition-all duration-500" />
            <div className="flex items-center justify-between mb-4 relative z-10">
              <span className="text-[11px] text-gray-400 font-bold uppercase tracking-widest">Revised</span>
              <div className="p-2 rounded-xl bg-brandCyan/10 border border-brandCyan/20">
                <RefreshCw size={16} className="text-brandCyan" />
              </div>
            </div>
            <div className="text-4xl font-black text-white relative z-10 tracking-tighter">{stats.revised}</div>
            <div className="text-xs text-gray-400 mt-1 font-medium relative z-10">Subtopics reviewed</div>
            <div className="mt-4 h-1.5 bg-black/40 rounded-full overflow-hidden shadow-inner relative z-10">
              <div className="h-full bg-gradient-to-r from-brandCyan to-blue-400 rounded-full shadow-[0_0_10px_rgba(6,182,212,0.5)] transition-all duration-1000 ease-out" style={{ width: `${stats.total > 0 ? (stats.revised / stats.total) * 100 : 0}%` }} />
            </div>
          </div>

          <div className="glass-panel-elevated rounded-2xl p-6 relative overflow-hidden group hover:border-white/10 transition-all duration-300">
            <div className="absolute top-0 right-0 w-24 h-24 bg-brandViolet/10 rounded-full blur-2xl group-hover:bg-brandViolet/20 transition-all duration-500" />
            <div className="flex items-center justify-between mb-4 relative z-10">
              <span className="text-[11px] text-gray-400 font-bold uppercase tracking-widest">Scope</span>
              <div className="p-2 rounded-xl bg-brandViolet/10 border border-brandViolet/20">
                <Target size={16} className="text-brandViolet" />
              </div>
            </div>
            <div className="text-4xl font-black text-white relative z-10 tracking-tighter">{stats.total}</div>
            <div className="text-xs text-gray-400 mt-1 font-medium relative z-10">Total subtopics in syllabus</div>
            <div className="mt-4 flex gap-1 relative z-10">
              {[...Array(10)].map((_, i) => (
                <div key={i} className={`h-1.5 flex-1 rounded-full transition-all duration-500 ${i < Math.round(stats.percentage / 10) ? 'bg-brandViolet shadow-[0_0_8px_rgba(139,92,246,0.6)]' : 'bg-white/5'}`} />
              ))}
            </div>
          </div>
        </div>

        {/* ─────────────── ACTIONS ─────────────── */}
        <div className="flex flex-wrap gap-3">
          <button onClick={handleReset}
            className="bg-black/30 border border-white/5 hover:border-brandRed/40 hover:text-brandRed hover:bg-brandRed/10 rounded-xl text-xs font-bold px-5 py-3 flex items-center gap-2 transition-all duration-300 text-gray-400">
            <RotateCcw size={14} /> WIPE DATA
          </button>
          <button onClick={handleExport}
            className="bg-black/30 border border-white/5 hover:border-brandCyan/40 hover:text-brandCyan hover:bg-brandCyan/10 rounded-xl text-xs font-bold px-5 py-3 flex items-center gap-2 transition-all duration-300 text-gray-400">
            <Download size={14} /> EXPORT STATE
          </button>
          <label className="bg-black/30 border border-white/5 hover:border-brandViolet/40 hover:text-brandViolet hover:bg-brandViolet/10 rounded-xl text-xs font-bold px-5 py-3 flex items-center gap-2 transition-all duration-300 text-gray-400 cursor-pointer">
            <Upload size={14} /> IMPORT STATE
            <input type="file" accept=".json" className="hidden" onChange={handleImport} />
          </label>
        </div>

        {/* ─────────────── SUBJECT OVERVIEW PILLS ─────────────── */}
        <div className="flex flex-wrap gap-3">
          {Object.keys(currentSyllabus).map(subject => {
            const ss = subjectStats[subject] || { total: 0, completed: 0, percentage: 0 };
            const isActive = activeSubject === subject;
            const accent = SUBJECT_ACCENT[subject] || '#8b5cf6';
            const isDone = ss.percentage === 100;
            
            return (
              <button key={subject} onClick={() => setActiveSubject(subject)}
                className={`px-5 py-3 rounded-2xl text-xs font-bold transition-all duration-300 border flex items-center gap-3 relative overflow-hidden group ${
                  isActive 
                    ? 'border-brandViolet/50 bg-brandViolet/15 text-white shadow-[0_0_15px_rgba(139,92,246,0.2)]' 
                    : isDone 
                      ? 'border-brandGreen/30 bg-brandGreen/10 text-gray-300 hover:border-brandGreen/50'
                      : 'border-white/5 bg-black/40 text-gray-400 hover:border-white/20 hover:text-white'
                }`}
              >
                {isActive && <div className="absolute inset-0 bg-gradient-to-r from-brandViolet/20 to-transparent opacity-50" />}
                <span className="relative z-10">{subject}</span>
                <span className={`relative z-10 px-2 py-0.5 rounded-md text-[10px] font-black ${isDone ? 'bg-brandGreen text-black' : isActive ? 'bg-brandViolet text-white' : 'bg-white/10'}`}>
                  {ss.percentage}%
                </span>
              </button>
            );
          })}
        </div>

        {/* ─────────────── ACTIVE SUBJECT PANEL ─────────────── */}
        {activeSubject && (
          <div className="glass-panel-elevated rounded-3xl border border-white/5 overflow-hidden animate-fadeIn">
            {/* Panel Header */}
            <div className={`p-8 border-b border-white/5 bg-gradient-to-r ${SUBJECT_COLORS[activeSubject] || 'from-brandViolet/20 to-brandCyan/10'} relative overflow-hidden`}>
              <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" />
              <div className="relative z-10 flex items-center justify-between">
                <div className="flex items-center gap-5">
                  <div className="w-14 h-14 rounded-2xl border border-white/20 bg-white/10 flex items-center justify-center backdrop-blur-md shadow-lg">
                    <BookOpen size={24} className="text-white" />
                  </div>
                  <div>
                    <h2 className="font-black text-white text-2xl tracking-tight">{activeSubject}</h2>
                    <p className="text-sm text-gray-300 mt-1 font-medium">
                      {subjectStats[activeSubject]?.completed || 0} / {subjectStats[activeSubject]?.total || 0} mastery points achieved
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-4xl font-black text-white drop-shadow-md">{subjectStats[activeSubject]?.percentage || 0}%</div>
                </div>
              </div>
              {/* Subject progress bar */}
              <div className="mt-6 h-2 bg-black/50 rounded-full overflow-hidden shadow-inner relative z-10">
                <div
                  className="h-full rounded-full transition-all duration-1000 ease-out"
                  style={{
                    width: `${subjectStats[activeSubject]?.percentage || 0}%`,
                    background: `linear-gradient(90deg, ${SUBJECT_ACCENT[activeSubject] || '#8b5cf6'}, ${SUBJECT_ACCENT[activeSubject] || '#8b5cf6'}dd)`,
                    boxShadow: `0 0 15px ${SUBJECT_ACCENT[activeSubject] || '#8b5cf6'}88`
                  }}
                />
              </div>
            </div>

            {/* Column Headers */}
            <div className="grid grid-cols-[1fr_auto_auto] gap-6 px-8 py-4 bg-black/60 border-b border-white/5 text-[10px] font-black text-gray-400 uppercase tracking-widest">
              <div>Topic Breakdown</div>
              <div className="w-24 text-center flex items-center justify-center gap-2">
                <CheckCircle2 size={14} className="text-brandGreen" /> MASTERED
              </div>
              <div className="w-24 text-center flex items-center justify-center gap-2">
                <RefreshCw size={14} className="text-brandCyan" /> REVISED
              </div>
            </div>

            {/* Topics */}
            <div className="p-6 flex flex-col gap-4 bg-black/20">
              {Object.entries(activeTopics).map(([topic, subtopics]) => {
                const isExpanded = expandedTopics[topic] !== false;
                let tTotal = 0, tComp = 0;
                for (const sub of subtopics) {
                  tTotal++;
                  if (getSubtopicState(activeSubject, topic, sub).completed) tComp++;
                }
                const topicPct = tTotal > 0 ? Math.round((tComp / tTotal) * 100) : 0;
                const isAllDone = tTotal > 0 && tComp === tTotal;

                return (
                  <div key={topic} className={`rounded-2xl overflow-hidden border transition-all duration-300 ${isAllDone ? 'border-brandGreen/30 bg-brandGreen/5 shadow-[0_0_15px_rgba(16,185,129,0.1)]' : 'border-white/5 bg-black/40 hover:border-white/10'}`}>
                    <button
                      onClick={() => toggleTopicExpand(topic)}
                      className="w-full px-6 py-5 flex items-center justify-between hover:bg-white/5 transition-colors focus:outline-none"
                    >
                      <div className="flex items-center gap-5">
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 transition-all duration-500 ${isAllDone ? 'bg-brandGreen/20 shadow-[0_0_10px_rgba(16,185,129,0.3)]' : 'bg-brandViolet/20'}`}>
                          {isAllDone 
                            ? <CheckCircle2 size={18} className="text-brandGreen" /> 
                            : <Award size={18} className="text-brandViolet" />}
                        </div>
                        <div className="text-left">
                          <div className={`text-base font-bold tracking-wide transition-colors ${isAllDone ? 'text-brandGreen' : 'text-gray-200'}`}>{topic}</div>
                          <div className="text-[11px] text-gray-500 mt-1 font-bold uppercase tracking-wider">{tComp} of {tTotal} Nodes Mastered · {topicPct}%</div>
                        </div>
                      </div>
                      <div className="flex items-center gap-6">
                        {/* Mini progress bar */}
                        <div className="w-24 h-1.5 bg-black/50 rounded-full overflow-hidden hidden sm:block shadow-inner">
                          <div className={`h-full rounded-full transition-all duration-700 ease-out ${isAllDone ? 'bg-brandGreen shadow-[0_0_8px_rgba(16,185,129,0.8)]' : 'bg-brandViolet shadow-[0_0_8px_rgba(139,92,246,0.8)]'}`} style={{ width: `${topicPct}%` }} />
                        </div>
                        <div className={`p-1.5 rounded-lg transition-colors ${isExpanded ? 'bg-white/10 text-white' : 'text-gray-500'}`}>
                          {isExpanded ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                        </div>
                      </div>
                    </button>

                    {isExpanded && (
                      <div className="border-t border-white/5 bg-black/20">
                        <div className="divide-y divide-white/5">
                          {subtopics.map((sub: string) => {
                            const state = getSubtopicState(activeSubject, topic, sub);
                            return (
                              <div key={sub} className="grid grid-cols-[1fr_auto_auto] gap-6 px-6 py-4 items-center hover:bg-white/5 transition-colors group">
                                <div className={`text-sm font-medium transition-colors duration-300 ${state.completed ? 'text-gray-500 line-through' : 'text-gray-300 group-hover:text-white'}`}>
                                  {sub}
                                </div>
                                {/* Completed checkbox */}
                                <div className="w-24 flex justify-center">
                                  <button
                                    onClick={() => toggleSubtopic(activeSubject, topic, sub, 'completed')}
                                    className={`w-7 h-7 rounded-lg border-2 flex items-center justify-center transition-all duration-300 transform hover:scale-110 active:scale-95 ${ 
                                      state.completed 
                                        ? 'bg-brandGreen border-brandGreen shadow-[0_0_12px_rgba(16,185,129,0.5)]' 
                                        : 'border-white/20 bg-black/40 hover:border-brandGreen/50'
                                    }`}
                                  >
                                    <CheckCircle2 size={16} className={`transition-all duration-300 ${state.completed ? 'text-white opacity-100 scale-100' : 'opacity-0 scale-50'}`} />
                                  </button>
                                </div>
                                {/* Revised checkbox */}
                                <div className="w-24 flex justify-center">
                                  <button
                                    onClick={() => toggleSubtopic(activeSubject, topic, sub, 'revised')}
                                    className={`w-7 h-7 rounded-lg border-2 flex items-center justify-center transition-all duration-300 transform hover:scale-110 active:scale-95 ${
                                      state.revised 
                                        ? 'bg-brandCyan border-brandCyan shadow-[0_0_12px_rgba(6,182,212,0.5)]' 
                                        : 'border-white/20 bg-black/40 hover:border-brandCyan/50'
                                    }`}
                                  >
                                    <RefreshCw size={14} className={`transition-all duration-300 ${state.revised ? 'text-white opacity-100 rotate-180' : 'opacity-0 rotate-0'}`} />
                                  </button>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
