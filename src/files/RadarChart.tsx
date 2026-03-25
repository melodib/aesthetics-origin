import { type Aesthetic } from '../types/aesthetic';

interface Props {
  aesthetic: Aesthetic;
  size?: number;
  showLabels?: boolean;
}

// All 15 origin tags in display order, grouped by layer
const AXES = [
  // Layer 1 — Physical (green)
  { key: 'material', layer: 'physical', label: 'MATL', color: '#10b981' },
  { key: 'environment', layer: 'physical', label: 'ENV', color: '#10b981' },
  { key: 'technology', layer: 'physical', label: 'TECH', color: '#10b981' },
  { key: 'biology', layer: 'physical', label: 'BIO', color: '#10b981' },
  { key: 'function', layer: 'physical', label: 'FUNC', color: '#10b981' },
  // Layer 2 — Systemic (blue)
  { key: 'social_structure', layer: 'systemic', label: 'SOC', color: '#3b82f6' },
  { key: 'economic_system', layer: 'systemic', label: 'ECON', color: '#3b82f6' },
  { key: 'information_system', layer: 'systemic', label: 'INFO', color: '#3b82f6' },
  // Layer 3 — Cognitive (purple)
  { key: 'resistance', layer: 'cognitive', label: 'RESIST', color: '#a855f7' },
  { key: 'nostalgia', layer: 'cognitive', label: 'NSTLG', color: '#a855f7' },
  { key: 'identity', layer: 'cognitive', label: 'IDNT', color: '#a855f7' },
  { key: 'spirituality', layer: 'cognitive', label: 'SPRT', color: '#a855f7' },
  { key: 'eros', layer: 'cognitive', label: 'EROS', color: '#a855f7' },
  { key: 'play', layer: 'cognitive', label: 'PLAY', color: '#a855f7' },
  { key: 'escape', layer: 'cognitive', label: 'ESCP', color: '#a855f7' },
] as const;

const RINGS = [0.25, 0.5, 0.75, 1.0];

export const RadarChart = ({ aesthetic, size = 280, showLabels = true }: Props) => {
  const cx = size / 2;
  const cy = size / 2;
  const radius = size * 0.34; // leave room for labels
  const labelOffset = radius + 18;
  const count = AXES.length;

  // Get the angle for each axis (starting from top, going clockwise)
  const getAngle = (i: number) => (Math.PI * 2 * i) / count - Math.PI / 2;

  // Get the x,y for a given axis index and value (0–1)
  const getPoint = (i: number, value: number) => {
    const angle = getAngle(i);
    return {
      x: cx + Math.cos(angle) * radius * value,
      y: cy + Math.sin(angle) * radius * value,
    };
  };

  // Build the data polygon path
  const getValue = (axis: typeof AXES[number]): number => {
    const layer = aesthetic.origins[axis.layer as keyof typeof aesthetic.origins];
    
    if (!layer) return 0;

    // FIX: Convert to 'unknown' first to bypass the strict overlap check,
    // then to Record<string, number> so we can access the axis.key.
    const layerData = (layer as unknown) as Record<string, number>;
    
    const val = layerData[axis.key];
    return typeof val === 'number' ? val : 0;
  };

  const dataPoints = AXES.map((axis, i) => getPoint(i, getValue(axis)));
  const dataPath = dataPoints.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ') + ' Z';

  // Determine dominant layer for fill color
  const layerAvg = (layerKey: string) => {
    const axes = AXES.filter(a => a.layer === layerKey);
    const sum = axes.reduce((acc, a) => acc + getValue(a), 0);
    return sum / axes.length;
  };

  const pAvg = layerAvg('physical');
  const sAvg = layerAvg('systemic');
  const mAvg = layerAvg('cognitive');
  const dominant = pAvg >= sAvg && pAvg >= mAvg ? '#10b981' : sAvg >= mAvg ? '#3b82f6' : '#a855f7';

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      style={{ overflow: 'visible' }}
    >
      {/* Background rings */}
      {RINGS.map((ring) => (
        <polygon
          key={ring}
          points={AXES.map((_, i) => {
            const p = getPoint(i, ring);
            return `${p.x},${p.y}`;
          }).join(' ')}
          fill="none"
          stroke="#222"
          strokeWidth={ring === 1 ? 1 : 0.5}
          strokeDasharray={ring === 1 ? 'none' : '2 3'}
        />
      ))}

      {/* Axis lines */}
      {AXES.map((axis, i) => {
        const outer = getPoint(i, 1);
        return (
          <line
            key={axis.key}
            x1={cx}
            y1={cy}
            x2={outer.x}
            y2={outer.y}
            stroke={axis.color}
            strokeWidth={0.5}
            opacity={0.25}
          />
        );
      })}

      {/* Data fill */}
      <path
        d={dataPath}
        fill={dominant}
        fillOpacity={0.1}
        stroke={dominant}
        strokeWidth={1.5}
        strokeOpacity={0.6}
      />

      {/* Data points */}
      {dataPoints.map((p, i) => {
        const value = getValue(AXES[i]);
        if (value < 0.05) return null;
        return (
          <circle
            key={AXES[i].key}
            cx={p.x}
            cy={p.y}
            r={value > 0.7 ? 3 : 2}
            fill={AXES[i].color}
            opacity={0.8}
          />
        );
      })}

      {/* Center dot */}
      <circle cx={cx} cy={cy} r={1.5} fill="#333" />

      {/* Labels */}
      {showLabels && AXES.map((axis, i) => {
        const angle = getAngle(i);
        const lx = cx + Math.cos(angle) * labelOffset;
        const ly = cy + Math.sin(angle) * labelOffset;

        // Adjust text anchor based on position
        const isLeft = lx < cx - 5;
        const isRight = lx > cx + 5;
        const anchor = isLeft ? 'end' : isRight ? 'start' : 'middle';

        const value = getValue(axis);

        return (
          <text
            key={axis.key}
            x={lx}
            y={ly}
            textAnchor={anchor}
            dominantBaseline="central"
            style={{
              fontSize: '8px',
              fontFamily: 'monospace',
              fill: value > 0.6 ? axis.color : '#444',
              fontWeight: value > 0.7 ? 'bold' : 'normal',
              letterSpacing: '0.5px',
            }}
          >
            {axis.label}
          </text>
        );
      })}

      {/* Layer legend — bottom */}
      <g transform={`translate(${cx - 70}, ${size - 8})`}>
        <circle cx={0} cy={0} r={3} fill="#10b981" opacity={0.6} />
        <text x={6} y={0} style={{ fontSize: '7px', fontFamily: 'monospace', fill: '#555' }} dominantBaseline="central">PHYS</text>
        <circle cx={40} cy={0} r={3} fill="#3b82f6" opacity={0.6} />
        <text x={46} y={0} style={{ fontSize: '7px', fontFamily: 'monospace', fill: '#555' }} dominantBaseline="central">SYST</text>
        <circle cx={80} cy={0} r={3} fill="#a855f7" opacity={0.6} />
        <text x={86} y={0} style={{ fontSize: '7px', fontFamily: 'monospace', fill: '#555' }} dominantBaseline="central">cognitive</text>
      </g>
    </svg>
  );
};

export default RadarChart;
