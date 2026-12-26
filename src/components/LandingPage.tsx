import { useState } from 'react';
import { ArrowRight, Box, FlaskConical, HelpCircle, Layers, ShieldAlert, TestTube2 } from 'lucide-react';
import { ANTIBIOTICS, EMPIRIC_SYNDROMES, PATHOGENS, TARGET_SITES } from '../data/antibiotics';
import type { PathogenGroup, TargetSiteId } from '../types/microbiology';
import { BactraLogo } from './BactraLogo';
import { BacterialCell3D } from './BacterialCell3D';
import type { ExplorerTab } from './ExplorerPage';

interface LandingPageProps {
  onOpenExplorer: (opts?: {
    tab?: ExplorerTab;
    antibioticId?: string;
    pathogenId?: string;
    view3d?: boolean;
  }) => void;
}

const HERO_TARGETS: TargetSiteId[] = [
  'cell_wall',
  'ribosome_30s',
  'ribosome_50s',
  'dna_nucleic',
  'folate',
  'membrane',
];

const GROUP_STYLE: Record<PathogenGroup, { label: string; color: string }> = {
  gram_pos: { label: 'Gram-positive', color: 'var(--gram-pos)' },
  gram_neg: { label: 'Gram-negative', color: 'var(--gram-neg)' },
  anaerobe: { label: 'Anaerobes', color: 'var(--anaerobe)' },
  atypical: { label: 'Atypicals & Spirochetes', color: 'var(--atypical)' },
};

