import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, Terminal, Table2, Cpu, RefreshCw, AlertCircle, HelpCircle, Code } from 'lucide-react';
import { MathContent } from './MathContent';


interface TraceStep {
  step: number;
  line: number;
  variables: Record<string, any>;
  stdout: string;
  status: string;
  error?: string;
}

interface CodeTracerViewProps {
  initialCode?: string;
  onExecutionCompleted?: () => void;
}

interface AlgorithmPreset {
  name: string;
  code: string;
  description: string;
  timeComplexity: string;
  spaceComplexity: string;
  syllabusTopic: string;
}

const PRESETS: Record<string, AlgorithmPreset> = {
  binary_search: {
    name: "Binary Search",
    code: `def binary_search(arr, target):
    low = 0
    high = len(arr) - 1
    while low <= high:
        mid = (low + high) // 2
        val = arr[mid]
        if val == target:
            return mid
        elif val < target:
            low = mid + 1
        else:
            high = mid - 1
    return -1

arr = [2, 5, 8, 12, 16, 23, 38, 56, 72, 91]
res = binary_search(arr, 23)
print(f'Target 23 found at index: {res}')`,
    description: "Searches a sorted array by repeatedly dividing the search interval in half. Explains space-time trade-off and boundary conditions.",
    timeComplexity: "\\mathcal{O}(\\log n)",
    spaceComplexity: "\\mathcal{O}(1)\\text{ auxiliary}",
    syllabusTopic: "Programming & Data Structures: Search algorithms"
  },
  selection_sort: {
    name: "Selection Sort",
    code: `def selection_sort(arr):
    n = len(arr)
    for i in range(n):
        min_idx = i
        for j in range(i + 1, n):
            if arr[j] < arr[min_idx]:
                min_idx = j
        arr[i], arr[min_idx] = arr[min_idx], arr[i]
    return arr

arr = [29, 10, 14, 37, 13]
sorted_arr = selection_sort(arr)
print(f'Sorted array: {sorted_arr}')`,
    description: "In-place comparison sort. Visualizes boundary of sorted/unsorted partitions, min-element selection, and swaps.",
    timeComplexity: "\\mathcal{O}(n^2)",
    spaceComplexity: "\\mathcal{O}(1)\\text{ auxiliary}",
    syllabusTopic: "Programming & Data Structures: Sorting algorithms"
  },
  dijkstra: {
    name: "Dijkstra's Shortest Path",
    code: `def dijkstra(graph, start):
    n = len(graph)
    dist = [99] * n
    dist[start] = 0
    visited = [False] * n
    
    for _ in range(n):
        u = -1
        for i in range(n):
            if not visited[i] and (u == -1 or dist[i] < dist[u]):
                u = i
        visited[u] = True
        
        for v in range(n):
            if graph[u][v] > 0:
                alt = dist[u] + graph[u][v]
                if alt < dist[v]:
                    dist[v] = alt
    return dist

graph = [
    [0, 4, 0, 0, 8],
    [4, 0, 8, 0, 11],
    [0, 8, 0, 2, 0],
    [0, 0, 2, 0, 4],
    [8, 11, 0, 4, 0]
]
shortest_distances = dijkstra(graph, 0)
print(f'Distances from S: {shortest_distances}')`,
    description: "Greedy algorithm to find the shortest paths from a single source vertex. Visualizes edge relaxation and node finalization.",
    timeComplexity: "\\mathcal{O}(V^2)\\text{ (matrix representation)}",
    spaceComplexity: "\\mathcal{O}(V)\\text{ distance state}",
    syllabusTopic: "Algorithms: Traversals and shortest path"
  },
  stack_ops: {
    name: "Stack Operations",
    code: `class Stack:
    def __init__(self):
        self.items = []
    def push(self, x):
        self.items.append(x)
    def pop(self):
        if len(self.items) > 0:
            return self.items.pop()
        return None

s = Stack()
s.push(10)
s.push(20)
val = s.pop()
s.push(30)
print(f'Stack elements: {s.items}')`,
    description: "LIFO (Last In First Out) structure. Visualizes element insertion (push), retrieval (pop), and stack pointer operations.",
    timeComplexity: "\\mathcal{O}(1)\\text{ push/pop}",
    spaceComplexity: "\\mathcal{O}(n)\\text{ storage}",
    syllabusTopic: "Programming & Data Structures: Stacks and queues"
  }
};

