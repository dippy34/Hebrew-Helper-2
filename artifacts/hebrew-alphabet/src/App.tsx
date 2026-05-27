import React, { useState, useEffect, useMemo, useRef } from 'react';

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

function App() {
  const [activeCount, setActiveCount] = useState(2);
  const [mastery, setMastery] = useState<number[]>(new Array(22).fill(0));
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState(0);
  const [inputMode, setInputMode] = useState<'click' | 'type'>('click');
  const [showLevelUp, setShowLevelUp] = useState(false);
  const [showCompletion, setShowCompletion] = useState(false);

  const [stats, setStats] = useState({ total: 0, correct: 0 });
  const [feedback, setFeedback] = useState<{ text: string; type: 'correct' | 'wrong' } | null>(null);
  const [cardState, setCardState] = useState<'default' | 'correct' | 'wrong'>('default');

  const [typedText, setTypedText] = useState('');
  const [selectedAutocomplete, setSelectedAutocomplete] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const [buttonStates, setButtonStates] = useState<Record<number, 'correct' | 'wrong' | 'dim' | 'default'>>({});

  const activeLetters = useMemo(() => LETTERS.slice(0, activeCount), [activeCount]);

  const masteryRef = useRef(mastery);
  masteryRef.current = mastery;

  const activeCountRef = useRef(activeCount);
  activeCountRef.current = activeCount;

  const currentQuestionIdxRef = useRef(currentQuestionIdx);
  currentQuestionIdxRef.current = currentQuestionIdx;

  const inputModeRef = useRef(inputMode);
  inputModeRef.current = inputMode;

  const pickNextQuestion = (currentMastery?: number[], currentActive?: number, currentIdx?: number) => {
    const m = currentMastery ?? masteryRef.current;
    const count = currentActive ?? activeCountRef.current;
    const prevIdx = currentIdx ?? currentQuestionIdxRef.current;
    const letters = LETTERS.slice(0, count);

    const weights = letters.map((_, i) => Math.max(1, 4 - m[i]));
    const totalWeight = weights.reduce((a, b) => a + b, 0);
    let random = Math.random() * totalWeight;
    let selectedIdx = 0;
    for (let i = 0; i < weights.length; i++) {
      random -= weights[i];
      if (random <= 0) {
        selectedIdx = i;
        break;
      }
    }
    if (selectedIdx === prevIdx && count > 1) {
      selectedIdx = (selectedIdx + 1) % count;
    }
    setCurrentQuestionIdx(selectedIdx);
    setCardState('default');
    setFeedback(null);
    setButtonStates({});
    setTypedText('');
    setSelectedAutocomplete(0);
    if (inputModeRef.current === 'type') {
      setTimeout(() => inputRef.current?.focus(), 10);
    }
  };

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
        const newButtonStates: Record<number, 'correct' | 'wrong' | 'dim' | 'default'> = {};
        activeLetters.forEach((_, i) => {
          newButtonStates[i] = i === answerIdx ? 'correct' : 'dim';
        });
        setButtonStates(newButtonStates);
      }
    } else {
      const correctName = LETTERS[currentQuestionIdx].name;
      if (inputMode === 'type' && typedAnswer !== undefined) {
        setFeedback({ text: `\u2717 ${typedAnswer || 'empty'} \u2192 correct: ${correctName}`, type: 'wrong' });
      } else {
        setFeedback({ text: `That's ${LETTERS[currentQuestionIdx].name} (${LETTERS[currentQuestionIdx].sound})`, type: 'wrong' });
      }
      setCardState('wrong');
      nextMastery = masteryRef.current.map((v, i) =>
        i === currentQuestionIdx ? Math.max(0, v - 1) : v
      );
      setMastery(nextMastery);
      if (inputMode === 'click') {
        const newButtonStates: Record<number, 'correct' | 'wrong' | 'dim' | 'default'> = {};
        activeLetters.forEach((_, i) => {
          if (i === answerIdx) newButtonStates[i] = 'wrong';
          else if (i === currentQuestionIdx) newButtonStates[i] = 'default';
          else newButtonStates[i] = 'dim';
        });
        setButtonStates(newButtonStates);
      }
    }

    const capturedMastery = nextMastery!;
    const capturedCount = activeCountRef.current;
    const capturedIdx = currentQuestionIdx;

    setTimeout(() => {
      const allMastered = capturedMastery.slice(0, capturedCount).every(m => m >= 4);
      if (allMastered) {
        if (capturedCount === 22) {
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
    const newCount = activeCountRef.current + 1;
    const freshMastery = new Array(22).fill(0);
    setShowLevelUp(false);
    setActiveCount(newCount);
    setMastery(freshMastery);
    setTimeout(() => pickNextQuestion(freshMastery, newCount, -1), 50);
  };

  useEffect(() => {
    pickNextQuestion();
  }, []);

  const startOver = () => {
    const freshMastery = new Array(22).fill(0);
    setActiveCount(2);
    setMastery(freshMastery);
    setStats({ total: 0, correct: 0 });
    setShowCompletion(false);
    setShowLevelUp(false);
    setTimeout(() => pickNextQuestion(freshMastery, 2, -1), 50);
  };

  const autocompleteOptions = useMemo(() => {
    if (!typedText) return activeLetters.map((l, i) => ({ ...l, i }));
    const lower = typedText.toLowerCase();
    return activeLetters
      .map((l, i) => ({ ...l, i }))
      .filter(l => l.name.toLowerCase().includes(lower));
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
        const sel = autocompleteOptions[selectedAutocomplete];
        handleAnswer(sel.i, typedText);
      } else {
        handleAnswer(-1, typedText);
      }
    }
  };

  if (showCompletion) {
    return (
      <div className="min-h-screen w-full flex items-center justify-center relative overflow-hidden bg-background text-foreground">
        <div className="absolute inset-0 bg-grid-gold pointer-events-none z-0 opacity-50" />
        <div className="z-10 text-center flex flex-col items-center p-8 bg-card border border-card-border rounded-xl shadow-2xl max-w-md w-full">
          <div className="text-6xl mb-6">&#x1F3C6;</div>
          <h1 className="text-4xl font-heading font-bold text-primary mb-2">Complete!</h1>
          <p className="text-lg text-muted-foreground mb-6 font-body">You have mastered all 22 letters.</p>
          <div className="flex gap-8 mb-8 text-xl">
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
          <button
            onClick={startOver}
            data-testid="button-start-over"
            className="px-8 py-3 bg-primary text-primary-foreground font-heading font-bold rounded hover:opacity-90 transition-opacity w-full text-lg tracking-wider"
          >
            START OVER
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full relative bg-background text-foreground flex flex-col">
      <div className="absolute inset-0 bg-grid-gold pointer-events-none z-0" />

      <main className="z-10 flex-1 flex flex-col max-w-3xl w-full mx-auto p-4 sm:p-6 pb-20">
        <header className="text-center mb-6 mt-4">
          <h1 className="text-3xl sm:text-4xl font-heading font-bold text-primary tracking-wider">&#x05D4;&#x05D0;&#x05DC;&#x05E4;&#x05D1;&#x05D9;&#x05EA;</h1>
          <h2 className="text-base sm:text-lg font-heading text-muted-foreground mt-1 tracking-widest uppercase">The Hebrew Alphabet</h2>
        </header>

        <div className="flex items-center gap-3 mb-6">
          <div className="h-2 flex-1 bg-card border border-card-border rounded overflow-hidden">
            <div
              className="h-full bg-primary transition-all duration-500"
              style={{ width: `${(activeCount / 22) * 100}%` }}
            />
          </div>
          <div className="text-sm font-heading font-semibold whitespace-nowrap text-muted-foreground">
            {activeCount} / 22 unlocked
          </div>
        </div>

        <div className="flex justify-center mb-6">
          <div className="flex bg-card p-1 rounded border border-card-border">
            <button
              className={`px-6 py-2 font-heading font-semibold text-sm rounded transition-all duration-200 ${inputMode === 'click' ? 'bg-primary text-primary-foreground shadow' : 'text-muted-foreground hover:text-foreground'}`}
              onClick={() => { setInputMode('click'); }}
              data-testid="toggle-click"
            >
              CLICK
            </button>
            <button
              className={`px-6 py-2 font-heading font-semibold text-sm rounded transition-all duration-200 ${inputMode === 'type' ? 'bg-primary text-primary-foreground shadow' : 'text-muted-foreground hover:text-foreground'}`}
              onClick={() => { setInputMode('type'); setTimeout(() => inputRef.current?.focus(), 10); }}
              data-testid="toggle-type"
            >
              TYPE
            </button>
          </div>
        </div>

        <div className="overflow-x-auto pb-3 mb-6 hide-scrollbar">
          <div className="flex gap-5 min-w-max justify-center">
            {activeLetters.map((l, i) => (
              <div key={i} className="flex flex-col items-center gap-2 min-w-[2.5rem]">
                <div className="text-2xl font-serif text-foreground leading-none">{l.char}</div>
                <div className="flex gap-1">
                  {[0, 1, 2, 3].map(dotIdx => (
                    <div
                      key={dotIdx}
                      className={`w-2 h-2 rounded-full transition-all duration-300 ${mastery[i] > dotIdx
                        ? 'bg-primary dot-glow'
                        : 'border border-muted-foreground/30 bg-transparent'
                        }`}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="flex-1 flex flex-col items-center">
          <div
            className={`w-full max-w-xs aspect-square bg-card border-2 rounded-2xl flex items-center justify-center mb-6 transition-all duration-300 ${cardState === 'correct'
              ? 'border-correct card-correct-glow'
              : cardState === 'wrong'
                ? 'border-wrong card-wrong-glow'
                : 'border-card-border'
              }`}
            key={currentQuestionIdx}
          >
            <div className="text-hebrew select-none text-foreground leading-none">
              {LETTERS[currentQuestionIdx]?.char}
            </div>
          </div>

          <div className="h-8 mb-5 flex items-center justify-center">
            {feedback && (
              <div
                className={`text-lg font-body animate-in fade-in duration-300 ${feedback.type === 'correct' ? 'text-correct' : 'text-wrong'}`}
              >
                {feedback.text}
              </div>
            )}
          </div>

          <div className="w-full max-w-2xl">
            {inputMode === 'click' ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                {activeLetters.map((l, i) => {
                  const state = buttonStates[i] || 'default';
                  let extra = '';
                  if (state === 'correct') extra = 'btn-correct';
                  else if (state === 'wrong') extra = 'btn-wrong';
                  else if (state === 'dim') extra = 'opacity-25';
                  else extra = 'hover:border-primary btn-default-hover';

                  return (
                    <button
                      key={i}
                      onClick={() => handleAnswer(i)}
                      disabled={cardState !== 'default'}
                      data-testid={`button-answer-${i}`}
                      className={`p-4 rounded-xl border-2 border-card-border transition-all duration-300 flex flex-col items-center justify-center gap-2 bg-card disabled:cursor-default ${extra}`}
                    >
                      <div className="text-3xl font-serif">{l.char}</div>
                      <div className="font-heading text-xs tracking-wider uppercase">{l.name}</div>
                      <div className="text-xs text-muted-foreground">{l.sound}</div>
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="relative w-full max-w-md mx-auto">
                <input
                  ref={inputRef}
                  type="text"
                  value={typedText}
                  onChange={e => {
                    setTypedText(e.target.value);
                    setSelectedAutocomplete(0);
                  }}
                  onKeyDown={handleKeyDown}
                  disabled={cardState !== 'default'}
                  placeholder="Type letter name..."
                  className="w-full bg-card border-2 border-card-border rounded-xl p-4 text-xl font-heading text-center focus:outline-none focus:border-primary disabled:opacity-50 transition-all duration-200"
                  data-testid="input-answer"
                />

                {typedText && cardState === 'default' && autocompleteOptions.length > 0 && (
                  <div className="absolute top-full left-0 right-0 mt-1 bg-card border border-primary rounded-xl overflow-hidden shadow-2xl z-50">
                    {autocompleteOptions.map((opt, idx) => (
                      <div
                        key={opt.i}
                        onClick={() => handleAnswer(opt.i, typedText)}
                        className={`px-4 py-3 flex items-center justify-between cursor-pointer transition-colors ${idx === selectedAutocomplete ? 'bg-primary text-primary-foreground' : 'hover:bg-primary/20 text-foreground'
                          }`}
                      >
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

      {showLevelUp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="bg-card border-2 border-primary rounded-2xl p-8 max-w-sm w-full text-center flex flex-col items-center shadow-2xl animate-in zoom-in-95 duration-300">
            <div className="text-5xl mb-4">&#x1F513;</div>
            <h2 className="text-xl font-heading font-bold text-primary mb-2 tracking-widest uppercase">New Letter Unlocked</h2>
            <div className="text-9xl font-serif text-foreground mb-3 leading-none">
              {LETTERS[activeCount]?.char}
            </div>
            <div className="text-2xl font-heading text-foreground mb-1">
              {LETTERS[activeCount]?.name}
            </div>
            <div className="text-muted-foreground font-body mb-8">
              {LETTERS[activeCount]?.sound}
            </div>
            <button
              onClick={handleLevelUpContinue}
              data-testid="button-continue"
              className="w-full py-4 bg-primary text-primary-foreground font-heading font-bold text-lg rounded-xl hover:opacity-90 transition-opacity tracking-wider"
            >
              LET'S GO &#x2192;
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
