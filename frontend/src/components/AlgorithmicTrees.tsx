import React, { useState } from 'react';
import { Play, Pause, ChevronLeft, ChevronRight, RotateCcw, GitMerge, Scissors, HelpCircle } from 'lucide-react';
import { MathContent } from './MathContent';

interface TreeNode {
  id: string;
  label: string;
  x: number;
  y: number;
  val?: string;
  type?: 'min' | 'max' | 'leaf';
  g?: number;
  h?: number;
  f?: number;
  h_star?: number; // True optimal cost
  children?: string[];
}

interface TreeStep {
  description: string;
  activeNode: string;
  visitedNodes: string[];
  prunedNodes: string[];
  openNodes?: string[]; // For A*
  closedNodes?: string[]; // For A*
  nodeValues: Record<string, string>; // Node ID -> display value
  alphaBeta?: Record<string, { alpha: number; beta: number }>;
}

interface AlgorithmicTreesProps {
  initialAlgo?: 'astar' | 'alphabeta' | 'decisiontree';
}

export const AlgorithmicTrees: React.FC<AlgorithmicTreesProps> = ({ initialAlgo }) => {
  const [algo, setAlgo] = useState<'astar' | 'alphabeta' | 'decisiontree'>(initialAlgo || 'astar');
  const [stepIndex, setStepIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const timerRef = React.useRef<any>(null);
  
  // --- DECISION TREE SPLITS STATE ---
  const [splitTheta, setSplitTheta] = useState<number>(2.5);
  const [impurityMeasure, setImpurityMeasure] = useState<'entropy' | 'gini'>('entropy');

  const dataPoints = [
    { x: 1.0, y: 1.8, label: '+' },
    { x: 1.3, y: 1.2, label: '+' },
    { x: 1.7, y: 2.2, label: '+' },
    { x: 2.1, y: 0.7, label: '-' },
    { x: 2.4, y: 1.3, label: '-' },
    { x: 2.7, y: 2.5, label: '+' },
    { x: 3.1, y: 0.9, label: '-' },
    { x: 3.5, y: 2.3, label: '+' },
    { x: 3.9, y: 0.6, label: '-' },
    { x: 4.4, y: 1.1, label: '-' },
  ];

  // --- A* DATA SYSTEM ---
  const astarNodes: Record<string, TreeNode> = {
    'S': { id: 'S', label: 'S', x: 250, y: 40, g: 0, h: 6, f: 6, h_star: 6, children: ['A', 'B'] },
    'A': { id: 'A', label: 'A', x: 140, y: 110, g: 2, h: 4, f: 6, h_star: 4, children: ['C', 'D'] },
    'B': { id: 'B', label: 'B', x: 360, y: 110, g: 3, h: 5, f: 8, h_star: 6, children: ['E', 'F'] },
    'C': { id: 'C', label: 'C', x: 80, y: 180, g: 5, h: 2, f: 7, h_star: 2, children: ['G'] },
    'D': { id: 'D', label: 'D', x: 200, y: 180, g: 4, h: 3, f: 7, h_star: 4 },
    'E': { id: 'E', label: 'E', x: 300, y: 180, g: 6, h: 4, f: 10, h_star: 5 },
    'F': { id: 'F', label: 'F', x: 420, y: 180, g: 7, h: 1, f: 8, h_star: 3 },
    'G': { id: 'G', label: 'G (Goal)', x: 80, y: 250, g: 6, h: 0, f: 6, h_star: 0 }
  };

  const astarSteps: TreeStep[] = [
    {
      description: "Initialize search at Start node S. Open List = [S], Closed List = []",
      activeNode: 'S',
      visitedNodes: [],
      prunedNodes: [],
      openNodes: ['S'],
      closedNodes: [],
      nodeValues: { 'S': 'f=6' }
    },
    {
      description: "Expand S. S moves to Closed. Evaluate children: A (g=2, h=4, f=6), B (g=3, h=5, f=8). Open = [A, B], Closed = [S]",
      activeNode: 'S',
      visitedNodes: ['S'],
      prunedNodes: [],
      openNodes: ['A', 'B'],
      closedNodes: ['S'],
      nodeValues: { 'S': 'f=6', 'A': 'f=6', 'B': 'f=8' }
    },
    {
      description: "Pop A from Open (lowest f-cost: 6). Expand A. Evaluate children C (g=5, h=2, f=7) and D (g=4, h=3, f=7). Open = [C, D, B], Closed = [S, A]",
      activeNode: 'A',
      visitedNodes: ['S', 'A'],
      prunedNodes: [],
      openNodes: ['C', 'D', 'B'],
      closedNodes: ['S', 'A'],
      nodeValues: { 'S': 'f=6', 'A': 'f=6', 'B': 'f=8', 'C': 'f=7', 'D': 'f=7' }
    },
    {
      description: "Pop C (f=7) from Open. Expand C. Evaluate child G (g=6, h=0, f=6). Open = [G, D, B], Closed = [S, A, C]",
      activeNode: 'C',
      visitedNodes: ['S', 'A', 'C'],
      prunedNodes: [],
      openNodes: ['G', 'D', 'B'],
      closedNodes: ['S', 'A', 'C'],
      nodeValues: { 'S': 'f=6', 'A': 'f=6', 'B': 'f=8', 'C': 'f=7', 'D': 'f=7', 'G': 'f=6' }
    },
    {
      description: "Pop G (f=6) from Open. G is the Goal! Return path: S -> A -> C -> G. Total cost = 6.",
      activeNode: 'G',
      visitedNodes: ['S', 'A', 'C', 'G'],
      prunedNodes: [],
      openNodes: [],
      closedNodes: ['S', 'A', 'C', 'G'],
      nodeValues: { 'S': 'f=6', 'A': 'f=6', 'B': 'f=8', 'C': 'f=7', 'D': 'f=7', 'G': 'Goal!' }
    }
  ];

  // --- ALPHA-BETA DATA SYSTEM ---
  const abNodes: Record<string, TreeNode> = {
    'Root': { id: 'Root', label: 'Max', x: 250, y: 40, type: 'max', children: ['N1', 'N2'] },
    'N1': { id: 'N1', label: 'Min', x: 140, y: 110, type: 'min', children: ['L1', 'L2'] },
    'N2': { id: 'N2', label: 'Min', x: 360, y: 110, type: 'min', children: ['L3', 'L4'] },
    'L1': { id: 'L1', label: '3', x: 90, y: 180, type: 'leaf', val: '3' },
    'L2': { id: 'L2', label: '5', x: 190, y: 180, type: 'leaf', val: '5' },
    'L3': { id: 'L3', label: '2', x: 310, y: 180, type: 'leaf', val: '2' },
    'L4': { id: 'L4', label: '9', x: 410, y: 180, type: 'leaf', val: '9' }
  };

  const abSteps: TreeStep[] = [
    {
      description: "Start Minimax. Initialize root with α = -∞, β = +∞",
      activeNode: 'Root',
      visitedNodes: [],
      prunedNodes: [],
      nodeValues: {},
      alphaBeta: { 'Root': { alpha: -Infinity, beta: Infinity } }
    },
    {
      description: "Traverse down left branch. Evaluate L1. Leaf value = 3.",
      activeNode: 'L1',
      visitedNodes: ['Root', 'N1'],
      prunedNodes: [],
      nodeValues: { 'L1': '3' },
      alphaBeta: { 
        'Root': { alpha: -Infinity, beta: Infinity },
        'N1': { alpha: -Infinity, beta: Infinity } 
      }
    },
    {
      description: "Update Min node N1. β at N1 becomes min(+∞, 3) = 3. Now α = -∞, β = 3. Evaluate L2. Value = 5.",
      activeNode: 'L2',
      visitedNodes: ['Root', 'N1', 'L1'],
      prunedNodes: [],
      nodeValues: { 'L1': '3', 'L2': '5', 'N1': 'β=3' },
      alphaBeta: { 
        'Root': { alpha: -Infinity, beta: Infinity },
        'N1': { alpha: -Infinity, beta: 3 } 
      }
    },
    {
      description: "Min node N1 finalized. Value = min(3, 5) = 3. Return to Max root. α at root becomes max(-∞, 3) = 3.",
      activeNode: 'Root',
      visitedNodes: ['Root', 'N1', 'L1', 'L2'],
      prunedNodes: [],
      nodeValues: { 'L1': '3', 'L2': '5', 'N1': '3', 'Root': 'α=3' },
      alphaBeta: { 
        'Root': { alpha: 3, beta: Infinity }
      }
    },
    {
      description: "Traverse down right branch. Evaluate L3. Value = 2. Update Min node N2: β becomes min(+∞, 2) = 2.",
      activeNode: 'L3',
      visitedNodes: ['Root', 'N2'],
      prunedNodes: [],
      nodeValues: { 'L1': '3', 'L2': '5', 'N1': '3', 'L3': '2', 'N2': 'β=2' },
      alphaBeta: { 
        'Root': { alpha: 3, beta: Infinity },
        'N2': { alpha: 3, beta: 2 } 
      }
    },
    {
      description: "PRUNING TRIGGERED! At node N2, α (3) >= β (2). The Max player has a guaranteed path yielding 3 on the left, so they will never choose N2 which yields at most 2. Prune remaining branches of N2. L4 is cutoff!",
      activeNode: 'N2',
      visitedNodes: ['Root', 'N2', 'L3'],
      prunedNodes: ['L4'],
      nodeValues: { 'L1': '3', 'L2': '5', 'N1': '3', 'L3': '2', 'L4': 'Pruned', 'N2': '2' },
      alphaBeta: { 
        'Root': { alpha: 3, beta: Infinity },
        'N2': { alpha: 3, beta: 2 } 
      }
    },
    {
      description: "Search complete. Final minimax value at root is max(3, 2) = 3.",
      activeNode: 'Root',
      visitedNodes: ['Root', 'N1', 'N2', 'L1', 'L2', 'L3'],
      prunedNodes: ['L4'],
      nodeValues: { 'L1': '3', 'L2': '5', 'N1': '3', 'L3': '2', 'L4': 'Pruned', 'N2': '2', 'Root': '3' },
      alphaBeta: { 'Root': { alpha: 3, beta: Infinity } }
    }
  ];

  const steps = algo === 'astar' ? astarSteps : abSteps;
  const nodes = algo === 'astar' ? astarNodes : abNodes;
  const currentStep = stepIndex >= 0 && stepIndex < steps.length ? steps[stepIndex] : steps[0];

  React.useEffect(() => {
    if (isPlaying && algo !== 'decisiontree') {
      timerRef.current = setInterval(() => {
        setStepIndex(prev => {
          if (prev >= steps.length - 1) {
            setIsPlaying(false);
            return prev;
          }
          return prev + 1;
        });
      }, 2500); // Longer duration for explanations
    } else {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isPlaying, steps.length, algo]);

  // --- DECISION TREE SPLIT MATHEMATICS ---
  const calculateDecisionTreeStats = () => {
    const leftPoints = dataPoints.filter(p => p.x <= splitTheta);
    const rightPoints = dataPoints.filter(p => p.x > splitTheta);

    const leftPos = leftPoints.filter(p => p.label === '+').length;
    const leftNeg = leftPoints.filter(p => p.label === '-').length;
    const rightPos = rightPoints.filter(p => p.label === '+').length;
    const rightNeg = rightPoints.filter(p => p.label === '-').length;

    const leftTotal = leftPoints.length;
    const rightTotal = rightPoints.length;

    // Helper functions
    const entropy = (pos: number, neg: number) => {
      const tot = pos + neg;
      if (tot === 0) return 0;
      const p1 = pos / tot;
      const p2 = neg / tot;
      if (p1 === 0 || p2 === 0) return 0;
      return -(p1 * Math.log2(p1) + p2 * Math.log2(p2));
    };

    const gini = (pos: number, neg: number) => {
      const tot = pos + neg;
      if (tot === 0) return 0;
      const p1 = pos / tot;
      const p2 = neg / tot;
      return 1 - (p1 * p1 + p2 * p2);
    };

    const parentEnt = entropy(5, 5);
    const parentGini = gini(5, 5);

    const leftEnt = entropy(leftPos, leftNeg);
    const leftG = gini(leftPos, leftNeg);

    const rightEnt = entropy(rightPos, rightNeg);
    const rightG = gini(rightPos, rightNeg);

    const infoGain = parentEnt - (leftTotal / 10) * leftEnt - (rightTotal / 10) * rightEnt;
    const giniGain = parentGini - (leftTotal / 10) * leftG - (rightTotal / 10) * rightG;

    return {
      leftPos, leftNeg, leftTotal,
      rightPos, rightNeg, rightTotal,
      parentEnt, parentGini,
      leftEnt, leftG,
      rightEnt, rightG,
      infoGain, giniGain
    };
  };

  const dtStats = calculateDecisionTreeStats();

  return (
    <div className="glass-panel rounded-2xl p-4 flex flex-col h-full border border-borderDark">
      <div className="flex items-center justify-between mb-3 border-b border-borderDark pb-2.5">
        <div className="flex items-center gap-2">
          <GitMerge size={18} className="text-brandAccent" />
          <h3 className="font-semibold text-gray-200 text-xs uppercase tracking-wider">Algorithmic Tree Explorer</h3>
        </div>
        
        {/* Toggle selectors */}
        <div className="flex bg-darkBg rounded-lg p-1 border border-borderDark text-[10px]">
          <button
            onClick={() => { setAlgo('astar'); setStepIndex(0); setIsPlaying(false); }}
            className={`px-2.5 py-1 rounded-md transition-colors ${
              algo === 'astar' ? 'bg-brandPrimary text-white font-bold' : 'text-gray-400 hover:text-white'
            }`}
          >
            A* Search
          </button>
          <button
            onClick={() => { setAlgo('alphabeta'); setStepIndex(0); setIsPlaying(false); }}
            className={`px-2.5 py-1 rounded-md transition-colors ${
              algo === 'alphabeta' ? 'bg-brandPrimary text-white font-bold' : 'text-gray-400 hover:text-white'
            }`}
          >
            Alpha-Beta
          </button>
          <button
            onClick={() => { setAlgo('decisiontree'); setIsPlaying(false); }}
            className={`px-2.5 py-1 rounded-md transition-colors ${
              algo === 'decisiontree' ? 'bg-brandPrimary text-white font-bold' : 'text-gray-400 hover:text-white'
            }`}
          >
            Decision Tree splits
          </button>
        </div>
      </div>

      {algo === 'decisiontree' ? (
        // --- RENDER DECISION TREE SPLITS TAB ---
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 flex-grow">
          {/* Left panel: 2D Dataset Scatter Chart */}
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <span className="text-[10px] uppercase font-bold text-gray-500 tracking-wider">2D Feature Space Splitting</span>
              <div className="flex bg-darkBg border border-borderDark rounded p-0.5 text-[9px] font-mono">
                <button
                  onClick={() => setImpurityMeasure('entropy')}
                  className={`px-1.5 py-0.5 rounded ${impurityMeasure === 'entropy' ? 'bg-brandAccent text-white' : 'text-gray-500 hover:text-gray-300'}`}
                >
                  Entropy
                </button>
                <button
                  onClick={() => setImpurityMeasure('gini')}
                  className={`px-1.5 py-0.5 rounded ${impurityMeasure === 'gini' ? 'bg-brandAccent text-white' : 'text-gray-500 hover:text-gray-300'}`}
                >
                  Gini
                </button>
              </div>
            </div>

            {/* Scatter SVG */}
            <div className="flex-grow flex items-center justify-center bg-darkBg rounded-xl p-3 border border-borderDark min-h-[220px] relative">
              <svg width="100%" height="200" viewBox="0 0 260 200" className="max-w-xs overflow-visible">
                {/* Grid Axes */}
                <line x1="20" y1="180" x2="250" y2="180" stroke="rgba(255,255,255,0.08)" strokeWidth="1" />
                <line x1="20" y1="180" x2="20" y2="10" stroke="rgba(255,255,255,0.08)" strokeWidth="1" />
                
                {/* Labels */}
                <text x="250" y="195" textAnchor="end" fill="rgba(255,255,255,0.4)" fontSize="8px">Feature X</text>
                <text x="10" y="15" textAnchor="start" fill="rgba(255,255,255,0.4)" fontSize="8px" style={{ transform: 'rotate(-90deg)', transformOrigin: '10px 15px' }}>Feature Y</text>

                {/* Grid Ticks */}
                {[1, 2, 3, 4, 5].map(v => {
                  const xCoord = 20 + v * 40;
                  return (
                    <g key={v}>
                      <line x1={xCoord} y1="180" x2={xCoord} y2="183" stroke="rgba(255,255,255,0.3)" strokeWidth="0.8" />
                      <text x={xCoord} y="192" textAnchor="middle" fill="rgba(255,255,255,0.4)" fontSize="7px" className="font-mono">{v.toFixed(1)}</text>
                    </g>
                  );
                })}

                {/* Draw Scatter Data Points */}
                {dataPoints.map((pt, idx) => {
                  const cx = 20 + pt.x * 40;
                  const cy = 180 - pt.y * 50;
                  const isPos = pt.label === '+';

                  return (
                    <g key={idx} className="transition-all duration-300">
                      {isPos ? (
                        <>
                          <circle cx={cx} cy={cy} r="5" fill="rgba(16,185,129,0.15)" stroke="#10b981" strokeWidth="1" />
                          <line x1={cx - 2} y1={cy} x2={cx + 2} y2={cy} stroke="#10b981" strokeWidth="1" />
                          <line x1={cx} y1={cy - 2} x2={cx} y2={cy + 2} stroke="#10b981" strokeWidth="1" />
                        </>
                      ) : (
                        <>
                          <circle cx={cx} cy={cy} r="5" fill="rgba(244,63,94,0.15)" stroke="#f43f5e" strokeWidth="1" />
                          <line x1={cx - 2} y1={cy - 2} x2={cx + 2} y2={cy + 2} stroke="#f43f5e" strokeWidth="1" />
                          <line x1={cx + 2} y1={cy - 2} x2={cx - 2} y2={cy + 2} stroke="#f43f5e" strokeWidth="1" />
                        </>
                      )}
                    </g>
                  );
                })}

                {/* Splitting Threshold Line */}
                <g className="transition-all duration-300">
                  <line 
                    x1={20 + splitTheta * 40} 
                    y1="10" 
                    x2={20 + splitTheta * 40} 
                    y2="180" 
                    stroke="#a855f7" 
                    strokeWidth="2" 
                    strokeDasharray="4,3" 
                    className="shadow-glow animate-pulse"
                  />
                  <text 
                    x={20 + splitTheta * 40 + 4} 
                    y="25" 
                    fill="#a855f7" 
                    fontSize="7px" 
                    fontWeight="bold" 
                    className="font-mono select-none"
                  >
                    X = {splitTheta.toFixed(2)}
                  </text>
                </g>
              </svg>
            </div>

            {/* Slider Widget */}
            <div className="flex flex-col gap-1 p-2 bg-darkBg border border-borderDark rounded-xl">
              <div className="flex items-center justify-between text-[10px] text-gray-400 font-mono">
                <span>Split Boundary $\theta$</span>
                <span className="text-brandAccent font-bold">X = {splitTheta.toFixed(1)}</span>
              </div>
              <input
                type="range"
                min="1.0"
                max="4.5"
                step="0.1"
                value={splitTheta}
                onChange={(e) => setSplitTheta(parseFloat(e.target.value))}
                className="w-full h-1 bg-borderDark rounded-lg appearance-none cursor-pointer accent-brandPrimary"
              />
            </div>
          </div>

          {/* Right panel: Tree Node Statistics & Impurity Mathematics */}
          <div className="flex flex-col gap-3">
            <span className="text-[10px] uppercase font-bold text-gray-500 tracking-wider">Node Impurities & Split Gain</span>
            
            {/* Split Tree node boxes */}
            <div className="grid grid-cols-2 gap-2 text-center text-[10px] font-mono">
              <div className="border-borderDark bg-darkBg/50 p-2 rounded-xl flex flex-col justify-between h-18">
                <span className="text-brandGreen font-bold border-b border-borderDark/40 pb-1">{"Left node ($X \\le \\theta$)"}</span>
                <div className="text-gray-300 py-1 flex items-center justify-center gap-2">
                  <span>Count: {dtStats.leftTotal}</span>
                  <span>( {dtStats.leftPos}+ / {dtStats.leftNeg}- )</span>
                </div>
                <span className="text-gray-500 text-[9px]">{impurityMeasure === 'entropy' ? 'H(L)' : 'Gini(L)'} = {impurityMeasure === 'entropy' ? dtStats.leftEnt.toFixed(3) : dtStats.leftG.toFixed(3)}</span>
              </div>
              <div className="border border-borderDark bg-darkBg/50 p-2 rounded-xl flex flex-col justify-between h-18">
                <span className="text-brandRed font-bold border-b border-borderDark/40 pb-1">{"Right node ($X > \\theta$)"}</span>
                <div className="text-gray-300 py-1 flex items-center justify-center gap-2">
                  <span>Count: {dtStats.rightTotal}</span>
                  <span>( {dtStats.rightPos}+ / {dtStats.rightNeg}- )</span>
                </div>
                <span className="text-gray-500 text-[9px]">{impurityMeasure === 'entropy' ? 'H(R)' : 'Gini(R)'} = {impurityMeasure === 'entropy' ? dtStats.rightEnt.toFixed(3) : dtStats.rightG.toFixed(3)}</span>
              </div>
            </div>

            {/* Calculations LaTeX */}
            <div className="flex flex-col gap-2 p-3 bg-[#111122]/50 border border-brandAccent/10 rounded-xl text-[10px] leading-relaxed">
              <h5 className="font-bold text-brandAccent text-center uppercase tracking-widest text-[9px] border-b border-borderDark/30 pb-1">Calculated Steps</h5>
              {impurityMeasure === 'entropy' ? (
                <div className="flex flex-col gap-2 font-mono text-gray-300">
                  <MathContent content={`**Parent Entropy:** $H(P) = - \\left( \\frac{5}{10} \\log_2 \\frac{5}{10} + \\frac{5}{10} \\log_2 \\frac{5}{10} \\right) = 1.000$`} />
                  <MathContent content={`**Left Entropy:** $H(L) = ${dtStats.leftEnt.toFixed(3)}$`} />
                  <MathContent content={`**Right Entropy:** $H(R) = ${dtStats.rightEnt.toFixed(3)}$`} />
                  <div className="border-t border-borderDark/30 pt-1.5">
                    <MathContent content={`**Information Gain:** $IG = H(P) - \\frac{N_L}{N} H(L) - \\frac{N_R}{N} H(R)$`} />
                    <MathContent content={`$= 1.0 - \\frac{${dtStats.leftTotal}}{10}(${dtStats.leftEnt.toFixed(3)}) - \\frac{${dtStats.rightTotal}}{10}(${dtStats.rightEnt.toFixed(3)}) = \\mathbf{${dtStats.infoGain.toFixed(4)}}$`} />
                  </div>
                </div>
              ) : (
                <div className="flex flex-col gap-2 font-mono text-gray-300">
                  <MathContent content={`**Parent Gini:** $G(P) = 1 - \\left( (0.5)^2 + (0.5)^2 \\right) = 0.500$`} />
                  <MathContent content={`**Left Gini:** $G(L) = ${dtStats.leftG.toFixed(3)}$`} />
                  <MathContent content={`**Right Gini:** $G(R) = ${dtStats.rightG.toFixed(3)}$`} />
                  <div className="border-t border-borderDark/30 pt-1.5">
                    <MathContent content={`**Gini Split Gain:** $GG = G(P) - \\frac{N_L}{N} G(L) - \\frac{N_R}{N} G(R)$`} />
                    <MathContent content={`$= 0.5 - \\frac{${dtStats.leftTotal}}{10}(${dtStats.leftG.toFixed(3)}) - \\frac{${dtStats.rightTotal}}{10}(${dtStats.rightG.toFixed(3)}) = \\mathbf{${dtStats.giniGain.toFixed(4)}}$`} />
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      ) : (
        // --- RENDER A* / ALPHA-BETA GRAPH SEARCH TAB ---
        <>
          {/* Description banner */}
          <div className="p-3 bg-[#111122] rounded-xl text-xs text-purple-200 border border-brandAccent/10 min-h-[55px] mb-3">
            <span className="font-semibold text-brandAccent block mb-0.5">Step {stepIndex + 1}:</span>
            {currentStep.description}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 flex-grow">
            {/* SVG graph rendering (2 cols in minimax, 2 cols in search) */}
            <div className="md:col-span-2 flex items-center justify-center bg-darkBg rounded-xl p-4 border border-borderDark min-h-[250px] relative overflow-hidden">
              <svg width="100%" height="280" viewBox="0 0 500 280" className="max-w-lg">
                {/* 1. Draw Links */}
                {Object.values(nodes).map(parent => {
                  if (!parent.children) return null;
                  return parent.children.map(childId => {
                    const child = nodes[childId];
                    if (!child) return null;
                    
                    const isPruned = currentStep.prunedNodes.includes(childId);
                    const isActiveLink = (currentStep.visitedNodes.includes(parent.id) && currentStep.visitedNodes.includes(child.id)) || 
                                         (currentStep.activeNode === parent.id && currentStep.activeNode === child.id) ||
                                         (currentStep.activeNode === child.id && currentStep.visitedNodes.includes(parent.id));
                    
                    return (
                      <line
                        key={`${parent.id}-${child.id}`}
                        x1={parent.x}
                        y1={parent.y}
                        x2={child.x}
                        y2={child.y}
                        stroke={
                          isPruned 
                            ? 'rgba(244, 63, 94, 0.2)' // pruned red dashed
                            : isActiveLink 
                              ? '#a855f7' // active purple
                              : 'rgba(255, 255, 255, 0.1)'
                        }
                        strokeWidth={isActiveLink ? 3 : 1.5}
                        strokeDasharray={isPruned ? '4,4' : undefined}
                        className="transition-colors duration-500"
                      />
                    );
                  });
                })}

                {/* 2. Draw Nodes */}
                {Object.values(nodes).map(node => {
                  const isPruned = currentStep.prunedNodes.includes(node.id);
                  const isActive = currentStep.activeNode === node.id;
                  const isVisited = currentStep.visitedNodes.includes(node.id);
                  const valLabel = currentStep.nodeValues[node.id];
                  const abInfo = currentStep.alphaBeta?.[node.id];
                  
                  let fillCol = '#1a1a2e';
                  let strokeCol = 'rgba(255, 255, 255, 0.15)';
                  
                  if (isActive) {
                    fillCol = '#6366f1';
                    strokeCol = '#a855f7';
                  } else if (isPruned) {
                    fillCol = '#2d1520';
                    strokeCol = '#f43f5e';
                  } else if (isVisited) {
                    fillCol = '#1c1c38';
                    strokeCol = '#6366f1';
                  }

                  return (
                    <g key={node.id} className="transition-transform duration-500">
                      <circle
                        cx={node.x}
                        cy={node.y}
                        r={node.type === 'leaf' ? 14 : 16}
                        fill={fillCol}
                        stroke={strokeCol}
                        strokeWidth={isActive ? 2.5 : 1.5}
                        className="transition-colors duration-500 shadow-lg"
                      />
                      
                      <text
                        x={node.x}
                        y={node.y + 4}
                        textAnchor="middle"
                        fill={isPruned ? '#f43f5e' : '#fff'}
                        fontSize={node.type === 'leaf' ? '10px' : '11px'}
                        fontWeight="bold"
                        className="pointer-events-none select-none font-mono"
                      >
                        {node.label}
                      </text>

                      {valLabel && (
                        <g transform={`translate(${node.x}, ${node.y - 20})`}>
                          <rect x="-24" y="-7" width="48" height="13" rx="3" fill="#0d0d16" stroke={isActive ? '#a855f7' : 'rgba(255, 255, 255, 0.1)'} strokeWidth="0.5" />
                          <text textAnchor="middle" fill={isPruned ? '#f43f5e' : '#a855f7'} fontSize="8px" fontWeight="bold" className="font-mono">
                            {valLabel}
                          </text>
                        </g>
                      )}

                      {abInfo && (
                        <text x={node.x} y={node.y + 28} textAnchor="middle" fill="rgba(255, 255, 255, 0.4)" fontSize="7px" className="font-mono select-none">
                          α:{abInfo.alpha === -Infinity ? '-∞' : abInfo.alpha} β:{abInfo.beta === Infinity ? '+∞' : abInfo.beta}
                        </text>
                      )}
                      
                      {isPruned && (
                        <g transform={`translate(${node.x + 12}, ${node.y - 12})`}>
                          <circle cx="0" cy="0" r="6" fill="#f43f5e" />
                          <Scissors size={7} className="text-white absolute" style={{ transform: 'translate(-3.5px, -3.5px)' }} />
                        </g>
                      )}
                    </g>
                  );
                })}
              </svg>

              {algo === 'astar' && (
                <div className="absolute bottom-2 left-2 right-2 flex justify-between gap-2 text-[9px] font-mono text-gray-400 bg-black/60 p-2 rounded-lg border border-borderDark">
                  <div className="flex-1 overflow-hidden whitespace-nowrap text-ellipsis">
                    <span className="text-brandAccent font-bold">Open List:</span> [{currentStep.openNodes?.join(', ') || 'empty'}]
                  </div>
                  <div className="flex-1 overflow-hidden whitespace-nowrap text-ellipsis text-right">
                    <span className="text-gray-500 font-bold">Closed List:</span> [{currentStep.closedNodes?.join(', ') || 'empty'}]
                  </div>
                </div>
              )}
            </div>

            {/* Right side: In-depth checks / Pruning math card (1 col) */}
            <div className="md:col-span-1 flex flex-col gap-3">
              {algo === 'astar' ? (
                // A* Heuristic Checks
                <div className="glass-panel rounded-2xl p-3 border border-borderDark flex flex-col gap-2.5">
                  <h4 className="text-[10px] font-bold text-gray-400 uppercase tracking-widest flex items-center gap-1">
                    <HelpCircle size={13} className="text-brandPrimary" /> Heuristic Validations
                  </h4>
                  <div className="text-[10px] leading-relaxed flex flex-col gap-2">
                    <div className="bg-darkBg p-2 rounded-lg border border-borderDark/60">
                      <div className="text-brandGreen font-bold mb-0.5">Admissibility Check:</div>
                      <MathContent content="An A* heuristic $h(n)$ is admissible if it never overestimates the true cost to reach the goal: $h(n) \le h^*(n)$." />
                      <div className="mt-1 font-mono text-[8px] text-gray-500">
                        Active node {currentStep.activeNode}: h={astarNodes[currentStep.activeNode]?.h} ≤ h*={astarNodes[currentStep.activeNode]?.h_star}
                        {astarNodes[currentStep.activeNode]?.h! <= astarNodes[currentStep.activeNode]?.h_star! ? " (Valid ✔)" : " (Invalid ❌)"}
                      </div>
                    </div>

                    <div className="bg-darkBg p-2 rounded-lg border border-borderDark/60">
                      <div className="text-brandAccent font-bold mb-0.5">Consistency Check:</div>
                      <MathContent content="Consistent (monotone) if $h(u) \le c(u, v) + h(v)$ for all edges $u \to v$." />
                      {currentStep.activeNode === 'A' ? (
                        <div className="mt-1 font-mono text-[8px] text-gray-300">
                          For edge A → C (w=3):<br />
                          $h(A) \le c(A,C) + h(C) \implies 4 \le 3 + 2 = 5$ (Consistent ✔)
                        </div>
                      ) : (
                        <div className="mt-1 font-mono text-[8px] text-gray-500">
                          Consistent heuristics guarantee optimal paths without reopening nodes.
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ) : (
                // Alpha-Beta Pruning Inequality
                <div className="glass-panel rounded-2xl p-3 border border-borderDark flex flex-col gap-2.5">
                  <h4 className="text-[10px] font-bold text-gray-400 uppercase tracking-widest flex items-center gap-1">
                    <HelpCircle size={13} className="text-brandAccent" /> Pruning Decision
                  </h4>
                  <div className="text-[10px] leading-relaxed flex flex-col gap-2">
                    <div className="bg-darkBg p-2 rounded-lg border border-borderDark/60">
                      <div className="text-brandAccent font-bold mb-1">Pruning Rule:</div>
                      <MathContent content="Cutoff occurs when the active node meets the boundary inequality: $\alpha \ge \beta$." />
                    </div>

                    {currentStep.activeNode === 'N2' && stepIndex === 5 ? (
                      <div className="p-2 rounded-lg border border-brandRed/20 bg-brandRed/5 flex flex-col gap-1">
                        <span className="text-brandRed font-black text-xs">CUTOFF TRIGGERED!</span>
                        <div className="bg-zinc-950 px-2 py-1 rounded text-[11px] font-mono text-center font-bold text-brandRed mb-1">
                          α (3) ≥ β (2)
                        </div>
                        <span className="text-[9px] text-gray-400 leading-normal">
                          The MAX player can secure 3 from the left branch. At N2, the MIN player can force the score down to at most 2. MAX will never pick this subtopic, so we prune L4!
                        </span>
                      </div>
                    ) : (
                      <div className="p-2 rounded-lg border border-borderDark bg-darkBg text-gray-500 italic text-[9px]">
                        Pruning triggers will show here during step-by-step playback.
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Control row */}
          <div className="mt-3 flex items-center justify-between border-t border-borderDark/40 pt-3">
            <div className="flex items-center gap-1">
              <button
                onClick={() => { setIsPlaying(false); setStepIndex(0); }}
                disabled={stepIndex === 0}
                className="p-1.5 rounded-lg border border-borderDark text-gray-400 hover:text-white disabled:opacity-30 transition-colors"
                title="Reset"
              >
                <RotateCcw size={13} />
              </button>
              <button
                onClick={() => { setIsPlaying(false); setStepIndex(prev => Math.max(0, prev - 1)); }}
                disabled={stepIndex === 0}
                className="p-1.5 rounded-lg border border-borderDark text-gray-400 hover:text-white disabled:opacity-30 transition-colors"
              >
                <ChevronLeft size={13} />
              </button>
              <button
                onClick={() => setIsPlaying(!isPlaying)}
                className="px-3 py-1.5 rounded bg-panelBg border border-borderDark text-white hover:border-brandPrimary/40 transition-colors text-xs font-semibold flex items-center gap-1.5"
              >
                {isPlaying ? <Pause size={11} className="text-brandAccent" /> : <Play size={11} className="text-brandPrimary" />}
                {isPlaying ? 'Pause' : 'Auto Play'}
              </button>
              <button
                onClick={() => { setIsPlaying(false); setStepIndex(prev => Math.min(steps.length - 1, prev + 1)); }}
                disabled={stepIndex === steps.length - 1}
                className="p-1.5 rounded-lg border border-borderDark text-gray-400 hover:text-white disabled:opacity-30 transition-colors"
              >
                <ChevronRight size={13} />
              </button>
            </div>

            <span className="text-[10px] text-gray-500 font-mono">
              Step {stepIndex + 1} of {steps.length}
            </span>
          </div>
        </>
      )}
    </div>
  );
};
