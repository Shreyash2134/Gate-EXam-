import React, { useState, useEffect } from 'react';
import { HelpCircle, Grid, Info } from 'lucide-react';
import { MathContent } from './MathContent';

interface LinearAlgebraVisualizerProps {
  initialMatrix?: number[][];
  initialRhs?: number[];
}

export const LinearAlgebraVisualizer: React.FC<LinearAlgebraVisualizerProps> = ({
  initialMatrix = [[2, 1], [1, 2]],
  initialRhs = [4, 5]
}) => {
  const [matrix, setMatrix] = useState<number[][]>(initialMatrix);
  const [rhs, setRhs] = useState<number[]>(initialRhs);

  // Sync props on question load
  useEffect(() => {
    setMatrix(initialMatrix || [[2, 1], [1, 2]]);
    setRhs(initialRhs || [4, 5]);
  }, [initialMatrix, initialRhs]);

  const a = matrix[0]?.[0] ?? 2;
  const b = matrix[0]?.[1] ?? 1;
  const c = matrix[1]?.[0] ?? 1;
  const d = matrix[1]?.[1] ?? 2;

  const b1 = rhs[0] ?? 4;
  const b2 = rhs[1] ?? 5;

  // Linear transformations properties
  const det = a * d - b * c;
  const rank = det !== 0 ? 2 : (a !== 0 || b !== 0 || c !== 0 || d !== 0 ? 1 : 0);
  const nullity = 2 - rank;

  // Cramer's Rule calculation
  const detX = b1 * d - b * b2;
  const detY = a * b2 - b1 * c;
  
  const solX = det !== 0 ? detX / det : null;
  const solY = det !== 0 ? detY / det : null;

  // SVG grid coordinate conversions (centers at 100, 100, scale 20px per unit)
  const toSVG = (x: number, y: number) => {
    const scale = 20;
    return {
      cx: 100 + x * scale,
      cy: 100 - y * scale // SVG y is inverted
    };
  };

  const basisI = toSVG(1, 0);
  const basisJ = toSVG(0, 1);
  const transI = toSVG(a, c);
  const transJ = toSVG(b, d);
  const targetB = toSVG(b1, b2);

  return (
    <div className="glass-panel rounded-2xl p-4 border border-borderDark bg-[#09090f]/30">
      <div className="flex items-center gap-2 mb-3 border-b border-borderDark pb-2.5">
        <Grid size={18} className="text-brandAccent" />
        <h3 className="font-semibold text-gray-200 text-xs uppercase tracking-wider">Linear Algebra Transformation Visualizer</h3>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Left: Vector Transformation Graph SVG */}
        <div className="flex flex-col gap-3">
          <span className="text-[10px] uppercase font-bold text-gray-500 tracking-wider">{"2D Space Grid Transformation ($A\\mathbf{x} = \\mathbf{b}$)"}</span>
          
          <div className="flex-grow flex items-center justify-center bg-darkBg rounded-xl p-3 border border-borderDark min-h-[200px] relative">
            <svg width="100%" height="200" viewBox="0 0 200 200" className="max-w-xs overflow-visible">
              {/* Coordinate Grid lines */}
              {[-4, -3, -2, -1, 0, 1, 2, 3, 4].map(tick => {
                const tickCoord = toSVG(tick, tick);
                return (
                  <g key={tick}>
                    {/* Vertical Grid Line */}
                    <line x1={tickCoord.cx} y1="10" x2={tickCoord.cx} y2="190" stroke="rgba(255,255,255,0.03)" strokeWidth="0.5" />
                    {/* Horizontal Grid Line */}
                    <line x1="10" y1={tickCoord.cy} x2="190" y2={tickCoord.cy} stroke="rgba(255,255,255,0.03)" strokeWidth="0.5" />
                  </g>
                );
              })}

              {/* Major Axes */}
              <line x1="100" y1="10" x2="100" y2="190" stroke="rgba(255,255,255,0.15)" strokeWidth="1" />
              <line x1="10" y1="100" x2="190" y2="100" stroke="rgba(255,255,255,0.15)" strokeWidth="1" />

              {/* Transformed Grid Sheared Polygon (parallelogram showing determinant area) */}
              <polygon
                points={`100,100 ${transI.cx},${transI.cy} ${100 + (a+b)*20},${100 - (c+d)*20} ${transJ.cx},${transJ.cy}`}
                fill={det !== 0 ? "rgba(168,85,247,0.08)" : "none"}
                stroke="rgba(168,85,247,0.2)"
                strokeWidth="1"
                strokeDasharray="2,2"
              />

              {/* Basis i vector (Original - Blue) */}
              <line x1="100" y1="100" x2={basisI.cx} y2={basisI.cy} stroke="rgba(99,102,241,0.4)" strokeWidth="1.5" />
              {/* Basis j vector (Original - Green) */}
              <line x1="100" y1="100" x2={basisJ.cx} y2={basisJ.cy} stroke="rgba(16,185,129,0.4)" strokeWidth="1.5" />

              {/* Transformed Basis i vector (Purple bold) */}
              <line x1="100" y1="100" x2={transI.cx} y2={transI.cy} stroke="#a855f7" strokeWidth="2.5" />
              <circle cx={transI.cx} cy={transI.cy} r="2.5" fill="#a855f7" />
              <text x={transI.cx + 4} y={transI.cy - 4} fill="#a855f7" fontSize="7px" className="font-mono font-bold">i'</text>

              {/* Transformed Basis j vector (Green bold) */}
              <line x1="100" y1="100" x2={transJ.cx} y2={transJ.cy} stroke="#10b981" strokeWidth="2.5" />
              <circle cx={transJ.cx} cy={transJ.cy} r="2.5" fill="#10b981" />
              <text x={transJ.cx + 4} y={transJ.cy - 4} fill="#10b981" fontSize="7px" className="font-mono font-bold">j'</text>

              {/* Right Hand Side target b vector (Red bold) */}
              {rhs.length > 0 && (
                <>
                  <line x1="100" y1="100" x2={targetB.cx} y2={targetB.cy} stroke="#f43f5e" strokeWidth="2" strokeDasharray="3,2" />
                  <circle cx={targetB.cx} cy={targetB.cy} r="3.5" fill="#f43f5e" />
                  <text x={targetB.cx - 10} y={targetB.cy - 5} fill="#f43f5e" fontSize="7px" className="font-mono font-bold">b</text>
                </>
              )}
            </svg>
          </div>

          {/* Interactive Inputs */}
          <div className="grid grid-cols-2 gap-2 p-2 bg-darkBg border border-borderDark rounded-xl text-[10px] font-mono">
            <div className="flex flex-col gap-1 border-r border-borderDark/40 pr-2">
              <span className="text-gray-500 font-bold">Matrix Coefficients:</span>
              <div className="grid grid-cols-2 gap-1 mt-0.5">
                <input type="number" value={a} onChange={(e) => setMatrix([[parseFloat(e.target.value)||0, b], [c, d]])} className="bg-zinc-950 border border-borderDark rounded px-1 text-center py-0.5 text-gray-200" />
                <input type="number" value={b} onChange={(e) => setMatrix([[a, parseFloat(e.target.value)||0], [c, d]])} className="bg-zinc-950 border border-borderDark rounded px-1 text-center py-0.5 text-gray-200" />
                <input type="number" value={c} onChange={(e) => setMatrix([[a, b], [parseFloat(e.target.value)||0, d]])} className="bg-zinc-950 border border-borderDark rounded px-1 text-center py-0.5 text-gray-200" />
                <input type="number" value={d} onChange={(e) => setMatrix([[a, b], [c, parseFloat(e.target.value)||0]])} className="bg-zinc-950 border border-borderDark rounded px-1 text-center py-0.5 text-gray-200" />
              </div>
            </div>
            <div className="flex flex-col gap-1 pl-1.5 justify-between">
              <span className="text-gray-500 font-bold">Vector b (RHS):</span>
              <div className="flex gap-1.5 mt-0.5">
                <div className="flex flex-col gap-1 w-full">
                  <input type="number" value={b1} onChange={(e) => setRhs([parseFloat(e.target.value)||0, b2])} className="bg-zinc-950 border border-borderDark rounded px-1 text-center py-0.5 text-gray-200" />
                  <input type="number" value={b2} onChange={(e) => setRhs([b1, parseFloat(e.target.value)||0])} className="bg-zinc-950 border border-borderDark rounded px-1 text-center py-0.5 text-gray-200" />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Step-by-Step Cramer Solver and Properties */}
        <div className="flex flex-col gap-3 justify-between">
          <div className="flex flex-col gap-2 p-3 bg-darkBg/60 border border-borderDark rounded-xl text-[10px] font-mono text-gray-300">
            <span className="text-[10px] uppercase font-bold text-gray-500 tracking-wider">Matrix Properties</span>
            <div className="grid grid-cols-3 gap-2 mt-1.5 text-center text-[9px]">
              <div className="border border-borderDark/40 p-1.5 rounded-lg">
                <div className="text-gray-500 mb-0.5">Determinant</div>
                <div className={`font-black text-xs ${det !== 0 ? 'text-brandAccent' : 'text-brandRed animate-pulse'}`}>{det.toFixed(2)}</div>
              </div>
              <div className="border border-borderDark/40 p-1.5 rounded-lg">
                <div className="text-gray-500 mb-0.5">Rank</div>
                <div className="font-black text-xs text-brandGreen">{rank}</div>
              </div>
              <div className="border border-borderDark/40 p-1.5 rounded-lg">
                <div className="text-gray-500 mb-0.5">Nullity</div>
                <div className="font-black text-xs text-purple-300">{nullity}</div>
              </div>
            </div>
            {det === 0 && (
              <div className="mt-2 text-[9px] text-brandRed font-medium bg-brandRed/10 border border-brandRed/20 p-2 rounded-lg flex items-start gap-1">
                <Info size={11} className="flex-shrink-0 mt-0.5" />
                <span>Space collapsed! Det=0 means dimensions shrink (Rank &lt; 2). The system has either infinite or zero solutions.</span>
              </div>
            )}
          </div>

          <div className="flex flex-col gap-2 p-3 bg-[#111122]/50 border border-brandAccent/10 rounded-xl text-[10px] leading-relaxed">
            <h4 className="font-bold text-brandAccent text-center uppercase tracking-widest text-[9px] border-b border-borderDark/30 pb-1.5 flex items-center justify-center gap-1">
              <Info size={11} /> System Solutions (Cramer's Rule)
            </h4>
            
            <div className="flex flex-col gap-2 font-mono text-gray-300">
              <MathContent content={`**System equation:** $\\begin{bmatrix} ${a} & ${b} \\\\ ${c} & ${d} \\end{bmatrix} \\begin{bmatrix} x \\\\ y \\end{bmatrix} = \\begin{bmatrix} ${b1} \\\\ ${b2} \\end{bmatrix}$`} />
              
              {det !== 0 ? (
                <div className="flex flex-col gap-2 border-t border-borderDark/25 pt-2">
                  <MathContent content={`**Determinant D:** $D = (${a} \\cdot ${d}) - (${b} \\cdot ${c}) = ${det}$`} />
                  <MathContent content={`**Determinant D_x:** $D_x = \\det\\begin{bmatrix} ${b1} & ${b} \\\\ ${b2} & ${d} \\end{bmatrix} = (${b1} \\cdot ${d}) - (${b} \\cdot ${b2}) = ${detX}$`} />
                  <MathContent content={`**Determinant D_y:** $D_y = \\det\\begin{bmatrix} ${a} & ${b1} \\\\ ${c} & ${b2} \\end{bmatrix} = (${a} \\cdot ${b2}) - (${b1} \\cdot ${c}) = ${detY}$`} />
                  
                  <div className="border-t border-borderDark/25 pt-2 text-brandAccent font-bold">
                    <MathContent content={`**Solutions:** $x = \\frac{D_x}{D} = \\frac{${detX}}{${det}} = ${solX?.toFixed(2)}$`} />
                    <MathContent content={`$y = \\frac{D_y}{D} = \\frac{${detY}}{${det}} = ${solY?.toFixed(2)}$`} />
                  </div>
                </div>
              ) : (
                <div className="border-t border-borderDark/25 pt-2 text-brandRed font-bold text-center italic">
                  Determinant D = 0. Cramer's Rule is not applicable (Division by zero). Use Gauss Elimination.
                </div>
              )}
            </div>
          </div>

          <div className="p-2.5 border border-borderDark/40 rounded-xl bg-zinc-950/40 text-[9px] text-gray-500 leading-normal flex items-start gap-1.5">
            <HelpCircle size={14} className="text-gray-600 flex-shrink-0 mt-0.5" />
            <span>
              <strong>GATE Concept Note:</strong> {"Rank-Nullity Theorem states that $\\text{Rank}(A) + \\text{Nullity}(A) = n$. Since $n = 2$ dimensions here, if determinant is 0, rank collapses to 1, pushing nullity to 1. This guarantees non-trivial null spaces!"}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
