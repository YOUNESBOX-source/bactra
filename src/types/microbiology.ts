export type PathogenGroup = 'gram_pos' | 'gram_neg' | 'anaerobe' | 'atypical';

export type CoverageLevel = 'first_line' | 'active' | 'variable' | 'resistant';

export type TargetSiteId =
  | 'cell_wall'
  | 'ribosome_30s'
  | 'ribosome_50s'
  | 'dna_nucleic'
  | 'folate'
  | 'membrane';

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
