import { type Aesthetic } from '../types/aesthetic';

interface Props {
  aesthetic: Aesthetic;
}

export const SignatureBar = ({ aesthetic }: Props) => {
  const getAverage = (layer: any) => {
    if (!layer) return 0;
    const values = Object.values(layer) as number[];
    if (values.length === 0) return 0;
    const sum = values.reduce((acc, val) => acc + (val || 0), 0);
    // Returning raw average (0-1) for math, multiplying by 100 for display later
    return sum / values.length;
  };

  const p = getAverage(aesthetic.origins.physical);
  const s = getAverage(aesthetic.origins.systemic);
  // CLEANED: Direct access to cognitive now that JSON is updated
  const c = getAverage(aesthetic.origins.cognitive);

  const total = p + s + c;
  const getWidth = (w: number) => (total > 0 ? (w / total) * 100 : 0);

  const getCausalNote = () => {
    const max = Math.max(p, s, c);
    if (max === p) return "LAYER 1 — PHYSICAL (Hardware/Substrate)";
    if (max === s) return "LAYER 2 — SYSTEMIC (Distribution/Logics)";
    if (max === c) return "LAYER 3 — COGNITIVE (Symbolic/Narrative)";
    return "STABILIZED CAUSAL EQUILIBRIUM";
  };

  return (
    <div className="mt-5 w-full max-w-125">
      {/* The Three-Layer Unified Bar */}
      <div className="flex h-1.5 bg-[#1a1a1a] rounded-[3px] overflow-hidden">
        <div style={{ width: `${getWidth(p)}%` }} className="bg-substrate transition-all duration-700 ease-in-out" />
        <div style={{ width: `${getWidth(s)}%` }} className="bg-structural transition-all duration-700 ease-in-out" />
        <div style={{ width: `${getWidth(c)}%` }} className="bg-intentional transition-all duration-700 ease-in-out" />
      </div>
      
      {/* Framework Readout */}
      <div className="flex justify-between mt-3 font-mono text-[10px] font-bold uppercase tracking-wider">
        <span className="text-substrate">⬢ PHYSICAL: {Math.round(p * 100)}%</span>
        <span className="text-structural">⌬ SYSTEMIC: {Math.round(s * 100)}%</span>
        <span className="text-intentional">✧ COGNITIVE: {Math.round(c * 100)}%</span>
      </div>

      {/* Causal Diagnostic Note */}
      <div className="mt-4 py-2 px-3 bg-white/5 border-l-2 border-[#333] font-mono text-[9px] text-[#888] tracking-widest uppercase">
        ORIGIN ANALYSIS // {getCausalNote()}
      </div>
    </div>
  );
};

export default SignatureBar;