import { useState } from 'react';
import { ArrowRight, Box, Layers, ShieldAlert } from 'lucide-react';
import { EMPIRIC_SYNDROMES, PATHOGENS, TARGET_SITES } from '../data/antibiotics';
import type { PathogenGroup, TargetSiteId } from '../types/microbiology';
import { BactraLogo } from './BactraLogo';
import { BacterialCell3D } from './BacterialCell3D';

interface LandingPageProps {
  onOpenExplorer: (opts?: {
    tab?: 'antibiotic' | 'pathogen' | 'matrix';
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
];

const GROUP_STYLE: Record<PathogenGroup, { label: string; color: string; bg: string }> = {
  gram_pos: {
    label: 'Gram-positive',
    color: 'var(--gram-pos)',
    bg: 'var(--gram-pos-soft)',
  },
  gram_neg: {
    label: 'Gram-negative',
    color: 'var(--gram-neg)',
    bg: 'var(--gram-neg-soft)',
  },
  anaerobe: {
    label: 'Anaerobes',
    color: 'var(--anaerobe)',
    bg: 'var(--anaerobe-soft)',
  },
  atypical: {
    label: 'Atypicals',
    color: 'var(--atypical)',
    bg: 'var(--atypical-soft)',
  },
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
        style={{
          backgroundColor: 'rgba(8, 11, 17, 0.86)',
          borderColor: 'var(--line)',
        }}
      >
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <a href="#/" className="flex items-center gap-3" aria-label="Bactra home">
            <BactraLogo className="h-8 w-8 shrink-0" />
            <span className="font-display text-xl font-bold tracking-tight">Bactra</span>
          </a>

          <nav className="hidden items-center gap-8 text-sm md:flex" style={{ color: 'var(--ink-2)' }}>
            <a href="#pathogens" className="hover:text-white">
              Pathogens
            </a>
            <a href="#syndromes" className="hover:text-white">
              Empiric regimens
            </a>
            <button
              type="button"
              onClick={() => onOpenExplorer({ tab: 'matrix' })}
              className="cursor-pointer hover:text-white"
            >
              Coverage matrix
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
        {/* Hero Section: Asymmetric Split with Live Interactive 3D Bacterial Cell */}
        <section className="mx-auto max-w-6xl px-6 pb-20 pt-12 md:pb-24 md:pt-16">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            {/* Left Copy */}
            <div className="lg:col-span-5">
              <h1 className="bx-enter font-display text-4xl font-bold leading-[1.05] sm:text-5xl lg:text-[3.4rem]">
                Map every antibiotic to the pathogens it kills.
              </h1>

              <p
                className="bx-enter-1 mt-5 text-base leading-relaxed"
                style={{ color: 'var(--ink-2)' }}
              >
                Query by drug, pathogen, or clinical syndrome. Inspect resistance mechanisms and
                rotate a live 3D bacterial cell to see where each antibiotic class strikes.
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
                  onClick={() => onOpenExplorer({ tab: 'matrix' })}
                  className="bx-btn-ghost"
                >
                  View spectrum matrix
                </button>
              </div>

              <div
                className="mt-10 grid grid-cols-3 gap-5 border-t pt-6"
                style={{ borderColor: 'var(--line)' }}
              >
                <div>
                  <div className="font-mono text-lg font-semibold" style={{ color: 'var(--cyan)' }}>
                    16 drugs
                  </div>
                  <div className="mt-0.5 text-xs" style={{ color: 'var(--ink-3)' }}>
                    10 major classes
                  </div>
                </div>
                <div>
                  <div className="font-mono text-lg font-semibold" style={{ color: 'var(--gram-pos)' }}>
                    14 bugs
                  </div>
                  <div className="mt-0.5 text-xs" style={{ color: 'var(--ink-3)' }}>
                    Gram+, Gram−, anaerobes
                  </div>
                </div>
                <div>
                  <div className="font-mono text-lg font-semibold" style={{ color: 'var(--gram-neg)' }}>
                    2D &amp; 3D
                  </div>
                  <div className="mt-0.5 text-xs" style={{ color: 'var(--ink-3)' }}>
                    Live WebGL target map
                  </div>
                </div>
              </div>
            </div>

            {/* Right Interactive 3D Bacterial Cell Stage */}
            <div className="bx-enter-1 lg:col-span-7">
              <BacterialCell3D
                activeTarget={heroTarget}
                gramType={heroGram}
                onGramTypeChange={setHeroGram}
                height={370}
                compact
              />

              {/* Live Target Selector Strip right beneath the 3D viewport */}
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

        {/* Section 2: Interactive Pathogen Stain Directory */}
        <section
          id="pathogens"
          className="border-t py-20"
          style={{
            borderColor: 'var(--line)',
            backgroundColor: 'var(--surface)',
          }}
        >
          <div className="mx-auto max-w-6xl px-6">
            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
              <div className="max-w-xl">
                <h2 className="font-display text-3xl font-bold sm:text-4xl">
                  Start from any pathogen to find active therapy.
                </h2>
                <p className="mt-2.5 text-sm" style={{ color: 'var(--ink-2)' }}>
                  Color-coded by Gram stain and oxygen biology. Click any organism to rank
                  first-line, active, and resistant antibiotics immediately.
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

            <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
              {(['gram_pos', 'gram_neg', 'anaerobe', 'atypical'] as PathogenGroup[]).map((grp) => {
                const style = GROUP_STYLE[grp];
                const items = PATHOGENS.filter((p) => p.group === grp);
                return (
                  <div
                    key={grp}
                    className="rounded-xl border p-5"
                    style={{
                      backgroundColor: 'var(--bg)',
                      borderColor: 'var(--line)',
                    }}
                  >
                    <div className="flex items-center justify-between">
                      <h3
                        className="font-display text-lg font-semibold"
                        style={{ color: style.color }}
                      >
                        {style.label}
                      </h3>
                      <span className="font-mono text-xs" style={{ color: 'var(--ink-3)' }}>
                        {items.length} organism{items.length > 1 ? 's' : ''}
                      </span>
                    </div>

                    <div className="mt-4 flex flex-wrap gap-2">
                      {items.map((pathogen) => (
                        <button
                          key={pathogen.id}
                          type="button"
                          onClick={() =>
                            onOpenExplorer({ tab: 'pathogen', pathogenId: pathogen.id })
                          }
                          className="cursor-pointer rounded-lg border px-3 py-1.5 text-left text-xs font-medium hover:-translate-y-0.5"
                          style={{
                            borderColor: 'var(--line-strong)',
                            backgroundColor: 'var(--surface)',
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
          </div>
        </section>

        {/* Section 3: Empiric Clinical Syndromes + Core Capabilities */}
        <section id="syndromes" className="mx-auto max-w-6xl px-6 py-20">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <h2 className="font-display text-3xl font-bold sm:text-4xl">
                Built for infectious disease exams and rotations.
              </h2>
              <p className="mt-3 text-sm leading-relaxed" style={{ color: 'var(--ink-2)' }}>
                Switch effortlessly between drug-first coverage, bug-first empiric matching, and a
                full 16×14 susceptibility matrix—with a 3D target viewer built right in.
              </p>

              <div className="mt-8 space-y-5">
                <div className="flex items-start gap-3.5">
                  <Box className="mt-0.5 h-5 w-5 shrink-0" style={{ color: 'var(--cyan)' }} />
                  <div>
                    <div className="text-sm font-semibold">Interactive 3D &amp; 2D target views</div>
                    <p className="mt-0.5 text-xs leading-relaxed" style={{ color: 'var(--ink-2)' }}>
                      Toggle between a rotatable Three.js bacterial cell and a clean 2D schematic,
                      switching between Gram+ thick peptidoglycan and Gram− outer LPS envelopes.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <Layers className="mt-0.5 h-5 w-5 shrink-0" style={{ color: 'var(--gram-pos)' }} />
                  <div>
                    <div className="text-sm font-semibold">Full 16 × 14 coverage heatmap</div>
                    <p className="mt-0.5 text-xs leading-relaxed" style={{ color: 'var(--ink-2)' }}>
                      Spot classic exam traps at a glance: Enterococcus cephalosporin resistance,
                      Vancomycin Gram+ exclusivity, and Pseudomonas antipseudomonal coverage.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0" style={{ color: 'var(--gram-neg)' }} />
                  <div>
                    <div className="text-sm font-semibold">Resistance mechanisms &amp; pearls</div>
                    <p className="mt-0.5 text-xs leading-relaxed" style={{ color: 'var(--ink-2)' }}>
                      Every drug and pathogen lists key resistance determinants (ESBL, mecA/PBP2a,
                      VanA, OprD porin loss, efflux pumps) and high-yield toxicities.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7">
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
                  High-yield empiric clinical syndromes
                </div>
                <div className="divide-y" style={{ borderColor: 'var(--line)' }}>
                  {EMPIRIC_SYNDROMES.map((syn) => (
                    <button
                      key={syn.id}
                      type="button"
                      onClick={() =>
                        onOpenExplorer({
                          tab: 'pathogen',
                          pathogenId: syn.likelyPathogens[0],
                        })
                      }
                      className="cursor-pointer flex w-full flex-col gap-1.5 px-5 py-4 text-left hover:bg-white/[0.03]"
                      style={{ borderColor: 'var(--line)' }}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-display text-base font-semibold">{syn.name}</span>
                        <ArrowRight className="h-4 w-4 shrink-0" style={{ color: 'var(--cyan)' }} />
                      </div>
                      <p className="text-xs leading-relaxed" style={{ color: 'var(--ink-2)' }}>
                        {syn.note}
                      </p>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Closing Band */}
        <section
          className="border-t py-16"
          style={{
            borderColor: 'var(--line)',
            backgroundColor: 'var(--surface)',
          }}
        >
          <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-6 md:flex-row md:items-center">
            <div>
              <h2 className="font-display text-3xl font-bold">
                Ready to master antimicrobial therapy?
              </h2>
              <p className="mt-1.5 text-sm" style={{ color: 'var(--ink-2)' }}>
                Runs 100% offline in your browser with interactive 3D target visualization.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onOpenExplorer({ tab: 'antibiotic', view3d: true })}
              className="bx-btn-primary shrink-0"
            >
              Launch Bactra explorer
              <ArrowRight className="h-4 w-4" />
            </button>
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
            Interactive antibiotic spectrum &amp; 3D target explorer for pharmacy education (not for
            clinical prescribing).
          </div>
        </div>
      </footer>
    </div>
  );
}
