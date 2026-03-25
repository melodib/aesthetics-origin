// Layer 1 — PHYSICAL (Hardware)
export interface PhysicalOrigins {
  material: number;
  environment: number;
  technology: number;
  biology: number;
  function: number;
}

// Layer 2 — SYSTEMIC (How it spreads)
export interface SystemicOrigins {
  social_structure: number;
  economic_system: number;
  information_system: number;
}

// Layer 3 — COGNITIVE (Software)
export interface CognitiveOrigins {
  resistance: number;
  nostalgia: number;
  identity: number;
  spirituality: number;
  eros: number; 
  play: number;
  escape: number;
}

export interface Aesthetic {
  id: string;
  name: string;
  summary: string;
  era: string;
  status: "active" | "dormant" | "emerging" | "extinct";
  
  // --- NEW TAXONOMY DATA ---
  // The primary biological branch
  phylum: "reductive" | "additive" | "deconstructive" | "synthetic" | "functional";
  // The secondary grouping (e.g., "ornamental", "digital")
  class: string;
  // The specific niche or "Family"
  order: string;
  // -------------------------

  origins: {
    physical: PhysicalOrigins;
    systemic: SystemicOrigins;
    cognitive: CognitiveOrigins; 
  };
  related?: string[];
  tags?: string[];
}