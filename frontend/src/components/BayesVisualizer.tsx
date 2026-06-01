import React, { useState, useEffect } from 'react';
import { HelpCircle, Activity, Info } from 'lucide-react';
import { MathContent } from './MathContent';

interface BayesVisualizerProps {
  initialPrevalence?: number;
  initialSensitivity?: number;
  initialSpecificity?: number;
}

export const BayesVisualizer: React.FC<BayesVisualizerProps> = ({
  initialPrevalence = 0.02, // 2%
  initialSensitivity = 0.90, // 90%
  initialSpecificity = 0.95  // 95%
}) => {
  const [prev, setPrev] = useState(initialPrevalence);
  const [sens, setSens] = useState(initialSensitivity);
  const [spec, setSpec] = useState(initialSpecificity);

  // Sync props when question changes
  useEffect(() => {
    setPrev(initialPrevalence);
    setSens(initialSensitivity);
    setSpec(initialSpecificity);
  }, [initialPrevalence, initialSensitivity, initialSpecificity]);

  const numPeople = 100; // 10x10 grid representation
  const sickCount = Math.round(numPeople * prev);
  const healthyCount = numPeople - sickCount;

  const truePosCount = Math.round(sickCount * sens);
  const falseNegCount = sickCount - truePosCount;

  const falsePosCount = Math.round(healthyCount * (1 - spec));
  const trueNegCount = healthyCount - falsePosCount;

  // Posterior Probability Calculation: P(D|+)
  const pD = prev;
  const pH = 1 - prev;
  const pPosGivenD = sens;
  const pPosGivenH = 1 - spec;
  const pPos = (pPosGivenD * pD) + (pPosGivenH * pH);
  const posterior = pPos > 0 ? (pPosGivenD * pD) / pPos : 0;

  return (
    <div className="glass-panel rounded-2xl p-4 border border-borderDark bg-[#09090f]/30">
      <div className="flex items-center gap-2 mb-3 border-b border-borderDark pb-2.5">
        <Activity size={18} className="text-brandAccent" />
        <h3 className="font-semibold text-gray-200 text-xs uppercase tracking-wider">Bayes Theorem Diagnostic Visualizer</h3>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Left Side: Parameters and Visual Population Grid */}
        <div className="flex flex-col gap-4">
          <div className="text-[10px] uppercase font-bold text-gray-500 tracking-wider">100-Person Population Diagnostic Grid</div>
          
          {/* Visual Grid */}
          <div className="grid grid-cols-10 gap-1 p-2 bg-darkBg border border-borderDark rounded-xl w-fit self-center">
            {Array.from({ length: numPeople }).map((_, idx) => {
              let colorClass = "bg-zinc-800 border-zinc-700";
              let label = "Healthy -";
              
              if (idx < sickCount) {
                // Sick zone
                if (idx < truePosCount) {
                  colorClass = "bg-brandGreen/35 border-brandGreen text-brandGreen font-bold";
                  label = "True Pos";
                } else {
                  colorClass = "bg-amber-500/25 border-amber-500 text-amber-500";
                  label = "False Neg";
                }
              } else {
                // Healthy zone
                const healthyIdx = idx - sickCount;
                if (healthyIdx < falsePosCount) {
                  colorClass = "bg-brandRed/35 border-brandRed text-brandRed font-bold";
                  label = "False Pos";
                } else {
                  colorClass = "bg-zinc-800/40 border-zinc-800 text-gray-600";
                  label = "True Neg";
                }
              }

              return (
                <div 
                  key={idx}
                  className={`w-6 h-6 rounded-md border text-[7px] flex items-center justify-center font-mono cursor-pointer transition-all hover:scale-110 ${colorClass}`}
                  title={label}
                >
                  {label.includes("Pos") ? "+" : "-"}
                </div>
              );
            })}
          </div>

          {/* Interactive Sliders */}
          <div className="flex flex-col gap-2.5 p-3 bg-darkBg/60 border border-borderDark rounded-xl">
            <div className="flex flex-col gap-1">
              <div className="flex justify-between text-[10px] font-mono text-gray-400">
                <span>{"Prevalence $P(\\text{Disease}) = P(D)$"}</span>
                <span className="text-brandAccent font-bold">{(prev * 100).toFixed(0)}%</span>
              </div>
              <input 
                type="range" min="0.01" max="0.15" step="0.01" value={prev} 
                onChange={(e) => setPrev(parseFloat(e.target.value))} 
                className="h-1 bg-borderDark rounded appearance-none cursor-pointer accent-brandPrimary"
              />
            </div>

            <div className="flex flex-col gap-1">
              <div className="flex justify-between text-[10px] font-mono text-gray-400">
                <span>Sensitivity $P(+\\mid D)$ (True Positive Rate)</span>
                <span className="text-brandGreen font-bold">{(sens * 100).toFixed(0)}%</span>
              </div>
              <input 
                type="range" min="0.60" max="0.99" step="0.01" value={sens} 
                onChange={(e) => setSens(parseFloat(e.target.value))} 
                className="h-1 bg-borderDark rounded appearance-none cursor-pointer accent-brandPrimary"
              />
            </div>

            <div className="flex flex-col gap-1">
              <div className="flex justify-between text-[10px] font-mono text-gray-400">
                <span>Specificity $P(-\\mid H)$ (True Negative Rate)</span>
                <span className="text-brandRed font-bold">{(spec * 100).toFixed(0)}%</span>
              </div>
              <input 
                type="range" min="0.60" max="0.99" step="0.01" value={spec} 
                onChange={(e) => setSpec(parseFloat(e.target.value))} 
                className="h-1 bg-borderDark rounded appearance-none cursor-pointer accent-brandPrimary"
              />
            </div>
          </div>
        </div>

        {/* Right Side: Step-by-Step Bayes Calculations */}
        <div className="flex flex-col gap-3 justify-between">
          <div className="flex flex-col gap-2 p-3 bg-darkBg/60 border border-borderDark rounded-xl">
            <span className="text-[10px] uppercase font-bold text-gray-500 tracking-wider">Population Statistics Breakdown</span>
            <div className="text-[10px] font-mono text-gray-300 grid grid-cols-2 gap-2 mt-1.5">
              <div className="border border-borderDark/40 p-2 rounded-lg">
                <div className="text-brandGreen font-bold border-b border-borderDark/25 pb-1">SICK POPULATION</div>
                <div className="mt-1 flex flex-col gap-0.5 text-gray-400">
                  <span>True Positive (+): {truePosCount}</span>
                  <span>False Negative (-): {falseNegCount}</span>
                </div>
              </div>
              <div className="border border-borderDark/40 p-2 rounded-lg">
                <div className="text-brandRed font-bold border-b border-borderDark/25 pb-1">HEALTHY POPULATION</div>
                <div className="mt-1 flex flex-col gap-0.5 text-gray-400">
                  <span>False Positive (+): {falsePosCount}</span>
                  <span>True Negative (-): {trueNegCount}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-2 p-4 bg-[#111122]/50 border border-brandAccent/10 rounded-xl text-[10px] leading-relaxed">
            <h4 className="font-bold text-brandAccent text-center uppercase tracking-widest text-[9px] border-b border-borderDark/30 pb-1.5 flex items-center justify-center gap-1">
              <Info size={11} /> Bayes Theorem Math Breakdown
            </h4>
            
            <div className="flex flex-col gap-2 font-mono text-gray-300">
              <MathContent content={`**Task:** Calculate the posterior probability that a person who tested positive actually has the disease: $P(D \\mid +)$.`} />
              
              <div className="flex flex-col gap-1 border-t border-borderDark/20 pt-2">
                <MathContent content={`**Formula:** $P(D \\mid +) = \\frac{P(+\\mid D)P(D)}{P(+)}$`} />
                <MathContent content={`**Total Positive Test Probability:** $P(+) = P(+\\mid D)P(D) + P(+\\mid H)P(H)$`} />
                <MathContent content={`$= (${sens.toFixed(2)} \\cdot ${prev.toFixed(2)}) + ((1 - ${spec.toFixed(2)}) \\cdot ${(1-prev).toFixed(2)})$`} />
                <MathContent content={`$= ${ (sens*prev).toFixed(4) } + ${ ((1-spec)*(1-prev)).toFixed(4) } = \\mathbf{${ pPos.toFixed(4) }}$`} />
              </div>
              
              <div className="border-t border-borderDark/20 pt-2 text-brandAccent">
                <MathContent content={`**Result:** $P(D \\mid +) = \\frac{${(sens*prev).toFixed(4)}}{${pPos.toFixed(4)}} = \\mathbf{${ (posterior * 100).toFixed(2) }\\%}$`} />
              </div>
            </div>
          </div>

          {/* Conceptual explanation */}
          <div className="p-3 border border-borderDark/40 rounded-xl bg-zinc-950/40 text-[9px] text-gray-500 leading-normal flex items-start gap-1.5">
            <HelpCircle size={14} className="text-gray-600 flex-shrink-0 mt-0.5" />
            <span>
              <strong>GATE Concept Note:</strong> Even with a highly sensitive ({sens*100}%) and specific ({spec*100}%) test, if the disease is rare in the general population (low prevalence), the probability that a positive test is a true positive remains surprisingly low (here, only {(posterior*100).toFixed(1)}%). Most positives are false alarms!
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
