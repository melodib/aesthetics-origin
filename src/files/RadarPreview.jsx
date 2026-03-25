import { useState } from "react";

// ─── DATA ────────────────────────────────────────────────────────
const SAMPLE_DATA = [
  {
    id: "quiet-luxury-dark-romantic",
    name: "Quiet Luxury Dark Romantic",
    summary: "Understated luxury meets dark romanticism — rich fabrics, muted palettes, and intellectual layering.",
    era: "2020s", status: "active",
    origins: {
      physical: { material: 0.9, environment: 0.2, technology: 0.1, biology: 0.6, function: 0.3 },
      systemic: { social_structure: 0.9, economic_system: 0.8, information_system: 0.2 },
      mind: { resistance: 0.7, nostalgia: 0.8, identity: 0.9, spirituality: 0.6, eros: 0.4, play: 0.1, escape: 0.5 }
    }
  },
  {
    id: "cyberpunk",
    name: "Cyberpunk",
    summary: "High tech, low life. Neon-lit, tech-augmented, and corporate-dystopian.",
    era: "1980s", status: "active",
    origins: {
      physical: { material: 0.5, environment: 0.1, technology: 0.9, biology: 0.4, function: 0.7 },
      systemic: { social_structure: 0.8, economic_system: 0.9, information_system: 0.8 },
      mind: { resistance: 0.9, nostalgia: 0.1, identity: 0.7, spirituality: 0.1, eros: 0.3, play: 0.2, escape: 0.8 }
    }
  },
  {
    id: "cottagecore",
    name: "Cottagecore",
    summary: "Idealized rural domesticity — linen, wildflowers, and handcraft.",
    era: "2018–2020", status: "active",
    origins: {
      physical: { material: 0.8, environment: 0.9, technology: 0.1, biology: 0.3, function: 0.7 },
      systemic: { social_structure: 0.2, economic_system: 0.4, information_system: 0.8 },
      mind: { resistance: 0.2, nostalgia: 0.9, identity: 0.8, spirituality: 0.3, eros: 0.2, play: 0.7, escape: 0.9 }
    }
  },
  {
    id: "vaporwave",
    name: "Vaporwave",
    summary: "Glitch art, 80s mall culture, and early 3D renders. An ironic take on consumerist failure.",
    era: "2010–2015", status: "dormant",
    origins: {
      physical: { material: 0.2, environment: 0.1, technology: 0.9, biology: 0.1, function: 0.1 },
      systemic: { social_structure: 0.2, economic_system: 0.9, information_system: 0.9 },
      mind: { resistance: 0.8, nostalgia: 0.9, identity: 0.3, spirituality: 0.1, eros: 0.2, play: 0.8, escape: 0.9 }
    }
  },
  {
    id: "sartorial-brutalism",
    name: "Sartorial Brutalism",
    summary: "Raw, exposed construction and heavy silhouettes. Concrete logic applied to clothing.",
    era: "2010s–present", status: "active",
    origins: {
      physical: { material: 0.9, environment: 0.5, technology: 0.4, biology: 0.2, function: 0.8 },
      systemic: { social_structure: 0.6, economic_system: 0.5, information_system: 0.4 },
      mind: { resistance: 0.7, nostalgia: 0.1, identity: 0.4, spirituality: 0.2, eros: 0.1, play: 0.1, escape: 0.1 }
    }
  },
  {
    id: "new-romantic",
    name: "New Romantic",
    summary: "Theatrical, dandyism, and gender fluidity. Performative excess influenced by historical silhouettes.",
    era: "1980s", status: "extinct",
    origins: {
      physical: { material: 0.9, environment: 0.2, technology: 0.3, biology: 0.6, function: 0.2 },
      systemic: { social_structure: 0.7, economic_system: 0.5, information_system: 0.6 },
      mind: { resistance: 0.7, nostalgia: 0.4, identity: 0.9, spirituality: 0.3, eros: 0.8, play: 0.9, escape: 0.6 }
    }
  }
];

