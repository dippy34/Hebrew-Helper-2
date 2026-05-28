import React, { useState, useEffect, useMemo, useRef } from 'react';

interface Word {
  hebrew: string;
  pronunciation: string; // This is the required spelling now
  alternatives: string[];
  translation: string;
  difficulty: number; // 1 (easy) to 5 (hard)
}

const WORDS: Word[] = [
  // Level 1: Very Easy (2-3 letters, simple vowels)
  { hebrew: 'אַבָּא',     pronunciation: 'abba',      alternatives: ['aba'],              translation: 'father', difficulty: 1 },
  { hebrew: 'אִמָּא',     pronunciation: 'emma',      alternatives: ['ema'],              translation: 'mother', difficulty: 1 }, // Chirik = e
  { hebrew: 'בָּא',       pronunciation: 'ba',        alternatives: [],                   translation: 'comes (m)', difficulty: 1 },
  { hebrew: 'דָּג',       pronunciation: 'dag',       alternatives: [],                   translation: 'fish', difficulty: 1 },
  { hebrew: 'יָד',       pronunciation: 'yad',       alternatives: [],                   translation: 'hand', difficulty: 1 },
  { hebrew: 'הוּא',      pronunciation: 'hu',        alternatives: ['hoo'],              translation: 'he', difficulty: 1 },
  { hebrew: 'הִיא',      pronunciation: 'he',        alternatives: ['hee'],              translation: 'she', difficulty: 1 }, // Chirik = e
  { hebrew: 'זֶה',       pronunciation: 'zeh',       alternatives: ['ze'],               translation: 'this', difficulty: 1 },
  { hebrew: 'כֵּן',       pronunciation: 'kayn',      alternatives: ['ken'],              translation: 'yes', difficulty: 1 }, // Tzeire = ay
  { hebrew: 'לֹא',       pronunciation: 'lo',        alternatives: [],                   translation: 'no', difficulty: 1 },
  { hebrew: 'גַּם',       pronunciation: 'gam',       alternatives: [],                   translation: 'also', difficulty: 1 },
  { hebrew: 'שָׁם',       pronunciation: 'sham',      alternatives: [],                   translation: 'there', difficulty: 1 },
  { hebrew: 'עַל',       pronunciation: 'al',        alternatives: [],                   translation: 'on', difficulty: 1 },

  // Level 2: Easy (3-4 letters, common patterns)
  { hebrew: 'בַּיִת',     pronunciation: 'bayet',     alternatives: ['bayit'],            translation: 'house', difficulty: 2 },
  { hebrew: 'מַיִם',      pronunciation: 'mayem',     alternatives: ['mayim'],            translation: 'water', difficulty: 2 },
  { hebrew: 'יֶלֶד',      pronunciation: 'yeleh d',   alternatives: ['yeled'],            translation: 'boy', difficulty: 2 },
  { hebrew: 'פֶּה',        pronunciation: 'peh',       alternatives: ['pe'],               translation: 'mouth', difficulty: 2 },
  { hebrew: 'עַיִן',      pronunciation: 'ayen',      alternatives: ['ayin'],             translation: 'eye', difficulty: 2 },
  { hebrew: 'עֵץ',        pronunciation: 'aytz',       alternatives: ['etz'],              translation: 'tree', difficulty: 2 },
  { hebrew: 'כֶּלֶב',      pronunciation: 'keleh v',   alternatives: ['kelev'],            translation: 'dog', difficulty: 2 },
  { hebrew: 'סֵפֶר',      pronunciation: 'sayfer',    alternatives: ['sefer'],            translation: 'book', difficulty: 2 },
  { hebrew: 'לָמָּה',      pronunciation: 'lamah',     alternatives: ['lama'],             translation: 'why', difficulty: 2 },
  { hebrew: 'מָה',       pronunciation: 'mah',       alternatives: ['ma'],               translation: 'what', difficulty: 2 },
  { hebrew: 'טוֹב',       pronunciation: 'tov',       alternatives: [],                   translation: 'good', difficulty: 2 },
  { hebrew: 'רַע',       pronunciation: 'ra',        alternatives: [],                   translation: 'bad', difficulty: 2 },
  { hebrew: 'יוֹם',       pronunciation: 'yom',       alternatives: [],                   translation: 'day', difficulty: 2 },

  // Level 3: Medium (4-5 letters, mix of vowels)
  { hebrew: 'חָתוּל',     pronunciation: 'chatul',    alternatives: ['khatul'],           translation: 'cat', difficulty: 3 },
  { hebrew: 'לֶחֶם',      pronunciation: 'lechem',    alternatives: ['lehem'],            translation: 'bread', difficulty: 3 },
  { hebrew: 'יַלְדָּה',   pronunciation: 'yaldah',    alternatives: ['yelda'],            translation: 'girl', difficulty: 3 },
  { hebrew: 'שֶׁמֶשׁ',    pronunciation: 'shemesh',   alternatives: [],                   translation: 'sun', difficulty: 3 },
  { hebrew: 'תּוֹדָה',    pronunciation: 'todah',     alternatives: [],                   translation: 'thank you', difficulty: 3 },
  { hebrew: 'שָׁלוֹם',    pronunciation: 'shalom',    alternatives: [],                   translation: 'peace / hello', difficulty: 3 },
  { hebrew: 'אָרֶץ',      pronunciation: 'aretz',     alternatives: ['arets'],            translation: 'land / earth', difficulty: 3 },
  { hebrew: 'מֶלֶךְ',     pronunciation: 'melech',    alternatives: ['melek', 'melekh'],  translation: 'king', difficulty: 3 },
  { hebrew: 'עוֹלָם',     pronunciation: 'olam',      alternatives: [],                   translation: 'world', difficulty: 3 },
  { hebrew: 'כּוֹס',      pronunciation: 'kos',       alternatives: [],                   translation: 'glass/cup', difficulty: 3 },
  { hebrew: 'בֶּגֶד',      pronunciation: 'behgehd',    alternatives: ['beged'],            translation: 'clothing', difficulty: 3 },
  { hebrew: 'עוֹבֵד',     pronunciation: 'ovayd',     alternatives: ['oved'],             translation: 'works (m)', difficulty: 3 },
  { hebrew: 'רוֹצֶה',     pronunciation: 'rotzayh',   alternatives: ['rotzeh'],           translation: 'wants (m)', difficulty: 3 },
  { hebrew: 'קוֹנֶה',     pronunciation: 'konayh',    alternatives: ['koneh'],            translation: 'buys (m)', difficulty: 3 },

  // Level 4: Hard (Longer words, Sheva, more complex)
  { hebrew: 'יָרֵחַ',     pronunciation: 'yarayach',   alternatives: ['yareach'],          translation: 'moon', difficulty: 4 },
  { hebrew: 'לַיְלָה',    pronunciation: 'laylah',     alternatives: ['lailah'],           translation: 'night', difficulty: 4 },
  { hebrew: 'בְּרָכָה',   pronunciation: 'berachah',  alternatives: ['bracha'],           translation: 'blessing', difficulty: 4 },
  { hebrew: 'מִשְׁפָּחָה', pronunciation: 'meshpachah', alternatives: ['mishpacha'],         translation: 'family', difficulty: 4 },
  { hebrew: 'שָׁמַיִם',   pronunciation: 'shamayem',  alternatives: ['shamayim'],         translation: 'sky / heaven', difficulty: 4 },
  { hebrew: 'אֹכֶל',     pronunciation: 'ochehl',     alternatives: ['ochel'],            translation: 'food', difficulty: 4 },
  { hebrew: 'בֹּקֶר',     pronunciation: 'bokehr',     alternatives: ['boker'],            translation: 'morning', difficulty: 4 },
  { hebrew: 'עֶרֶב',      pronunciation: 'ehrehv',     alternatives: ['erev'],             translation: 'evening', difficulty: 4 },
  { hebrew: 'מַחְבֶּרֶת',  pronunciation: 'machbehreht', alternatives: ['machberet'],       translation: 'notebook', difficulty: 4 },
  { hebrew: 'תְּמוּנָה',   pronunciation: 'temunah',   alternatives: ['tmuna'],            translation: 'picture', difficulty: 4 },
  { hebrew: 'מַתָּנָה',    pronunciation: 'matanah',   alternatives: ['matana'],           translation: 'gift', difficulty: 4 },
  { hebrew: 'שָׁעוֹן',     pronunciation: 'shaon',     alternatives: [],                   translation: 'clock/watch', difficulty: 4 },

  // Level 5: Very Hard (Phrases and complex words)
  { hebrew: 'מַחְשֵׁב',    pronunciation: 'machshayv',  alternatives: ['machshev'],         translation: 'computer', difficulty: 5 },
  { hebrew: 'יִשְׂרָאֵל',  pronunciation: 'yesrayel',   alternatives: ['yisrael'],          translation: 'Israel', difficulty: 5 },
  { hebrew: 'חֲבֵרִים',   pronunciation: 'chaveraym',  alternatives: ['chaverim'],         translation: 'friends', difficulty: 5 },
  { hebrew: 'סְטוּדֶנְט', pronunciation: 'student',   alternatives: [],                   translation: 'student', difficulty: 5 },
  { hebrew: 'שָׁבוּעַ',    pronunciation: 'shavuah',   alternatives: ['shavua'],           translation: 'week', difficulty: 5 },
  { hebrew: 'מִסְעָדָה',  pronunciation: 'mesadah',    alternatives: ['misadah'],          translation: 'restaurant', difficulty: 5 },
  { hebrew: 'בֹּקֶר טוֹב',  pronunciation: 'bokehr tov', alternatives: ['boker tov'],       translation: 'good morning', difficulty: 5 },
  { hebrew: 'מָה נִשְׁמָע',  pronunciation: 'mah nishma', alternatives: ['ma nishma'],        translation: "what's up?", difficulty: 5 },
  { hebrew: 'אֲנִי מֵבִין', pronunciation: 'ane mayvehn', alternatives: ['ani mevin'],       translation: 'I understand (m)', difficulty: 5 },
  { hebrew: 'סְלִיחָה',    pronunciation: 'slecha',     alternatives: ['slicha'],           translation: 'excuse me / sorry', difficulty: 5 },
  { hebrew: 'בְּבַקָּשָׁה',  pronunciation: 'bevakashah', alternatives: ['bevakasha'],        translation: 'please / you are welcome', difficulty: 5 },
  { hebrew: 'לְהִתְרָאוֹת', pronunciation: 'lehetraot',  alternatives: ['lehitraot'],        translation: 'goodbye / see you', difficulty: 5 },
];

