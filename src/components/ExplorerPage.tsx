import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Box,
  Bug,
  Grid3X3,
  Pill,
  Printer,
  Search,
  ShieldAlert,
  Sparkles,
  Square,
} from 'lucide-react';
import {
  ANTIBIOTICS,
  EMPIRIC_SYNDROMES,
  PATHOGENS,
  TARGET_SITES,
} from '../data/antibiotics';
import type {
  CoverageLevel,
  PathogenGroup,
  TargetSiteId,
} from '../types/microbiology';
import { BactraLogo } from './BactraLogo';
import { BacterialCell2D } from './BacterialCell2D';
import { BacterialCell3D } from './BacterialCell3D';

export type ExplorerTab = 'antibiotic' | 'pathogen' | 'matrix';

interface ExplorerPageProps {
  initialTab?: ExplorerTab;
  initialAntibioticId?: string;
  initialPathogenId?: string;
  initialView3D?: boolean;
  onBackToLanding: () => void;
}

const COVERAGE_META: Record<
  CoverageLevel,
  { label: string; short: string; color: string; bg: string }
> = {
  first_line: {
    label: 'First-line / preferred',
    short: '1st',
    color: '#22D3EE',
    bg: 'rgba(34, 211, 238, 0.16)',
  },
  active: {
    label: 'Reliable activity',
    short: '✓',
    color: '#34D399',
    bg: 'rgba(52, 211, 153, 0.14)',
  },
  variable: {
    label: 'Variable / resistance common',
    short: '±',
    color: '#FBBF24',
    bg: 'rgba(251, 191, 36, 0.14)',
  },
  resistant: {
    label: 'No reliable coverage',
    short: '—',
    color: '#64748B',
    bg: 'rgba(100, 116, 139, 0.08)',
  },
};

const GROUP_LABELS: Record<PathogenGroup, { name: string; color: string }> = {
  gram_pos: { name: 'Gram-positive', color: 'var(--gram-pos)' },
  gram_neg: { name: 'Gram-negative', color: 'var(--gram-neg)' },
  anaerobe: { name: 'Anaerobes', color: 'var(--anaerobe)' },
  atypical: { name: 'Atypicals', color: 'var(--atypical)' },
};

