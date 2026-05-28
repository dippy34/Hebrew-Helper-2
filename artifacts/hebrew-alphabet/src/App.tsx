import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import VowelSection from './VowelSection';

const LETTERS = [
  { char: 'א', name: 'Alef', sound: '(silent)' },
  { char: 'ב', name: 'Bet', sound: 'B/V' },
  { char: 'ג', name: 'Gimel', sound: 'G' },
  { char: 'ד', name: 'Dalet', sound: 'D' },
  { char: 'ה', name: 'He', sound: 'H' },
  { char: 'ו', name: 'Vav', sound: 'V' },
  { char: 'ז', name: 'Zayin', sound: 'Z' },
  { char: 'ח', name: 'Chet', sound: 'Ch' },
  { char: 'ט', name: 'Tet', sound: 'T' },
  { char: 'י', name: 'Yod', sound: 'Y' },
  { char: 'כ', name: 'Kaf', sound: 'K/Kh' },
  { char: 'ל', name: 'Lamed', sound: 'L' },
  { char: 'מ', name: 'Mem', sound: 'M' },
  { char: 'נ', name: 'Nun', sound: 'N' },
  { char: 'ס', name: 'Samech', sound: 'S' },
  { char: 'ע', name: 'Ayin', sound: '(silent)' },
  { char: 'פ', name: 'Peh', sound: 'P/F' },
  { char: 'צ', name: 'Tsadeh', sound: 'Ts' },
  { char: 'ק', name: 'Qof', sound: 'Q' },
  { char: 'ר', name: 'Resh', sound: 'R' },
  { char: 'ש', name: 'Shin', sound: 'Sh/S' },
  { char: 'ת', name: 'Tav', sound: 'T' },
];

const POOL_PRESETS = [5, 10, 15, 22];

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function buildChoices(correctIdx: number, activeCount: number, choiceCount: number | 'all'): number[] {
  const pool = Array.from({ length: activeCount }, (_, i) => i);
  const others = shuffle(pool.filter(i => i !== correctIdx));
  const numChoices = choiceCount === 'all' ? activeCount : Math.min(choiceCount, activeCount);
  return shuffle([correctIdx, ...others.slice(0, numChoices - 1)]);
}