export const CodeTracerView: React.FC<CodeTracerViewProps> = ({ 
  initialCode = "",
  onExecutionCompleted
}) => {
  const [selectedPresetKey, setSelectedPresetKey] = useState<string>('binary_search');
  const [code, setCode] = useState(initialCode || PRESETS.binary_search.code);
  const [trace, setTrace] = useState<TraceStep[]>([]);
  const [currentStepIndex, setCurrentStepIndex] = useState(-1);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState(1000); // ms
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  
  const timerRef = useRef<any>(null);

  // Stop playback when component unmounts
  useEffect(() => {
    return () => stopPlayback();
  }, []);

  // Set initial code if specified, otherwise load default preset
  useEffect(() => {
    if (initialCode) {
      setCode(initialCode);
      setSelectedPresetKey('custom');
      setTrace([]);
      setCurrentStepIndex(-1);
    }
  }, [initialCode]);

  // Handle auto-playing loop
  useEffect(() => {
    if (isPlaying && trace.length > 0) {
      timerRef.current = setInterval(() => {
        setCurrentStepIndex(prev => {
          if (prev >= trace.length - 1) {
            stopPlayback();
            if (onExecutionCompleted) onExecutionCompleted();
            return prev;
          }
          return prev + 1;
        });
      }, playbackSpeed);
    } else {
      stopPlayback();
    }
    return () => stopPlayback();
  }, [isPlaying, trace, playbackSpeed]);

  const stopPlayback = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    setIsPlaying(false);
  };

  const handleTrace = async (codeToTrace = code) => {
    setIsLoading(true);
    setErrorMessage('');
    stopPlayback();
    
    try {
      const response = await fetch('http://localhost:8000/api/trace', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: codeToTrace }),
      });
      
      const result = await response.json();
      if (result.status === 'success' && result.trace && result.trace.length > 0) {
        setTrace(result.trace);
        setCurrentStepIndex(0);
      } else {
        setErrorMessage(result.message || 'Compilation trace failed.');
      }
    } catch (err) {
      setErrorMessage('Could not connect to code tracer backend. Is the server running?');
    } finally {
      setIsLoading(false);
    }
  };

  const handlePresetChange = (presetKey: string) => {
    setSelectedPresetKey(presetKey);
    if (presetKey !== 'custom' && PRESETS[presetKey]) {
      const newCode = PRESETS[presetKey].code;
      setCode(newCode);
      setTrace([]);
      setCurrentStepIndex(-1);
      handleTrace(newCode);
    }
  };

  const codeLines = code.split('\n');
  const currentStep = currentStepIndex >= 0 && currentStepIndex < trace.length ? trace[currentStepIndex] : null;
  const activeLine = currentStep ? currentStep.line : -1;
  const variables = currentStep ? currentStep.variables : {};
  const stdout = currentStep ? currentStep.stdout : '';
  const isStepError = currentStep?.status === 'error';
  const executionErrorMsg = currentStep?.error;

  // Track changed variables from previous step to highlight them
  const prevStep = currentStepIndex > 0 ? trace[currentStepIndex - 1] : null;
  const changedVars = new Set<string>();
  if (currentStep && prevStep) {
    Object.keys(currentStep.variables).forEach(key => {
      if (JSON.stringify(currentStep.variables[key]) !== JSON.stringify(prevStep.variables[key])) {
        changedVars.add(key);
      }
    });
  }

  // Generate conceptual descriptions of steps based on the code/preset context
  const getStepExplanation = (): string => {
    if (!currentStep) return "Start tracing to analyze step-by-step execution details.";
    if (currentStep.status === 'error') {
      return `An error occurred: **${currentStep.error}**. Review stack limits or variable allocations.`;
    }

    const { line, variables: vars } = currentStep;
    const lineText = codeLines[line - 1] || "";
    
    // Check if running Binary Search
    if (selectedPresetKey === 'binary_search') {
      if (lineText.includes("low = 0")) return "Initialize `low` boundary at index 0.";
      if (lineText.includes("high = len(arr) - 1")) return `Initialize \`high\` boundary at the last element index: ${vars.high || 9}.`;
      if (lineText.includes("while low <= high")) return `Evaluate search range validity: is \`low\` (${vars.low}) $\\le$ \`high\` (${vars.high})? (Yes, continues).`;
      if (lineText.includes("mid = ")) return `Calculate mid-point: $\\lfloor \\frac{\\text{low} + \\text{high}}{2} \\rfloor = \\lfloor \\frac{${vars.low} + ${vars.high}}{2} \\rfloor = ${vars.mid}$.`;
      if (lineText.includes("val = arr[mid]")) return `Evaluate array value at index \`mid\` (${vars.mid}): \`arr[${vars.mid}] = ${vars.val}\`.`;
      if (lineText.includes("if val == target")) return `Check if value \`val\` (${vars.val}) equals target (23).`;
      if (lineText.includes("return mid")) return `Value matched target! Exit and return index \`mid\` (${vars.mid}).`;
      if (lineText.includes("elif val < target")) return `Is \`val\` (${vars.val}) < target (23)? Yes, target lies in upper partition.`;
      if (lineText.includes("low = mid + 1")) return `Prune left partition by shifting \`low\` to \`mid + 1\` = ${vars.low}.`;
      if (lineText.includes("high = mid - 1")) return `Target is smaller, prune right partition by shifting \`high\` to \`mid - 1\` = ${vars.high}.`;
      if (lineText.includes("return -1")) return "Search interval exhausted. Target not found, returning -1.";
    }

    // Check if running Selection Sort
    if (selectedPresetKey === 'selection_sort') {
      if (lineText.includes("n = len(arr)")) return `Compute array length \`n\` = ${vars.n}.`;
      if (lineText.includes("for i in range(n)")) return `Outer loop: Partition array. Index 0 to \`i-1\` (${vars.i}) is sorted.`;
      if (lineText.includes("min_idx = i")) return `Assume current index \`i\` (${vars.i}) holds the smallest value: \`min_idx = ${vars.min_idx}\`.`;
      if (lineText.includes("for j in range")) return `Inner loop: Scan unsorted partition from \`j\` = ${vars.j} to find smaller elements.`;
      if (lineText.includes("if arr[j] < arr[min_idx]")) {
        const arr = vars.arr || [29, 10, 14, 37, 13];
        return `Compare \`arr[j]\` (${arr[vars.j]}) with current minimum \`arr[min_idx]\` (${arr[vars.min_idx]}).`;
      }
      if (lineText.includes("min_idx = j")) return `Smaller element found at \`j\` = ${vars.j}. Update minimum tracker \`min_idx = ${vars.min_idx}\`.`;
      if (lineText.includes("arr[i], arr[min_idx] =")) {
        return `Swap element at index \`i\` (${vars.i}) with smallest element found at \`min_idx\` (${vars.min_idx}).`;
      }
    }

    // Check if running Dijkstra
    if (selectedPresetKey === 'dijkstra') {
      if (lineText.includes("dist = [99] * n")) return "Initialize all node distances to infinity (represented by 99).";
      if (lineText.includes("dist[start] = 0")) return `Set source node \`start\` (${vars.start ?? 0}) distance to 0.`;
      if (lineText.includes("visited = ")) return "Initialize unvisited status for all vertices.";
      if (lineText.includes("u = -1")) return "Search for unvisited vertex with the smallest tentative distance.";
      if (lineText.includes("if not visited[i]")) return `Evaluate distance of unvisited node \`i\` = ${vars.i}.`;
      if (lineText.includes("u = i")) return `Smallest distance found so far at \`i\` = ${vars.i} (dist: ${vars.dist?.[vars.i]}). Set tracker \`u = ${vars.u}\`.`;
      if (lineText.includes("visited[u] = True")) return `Finalize node \`u\` = ${vars.u}. Its shortest path distance is permanently set to ${vars.dist?.[vars.u]}.`;
      if (lineText.includes("alt = dist[u] + graph[u][v]")) return `Relax edges: test path to \`v\` = ${vars.v} via \`u\` = ${vars.u}: \`dist[u]\` (${vars.dist?.[vars.u]}) + weight (${vars.graph?.[vars.u]?.[vars.v]}) = \`alt\` (${vars.alt}).`;
      if (lineText.includes("alt < dist[v]")) return `Is path via \`u\` (${vars.alt}) shorter than current path to \`v\` (${vars.dist?.[vars.v]})?`;
      if (lineText.includes("dist[v] = alt")) return `Relaxation successful! Update distance of node \`v\` = ${vars.v} to ${vars.alt}.`;
    }

    // Stack operations
    if (selectedPresetKey === 'stack_ops') {
      if (lineText.includes("self.items = []")) return "Create empty internal storage array for stack.";
      if (lineText.includes("self.items.append(x)")) return `Push: Add element \`${vars.x}\` to stack. Items: \`${JSON.stringify(vars.self?.items ?? [])}\`.`;
      if (lineText.includes("items.pop()")) return `Pop: Remove and return the top element from the stack.`;
    }

    // Fallback general parsing
    if (lineText.includes("for ") || lineText.includes("while ")) return "Evaluate iteration condition / loop boundary.";
    if (lineText.includes("if ") || lineText.includes("elif ")) return "Evaluate conditional expression path.";
    if (lineText.includes("print(")) return "Output formatted output buffer to standard console.";
    if (lineText.includes("def ")) return "Define algorithm entry function signature.";
    
    return `Execute statement: \`${lineText.trim()}\`.`;
  };

  // Pre-render visuals for specific presets to wow user
  const renderVisualState = () => {
    if (!currentStep || selectedPresetKey === 'custom') return null;

    const vars = currentStep.variables;

    if (selectedPresetKey === 'binary_search') {
      const arr = vars.arr || [2, 5, 8, 12, 16, 23, 38, 56, 72, 91];
      const low = vars.low ?? -1;
      const high = vars.high ?? -1;
      const mid = vars.mid ?? -1;

      return (
        <div className="flex flex-col gap-2 p-3.5 bg-darkBg/60 border border-borderDark rounded-xl mt-3 animate-fadeIn">
          <div className="text-[10px] font-bold text-brandAccent uppercase tracking-widest flex items-center gap-1.5">
            <Cpu size={12} /> Array Pointer Visualizer
          </div>
          <div className="flex items-end justify-center gap-1.5 h-16 pt-4 overflow-x-auto">
            {arr.map((val: number, idx: number) => {
              const isActive = idx === mid;
              const isSearching = idx >= low && idx <= high;
              let bg = "bg-[#16162a]/30 border-borderDark/40 text-gray-500";
              if (isActive) bg = "bg-brandPrimary/20 border-brandPrimary text-white ring-2 ring-brandPrimary/50";
              else if (isSearching) bg = "bg-brandAccent/10 border-brandAccent/30 text-gray-200";

              return (
                <div key={idx} className="flex flex-col items-center">
                  {/* Pointer tag labels */}
                  <div className="h-4 text-[9px] font-mono font-black text-center select-none">
                    {idx === low && <span className="text-brandGreen mr-0.5">L</span>}
                    {idx === mid && <span className="text-brandPrimary font-bold mr-0.5">M</span>}
                    {idx === high && <span className="text-brandRed">H</span>}
                  </div>
                  <div className={`w-9 h-9 flex items-center justify-center rounded-lg border font-mono text-xs transition-all duration-300 ${bg}`}>
                    {val}
                  </div>
                  <div className="text-[8px] text-gray-600 font-mono mt-0.5">{idx}</div>
                </div>
              );
            })}
          </div>
        </div>
      );
    }

    if (selectedPresetKey === 'selection_sort') {
      const arr = vars.arr || [29, 10, 14, 37, 13];
      const i = vars.i ?? -1;
      const j = vars.j ?? -1;
      const minIdx = vars.min_idx ?? -1;

      return (
        <div className="flex flex-col gap-2 p-3.5 bg-darkBg/60 border border-borderDark rounded-xl mt-3 animate-fadeIn">
          <div className="text-[10px] font-bold text-brandAccent uppercase tracking-widest">
            Selection Boundary & Swap visualizer
          </div>
          <div className="flex items-end justify-center gap-3 h-16 pt-4">
            {arr.map((val: number, idx: number) => {
              const isSorted = idx < i;
              const isMin = idx === minIdx;
              const isCurrentScan = idx === j;
              
              let bg = "bg-darkBg border-borderDark text-gray-400";
              if (isMin) bg = "bg-brandRed/20 border-brandRed text-brandRed font-black";
              else if (isSorted) bg = "bg-brandGreen/25 border-brandGreen text-brandGreen";
              else if (isCurrentScan) bg = "bg-brandAccent/25 border-brandAccent text-brandAccent";

              return (
                <div key={idx} className="flex flex-col items-center">
                  <div className="h-4 text-[8px] font-mono text-gray-500">
                    {idx === i && "i"}
                    {idx === j && "j"}
                    {isMin && "min"}
                  </div>
                  <div className={`w-9 h-9 flex items-center justify-center rounded-lg border font-mono text-xs transition-all duration-300 ${bg}`}>
                    {val}
                  </div>
                  <div className="text-[8px] text-gray-600 font-mono mt-0.5">{idx}</div>
                </div>
              );
            })}
          </div>
        </div>
      );
    }

    if (selectedPresetKey === 'stack_ops') {
      // Look for list items inside variable class Stack s
      const items = vars.s?.items || vars.self?.items || [];
      const itemsCopy = [...items].reverse();

      return (
        <div className="flex flex-col gap-2 p-3.5 bg-darkBg/60 border border-borderDark rounded-xl mt-3 animate-fadeIn">
          <div className="text-[10px] font-bold text-brandAccent uppercase tracking-widest flex items-center justify-between">
            <span>Stack (LIFO) Frame Pile</span>
            <span className="text-[9px] text-gray-500 font-mono">Size: {items.length}</span>
          </div>
          <div className="flex flex-col items-center justify-end h-28 pt-2 overflow-y-auto">
            {itemsCopy.length === 0 ? (
              <div className="text-[10px] text-gray-600 italic py-6">Stack is empty (Underflow zone)</div>
            ) : (
              <div className="flex flex-col gap-1 w-24">
                {itemsCopy.map((val: any, idx: number) => {
                  const isTop = idx === 0;
                  return (
                    <div 
                      key={idx} 
                      className={`h-6 border flex items-center justify-between px-2 rounded font-mono text-xs transition-all duration-300 ${
                        isTop ? 'bg-brandPrimary/25 border-brandPrimary text-white font-bold animate-pulse' : 'bg-panelBg border-borderDark text-gray-400'
                      }`}
                    >
                      <span>{val}</span>
                      {isTop && <span className="text-[7px] text-brandAccent px-0.5 bg-brandAccent/10 border border-brandAccent/30 rounded">TOP</span>}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      );
    }

    if (selectedPresetKey === 'dijkstra') {
      const dist = vars.dist || [99, 99, 99, 99, 99];
      const visited = vars.visited || [false, false, false, false, false];
      const u = vars.u ?? -1;

      return (
        <div className="flex flex-col gap-2 p-3.5 bg-darkBg/60 border border-borderDark rounded-xl mt-3 animate-fadeIn">
          <div className="text-[10px] font-bold text-brandAccent uppercase tracking-widest">
            Dijkstra Shortest Distance Vector ($d$)
          </div>
          <div className="grid grid-cols-5 gap-2 pt-2">
            {dist.map((d: number, idx: number) => {
              const isCurrent = idx === u;
              const isVisited = visited[idx];
              
              let bg = "bg-[#16162a]/20 border-borderDark/40 text-gray-500";
              if (isCurrent) bg = "bg-brandPrimary/30 border-brandPrimary text-white ring-2 ring-brandPrimary/50";
              else if (isVisited) bg = "bg-brandGreen/15 border-brandGreen text-brandGreen";

              return (
                <div key={idx} className={`border rounded-lg p-2 flex flex-col items-center justify-between h-14 transition-all duration-300 ${bg}`}>
                  <span className="text-[9px] text-gray-400 font-bold font-mono">Node {idx === 0 ? 'S' : String.fromCharCode(65 + idx - 1)}</span>
                  <span className="text-xs font-mono font-black">{d === 99 ? '∞' : d}</span>
                  <span className="text-[7px] text-gray-500 font-mono">{isVisited ? 'Visited' : 'Unvisited'}</span>
                </div>
              );
            })}
          </div>
        </div>
      );
    }

    return null;
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 h-full">
      {/* Column 1 & 2: Editor & Preset control (2 Cols) */}
      <div className="glass-panel rounded-2xl p-4 flex flex-col justify-between border border-borderDark lg:col-span-2">
        <div className="flex flex-col flex-grow">
          <div className="flex items-center justify-between mb-3.5 border-b border-borderDark pb-2.5">
            <div className="flex items-center gap-2">
              <Cpu size={18} className="text-brandAccent" />
              <h3 className="font-semibold text-gray-200">Execution Sandbox</h3>
            </div>
            
            {/* Presets dropdown */}
            <div className="flex items-center gap-2">
              <span className="text-[10px] text-gray-500 uppercase font-black tracking-wider">GATE Presets:</span>
              <select
                value={selectedPresetKey}
                onChange={(e) => handlePresetChange(e.target.value)}
                className="bg-darkBg border border-borderDark text-gray-300 rounded-lg px-2.5 py-1 text-xs focus:outline-none focus:border-brandPrimary/60"
              >
                {Object.entries(PRESETS).map(([key, val]) => (
                  <option key={key} value={key}>{val.name}</option>
                ))}
                <option value="custom">Custom Sandbox code</option>
              </select>
            </div>
          </div>

          {/* Textarea or Trace Editor */}
          {trace.length === 0 ? (
            <textarea
              value={code}
              onChange={(e) => {
                setCode(e.target.value);
                setSelectedPresetKey('custom');
              }}
              className="flex-grow min-h-[220px] w-full bg-darkBg text-gray-300 p-3 rounded-xl border border-borderDark font-mono text-xs focus:outline-none focus:border-brandPrimary/60 resize-y"
              placeholder="Write Python code here..."
            />
          ) : (
            <div className="relative flex-grow overflow-auto border border-borderDark rounded-xl bg-darkBg min-h-[220px] max-h-[300px]">
              <pre className="p-3 font-mono text-xs text-gray-300 leading-6 select-none">
                {codeLines.map((line, idx) => {
                  const lineNum = idx + 1;
                  const isLineActive = activeLine === lineNum;
                  return (
                    <div 
                      key={idx} 
                      className={`flex items-center w-full px-2 -mx-2 transition-all ${
                        isLineActive ? 'bg-brandPrimary/15 border-l-2 border-brandPrimary font-medium text-white' : ''
                      }`}
                    >
                      <span className="w-8 text-right pr-3 text-gray-600 font-mono text-[10px] select-none">{lineNum}</span>
                      <span className="whitespace-pre">{line}</span>
                    </div>
                  );
                })}
              </pre>
              <button
                onClick={() => {
                  setTrace([]);
                  setCurrentStepIndex(-1);
                  stopPlayback();
                }}
                className="absolute top-2 right-2 text-[10px] text-gray-400 hover:text-white bg-panelBg/70 border border-borderDark px-2 py-1 rounded-md"
              >
                Edit Code
              </button>
            </div>
          )}
          
          {renderVisualState()}
        </div>

        {/* Playback Controls widget */}
        <div className="mt-4 flex flex-col gap-3 border-t border-borderDark/40 pt-3">
          {trace.length > 0 ? (
            <>
              {/* Slider bar */}
              <div className="flex items-center gap-3">
                <span className="text-[10px] text-gray-500 font-mono shrink-0">
                  Step {currentStepIndex + 1}/{trace.length}
                </span>
                <input
                  type="range"
                  min="0"
                  max={trace.length - 1}
                  value={currentStepIndex}
                  onChange={(e) => {
                    stopPlayback();
                    setCurrentStepIndex(parseInt(e.target.value));
                  }}
                  className="flex-grow h-1 bg-borderDark rounded-lg appearance-none cursor-pointer accent-brandPrimary"
                />
              </div>

              {/* Step buttons */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => { stopPlayback(); setCurrentStepIndex(0); }}
                    disabled={currentStepIndex <= 0}
                    className="p-1.5 rounded-lg border border-borderDark text-gray-400 hover:text-white disabled:opacity-30 transition-colors"
                  >
                    <ChevronsLeft size={13} />
                  </button>
                  <button
                    onClick={() => { stopPlayback(); setCurrentStepIndex(prev => Math.max(0, prev - 1)); }}
                    disabled={currentStepIndex <= 0}
                    className="p-1.5 rounded-lg border border-borderDark text-gray-400 hover:text-white disabled:opacity-30 transition-colors"
                  >
                    <ChevronLeft size={13} />
                  </button>
                  <button
                    onClick={() => setIsPlaying(!isPlaying)}
                    className="px-3 py-1.5 rounded-lg bg-panelBg border border-borderDark text-white hover:border-brandPrimary/40 transition-all flex items-center gap-1 text-xs font-semibold"
                  >
                    {isPlaying ? <Pause size={11} className="text-brandAccent" /> : <Play size={11} className="text-brandPrimary" />}
                    {isPlaying ? 'Pause' : 'Auto Play'}
                  </button>
                  <button
                    onClick={() => { stopPlayback(); setCurrentStepIndex(prev => Math.min(trace.length - 1, prev + 1)); }}
                    disabled={currentStepIndex >= trace.length - 1}
                    className="p-1.5 rounded-lg border border-borderDark text-gray-400 hover:text-white disabled:opacity-30 transition-colors"
                  >
                    <ChevronRight size={13} />
                  </button>
                  <button
                    onClick={() => { stopPlayback(); setCurrentStepIndex(trace.length - 1); }}
                    disabled={currentStepIndex >= trace.length - 1}
                    className="p-1.5 rounded-lg border border-borderDark text-gray-400 hover:text-white disabled:opacity-30 transition-colors"
                  >
                    <ChevronsRight size={13} />
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <select
                    value={playbackSpeed}
                    onChange={(e) => setPlaybackSpeed(parseInt(e.target.value))}
                    className="bg-panelBg border border-borderDark text-gray-300 rounded-lg px-2 py-1 text-xs focus:outline-none"
                  >
                    <option value="1500">0.5x Speed</option>
                    <option value="1000">1.0x Speed</option>
                    <option value="500">2.0x Speed</option>
                    <option value="200">5.0x Speed</option>
                  </select>
                </div>
              </div>
            </>
          ) : (
            <button
              onClick={() => handleTrace()}
              disabled={isLoading}
              className="w-full flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-brandPrimary text-white hover:bg-brandPrimary/80 transition-colors disabled:opacity-50 text-xs font-semibold shadow-glow"
            >
              {isLoading ? <RefreshCw size={13} className="animate-spin" /> : <Play size={13} />}
              Initialize Symbolic Execution Tracer
            </button>
          )}

          {errorMessage && (
            <div className="flex items-center gap-2 p-2 rounded-xl bg-brandRed/10 border border-brandRed/20 text-brandRed text-xs">
              <AlertCircle size={13} className="flex-shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}
        </div>
      </div>

      {/* Column 3: Step Comments, Variable Inspector, and Complexity (1 Col) */}
      <div className="flex flex-col gap-4 h-full lg:col-span-1">
        {/* Step Walkthrough & Explanation Box */}
        <div className="glass-panel rounded-2xl p-4 border border-borderDark bg-[#111122]/40">
          <div className="flex items-center gap-2 mb-2 pb-2 border-b border-borderDark/40">
            <Code size={15} className="text-brandAccent" />
            <h4 className="font-semibold text-gray-200 text-xs uppercase tracking-wider">Step Walkthrough</h4>
          </div>
          <div className="text-[11px] leading-relaxed text-purple-200 min-h-[50px]">
            <MathContent content={getStepExplanation()} />
          </div>
        </div>

        {/* Variables State Panel */}
        <div className="glass-panel rounded-2xl p-4 flex flex-col flex-grow min-h-[160px] border border-borderDark">
          <div className="flex items-center gap-2 mb-3">
            <Table2 size={16} className="text-brandPrimary" />
            <h4 className="font-semibold text-gray-200 text-xs uppercase tracking-wider">Variables State</h4>
          </div>

          <div className="flex-grow overflow-auto border border-borderDark rounded-xl bg-darkBg">
            {currentStepIndex === -1 ? (
              <div className="h-full flex items-center justify-center text-xs text-gray-500 p-4 text-center">
                Trace code to inspect variable mutation.
              </div>
            ) : Object.keys(variables).length === 0 ? (
              <div className="h-full flex items-center justify-center text-xs text-gray-500 p-4 text-center">
                No variables initialized.
              </div>
            ) : (
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-borderDark bg-panelBg/40 text-gray-400">
                    <th className="p-2 font-semibold">Var</th>
                    <th className="p-2 font-semibold">Val</th>
                  </tr>
                </thead>
                <tbody>
                  {Object.entries(variables).map(([key, val]) => {
                    const isChanged = changedVars.has(key);
                    const displayVal = typeof val === 'object' ? JSON.stringify(val) : String(val);
                    return (
                      <tr 
                        key={key} 
                        className={`border-b border-borderDark/40 transition-colors ${
                          isChanged ? 'bg-brandAccent/10 text-white font-medium' : 'text-gray-300'
                        }`}
                      >
                        <td className="p-2 font-mono text-purple-300">{key}</td>
                        <td className="p-2 font-mono break-all max-w-[130px]">
                          {displayVal}
                          {isChanged && (
                            <span className="ml-1 inline-block px-1 py-0.2 text-[8px] bg-brandAccent/30 text-brandAccent rounded border border-brandAccent/40 animate-pulse">
                              mutated
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        </div>

        {/* Complexity Card (Shown if preset active) */}
        {selectedPresetKey !== 'custom' && (
          <div className="glass-panel rounded-2xl p-4 border border-borderDark bg-darkBg/40">
            <h4 className="font-bold text-gray-300 text-xs mb-2 flex items-center gap-1.5">
              <HelpCircle size={14} className="text-brandAccent" />
              Syllabus Complexity Bounds
            </h4>
            <div className="flex flex-col gap-1.5 text-[10px] text-gray-400">
              <div className="flex justify-between">
                <span>Subtopic:</span>
                <span className="text-gray-200 text-right max-w-[140px] truncate">{PRESETS[selectedPresetKey].syllabusTopic}</span>
              </div>
              <div className="flex justify-between items-center border-t border-borderDark/30 pt-1.5">
                <span>Time Complexity:</span>
                <MathContent content={`$${PRESETS[selectedPresetKey].timeComplexity}$`} className="text-brandAccent font-bold" />
              </div>
              <div className="flex justify-between items-center">
                <span>Space Complexity:</span>
                <MathContent content={`$${PRESETS[selectedPresetKey].spaceComplexity}$`} className="text-brandAccent" />
              </div>
            </div>
          </div>
        )}

        {/* Console / Output Panel */}
        <div className="glass-panel rounded-2xl p-4 flex flex-col h-[130px] border border-borderDark">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <Terminal size={16} className="text-brandAccent" />
              <h4 className="font-semibold text-gray-200 text-xs uppercase tracking-wider">Console Output</h4>
            </div>
            {isStepError && (
              <div className="flex items-center gap-1 px-2 py-0.5 rounded bg-brandRed/15 border border-brandRed/30 text-brandRed text-[9px] font-bold">
                Runtime Error
              </div>
            )}
          </div>
          
          <div className="flex-grow bg-black border border-borderDark rounded-xl p-2 font-mono text-[11px] text-brandGreen overflow-auto">
            {isStepError && executionErrorMsg ? (
              <div className="text-brandRed whitespace-pre-wrap">{executionErrorMsg}</div>
            ) : stdout ? (
              <div className="whitespace-pre-wrap">{stdout}</div>
            ) : (
              <div className="text-gray-600 italic text-[10px]">(Console is empty)</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
