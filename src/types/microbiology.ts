export type PathogenGroup = 'gram_pos' | 'gram_neg' | 'anaerobe' | 'atypical';

export type CoverageLevel = 'first_line' | 'active' | 'variable' | 'resistant';

export type TargetSiteId =
  | 'cell_wall'
  | 'ribosome_30s'
  | 'ribosome_50s'
  | 'dna_nucleic'
  | 'folate'
  | 'membrane';

export type ResistanceVisualMode =
  | 'efflux'
  | 'beta_lactamase'
  | 'porin_loss'
  | 'target_mutation';

export interface Pathogen {
  id: string;
  name: string;
  shortName: string;
  group: PathogenGroup;
  morphology: string;
  clinicalNote: string;
  keyResistance: string;
}

export interface Antibiotic {
  id: string;
  name: string;
  drugClass: string;
  activity: 'Bactericidal' | 'Bacteriostatic';
  targetSite: TargetSiteId;
  targetLabel: string;
  mechanism: string;
  resistanceMechanisms: string[];
  defaultResistanceVisual: ResistanceVisualMode;
  eucastBreakpoint: string;
  clinicalPearls: string;
  adverseEffects: string;
  route: string;
  coverage: Record<string, CoverageLevel>;
}

export interface TargetSiteMeta {
  id: TargetSiteId;
  label: string;
  shortLabel: string;
  color: string;
  description: string;
  exampleClasses: string;
}

export interface EmpiricSyndrome {
  id: string;
  name: string;
  likelyPathogens: string[];
  firstLineAntibiotics: string[];
  note: string;
}

export interface ResistanceGene {
  gene: string;
  mechanism: string;
  visualMode: ResistanceVisualMode;
  organisms: string;
  drugsKnockedOut: string;
  drugsStillActive: string;
}

export interface AntifungalAgent {
  id: string;
  name: string;
  drugClass: string;
  target: string;
  mechanism: string;
  spectrum: Record<string, CoverageLevel>;
  pearls: string;
  toxicity: string;
}

export interface AntiviralAgent {
  id: string;
  name: string;
  drugClass: string;
  viruses: string;
  target: string;
  mechanism: string;
  resistance: string;
  pearls: string;
}

export interface QuizQuestion {
  id: string;
  vignette: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  relatedDrugId: string;
}
