import { useMemo, useState } from 'react';
import { Dna, FlaskConical, Search, ShieldAlert } from 'lucide-react';
import { RESISTANCE_GENES } from '../data/amrData';

type SIR = 'S' | 'I' | 'R';

interface CSPreset {
  id: string;
  label: string;
  organism: string;
  source: string;
  results: Record<string, SIR>;
}

const CS_PRESETS: CSPreset[] = [
  {
    id: 'esbl_ecoli',
    label: 'ESBL E. coli (Pyelonephritis)',
    organism: 'Escherichia coli',
    source: 'Urine & Blood Culture',
    results: {
      Ampicillin: 'R',
      'Amox-Clav': 'R',
      Ceftriaxone: 'R',
      Cefepime: 'R',
      Ciprofloxacin: 'R',
      Meropenem: 'S',
      Ertapenem: 'S',
      Nitrofurantoin: 'S',
    },
  },
  {
    id: 'mrsa_abscess',
    label: 'MRSA (Wound / Bacteremia)',
    organism: 'Staphylococcus aureus',
    source: 'Purulent Abscess / Blood',
    results: {
      Oxacillin: 'R',
      Cefazolin: 'R',
      Clindamycin: 'R',
      Vancomycin: 'S',
      Daptomycin: 'S',
      Linezolid: 'S',
      Doxycycline: 'S',
      'TMP-SMX': 'S',
    },
  },
  {
    id: 'ampc_enterobacter',
    label: 'AmpC Enterobacter cloacae',
    organism: 'Enterobacter cloacae',
    source: 'ICU Blood Culture',
    results: {
      Ampicillin: 'R',
      'Amox-Clav': 'R',
      Ceftriaxone: 'R',
      'Pip-Tazo': 'I',
      Cefepime: 'S',
      Meropenem: 'S',
      Ciprofloxacin: 'S',
    },
  },
  {
    id: 'vre_icu',
    label: 'VRE (Enterococcus faecium)',
    organism: 'Enterococcus faecium',
    source: 'Central Line Blood',
    results: {
      Ampicillin: 'R',
      Ceftriaxone: 'R',
      Vancomycin: 'R',
      Linezolid: 'S',
      Daptomycin: 'S',
    },
  },
  {
    id: 'cre_klebsiella',
    label: 'CRE Klebsiella pneumoniae (KPC)',
    organism: 'Klebsiella pneumoniae',
    source: 'Ventilator Sputum',
    results: {
      Ampicillin: 'R',
      Ceftriaxone: 'R',
      Cefepime: 'R',
      'Pip-Tazo': 'R',
      Meropenem: 'R',
      Ciprofloxacin: 'R',
      Colistin: 'S',
    },
  },
];

function diagnosePhenotype(organism: string, results: Record<string, SIR>) {
  const org = organism.toLowerCase();

  if (org.includes('aureus') && results.Oxacillin === 'R') {
    return {
      phenotype: 'MRSA (Methicillin-Resistant S. aureus)',
      likelyGene: 'mecA (altered PBP2a)',
      explanation:
        'Oxacillin resistance predicts complete resistance to all β-lactams (penicillins, cephalosporins, carbapenems) EXCEPT Ceftaroline.',
      deescalation:
        'Severe systemic/bacteremia: IV Vancomycin or Daptomycin (never Daptomycin for pneumonia). Oral outpatient skin/abscess: Doxycycline or TMP-SMX.',
      severity: 'high' as const,
    };
  }

  if (org.includes('enterococcus') && results.Vancomycin === 'R') {
    return {
      phenotype: 'VRE (Vancomycin-Resistant Enterococcus)',
      likelyGene: 'vanA / vanB (D-Ala-D-Lac swap)',
      explanation:
        'Altered peptidoglycan terminus eliminates vancomycin binding; Enterococci are also intrinsically resistant to all cephalosporins.',
      deescalation:
        'Systemic VRE: High-dose IV Daptomycin or Linezolid (PO/IV). Uncomplicated VRE cystitis: Fosfomycin or Nitrofurantoin.',
      severity: 'high' as const,
    };
  }

  if (results.Meropenem === 'R' && (org.includes('klebsiella') || org.includes('coli') || org.includes('enterobacter'))) {
    return {
      phenotype: 'CRE (Carbapenem-Resistant Enterobacterales)',
      likelyGene: 'blaKPC / blaNDM-1 / blaOXA-48',
      explanation:
        'Carbapenemase enzyme hydrolyzes penicillins, cephalosporins, AND carbapenems — high mortality ICU threat.',
      deescalation:
        'Infectious Disease consult required: Ceftazidime-avibactam (if KPC/OXA-48), Cefiderocol, or Colistin salvage therapy.',
      severity: 'high' as const,
    };
  }

  if (org.includes('enterobacter') && results.Ceftriaxone === 'R' && results.Cefepime === 'S') {
    return {
      phenotype: 'Inducible / Derepressed AmpC β-Lactamase',
      likelyGene: 'Chromosomal blaAmpC',
      explanation:
        'Enterobacter cloacae hyperproduces AmpC cephalosporinase that degrades 3rd-gen cephalosporins (Ceftriaxone) and is not inhibited by clavulanate.',
      deescalation:
        'Cefepime (4th-gen, AmpC-stable) is preferred carbapenem-sparing therapy! Meropenem or oral Ciprofloxacin step-down if susceptible.',
      severity: 'medium' as const,
    };
  }

  if (results.Ceftriaxone === 'R' && results.Meropenem === 'S') {
    return {
      phenotype: 'ESBL-Producing Enterobacterales',
      likelyGene: 'blaCTX-M / blaSHV (Extended-Spectrum β-Lactamase)',
      explanation:
        'Resistance to 3rd-gen cephalosporins (Ceftriaxone) with preserved Carbapenem susceptibility is the classic laboratory signature of ESBL.',
      deescalation:
        'Pyelonephritis / Bacteremia: IV Meropenem or once-daily Ertapenem. If uncomplicated bladder cystitis only: oral Nitrofurantoin or Fosfomycin.',
      severity: 'high' as const,
    };
  }

  return {
    phenotype: 'Susceptible / Narrow-Spectrum Candidate',
    likelyGene: 'No major MDR phenotype detected',
    explanation:
      'No ESBL, MRSA, VRE, or CRE signature triggered by the current susceptibility pattern.',
    deescalation:
      'De-escalate to the narrowest-spectrum susceptible oral agent (e.g., Cefazolin for MSSA, Amoxicillin for Strep, Nitrofurantoin for E. coli cystitis).',
    severity: 'low' as const,
  };
}

