import React, { useState, useRef, useMemo, useCallback, useEffect } from 'react';

interface Word {
  hebrew: string;
  pronunciation: string;
  alternatives: string[];
  translation: string;
  notes?: string;
}

const WORDS: Word[] = [
  { hebrew: 'אַב',        pronunciation: 'av',        alternatives: [],                   translation: 'father' },
  { hebrew: 'אֵם',        pronunciation: 'em',        alternatives: [],                   translation: 'mother' },
  { hebrew: 'בֵּן',        pronunciation: 'ben',       alternatives: [],                   translation: 'son' },
  { hebrew: 'בַּת',        pronunciation: 'bat',       alternatives: [],                   translation: 'daughter' },
  { hebrew: 'יָד',        pronunciation: 'yad',       alternatives: [],                   translation: 'hand' },
  { hebrew: 'לֵב',        pronunciation: 'lev',       alternatives: [],                   translation: 'heart' },
  { hebrew: 'יוֹם',       pronunciation: 'yom',       alternatives: [],                   translation: 'day' },
  { hebrew: 'שֵׁם',        pronunciation: 'shem',      alternatives: [],                   translation: 'name' },
  { hebrew: 'עַיִן',      pronunciation: 'ayin',      alternatives: ['ain'],              translation: 'eye' },
  { hebrew: 'פֶּה',        pronunciation: 'peh',       alternatives: ['pe'],               translation: 'mouth' },
  { hebrew: 'עֵץ',        pronunciation: 'etz',       alternatives: ['ets'],              translation: 'tree' },
  { hebrew: 'כֶּלֶב',      pronunciation: 'kelev',     alternatives: [],                   translation: 'dog' },
  { hebrew: 'חָתוּל',     pronunciation: 'chatul',    alternatives: ['khatul'],           translation: 'cat' },
  { hebrew: 'בַּיִת',     pronunciation: 'bayit',     alternatives: [],                   translation: 'house' },
  { hebrew: 'מַיִם',      pronunciation: 'mayim',     alternatives: [],                   translation: 'water' },
  { hebrew: 'לֶחֶם',      pronunciation: 'lechem',    alternatives: ['lehem'],            translation: 'bread' },
  { hebrew: 'סֵפֶר',      pronunciation: 'sefer',     alternatives: [],                   translation: 'book' },
  { hebrew: 'יֶלֶד',      pronunciation: 'yeled',     alternatives: [],                   translation: 'boy' },
  { hebrew: 'יַלְדָּה',   pronunciation: 'yaldah',    alternatives: ['yelda'],            translation: 'girl' },
  { hebrew: 'שֶׁמֶשׁ',    pronunciation: 'shemesh',   alternatives: [],                   translation: 'sun' },
  { hebrew: 'יָרֵחַ',     pronunciation: 'yareach',   alternatives: ['yareah', 'yarech'], translation: 'moon' },
  { hebrew: 'לַיְלָה',    pronunciation: 'lailah',    alternatives: ['layla'],            translation: 'night' },
  { hebrew: 'שָׁלוֹם',    pronunciation: 'shalom',    alternatives: [],                   translation: 'peace / hello' },
  { hebrew: 'תּוֹדָה',    pronunciation: 'todah',     alternatives: [],                   translation: 'thank you' },
  { hebrew: 'בְּרָכָה',   pronunciation: 'berachah',  alternatives: ['bracha', 'beraha'], translation: 'blessing' },
  { hebrew: 'מִשְׁפָּחָה', pronunciation: 'mishpacha', alternatives: ['mishpaha'],         translation: 'family' },
  { hebrew: 'אֹכֶל',     pronunciation: 'ochel',     alternatives: ['okhel'],            translation: 'food' },
  { hebrew: 'מֶלֶךְ',     pronunciation: 'melech',    alternatives: ['melek', 'melekh'],  translation: 'king' },
  { hebrew: 'אָרֶץ',      pronunciation: 'aretz',     alternatives: ['arets'],            translation: 'land / earth' },
  { hebrew: 'שָׁמַיִם',   pronunciation: 'shamayim',  alternatives: [],                   translation: 'sky / heaven' },
];

