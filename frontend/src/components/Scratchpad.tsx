import React, { useRef, useState, useEffect } from 'react';
import { Trash2, RotateCcw, PenTool, Eraser, Info, HelpCircle } from 'lucide-react';

interface ScratchpadProps {
  onStrokeCountChange: (count: number) => void;
  strokeCount: number;
}

export const Scratchpad: React.FC<ScratchpadProps> = ({ onStrokeCountChange, strokeCount }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const color = '#a855f7'; // purple brandAccent
  const lineWidth = 3;
  const [tool, setTool] = useState<'pen' | 'eraser'>('pen');
  const [history, setHistory] = useState<string[]>([]);
  
  // Grid cell size for drawing density evaluation (10x10 cells)
  const [gridCells, setGridCells] = useState<boolean[][]>(
    Array(10).fill(null).map(() => Array(10).fill(false))
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    // Set drawing dimensions based on bounding rect
    const resizeCanvas = () => {
      const rect = canvas.parentElement?.getBoundingClientRect();
      canvas.width = (rect?.width || 500) * 2; // high DPI scaling
      canvas.height = 300 * 2;
      canvas.style.width = '100%';
      canvas.style.height = '300px';
      
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.scale(2, 2);
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        drawGrid(ctx, canvas.width / 2, canvas.height / 2);
      }
    };

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);
    
    return () => {
      window.removeEventListener('resize', resizeCanvas);
    };
  }, []);

  const drawGrid = (ctx: CanvasRenderingContext2D, w: number, h: number) => {
    // Draw subtle math grid background
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.03)';
    ctx.lineWidth = 1;
    
    const step = 20;
    for (let x = 0; x < w; x += step) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = 0; y < h; y += step) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }
  };

  const getCoordinates = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    
    const rect = canvas.getBoundingClientRect();
    
    let clientX, clientY;
    if ('touches' in e) {
      if (e.touches.length === 0) return { x: 0, y: 0 };
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = e.clientX;
      clientY = e.clientY;
    }
    
    return {
      x: clientX - rect.left,
      y: clientY - rect.top
    };
  };

  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    
    const { x, y } = getCoordinates(e);
    
    ctx.beginPath();
    ctx.moveTo(x, y);
    
    // Save state for undo
    saveState();
    setIsDrawing(true);
    
    // Update stroke metrics
    onStrokeCountChange(strokeCount + 1);
    markCellVisited(x, y);
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    e.preventDefault();
    
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    
    const { x, y } = getCoordinates(e);
    
    ctx.strokeStyle = tool === 'eraser' ? '#12121e' : color;
    ctx.lineWidth = tool === 'eraser' ? 24 : lineWidth;
    
    ctx.lineTo(x, y);
    ctx.stroke();
    
    markCellVisited(x, y);
  };

  const stopDrawing = () => {
    setIsDrawing(false);
  };

  const saveState = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    setHistory(prev => [...prev, canvas.toDataURL()]);
  };

  const undo = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx || history.length === 0) return;
    
    const prevStates = [...history];
    const prevStateData = prevStates.pop();
    setHistory(prevStates);
    
    const img = new Image();
    img.src = prevStateData || '';
    img.onload = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width / 2, canvas.height / 2);
      drawGrid(ctx, canvas.width / 2, canvas.height / 2);
      onStrokeCountChange(Math.max(0, strokeCount - 1));
      recalculateDensityFromCanvas();
    };
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawGrid(ctx, canvas.width / 2, canvas.height / 2);
    setHistory([]);
    onStrokeCountChange(0);
    setGridCells(Array(10).fill(null).map(() => Array(10).fill(false)));
  };

  const markCellVisited = (x: number, y: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const width = canvas.width / 2;
    const height = canvas.height / 2;
    
    const cellX = Math.min(Math.max(Math.floor((x / width) * 10), 0), 9);
    const cellY = Math.min(Math.max(Math.floor((y / height) * 10), 0), 9);
    
    setGridCells(prev => {
      if (prev[cellY][cellX]) return prev;
      const updated = prev.map(row => [...row]);
      updated[cellY][cellX] = true;
      return updated;
    });
  };

  const recalculateDensityFromCanvas = () => {
    // Basic resetting of cells - in simple canvas reset we clear cells.
    setGridCells(Array(10).fill(null).map(() => Array(10).fill(false)));
  };

  // Calculate drawing density (0 to 100)
  const densityCount = gridCells.flat().filter(Boolean).length;
  const spatialDensityPercent = Math.round((densityCount / 100) * 100);

  // Math calculation error risk analyzer
  let riskLevel = 'Low Risk';
  let riskColor = 'text-brandGreen';
  if (strokeCount === 0) {
    riskLevel = 'High Risk (No scratch work)';
    riskColor = 'text-brandRed font-semibold animate-pulse';
  } else if (strokeCount > 120 || spatialDensityPercent > 65) {
    riskLevel = 'High Risk (Chaotic layouts)';
    riskColor = 'text-brandRed font-semibold';
  } else if (strokeCount < 15) {
    riskLevel = 'Moderate Risk (Too simple)';
    riskColor = 'text-yellow-400';
  } else {
    riskLevel = 'Optimal (Structured math)';
    riskColor = 'text-brandGreen font-medium';
  }

  return (
    <div className="glass-panel rounded-2xl p-4 flex flex-col h-full">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <PenTool size={18} className="text-brandAccent" />
          <h3 className="font-semibold text-gray-200">Virtual Scratchpad</h3>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setTool('pen')}
            className={`p-1.5 rounded-lg border transition-colors ${
              tool === 'pen' ? 'bg-brandPrimary/20 border-brandPrimary text-white' : 'border-borderDark text-gray-400 hover:text-white'
            }`}
            title="Use Pen"
          >
            <PenTool size={15} />
          </button>
          <button
            onClick={() => setTool('eraser')}
            className={`p-1.5 rounded-lg border transition-colors ${
              tool === 'eraser' ? 'bg-brandPrimary/20 border-brandPrimary text-white' : 'border-borderDark text-gray-400 hover:text-white'
            }`}
            title="Use Eraser"
          >
            <Eraser size={15} />
          </button>
          <div className="h-4 w-px bg-borderDark mx-1" />
          <button
            onClick={undo}
            disabled={history.length === 0}
            className={`p-1.5 rounded-lg border border-borderDark text-gray-400 hover:text-white transition-colors disabled:opacity-40`}
            title="Undo"
          >
            <RotateCcw size={15} />
          </button>
          <button
            onClick={clearCanvas}
            className="p-1.5 rounded-lg border border-borderDark text-gray-400 hover:text-brandRed hover:border-brandRed/40 transition-colors"
            title="Clear Scratchpad"
          >
            <Trash2 size={15} />
          </button>
        </div>
      </div>

      {/* Drawing canvas */}
      <div className="relative border border-borderDark rounded-xl overflow-hidden bg-darkBg flex-grow mb-3">
        <canvas
          ref={canvasRef}
          onMouseDown={startDrawing}
          onMouseMove={draw}
          onMouseUp={stopDrawing}
          onMouseLeave={stopDrawing}
          onTouchStart={startDrawing}
          onTouchMove={draw}
          onTouchEnd={stopDrawing}
          className="scratchpad-canvas w-full h-full block bg-[#0e0e18]"
        />
        {strokeCount === 0 && (
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-gray-500 opacity-60">
            <Info size={28} className="mb-1 text-brandAccent" />
            <p className="text-xs">Solve questions here to evaluate arithmetic error risk.</p>
            <p className="text-[10px] mt-0.5">(Supports Mouse, Touch, & Pencil)</p>
          </div>
        )}
      </div>

      {/* Stroke telemetry */}
      <div className="grid grid-cols-3 gap-2 bg-[#121221] rounded-xl p-2.5 text-xs border border-borderDark">
        <div className="flex flex-col">
          <span className="text-gray-400">Stroke Count</span>
          <span className="font-bold text-gray-200 mt-0.5">{strokeCount}</span>
        </div>
        <div className="flex flex-col">
          <span className="text-gray-400">Canvas Density</span>
          <span className="font-bold text-gray-200 mt-0.5">{spatialDensityPercent}%</span>
        </div>
        <div className="flex flex-col">
          <div className="flex items-center gap-1">
            <span className="text-gray-400">Arithmetic Slip Risk</span>
            <div className="group relative">
              <HelpCircle size={11} className="text-gray-500 cursor-pointer" />
              <div className="pointer-events-none absolute bottom-full mb-1 left-1/2 -translate-x-1/2 w-44 bg-zinc-950 text-[10px] text-gray-300 p-2 rounded-lg shadow-xl border border-zinc-800 opacity-0 group-hover:opacity-100 transition-opacity z-20">
                Evaluating calculation organization. Doing all math mentally or crowded drawings increase NAT error risk.
              </div>
            </div>
          </div>
          <span className={`mt-0.5 ${riskColor}`}>{riskLevel}</span>
        </div>
      </div>
    </div>
  );
};
