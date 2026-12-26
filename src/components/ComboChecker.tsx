import { useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, Layers, Sparkles } from 'lucide-react';
import { ANTIBIOTICS, PATHOGENS } from '../data/antibiotics';
import type { CoverageLevel } from '../types/microbiology';

const LEVEL_RANK: Record<CoverageLevel, number> = {
  first_line: 3,
  active: 2,
  variable: 1,
  resistant: 0,
};

const CLASSIC_COMBOS = [
  { label: 'Ceftriaxone + Azithromycin (CAP)', a: 'ceftriaxone', b: 'azithromycin' },
  { label: 'Ceftriaxone + Metronidazole (Intra-Ab)', a: 'ceftriaxone', b: 'metronidazole' },
  { label: 'Vancomycin + Pip-Tazo (AKI Warning!)', a: 'vancomycin', b: 'pip_tazo' },
  { label: 'Vancomycin + Cefepime (ICU Empiric)', a: 'vancomycin', b: 'cefepime' },
  { label: 'Ampicillin + Gentamicin (Enterococcus)', a: 'ampicillin', b: 'gentamicin' },
];

export function ComboChecker() {
  const [drugAId, setDrugAId] = useState('ceftriaxone');
  const [drugBId, setDrugBId] = useState('metronidazole');

  const drugA = ANTIBIOTICS.find((a) => a.id === drugAId) ?? ANTIBIOTICS[0];
  const drugB = ANTIBIOTICS.find((a) => a.id === drugBId) ?? ANTIBIOTICS[1];

  const analysis = useMemo(() => {
    const pair = new Set([drugA.id, drugB.id]);
    const alerts: Array<{ type: 'danger' | 'synergy' | 'info'; title: string; detail: string }> = [];

    if (pair.has('vancomycin') && pair.has('pip_tazo')) {
      alerts.push({
        type: 'danger',
        title: 'Elevated Acute Kidney Injury (AKI) Risk',
        detail:
          'Vancomycin + Piperacillin-Tazobactam carries a ~2–3× higher risk of nephrotoxicity than Vancomycin + Cefepime or Vancomycin + Meropenem. Monitor serum creatinine closely or substitute Cefepime.',
      });
    }

    if (pair.has('vancomycin') && pair.has('gentamicin')) {
      alerts.push({
        type: 'danger',
        title: 'Additive Nephrotoxicity & Ototoxicity',
        detail:
          'Combining two nephrotoxic/ototoxic agents significantly raises renal tubular injury risk; monitor trough/AUC levels daily.',
      });
    }

    if (
      (pair.has('azithromycin') && (pair.has('ciprofloxacin') || pair.has('levofloxacin')))
    ) {
      alerts.push({
        type: 'danger',
        title: 'Additive QTc Prolongation (Torsades Risk)',
        detail:
          'Both macrolides and fluoroquinolones prolong the cardiac QTc interval AND both cover atypicals (redundant atypical overlap).',
      });
    }

    if (pair.has('ampicillin') && pair.has('gentamicin')) {
      alerts.push({
        type: 'synergy',
        title: 'Classic Bactericidal Synergy (Enterococcus Endocarditis)',
        detail:
          'Ampicillin disrupts the cell wall, dramatically increasing Gentamicin entry into Enterococcus faecalis for bactericidal killing.',
      });
    }

    if (pair.has('ceftriaxone') && pair.has('metronidazole')) {
      alerts.push({
        type: 'synergy',
        title: 'Complementary Intra-Abdominal Regimen',
        detail:
          'Ceftriaxone covers Gram-negative enteric rods & streptococci while Metronidazole fills the B. fragilis anaerobic gap cleanly without redundant overlap.',
      });
    }

    if (pair.has('vancomycin') && pair.has('cefepime')) {
      alerts.push({
        type: 'synergy',
        title: 'Preferred Broad ICU Empiric Backbone (MRSA + Pseudomonas)',
        detail:
          'Covers MRSA, MSSA, Strep, Enterobacterales, AmpC, and Pseudomonas with lower AKI risk than Vancomycin + Pip-Tazo. Note: add Metronidazole if intra-abdominal anaerobes suspected.',
      });
    }

    if (
      (pair.has('pip_tazo') || pair.has('meropenem') || pair.has('ertapenem') || pair.has('amox_clav')) &&
      pair.has('metronidazole')
    ) {
      alerts.push({
        type: 'info',
        title: 'Double Anaerobic Coverage (Redundant)',
        detail:
          `${drugA.id === 'metronidazole' ? drugB.name : drugA.name} already provides full B. fragilis anaerobic coverage — adding Metronidazole is unnecessary unless treating concurrent C. difficile.`,
      });
    }

    if (drugA.id === drugB.id) {
      alerts.push({
        type: 'info',
        title: 'Duplicate Agent Selected',
        detail: 'Select two different antibiotics to evaluate merged spectrum and interactions.',
      });
    }

    const merged = PATHOGENS.map((p) => {
      const aLvl = drugA.coverage[p.id] ?? 'resistant';
      const bLvl = drugB.coverage[p.id] ?? 'resistant';
      const best = LEVEL_RANK[aLvl] >= LEVEL_RANK[bLvl] ? aLvl : bLvl;
      const aCovers = LEVEL_RANK[aLvl] >= 2;
      const bCovers = LEVEL_RANK[bLvl] >= 2;
      return {
        pathogen: p,
        aLvl,
        bLvl,
        best,
        source:
          aCovers && bCovers
            ? 'Both'
            : aCovers
              ? drugA.name
              : bCovers
                ? drugB.name
                : 'Gap',
      };
    });

    const coveredCount = merged.filter((m) => LEVEL_RANK[m.best] >= 2).length;
    const keyGaps = ['mrsa', 'pseudomonas', 'b_fragilis', 'atypicals', 'vre'].filter((id) => {
      const row = merged.find((m) => m.pathogen.id === id);
      return !row || LEVEL_RANK[row.best] < 2;
    });

    return { alerts, merged, coveredCount, keyGaps };
  }, [drugA, drugB]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold">
          Combination Therapy &amp; Synergy Checker
        </h1>
        <p className="mt-1 text-sm" style={{ color: 'var(--ink-2)' }}>
          Combine two antibiotics to inspect their merged coverage, redundant overlap, remaining
          blind spots, and synergy or toxicity warnings.
        </p>
      </div>

      {/* Quick Classic Hospital Combos */}
      <div className="flex flex-wrap gap-2">
        {CLASSIC_COMBOS.map((c) => (
          <button
            key={c.label}
            type="button"
            onClick={() => {
              setDrugAId(c.a);
              setDrugBId(c.b);
            }}
            className="cursor-pointer rounded-full border px-3 py-1.5 text-xs font-medium hover:border-cyan-400"
            style={{
              backgroundColor:
                drugAId === c.a && drugBId === c.b ? 'var(--cyan-soft)' : 'var(--surface)',
              borderColor:
                drugAId === c.a && drugBId === c.b ? 'var(--cyan)' : 'var(--line-strong)',
              color: drugAId === c.a && drugBId === c.b ? 'var(--cyan)' : 'var(--ink-2)',
            }}
          >
            {c.label}
          </button>
        ))}
      </div>

      {/* Two Drug Selectors */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div
          className="rounded-xl border p-4"
          style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--line)' }}
        >
          <label className="text-xs font-medium" style={{ color: 'var(--cyan)' }}>
            Antibiotic A
          </label>
          <select
            value={drugAId}
            onChange={(e) => setDrugAId(e.target.value)}
            className="mt-1.5 w-full rounded-lg border px-3 py-2 text-sm font-medium"
            style={{
              backgroundColor: 'var(--bg)',
              borderColor: 'var(--line-strong)',
              color: 'var(--ink)',
            }}
          >
            {ANTIBIOTICS.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name} ({a.drugClass})
              </option>
            ))}
          </select>
        </div>

        <div
          className="rounded-xl border p-4"
          style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--line)' }}
        >
          <label className="text-xs font-medium" style={{ color: 'var(--gram-pos)' }}>
            Antibiotic B
          </label>
          <select
            value={drugBId}
            onChange={(e) => setDrugBId(e.target.value)}
            className="mt-1.5 w-full rounded-lg border px-3 py-2 text-sm font-medium"
            style={{
              backgroundColor: 'var(--bg)',
              borderColor: 'var(--line-strong)',
              color: 'var(--ink)',
            }}
          >
            {ANTIBIOTICS.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name} ({a.drugClass})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Synergy & Toxicity Alerts */}
      {analysis.alerts.length > 0 && (
        <div className="space-y-3">
          {analysis.alerts.map((al, i) => {
            const color =
              al.type === 'danger'
                ? 'var(--gram-neg)'
                : al.type === 'synergy'
                  ? 'var(--atypical)'
                  : 'var(--anaerobe)';
            return (
              <div
                key={i}
                className="flex items-start gap-3 rounded-xl border p-4"
                style={{
                  backgroundColor: 'var(--surface)',
                  borderColor: color,
                }}
              >
                {al.type === 'danger' ? (
                  <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" style={{ color }} />
                ) : (
                  <Sparkles className="mt-0.5 h-5 w-5 shrink-0" style={{ color }} />
                )}
                <div>
                  <div className="text-sm font-semibold" style={{ color }}>
                    {al.title}
                  </div>
                  <p className="mt-0.5 text-xs leading-relaxed" style={{ color: 'var(--ink-2)' }}>
                    {al.detail}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Summary Bar */}
      <div
        className="flex flex-wrap items-center justify-between gap-4 rounded-xl border p-4"
        style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--line)' }}
      >
        <div className="flex items-center gap-3">
          <Layers className="h-5 w-5" style={{ color: 'var(--cyan)' }} />
          <div>
            <div className="font-mono text-lg font-bold">
              {analysis.coveredCount} / {PATHOGENS.length} pathogens reliably covered
            </div>
            <div className="text-xs" style={{ color: 'var(--ink-3)' }}>
              Merged activity of {drugA.name} + {drugB.name}
            </div>
          </div>
        </div>

        <div className="text-xs">
          <span style={{ color: 'var(--ink-3)' }}>Major blind spots remaining: </span>
          {analysis.keyGaps.length === 0 ? (
            <span className="font-semibold" style={{ color: 'var(--atypical)' }}>
              None among core Big-5!
            </span>
          ) : (
            <span className="font-mono font-semibold" style={{ color: 'var(--gram-neg)' }}>
              {analysis.keyGaps
                .map((id) => PATHOGENS.find((p) => p.id === id)?.shortName ?? id)
                .join(', ')}
            </span>
          )}
        </div>
      </div>

      {/* Merged Coverage Grid */}
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {analysis.merged.map((row) => {
          const covered = LEVEL_RANK[row.best] >= 2;
          return (
            <div
              key={row.pathogen.id}
              className="flex items-center justify-between rounded-lg border px-3.5 py-2.5 text-xs"
              style={{
                backgroundColor: covered ? 'var(--surface)' : 'var(--bg)',
                borderColor: covered ? 'var(--line-strong)' : 'var(--line)',
                opacity: covered ? 1 : 0.65,
              }}
            >
              <div className="flex items-center gap-2">
                <CheckCircle2
                  className="h-3.5 w-3.5 shrink-0"
                  style={{ color: covered ? 'var(--atypical)' : 'var(--ink-3)' }}
                />
                <span className="font-medium">{row.pathogen.shortName}</span>
              </div>
              <span
                className="font-mono text-[11px]"
                style={{
                  color:
                    row.source === 'Both'
                      ? 'var(--anaerobe)'
                      : row.source === 'Gap'
                        ? 'var(--ink-3)'
                        : 'var(--cyan)',
                }}
              >
                {row.source}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