function shuffleArr<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function normalise(s: string) {
  return s.trim().toLowerCase().replace(/[^a-z]/g, '');
}

function checkAnswer(input: string, word: Word): boolean {
  const n = normalise(input);
  if (n === normalise(word.pronunciation)) return true;
  return word.alternatives.some(alt => n === normalise(alt));
}

type CardState = 'idle' | 'correct' | 'wrong';

export default function VowelSection() {
  const [queue, setQueue] = useState<Word[]>(() => shuffleArr(WORDS));
  const [queueIdx, setQueueIdx] = useState(0);
  const [typed, setTyped] = useState('');
  const [cardState, setCardState] = useState<CardState>('idle');
  const [stats, setStats] = useState({ correct: 0, total: 0 });
  const [showHint, setShowHint] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const word = queue[queueIdx % queue.length];

  // Auto-focus input on new word
  useEffect(() => {
    if (cardState === 'idle') {
      setTimeout(() => inputRef.current?.focus(), 30);
    }
  }, [queueIdx, cardState]);

  const submit = useCallback(() => {
    if (cardState !== 'idle' || !typed.trim()) return;
    const correct = checkAnswer(typed, word);
    setStats(prev => ({ correct: prev.correct + (correct ? 1 : 0), total: prev.total + 1 }));
    setCardState(correct ? 'correct' : 'wrong');
  }, [cardState, typed, word]);

  const next = useCallback(() => {
    setQueueIdx(i => i + 1);
    setTyped('');
    setCardState('idle');
    setShowHint(false);
  }, []);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      if (cardState === 'idle') submit();
      else next();
    }
  };

  const restart = () => {
    setQueue(shuffleArr(WORDS));
    setQueueIdx(0);
    setTyped('');
    setCardState('idle');
    setStats({ correct: 0, total: 0 });
    setShowHint(false);
  };

  const accuracy = stats.total > 0 ? Math.round((stats.correct / stats.total) * 100) : null;
  const progress = queueIdx % WORDS.length;

  return (
    <div className="flex-1 flex flex-col max-w-2xl w-full mx-auto p-4 sm:p-6 pb-20 z-10">
      {/* Header */}
      <div className="text-center mb-6 mt-2">
        <h2 className="text-xl font-heading font-bold text-primary tracking-widest uppercase mb-1">
          Reading Practice
        </h2>
        <p className="text-sm text-muted-foreground font-body">
          Type how the word is pronounced
        </p>
      </div>

      {/* Stats bar */}
      <div className="flex items-center gap-3 mb-6">
        <div className="h-1.5 flex-1 bg-card border border-card-border rounded overflow-hidden">
          <div
            className="h-full bg-primary transition-all duration-500"
            style={{ width: `${(progress / WORDS.length) * 100}%` }}
          />
        </div>
        <div className="flex gap-4 text-xs font-heading text-muted-foreground whitespace-nowrap">
          <span>{progress} / {WORDS.length}</span>
          {accuracy !== null && <span className="text-primary">{accuracy}%</span>}
        </div>
      </div>

      {/* Word card */}
      <div
        className={`w-full bg-card border-2 rounded-2xl flex flex-col items-center justify-center py-12 px-8 mb-6 transition-all duration-300 ${
          cardState === 'correct'
            ? 'border-correct card-correct-glow'
            : cardState === 'wrong'
              ? 'border-wrong card-wrong-glow'
              : 'border-card-border'
        }`}
      >
        <div className="text-hebrew text-foreground leading-none mb-4 select-none">
          {word.hebrew}
        </div>

        {/* Feedback */}
        {cardState === 'correct' && (
          <div className="text-center animate-in fade-in duration-300">
            <div className="text-correct text-xl font-body mb-1">
              &#x2713; {word.pronunciation}
            </div>
            <div className="text-foreground text-2xl font-heading font-semibold">
              {word.translation}
            </div>
          </div>
        )}
        {cardState === 'wrong' && (
          <div className="text-center animate-in fade-in duration-300">
            <div className="text-wrong text-lg font-body mb-1">
              &#x2717; {typed || 'empty'} &#x2192; <span className="font-semibold">{word.pronunciation}</span>
            </div>
            <div className="text-foreground text-2xl font-heading font-semibold">
              {word.translation}
            </div>
          </div>
        )}
        {cardState === 'idle' && showHint && (
          <div className="text-muted-foreground text-sm font-body mt-2 animate-in fade-in duration-200">
            Starts with &ldquo;{word.pronunciation[0].toUpperCase()}&rdquo;
          </div>
        )}
      </div>

      {/* Input area */}
      {cardState === 'idle' ? (
        <div className="flex flex-col items-center gap-3">
          <input
            ref={inputRef}
            type="text"
            value={typed}
            onChange={e => setTyped(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Type pronunciation..."
            className="w-full max-w-sm bg-card border-2 border-card-border rounded-xl p-4 text-xl font-heading text-center focus:outline-none focus:border-primary transition-all duration-200"
            data-testid="vowel-input"
            autoComplete="off"
            spellCheck={false}
          />
          <div className="flex gap-3">
            <button
              onClick={submit}
              disabled={!typed.trim()}
              data-testid="vowel-submit"
              className="px-8 py-3 bg-primary text-primary-foreground font-heading font-bold rounded-xl hover:opacity-90 transition-opacity disabled:opacity-30 tracking-wider"
            >
              CHECK
            </button>
            <button
              onClick={() => setShowHint(true)}
              data-testid="vowel-hint"
              className="px-5 py-3 border border-card-border text-muted-foreground font-heading text-sm rounded-xl hover:border-primary hover:text-foreground transition-colors"
            >
              HINT
            </button>
            <button
              onClick={next}
              data-testid="vowel-skip"
              className="px-5 py-3 border border-card-border text-muted-foreground font-heading text-sm rounded-xl hover:border-primary hover:text-foreground transition-colors"
            >
              SKIP
            </button>
          </div>
        </div>
      ) : (
        <div className="flex flex-col items-center gap-3">
          <button
            onClick={next}
            data-testid="vowel-next"
            className="px-10 py-3 bg-primary text-primary-foreground font-heading font-bold rounded-xl hover:opacity-90 transition-opacity tracking-wider"
            autoFocus
          >
            NEXT &#x2192;
          </button>
          <p className="text-xs text-muted-foreground font-body">or press Enter</p>
        </div>
      )}

      {/* Session complete banner */}
      {queueIdx > 0 && queueIdx % WORDS.length === 0 && (
        <div className="mt-8 p-6 bg-card border border-primary rounded-2xl text-center animate-in fade-in duration-500">
          <div className="text-3xl mb-3">&#x1F4D6;</div>
          <h3 className="text-xl font-heading font-bold text-primary mb-2">Round Complete!</h3>
          <div className="flex justify-center gap-8 mb-4 text-sm font-heading text-muted-foreground">
            <span>{stats.total} answered</span>
            <span className="text-primary">{accuracy}% accuracy</span>
          </div>
          <button onClick={restart} data-testid="vowel-restart"
            className="px-6 py-2 bg-primary text-primary-foreground font-heading font-bold rounded-xl hover:opacity-90 transition-opacity text-sm tracking-wider">
            SHUFFLE &amp; RESTART
          </button>
        </div>
      )}

      {/* Word reference strip */}
      <div className="mt-10 pt-6 border-t border-card-border">
        <p className="text-xs font-heading text-muted-foreground uppercase tracking-widest mb-3 text-center">
          Word Bank ({WORDS.length} words)
        </p>
        <div className="flex flex-wrap gap-2 justify-center">
          {WORDS.map((w, i) => (
            <div key={i}
              className="text-xl font-serif text-muted-foreground/50 hover:text-foreground transition-colors cursor-default"
              title={`${w.pronunciation} — ${w.translation}`}
            >
              {w.hebrew}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