export function AntibiogramAnalyzer() {
  const [presetId, setPresetId] = useState<string>(CS_PRESETS[0].id);
  const [customResults, setCustomResults] = useState<Record<string, SIR>>(CS_PRESETS[0].results);
  const [geneQuery, setGeneQuery] = useState('');

  const activePreset = CS_PRESETS.find((p) => p.id === presetId) ?? CS_PRESETS[0];

  const handleSelectPreset = (preset: CSPreset) => {
    setPresetId(preset.id);
    setCustomResults({ ...preset.results });
  };

  const toggleDrugSIR = (drugName: string) => {
    const cycle: Record<SIR, SIR> = { S: 'I', I: 'R', R: 'S' };
    setCustomResults((prev) => ({
      ...prev,
      [drugName]: cycle[prev[drugName] ?? 'S'],
    }));
  };

  const diagnosis = useMemo(
    () => diagnosePhenotype(activePreset.organism, customResults),
    [activePreset.organism, customResults]
  );

  const filteredGenes = useMemo(() => {
    const q = geneQuery.trim().toLowerCase();
    if (!q) return RESISTANCE_GENES;
    return RESISTANCE_GENES.filter(
      (g) =>
        g.gene.toLowerCase().includes(q) ||
        g.organisms.toLowerCase().includes(q) ||
        g.mechanism.toLowerCase().includes(q) ||
        g.drugsKnockedOut.toLowerCase().includes(q)
    );
  }, [geneQuery]);

  return (
    <div className="space-y-10">
      {/* Section 1: Interactive C&S Antibiogram Analyzer */}
      <section className="space-y-5">
        <div>
          <h1 className="font-display text-3xl font-bold">
            Culture &amp; Sensitivity (Antibiogram) Analyzer
          </h1>
          <p className="mt-1 text-sm" style={{ color: 'var(--ink-2)' }}>
            Load a hospital lab report or click any S / I / R badge to simulate resistance and
            detect hidden phenotypes (ESBL, MRSA, AmpC, VRE, CRE).
          </p>
        </div>

        {/* Preset Strip */}
        <div className="flex flex-wrap gap-2">
          {CS_PRESETS.map((preset) => {
            const active = preset.id === presetId;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => handleSelectPreset(preset)}
                className="cursor-pointer rounded-full border px-3.5 py-1.5 text-xs font-medium"
                style={{
                  backgroundColor: active ? 'var(--cyan)' : 'var(--surface)',
                  color: active ? '#061018' : 'var(--ink-2)',
                  borderColor: active ? 'var(--cyan)' : 'var(--line-strong)',
                }}
              >
                {preset.label}
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Interactive Lab Report Card */}
          <div
            className="rounded-xl border p-5 lg:col-span-6"
            style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--line)' }}
          >
            <div className="flex items-center justify-between border-b pb-3" style={{ borderColor: 'var(--line)' }}>
              <div>
                <div className="flex items-center gap-2 text-sm font-semibold">
                  <FlaskConical className="h-4 w-4" style={{ color: 'var(--cyan)' }} />
                  <span>{activePreset.organism}</span>
                </div>
                <div className="text-xs" style={{ color: 'var(--ink-3)' }}>
                  Specimen: {activePreset.source} (click any badge to toggle S / I / R)
                </div>
              </div>
            </div>

            <div className="mt-3 divide-y" style={{ borderColor: 'var(--line)' }}>
              {Object.entries(customResults).map(([drug, status]) => {
                const badgeStyle =
                  status === 'S'
                    ? { bg: 'var(--atypical-soft)', color: 'var(--atypical)', label: 'S — Susceptible' }
                    : status === 'I'
                      ? { bg: 'var(--anaerobe-soft)', color: 'var(--anaerobe)', label: 'I — Intermediate' }
                      : { bg: 'var(--gram-neg-soft)', color: 'var(--gram-neg)', label: 'R — Resistant' };

                return (
                  <div
                    key={drug}
                    className="flex items-center justify-between py-2.5 text-sm"
                    style={{ borderColor: 'var(--line)' }}
                  >
                    <span className="font-medium">{drug}</span>
                    <button
                      type="button"
                      onClick={() => toggleDrugSIR(drug)}
                      className="cursor-pointer rounded-md px-3 py-1 font-mono text-xs font-semibold"
                      style={{ backgroundColor: badgeStyle.bg, color: badgeStyle.color }}
                    >
                      {badgeStyle.label}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Live Phenotype Diagnosis & De-escalation */}
          <div
            className="flex flex-col justify-between rounded-xl border p-6 lg:col-span-6"
            style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--line)' }}
          >
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold" style={{ color: 'var(--gram-neg)' }}>
                <ShieldAlert className="h-4 w-4" />
                Detected resistance phenotype
              </div>
              <h2 className="mt-2 font-display text-2xl font-bold">{diagnosis.phenotype}</h2>
              <div
                className="mt-2 inline-block rounded-md px-2.5 py-1 font-mono text-xs font-medium"
                style={{ backgroundColor: 'var(--surface-2)', color: 'var(--cyan)' }}
              >
                Probable determinant: {diagnosis.likelyGene}
              </div>

              <p className="mt-4 text-sm leading-relaxed" style={{ color: 'var(--ink-2)' }}>
                {diagnosis.explanation}
              </p>
            </div>

            <div
              className="mt-6 rounded-lg border p-4"
              style={{
                backgroundColor: 'var(--bg)',
                borderColor: 'var(--cyan)',
              }}
            >
              <div className="text-xs font-semibold" style={{ color: 'var(--cyan)' }}>
                Antimicrobial stewardship &amp; de-escalation
              </div>
              <p className="mt-1.5 text-sm leading-relaxed" style={{ color: 'var(--ink)' }}>
                {diagnosis.deescalation}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Section 2: Searchable AMR Resistance Gene Reference (CARD / NCBI style) */}
      <section className="space-y-4 border-t pt-8" style={{ borderColor: 'var(--line)' }}>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <Dna className="h-5 w-5" style={{ color: 'var(--gram-pos)' }} />
              <h2 className="font-display text-2xl font-bold">
                Resistance Gene Explorer (AMR Reference)
              </h2>
            </div>
            <p className="mt-1 text-sm" style={{ color: 'var(--ink-2)' }}>
              Search by gene name (mecA, blaCTX-M, blaKPC, vanA, oprD, ermB) to see which classes it
              breaks.
            </p>
          </div>

          <div className="relative w-full sm:w-72">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2"
              style={{ color: 'var(--ink-3)' }}
            />
            <input
              type="text"
              value={geneQuery}
              onChange={(e) => setGeneQuery(e.target.value)}
              placeholder="Search gene or bug…"
              className="w-full rounded-lg border py-2 pl-9 pr-3 text-sm"
              style={{
                backgroundColor: 'var(--surface)',
                borderColor: 'var(--line-strong)',
                color: 'var(--ink)',
              }}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {filteredGenes.map((g) => (
            <div
              key={g.gene}
              className="rounded-xl border p-4"
              style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--line)' }}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-base font-bold" style={{ color: 'var(--cyan)' }}>
                  {g.gene}
                </span>
                <span className="text-xs" style={{ color: 'var(--ink-3)' }}>
                  {g.organisms}
                </span>
              </div>
              <p className="mt-2 text-xs leading-relaxed" style={{ color: 'var(--ink-2)' }}>
                {g.mechanism}
              </p>
              <div className="mt-3 space-y-1 border-t pt-2.5 text-xs" style={{ borderColor: 'var(--line)' }}>
                <div>
                  <span style={{ color: 'var(--gram-neg)' }}>Knocks out: </span>
                  <span style={{ color: 'var(--ink-2)' }}>{g.drugsKnockedOut}</span>
                </div>
                <div>
                  <span style={{ color: 'var(--atypical)' }}>Still active: </span>
                  <span style={{ color: 'var(--ink-2)' }}>{g.drugsStillActive}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
