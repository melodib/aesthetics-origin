import { type Aesthetic } from '../types/aesthetic';

interface Props {
  aesthetic: Aesthetic;
  size?: number;
  mode: 'species' | 'clinical';
}

export const RadarChart = ({ aesthetic, size = 280, mode }: Props) => {
  const cx = size / 2;
  const cy = size / 2;
  const radius = size * 0.35;

  // Standardize the Mind layer access (handling potential mind/cognitive naming drift)
  const mindData = (aesthetic.origins as any).mind || (aesthetic.origins as any).cognitive;

  // --- 15 AXES CONFIG ---
  const CLINICAL_AXES = [
    { key: 'material', layer: 'physical', label: 'MATL', color: '#10b981' },
    { key: 'environment', layer: 'physical', label: 'ENV', color: '#10b981' },
    { key: 'technology', layer: 'physical', label: 'TECH', color: '#10b981' },
    { key: 'biology', layer: 'physical', label: 'BIO', color: '#10b981' },
    { key: 'function', layer: 'physical', label: 'FUNC', color: '#10b981' },
    { key: 'social_structure', layer: 'systemic', label: 'SOC', color: '#3b82f6' },
    { key: 'economic_system', layer: 'systemic', label: 'ECON', color: '#3b82f6' },
    { key: 'information_system', layer: 'systemic', label: 'INFO', color: '#3b82f6' },
    { key: 'resistance', layer: 'mind', label: 'RESIST', color: '#a855f7' },
    { key: 'nostalgia', layer: 'mind', label: 'NSTLG', color: '#a855f7' },
    { key: 'identity', layer: 'mind', label: 'IDNT', color: '#a855f7' },
    { key: 'spirituality', layer: 'mind', label: 'SPRT', color: '#a855f7' },
    { key: 'eros', layer: 'mind', label: 'EROS', color: '#a855f7' },
    { key: 'play', layer: 'mind', label: 'PLAY', color: '#a855f7' },
    { key: 'escape', layer: 'mind', label: 'ESCP', color: '#a855f7' },
  ];

  // --- 5 AXES CONFIG ---
  const SPECIES_AXES = [
    { 
      label: 'PHYSICAL', color: '#10b981', 
      value: (aesthetic.origins.physical.material + aesthetic.origins.physical.environment + aesthetic.origins.physical.function) / 3 
    },
    { 
      label: 'BIOLOGICAL', color: '#059669', 
      value: aesthetic.origins.physical.biology 
    },
    { 
      label: 'TECHNICAL', color: '#3b82f6', 
      value: (aesthetic.origins.physical.technology + aesthetic.origins.systemic.information_system) / 2 
    },
    { 
      label: 'SYSTEMIC', color: '#2563eb', 
      value: (aesthetic.origins.systemic.social_structure + aesthetic.origins.systemic.economic_system) / 2 
    },
    { 
      label: 'COGNITIVE', color: '#a855f7', 
      value: (mindData.eros + mindData.resistance + mindData.identity + mindData.nostalgia + mindData.spirituality) / 5 
    }
  ];

  const currentAxes = mode === 'clinical' ? CLINICAL_AXES : SPECIES_AXES;
  const count = currentAxes.length;

  const getPoint = (i: number, value: number) => {
    const angle = (Math.PI * 2 * i) / count - Math.PI / 2;
    return {
      x: cx + Math.cos(angle) * radius * value,
      y: cy + Math.sin(angle) * radius * value,
    };
  };

  // Safely extract the value based on mode
  const dataPoints = currentAxes.map((axis: any, i) => {
    let val = 0;
    if (mode === 'clinical') {
      const layer = (aesthetic.origins as any)[axis.layer];
      val = layer ? layer[axis.key] : 0;
    } else {
      val = axis.value;
    }
    return getPoint(i, val || 0);
  });

  const polygonPath = dataPoints.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ') + ' Z';

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ overflow: 'visible' }}>
      <defs>
        <linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#10b981" />
          <stop offset="50%" stopColor="#3b82f6" />
          <stop offset="100%" stopColor="#a855f7" />
        </linearGradient>
      </defs>

      {/* Background Rings */}
      {[0.25, 0.5, 0.75, 1].map(r => (
        <polygon 
          key={r}
          points={currentAxes.map((_, i) => {
            const p = getPoint(i, r);
            return `${p.x},${p.y}`;
          }).join(' ')}
          fill="none" 
          stroke="#222" 
          strokeWidth="0.5" 
          strokeDasharray={r === 1 ? "none" : "2 2"}
        />
      ))}

      {/* Axis Lines */}
      {currentAxes.map((_, i) => {
        const p = getPoint(i, 1);
        return (
          <line 
            key={i} x1={cx} y1={cy} x2={p.x} y2={p.y} 
            stroke="#1a1a1a" strokeWidth="1" 
          />
        );
      })}

      {/* Main Shape */}
      <path 
        d={polygonPath} 
        fill="url(#grad)" 
        fillOpacity="0.15" 
        stroke="url(#grad)" 
        strokeWidth="2"
        style={{ transition: 'all 0.5s ease-in-out' }} 
      />

      {/* Axis Labels */}
      {currentAxes.map((axis: any, i) => {
        const p = getPoint(i, 1.2);
        return (
          <text 
            key={i} x={p.x} y={p.y} 
            textAnchor="middle" 
            dominantBaseline="middle"
            style={{ 
              fontSize: mode === 'clinical' ? '7px' : '9px', 
              fill: axis.color, 
              fontFamily: 'monospace',
              fontWeight: 'bold'
            }}
          >
            {axis.label}
          </text>
        );
      })}
    </svg>
  );
};

export default RadarChart;