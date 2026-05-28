import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import VowelSection from './VowelSection';
import VowelDrill from './VowelDrill';
import AIChat from './AIChat';

const LETTERS = [
  // Basic Consonants (0-21)
  { char: 'א', name: 'Alef', sound: 'silent', type: 'choice' },
  { char: 'ב', name: 'Beit', sound: 'b', type: 'choice' },
  { char: 'ג', name: 'Gimel', sound: 'g', type: 'choice' },
  { char: 'ד', name: 'Dalet', sound: 'd', type: 'choice' },
  { char: 'ה', name: 'Hei', sound: 'h', type: 'choice' },
  { char: 'ו', name: 'Vav', sound: 'v', type: 'choice' },
  { char: 'ז', name: 'Zayin', sound: 'z', type: 'choice' },
  { char: 'ח', name: 'Chet', sound: 'ch', type: 'choice' },
  { char: 'ט', name: 'Teit', sound: 't', type: 'choice' },
  { char: 'י', name: 'Yod', sound: 'y', type: 'choice' },
  { char: 'כ', name: 'Kaf', sound: 'k', type: 'choice' },
  { char: 'ל', name: 'Lamed', sound: 'l', type: 'choice' },
  { char: 'מ', name: 'Mem', sound: 'm', type: 'choice' },
  { char: 'נ', name: 'Nun', sound: 'n', type: 'choice' },
  { char: 'ס', name: 'Samekh', sound: 's', type: 'choice' },
  { char: 'ע', name: 'Ayin', sound: 'silent', type: 'choice' },
  { char: 'פ', name: 'Pei', sound: 'p', type: 'choice' },
  { char: 'צ', name: 'Tzadei', sound: 'tz', type: 'choice' },
  { char: 'ק', name: 'Qof', sound: 'q', type: 'choice' },
  { char: 'ר', name: 'Reish', sound: 'r', type: 'choice' },
  { char: 'ש', name: 'Shin', sound: 'sh', type: 'choice' },
  { char: 'ת', name: 'Tav', sound: 't', type: 'choice' },
  
  // Consonant + Vowel Combinations (22+)
  { char: 'בָּ', name: 'Beit + Kamatz', sound: 'ba', type: 'typing' },
  { char: 'בִּ', name: 'Beit + Chirik', sound: 'be', type: 'typing' },
  { char: 'גָּ', name: 'Gimel + Kamatz', sound: 'ga', type: 'typing' },
  { char: 'גִּ', name: 'Gimel + Chirik', sound: 'ge', type: 'typing' },
  { char: 'דָּ', name: 'Dalet + Kamatz', sound: 'da', type: 'typing' },
  { char: 'דִּ', name: 'Dalet + Chirik', sound: 'de', type: 'typing' },
  { char: 'הָ', name: 'Hei + Kamatz', sound: 'ha', type: 'typing' },
  { char: 'הֶ', name: 'Hei + Segol', sound: 'heh', type: 'typing' },
  { char: 'מָ', name: 'Mem + Kamatz', sound: 'ma', type: 'typing' },
  { char: 'מִ', name: 'Mem + Chirik', sound: 'me', type: 'typing' },
  { char: 'לָ', name: 'Lamed + Kamatz', sound: 'la', type: 'typing' },
  { char: 'לֶ', name: 'Lamed + Segol', sound: 'leh', type: 'typing' },
  { char: 'שָׁ', name: 'Shin + Kamatz', sound: 'sha', type: 'typing' },
  { char: 'שִׁ', name: 'Shin + Chirik', sound: 'she', type: 'typing' },
];