// ─── RADAR CHART ─────────────────────────────────────────────────
const AXES = [
  { key: "material", layer: "physical", label: "MATL", color: "#10b981" },
  { key: "environment", layer: "physical", label: "ENV", color: "#10b981" },
  { key: "technology", layer: "physical", label: "TECH", color: "#10b981" },
  { key: "biology", layer: "physical", label: "BIO", color: "#10b981" },
  { key: "function", layer: "physical", label: "FUNC", color: "#10b981" },
  { key: "social_structure", layer: "systemic", label: "SOC", color: "#3b82f6" },
  { key: "economic_system", layer: "systemic", label: "ECON", color: "#3b82f6" },
  { key: "information_system", layer: "systemic", label: "INFO", color: "#3b82f6" },
  { key: "resistance", layer: "cognitive", label: "RESIST", color: "#a855f7" },
  { key: "nostalgia", layer: "cognitive", label: "NSTLG", color: "#a855f7" },
  { key: "identity", layer: "cognitive", label: "IDNT", color: "#a855f7" },
  { key: "spirituality", layer: "cognitive", label: "SPRT", color: "#a855f7" },
  { key: "eros", layer: "cognitive", label: "EROS", color: "#a855f7" },
  { key: "play", layer: "cognitive", label: "PLAY", color: "#a855f7" },
  { key: "escape", layer: "cognitive", label: "ESCP", color: "#a855f7" },
];

const RINGS = [0.25, 0.5, 0.75, 1.0];