export default function VowelSection() {
  const [level, setLevel] = useState(1);
  const [streak, setStreak] = useState(0);
  const [currentWordIdx, setCurrentWordIdx] = useState(0);
  const [typed, setTyped] = useState('');
  const [feedback, setFeedback] = useState<{ type: 'correct' | 'wrong', message: string } | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const filteredWords = useMemo(() => {
    return WORDS.filter(w => w.difficulty <= level);
  }, [level]);

  const pickWord = () => {
    const nextIdx = Math.floor(Math.random() * filteredWords.length);
    setCurrentWordIdx(nextIdx);
    setTyped('');
    setFeedback(null);
    setTimeout(() => inputRef.current?.focus(), 30);
  };

  useEffect(() => {
    pickWord();
  }, [level]);

  const handleSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (feedback || !typed.trim()) return;

    const word = filteredWords[currentWordIdx];
    const isCorrect = typed.trim().toLowerCase() === word.pronunciation.toLowerCase() || 
                     word.alternatives.includes(typed.trim().toLowerCase());

    if (isCorrect) {
      setFeedback({ type: 'correct', message: 'Excellent!' });
      const newStreak = streak + 1;
      setStreak(newStreak);
      
      if (newStreak > 0 && newStreak % 5 === 0 && level < 5) {
        setLevel(prev => prev + 1);
        setFeedback({ type: 'correct', message: `Level Up! Unlocked Level ${level + 1}` });
      }
    } else {
      setFeedback({ type: 'wrong', message: `Not quite. Spelling: "${word.pronunciation}"` });
      setStreak(0);
    }

    setTimeout(() => {
      pickWord();
    }, 2500); // More time to read the spelling
  };

  const currentWord = filteredWords[currentWordIdx];

  return (
    <div className="flex-1 flex flex-col max-w-2xl w-full mx-auto p-4 sm:p-6 pb-20 z-10">
      <div className="text-center mb-6">
        <div className="flex items-center justify-center gap-2 mb-1">
          <h2 className="text-xl font-heading font-bold text-primary tracking-widest uppercase">
            Reading Practice
          </h2>
          <span className="bg-primary/20 text-primary text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-tighter">
            Level {level}
          </span>
        </div>
        <p className="text-sm text-muted-foreground font-body">
          Type the English spelling (e=ee, eh=eh, ay=ay, ch=Chet)
        </p>
      </div>

      <div className="flex items-center justify-between mb-6 px-4">
        <div className="text-xs font-heading text-muted-foreground uppercase tracking-widest">
          Streak: <span className="text-primary">{streak}</span>
        </div>
        <div className="text-xs font-heading text-muted-foreground uppercase tracking-widest">
          Progress: <span className="text-primary">{Math.min(100, Math.round((streak % 5) / 5 * 100))}% to Level {Math.min(5, level + 1)}</span>
        </div>
      </div>

      <div className={`w-full bg-card border-2 rounded-2xl flex flex-col items-center justify-center p-12 mx-auto mb-8 transition-all duration-300 ${feedback?.type === 'correct' ? 'border-correct card-correct-glow' : feedback?.type === 'wrong' ? 'border-wrong card-wrong-glow' : 'border-card-border'}`}>
        <div className="text-hebrew select-none text-foreground text-6xl mb-4">
          {currentWord?.hebrew}
        </div>
        <div className="text-muted-foreground font-body italic text-lg animate-in fade-in duration-500">
          "{currentWord?.translation}"
        </div>
      </div>

      <div className="h-12 mb-6 flex items-center justify-center text-center px-4">
        {feedback && (
          <div className={`text-lg font-body animate-in fade-in slide-in-from-bottom-2 duration-300 ${feedback.type === 'correct' ? 'text-correct' : 'text-wrong'}`}>
            {feedback.message}
          </div>
        )}
      </div>

      <form onSubmit={handleSubmit} className="relative w-full max-w-md mx-auto">
        <input
          ref={inputRef}
          type="text"
          value={typed}
          onChange={e => setTyped(e.target.value)}
          disabled={!!feedback}
          placeholder="Type spelling..."
          className="w-full bg-card border-2 border-card-border rounded-xl p-4 text-xl font-heading text-center focus:outline-none focus:border-primary disabled:opacity-50 transition-all duration-200"
          autoComplete="off"
        />
        <button
          type="submit"
          disabled={!!feedback || !typed.trim()}
          className="mt-4 w-full py-4 bg-primary text-primary-foreground font-heading font-bold text-lg rounded-xl hover:opacity-90 transition-opacity tracking-wider disabled:opacity-30"
        >
          CHECK
        </button>
      </form>
    </div>
  );
}
