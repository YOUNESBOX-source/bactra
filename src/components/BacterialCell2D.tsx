import { TARGET_SITES } from '../data/antibiotics';
import type { TargetSiteId } from '../types/microbiology';

interface BacterialCell2DProps {
  activeTarget: TargetSiteId;
  gramType: 'gram_pos' | 'gram_neg';
  onGramTypeChange?: (gram: 'gram_pos' | 'gram_neg') => void;
  onSelectTarget?: (target: TargetSiteId) => void;
}

export function BacterialCell2D({
  activeTarget,
  gramType,
  onGramTypeChange,
  onSelectTarget,
}: BacterialCell2DProps) {
  const meta = TARGET_SITES[activeTarget];
  const isGramNeg = gramType === 'gram_neg';

  return (
    <div
      className="overflow-hidden rounded-xl border bx-grid-bg"
      style={{
        backgroundColor: 'var(--surface)',
        borderColor: 'var(--line)',
      }}
    >
      <div
        className="flex flex-wrap items-center justify-between gap-2 border-b px-4 py-2.5"
        style={{ borderColor: 'var(--line)' }}
      >
        <div className="flex items-center gap-2 text-xs font-medium" style={{ color: 'var(--ink)' }}>
          <span className="h-2 w-2 rounded-full" style={{ backgroundColor: meta.color }} />
          <span>2D schematic — {meta.label}</span>
        </div>

        {onGramTypeChange && (
          <div className="flex gap-1 text-[11px]">
            <button
              type="button"
              onClick={() => onGramTypeChange('gram_pos')}
              className="cursor-pointer rounded-full border px-2.5 py-0.5 font-medium"
              style={{
                borderColor: gramType === 'gram_pos' ? 'var(--gram-pos)' : 'var(--line-strong)',
                backgroundColor: gramType === 'gram_pos' ? 'var(--gram-pos-soft)' : 'transparent',
                color: gramType === 'gram_pos' ? 'var(--gram-pos)' : 'var(--ink-3)',
              }}
            >
              Gram+
            </button>
            <button
              type="button"
              onClick={() => onGramTypeChange('gram_neg')}
              className="cursor-pointer rounded-full border px-2.5 py-0.5 font-medium"
              style={{
                borderColor: gramType === 'gram_neg' ? 'var(--gram-neg)' : 'var(--line-strong)',
                backgroundColor: gramType === 'gram_neg' ? 'var(--gram-neg-soft)' : 'transparent',
                color: gramType === 'gram_neg' ? 'var(--gram-neg)' : 'var(--ink-3)',
              }}
            >
              Gram−
            </button>
          </div>
        )}
      </div>

      <div className="flex items-center justify-center px-4 py-6">
        <svg
          viewBox="0 0 560 270"
          className="h-auto w-full max-w-[540px]"
          role="img"
          aria-label={`2D bacterial cell diagram highlighting ${meta.label}`}
        >
          {/* Outer LPS Membrane (Gram-Negative) */}
          {isGramNeg && (
            <rect
              x="44"
              y="26"
              width="472"
              height="218"
              rx="109"
              fill="rgba(251, 113, 133, 0.06)"
              stroke="#FB7185"
              strokeWidth="2.5"
              strokeDasharray="8 5"
            />
          )}

          {/* Peptidoglycan Cell Wall */}
          <rect
            x="64"
            y="44"
            width="432"
            height="182"
            rx="91"
            fill={activeTarget === 'cell_wall' ? 'rgba(34, 211, 238, 0.14)' : 'rgba(167, 139, 250, 0.05)'}
            stroke={activeTarget === 'cell_wall' ? '#22D3EE' : isGramNeg ? '#FB7185' : '#A78BFA'}
            strokeWidth={activeTarget === 'cell_wall' ? 5 : isGramNeg ? 2.5 : 5}
            className="cursor-pointer"
            onClick={() => onSelectTarget?.('cell_wall')}
          />

          {/* Inner Cytoplasmic Membrane */}
          <rect
            x="84"
            y="62"
            width="392"
            height="146"
            rx="73"
            fill={activeTarget === 'membrane' ? 'rgba(249, 115, 22, 0.16)' : '#0B101A'}
            stroke={activeTarget === 'membrane' ? '#F97316' : '#334155'}
            strokeWidth={activeTarget === 'membrane' ? 3.5 : 1.5}
            className="cursor-pointer"
            onClick={() => onSelectTarget?.('membrane')}
          />

          {/* Nucleoid DNA / Gyrase */}
          <g
            className="cursor-pointer"
            onClick={() => onSelectTarget?.('dna_nucleic')}
            opacity={activeTarget === 'dna_nucleic' ? 1 : 0.45}
          >
            <path
              d="M 220 135 C 232 98, 265 98, 278 135 C 292 172, 326 172, 338 135 C 326 98, 292 98, 278 135 C 265 172, 232 172, 220 135 Z"
              fill="none"
              stroke="#FBBF24"
              strokeWidth={activeTarget === 'dna_nucleic' ? 4.5 : 2.5}
            />
            <text x="279" y="185" textAnchor="middle" fill="#FBBF24" className="font-mono text-[11px]">
              DNA / gyrase
            </text>
          </g>

          {/* 30S Ribosome cluster */}
          <g
            className="cursor-pointer"
            onClick={() => onSelectTarget?.('ribosome_30s')}
            opacity={activeTarget === 'ribosome_30s' ? 1 : 0.45}
          >
            <circle cx="152" cy="112" r="11" fill="#A78BFA" />
            <circle cx="176" cy="156" r="11" fill="#A78BFA" />
            <text x="160" y="186" textAnchor="middle" fill="#A78BFA" className="font-mono text-[11px]">
              30S
            </text>
          </g>

          {/* 50S Ribosome cluster */}
          <g
            className="cursor-pointer"
            onClick={() => onSelectTarget?.('ribosome_50s')}
            opacity={activeTarget === 'ribosome_50s' ? 1 : 0.45}
          >
            <circle cx="164" cy="126" r="15" fill="#FB7185" />
            <circle cx="188" cy="142" r="15" fill="#FB7185" />
            <text x="195" y="110" textAnchor="middle" fill="#FB7185" className="font-mono text-[11px]">
              50S
            </text>
          </g>

          {/* Folate Pathway */}
          <g
            className="cursor-pointer"
            onClick={() => onSelectTarget?.('folate')}
            opacity={activeTarget === 'folate' ? 1 : 0.45}
          >
            <circle cx="388" cy="124" r="14" fill="none" stroke="#34D399" strokeWidth="3.5" />
            <circle cx="410" cy="140" r="14" fill="none" stroke="#34D399" strokeWidth="3.5" />
            <text x="398" y="176" textAnchor="middle" fill="#34D399" className="font-mono text-[11px]">
              Folate (DHPS/DHFR)
            </text>
          </g>

          {/* Labels */}
          <text x="280" y="18" textAnchor="middle" fill={isGramNeg ? '#FB7185' : '#A78BFA'} className="font-mono text-[11px]">
            {isGramNeg ? 'Outer LPS membrane + porins (Gram−)' : 'Thick peptidoglycan wall (Gram+)'}
          </text>
        </svg>
      </div>

      <div
        className="border-t px-4 py-2.5 text-xs"
        style={{
          borderColor: 'var(--line)',
          backgroundColor: 'rgba(8, 11, 17, 0.65)',
          color: 'var(--ink-2)',
        }}
      >
        <strong style={{ color: meta.color }}>{meta.label}:</strong> {meta.description}
      </div>
    </div>
  );
}
