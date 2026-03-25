import { useState, useEffect } from 'react';
import { useAesthetics } from './hooks/useAesthetics';
import { SignatureBar } from './components/SignatureBar';
import { AestheticMap } from './components/AestheticMap';
import { RadarChart } from './components/RadarChart';

const getStatusColor = (status: string) => {
  const colors: Record<string, string> = {
    active: '#10b981', emerging: '#3b82f6', dormant: '#f59e0b', extinct: '#ef4444'
  };
  return colors[status] || '#71717a';
};

const PLACEHOLDERS = [
  'SEARCH ">70 technology"',
  'SEARCH "active"',
  'SEARCH "Cyberpunk"',
  'SEARCH ">50 nostalgia"',
  'SEARCH "Ref_ID"',
  'SEARCH "emerging"'
];

const TAXONOMY_HELP = `
--- ATLAS NAVIGATION PROTOCOL ---

ATTRIBUTES (Use with >[value]):
• technology, biology, material, function
• resistance, nostalgia, identity, spirituality
• social_structure, economic_system, information_system

PHYLA:
• reductive, additive, deconstructive, synthetic, functional

EXAMPLES:
• ">70 technology" - High tech focus
• ">50 identity" - Strong self-expression
• "Phylum: Synthetic" - Filter by structure
`;