export function LandingPage({ onOpenExplorer }: LandingPageProps) {
  const [heroTarget, setHeroTarget] = useState<TargetSiteId>('cell_wall');
  const [heroGram, setHeroGram] = useState<'gram_pos' | 'gram_neg'>('gram_neg');

  const activeTargetMeta = TARGET_SITES[heroTarget];

  return (
    <div className="min-h-screen" style={{ backgroundColor: 'var(--bg)', color: 'var(--ink)' }}>
      {/* Navigation */}
      <header
        className="sticky top-0 z-30 border-b backdrop-blur-md"
        style={{ backgroundColor: 'rgba(8, 11, 17, 0.88)', borderColor: 'var(--line)' }}
      >
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <a href="#/" className="flex items-center gap-3" aria-label="Bactra home">
            <BactraLogo className="h-8 w-8 shrink-0" />
            <span className="font-display text-xl font-bold tracking-tight">Bactra</span>
          </a>

          <nav className="hidden items-center gap-7 text-sm md:flex" style={{ color: 'var(--ink-2)' }}>
            <button
              type="button"
              onClick={() => onOpenExplorer({ tab: 'antibiogram' })}
              className="cursor-pointer hover:text-white"
            >
              Antibiogram
            </button>
            <button
              type="button"
              onClick={() => onOpenExplorer({ tab: 'combos' })}
              className="cursor-pointer hover:text-white"
            >
              Combos
            </button>
            <button
              type="button"
              onClick={() => onOpenExplorer({ tab: 'fungi' })}
              className="cursor-pointer hover:text-white"
            >
              Fungi &amp; Viruses
            </button>
            <button
              type="button"
              onClick={() => onOpenExplorer({ tab: 'quiz' })}
              className="cursor-pointer hover:text-white"
            >
              Exam Quiz
            </button>
          </nav>

          <button
            type="button"
            onClick={() => onOpenExplorer({ tab: 'antibiotic', view3d: true })}
            className="bx-btn-primary text-sm"
            style={{ padding: '0.52rem 1.05rem' }}
          >
            Launch explorer
          </button>
        </div>
      </header>

      <main>
        {/* Hero with Live 3D Bacterial Cell (Target + Resistance Modes) */}
        <section className="mx-auto max-w-6xl px-6 pb-20 pt-12 md:pb-24 md:pt-16">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <h1 className="bx-enter font-display text-4xl font-bold leading-[1.05] sm:text-5xl lg:text-[3.35rem]">
                Map every antimicrobial to the pathogens it kills.
              </h1>

              <p className="bx-enter-1 mt-5 text-base leading-relaxed" style={{ color: 'var(--ink-2)' }}>
                Explore 26 antibiotics, 30 pathogens, antifungals, antivirals, C&amp;S antibiogram
                phenotypes, 2-drug synergy, and an interactive 3D bacterial cell with live
                resistance animations.
              </p>

              <div className="bx-enter-2 mt-8 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => onOpenExplorer({ tab: 'antibiotic', view3d: true })}
                  className="bx-btn-primary"
                >
                  Open 3D explorer
                  <ArrowRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onOpenExplorer({ tab: 'antibiogram' })}
                  className="bx-btn-ghost"
                >
                  Try C&amp;S Antibiogram
                </button>
              </div>

              <div
                className="mt-10 grid grid-cols-3 gap-5 border-t pt-6"
                style={{ borderColor: 'var(--line)' }}
              >
                <div>
                  <div className="font-mono text-lg font-semibold" style={{ color: 'var(--cyan)' }}>
                    {ANTIBIOTICS.length} drugs
                  </div>
                  <div className="mt-0.5 text-xs" style={{ color: 'var(--ink-3)' }}>
                    + fungi &amp; antivirals
                  </div>
                </div>
                <div>
                  <div className="font-mono text-lg font-semibold" style={{ color: 'var(--gram-pos)' }}>
                    {PATHOGENS.length} bugs
                  </div>
                  <div className="mt-0.5 text-xs" style={{ color: 'var(--ink-3)' }}>
                    + live rare lookup
                  </div>
                </div>
                <div>
                  <div className="font-mono text-lg font-semibold" style={{ color: 'var(--gram-neg)' }}>
                    3D + AMR
                  </div>
                  <div className="mt-0.5 text-xs" style={{ color: 'var(--ink-3)' }}>
                    Target &amp; resistance
                  </div>
                </div>
              </div>
            </div>

            {/* Live 3D Bacterial Cell Stage */}
            <div className="bx-enter-1 lg:col-span-7">
              <BacterialCell3D
                activeTarget={heroTarget}
                gramType={heroGram}
                onGramTypeChange={setHeroGram}
                height={375}
                compact
              />

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap gap-1.5">
                  {HERO_TARGETS.map((tid) => {
                    const meta = TARGET_SITES[tid];
                    const active = heroTarget === tid;
                    return (
                      <button
                        key={tid}
                        type="button"
                        onClick={() => setHeroTarget(tid)}
                        className="cursor-pointer rounded-full border px-3 py-1 text-xs font-medium"
                        style={{
                          backgroundColor: active ? 'var(--surface-2)' : 'transparent',
                          borderColor: active ? meta.color : 'var(--line)',
                          color: active ? meta.color : 'var(--ink-2)',
                        }}
                      >
                        {meta.shortLabel}
                      </button>
                    );
                  })}
                </div>
                <span className="font-mono text-[11px]" style={{ color: 'var(--ink-3)' }}>
                  {activeTargetMeta.exampleClasses}
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Section 2: 6 Integrated Clinical Modules */}
        <section
          className="border-t py-20"
          style={{ borderColor: 'var(--line)', backgroundColor: 'var(--surface)' }}
        >
          <div className="mx-auto max-w-6xl px-6">
            <h2 className="font-display text-3xl font-bold sm:text-4xl">
              Six clinical instruments in one workspace.
            </h2>

            <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
              {[
                {
                  tab: 'antibiotic' as ExplorerTab,
                  icon: Box,
                  color: 'var(--cyan)',
                  title: '3D Target & Resistance Cell',
                  desc: 'Visualize drug targets AND live 3D efflux pumps, periplasmic β-lactamases, porin loss, and PBP2a mutations.',
                },
                {
                  tab: 'antibiogram' as ExplorerTab,
                  icon: FlaskConical,
                  color: 'var(--gram-neg)',
                  title: 'C&S Antibiogram Analyzer',
                  desc: 'Diagnose ESBL, MRSA, AmpC, VRE, and CRE from hospital lab reports and search 10 AMR resistance genes.',
                },
                {
                  tab: 'combos' as ExplorerTab,
                  icon: Layers,
                  color: 'var(--atypical)',
                  title: 'Combination & Synergy Checker',
                  desc: 'Merge 2 antibiotics to spot coverage gaps, redundant anaerobes, Enterococcus synergy, and Vanc + Pip-Tazo AKI alerts.',
                },
                {
                  tab: 'matrix' as ExplorerTab,
                  icon: ShieldAlert,
                  color: 'var(--gram-pos)',
                  title: '26 × 30 Spectrum Matrix',
                  desc: 'Filterable Gram+, Gram−, anaerobe, and atypical susceptibility heatmap with EUCAST MIC breakpoints.',
                },
                {
                  tab: 'fungi' as ExplorerTab,
                  icon: TestTube2,
                  color: 'var(--anaerobe)',
                  title: 'Antifungals & Antivirals',
                  desc: 'Compare Amphotericin B, Voriconazole, Echinocandins, Acyclovir, Oseltamivir, Remdesivir, and Dolutegravir.',
                },
                {
                  tab: 'quiz' as ExplorerTab,
                  icon: HelpCircle,
                  color: 'var(--cyan)',
                  title: 'Ward Rounds Exam Quiz',
                  desc: '10 high-yield board-style infectious disease vignettes with instant explanations and 3D drug links.',
                },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.title}
                    type="button"
                    onClick={() => onOpenExplorer({ tab: item.tab })}
                    className="cursor-pointer group flex flex-col justify-between rounded-xl border p-5 text-left hover:-translate-y-0.5"
                    style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--line)' }}
                  >
                    <div>
                      <Icon className="h-5 w-5" style={{ color: item.color }} />
                      <h3 className="mt-3 font-display text-lg font-bold group-hover:text-cyan-300">
                        {item.title}
                      </h3>
                      <p className="mt-1.5 text-xs leading-relaxed" style={{ color: 'var(--ink-2)' }}>
                        {item.desc}
                      </p>
                    </div>
                    <div
                      className="mt-4 inline-flex items-center gap-1 text-xs font-semibold"
                      style={{ color: item.color }}
                    >
                      Open module
                      <ArrowRight className="h-3.5 w-3.5" />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Section 3: 30-Pathogen Stain Directory + Empiric Syndromes */}
        <section id="pathogens" className="mx-auto max-w-6xl px-6 py-20">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div className="max-w-xl">
              <h2 className="font-display text-3xl font-bold sm:text-4xl">
                30 curated pathogens, plus live rare-organism lookup.
              </h2>
              <p className="mt-2.5 text-sm" style={{ color: 'var(--ink-2)' }}>
                Click any organism to rank active antibiotics immediately, or search rare bacteria
                live inside the pathogen tab.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onOpenExplorer({ tab: 'pathogen', pathogenId: 'mrsa' })}
              className="bx-btn-ghost self-start text-sm md:self-auto"
            >
              Open pathogen matcher
            </button>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-2">
            {(['gram_pos', 'gram_neg', 'anaerobe', 'atypical'] as PathogenGroup[]).map((grp) => {
              const style = GROUP_STYLE[grp];
              const items = PATHOGENS.filter((p) => p.group === grp);
              return (
                <div
                  key={grp}
                  className="rounded-xl border p-5"
                  style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--line)' }}
                >
                  <div className="flex items-center justify-between">
                    <h3 className="font-display text-lg font-semibold" style={{ color: style.color }}>
                      {style.label}
                    </h3>
                    <span className="font-mono text-xs" style={{ color: 'var(--ink-3)' }}>
                      {items.length} organisms
                    </span>
                  </div>
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {items.map((pathogen) => (
                      <button
                        key={pathogen.id}
                        type="button"
                        onClick={() =>
                          onOpenExplorer({ tab: 'pathogen', pathogenId: pathogen.id })
                        }
                        className="cursor-pointer rounded-md border px-2.5 py-1 text-xs font-medium hover:border-cyan-400"
                        style={{
                          borderColor: 'var(--line-strong)',
                          backgroundColor: 'var(--bg)',
                          color: 'var(--ink)',
                        }}
                      >
                        {pathogen.shortName}
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Empiric Syndrome Strip */}
          <div className="mt-10 grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
            {EMPIRIC_SYNDROMES.map((syn) => (
              <button
                key={syn.id}
                type="button"
                onClick={() =>
                  onOpenExplorer({ tab: 'pathogen', pathogenId: syn.likelyPathogens[0] })
                }
                className="cursor-pointer rounded-xl border p-4 text-left hover:border-cyan-400"
                style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--line)' }}
              >
                <div className="font-display text-sm font-bold">{syn.name}</div>
                <p className="mt-1 text-xs leading-relaxed" style={{ color: 'var(--ink-2)' }}>
                  {syn.note}
                </p>
              </button>
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t py-8" style={{ borderColor: 'var(--line)' }}>
        <div
          className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-3 px-6 text-xs sm:flex-row sm:items-center"
          style={{ color: 'var(--ink-3)' }}
        >
          <div className="flex items-center gap-2.5">
            <BactraLogo className="h-6 w-6" />
            <span className="font-display font-semibold" style={{ color: 'var(--ink)' }}>
              Bactra
            </span>
          </div>
          <div>
            Interactive antimicrobial spectrum, antibiogram, and 3D bacterial target platform for
            pharmacy &amp; medical education.
          </div>
        </div>
      </footer>
    </div>
  );
}