function App() {
  const [section, setSection] = useState<'alphabet' | 'vowels'>('alphabet');
  const [poolSize, setPoolSize] = useState(22);
  const [activeCount, setActiveCount] = useState(2);
  const [mastery, setMastery] = useState<number[]>(new Array(22).fill(0));
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState(0);
  const [displayChoices, setDisplayChoices] = useState<number[]>([0, 1]);

  const [inputMode, setInputMode] = useState<'click' | 'type'>('click');
  // choiceCount: how many buttons to show. 'all' = show all active letters.
  const [choiceCount, setChoiceCount] = useState<number | 'all'>(2);

  const [showLevelUp, setShowLevelUp] = useState(false);
  const [showCompletion, setShowCompletion] = useState(false);
  const [showPoolPicker, setShowPoolPicker] = useState(false);
  const [pendingPoolSize, setPendingPoolSize] = useState(22);

  const [stats, setStats] = useState({ total: 0, correct: 0 });
  const [feedback, setFeedback] = useState<{ text: string; type: 'correct' | 'wrong' } | null>(null);
  const [cardState, setCardState] = useState<'default' | 'correct' | 'wrong'>('default');

  const [typedText, setTypedText] = useState('');
  const [selectedAutocomplete, setSelectedAutocomplete] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  // buttonStates keyed by LETTERS index
  const [buttonStates, setButtonStates] = useState<Record<number, 'correct' | 'wrong' | 'dim' | 'default'>>({});

  const activeLetters = useMemo(() => LETTERS.slice(0, activeCount), [activeCount]);

  const masteryRef = useRef(mastery); masteryRef.current = mastery;
  const activeCountRef = useRef(activeCount); activeCountRef.current = activeCount;
  const poolSizeRef = useRef(poolSize); poolSizeRef.current = poolSize;
  const currentQuestionIdxRef = useRef(currentQuestionIdx); currentQuestionIdxRef.current = currentQuestionIdx;
  const inputModeRef = useRef(inputMode); inputModeRef.current = inputMode;
  const choiceCountRef = useRef(choiceCount); choiceCountRef.current = choiceCount;
  const displayChoicesRef = useRef(displayChoices); displayChoicesRef.current = displayChoices;

  const pickNextQuestion = useCallback((currentMastery?: number[], currentActive?: number, currentIdx?: number) => {
    const m = currentMastery ?? masteryRef.current;
    const count = currentActive ?? activeCountRef.current;
    const prevIdx = currentIdx ?? currentQuestionIdxRef.current;

    const weights = Array.from({ length: count }, (_, i) => m[i] >= 4 ? 0 : Math.max(1, 4 - m[i]));
    const totalWeight = weights.reduce((a, b) => a + b, 0);
    let random = Math.random() * totalWeight;
    let selectedIdx = 0;
    for (let i = 0; i < weights.length; i++) {
      random -= weights[i];
      if (random <= 0) { selectedIdx = i; break; }
    }
    if (selectedIdx === prevIdx && count > 1) {
      selectedIdx = (selectedIdx + 1) % count;
    }

    const choices = buildChoices(selectedIdx, count, choiceCountRef.current);

    setCurrentQuestionIdx(selectedIdx);
    setDisplayChoices(choices);
    setCardState('default');
    setFeedback(null);
    setButtonStates({});
    setTypedText('');
    setSelectedAutocomplete(0);
    if (inputModeRef.current === 'type') {
      setTimeout(() => inputRef.current?.focus(), 10);
    }
  }, []);

  // When choiceCount changes mid-session, refresh the current question's choices
  const refreshChoices = useCallback(() => {
    const choices = buildChoices(
      currentQuestionIdxRef.current,
      activeCountRef.current,
      choiceCountRef.current
    );
    setDisplayChoices(choices);
    setButtonStates({});
  }, []);

  const handleAnswer = (answerIdx: number, typedAnswer?: string) => {
    if (cardState !== 'default') return;

    const isCorrect = answerIdx === currentQuestionIdx;
    setStats(prev => ({ total: prev.total + 1, correct: prev.correct + (isCorrect ? 1 : 0) }));

    let nextMastery: number[];

    if (isCorrect) {
      setFeedback({ text: 'Correct! \u2713', type: 'correct' });
      setCardState('correct');
      nextMastery = masteryRef.current.map((v, i) =>
        i === currentQuestionIdx ? Math.min(4, v + 1) : v
      );
      setMastery(nextMastery);
      if (inputMode === 'click') {
        const nb: Record<number, 'correct' | 'wrong' | 'dim' | 'default'> = {};
        displayChoicesRef.current.forEach(idx => { nb[idx] = idx === answerIdx ? 'correct' : 'dim'; });
        setButtonStates(nb);
      }
    } else {
      const correctName = LETTERS[currentQuestionIdx].name;
      if (inputMode === 'type' && typedAnswer !== undefined) {
        setFeedback({ text: `\u2717 ${typedAnswer || 'empty'} \u2192 correct: ${correctName}`, type: 'wrong' });
      } else {
        setFeedback({ text: `That's ${correctName} (${LETTERS[currentQuestionIdx].sound})`, type: 'wrong' });
      }
      setCardState('wrong');
      nextMastery = masteryRef.current.map((v, i) =>
        i === currentQuestionIdx ? Math.max(0, v - 1) : v
      );
      setMastery(nextMastery);
      if (inputMode === 'click') {
        const nb: Record<number, 'correct' | 'wrong' | 'dim' | 'default'> = {};
        displayChoicesRef.current.forEach(idx => {
          if (idx === answerIdx) nb[idx] = 'wrong';
          else if (idx === currentQuestionIdx) nb[idx] = 'default';
          else nb[idx] = 'dim';
        });
        setButtonStates(nb);
      }
    }

    const capturedMastery = nextMastery!;
    const capturedCount = activeCountRef.current;
    const capturedPoolSize = poolSizeRef.current;
    const capturedIdx = currentQuestionIdx;

    setTimeout(() => {
      const allMastered = capturedMastery.slice(0, capturedCount).every(m => m >= 4);
      if (allMastered) {
        if (capturedCount >= capturedPoolSize) {
          setShowCompletion(true);
        } else {
          setShowLevelUp(true);
        }
      } else {
        pickNextQuestion(capturedMastery, capturedCount, capturedIdx);
      }
    }, 1200);
  };

  const handleLevelUpContinue = () => {
    const newCount = Math.min(activeCountRef.current + 1, poolSizeRef.current);
    const freshMastery = new Array(22).fill(0);
    setShowLevelUp(false);
    setActiveCount(newCount);
    setMastery(freshMastery);
    setTimeout(() => pickNextQuestion(freshMastery, newCount, -1), 50);
  };

  useEffect(() => { pickNextQuestion(); }, []);

  const resetGame = useCallback((newPoolSize: number) => {
    const freshMastery = new Array(22).fill(0);
    const startCount = newPoolSize;
    setPoolSize(newPoolSize);
    setActiveCount(startCount);
    setMastery(freshMastery);
    setStats({ total: 0, correct: 0 });
    setShowCompletion(false);
    setShowLevelUp(false);
    setShowPoolPicker(false);
    setTimeout(() => pickNextQuestion(freshMastery, startCount, -1), 50);
  }, [pickNextQuestion]);

  const startOver = () => resetGame(poolSizeRef.current);

  const autocompleteOptions = useMemo(() => {
    if (!typedText) return activeLetters.map((l, i) => ({ ...l, i }));
    const lower = typedText.toLowerCase();
    return activeLetters
      .map((l, i) => ({ ...l, i }))
      .filter(l => l.name.toLowerCase().includes(lower))
      .sort((a, b) => {
        const aStarts = a.name.toLowerCase().startsWith(lower);
        const bStarts = b.name.toLowerCase().startsWith(lower);
        if (aStarts && !bStarts) return -1;
        if (!aStarts && bStarts) return 1;
        return 0;
      });
  }, [typedText, activeLetters]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (cardState !== 'default') return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedAutocomplete(prev => (prev + 1) % Math.max(1, autocompleteOptions.length));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedAutocomplete(prev => (prev - 1 + autocompleteOptions.length) % Math.max(1, autocompleteOptions.length));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const exactMatch = activeLetters.findIndex(l => l.name.toLowerCase() === typedText.toLowerCase());
      if (exactMatch !== -1) {
        handleAnswer(exactMatch, typedText);
      } else if (autocompleteOptions.length > 0) {
        handleAnswer(autocompleteOptions[selectedAutocomplete].i, typedText);
      } else {
        handleAnswer(-1, typedText);
      }
    }
  };

  const choiceOptions: (number | 'all')[] = [2, 3, 4, 'all'];

  const completedLetterCount = poolSize === 22 ? 'all 22' : `${poolSize}`;

  if (showCompletion) {
    return (
      <div className="min-h-screen w-full flex items-center justify-center relative overflow-hidden bg-background text-foreground">
        <div className="absolute inset-0 bg-grid-gold pointer-events-none z-0 opacity-50" />
        <div className="z-10 text-center flex flex-col items-center p-8 bg-card border border-card-border rounded-xl shadow-2xl max-w-md w-full">
          <div className="text-6xl mb-6">&#x1F3C6;</div>
          <h1 className="text-4xl font-heading font-bold text-primary mb-2">Complete!</h1>
          <p className="text-lg text-muted-foreground mb-6 font-body">
            You mastered {completedLetterCount} letters.
          </p>
          <div className="flex gap-8 mb-8">
            <div>
              <div className="font-bold text-foreground text-3xl">{stats.total}</div>
              <div className="text-sm text-muted-foreground uppercase tracking-widest font-heading">Questions</div>
            </div>
            <div>
              <div className="font-bold text-foreground text-3xl">
                {stats.total > 0 ? Math.round((stats.correct / stats.total) * 100) : 0}%
              </div>
              <div className="text-sm text-muted-foreground uppercase tracking-widest font-heading">Accuracy</div>
            </div>
          </div>
          <button onClick={startOver} data-testid="button-start-over"
            className="px-8 py-3 bg-primary text-primary-foreground font-heading font-bold rounded hover:opacity-90 transition-opacity w-full text-lg tracking-wider mb-3">
            PLAY AGAIN
          </button>
          <button onClick={() => { setShowCompletion(false); setShowPoolPicker(true); setPendingPoolSize(poolSize); }}
            data-testid="button-change-pool"
            className="px-8 py-3 border border-card-border text-muted-foreground font-heading font-semibold rounded hover:border-primary hover:text-foreground transition-colors w-full tracking-wider text-sm">
            CHANGE LETTER COUNT
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full relative bg-background text-foreground flex flex-col">
      <div className="absolute inset-0 bg-grid-gold pointer-events-none z-0" />

      {/* Site header + section nav */}
      <div className="z-10 pt-5 pb-0 text-center">
        <h1 className="text-3xl sm:text-4xl font-heading font-bold text-primary tracking-wider">
          &#x05D4;&#x05D0;&#x05DC;&#x05E4;&#x05D1;&#x05D9;&#x05EA;
        </h1>
        <h2 className="text-base sm:text-lg font-heading text-muted-foreground mt-1 tracking-widest uppercase mb-4">
          The Hebrew Alphabet
        </h2>
        {/* Section tabs */}
        <div className="flex justify-center mb-0">
          <div className="flex border-b border-card-border w-full max-w-2xl">
            <button
              onClick={() => setSection('alphabet')}
              data-testid="section-alphabet"
              className={`flex-1 py-2.5 font-heading font-semibold text-sm tracking-widest uppercase transition-colors border-b-2 -mb-px ${section === 'alphabet' ? 'border-primary text-primary' : 'border-transparent text-muted-foreground hover:text-foreground'}`}>
              Alphabet Drill
            </button>
            <button
              onClick={() => setSection('vowels')}
              data-testid="section-vowels"
              className={`flex-1 py-2.5 font-heading font-semibold text-sm tracking-widest uppercase transition-colors border-b-2 -mb-px ${section === 'vowels' ? 'border-primary text-primary' : 'border-transparent text-muted-foreground hover:text-foreground'}`}>
              Vowel Reading
            </button>
          </div>
        </div>
      </div>

      {/* Vowel section */}
      {section === 'vowels' && (
        <div className="z-10 flex-1 flex flex-col">
          <VowelSection />
        </div>
      )}

      {/* Alphabet drill section */}
      {section === 'alphabet' && (
      <main className="z-10 flex-1 flex flex-col max-w-3xl w-full mx-auto p-4 sm:p-6 pb-20">
        <header className="sr-only">
          <h1>Alphabet Drill</h1>
        </header>

        {/* Pool size selector */}
        <div className="flex items-center justify-center gap-2 mb-4">
          <span className="text-xs font-heading text-muted-foreground uppercase tracking-widest">Letters:</span>
          <div className="flex gap-1">
            {POOL_PRESETS.map(n => (
              <button key={n} onClick={() => { if (n !== poolSize) { setPendingPoolSize(n); setShowPoolPicker(true); } }}
                data-testid={`pool-preset-${n}`}
                className={`px-3 py-1 rounded text-xs font-heading font-semibold tracking-wide transition-all duration-200 border ${poolSize === n ? 'bg-primary text-primary-foreground border-primary' : 'border-card-border text-muted-foreground hover:border-primary hover:text-foreground'}`}>
                {n === 22 ? 'All' : n}
              </button>
            ))}
            {!POOL_PRESETS.includes(poolSize) && (
              <button onClick={() => { setPendingPoolSize(poolSize); setShowPoolPicker(true); }}
                data-testid="pool-custom-active"
                className="px-3 py-1 rounded text-xs font-heading font-semibold tracking-wide border bg-primary text-primary-foreground border-primary">
                {poolSize}
              </button>
            )}
            <button onClick={() => { setPendingPoolSize(poolSize); setShowPoolPicker(true); }}
              data-testid="pool-custom-open"
              className="px-2 py-1 rounded text-xs font-heading text-muted-foreground border border-card-border hover:border-primary hover:text-foreground transition-all duration-200"
              title="Custom amount">
              &#x22EF;
            </button>
          </div>
        </div>

        {/* Progress bar */}
        <div className="flex items-center gap-3 mb-4">
          <div className="h-2 flex-1 bg-card border border-card-border rounded overflow-hidden">
            <div className="h-full bg-primary transition-all duration-500"
              style={{ width: `${(activeCount / poolSize) * 100}%` }} />
          </div>
          <div className="text-xs font-heading font-semibold whitespace-nowrap text-muted-foreground">
            {activeCount} / {poolSize} unlocked
          </div>
        </div>

        {/* Mode + Choices toggles */}
        <div className="flex items-center justify-center gap-3 mb-4 flex-wrap">
          <div className="flex bg-card p-1 rounded border border-card-border">
            <button
              className={`px-5 py-1.5 font-heading font-semibold text-sm rounded transition-all duration-200 ${inputMode === 'click' ? 'bg-primary text-primary-foreground shadow' : 'text-muted-foreground hover:text-foreground'}`}
              onClick={() => setInputMode('click')}
              data-testid="toggle-click">
              CLICK
            </button>
            <button
              className={`px-5 py-1.5 font-heading font-semibold text-sm rounded transition-all duration-200 ${inputMode === 'type' ? 'bg-primary text-primary-foreground shadow' : 'text-muted-foreground hover:text-foreground'}`}
              onClick={() => { setInputMode('type'); setTimeout(() => inputRef.current?.focus(), 10); }}
              data-testid="toggle-type">
              TYPE
            </button>
          </div>

          {/* Choices count — only meaningful in click mode */}
          {inputMode === 'click' && (
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-heading text-muted-foreground uppercase tracking-widest">Choices:</span>
              <div className="flex gap-1">
                {choiceOptions.map(opt => (
                  <button
                    key={String(opt)}
                    onClick={() => {
                      setChoiceCount(opt);
                      choiceCountRef.current = opt;
                      if (cardState === 'default') refreshChoices();
                    }}
                    data-testid={`choice-count-${opt}`}
                    className={`px-2.5 py-1 rounded text-xs font-heading font-semibold tracking-wide transition-all duration-200 border ${choiceCount === opt ? 'bg-primary text-primary-foreground border-primary' : 'border-card-border text-muted-foreground hover:border-primary hover:text-foreground'}`}>
                    {opt === 'all' ? 'All' : opt}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Active letter pips */}
        <div className="overflow-x-auto pb-3 mb-4 hide-scrollbar">
          <div className="flex gap-5 min-w-max justify-center">
            {activeLetters.map((l, i) => (
              <div key={i} className="flex flex-col items-center gap-2 min-w-[2.5rem]">
                <div className="text-2xl font-serif text-foreground leading-none">{l.char}</div>
                <div className="flex gap-1">
                  {[0, 1, 2, 3].map(dotIdx => (
                    <div key={dotIdx}
                      className={`w-2 h-2 rounded-full transition-all duration-300 ${mastery[i] > dotIdx ? 'bg-primary dot-glow' : 'border border-muted-foreground/30 bg-transparent'}`}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Question card + answer area */}
        <div className="flex-1 flex flex-col items-center">
          <div
            className={`w-full max-w-xs aspect-square bg-card border-2 rounded-2xl flex items-center justify-center mb-4 transition-all duration-300 ${cardState === 'correct' ? 'border-correct card-correct-glow' : cardState === 'wrong' ? 'border-wrong card-wrong-glow' : 'border-card-border'}`}
            key={currentQuestionIdx}>
            <div className="text-hebrew select-none text-foreground leading-none">
              {LETTERS[currentQuestionIdx]?.char}
            </div>
          </div>

          <div className="h-8 mb-4 flex items-center justify-center">
            {feedback && (
              <div className={`text-lg font-body animate-in fade-in duration-300 ${feedback.type === 'correct' ? 'text-correct' : 'text-wrong'}`}>
                {feedback.text}
              </div>
            )}
          </div>

          <div className="w-full max-w-2xl">
            {inputMode === 'click' ? (
              <div className={`grid gap-3 ${displayChoices.length <= 2 ? 'grid-cols-2 max-w-sm mx-auto' : displayChoices.length === 3 ? 'grid-cols-3' : 'grid-cols-2 sm:grid-cols-4'}`}>
                {displayChoices.map((letterIdx, i) => {
                  const l = LETTERS[letterIdx];
                  const state = buttonStates[letterIdx] || 'default';
                  let extra = '';
                  if (state === 'correct') extra = 'btn-correct';
                  else if (state === 'wrong') extra = 'btn-wrong';
                  else if (state === 'dim') extra = 'opacity-25';
                  else extra = 'hover:border-primary btn-default-hover';
                  return (
                    <button key={`${letterIdx}-${i}`}
                      onClick={() => handleAnswer(letterIdx)}
                      disabled={cardState !== 'default'}
                      data-testid={`button-answer-${letterIdx}`}
                      className={`p-4 rounded-xl border-2 border-card-border transition-all duration-300 flex flex-col items-center justify-center gap-2 bg-card disabled:cursor-default ${extra}`}>
                      <div className="text-3xl font-serif">{l.char}</div>
                      <div className="font-heading text-xs tracking-wider uppercase">{l.name}</div>
                      <div className="text-xs text-muted-foreground">{l.sound}</div>
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="relative w-full max-w-md mx-auto">
                <input ref={inputRef} type="text" value={typedText}
                  onChange={e => { setTypedText(e.target.value); setSelectedAutocomplete(0); }}
                  onKeyDown={handleKeyDown}
                  disabled={cardState !== 'default'}
                  placeholder="Type letter name..."
                  className="w-full bg-card border-2 border-card-border rounded-xl p-4 text-xl font-heading text-center focus:outline-none focus:border-primary disabled:opacity-50 transition-all duration-200"
                  data-testid="input-answer" />
                {typedText && cardState === 'default' && autocompleteOptions.length > 0 && (
                  <div className="absolute top-full left-0 right-0 mt-1 bg-card border border-primary rounded-xl overflow-hidden shadow-2xl z-50">
                    {autocompleteOptions.map((opt, idx) => (
                      <div key={opt.i} onClick={() => handleAnswer(opt.i, typedText)}
                        className={`px-4 py-3 flex items-center justify-between cursor-pointer transition-colors ${idx === selectedAutocomplete ? 'bg-primary text-primary-foreground' : 'hover:bg-primary/20 text-foreground'}`}>
                        <span className="font-heading tracking-wide">{opt.name}</span>
                        <span className="font-serif text-2xl">{opt.char}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </main>
      )}

      {/* Level-up overlay */}
      {showLevelUp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="bg-card border-2 border-primary rounded-2xl p-8 max-w-sm w-full text-center flex flex-col items-center shadow-2xl animate-in zoom-in-95 duration-300">
            <div className="text-5xl mb-4">&#x1F513;</div>
            <h2 className="text-xl font-heading font-bold text-primary mb-2 tracking-widest uppercase">New Letter Unlocked</h2>
            <div className="text-9xl font-serif text-foreground mb-3 leading-none">{LETTERS[activeCount]?.char}</div>
            <div className="text-2xl font-heading text-foreground mb-1">{LETTERS[activeCount]?.name}</div>
            <div className="text-muted-foreground font-body mb-8">{LETTERS[activeCount]?.sound}</div>
            <button onClick={handleLevelUpContinue} data-testid="button-continue"
              className="w-full py-4 bg-primary text-primary-foreground font-heading font-bold text-lg rounded-xl hover:opacity-90 transition-opacity tracking-wider">
              LET'S GO &#x2192;
            </button>
          </div>
        </div>
      )}

      {/* Pool size picker modal */}
      {showPoolPicker && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="bg-card border-2 border-card-border rounded-2xl p-8 max-w-sm w-full text-center flex flex-col items-center shadow-2xl animate-in zoom-in-95 duration-300">
            <h2 className="text-xl font-heading font-bold text-primary mb-2 tracking-widest uppercase">Choose Letter Pool</h2>
            <p className="text-sm text-muted-foreground font-body mb-6">
              Pick how many letters to study. You'll unlock them one by one as you master them.
            </p>
            <div className="flex flex-wrap justify-center gap-2 mb-6 max-w-[260px]">
              {LETTERS.map((l, i) => (
                <button key={i} onClick={() => setPendingPoolSize(Math.max(2, i + 1))}
                  data-testid={`pool-letter-${i}`}
                  className={`w-9 h-9 rounded-lg border text-base font-serif flex items-center justify-center transition-all duration-150 ${i < pendingPoolSize ? 'border-primary bg-primary/20 text-foreground' : 'border-card-border text-muted-foreground/40'}`}>
                  {l.char}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-4 mb-8">
              <button onClick={() => setPendingPoolSize(p => Math.max(2, p - 1))} data-testid="pool-decrement"
                className="w-10 h-10 rounded-lg border-2 border-card-border text-foreground font-heading font-bold text-lg hover:border-primary transition-colors flex items-center justify-center">
                &#x2212;
              </button>
              <div className="text-center">
                <div className="text-3xl font-heading font-bold text-primary w-16">{pendingPoolSize}</div>
                <div className="text-xs text-muted-foreground font-heading uppercase tracking-widest">letters</div>
              </div>
              <button onClick={() => setPendingPoolSize(p => Math.min(22, p + 1))} data-testid="pool-increment"
                className="w-10 h-10 rounded-lg border-2 border-card-border text-foreground font-heading font-bold text-lg hover:border-primary transition-colors flex items-center justify-center">
                &#x2B;
              </button>
            </div>
            <button onClick={() => resetGame(pendingPoolSize)} data-testid="pool-confirm"
              className="w-full py-4 bg-primary text-primary-foreground font-heading font-bold text-base rounded-xl hover:opacity-90 transition-opacity tracking-wider mb-3">
              START WITH {pendingPoolSize} LETTERS
            </button>
            <button onClick={() => setShowPoolPicker(false)} data-testid="pool-cancel"
              className="text-sm text-muted-foreground font-heading hover:text-foreground transition-colors">
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
