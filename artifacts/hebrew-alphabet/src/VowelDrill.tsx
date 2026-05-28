import React, { useState, useEffect, useRef, useCallback } from 'react';

const VOWELS = [
  { char: 'אָ', name: 'Kamatz', sound: 'a', guide: 'ah as in father' },
  { char: 'אַ', name: 'Patach', sound: 'a', guide: 'ah as in father' },
  { char: 'אֵ', name: 'Tzeire', sound: 'ay', guide: 'ay as in they' },
  { char: 'אֶ', name: 'Segol', sound: 'eh', guide: 'eh as in bed' },
  { char: 'אִ', name: 'Chirik', sound: 'e', guide: 'ee as in bee' },
  { char: 'אֹ', name: 'Cholam', sound: 'o', guide: 'oh as in go' },
  { char: 'אֻ', name: 'Kubutz', sound: 'u', guide: 'oo as in moon' },
  { char: 'אוּ', name: 'Shuruk', sound: 'u', guide: 'oo as in moon' },
  { char: 'אְ', name: 'Sheva', sound: 'eh', guide: 'eh or silent' },
];

export default function VowelDrill() {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [typed, setTyped] = useState('');
  const [cardState, setCardState] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [feedback, setFeedback] = useState<string | null>(null);
  const [stats, setStats] = useState({ total: 0, correct: 0 });
  const inputRef = useRef<HTMLInputElement>(null);

  const pickNext = useCallback(() => {
    let nextIdx = Math.floor(Math.random() * VOWELS.length);
    if (nextIdx === currentIdx && VOWELS.length > 1) {
      nextIdx = (nextIdx + 1) % VOWELS.length;
    }
    setCurrentIdx(nextIdx);
    setTyped('');
    setCardState('idle');
    setFeedback(null);
    setTimeout(() => inputRef.current?.focus(), 30);
  }, [currentIdx]);

  useEffect(() => {
    pickNext();
  }, []);

  const handleSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (cardState !== 'idle' || !typed.trim()) return;

    const vowel = VOWELS[currentIdx];
    const isCorrect = typed.trim().toLowerCase() === vowel.sound.toLowerCase();
    
    setStats(prev => ({ total: prev.total + 1, correct: prev.correct + (isCorrect ? 1 : 0) }));

    if (isCorrect) {
      setFeedback('Correct!');
      setCardState('correct');
    } else {
      setFeedback(`Wrong! It's "${vowel.sound}" pronounced "${vowel.guide}"`);
      setCardState('wrong');
    }

    setTimeout(() => {
      pickNext();
    }, 2500);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSubmit();
    }
  };

  return (
    <div className="flex-1 flex flex-col max-w-2xl w-full mx-auto p-4 sm:p-6 pb-20 z-10">
      <div className="text-center mb-8">
        <h2 className="text-xl font-heading font-bold text-primary tracking-widest uppercase mb-1">
          Vowel Drill
        </h2>
        <p className="text-sm text-muted-foreground font-body">
          Type the sound (a, ay, eh, e, o, u)
        </p>
      </div>

      <div className="flex items-center justify-between mb-6 px-4">
        <div className="text-xs font-heading text-muted-foreground uppercase tracking-widest">
          Accuracy: <span className="text-primary">{stats.total > 0 ? Math.round((stats.correct / stats.total) * 100) : 0}%</span>
        </div>
        <div className="text-xs font-heading text-muted-foreground uppercase tracking-widest">
          Total: <span className="text-primary">{stats.total}</span>
        </div>
      </div>

      <div className={`w-full max-w-xs aspect-square bg-card border-2 rounded-2xl flex items-center justify-center mx-auto mb-8 transition-all duration-300 ${cardState === 'correct' ? 'border-correct card-correct-glow' : cardState === 'wrong' ? 'border-wrong card-wrong-glow' : 'border-card-border'}`}>
        <div className="text-hebrew select-none text-foreground leading-none">
          {VOWELS[currentIdx]?.char}
        </div>
      </div>

      <div className="h-12 mb-6 flex items-center justify-center text-center px-4">
        {feedback && (
          <div className={`text-lg font-body animate-in fade-in duration-300 ${cardState === 'correct' ? 'text-correct' : 'text-wrong'}`}>
            {feedback}
          </div>
        )}
      </div>

      <div className="relative w-full max-w-md mx-auto">
        <input
          ref={inputRef}
          type="text"
          value={typed}
          onChange={e => setTyped(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={cardState !== 'idle'}
          placeholder="Type sound..."
          className="w-full bg-card border-2 border-card-border rounded-xl p-4 text-xl font-heading text-center focus:outline-none focus:border-primary disabled:opacity-50 transition-all duration-200"
          autoComplete="off"
        />
        <button
          onClick={() => handleSubmit()}
          disabled={cardState !== 'idle' || !typed.trim()}
          className="mt-4 w-full py-4 bg-primary text-primary-foreground font-heading font-bold text-lg rounded-xl hover:opacity-90 transition-opacity tracking-wider disabled:opacity-30"
        >
          CHECK
        </button>
      </div>
    </div>
  );
}
