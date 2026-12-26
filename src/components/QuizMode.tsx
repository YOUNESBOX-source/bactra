import { useState } from 'react';
import { ArrowRight, Box, CheckCircle2, RotateCcw, Trophy, XCircle } from 'lucide-react';
import { QUIZ_QUESTIONS } from '../data/amrData';

interface QuizModeProps {
  onInspectDrug3D: (drugId: string) => void;
}

export function QuizMode({ onInspectDrug3D }: QuizModeProps) {
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  const q = QUIZ_QUESTIONS[index];
  const answered = selected !== null;

  const handleChoose = (optIdx: number) => {
    if (answered) return;
    setSelected(optIdx);
    if (optIdx === q.correctIndex) {
      setScore((s) => s + 1);
    }
  };

  const handleNext = () => {
    if (index + 1 >= QUIZ_QUESTIONS.length) {
      setFinished(true);
    } else {
      setIndex((i) => i + 1);
      setSelected(null);
    }
  };

  const handleRestart = () => {
    setIndex(0);
    setSelected(null);
    setScore(0);
    setFinished(false);
  };

  if (finished) {
    const pct = Math.round((score / QUIZ_QUESTIONS.length) * 100);
    return (
      <div
        className="mx-auto max-w-2xl rounded-xl border p-8 text-center"
        style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--line)' }}
      >
        <Trophy className="mx-auto h-10 w-10" style={{ color: 'var(--cyan)' }} />
        <h1 className="mt-4 font-display text-3xl font-bold">Ward Rounds Complete</h1>
        <div className="mt-2 font-mono text-4xl font-bold" style={{ color: 'var(--cyan)' }}>
          {score} / {QUIZ_QUESTIONS.length} ({pct}%)
        </div>
        <p className="mt-3 text-sm" style={{ color: 'var(--ink-2)' }}>
          {pct >= 80
            ? 'Strong infectious disease command — ready for clinical rotations and pharmacotherapy exams.'
            : 'Good run. Review the missed mechanisms in the 3D Explorer and try another round.'}
        </p>
        <button type="button" onClick={handleRestart} className="bx-btn-primary mt-6">
          <RotateCcw className="h-4 w-4" />
          Restart quiz
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-bold">Ward Rounds &amp; Exam Quiz</h1>
          <p className="mt-0.5 text-sm" style={{ color: 'var(--ink-2)' }}>
            Board-style infectious disease pharmacotherapy vignettes.
          </p>
        </div>
        <div className="font-mono text-sm">
          <span style={{ color: 'var(--ink-3)' }}>Case </span>
          <span style={{ color: 'var(--cyan)' }}>
            {index + 1} / {QUIZ_QUESTIONS.length}
          </span>
          <span className="ml-4" style={{ color: 'var(--ink-3)' }}>
            Score:{' '}
          </span>
          <span style={{ color: 'var(--atypical)' }}>{score}</span>
        </div>
      </div>

      {/* Question Card */}
      <div
        className="rounded-xl border p-6"
        style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--line)' }}
      >
        <p className="text-base font-medium leading-relaxed" style={{ color: 'var(--ink)' }}>
          {q.vignette}
        </p>

        <div className="mt-6 space-y-2.5">
          {q.options.map((opt, idx) => {
            const isCorrect = idx === q.correctIndex;
            const isPicked = idx === selected;

            let borderColor = 'var(--line-strong)';
            let bg = 'var(--bg)';
            if (answered) {
              if (isCorrect) {
                borderColor = 'var(--atypical)';
                bg = 'var(--atypical-soft)';
              } else if (isPicked) {
                borderColor = 'var(--gram-neg)';
                bg = 'var(--gram-neg-soft)';
              }
            }

            return (
              <button
                key={idx}
                type="button"
                disabled={answered}
                onClick={() => handleChoose(idx)}
                className="cursor-pointer flex w-full items-center justify-between gap-3 rounded-lg border px-4 py-3 text-left text-sm font-medium disabled:cursor-default"
                style={{ borderColor, backgroundColor: bg, color: 'var(--ink)' }}
              >
                <span>{opt}</span>
                {answered && isCorrect && (
                  <CheckCircle2 className="h-4 w-4 shrink-0" style={{ color: 'var(--atypical)' }} />
                )}
                {answered && isPicked && !isCorrect && (
                  <XCircle className="h-4 w-4 shrink-0" style={{ color: 'var(--gram-neg)' }} />
                )}
              </button>
            );
          })}
        </div>

        {/* Explanation + Next */}
        {answered && (
          <div
            className="mt-6 rounded-lg border p-4"
            style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--line-strong)' }}
          >
            <div className="text-xs font-semibold" style={{ color: 'var(--cyan)' }}>
              Explanation
            </div>
            <p className="mt-1 text-sm leading-relaxed" style={{ color: 'var(--ink-2)' }}>
              {q.explanation}
            </p>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => onInspectDrug3D(q.relatedDrugId)}
                className="bx-btn-ghost text-xs"
                style={{ padding: '0.45rem 0.9rem' }}
              >
                <Box className="h-3.5 w-3.5" />
                Inspect drug in 3D
              </button>

              <button type="button" onClick={handleNext} className="bx-btn-primary text-xs">
                {index + 1 >= QUIZ_QUESTIONS.length ? 'Finish quiz' : 'Next case'}
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