const RadarChart = ({ aesthetic, size = 260 }) => {
  const cx = size / 2;
  const cy = size / 2;
  const r = size * 0.33;
  const labelR = r + 20;
  const count = AXES.length;

  const angle = (i) => (Math.PI * 2 * i) / count - Math.PI / 2;
  const pt = (i, v) => ({
    x: cx + Math.cos(angle(i)) * r * v,
    y: cy + Math.sin(angle(i)) * r * v,
  });

  const val = (axis) => {
    const layer = aesthetic.origins[axis.layer];
    return layer?.[axis.key] ?? 0;
  };

  const points = AXES.map((a, i) => pt(i, val(a)));
  const path = points.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`).join(" ") + " Z";

  const avg = (lk) => {
    const ax = AXES.filter((a) => a.layer === lk);
    return ax.reduce((s, a) => s + val(a), 0) / ax.length;
  };
  const pa = avg("physical"), sa = avg("systemic"), ma = avg("cognitive");
  const dom = pa >= sa && pa >= ma ? "#10b981" : sa >= ma ? "#3b82f6" : "#a855f7";

  return (
    <svg width={size} height={size + 16} viewBox={`0 0 ${size} ${size + 16}`} style={{ overflow: "visible" }}>
      {RINGS.map((ring) => (
        <polygon
          key={ring}
          points={AXES.map((_, i) => { const p = pt(i, ring); return `${p.x},${p.y}`; }).join(" ")}
          fill="none" stroke="#1a1a1a" strokeWidth={ring === 1 ? 0.8 : 0.4}
          strokeDasharray={ring === 1 ? "none" : "2 3"}
        />
      ))}
      {AXES.map((axis, i) => {
        const o = pt(i, 1);
        return <line key={axis.key} x1={cx} y1={cy} x2={o.x} y2={o.y} stroke={axis.color} strokeWidth={0.4} opacity={0.2} />;
      })}
      <path d={path} fill={dom} fillOpacity={0.08} stroke={dom} strokeWidth={1.5} strokeOpacity={0.5} />
      {points.map((p, i) => {
        const v = val(AXES[i]);
        if (v < 0.05) return null;
        return <circle key={AXES[i].key} cx={p.x} cy={p.y} r={v > 0.7 ? 3 : 1.5} fill={AXES[i].color} opacity={0.7} />;
      })}
      <circle cx={cx} cy={cy} r={1} fill="#333" />
      {AXES.map((axis, i) => {
        const a = angle(i);
        const lx = cx + Math.cos(a) * labelR;
        const ly = cy + Math.sin(a) * labelR;
        const anc = lx < cx - 5 ? "end" : lx > cx + 5 ? "start" : "middle";
        const v = val(axis);
        return (
          <text key={axis.key} x={lx} y={ly} textAnchor={anc} dominantBaseline="central"
            style={{ fontSize: "7.5px", fontFamily: "monospace", fill: v > 0.6 ? axis.color : "#333", fontWeight: v > 0.7 ? "bold" : "normal", letterSpacing: "0.5px" }}>
            {axis.label}
          </text>
        );
      })}
      <g transform={`translate(${cx - 58}, ${size + 8})`}>
        <circle cx={0} cy={0} r={2.5} fill="#10b981" opacity={0.5} />
        <text x={5} y={0} style={{ fontSize: "6.5px", fontFamily: "monospace", fill: "#444" }} dominantBaseline="central">PHYS</text>
        <circle cx={36} cy={0} r={2.5} fill="#3b82f6" opacity={0.5} />
        <text x={41} y={0} style={{ fontSize: "6.5px", fontFamily: "monospace", fill: "#444" }} dominantBaseline="central">SYST</text>
        <circle cx={72} cy={0} r={2.5} fill="#a855f7" opacity={0.5} />
        <text x={77} y={0} style={{ fontSize: "6.5px", fontFamily: "monospace", fill: "#444" }} dominantBaseline="central">MIND</text>
      </g>
    </svg>
  );
};

// ─── SIGNATURE BAR ───────────────────────────────────────────────
const SignatureBar = ({ aesthetic }) => {
  const avg = (layer) => {
    if (!layer) return 0;
    const vals = Object.values(layer);
    return (vals.reduce((a, b) => a + b, 0) / vals.length) * 100;
  };
  const p = avg(aesthetic.origins.physical);
  const s = avg(aesthetic.origins.systemic);
  const m = avg(aesthetic.origins.mind);
  const total = p + s + m;
  const w = (v) => (total > 0 ? (v / total) * 100 : 0);

  const note = () => {
    const max = Math.max(p, s, m);
    if (max === p) return "PRIMARY: PHYSICAL";
    if (max === s) return "PRIMARY: SYSTEMIC";
    return "PRIMARY: COGNITIVE";
  };

  return (
    <div style={{ width: "100%" }}>
      <div style={{ display: "flex", height: "4px", background: "#111", borderRadius: "2px", overflow: "hidden" }}>
        <div style={{ width: `${w(p)}%`, background: "#10b981" }} />
        <div style={{ width: `${w(s)}%`, background: "#3b82f6" }} />
        <div style={{ width: `${w(m)}%`, background: "#a855f7" }} />
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", marginTop: "6px", fontSize: "8px", fontFamily: "monospace", fontWeight: "bold" }}>
        <span style={{ color: "#10b981" }}>⬢ {Math.round(p)}%</span>
        <span style={{ color: "#3b82f6" }}>⌬ {Math.round(s)}%</span>
        <span style={{ color: "#a855f7" }}>✧ {Math.round(m)}%</span>
      </div>
      <div style={{ marginTop: "8px", padding: "4px 8px", background: "rgba(255,255,255,0.02)", borderLeft: "2px solid #222", fontSize: "7.5px", fontFamily: "monospace", color: "#555", letterSpacing: "0.5px" }}>
        DIAGNOSTIC // {note()}
      </div>
    </div>
  );
};

// ─── STATUS COLOR ────────────────────────────────────────────────
const statusColor = (s) => ({ active: "#10b981", emerging: "#3b82f6", dormant: "#f59e0b", extinct: "#ef4444" }[s] || "#555");

// ─── MAIN APP ────────────────────────────────────────────────────
export default function App() {
  const [selected, setSelected] = useState(SAMPLE_DATA[0]);

  return (
    <div style={{ background: "#050505", minHeight: "100vh", color: "#F5F5F7", padding: "40px", fontFamily: "Georgia, serif" }}>
      <header style={{ borderBottom: "1px solid #1a1a1a", paddingBottom: "24px", marginBottom: "40px" }}>
        <h1 style={{ fontSize: "2.4rem", fontStyle: "italic", margin: 0, letterSpacing: "-0.5px" }}>
          Atlas of Fashion Aesthetics
        </h1>
        <p style={{ fontFamily: "monospace", fontSize: "9px", color: "#333", marginTop: "8px", letterSpacing: "1.5px" }}>
          RADAR FINGERPRINT // ORIGIN SIGNATURE VIEWER
        </p>
      </header>

      {/* Specimen selector */}
      <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", marginBottom: "40px" }}>
        {SAMPLE_DATA.map((item) => (
          <button
            key={item.id}
            onClick={() => setSelected(item)}
            style={{
              background: selected.id === item.id ? "#111" : "transparent",
              border: `1px solid ${selected.id === item.id ? statusColor(item.status) : "#1a1a1a"}`,
              color: selected.id === item.id ? "#F5F5F7" : "#555",
              padding: "6px 14px", fontFamily: "monospace", fontSize: "10px",
              cursor: "pointer", letterSpacing: "0.5px", transition: "all 0.3s ease",
            }}
          >
            {item.name.toUpperCase()}
          </button>
        ))}
      </div>

      {/* Main specimen view */}
      <div style={{ display: "grid", gridTemplateColumns: "280px 1fr", gap: "60px", alignItems: "start" }}>
        {/* Radar */}
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
          <RadarChart aesthetic={selected} size={260} />
          <div style={{ marginTop: "16px", fontFamily: "monospace", fontSize: "7px", color: "#333", letterSpacing: "1px", textAlign: "center" }}>
            SPECIMEN #{SAMPLE_DATA.indexOf(selected) + 1} // ORIGIN FINGERPRINT
          </div>
        </div>

        {/* Details */}
        <div>
          <div style={{ display: "flex", alignItems: "baseline", gap: "16px" }}>
            <h2 style={{ fontSize: "2rem", fontWeight: "normal", margin: 0 }}>{selected.name}</h2>
            <span style={{ color: statusColor(selected.status), fontFamily: "monospace", fontSize: "9px" }}>
              ● {selected.status.toUpperCase()}
            </span>
          </div>

          <p style={{ opacity: 0.7, margin: "16px 0 24px", fontSize: "1.1rem", lineHeight: 1.5, maxWidth: "500px" }}>
            {selected.summary}
          </p>

          <div style={{ fontFamily: "monospace", fontSize: "9px", color: "#444", marginBottom: "24px", letterSpacing: "0.5px" }}>
            ERA: {selected.era.toUpperCase()}
          </div>

          <SignatureBar aesthetic={selected} />

          {/* Top origin tags */}
          <div style={{ marginTop: "24px" }}>
            <div style={{ fontFamily: "monospace", fontSize: "8px", color: "#333", marginBottom: "10px", letterSpacing: "1px" }}>
              DOMINANT ORIGIN TAGS
            </div>
            <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
              {(() => {
                const all = [];
                for (const [layer, tags] of Object.entries(selected.origins)) {
                  for (const [tag, val] of Object.entries(tags)) {
                    if (val >= 0.7) {
                      const c = layer === "physical" ? "#10b981" : layer === "systemic" ? "#3b82f6" : "#a855f7";
                      all.push({ tag, val, c });
                    }
                  }
                }
                all.sort((a, b) => b.val - a.val);
                return all.map(({ tag, val, c }) => (
                  <span key={tag} style={{
                    padding: "3px 8px", border: `1px solid ${c}33`, background: `${c}0a`,
                    color: c, fontFamily: "monospace", fontSize: "8px", letterSpacing: "0.5px",
                  }}>
                    {tag.replace("_", " ").toUpperCase()} {Math.round(val * 100)}%
                  </span>
                ));
              })()}
            </div>
          </div>
        </div>
      </div>

      {/* Comparison grid */}
      <div style={{ marginTop: "60px", borderTop: "1px solid #111", paddingTop: "40px" }}>
        <div style={{ fontFamily: "monospace", fontSize: "9px", color: "#333", marginBottom: "24px", letterSpacing: "1.5px" }}>
          ALL SPECIMENS // COMPARATIVE VIEW
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "32px" }}>
          {SAMPLE_DATA.map((item) => (
            <div
              key={item.id}
              onClick={() => setSelected(item)}
              style={{
                padding: "20px", cursor: "pointer", transition: "all 0.3s ease",
                borderLeft: selected.id === item.id ? `2px solid ${statusColor(item.status)}` : "2px solid transparent",
                background: selected.id === item.id ? "#0a0a0a" : "transparent",
              }}
            >
              <div style={{ display: "flex", justifyContent: "center", marginBottom: "16px" }}>
                <RadarChart aesthetic={item} size={160} showLabels={false} />
              </div>
              <h3 style={{ fontSize: "1rem", fontWeight: "normal", margin: "0 0 4px", textAlign: "center" }}>
                {item.name}
              </h3>
              <div style={{ textAlign: "center", fontFamily: "monospace", fontSize: "8px", color: statusColor(item.status) }}>
                {item.status.toUpperCase()} // {item.era.toUpperCase()}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