function App() {
  const { data, loading, error } = useAesthetics();
  const [activeFilter, setActiveFilter] = useState<string>('all');
  const [activePhylum, setActivePhylum] = useState<string>('all'); // NEW: Phylum State
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [comparisonIds, setComparisonIds] = useState<string[]>([]);
  const [chartMode, setChartMode] = useState<'species' | 'clinical'>('clinical');
  
  const [placeholder, setPlaceholder] = useState('');
  const [placeholderIndex, setPlaceholderIndex] = useState(0);
  const [charIndex, setCharIndex] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    const currentFullText = PLACEHOLDERS[placeholderIndex];
    const timeout = setTimeout(() => {
      if (!isDeleting && charIndex < currentFullText.length) {
        setPlaceholder(prev => prev + currentFullText[charIndex]);
        setCharIndex(prev => prev + 1);
      } else if (isDeleting && charIndex > 0) {
        setPlaceholder(prev => prev.slice(0, -1));
        setCharIndex(prev => prev - 1);
      } else if (!isDeleting && charIndex === currentFullText.length) {
        setTimeout(() => setIsDeleting(true), 2000);
      } else {
        setIsDeleting(false);
        setPlaceholderIndex((prev) => (prev + 1) % PLACEHOLDERS.length);
        setCharIndex(0);
      }
    }, isDeleting ? 50 : 100);

    return () => clearTimeout(timeout);
  }, [charIndex, isDeleting, placeholderIndex]);

  if (loading) return <div className="p-20 font-mono text-substrate animate-pulse uppercase tracking-[0.5em]">Scanning Biometric Database...</div>;
  if (error) return <div className="p-20 font-mono text-red-500 uppercase tracking-tighter text-center">System Error: {error}</div>;

  const triggerRandomSelection = () => {
    const randomIndex = Math.floor(Math.random() * data.length);
    setSearchQuery(data[randomIndex].id);
  };

  const toggleComparison = (id: string) => {
    setComparisonIds(prev => 
      prev.includes(id) 
        ? prev.filter(i => i !== id) 
        : prev.length < 2 ? [...prev, id] : [prev[1], id]
    );
  };

  const filteredData = data
    .filter(item => {
      const matchesStatus = activeFilter === 'all' || item.status === activeFilter;
      const matchesPhylum = activePhylum === 'all' || item.phylum === activePhylum; // NEW
      const lowerQuery = searchQuery.toLowerCase().trim();

      if (lowerQuery.startsWith('>')) {
        const match = lowerQuery.match(/>(\d+)\s+(\w+)/);
        if (match) {
          const threshold = parseInt(match[1]) / 100;
          const attr = match[2];
          
          // Using updated cognitive layer from your new JSON
          const val = 
            (item.origins.physical as any)[attr] || 
            (item.origins.systemic as any)[attr] || 
            (item.origins.cognitive as any)[attr] || 0;
            
          return matchesStatus && matchesPhylum && val >= threshold;
        }
      }
      return matchesStatus && matchesPhylum && 
        (item.name.toLowerCase().includes(lowerQuery) || item.id.toLowerCase().includes(lowerQuery));
    })
    .sort((a, b) => {
      const match = searchQuery.toLowerCase().match(/>\d+\s+(\w+)/);
      if (match) {
        const attr = match[1];
        const getVal = (s: any) => 
          (s.origins.physical as any)[attr] || 
          (s.origins.systemic as any)[attr] || 
          (s.origins.cognitive as any)[attr] || 0;
          
        return getVal(b) - getVal(a);
      }
      return 0;
    });

  const comparisonItems = data.filter(item => comparisonIds.includes(item.id));

  return (
    <div className="bg-background min-h-screen text-ghost font-sans selection:bg-substrate/30 pb-40">
      <div className="scanline fixed inset-0 z-50 pointer-events-none opacity-50" />

      <header className="p-10 border-b border-white/5 mb-10 z-20 bg-background/80 backdrop-blur-md sticky top-0">
        <div className="flex justify-between items-end mb-8">
            <h1 className="font-display text-6xl italic text-glow">Atlas of Fashion Aesthetics</h1>
            <div className="flex gap-4">
                <button onClick={() => setChartMode(chartMode === 'species' ? 'clinical' : 'species')}
                className="px-4 py-2 border border-intentional text-intentional font-mono text-[10px] font-bold hover:bg-intentional/10 uppercase tracking-widest transition-all">
                {chartMode === 'species' ? '⌬ Mode: Clinical' : '⬢ Mode: Species'}
                </button>
            </div>
        </div>
        
        <div className="flex flex-col gap-6">
          <div className="flex gap-6 items-center flex-wrap">
            <div className="flex items-center bg-surface border border-white/10 px-4 py-2 focus-within:border-substrate/50 transition-colors">
              <input
                type="text" 
                placeholder={placeholder}
                value={searchQuery} 
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-transparent border-none outline-none font-mono text-substrate w-80 text-sm placeholder:text-substrate/30"
              />
              
              <button 
                onClick={() => alert(TAXONOMY_HELP)}
                className="ml-4 text-white/20 hover:text-substrate font-mono text-lg transition-colors"
                title="Taxonomy Protocol"
              >
                ?
              </button>

              <button 
                onClick={triggerRandomSelection}
                className="ml-4 text-substrate/40 hover:text-substrate transition-colors font-mono text-[10px] border border-white/10 px-2 py-1 uppercase"
                title="Stochastic Selection"
              >
                🎲 Random
              </button>
              
              {searchQuery && (
                <button onClick={() => setSearchQuery('')} className="ml-2 text-white/20 hover:text-white font-mono text-[10px] uppercase">Clear</button>
              )}
            </div>

            {/* STATUS FILTERS */}
            <div className="flex gap-1 bg-black/40 p-1 border border-white/5 rounded-sm">
              {['all', 'active', 'emerging', 'dormant', 'extinct'].map(status => (
                <button 
                  key={status}
                  onClick={() => setActiveFilter(status)}
                  className={`px-4 py-1 font-mono text-[10px] uppercase transition-all ${activeFilter === status ? 'text-substrate bg-substrate/10 border border-substrate/20' : 'text-white/20 hover:text-white/50 border border-transparent'}`}
                >
                  {status}
                </button>
              ))}
            </div>

            <div className="font-mono text-[10px] text-white/30 uppercase tracking-[0.4em] border-l border-white/10 pl-8">
              {filteredData.length} Specimens Catalogued
            </div>
          </div>

          {/* NEW: PHYLUM NAVIGATION */}
          <div className="flex gap-2 flex-wrap border-t border-white/5 pt-4">
            {['all', 'reductive', 'additive', 'deconstructive', 'synthetic', 'functional'].map(p => (
              <button 
                key={p}
                onClick={() => setActivePhylum(p)}
                className={`px-3 py-1 font-mono text-[9px] uppercase transition-all tracking-tighter
                  ${activePhylum === p 
                    ? 'text-glow bg-white/5 border border-white/20' 
                    : 'text-white/30 hover:text-white/60 border border-transparent'}`}
              >
                {p === 'all' ? 'All Phyla' : `Phylum: ${p}`}
              </button>
            ))}
          </div>
        </div>
      </header>

      {/* COMPARISON HUD */}
      {comparisonItems.length > 0 && (
        <div className="fixed bottom-0 left-0 right-0 z-50 bg-surface/90 border-t border-substrate/30 p-4 backdrop-blur-xl">
            <div className="max-w-7xl mx-auto flex justify-between items-center">
                <div className="flex gap-8">
                    {comparisonItems.map(item => (
                        <div key={item.id} className="flex items-center gap-4 border-l-2 border-substrate pl-4">
                            <div>
                                <div className="text-[10px] font-mono text-substrate uppercase opacity-50">{item.id}</div>
                                <div className="font-display italic text-lg">{item.name}</div>
                            </div>
                        </div>
                    ))}
                </div>
                <div className="flex gap-4">
                    <button onClick={() => setComparisonIds([])} className="text-[10px] font-mono uppercase text-white/40 hover:text-white underline">Clear</button>
                    <button className="bg-substrate text-black font-mono text-[10px] px-6 py-2 uppercase font-bold tracking-widest hover:bg-substrate/80">Execute Deep Audit</button>
                </div>
            </div>
        </div>
      )}

      <section className="px-10 mb-20">
        <div className="border border-white/5 p-8 bg-surface/10 rounded-sm">
          <AestheticMap data={data} onSelect={(id) => setSearchQuery(id)} />
        </div>
      </section>

      <main className="px-10 grid gap-20">
        {filteredData.map((aesthetic) => (
          <div 
            key={aesthetic.id} 
            onClick={() => toggleComparison(aesthetic.id)}
            className={`specimen-card p-12 group flex gap-12 cursor-pointer transition-all border border-transparent hover:border-white/10 ${comparisonIds.includes(aesthetic.id) ? 'border-substrate/50 bg-substrate/2' : ''}`}
          >
            <div className="bg-black/90 p-6 border border-white/5 shadow-2xl backdrop-blur-3xl relative">
              <RadarChart aesthetic={aesthetic} size={280} mode={chartMode} />
              {comparisonIds.includes(aesthetic.id) && (
                <div className="absolute top-2 right-2 text-substrate font-mono text-[10px] animate-pulse">SELECTED</div>
              )}
            </div>

            <div className="flex-1 pt-4">
              <div className="flex justify-between items-start border-b border-white/5 pb-6 mb-8">
                <div>
                  <span className="font-mono text-[10px] text-substrate tracking-[0.5em] uppercase opacity-40 italic">
                    Specimen_Ref: {aesthetic.id} // {aesthetic.phylum?.toUpperCase()}
                  </span>
                  <h2 className="font-display text-6xl italic mt-3 group-hover:text-glow transition-all duration-700">{aesthetic.name}</h2>
                </div>
                <div className="font-mono text-[11px] text-right">
                  <div style={{ color: getStatusColor(aesthetic.status) }} className="tracking-[0.2em] font-bold">● {aesthetic.status.toUpperCase()}</div>
                  <div className="opacity-20 mt-2 italic tracking-tighter">ERA: {aesthetic.era}</div>
                </div>
              </div>

              <p className="font-display text-2xl opacity-70 leading-relaxed max-w-4xl italic mb-12">
                "{aesthetic.summary}"
              </p>
              
              <div className="max-w-md">
                <SignatureBar aesthetic={aesthetic} />
              </div>
            </div>
          </div>
        ))}
      </main>
    </div>
  );
}

export default App;