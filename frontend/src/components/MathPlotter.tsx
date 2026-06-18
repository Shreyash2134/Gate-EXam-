import React, { useState, useEffect, useRef } from 'react';
import Plotly from 'plotly.js-dist-min';
import { Play, Pause, ChevronLeft, ChevronRight, RotateCcw, Activity, HelpCircle, AlertCircle, Info } from 'lucide-react';
import { MathContent } from './MathContent';


interface MathPlotterProps {
  initialExpr?: string;
  initialStartX?: number;
  initialStartY?: number;
  initialLr?: number;
  onStepCompleted?: () => void;
}

export const MathPlotter: React.FC<MathPlotterProps> = ({
  initialExpr = 'x**2 + 2*y**2',
  initialStartX = 2.0,
  initialStartY = 2.0,
  initialLr = 0.1,
  onStepCompleted
}) => {
  const [expr, setExpr] = useState(initialExpr);
  const [startX, setStartX] = useState(initialStartX);
  const [startY, setStartY] = useState(initialStartY);
  const [lr, setLr] = useState(initialLr);
  const [stepsCount, setStepsCount] = useState(15);
  
  const [gdHistory, setGdHistory] = useState<any[]>([]);
  const [meshData, setMeshData] = useState<any>(null);
  const [activeStepIndex, setActiveStepIndex] = useState(-1);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  
  const plotDivRef = useRef<HTMLDivElement>(null);
  const timerRef = useRef<any>(null);

  useEffect(() => {
    // Perform initial calculation on load
    handleCalculate();
    return () => stopPlayback();
  }, []);

  // Sync props updates
  useEffect(() => {
    setExpr(initialExpr);
    setStartX(initialStartX);
    setStartY(initialStartY);
    setLr(initialLr);
    setGdHistory([]);
    setMeshData(null);
    setActiveStepIndex(-1);
    stopPlayback();
    // Trigger auto-calculate on prop sync
    const timer = setTimeout(() => {
      handleCalculate();
    }, 100);
    return () => clearTimeout(timer);
  }, [initialExpr, initialStartX, initialStartY, initialLr]);

  // Handle Playback Interval
  useEffect(() => {
    if (isPlaying && gdHistory.length > 0) {
      timerRef.current = setInterval(() => {
        setActiveStepIndex(prev => {
          if (prev >= gdHistory.length - 1) {
            stopPlayback();
            if (onStepCompleted) onStepCompleted();
            return prev;
          }
          return prev + 1;
        });
      }, 700);
    } else {
      stopPlayback();
    }
    return () => stopPlayback();
  }, [isPlaying, gdHistory]);

  const stopPlayback = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    setIsPlaying(false);
  };

  const handleCalculate = async () => {
    setIsLoading(true);
    setErrorMsg('');
    stopPlayback();
    
    try {
      const response = await fetch('http://localhost:8000/api/math/gradient-descent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          expr,
          start_x: startX,
          start_y: startY,
          lr,
          steps: stepsCount
        })
      });
      
      const result = await response.json();
      if (result.status === 'success' && result.data) {
        setGdHistory(result.data.history);
        setMeshData(result.data.mesh);
        setActiveStepIndex(0);
      } else {
        setErrorMsg(result.message || 'Math evaluation failed.');
      }
    } catch (err) {
      setErrorMsg('Could not connect to math server. Is the backend running?');
    } finally {
      setIsLoading(false);
    }
  };

  // Re-draw Plotly plot when meshData or activeStepIndex changes
  useEffect(() => {
    if (!meshData || !plotDivRef.current || gdHistory.length === 0 || activeStepIndex === -1) return;

    // 1. Prepare 3D Surface trace
    const surfaceTrace = {
      type: 'surface',
      x: meshData.x,
      y: meshData.y,
      z: meshData.z,
      colorscale: 'Viridis',
      opacity: 0.75,
      showscale: false,
      hoverinfo: 'none'
    };

    // 2. Prepare Descent Path trace (from step 0 up to activeStepIndex)
    const activeHistory = gdHistory.slice(0, activeStepIndex + 1);
    const pathX = activeHistory.map(h => h.x);
    const pathY = activeHistory.map(h => h.y);
    const pathZ = activeHistory.map(h => h.z);

    const pathTrace = {
      type: 'scatter3d',
      mode: 'lines+markers',
      x: pathX,
      y: pathY,
      z: pathZ,
      line: {
        width: 6,
        color: '#a855f7', // brandAccent purple
        reversescale: false
      },
      marker: {
        size: 5,
        color: '#6366f1', // brandPrimary indigo
        symbol: 'circle',
        opacity: 0.9
      },
      name: 'Descent Path'
    };

    // 3. Highlight current location dot
    const currentDot = gdHistory[activeStepIndex];
    const currentTrace = {
      type: 'scatter3d',
      mode: 'markers',
      x: [currentDot.x],
      y: [currentDot.y],
      z: [currentDot.z],
      marker: {
        size: 9,
        color: '#f43f5e', // brandRed highlight
        symbol: 'circle',
        line: {
          color: '#ffffff',
          width: 2
        }
      },
      name: 'Current position'
    };

    const data = [surfaceTrace, pathTrace, currentTrace];

    const layout = {
      paper_bgcolor: 'rgba(0,0,0,0)',
      plot_bgcolor: 'rgba(0,0,0,0)',
      margin: { l: 0, r: 0, b: 0, t: 0 },
      scene: {
        xaxis: {
          title: 'X',
          gridcolor: 'rgba(255,255,255,0.05)',
          zerolinecolor: 'rgba(255,255,255,0.1)',
          backgroundcolor: 'rgba(0,0,0,0)',
          tickfont: { color: '#888' },
          titlefont: { color: '#bbb' }
        },
        yaxis: {
          title: 'Y',
          gridcolor: 'rgba(255,255,255,0.05)',
          zerolinecolor: 'rgba(255,255,255,0.1)',
          backgroundcolor: 'rgba(0,0,0,0)',
          tickfont: { color: '#888' },
          titlefont: { color: '#bbb' }
        },
        zaxis: {
          title: 'f(X,Y)',
          gridcolor: 'rgba(255,255,255,0.05)',
          zerolinecolor: 'rgba(255,255,255,0.1)',
          backgroundcolor: 'rgba(0,0,0,0)',
          tickfont: { color: '#888' },
          titlefont: { color: '#bbb' }
        },
        camera: {
          eye: { x: 1.4, y: 1.4, z: 1.1 }
        }
      },
      showlegend: false
    };

    const config = {
      responsive: true,
      displayModeBar: false
    };

    Plotly.newPlot(plotDivRef.current, data as any, layout as any, config);

  }, [meshData, activeStepIndex, gdHistory]);

  const activePoint = activeStepIndex >= 0 && activeStepIndex < gdHistory.length ? gdHistory[activeStepIndex] : null;

  // Hessian & Stability Analysis
  const getStabilityAnalysis = () => {
    let coeffX = 1;
    let coeffY = 2;
    const cleanExpr = expr.replace(/\s+/g, '').toLowerCase();

    // Regex extractors for standard quadratic expressions: e.g. x**2 + 2*y**2
    const matchX = cleanExpr.match(/(-?\d*\.?\d*)\*?x\*\*2/) || cleanExpr.match(/(-?\d*\.?\d*)\*?x\^2/);
    if (matchX) {
      const val = matchX[1];
      if (val === '') coeffX = 1;
      else if (val === '-') coeffX = -1;
      else coeffX = parseFloat(val);
    } else {
      // check if plain x**2 exists
      if (!cleanExpr.includes('x**2') && !cleanExpr.includes('x^2')) coeffX = 0;
    }

    const matchY = cleanExpr.match(/(-?\d*\.?\d*)\*?y\*\*2/) || cleanExpr.match(/(-?\d*\.?\d*)\*?y\^2/);
    if (matchY) {
      const val = matchY[1];
      if (val === '') coeffY = 1;
      else if (val === '-') coeffY = -1;
      else coeffY = parseFloat(val);
    } else {
      if (!cleanExpr.includes('y**2') && !cleanExpr.includes('y^2')) coeffY = 0;
    }

    const lambda1 = Math.abs(2 * coeffX);
    const lambda2 = Math.abs(2 * coeffY);
    const lambdaMax = Math.max(lambda1, lambda2);

    if (lambdaMax === 0) return { stable: true, limit: 1.0, lambda1: 0, lambda2: 0, lambdaMax: 0, msg: "Expression is not purely quadratic or constant. Lipschitz limit not determined." };

    const limit = 2 / lambdaMax;
    const isStable = lr < limit;

    return {
      stable: isStable,
      limit,
      lambda1,
      lambda2,
      lambdaMax,
      msg: isStable
        ? `Stable ($\\\\alpha < ${limit.toFixed(2)}$): The learning rate satisfies the Lipschitz bound $\\\\alpha < 2/\\\\lambda_{\\\\max}$.`
        : `Divergence Warning! $\\\\alpha \\\\ge 2/\\\\lambda_{\\\\max}$ (${limit.toFixed(2)}). Expect oscillations or unbounded divergence in directions corresponding to largest Hessian eigenvalues.`
    };
  };

  const stabilityInfo = getStabilityAnalysis();

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 h-full">
      {/* Parameter Inputs & Stability Analysis (1 Column) */}
      <div className="flex flex-col gap-4 lg:col-span-1">
        <div className="glass-panel rounded-2xl p-4 flex flex-col gap-3 border border-borderDark">
          <div className="flex items-center gap-2 mb-1">
            <Activity size={18} className="text-brandAccent" />
            <h3 className="font-semibold text-gray-200 text-xs uppercase tracking-wider">Optimization Sandbox</h3>
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Function $f(x, y)$</label>
            <input
              type="text"
              value={expr}
              onChange={(e) => setExpr(e.target.value)}
              className="bg-darkBg border border-borderDark rounded-lg px-2.5 py-1.5 text-xs text-gray-200 focus:outline-none focus:border-brandPrimary/60 font-mono"
              placeholder="e.g. x**2 + 2*y**2"
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div className="flex flex-col gap-1">
              <label className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Start $x_0$</label>
              <input
                type="number"
                step="0.1"
                value={startX}
                onChange={(e) => setStartX(parseFloat(e.target.value) || 0)}
                className="bg-darkBg border border-borderDark rounded-lg px-2.5 py-1.5 text-xs text-gray-200 focus:outline-none"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Start $y_0$</label>
              <input
                type="number"
                step="0.1"
                value={startY}
                onChange={(e) => setStartY(parseFloat(e.target.value) || 0)}
                className="bg-darkBg border border-borderDark rounded-lg px-2.5 py-1.5 text-xs text-gray-200 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div className="flex flex-col gap-1">
              <div className="flex items-center gap-1">
                <label className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Rate $\alpha$</label>
                <div className="group relative">
                  <HelpCircle size={10} className="text-gray-500 cursor-pointer" />
                  <div className="pointer-events-none absolute bottom-full mb-1 left-1/2 -translate-x-1/2 w-40 bg-zinc-950 text-[10px] text-gray-300 p-2 rounded-lg shadow-xl border border-zinc-800 opacity-0 group-hover:opacity-100 transition-opacity z-20">
                    {"Step size. If too large (\\ge 2/\\lambda_max), path will diverge."}
                  </div>
                </div>
              </div>
              <input
                type="number"
                step="0.01"
                value={lr}
                onChange={(e) => setLr(parseFloat(e.target.value) || 0)}
                className="bg-darkBg border border-borderDark rounded-lg px-2.5 py-1.5 text-xs text-gray-200 focus:outline-none"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Steps</label>
              <input
                type="number"
                min="1"
                max="50"
                value={stepsCount}
                onChange={(e) => setStepsCount(parseInt(e.target.value) || 1)}
                className="bg-darkBg border border-borderDark rounded-lg px-2.5 py-1.5 text-xs text-gray-200 focus:outline-none"
              />
            </div>
          </div>

          {errorMsg && (
            <div className="text-[10px] text-brandRed p-2 rounded-lg bg-brandRed/10 border border-brandRed/20">
              {errorMsg}
            </div>
          )}
          
          <button
            onClick={handleCalculate}
            disabled={isLoading}
            className="w-full py-2 rounded-lg bg-brandPrimary text-white hover:bg-brandPrimary/80 transition-colors disabled:opacity-50 text-xs font-semibold shadow-glow"
          >
            {isLoading ? 'Recomputing Surface...' : 'Run Gradient Descent'}
          </button>
        </div>

        {/* Hessian Stability Alert Card */}
        {gdHistory.length > 0 && (
          <div className={`glass-panel rounded-2xl p-4 border flex flex-col gap-2 transition-colors ${
            stabilityInfo.stable ? 'border-brandGreen/25 bg-brandGreen/5' : 'border-brandRed/25 bg-brandRed/5'
          }`}>
            <h4 className="text-[11px] font-bold uppercase tracking-wider flex items-center gap-1.5 text-gray-200">
              {stabilityInfo.stable ? <Info size={14} className="text-brandGreen" /> : <AlertCircle size={14} className="text-brandRed" />}
              Hessian Convergence Checker
            </h4>
            <div className="text-[10px] text-gray-400 leading-relaxed">
              <MathContent content={stabilityInfo.msg} />
              {stabilityInfo.lambdaMax > 0 && (
                <div className="mt-2 text-[9px] font-mono text-gray-500 flex flex-col gap-0.5 border-t border-borderDark/20 pt-1.5">
                  <div>Hessian Eigenvalues (lambda_i): {stabilityInfo.lambda1.toFixed(1)}, {stabilityInfo.lambda2.toFixed(1)}</div>
                  <div>Lipschitz Constant (L = lambda_max): {stabilityInfo.lambdaMax.toFixed(1)}</div>
                  <div>Stability Limit (2/L): {stabilityInfo.limit.toFixed(2)}</div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* 3D Visualizer Canvas (2 Columns) */}
      <div className="glass-panel rounded-2xl p-4 flex flex-col border border-borderDark lg:col-span-2 min-h-[300px]">
        <div className="flex items-center justify-between mb-2">
          <h4 className="text-xs font-bold uppercase tracking-wider text-gray-200">3D Gradient Descent Plot</h4>
          {activePoint && (
            <div className="text-[10px] font-mono text-gray-400 bg-darkBg px-2 py-0.5 rounded-md border border-borderDark">
              Step: {activeStepIndex} | x: {activePoint.x} | y: {activePoint.y} | z: {activePoint.z}
            </div>
          )}
        </div>

        {/* Plotly canvas mount point */}
        <div className="flex-grow relative bg-[#09090f]/50 border border-borderDark/60 rounded-xl overflow-hidden min-h-[220px] max-h-[300px]">
          <div ref={plotDivRef} className="w-full h-full" />
          {isLoading && (
            <div className="absolute inset-0 bg-[#0a0a0f]/80 flex items-center justify-center text-xs text-gray-400">
              Computing Symbolic Mesh...
            </div>
          )}
        </div>

        {/* Playback widgets */}
        {gdHistory.length > 0 && (
          <div className="mt-3.5 flex items-center gap-3 justify-between">
            <div className="flex items-center gap-1">
              <button
                onClick={() => { stopPlayback(); setActiveStepIndex(0); }}
                disabled={activeStepIndex <= 0}
                className="p-1.5 rounded-lg border border-borderDark text-gray-400 hover:text-white disabled:opacity-30 transition-colors"
                title="Reset to Start"
              >
                <RotateCcw size={13} />
              </button>
              <button
                onClick={() => { stopPlayback(); setActiveStepIndex(prev => Math.max(0, prev - 1)); }}
                disabled={activeStepIndex <= 0}
                className="p-1.5 rounded-lg border border-borderDark text-gray-400 hover:text-white disabled:opacity-30 transition-colors"
              >
                <ChevronLeft size={13} />
              </button>
              <button
                onClick={() => setIsPlaying(!isPlaying)}
                className="px-2.5 py-1.5 rounded bg-panelBg border border-borderDark text-white hover:border-brandPrimary/40 transition-colors text-[11px] font-medium flex items-center gap-1"
              >
                {isPlaying ? <Pause size={10} className="text-brandAccent" /> : <Play size={10} className="text-brandPrimary" />}
                {isPlaying ? 'Pause' : 'Play Path'}
              </button>
              <button
                onClick={() => { stopPlayback(); setActiveStepIndex(prev => Math.min(gdHistory.length - 1, prev + 1)); }}
                disabled={activeStepIndex >= gdHistory.length - 1}
                className="p-1.5 rounded-lg border border-borderDark text-gray-400 hover:text-white disabled:opacity-30 transition-colors"
              >
                <ChevronRight size={13} />
              </button>
            </div>
            
            <div className="flex-grow flex items-center gap-2">
              <input
                type="range"
                min="0"
                max={gdHistory.length - 1}
                value={activeStepIndex}
                onChange={(e) => {
                  stopPlayback();
                  setActiveStepIndex(parseInt(e.target.value));
                }}
                className="w-full h-1 bg-borderDark rounded-lg appearance-none cursor-pointer accent-brandPrimary"
              />
            </div>
          </div>
        )}

        {/* Dynamic Calculations and Step Log Table */}
        {activePoint && gdHistory.length > 0 && (
          <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4 border-t border-borderDark/40 pt-4">
            {/* Step mathematics substitution details */}
            <div className="flex flex-col gap-2 p-3 bg-darkBg/50 border border-borderDark rounded-xl">
              <h5 className="text-[10px] font-bold text-brandAccent uppercase tracking-widest">Step Update Mathematics</h5>
              <div className="text-[10px] text-gray-300 leading-relaxed font-mono flex flex-col gap-2">
                <MathContent content={`**Current Location:** $\\mathbf{x}^{(k)} = (${activePoint.x}, ${activePoint.y})$`} />
                <MathContent content={`**Gradient Evaluation:** $\\nabla f(\\mathbf{x}^{(k)}) = [${activePoint.dx}, ${activePoint.dy}]^T$`} />
                <MathContent content={`**Gradient Norm:** $\\|\\nabla f\\|_2 = \\sqrt{(${activePoint.dx})^2 + (${activePoint.dy})^2} = ${Math.sqrt(activePoint.dx**2 + activePoint.dy**2).toFixed(4)}$`} />
                {activeStepIndex < gdHistory.length - 1 ? (
                  <div className="border-t border-borderDark/30 pt-1.5 flex flex-col gap-1">
                    <div className="text-[8px] font-bold text-gray-500">UPDATE SUBSTITUTIONS:</div>
                    <MathContent content={`$x_{k+1} = ${activePoint.x} - ${lr} \\cdot (${activePoint.dx}) = ${gdHistory[activeStepIndex + 1].x}$`} />
                    <MathContent content={`$y_{k+1} = ${activePoint.y} - ${lr} \\cdot (${activePoint.dy}) = ${gdHistory[activeStepIndex + 1].y}$`} />
                  </div>
                ) : (
                  <div className="text-brandGreen text-[9px] font-bold italic border-t border-borderDark/30 pt-1.5">Optimization run complete. Trajectory stationary.</div>
                )}
              </div>
            </div>

            {/* Clickable Step Log Table */}
            <div className="flex flex-col gap-1.5">
              <h5 className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Descent Path Log</h5>
              <div className="border border-borderDark rounded-xl overflow-hidden bg-darkBg max-h-[120px] overflow-y-auto">
                <table className="w-full text-left text-[9px] border-collapse font-mono">
                  <thead className="sticky top-0 bg-panelBg border-b border-borderDark text-gray-400">
                    <tr>
                      <th className="p-1.5">k</th>
                      <th className="p-1.5">Point (x, y)</th>
                      <th className="p-1.5">f(x, y)</th>
                      <th className="p-1.5">||∇f||</th>
                    </tr>
                  </thead>
                  <tbody>
                    {gdHistory.map((pt, idx) => {
                      const isActive = idx === activeStepIndex;
                      const gNorm = Math.sqrt(pt.dx**2 + pt.dy**2);
                      return (
                        <tr 
                          key={idx}
                          onClick={() => { stopPlayback(); setActiveStepIndex(idx); }}
                          className={`cursor-pointer hover:bg-brandPrimary/10 border-b border-borderDark/30 transition-colors ${
                            isActive ? 'bg-brandPrimary/20 text-white font-bold' : 'text-gray-400'
                          }`}
                        >
                          <td className="p-1.5">{pt.step}</td>
                          <td className="p-1.5">({pt.x}, {pt.y})</td>
                          <td className="p-1.5">{pt.z}</td>
                          <td className="p-1.5">{gNorm.toFixed(3)}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
