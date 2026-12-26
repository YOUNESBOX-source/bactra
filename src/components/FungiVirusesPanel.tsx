import { ANTIFUNGALS, ANTIVIRALS, FUNGAL_PATHOGENS } from '../data/amrData';
import type { CoverageLevel } from '../types/microbiology';

const BADGE: Record<CoverageLevel, { short: string; color: string; bg: string }> = {
  first_line: { short: '1st', color: '#22D3EE', bg: 'rgba(34, 211, 238, 0.16)' },
  active: { short: '✓', color: '#34D399', bg: 'rgba(52, 211, 153, 0.14)' },
  variable: { short: '±', color: '#FBBF24', bg: 'rgba(251, 191, 36, 0.14)' },
  resistant: { short: '—', color: '#64748B', bg: 'rgba(100, 116, 139, 0.08)' },
};

export function FungiVirusesPanel() {
  return (
    <div className="space-y-10">
      {/* Antifungals Section */}
      <section className="space-y-5">
        <div>
          <h1 className="font-display text-3xl font-bold">
            Antifungal Spectrum &amp; Mechanisms
          </h1>
          <p className="mt-1 text-sm" style={{ color: 'var(--ink-2)' }}>
            Compare polyenes, triazoles, echinocandins, and allylamines across Candida, Aspergillus,
            Cryptococcus, and dermatophytes.
          </p>
        </div>

        {/* Fungal Matrix */}
        <div
          className="overflow-x-auto rounded-xl border"
          style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--line)' }}
        >
          <table className="w-full min-w-[700px] text-left text-xs">
            <thead>
              <tr className="border-b" style={{ borderColor: 'var(--line)', color: 'var(--ink-2)' }}>
                <th className="px-4 py-3 font-semibold">Antifungal</th>
                <th className="px-3 py-3 font-semibold">Target</th>
                {FUNGAL_PATHOGENS.map((f) => (
                  <th key={f.id} className="px-3 py-3 text-center font-semibold">
                    {f.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y" style={{ borderColor: 'var(--line)' }}>
              {ANTIFUNGALS.map((af) => (
                <tr key={af.id} style={{ borderColor: 'var(--line)' }}>
                  <td className="px-4 py-3">
                    <div className="font-semibold text-sm">{af.name}</div>
                    <div className="text-[11px]" style={{ color: 'var(--ink-3)' }}>
                      {af.drugClass}
                    </div>
                  </td>
                  <td className="px-3 py-3 font-mono text-[11px]" style={{ color: 'var(--cyan)' }}>
                    {af.target}
                  </td>
                  {FUNGAL_PATHOGENS.map((f) => {
                    const b = BADGE[af.spectrum[f.id] ?? 'resistant'];
                    return (
                      <td key={f.id} className="px-2 py-3 text-center">
                        <span
                          className="inline-flex h-7 w-10 items-center justify-center rounded font-mono font-semibold"
                          style={{ backgroundColor: b.bg, color: b.color }}
                        >
                          {b.short}
                        </span>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Fungal Pearls */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {ANTIFUNGALS.map((af) => (
            <div
              key={af.id}
              className="rounded-xl border p-4"
              style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--line)' }}
            >
              <div className="font-display text-base font-bold">{af.name}</div>
              <p className="mt-1.5 text-xs leading-relaxed" style={{ color: 'var(--ink-2)' }}>
                {af.pearls}
              </p>
              <div className="mt-3 border-t pt-2 text-xs" style={{ borderColor: 'var(--line)' }}>
                <span style={{ color: 'var(--anaerobe)' }}>Toxicity: </span>
                <span style={{ color: 'var(--ink-3)' }}>{af.toxicity}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Antivirals Section */}
      <section className="space-y-5 border-t pt-8" style={{ borderColor: 'var(--line)' }}>
        <div>
          <h2 className="font-display text-2xl font-bold">Core Antivirals Reference</h2>
          <p className="mt-1 text-sm" style={{ color: 'var(--ink-2)' }}>
            High-yield herpesvirus, influenza, SARS-CoV-2, and HIV pharmacotherapy mechanisms.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {ANTIVIRALS.map((av) => (
            <div
              key={av.id}
              className="rounded-xl border p-5"
              style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--line)' }}
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="font-display text-lg font-bold">{av.name}</h3>
                <span className="font-mono text-xs" style={{ color: 'var(--gram-pos)' }}>
                  {av.viruses}
                </span>
              </div>
              <div className="mt-0.5 text-xs" style={{ color: 'var(--ink-3)' }}>
                {av.drugClass} — {av.target}
              </div>
              <p className="mt-2.5 text-xs leading-relaxed" style={{ color: 'var(--ink-2)' }}>
                {av.mechanism}
              </p>
              <div className="mt-3 space-y-1 border-t pt-2.5 text-xs" style={{ borderColor: 'var(--line)' }}>
                <div>
                  <span style={{ color: 'var(--gram-neg)' }}>Resistance: </span>
                  <span style={{ color: 'var(--ink-2)' }}>{av.resistance}</span>
                </div>
                <div>
                  <span style={{ color: 'var(--cyan)' }}>Pearl: </span>
                  <span style={{ color: 'var(--ink-2)' }}>{av.pearls}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