export function ExplorerPage({
  initialTab = 'antibiotic',
  initialAntibioticId = 'meropenem',
  initialPathogenId = 'mrsa',
  initialView3D = true,
  onBackToLanding,
}: ExplorerPageProps) {
  const [tab, setTab] = useState<ExplorerTab>(initialTab);
  const [selectedAntibioticId, setSelectedAntibioticId] = useState<string>(initialAntibioticId);
  const [selectedPathogenId, setSelectedPathogenId] = useState<string>(initialPathogenId);
  const [viewMode, setViewMode] = useState<'3d' | '2d'>(initialView3D ? '3d' : '2d');
  const [gramEnvelope, setGramEnvelope] = useState<'gram_pos' | 'gram_neg'>('gram_neg');
  const [searchQuery, setSearchQuery] = useState('');

  const selectedAntibiotic = useMemo(
    () => ANTIBIOTICS.find((a) => a.id === selectedAntibioticId) ?? ANTIBIOTICS[0],
    [selectedAntibioticId]
  );

  const selectedPathogen = useMemo(
    () => PATHOGENS.find((p) => p.id === selectedPathogenId) ?? PATHOGENS[0],
    [selectedPathogenId]
  );

  const filteredAntibiotics = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return ANTIBIOTICS;
    return ANTIBIOTICS.filter(
      (a) =>
        a.name.toLowerCase().includes(q) ||
        a.drugClass.toLowerCase().includes(q) ||
        a.targetLabel.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  const filteredPathogens = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return PATHOGENS;
    return PATHOGENS.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.shortName.toLowerCase().includes(q) ||
        p.morphology.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  const rankedAntibioticsForPathogen = useMemo(() => {
    const order: Record<CoverageLevel, number> = {
      first_line: 0,
      active: 1,
      variable: 2,
      resistant: 3,
    };
    return [...ANTIBIOTICS].sort(
      (a, b) =>
        order[a.coverage[selectedPathogen.id] ?? 'resistant'] -
        order[b.coverage[selectedPathogen.id] ?? 'resistant']
    );
  }, [selectedPathogen.id]);

  const selectAntibioticAndInspect = (id: string) => {
    const found = ANTIBIOTICS.find((a) => a.id === id);
    if (!found) return;
    setSelectedAntibioticId(id);
    // Auto-select the most relevant Gram envelope for visual clarity
    const coversGramNeg =
      found.coverage.e_coli === 'first_line' ||
      found.coverage.pseudomonas === 'first_line' ||
      found.coverage.klebsiella === 'first_line';
    setGramEnvelope(coversGramNeg ? 'gram_neg' : 'gram_pos');
    setTab('antibiotic');
  };

  const handleSelect2DTarget = (target: TargetSiteId) => {
    const matching = ANTIBIOTICS.find((a) => a.targetSite === target);
    if (matching) {
      setSelectedAntibioticId(matching.id);
    }
  };

  const targetMeta = TARGET_SITES[selectedAntibiotic.targetSite];

  return (
    <div className="min-h-screen" style={{ backgroundColor: 'var(--bg)', color: 'var(--ink)' }}>
      {/* Top Bar */}
      <header
        className="sticky top-0 z-30 border-b backdrop-blur-md no-print"
        style={{
          backgroundColor: 'rgba(8, 11, 17, 0.9)',
          borderColor: 'var(--line)',
        }}
      >
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-6 py-3.5">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={onBackToLanding}
              className="cursor-pointer flex items-center gap-2.5"
              aria-label="Back to Bactra home"
            >
              <BactraLogo className="h-7 w-7 shrink-0" />
              <span className="font-display text-lg font-bold">Bactra</span>
            </button>

            <span className="hidden h-4 w-px sm:inline-block" style={{ backgroundColor: 'var(--line-strong)' }} />

            <button
              type="button"
              onClick={onBackToLanding}
              className="cursor-pointer hidden items-center gap-1 text-xs font-medium sm:inline-flex"
              style={{ color: 'var(--ink-3)' }}
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Overview
            </button>
          </div>

          {/* Mode Tabs */}
          <div
            className="inline-flex rounded-full border p-1 text-xs"
            style={{
              backgroundColor: 'var(--surface)',
              borderColor: 'var(--line)',
            }}
          >
            <button
              type="button"
              onClick={() => setTab('antibiotic')}
              className="cursor-pointer inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 font-semibold"
              style={{
                backgroundColor: tab === 'antibiotic' ? 'var(--cyan)' : 'transparent',
                color: tab === 'antibiotic' ? '#061018' : 'var(--ink-2)',
              }}
            >
              <Pill className="h-3.5 w-3.5" />
              By antibiotic
            </button>
            <button
              type="button"
              onClick={() => setTab('pathogen')}
              className="cursor-pointer inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 font-semibold"
              style={{
                backgroundColor: tab === 'pathogen' ? 'var(--cyan)' : 'transparent',
                color: tab === 'pathogen' ? '#061018' : 'var(--ink-2)',
              }}
            >
              <Bug className="h-3.5 w-3.5" />
              By pathogen
            </button>
            <button
              type="button"
              onClick={() => setTab('matrix')}
              className="cursor-pointer inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 font-semibold"
              style={{
                backgroundColor: tab === 'matrix' ? 'var(--cyan)' : 'transparent',
                color: tab === 'matrix' ? '#061018' : 'var(--ink-2)',
              }}
            >
              <Grid3X3 className="h-3.5 w-3.5" />
              Full matrix
            </button>
          </div>

          <button
            type="button"
            onClick={() => window.print()}
            className="bx-btn-ghost text-xs"
            style={{ padding: '0.45rem 0.9rem' }}
          >
            <Printer className="h-3.5 w-3.5" />
            Print sheet
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-6 py-8">
        {/* TAB 1: BY ANTIBIOTIC + 3D/2D TARGET MECHANISM VIEWER */}
        {tab === 'antibiotic' && (
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            {/* Left Selector Sidebar */}
            <aside className="lg:col-span-4 xl:col-span-3 no-print">
              <div className="relative">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2"
                  style={{ color: 'var(--ink-3)' }}
                />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Filter antibiotics or classes…"
                  className="w-full rounded-lg border py-2 pl-9 pr-3 text-sm"
                  style={{
                    backgroundColor: 'var(--surface)',
                    borderColor: 'var(--line-strong)',
                    color: 'var(--ink)',
                  }}
                />
              </div>

              <div
                className="mt-3 max-h-[680px] overflow-y-auto rounded-xl border divide-y"
                style={{
                  backgroundColor: 'var(--surface)',
                  borderColor: 'var(--line)',
                }}
              >
                {filteredAntibiotics.map((abx) => {
                  const active = abx.id === selectedAntibiotic.id;
                  const tColor = TARGET_SITES[abx.targetSite].color;
                  return (
                    <button
                      key={abx.id}
                      type="button"
                      onClick={() => selectAntibioticAndInspect(abx.id)}
                      className="cursor-pointer flex w-full items-start justify-between gap-2 px-4 py-3 text-left"
                      style={{
                        borderColor: 'var(--line)',
                        backgroundColor: active ? 'var(--surface-2)' : 'transparent',
                      }}
                    >
                      <div>
                        <div
                          className="text-sm font-semibold"
                          style={{ color: active ? 'var(--cyan)' : 'var(--ink)' }}
                        >
                          {abx.name}
                        </div>
                        <div className="mt-0.5 text-xs" style={{ color: 'var(--ink-3)' }}>
                          {abx.drugClass}
                        </div>
                      </div>
                      <span
                        className="mt-1 h-2 w-2 shrink-0 rounded-full"
                        style={{ backgroundColor: tColor }}
                        title={TARGET_SITES[abx.targetSite].shortLabel}
                      />
                    </button>
                  );
                })}
              </div>
            </aside>

            {/* Right Main Antibiotic Profile + 3D/2D Target Viewer */}
            <div className="space-y-8 lg:col-span-8 xl:col-span-9">
              {/* Monograph Header */}
              <div
                className="flex flex-wrap items-end justify-between gap-4 border-b pb-5"
                style={{ borderColor: 'var(--line)' }}
              >
                <div>
                  <div className="flex flex-wrap items-center gap-3">
                    <h1 className="font-display text-3xl font-bold sm:text-4xl">
                      {selectedAntibiotic.name}
                    </h1>
                    <span
                      className="rounded-full px-3 py-0.5 font-mono text-xs font-semibold"
                      style={{
                        backgroundColor:
                          selectedAntibiotic.activity === 'Bactericidal'
                            ? 'var(--cyan-soft)'
                            : 'var(--anaerobe-soft)',
                        color:
                          selectedAntibiotic.activity === 'Bactericidal'
                            ? 'var(--cyan)'
                            : 'var(--anaerobe)',
                      }}
                    >
                      {selectedAntibiotic.activity}
                    </span>
                  </div>
                  <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm" style={{ color: 'var(--ink-2)' }}>
                    <span>{selectedAntibiotic.drugClass}</span>
                    <span className="font-mono text-xs" style={{ color: 'var(--ink-3)' }}>
                      Route: {selectedAntibiotic.route}
                    </span>
                  </div>
                </div>

                {/* 2D / 3D Mode Switch */}
                <div
                  className="inline-flex rounded-full border p-1 text-xs no-print"
                  style={{
                    backgroundColor: 'var(--surface)',
                    borderColor: 'var(--line-strong)',
                  }}
                >
                  <button
                    type="button"
                    onClick={() => setViewMode('3d')}
                    className="cursor-pointer inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-semibold"
                    style={{
                      backgroundColor: viewMode === '3d' ? 'var(--cyan)' : 'transparent',
                      color: viewMode === '3d' ? '#061018' : 'var(--ink-2)',
                    }}
                  >
                    <Box className="h-3.5 w-3.5" />
                    3D target
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode('2d')}
                    className="cursor-pointer inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-semibold"
                    style={{
                      backgroundColor: viewMode === '2d' ? 'var(--cyan)' : 'transparent',
                      color: viewMode === '2d' ? '#061018' : 'var(--ink-2)',
                    }}
                  >
                    <Square className="h-3.5 w-3.5" />
                    2D schematic
                  </button>
                </div>
              </div>

              {/* 3D or 2D Bacterial Target Stage */}
              <div>
                {viewMode === '3d' ? (
                  <BacterialCell3D
                    activeTarget={selectedAntibiotic.targetSite}
                    gramType={gramEnvelope}
                    onGramTypeChange={setGramEnvelope}
                    height={360}
                  />
                ) : (
                  <BacterialCell2D
                    activeTarget={selectedAntibiotic.targetSite}
                    gramType={gramEnvelope}
                    onGramTypeChange={setGramEnvelope}
                    onSelectTarget={handleSelect2DTarget}
                  />
                )}
              </div>

              {/* Mechanism, Resistance, Pearls & Adverse Effects */}
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <div
                  className="rounded-xl border p-5"
                  style={{
                    backgroundColor: 'var(--surface)',
                    borderColor: 'var(--line)',
                  }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="font-display text-lg font-semibold">Mechanism of action</h2>
                    <span
                      className="font-mono text-xs font-medium"
                      style={{ color: targetMeta.color }}
                    >
                      {selectedAntibiotic.targetLabel}
                    </span>
                  </div>
                  <p className="mt-2.5 text-sm leading-relaxed" style={{ color: 'var(--ink-2)' }}>
                    {selectedAntibiotic.mechanism}
                  </p>

                  <div className="mt-5 border-t pt-4" style={{ borderColor: 'var(--line)' }}>
                    <div className="flex items-center gap-2 text-xs font-semibold" style={{ color: 'var(--cyan)' }}>
                      <Sparkles className="h-3.5 w-3.5" />
                      Clinical exam pearl
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed" style={{ color: 'var(--ink-2)' }}>
                      {selectedAntibiotic.clinicalPearls}
                    </p>
                  </div>
                </div>

                <div
                  className="rounded-xl border p-5"
                  style={{
                    backgroundColor: 'var(--surface)',
                    borderColor: 'var(--line)',
                  }}
                >
                  <div className="flex items-center gap-2">
                    <ShieldAlert className="h-4 w-4" style={{ color: 'var(--gram-neg)' }} />
                    <h2 className="font-display text-lg font-semibold">Key resistance mechanisms</h2>
                  </div>
                  <ul className="mt-3 space-y-2 text-sm" style={{ color: 'var(--ink-2)' }}>
                    {selectedAntibiotic.resistanceMechanisms.map((r, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span className="font-mono text-xs" style={{ color: 'var(--gram-neg)' }}>
                          0{i + 1}
                        </span>
                        <span>{r}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-5 border-t pt-4" style={{ borderColor: 'var(--line)' }}>
                    <div className="flex items-center gap-2 text-xs font-semibold" style={{ color: 'var(--anaerobe)' }}>
                      <AlertTriangle className="h-3.5 w-3.5" />
                      Major adverse effects
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed" style={{ color: 'var(--ink-2)' }}>
                      {selectedAntibiotic.adverseEffects}
                    </p>
                  </div>
                </div>
              </div>

              {/* Coverage Breakdown by Pathogen Group */}
              <div
                className="rounded-xl border p-5"
                style={{
                  backgroundColor: 'var(--surface)',
                  borderColor: 'var(--line)',
                }}
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="font-display text-xl font-semibold">Antimicrobial spectrum</h2>
                  <div className="flex flex-wrap gap-3 text-xs">
                    {(['first_line', 'active', 'variable', 'resistant'] as CoverageLevel[]).map(
                      (lvl) => (
                        <span
                          key={lvl}
                          className="inline-flex items-center gap-1.5"
                          style={{ color: COVERAGE_META[lvl].color }}
                        >
                          <span className="font-mono font-semibold">{COVERAGE_META[lvl].short}</span>
                          <span style={{ color: 'var(--ink-3)' }}>{COVERAGE_META[lvl].label}</span>
                        </span>
                      )
                    )}
                  </div>
                </div>

                <div className="mt-5 grid grid-cols-1 gap-6 md:grid-cols-2">
                  {(['gram_pos', 'gram_neg', 'anaerobe', 'atypical'] as PathogenGroup[]).map(
                    (grp) => {
                      const organisms = PATHOGENS.filter((p) => p.group === grp);
                      return (
                        <div key={grp}>
                          <div
                            className="mb-2.5 text-xs font-semibold"
                            style={{ color: GROUP_LABELS[grp].color }}
                          >
                            {GROUP_LABELS[grp].name}
                          </div>
                          <div className="space-y-1.5">
                            {organisms.map((org) => {
                              const level = selectedAntibiotic.coverage[org.id] ?? 'resistant';
                              const cMeta = COVERAGE_META[level];
                              return (
                                <button
                                  key={org.id}
                                  type="button"
                                  onClick={() => {
                                    setSelectedPathogenId(org.id);
                                    setTab('pathogen');
                                  }}
                                  className="cursor-pointer flex w-full items-center justify-between rounded-lg border px-3 py-2 text-left text-xs hover:border-slate-500"
                                  style={{
                                    borderColor: 'var(--line)',
                                    backgroundColor: 'var(--bg)',
                                  }}
                                >
                                  <span className="font-medium" style={{ color: 'var(--ink)' }}>
                                    {org.name}
                                  </span>
                                  <span
                                    className="rounded-md px-2 py-0.5 font-mono text-[11px] font-semibold"
                                    style={{
                                      backgroundColor: cMeta.bg,
                                      color: cMeta.color,
                                    }}
                                  >
                                    {cMeta.short}
                                  </span>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      );
                    }
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: BY PATHOGEN & EMPIRIC MATCHER */}
        {tab === 'pathogen' && (
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            {/* Pathogen Sidebar */}
            <aside className="lg:col-span-4 xl:col-span-3 no-print">
              <div className="relative">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2"
                  style={{ color: 'var(--ink-3)' }}
                />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Filter pathogens…"
                  className="w-full rounded-lg border py-2 pl-9 pr-3 text-sm"
                  style={{
                    backgroundColor: 'var(--surface)',
                    borderColor: 'var(--line-strong)',
                    color: 'var(--ink)',
                  }}
                />
              </div>

              <div
                className="mt-3 max-h-[680px] overflow-y-auto rounded-xl border divide-y"
                style={{
                  backgroundColor: 'var(--surface)',
                  borderColor: 'var(--line)',
                }}
              >
                {filteredPathogens.map((org) => {
                  const active = org.id === selectedPathogen.id;
                  const gColor = GROUP_LABELS[org.group].color;
                  return (
                    <button
                      key={org.id}
                      type="button"
                      onClick={() => setSelectedPathogenId(org.id)}
                      className="cursor-pointer flex w-full items-start justify-between gap-2 px-4 py-3 text-left"
                      style={{
                        borderColor: 'var(--line)',
                        backgroundColor: active ? 'var(--surface-2)' : 'transparent',
                      }}
                    >
                      <div>
                        <div
                          className="text-sm font-semibold"
                          style={{ color: active ? 'var(--cyan)' : 'var(--ink)' }}
                        >
                          {org.shortName}
                        </div>
                        <div className="mt-0.5 text-xs" style={{ color: 'var(--ink-3)' }}>
                          {org.morphology}
                        </div>
                      </div>
                      <span
                        className="mt-1 h-2 w-2 shrink-0 rounded-full"
                        style={{ backgroundColor: gColor }}
                      />
                    </button>
                  );
                })}
              </div>
            </aside>

            {/* Ranked Antibiotic Recommendations for Selected Pathogen */}
            <div className="space-y-6 lg:col-span-8 xl:col-span-9">
              <div
                className="rounded-xl border p-6"
                style={{
                  backgroundColor: 'var(--surface)',
                  borderColor: 'var(--line)',
                }}
              >
                <div className="flex flex-wrap items-center gap-3">
                  <h1 className="font-display text-3xl font-bold">{selectedPathogen.name}</h1>
                  <span
                    className="rounded-full px-3 py-0.5 text-xs font-semibold"
                    style={{
                      backgroundColor: 'var(--surface-2)',
                      color: GROUP_LABELS[selectedPathogen.group].color,
                    }}
                  >
                    {selectedPathogen.morphology}
                  </span>
                </div>

                <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div>
                    <div className="text-xs font-semibold" style={{ color: 'var(--ink-3)' }}>
                      Clinical syndromes
                    </div>
                    <p className="mt-1 text-sm" style={{ color: 'var(--ink-2)' }}>
                      {selectedPathogen.clinicalNote}
                    </p>
                  </div>
                  <div>
                    <div className="text-xs font-semibold" style={{ color: 'var(--gram-neg)' }}>
                      Key resistance threat
                    </div>
                    <p className="mt-1 text-sm" style={{ color: 'var(--ink-2)' }}>
                      {selectedPathogen.keyResistance}
                    </p>
                  </div>
                </div>
              </div>

              {/* Ranked Antibiotics Table */}
              <div
                className="overflow-hidden rounded-xl border"
                style={{
                  backgroundColor: 'var(--surface)',
                  borderColor: 'var(--line)',
                }}
              >
                <div
                  className="border-b px-5 py-3.5 text-sm font-semibold"
                  style={{ borderColor: 'var(--line)' }}
                >
                  Antibiotic activity against {selectedPathogen.shortName} (click any drug for 3D
                  target)
                </div>

                <div className="divide-y" style={{ borderColor: 'var(--line)' }}>
                  {rankedAntibioticsForPathogen.map((abx) => {
                    const level = abx.coverage[selectedPathogen.id] ?? 'resistant';
                    const cMeta = COVERAGE_META[level];
                    return (
                      <button
                        key={abx.id}
                        type="button"
                        onClick={() => selectAntibioticAndInspect(abx.id)}
                        className="cursor-pointer flex w-full flex-wrap items-center justify-between gap-3 px-5 py-3.5 text-left hover:bg-white/[0.03]"
                        style={{ borderColor: 'var(--line)' }}
                      >
                        <div>
                          <div className="text-sm font-semibold" style={{ color: 'var(--ink)' }}>
                            {abx.name}
                          </div>
                          <div className="text-xs" style={{ color: 'var(--ink-3)' }}>
                            {abx.drugClass} — {abx.targetLabel}
                          </div>
                        </div>

                        <div className="flex items-center gap-3">
                          <span className="font-mono text-xs" style={{ color: 'var(--ink-3)' }}>
                            {abx.route}
                          </span>
                          <span
                            className="rounded-md px-2.5 py-1 font-mono text-xs font-semibold"
                            style={{
                              backgroundColor: cMeta.bg,
                              color: cMeta.color,
                            }}
                          >
                            {cMeta.label}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Empiric Syndrome Quick-Reference */}
              <div
                className="rounded-xl border p-5"
                style={{
                  backgroundColor: 'var(--surface)',
                  borderColor: 'var(--line)',
                }}
              >
                <h2 className="font-display text-lg font-semibold">Empiric syndrome cheat sheet</h2>
                <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2">
                  {EMPIRIC_SYNDROMES.map((syn) => (
                    <div
                      key={syn.id}
                      className="rounded-lg border p-3.5"
                      style={{
                        backgroundColor: 'var(--bg)',
                        borderColor: 'var(--line)',
                      }}
                    >
                      <div className="text-sm font-semibold">{syn.name}</div>
                      <p className="mt-1 text-xs leading-relaxed" style={{ color: 'var(--ink-2)' }}>
                        {syn.note}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: FULL 16x14 INTERACTIVE COVERAGE HEATMAP MATRIX */}
        {tab === 'matrix' && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h1 className="font-display text-3xl font-bold">
                  Full antibiotic spectrum matrix
                </h1>
                <p className="mt-1 text-sm" style={{ color: 'var(--ink-2)' }}>
                  Click any antibiotic row or cell to jump straight into its 3D target mechanism and
                  resistance breakdown.
                </p>
              </div>
              <div className="flex flex-wrap gap-4 text-xs">
                {(['first_line', 'active', 'variable', 'resistant'] as CoverageLevel[]).map(
                  (lvl) => (
                    <span key={lvl} className="inline-flex items-center gap-1.5">
                      <span
                        className="rounded px-1.5 py-0.5 font-mono font-semibold"
                        style={{
                          backgroundColor: COVERAGE_META[lvl].bg,
                          color: COVERAGE_META[lvl].color,
                        }}
                      >
                        {COVERAGE_META[lvl].short}
                      </span>
                      <span style={{ color: 'var(--ink-2)' }}>{COVERAGE_META[lvl].label}</span>
                    </span>
                  )
                )}
              </div>
            </div>

            <div
              className="overflow-x-auto rounded-xl border"
              style={{
                backgroundColor: 'var(--surface)',
                borderColor: 'var(--line)',
              }}
            >
              <table className="w-full min-w-[1040px] border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b" style={{ borderColor: 'var(--line)' }}>
                    <th
                      className="sticky left-0 z-10 px-4 py-3 font-semibold"
                      style={{ backgroundColor: 'var(--surface)', color: 'var(--ink)' }}
                    >
                      Antibiotic
                    </th>
                    {PATHOGENS.map((p) => (
                      <th
                        key={p.id}
                        className="px-2 py-3 text-center font-medium"
                        style={{ color: GROUP_LABELS[p.group].color }}
                        title={p.name}
                      >
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedPathogenId(p.id);
                            setTab('pathogen');
                          }}
                          className="cursor-pointer hover:underline"
                        >
                          {p.shortName}
                        </button>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y" style={{ borderColor: 'var(--line)' }}>
                  {ANTIBIOTICS.map((abx) => (
                    <tr
                      key={abx.id}
                      className="hover:bg-white/[0.02]"
                      style={{ borderColor: 'var(--line)' }}
                    >
                      <td
                        className="sticky left-0 z-10 px-4 py-2.5 font-semibold"
                        style={{ backgroundColor: 'var(--surface)' }}
                      >
                        <button
                          type="button"
                          onClick={() => selectAntibioticAndInspect(abx.id)}
                          className="cursor-pointer text-left hover:text-cyan-300"
                        >
                          <div>{abx.name}</div>
                          <div className="font-normal text-[11px]" style={{ color: 'var(--ink-3)' }}>
                            {abx.drugClass}
                          </div>
                        </button>
                      </td>
                      {PATHOGENS.map((p) => {
                        const lvl = abx.coverage[p.id] ?? 'resistant';
                        const cMeta = COVERAGE_META[lvl];
                        return (
                          <td key={p.id} className="px-1.5 py-2 text-center">
                            <button
                              type="button"
                              onClick={() => selectAntibioticAndInspect(abx.id)}
                              className="cursor-pointer inline-flex h-7 w-10 items-center justify-center rounded font-mono text-[11px] font-semibold"
                              style={{
                                backgroundColor: cMeta.bg,
                                color: cMeta.color,
                              }}
                              title={`${abx.name} vs ${p.name}: ${cMeta.label}`}
                            >
                              {cMeta.short}
                            </button>
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
