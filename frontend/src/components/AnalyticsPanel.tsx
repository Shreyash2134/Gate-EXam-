import React, { useState, useEffect } from 'react';
import { Award, Zap, AlertTriangle, CheckCircle, BarChart3, Clock, LayoutGrid, TrendingUp, Info } from 'lucide-react';

interface TopicAnalytics {
  topic_id: number;
  topic_name: string;
  subject: string;
  total_attempts: number;
  accuracy: number;
  seconds_per_mark: number;
  msq_trap_index: number;
}

interface AnalyticsData {
  total_attempts: number;
  overall_accuracy: number;
  avg_seconds_per_mark: number;
  msq_trap_index: number;
  scratchpad_chaos_rating: string;
  scratchpad_chaos_score: number;
  topic_breakdown: TopicAnalytics[];
}

interface ProgressTrendItem {
  topic_id: number;
  topic_name: string;
  subject: string;
  total_attempts: number;
  accuracy: number;
  seconds_per_mark: number;
  recent_trend: number[];
}

export const AnalyticsPanel: React.FC = () => {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [progressData, setProgressData] = useState<ProgressTrendItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchAnalytics = async () => {
    setIsLoading(true);
    try {
      // Fetch general analytics
      const resAnal = await fetch('http://localhost:8000/api/analytics');
      const resultAnal = await resAnal.json();
      setData(resultAnal);

      // Fetch progress trends for sparklines
      const resProg = await fetch('http://localhost:8000/api/progress');
      const resultProg = await resProg.json();
      setProgressData(resultProg);
    } catch (err) {
      console.error('Error fetching analytics:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, []);

  // SVG Sparkline Renderer
  const renderSparkline = (trend: number[]) => {
    if (!trend || trend.length === 0) {
      return <span className="text-gray-600 text-[10px] font-bold uppercase tracking-wider">No Trend</span>;
    }
    const width = 64;
    const height = 16;
    const padding = 2;
    const step = trend.length > 1 ? (width - 2 * padding) / (trend.length - 1) : 0;
    
    const points = trend.map((val, idx) => {
      const x = padding + idx * step;
      const y = val === 1 ? padding : height - padding;
      return `${x},${y}`;
    }).join(' ');

    const lastVal = trend[trend.length - 1];
    const strokeColor = lastVal === 1 ? '#10b981' : '#f43f5e';

    return (
      <div className="flex items-center justify-center" title={`Last 10 attempts (Left to Right): ${trend.map(v => v ? '✓' : '✗').join(' ')}`}>
        <svg width={width} height={height} className="overflow-visible">
          <polyline
            fill="none"
            stroke={strokeColor}
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            points={points}
          />
          {trend.map((val, idx) => {
            const x = padding + idx * step;
            const y = val === 1 ? padding : height - padding;
            return (
              <circle
                key={idx}
                cx={x}
                cy={y}
                r="1.5"
                fill={val === 1 ? '#10b981' : '#f43f5e'}
              />
            );
          })}
        </svg>
      </div>
    );
  };

  // Dynamically estimate rank & return details
  const getRankEstimateData = (accuracy: number, timePerMark: number, trapIndex: number) => {
    // Standard GATE DA Cutoff is usually around 25-35 marks.
    // AIR < 100 requires 65+ marks, which correlates to >80% accuracy and fast timing
    const score = accuracy;
    let rankText = "AIR 1500+";
    let rankColor = "text-brandRed";
    let ringColor = "stroke-brandRed";
    let description = "Keep practicing! Standardize your scratchpad and review standard routes.";
    let progressPercentage = 30; // Ring fill percentage
    
    if (score >= 85 && timePerMark <= 100 && trapIndex <= 15) {
      rankText = "AIR 1 - 10";
      rankColor = "text-brandGreen";
      ringColor = "stroke-brandGreen";
      description = "Outstanding profile. Double digit rank highly likely. Minimize silly mistakes in NATs.";
      progressPercentage = 98;
    } else if (score >= 75 && timePerMark <= 120 && trapIndex <= 25) {
      rankText = "AIR 11 - 100";
      rankColor = "text-brandPrimary";
      ringColor = "stroke-brandPrimary";
      description = "Elite rank range. Focus on MSQ trap defenses and high-precision calculations.";
      progressPercentage = 85;
    } else if (score >= 60 && timePerMark <= 150) {
      rankText = "AIR 101 - 500";
      rankColor = "text-brandAccent";
      ringColor = "stroke-brandAccent";
      description = "Strong qualifier. Boost accuracy in Bayes Nets and ML Decision trees.";
      progressPercentage = 70;
    } else if (score >= 45) {
      rankText = "AIR 501 - 1500";
      rankColor = "text-yellow-500";
      ringColor = "stroke-yellow-500";
      description = "Decent foundation. Work on speed optimizations and study alternative routes.";
      progressPercentage = 50;
    }

    return { rankText, rankColor, ringColor, description, progressPercentage };
  };

  if (isLoading) {
    return (
      <div className="glass-panel rounded-2xl p-6 border border-borderDark flex items-center justify-center min-h-[300px]">
        <div className="text-gray-400 text-xs flex items-center gap-2">
          <Zap className="animate-spin text-brandAccent" size={16} />
          Compiling user telemetry aggregates...
        </div>
      </div>
    );
  }

  if (!data || data.total_attempts === 0) {
    return (
      <div className="glass-panel rounded-2xl p-6 border border-borderDark flex flex-col items-center justify-center text-center min-h-[300px] text-gray-400">
        <Award size={36} className="text-brandAccent mb-2 opacity-50" />
        <h3 className="font-semibold text-gray-300">No Analytics Telemetry Found</h3>
        <p className="text-xs max-w-sm mt-1">
          Complete practice questions or submit a mock test to generate rank-boosting telemetry!
        </p>
      </div>
    );
  }

  // Evaluate AIR < 100 benchmark stats
  const accuracyPassed = data.overall_accuracy >= 80;
  const timingPassed = data.avg_seconds_per_mark <= 108; // 1.8 mins/mark = 108s
  const msqTrapSafe = data.msq_trap_index < 25;
  const scratchpadSafe = data.scratchpad_chaos_score < 40;

  // Rank estimate
  const rankInfo = getRankEstimateData(data.overall_accuracy, data.avg_seconds_per_mark, data.msq_trap_index);

  // SVG Progress Ring geometry
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (rankInfo.progressPercentage / 100) * circumference;

  return (
    <div className="flex flex-col gap-6 h-full text-gray-300">
      {/* Real-time Dashboard Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Award size={20} className="text-brandAccent" />
          <h3 className="font-black text-gray-100 text-lg tracking-wide">GATE DA RANK BOOSTER DASHBOARD</h3>
        </div>
        <button
          onClick={fetchAnalytics}
          className="text-xs border border-borderDark px-3 py-1.5 rounded-xl hover:border-brandPrimary/40 transition-all text-gray-400 hover:text-white"
        >
          Refresh Dashboard
        </button>
      </div>

      {/* Main Metric Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Columns: Key Indicators Grid */}
        <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Accuracy */}
          <div className="glass-panel rounded-2xl p-5 border border-borderDark flex flex-col justify-between">
            <div className="flex items-center justify-between text-gray-400 text-[11px] font-bold uppercase tracking-wider">
              <span>Overall Accuracy</span>
              <BarChart3 size={14} className="text-brandPrimary" />
            </div>
            <div className="my-3">
              <span className="text-3xl font-black text-gray-100">{data.overall_accuracy}%</span>
              <div className="w-full h-1.5 bg-borderDark rounded-full mt-2.5 overflow-hidden">
                <div 
                  className={`h-full rounded-full ${accuracyPassed ? 'bg-brandGreen' : 'bg-brandRed'}`}
                  style={{ width: `${data.overall_accuracy}%` }}
                />
              </div>
            </div>
            <div className="flex items-center gap-1.5 text-[10px]">
              {accuracyPassed ? (
                <CheckCircle size={12} className="text-brandGreen shrink-0" />
              ) : (
                <AlertTriangle size={12} className="text-brandRed shrink-0" />
              )}
              <span className={accuracyPassed ? 'text-brandGreen' : 'text-brandRed'}>
                {accuracyPassed ? 'AIR < 100 Safe (>= 80%)' : 'Needs Work (Goal: 80%+)'}
              </span>
            </div>
          </div>

          {/* Timing */}
          <div className="glass-panel rounded-2xl p-5 border border-borderDark flex flex-col justify-between">
            <div className="flex items-center justify-between text-gray-400 text-[11px] font-bold uppercase tracking-wider">
              <span>Mean Time Per Mark</span>
              <Clock size={14} className="text-brandAccent" />
            </div>
            <div className="my-3">
              <span className="text-3xl font-black text-gray-100">{data.avg_seconds_per_mark}s</span>
              <div className="w-full h-1.5 bg-borderDark rounded-full mt-2.5 overflow-hidden">
                <div 
                  className={`h-full rounded-full ${timingPassed ? 'bg-brandGreen' : 'bg-brandRed'}`}
                  style={{ width: `${Math.min((data.avg_seconds_per_mark / 200) * 100, 100)}%` }}
                />
              </div>
            </div>
            <div className="flex items-center gap-1.5 text-[10px]">
              {timingPassed ? (
                <CheckCircle size={12} className="text-brandGreen shrink-0" />
              ) : (
                <AlertTriangle size={12} className="text-brandRed shrink-0" />
              )}
              <span className={timingPassed ? 'text-brandGreen' : 'text-brandRed'}>
                {timingPassed ? 'AIR < 100 Pace (<= 108s)' : 'Over-investing time per question'}
              </span>
            </div>
          </div>

          {/* MSQ Trap */}
          <div className="glass-panel rounded-2xl p-5 border border-borderDark flex flex-col justify-between">
            <div className="flex items-center justify-between text-gray-400 text-[11px] font-bold uppercase tracking-wider">
              <span>MSQ Trap Index</span>
              <AlertTriangle size={14} className="text-brandRed" />
            </div>
            <div className="my-3">
              <span className="text-3xl font-black text-gray-100">{data.msq_trap_index}%</span>
              <div className="w-full h-1.5 bg-borderDark rounded-full mt-2.5 overflow-hidden">
                <div 
                  className={`h-full rounded-full ${msqTrapSafe ? 'bg-brandGreen' : 'bg-brandRed'}`}
                  style={{ width: `${data.msq_trap_index}%` }}
                />
              </div>
            </div>
            <div className="flex items-center gap-1.5 text-[10px]">
              {msqTrapSafe ? (
                <CheckCircle size={12} className="text-brandGreen shrink-0" />
              ) : (
                <AlertTriangle size={12} className="text-brandRed shrink-0 animate-pulse" />
              )}
              <span className={msqTrapSafe ? 'text-brandGreen' : 'text-brandRed'}>
                {msqTrapSafe ? 'Defending traps well' : 'Susceptible to empty set/partial MSQ traps'}
              </span>
            </div>
          </div>

          {/* Scratchpad Chaos */}
          <div className="glass-panel rounded-2xl p-5 border border-borderDark flex flex-col justify-between">
            <div className="flex items-center justify-between text-gray-400 text-[11px] font-bold uppercase tracking-wider">
              <span>Scratchpad Chaos Score</span>
              <LayoutGrid size={14} className="text-brandAccent" />
            </div>
            <div className="my-3">
              <span className="text-3xl font-black text-gray-100">{data.scratchpad_chaos_score}/100</span>
              <div className="w-full h-1.5 bg-borderDark rounded-full mt-2.5 overflow-hidden">
                <div 
                  className={`h-full rounded-full ${scratchpadSafe ? 'bg-brandGreen' : 'bg-brandRed'}`}
                  style={{ width: `${data.scratchpad_chaos_score}%` }}
                />
              </div>
            </div>
            <div className="flex items-center gap-1.5 text-[10px] truncate">
              {scratchpadSafe ? (
                <CheckCircle size={12} className="text-brandGreen shrink-0" />
              ) : (
                <AlertTriangle size={12} className="text-brandRed shrink-0" />
              )}
              <span className={scratchpadSafe ? 'text-brandGreen' : 'text-brandRed'}>
                {scratchpadSafe ? 'Elite structured scratchpad' : 'Calculation error risk high'}
              </span>
            </div>
          </div>
        </div>

        {/* Right 1 Column: Predicted Rank Ring Widget */}
        <div className="glass-panel rounded-2xl border border-borderDark p-6 flex flex-col justify-between relative overflow-hidden bg-darkBg/60">
          <div className="absolute top-0 right-0 w-24 h-24 bg-brandPrimary/10 rounded-full blur-3xl pointer-events-none" />
          
          <div className="flex items-center justify-between text-gray-400 text-[11px] font-bold uppercase tracking-wider pb-3 border-b border-borderDark/20">
            <span className="flex items-center gap-1"><TrendingUp size={12} className="text-brandAccent" /> PREDICTED RANK</span>
            <span className="text-gray-500 hover:text-gray-300 cursor-help" title="Calculated from accuracy benchmarks and step speeds">
              <Info size={12} />
            </span>
          </div>

          <div className="flex items-center justify-center py-6">
            <div className="relative flex items-center justify-center">
              {/* SVG Ring */}
              <svg width="130" height="130" className="rotate-[-90deg]">
                <circle
                  cx="65"
                  cy="65"
                  r={radius}
                  className="stroke-borderDark"
                  strokeWidth="8"
                  fill="none"
                />
                <circle
                  cx="65"
                  cy="65"
                  r={radius}
                  className={`${rankInfo.ringColor} transition-all duration-500`}
                  strokeWidth="8"
                  fill="none"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                  strokeLinecap="round"
                />
              </svg>
              {/* Inner Rank Text */}
              <div className="absolute flex flex-col items-center justify-center">
                <span className={`text-xl font-black ${rankInfo.rankColor} tracking-tight`}>{rankInfo.rankText}</span>
                <span className="text-[9px] text-gray-500 font-bold uppercase tracking-widest mt-0.5">ESTIMATE</span>
              </div>
            </div>
          </div>

          <div className="space-y-1.5 text-center mt-2">
            <p className="text-[11px] leading-relaxed text-gray-300 px-2 font-medium">
              {rankInfo.description}
            </p>
            <div className="text-[9px] text-gray-500 font-semibold uppercase tracking-wider mt-1">
              Based on {data.total_attempts} total attempts
            </div>
          </div>
        </div>
      </div>

      {/* Strategic Warnings & Optimization Actions */}
      {(!timingPassed || !msqTrapSafe || !scratchpadSafe) && (
        <div className="p-4 bg-brandRed/10 border border-brandRed/20 rounded-2xl flex flex-col gap-2.5 text-xs">
          <div className="flex items-center gap-2 text-brandRed font-bold">
            <AlertTriangle size={15} />
            <span className="uppercase tracking-wide">AIR &lt; 100 Rank-Booster Flags</span>
          </div>
          <ul className="list-disc pl-5 text-gray-300 flex flex-col gap-1.5 text-[11px] leading-relaxed">
            {!timingPassed && (
              <li>
                <strong className="text-white">Time Sink Warning:</strong> You are over-investing time. Practice the **Hacker Shortcuts** (Trace/Det invariants for eigenvalues) to bypass lengthy calculations.
              </li>
            )}
            {!msqTrapSafe && (
              <li>
                <strong className="text-white">MSQ Boundary Check Trap:</strong> You are failing edge cases (e.g. empty sets, singular matrices). Always check boundary conditions and construct projection/null counterexamples first.
              </li>
            )}
            {!scratchpadSafe && (
              <li>
                <strong className="text-white">Calculation Risk Flag:</strong> {data.scratchpad_chaos_rating}. Doing calculations mentally or in disorganized, compact spaces is the #1 cause of arithmetic slip errors in NATs. Organize your steps!
              </li>
            )}
          </ul>
        </div>
      )}

      {/* Granular Topic Breakdown Table */}
      <div className="glass-panel rounded-2xl p-5 border border-borderDark">
        <h4 className="font-bold text-gray-200 text-sm mb-4 uppercase tracking-wider">Granular Syllabus Topic Telemetry</h4>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-borderDark bg-panelBg/30 text-gray-400">
                <th className="p-3">Syllabus Topic</th>
                <th className="p-3">Subject Area</th>
                <th className="p-3 text-center">Attempts</th>
                <th className="p-3">Accuracy</th>
                <th className="p-3 text-center">Sparkline (Last 10)</th>
                <th className="p-3">Time/Mark</th>
                <th className="p-3 text-center">MSQ Trap Index</th>
              </tr>
            </thead>
            <tbody>
              {progressData.map((topic, idx) => {
                // Find matching topic in data.topic_breakdown to get msq_trap_index
                const matchingBreakdown = data.topic_breakdown.find(tb => tb.topic_id === topic.topic_id);
                const msqTrap = matchingBreakdown ? matchingBreakdown.msq_trap_index : 0;

                return (
                  <tr key={idx} className="border-b border-borderDark/40 text-gray-300 hover:bg-[#15152a]/45 transition-colors">
                    <td className="p-3 font-semibold text-gray-200">{topic.topic_name}</td>
                    <td className="p-3 text-gray-500 font-mono text-[10px]">{topic.subject}</td>
                    <td className="p-3 text-center font-bold">{topic.total_attempts}</td>
                    <td className="p-3">
                      <div className="flex items-center gap-2">
                        <span className="w-8 font-bold">{Math.round(topic.accuracy)}%</span>
                        <div className="w-16 h-1 bg-borderDark rounded-full overflow-hidden shrink-0">
                          <div 
                            className={`h-full rounded-full ${topic.accuracy >= 80 ? 'bg-brandGreen' : 'bg-brandRed'}`}
                            style={{ width: `${topic.accuracy}%` }}
                          />
                        </div>
                      </div>
                    </td>
                    <td className="p-3 text-center">
                      {renderSparkline(topic.recent_trend)}
                    </td>
                    <td className="p-3 font-mono text-purple-300 font-semibold">{topic.seconds_per_mark}s</td>
                    <td className="p-3 text-center">
                      <span className={`font-bold ${msqTrap > 25 ? 'text-brandRed' : 'text-gray-400'}`}>
                        {msqTrap}%
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
