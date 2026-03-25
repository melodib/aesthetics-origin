import { useState } from 'react';
import type { Aesthetic } from '../types/aesthetic';

interface Props {
  data: Aesthetic[];
  onSelect: (id: string) => void;
}

const getStatusColor = (status: string) => {
  switch (status) {
    case 'active': return '#10b981';
    case 'emerging': return '#3b82f6';
    case 'dormant': return '#f59e0b';
    case 'extinct': return '#ef4444';
    default: return '#71717a';
  }
};

export const AestheticMap = ({ data, onSelect }: Props) => {
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  // Helper to get consistent 0-100 coordinates
  const getCoords = (item: Aesthetic) => {
    const avg = (layer: any) => {
        if (!layer) return 0;
      const vals = Object.values(layer) as number[];
      if (vals.length === 0) return 0;
      const sum = vals.reduce((a, b) => a + b, 0);
      return (sum / vals.length) * 100;
    };

    return {
      x: avg(item.origins.physical),
      y: 100 - avg(item.origins.systemic), // Y is 0 at top, 100 at bottom in CSS
      m: avg(item.origins.cognitive)
    };
  };

  return (
    <div style={{ 
      width: '100%', height: '600px', backgroundColor: '#050505', 
      border: '1px solid #222', position: 'relative', overflow: 'hidden',
      borderRadius: '12px', marginBottom: '40px'
    }}>
      {/* --- THE CONSTELLATION LAYER --- */}
      <svg style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', zIndex: 1 }}>
        {data.map(item => {
          if (!item.related) return null;
          const start = getCoords(item);
          
          return item.related.map(relId => {
            const target = data.find(d => d.id === relId);
            if (!target) return null;
            const end = getCoords(target);
            
            const isActive = hoveredId === item.id || hoveredId === relId;
            
            return (
              <line 
                key={`${item.id}-${relId}`}
                x1={`${start.x}%`} y1={`${start.y}%`}
                x2={`${end.x}%`} y2={`${end.y}%`}
                stroke={isActive ? '#10b981' : '#333'} 
                strokeWidth={isActive ? '1' : '0.5'}
                strokeDasharray={isActive ? 'none' : '4 4'}
                style={{ transition: 'all 0.3s ease', opacity: isActive ? 0.6 : 0.15 }}
              />
            );
          });
        })}
      </svg>

      {/* --- THE SPECIMEN NODES --- */}
      {data.map(item => {
        const { x, y, m } = getCoords(item);
        const isHovered = hoveredId === item.id;
        const color = getStatusColor(item.status);

        return (
          <div
            key={item.id}
            onMouseEnter={() => setHoveredId(item.id)}
            onMouseLeave={() => setHoveredId(null)}
            onClick={() => onSelect(item.id)}
            style={{
              position: 'absolute',
              left: `${x}%`,
              top: `${y}%`,
              width: isHovered ? '14px' : '8px',
              height: isHovered ? '14px' : '8px',
              backgroundColor: color,
              borderRadius: '50%',
              // This creates the "cognitive" glow
              boxShadow: `0 0 ${m / 4}px ${color}${isHovered ? '' : '66'}`,
              cursor: 'pointer',
              transform: 'translate(-50%, -50%)',
              transition: 'all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275)',
              zIndex: isHovered ? 100 : 10
            }}
          >
            {isHovered && (
              <div style={{
                position: 'absolute', bottom: '20px', left: '50%', transform: 'translateX(-50%)',
                backgroundColor: '#000', color: color, padding: '5px 12px',
                border: `1px solid ${color}`, borderRadius: '2px', fontSize: '0.7rem',
                fontFamily: 'monospace', whiteSpace: 'nowrap', zIndex: 200,
                boxShadow: '0 10px 20px rgba(0,0,0,0.5)'
              }}>
                {item.name.toUpperCase()}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};