const POOL_PRESETS = [5, 10, 15, 22, LETTERS.length];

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
  const [section, setSection] = useState<'alphabet' | 'vowel-drill' | 'vowels'>('alphabet');
  const [poolSize, setPoolSize] = useState(22); // Default to basic consonants
  const [activeCount, setActiveCount] = useState(2);
  const [mastery, setMastery] = useState<number[]>(new Array(LETTERS.length).fill(0));
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState(0);
  const [displayChoices, setDisplayChoices] = useState<number[]>([0, 1]);

  const [inputMode, setInputMode] = useState<'click' | 'type'>('click');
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
    
    // Auto-focus if typing is required
    if (LETTERS[selectedIdx]?.type === 'typing' || inputModeRef.current === 'type') {
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, []);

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
      if (inputMode === 'click' && LETTERS[currentQuestionIdx].type !== 'typing') {
        const nb: Record<number, 'correct' | 'wrong' | 'dim' | 'default'> = {};
        displayChoicesRef.current.forEach(idx => { nb[idx] = idx === answerIdx ? 'correct' : 'dim'; });
        setButtonStates(nb);
      }
    } else {
      const correctName = LETTERS[currentQuestionIdx].name;
      const correctSound = LETTERS[currentQuestionIdx].sound;
      if (LETTERS[currentQuestionIdx].type === 'typing') {
        setFeedback({ text: `\u2717 It's "${correctSound}"`, type: 'wrong' });
      } else if (inputMode === 'type' && typedAnswer !== undefined) {
        setFeedback({ text: `\u2717 ${typedAnswer || 'empty'} \u2192 correct: ${correctName}`, type: 'wrong' });
      } else {
        setFeedback({ text: `That's ${correctName} (${correctSound})`, type: 'wrong' });
      }
      setCardState('wrong');
      nextMastery = masteryRef.current.map((v, i) =>
        i === currentQuestionIdx ? Math.max(0, v - 1) : v
      );
      setMastery(nextMastery);
      if (inputMode === 'click' && LETTERS[currentQuestionIdx].type !== 'typing') {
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
    }, 1500);
  };

  const handleTypingSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (cardState !== 'default' || !typedText.trim()) return;

    const currentLetter = LETTERS[currentQuestionIdx];
    const target = currentLetter.type === 'typing' ? currentLetter.sound : currentLetter.name;
    const isCorrect = typedText.trim().toLowerCase() === target.toLowerCase();

    if (isCorrect) {
      handleAnswer(currentQuestionIdx, typedText);
    } else {
      handleAnswer(-1, typedText);
    }
  };

  const handleLevelUpContinue = () => {
    const newCount = Math.min(activeCountRef.current + 1, poolSizeRef.current);
    const freshMastery = new Array(LETTERS.length).fill(0);
    setShowLevelUp(false);
    setActiveCount(newCount);
    setMastery(freshMastery);
    setTimeout(() => pickNextQuestion(freshMastery, newCount, -1), 50);
  };

  useEffect(() => { pickNextQuestion(); }, []);

  const resetGame = useCallback((newPoolSize: number) => {
    const freshMastery = new Array(LETTERS.length).fill(0);
    const startCount = 2; // Always start with 2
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
    if (!typedText || LETTERS[currentQuestionIdx]?.type === 'typing') return [];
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
  }, [typedText, activeLetters, currentQuestionIdx]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (cardState !== 'default') return;
    
    if (LETTERS[currentQuestionIdx].type === 'typing') {
      if (e.key === 'Enter') handleTypingSubmit();
      return;
    }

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

  if (showCompletion) {
    return (
      <div className="min-h-screen w-full flex items-center justify-center relative overflow-hidden bg-background text-foreground">
        <div className="absolute inset-0 bg-grid-gold pointer-events-none z-0 opacity-50" />
        <div className="z-10 text-center flex flex-col items-center p-8 bg-card border border-card-border rounded-xl shadow-2xl max-w-md w-full">
          <div className="text-6xl mb-6">&#x1F3C6;</div>
          <h1 className="text-4xl font-heading font-bold text-primary mb-2">Complete!</h1>
          <p className="text-lg text-muted-foreground mb-6 font-body">
            You mastered {poolSize} letters/combinations.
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
          <button onClick={startOver} className="px-8 py-3 bg-primary text-primary-foreground font-heading font-bold rounded hover:opacity-90 transition-opacity w-full text-lg tracking-wider mb-3">
            PLAY AGAIN
          </button>
          <button onClick={() => { setShowCompletion(false); setShowPoolPicker(true); }} className="px-8 py-3 border border-card-border text-muted-foreground font-heading font-semibold rounded hover:border-primary hover:text-foreground transition-colors w-full tracking-wider text-sm">
            CHANGE LETTER COUNT
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full relative bg-background text-foreground flex flex-col">
      <div className="absolute inset-0 bg-grid-gold pointer-events-none z-0" />

      <div className="z-10 pt-5 pb-0 text-center">
        <h1 className="text-3xl sm:text-4xl font-heading font-bold text-primary tracking-wider">
          &#x05D4;&#x05D0;&#x05DC;&#x05E4;&#x05D1;&#x05D9;&#x05EA;
        </h1>
        <h2 className="text-base sm:text-lg font-heading text-muted-foreground mt-1 tracking-widest uppercase mb-4">
          The Hebrew Alphabet
        </h2>
        <div className="flex justify-center mb-0">
          <div className="flex border-b border-card-border w-full max-w-2xl">
            <button onClick={() => setSection('alphabet')} className={`flex-1 py-2.5 font-heading font-semibold text-xs sm:text-sm tracking-widest uppercase transition-colors border-b-2 -mb-px ${section === 'alphabet' ? 'border-primary text-primary' : 'border-transparent text-muted-foreground hover:text-foreground'}`}>
              Consonants
            </button>
            <button onClick={() => setSection('vowel-drill')} className={`flex-1 py-2.5 font-heading font-semibold text-xs sm:text-sm tracking-widest uppercase transition-colors border-b-2 -mb-px ${section === 'vowel-drill' ? 'border-primary text-primary' : 'border-transparent text-muted-foreground hover:text-foreground'}`}>
              Vowel Drill
            </button>
            <button onClick={() => setSection('vowels')} className={`flex-1 py-2.5 font-heading font-semibold text-xs sm:text-sm tracking-widest uppercase transition-colors border-b-2 -mb-px ${section === 'vowels' ? 'border-primary text-primary' : 'border-transparent text-muted-foreground hover:text-foreground'}`}>
              Reading
            </button>
          </div>
        </div>
      </div>

      {section === 'vowel-drill' && <div className="z-10 flex-1 flex flex-col"><VowelDrill /></div>}
      {section === 'vowels' && <div className="z-10 flex-1 flex flex-col"><VowelSection /></div>}
      {section === 'alphabet' && (
        <main className="z-10 flex-1 flex flex-col max-w-3xl w-full mx-auto p-4 sm:p-6 pb-20">
          <div className="flex items-center justify-center gap-2 mb-4">
            <span className="text-xs font-heading text-muted-foreground uppercase tracking-widest">Letters:</span>
            <div className="flex gap-1">
              {POOL_PRESETS.map(n => (
                <button key={n} onClick={() => { if (n !== poolSize) { setPendingPoolSize(n); setShowPoolPicker(true); } }}
                  className={`px-3 py-1 rounded text-xs font-heading font-semibold tracking-wide transition-all duration-200 border ${poolSize === n ? 'bg-primary text-primary-foreground border-primary' : 'border-card-border text-muted-foreground hover:border-primary hover:text-foreground'}`}>
                  {n === 22 ? 'Consonants' : n === LETTERS.length ? 'All' : n}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-3 mb-4">
            <div className="h-2 flex-1 bg-card border border-card-border rounded overflow-hidden">
              <div className="h-full bg-primary transition-all duration-500" style={{ width: `${(activeCount / poolSize) * 100}%` }} />
            </div>
            <div className="text-xs font-heading font-semibold whitespace-nowrap text-muted-foreground">
              {activeCount} / {poolSize} unlocked
            </div>
          </div>

          <div className="flex items-center justify-center gap-3 mb-4 flex-wrap">
            <div className="flex bg-card p-1 rounded border border-card-border">
              <button className={`px-5 py-1.5 font-heading font-semibold text-sm rounded transition-all duration-200 ${inputMode === 'click' ? 'bg-primary text-primary-foreground shadow' : 'text-muted-foreground hover:text-foreground'}`} onClick={() => setInputMode('click')}>CLICK</button>
              <button className={`px-5 py-1.5 font-heading font-semibold text-sm rounded transition-all duration-200 ${inputMode === 'type' ? 'bg-primary text-primary-foreground shadow' : 'text-muted-foreground hover:text-foreground'}`} onClick={() => { setInputMode('type'); setTimeout(() => inputRef.current?.focus(), 10); }}>TYPE</button>
            </div>
          </div>

          <div className="overflow-x-auto pb-3 mb-4 hide-scrollbar">
            <div className="flex gap-5 min-w-max justify-center">
              {activeLetters.map((l, i) => (
                <div key={i} className="flex flex-col items-center gap-2 min-w-[2.5rem]">
                  <div className="text-2xl font-serif text-foreground leading-none">{l.char}</div>
                  <div className="flex gap-1">
                    {[0, 1, 2, 3].map(dotIdx => (
                      <div key={dotIdx} className={`w-2 h-2 rounded-full transition-all duration-300 ${mastery[i] > dotIdx ? 'bg-primary dot-glow' : 'border border-muted-foreground/30 bg-transparent'}`} />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex-1 flex flex-col items-center">
            <div className={`w-full max-w-xs aspect-square bg-card border-2 rounded-2xl flex items-center justify-center mb-4 transition-all duration-300 ${cardState === 'correct' ? 'border-correct card-correct-glow' : cardState === 'wrong' ? 'border-wrong card-wrong-glow' : 'border-card-border'}`}>
              <div className="text-hebrew select-none text-foreground leading-none">{LETTERS[currentQuestionIdx]?.char}</div>
            </div>

            <div className="h-8 mb-4 flex items-center justify-center">
              {feedback && <div className={`text-lg font-body animate-in fade-in duration-300 ${feedback.type === 'correct' ? 'text-correct' : 'text-wrong'}`}>{feedback.text}</div>}
            </div>

            <div className="w-full max-w-2xl">
              {LETTERS[currentQuestionIdx]?.type === 'typing' || inputMode === 'type' ? (
                <form onSubmit={handleTypingSubmit} className="relative w-full max-w-md mx-auto">
                  <input ref={inputRef} type="text" value={typedText} onChange={e => setTypedText(e.target.value)} onKeyDown={handleKeyDown} disabled={cardState !== 'default'} placeholder={LETTERS[currentQuestionIdx]?.type === 'typing' ? "Type the sound..." : "Type letter name..."} className="w-full bg-card border-2 border-card-border rounded-xl p-4 text-xl font-heading text-center focus:outline-none focus:border-primary disabled:opacity-50 transition-all duration-200" autoComplete="off" />
                  <button type="submit" disabled={cardState !== 'default' || !typedText.trim()} className="mt-4 w-full py-4 bg-primary text-primary-foreground font-heading font-bold text-lg rounded-xl hover:opacity-90 transition-opacity tracking-wider disabled:opacity-30">CHECK</button>
                </form>
              ) : (
                <div className={`grid gap-3 ${displayChoices.length <= 2 ? 'grid-cols-2 max-w-sm mx-auto' : 'grid-cols-2 sm:grid-cols-4'}`}>
                  {displayChoices.map((letterIdx, i) => {
                    const l = LETTERS[letterIdx];
                    const state = buttonStates[letterIdx] || 'default';
                    let extra = state === 'correct' ? 'btn-correct' : state === 'wrong' ? 'btn-wrong' : state === 'dim' ? 'opacity-25' : 'hover:border-primary btn-default-hover';
                    return (
                      <button key={`${letterIdx}-${i}`} onClick={() => handleAnswer(letterIdx)} disabled={cardState !== 'default'} className={`p-4 rounded-xl border-2 border-card-border transition-all duration-300 flex flex-col items-center justify-center gap-2 bg-card disabled:cursor-default ${extra}`}>
                        <div className="text-3xl font-serif">{l.char}</div>
                        <div className="font-heading text-xs tracking-wider uppercase">{l.name}</div>
                        <div className="text-xs text-muted-foreground">{l.sound}</div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </main>
      )}

      <AIChat context={{ section, currentLetter: section === 'alphabet' ? LETTERS[currentQuestionIdx] : null }} />

      {showLevelUp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="bg-card border-2 border-primary rounded-2xl p-8 max-w-sm w-full text-center flex flex-col items-center shadow-2xl animate-in zoom-in-95 duration-300">
            <div className="text-5xl mb-4">&#x1F513;</div>
            <h2 className="text-xl font-heading font-bold text-primary mb-2 tracking-widest uppercase">New Unlocked</h2>
            <div className="text-9xl font-serif text-foreground mb-3 leading-none">{LETTERS[activeCount]?.char}</div>
            <div className="text-2xl font-heading text-foreground mb-1">{LETTERS[activeCount]?.name}</div>
            <div className="text-muted-foreground font-body mb-8">{LETTERS[activeCount]?.sound}</div>
            <button onClick={handleLevelUpContinue} className="w-full py-4 bg-primary text-primary-foreground font-heading font-bold text-lg rounded-xl hover:opacity-90 transition-opacity tracking-wider">LET'S GO &#x2192;</button>
          </div>
        </div>
      )}

      {showPoolPicker && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="bg-card border-2 border-card-border rounded-2xl p-8 max-w-sm w-full text-center flex flex-col items-center shadow-2xl animate-in zoom-in-95 duration-300">
            <h2 className="text-xl font-heading font-bold text-primary mb-2 tracking-widest uppercase">Study Pool</h2>
            <div className="flex flex-wrap justify-center gap-2 mb-8 max-w-[260px]">
              {LETTERS.map((l, i) => (
                <button key={i} onClick={() => setPendingPoolSize(i + 1)} className={`w-8 h-8 rounded border text-sm font-serif flex items-center justify-center transition-all ${i < pendingPoolSize ? 'border-primary bg-primary/20' : 'border-card-border opacity-30'}`}>{l.char}</button>
              ))}
            </div>
            <button onClick={() => resetGame(pendingPoolSize)} className="w-full py-4 bg-primary text-primary-foreground font-heading font-bold text-lg rounded-xl hover:opacity-90 tracking-wider">START SESSION</button>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
