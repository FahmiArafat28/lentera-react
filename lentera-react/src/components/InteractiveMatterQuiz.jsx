import { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

/* ═══════════════════════════════════════════════════════
   DATA & CONSTANTS
   ═══════════════════════════════════════════════════════ */

const FORMATIONS = {
  padat: [
    { x: 30, y: 18 }, { x: 50, y: 18 }, { x: 70, y: 18 },
    { x: 30, y: 36 }, { x: 50, y: 36 }, { x: 70, y: 36 },
    { x: 30, y: 54 }, { x: 50, y: 54 }, { x: 70, y: 54 },
  ],
  cair: [
    { x: 22, y: 22 }, { x: 48, y: 16 }, { x: 74, y: 24 },
    { x: 18, y: 40 }, { x: 50, y: 36 }, { x: 76, y: 42 },
    { x: 26, y: 56 }, { x: 52, y: 60 }, { x: 78, y: 52 },
  ],
  gas: [
    { x: 10, y: 10 }, { x: 52, y: 6 }, { x: 90, y: 14 },
    { x: 14, y: 38 }, { x: 56, y: 44 }, { x: 90, y: 32 },
    { x: 8, y: 62 }, { x: 48, y: 66 }, { x: 88, y: 58 },
  ],
};

const STATE_COLORS = { padat: '#4361ee', cair: '#38bdf8', gas: '#a855f7' };
const STATE_LABELS = { padat: 'Padat', cair: 'Cair', gas: 'Gas' };

const TRANSITION_DESC = {
  'padat-cair': 'Partikel tersusun rapat mulai bergerak lebih bebas',
  'cair-padat': 'Partikel melambat dan tersusun rapi kembali',
  'cair-gas': 'Partikel mendapat energi dan terlepas ke udara',
  'gas-cair': 'Partikel gas melambat dan saling mendekat',
  'padat-gas': 'Partikel langsung terlepas tanpa fase cair',
  'gas-padat': 'Partikel langsung tersusun rapat tanpa fase cair',
};

const DND_ALL = ['Mencair', 'Membeku', 'Menguap', 'Mengembun', 'Menyublim', 'Mengkristal'];

const QUESTIONS = [
  {
    type: 'mc',
    question: 'Saat hujan berhenti, genangan air di halaman lama-lama mengering terkena sinar matahari. Perubahan wujud apa yang terjadi pada air itu?',
    options: ['Mencair', 'Membeku', 'Menguap', 'Mengembun', 'Menyublim', 'Mengkristal'],
    correctIdx: 2,
    dari: 'cair', ke: 'gas',
  },
  {
    type: 'dnd',
    question: 'Seret nama proses yang tepat ke kotak fenomena!',
    scenario: 'Es batu yang ditaruh di piring perlahan berubah menjadi air.',
    sceneEmoji: ['🧊', '💧'],
    correctLabel: 'Mencair',
    dari: 'padat', ke: 'cair',
  },
  {
    type: 'mc',
    question: 'Embun yang muncul pada permukaan gelas berisi es teh terjadi karena proses...',
    options: ['Mencair', 'Membeku', 'Menguap', 'Mengembun', 'Menyublim', 'Mengkristal'],
    correctIdx: 3,
    dari: 'gas', ke: 'cair',
  },
  {
    type: 'dnd',
    question: 'Seret nama proses yang tepat ke kotak fenomena!',
    scenario: 'Kapur barus di lemari pakaian lama-lama habis tanpa mencair terlebih dahulu.',
    sceneEmoji: ['🔮', '💨'],
    correctLabel: 'Menyublim',
    dari: 'padat', ke: 'gas',
  },
  {
    type: 'mc',
    question: 'Air yang dimasukkan ke dalam freezer akan berubah menjadi es. Proses ini disebut...',
    options: ['Mencair', 'Membeku', 'Menguap', 'Mengembun', 'Menyublim', 'Mengkristal'],
    correctIdx: 1,
    dari: 'cair', ke: 'padat',
  },
  {
    type: 'dnd',
    question: 'Seret nama proses yang tepat ke kotak fenomena!',
    scenario: 'Bunga es terbentuk di dinding freezer dari uap air yang langsung membeku.',
    sceneEmoji: ['💨', '❄️'],
    correctLabel: 'Mengkristal',
    dari: 'gas', ke: 'padat',
  },
  {
    type: 'mc',
    question: 'Ibu memasak air hingga mendidih dan keluar uap dari panci. Peristiwa itu merupakan contoh...',
    options: ['Mencair', 'Membeku', 'Menguap', 'Mengembun', 'Menyublim', 'Mengkristal'],
    correctIdx: 2,
    dari: 'cair', ke: 'gas',
  },
  {
    type: 'mc',
    question: 'Perubahan wujud dari gas langsung menjadi padat tanpa melewati fase cair disebut...',
    options: ['Mencair', 'Membeku', 'Menguap', 'Mengembun', 'Menyublim', 'Mengkristal'],
    correctIdx: 5,
    dari: 'gas', ke: 'padat',
  },
];

const BADGES = [
  { min: 8, emoji: '🏆', title: 'Sempurna!', sub: 'Semua jawaban benar', color: '#fbbf24' },
  { min: 6, emoji: '🌟', title: 'Hebat!', sub: 'Pemahaman sangat baik', color: '#38bdf8' },
  { min: 4, emoji: '👍', title: 'Bagus!', sub: 'Terus belajar ya', color: '#34d399' },
  { min: 0, emoji: '💪', title: 'Semangat!', sub: 'Coba lagi untuk hasil lebih baik', color: '#f97316' },
];

/* ═══════════════════════════════════════════════════════
   INJECTED CSS
   ═══════════════════════════════════════════════════════ */

const QUIZ_CSS = `
.imq-container { font-family: 'Plus Jakarta Sans', 'Nunito Sans', sans-serif; }

@keyframes imqShake {
  0%, 100% { transform: translateX(0); }
  20% { transform: translateX(-6px); }
  40% { transform: translateX(6px); }
  60% { transform: translateX(-3px); }
  80% { transform: translateX(3px); }
}
@keyframes imqDropPulse {
  0%, 100% { border-color: rgba(99,102,241,0.25); box-shadow: 0 0 0 0 rgba(99,102,241,0.08); }
  50% { border-color: rgba(99,102,241,0.55); box-shadow: 0 0 24px 4px rgba(99,102,241,0.12); }
}
@keyframes imqBadgePop {
  0% { transform: scale(0) rotate(-15deg); opacity: 0; }
  60% { transform: scale(1.25) rotate(4deg); opacity: 1; }
  100% { transform: scale(1) rotate(0deg); opacity: 1; }
}
@keyframes imqScoreGlow {
  0%, 100% { text-shadow: 0 0 8px rgba(99,102,241,0.25); }
  50% { text-shadow: 0 0 24px rgba(99,102,241,0.5), 0 0 48px rgba(99,102,241,0.15); }
}
@keyframes imqEmojiBounce {
  0%, 100% { transform: translateY(0) scale(1); }
  30% { transform: translateY(-8px) scale(1.15); }
  60% { transform: translateY(2px) scale(0.95); }
}
@keyframes imqEmojiPulse {
  0%, 100% { transform: scale(1); opacity: 0.8; }
  50% { transform: scale(1.2); opacity: 1; }
}
@keyframes imqParticleGlow {
  0%, 100% { opacity: 0.75; }
  50% { opacity: 1; }
}
@keyframes imqSparkle {
  0%, 100% { opacity: 0; transform: scale(0.4); }
  50% { opacity: 0.7; transform: scale(1); }
}
.imq-shake { animation: imqShake 0.5s ease; }
.imq-drop-zone { animation: imqDropPulse 2s ease-in-out infinite; }
.imq-badge-pop { animation: imqBadgePop 0.6s cubic-bezier(0.34,1.56,0.64,1) forwards; }
.imq-score-glow { animation: imqScoreGlow 2s ease-in-out infinite; }
.imq-emoji-bounce { animation: imqEmojiBounce 2s ease-in-out infinite; }
.imq-emoji-pulse { animation: imqEmojiPulse 2s ease-in-out infinite 0.4s; }
.imq-particle-glow { animation: imqParticleGlow 2s ease-in-out infinite; }

@media (max-width: 480px) {
  .imq-options-grid { grid-template-columns: 1fr !important; }
  .imq-dnd-grid { grid-template-columns: repeat(2, 1fr) !important; }
  .imq-stats-row { flex-direction: column !important; }
}
`;

/* ═══════════════════════════════════════════════════════
   SUB-COMPONENTS
   ═══════════════════════════════════════════════════════ */

function MoleculeViz({ dari, ke }) {
  const [target, setTarget] = useState(dari);

  useEffect(() => {
    setTarget(dari);
    const t = setTimeout(() => setTarget(ke), 500);
    return () => clearTimeout(t);
  }, [dari, ke]);

  const color = STATE_COLORS[target];
  const r = target === 'gas' ? 3.2 : target === 'cair' ? 3.8 : 4.4;

  return (
    <div style={{ textAlign: 'center' }}>
      <svg viewBox="0 0 100 72" style={{
        width: '100%', maxWidth: 220, display: 'block', margin: '0 auto',
        borderRadius: 12,
        background: 'linear-gradient(135deg, rgba(67,97,238,0.08), rgba(168,85,247,0.08))',
      }}>
        {FORMATIONS[target].map((pos, i) => (
          <motion.circle
            key={i}
            className="imq-particle-glow"
            animate={{ cx: pos.x, cy: pos.y, r, fill: color }}
            transition={{ duration: 0.9, ease: 'easeInOut', delay: i * 0.04 }}
          />
        ))}
      </svg>
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        gap: 8, marginTop: 8,
      }}>
        <span style={{
          fontSize: 11, fontWeight: 700, color: STATE_COLORS[dari],
          padding: '2px 10px', borderRadius: 8,
          background: `${STATE_COLORS[dari]}18`,
        }}>{STATE_LABELS[dari]}</span>
        <span style={{ color: 'rgba(255,255,255,0.3)', fontSize: 12 }}>→</span>
        <span style={{
          fontSize: 11, fontWeight: 700, color: STATE_COLORS[ke],
          padding: '2px 10px', borderRadius: 8,
          background: `${STATE_COLORS[ke]}18`,
        }}>{STATE_LABELS[ke]}</span>
      </div>
      <p style={{
        fontSize: 11, color: 'rgba(255,255,255,0.45)', marginTop: 6, lineHeight: 1.4,
      }}>{TRANSITION_DESC[`${dari}-${ke}`]}</p>
    </div>
  );
}

function CountUp({ target, duration = 1400 }) {
  const [val, setVal] = useState(0);
  const raf = useRef();
  useEffect(() => {
    const start = performance.now();
    function tick(now) {
      const t = Math.min((now - start) / duration, 1);
      setVal(Math.round((1 - Math.pow(1 - t, 3)) * target));
      if (t < 1) raf.current = requestAnimationFrame(tick);
    }
    raf.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf.current);
  }, [target, duration]);
  return val;
}

/* ═══════════════════════════════════════════════════════
   MOTION VARIANTS
   ═══════════════════════════════════════════════════════ */

const pageVar = {
  enter: { opacity: 0, x: 60, scale: 0.96 },
  center: { opacity: 1, x: 0, scale: 1 },
  exit: { opacity: 0, x: -60, scale: 0.96 },
};

const optVar = {
  hidden: { opacity: 0, y: 16 },
  visible: (i) => ({
    opacity: 1, y: 0,
    transition: { delay: 0.08 + i * 0.06, duration: 0.3, ease: 'easeOut' },
  }),
};

/* ═══════════════════════════════════════════════════════
   MAIN COMPONENT
   ═══════════════════════════════════════════════════════ */

export default function InteractiveMatterQuiz({ onComplete, onNavigate }) {
  const [currentQ, setCurrentQ] = useState(0);
  const [score, setScore] = useState(0);
  const [selected, setSelected] = useState(null);
  const [feedback, setFeedback] = useState(null);   // 'correct' | 'wrong'
  const [phase, setPhase] = useState('playing');     // 'playing' | 'result'
  const [results, setResults] = useState([]);
  const [dndAttempts, setDndAttempts] = useState(0);
  const [dndWrong, setDndWrong] = useState(null);
  const dropRef = useRef(null);
  const timerRef = useRef();

  const q = QUESTIONS[currentQ];
  const progress = ((currentQ + (feedback ? 1 : 0)) / QUESTIONS.length) * 100;

  const shuffledLabels = useMemo(
    () => [...DND_ALL].sort(() => Math.random() - 0.5),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [currentQ]
  );

  /* clean up timers */
  useEffect(() => () => clearTimeout(timerRef.current), []);

  /* ── Advance to next question ── */
  const nextQuestion = useCallback(() => {
    clearTimeout(timerRef.current);
    if (currentQ >= QUESTIONS.length - 1) {
      setPhase('result');
      if (onComplete) {
        const finalCorrect = results.filter(r => r.correct).length + (feedback === 'correct' ? 0 : 0);
        onComplete({ score, total: QUESTIONS.length });
      }
    } else {
      setFeedback(null);
      setSelected(null);
      setDndAttempts(0);
      setDndWrong(null);
      setCurrentQ(p => p + 1);
    }
  }, [currentQ]);

  /* ── MC answer ── */
  const handleMC = useCallback((idx) => {
    if (feedback || selected !== null) return;
    setSelected(idx);

    const correct = idx === q.correctIdx;
    if (correct) setScore(s => s + 1);
    setResults(r => [...r, { type: 'mc', correct }]);
    setFeedback(correct ? 'correct' : 'wrong');
    timerRef.current = setTimeout(nextQuestion, correct ? 2800 : 2200);
  }, [feedback, selected, q, nextQuestion]);

  /* ── DnD drop ── */
  const handleDnD = useCallback((label, info) => {
    if (feedback) return;

    const zone = dropRef.current?.getBoundingClientRect();
    if (!zone) return;
    const { x, y } = info.point;
    const inZone = x >= zone.left && x <= zone.right && y >= zone.top && y <= zone.bottom;
    if (!inZone) return;

    const correct = label === q.correctLabel;

    if (correct) {
      if (dndAttempts === 0) setScore(s => s + 1);
      setResults(r => [...r, { type: 'dnd', correct: dndAttempts === 0 }]);
      setFeedback('correct');
      timerRef.current = setTimeout(nextQuestion, 2800);
    } else {
      const att = dndAttempts + 1;
      setDndAttempts(att);
      setDndWrong(label);
      if (att >= 3) {
        setResults(r => [...r, { type: 'dnd', correct: false }]);
        setFeedback('wrong');
        timerRef.current = setTimeout(nextQuestion, 2200);
      } else {
        setTimeout(() => setDndWrong(null), 600);
      }
    }
  }, [feedback, q, dndAttempts, nextQuestion]);

  /* ── Reset ── */
  const resetQuiz = useCallback(() => {
    setCurrentQ(0); setScore(0); setSelected(null);
    setFeedback(null); setPhase('playing');
    setResults([]); setDndAttempts(0); setDndWrong(null);
  }, []);

  /* ── Results data ── */
  const mcTotal = QUESTIONS.filter(q => q.type === 'mc').length;
  const dndTotal = QUESTIONS.filter(q => q.type === 'dnd').length;
  const mcCorrect = results.filter(r => r.type === 'mc' && r.correct).length;
  const dndCorrect = results.filter(r => r.type === 'dnd' && r.correct).length;
  const pct = Math.round((score / QUESTIONS.length) * 100);
  const badge = BADGES.find(b => score >= b.min);

  /* ═══════════════════ RENDER ═══════════════════ */
  return (
    <>
      <style>{QUIZ_CSS}</style>
      <div className="imq-container" style={S.wrap}>

        {/* ── Progress bar ── */}
        <div style={S.progressTrack}>
          <motion.div
            style={S.progressFill}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.4, ease: 'easeOut' }}
          />
        </div>

        <AnimatePresence mode="wait">
          {/* ════════════ RESULTS SCREEN ════════════ */}
          {phase === 'result' ? (
            <motion.div
              key="result"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5 }}
              style={S.resultWrap}
            >
              {/* Badge */}
              <div className="imq-badge-pop" style={{ textAlign: 'center', marginBottom: 20 }}>
                <span style={{ fontSize: 64, display: 'block', lineHeight: 1 }}>{badge.emoji}</span>
                <h2 style={{ ...S.resultTitle, color: badge.color }}>{badge.title}</h2>
                <p style={S.resultSub}>{badge.sub}</p>
              </div>

              {/* Score */}
              <div style={S.scoreCard}>
                <span className="imq-score-glow" style={S.scoreNum}>
                  <CountUp target={pct} />
                </span>
                <span style={S.scoreLabel}>Poin</span>
              </div>

              {/* Stats */}
              <div className="imq-stats-row" style={S.statsRow}>
                {[
                  { icon: '📝', val: `${mcCorrect}/${mcTotal}`, label: 'Pilihan Ganda' },
                  { icon: '🎯', val: `${dndCorrect}/${dndTotal}`, label: 'Drag & Drop' },
                  { icon: '📊', val: `${pct}%`, label: 'Akurasi' },
                ].map((s, i) => (
                  <motion.div
                    key={s.label}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.8 + i * 0.15, duration: 0.4 }}
                    style={S.statCard}
                  >
                    <span style={{ fontSize: 20 }}>{s.icon}</span>
                    <span style={S.statVal}>{s.val}</span>
                    <span style={S.statLabel}>{s.label}</span>
                  </motion.div>
                ))}
              </div>

              {/* Replay button */}
              <motion.button
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1.4, duration: 0.4 }}
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.97 }}
                onClick={resetQuiz}
                style={S.replayBtn}
              >
                🔄 Main Lagi
              </motion.button>

              {onNavigate && (
                <motion.button
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 1.6, duration: 0.4 }}
                  whileHover={{ scale: 1.04 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={onNavigate}
                  style={S.navBtn}
                >
                  Lanjut ke Kesimpulan →
                </motion.button>
              )}
            </motion.div>

          ) : (
            /* ════════════ QUESTION SCREEN ════════════ */
            <motion.div
              key={currentQ}
              variants={pageVar}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.35, ease: 'easeOut' }}
            >
              {/* Header */}
              <div style={S.qHeader}>
                <span style={S.qCount}>Soal {currentQ + 1}/{QUESTIONS.length}</span>
                <span style={S.qScore}>⭐ {score}</span>
              </div>

              {/* Question type badge */}
              <span style={{
                ...S.typeBadge,
                background: q.type === 'mc' ? 'rgba(67,97,238,0.15)' : 'rgba(168,85,247,0.15)',
                color: q.type === 'mc' ? '#7b93db' : '#c084fc',
              }}>
                {q.type === 'mc' ? '📝 Pilihan Ganda' : '🎯 Drag & Drop'}
              </span>

              {/* Question text */}
              <p style={S.qText}>{q.question}</p>

              {/* ── MC OPTIONS ── */}
              {q.type === 'mc' && (
                <div className="imq-options-grid" style={S.optionsGrid}>
                  {q.options.map((opt, i) => {
                    const letter = String.fromCharCode(65 + i);
                    let optStyle = { ...S.optBtn };
                    if (selected !== null) {
                      if (i === q.correctIdx) {
                        optStyle = { ...optStyle, ...S.optCorrect };
                      } else if (i === selected && selected !== q.correctIdx) {
                        optStyle = { ...optStyle, ...S.optWrong };
                      } else {
                        optStyle = { ...optStyle, opacity: 0.35 };
                      }
                    }
                    return (
                      <motion.button
                        key={opt}
                        custom={i}
                        variants={optVar}
                        initial="hidden"
                        animate="visible"
                        whileHover={selected === null ? { scale: 1.03, borderColor: 'rgba(99,102,241,0.5)' } : {}}
                        whileTap={selected === null ? { scale: 0.97 } : {}}
                        onClick={() => handleMC(i)}
                        disabled={selected !== null}
                        style={optStyle}
                      >
                        <span style={S.optLetter}>{letter}</span>
                        <span style={S.optText}>{opt}</span>
                        {selected !== null && i === q.correctIdx && (
                          <span style={{ marginLeft: 'auto', fontSize: 18 }}>✅</span>
                        )}
                        {selected === i && i !== q.correctIdx && (
                          <span style={{ marginLeft: 'auto', fontSize: 18 }}>❌</span>
                        )}
                      </motion.button>
                    );
                  })}
                </div>
              )}

              {/* ── DND CONTENT ── */}
              {q.type === 'dnd' && !feedback && (
                <>
                  {/* Scenario card */}
                  <div style={S.dndScenario}>
                    <p style={S.dndScenarioText}>{q.scenario}</p>
                    <div style={S.dndSceneEmojis}>
                      <span className="imq-emoji-bounce" style={{ fontSize: 36 }}>{q.sceneEmoji[0]}</span>
                      <span style={{ color: 'rgba(255,255,255,0.3)', fontSize: 20 }}>→</span>
                      <span className="imq-emoji-pulse" style={{ fontSize: 36 }}>{q.sceneEmoji[1]}</span>
                    </div>
                  </div>

                  {/* Drop zone */}
                  <div ref={dropRef} className="imq-drop-zone" style={S.dropZone}>
                    <span style={S.dropIcon}>🎯</span>
                    <span style={S.dropText}>Seret jawaban ke sini</span>
                  </div>

                  {/* Draggable labels */}
                  <div className="imq-dnd-grid" style={S.dndGrid}>
                    {shuffledLabels.map((label) => (
                      <motion.div
                        key={label}
                        drag
                        dragSnapToOrigin
                        dragElastic={0.2}
                        dragTransition={{ bounceStiffness: 300, bounceDamping: 20 }}
                        whileDrag={{
                          scale: 1.12, zIndex: 50,
                          boxShadow: '0 12px 32px rgba(0,0,0,0.4)',
                        }}
                        whileHover={{ scale: 1.04 }}
                        whileTap={{ scale: 0.96 }}
                        onDragEnd={(e, info) => handleDnD(label, info)}
                        className={dndWrong === label ? 'imq-shake' : ''}
                        style={{
                          ...S.dndLabel,
                          ...(dndWrong === label ? S.dndLabelWrong : {}),
                        }}
                      >
                        {label}
                      </motion.div>
                    ))}
                  </div>

                  {dndAttempts > 0 && (
                    <p style={S.dndHint}>
                      💡 Coba lagi! ({3 - dndAttempts} kesempatan tersisa)
                    </p>
                  )}
                </>
              )}

              {/* ── FEEDBACK OVERLAY ── */}
              <AnimatePresence>
                {feedback && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.35 }}
                    style={S.feedbackCard}
                  >
                    <div style={{ textAlign: 'center', marginBottom: 12 }}>
                      <span style={{ fontSize: 36 }}>
                        {feedback === 'correct' ? '✅' : '❌'}
                      </span>
                      <h3 style={{
                        ...S.feedbackTitle,
                        color: feedback === 'correct' ? '#34d399' : '#f87171',
                      }}>
                        {feedback === 'correct' ? 'Benar!' : 'Kurang Tepat'}
                      </h3>
                      {feedback === 'wrong' && (
                        <p style={S.feedbackAnswer}>
                          Jawaban: <strong>{q.type === 'mc' ? q.options[q.correctIdx] : q.correctLabel}</strong>
                        </p>
                      )}
                    </div>

                    {/* Molecule transition animation */}
                    {feedback === 'correct' && (
                      <MoleculeViz dari={q.dari} ke={q.ke} />
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </>
  );
}

/* ═══════════════════════════════════════════════════════
   STYLES
   ═══════════════════════════════════════════════════════ */

const glassCard = {
  background: 'rgba(255,255,255,0.03)',
  border: '1px solid rgba(255,255,255,0.08)',
  borderRadius: 16,
  backdropFilter: 'blur(8px)',
};

const S = {
  wrap: {
    width: '100%',
    maxWidth: 640,
    margin: '0 auto',
    padding: '16px 16px 32px',
    position: 'relative',
  },

  /* Progress */
  progressTrack: {
    height: 5,
    borderRadius: 3,
    background: 'rgba(255,255,255,0.06)',
    marginBottom: 20,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 3,
    background: 'linear-gradient(90deg, #4361ee, #a855f7)',
  },

  /* Question header */
  qHeader: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  qCount: {
    fontSize: 13,
    fontWeight: 700,
    color: 'rgba(255,255,255,0.4)',
  },
  qScore: {
    fontSize: 14,
    fontWeight: 700,
    color: '#fbbf24',
  },
  typeBadge: {
    display: 'inline-block',
    fontSize: 11,
    fontWeight: 700,
    padding: '4px 12px',
    borderRadius: 20,
    marginBottom: 14,
  },
  qText: {
    fontSize: 15,
    fontWeight: 600,
    color: 'rgba(255,255,255,0.88)',
    lineHeight: 1.55,
    marginBottom: 20,
  },

  /* MC options */
  optionsGrid: {
    display: 'grid',
    gridTemplateColumns: '1fr',
    gap: 10,
  },
  optBtn: {
    ...glassCard,
    display: 'flex',
    alignItems: 'center',
    gap: 12,
    padding: '14px 16px',
    cursor: 'pointer',
    textAlign: 'left',
    color: 'rgba(255,255,255,0.85)',
    fontSize: 14,
    fontWeight: 600,
    fontFamily: 'inherit',
    outline: 'none',
    transition: 'border-color 0.2s, background 0.2s',
    width: '100%',
    WebkitAppearance: 'none',
  },
  optLetter: {
    width: 32, height: 32,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    borderRadius: 10,
    background: 'rgba(255,255,255,0.06)',
    fontSize: 13,
    fontWeight: 800,
    color: 'rgba(255,255,255,0.4)',
    flexShrink: 0,
  },
  optText: { flex: 1 },
  optCorrect: {
    borderColor: 'rgba(52,211,153,0.5)',
    background: 'rgba(52,211,153,0.1)',
  },
  optWrong: {
    borderColor: 'rgba(248,113,113,0.5)',
    background: 'rgba(248,113,113,0.1)',
  },

  /* DnD */
  dndScenario: {
    ...glassCard,
    padding: '16px 14px',
    marginBottom: 14,
    textAlign: 'center',
  },
  dndScenarioText: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.65)',
    lineHeight: 1.5,
    marginBottom: 12,
  },
  dndSceneEmojis: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
  },
  dropZone: {
    ...glassCard,
    borderStyle: 'dashed',
    borderWidth: 2,
    borderColor: 'rgba(99,102,241,0.3)',
    padding: '20px 16px',
    textAlign: 'center',
    marginBottom: 14,
    minHeight: 70,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  dropIcon: { fontSize: 22 },
  dropText: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.35)',
    fontWeight: 600,
  },
  dndGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(3, 1fr)',
    gap: 8,
  },
  dndLabel: {
    ...glassCard,
    padding: '12px 8px',
    textAlign: 'center',
    fontSize: 12,
    fontWeight: 700,
    color: 'rgba(255,255,255,0.8)',
    cursor: 'grab',
    userSelect: 'none',
    touchAction: 'none',
    position: 'relative',
    zIndex: 1,
  },
  dndLabelWrong: {
    borderColor: 'rgba(248,113,113,0.5)',
    background: 'rgba(248,113,113,0.1)',
  },
  dndHint: {
    fontSize: 12,
    color: '#fbbf24',
    textAlign: 'center',
    marginTop: 10,
    fontWeight: 600,
  },

  /* Feedback */
  feedbackCard: {
    ...glassCard,
    padding: '20px 16px',
    marginTop: 16,
    background: 'rgba(255,255,255,0.04)',
  },
  feedbackTitle: {
    fontSize: 18,
    fontWeight: 800,
    margin: '6px 0 4px',
  },
  feedbackAnswer: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.55)',
  },

  /* Results */
  resultWrap: {
    paddingTop: 20,
  },
  resultTitle: {
    fontSize: 28,
    fontWeight: 800,
    margin: '10px 0 4px',
  },
  resultSub: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.45)',
  },
  scoreCard: {
    ...glassCard,
    padding: '24px 16px',
    textAlign: 'center',
    marginBottom: 20,
    background: 'linear-gradient(135deg, rgba(67,97,238,0.08), rgba(168,85,247,0.08))',
  },
  scoreNum: {
    fontSize: 56,
    fontWeight: 900,
    color: '#fff',
    display: 'block',
    lineHeight: 1,
  },
  scoreLabel: {
    fontSize: 14,
    fontWeight: 700,
    color: 'rgba(255,255,255,0.4)',
    marginTop: 4,
    display: 'block',
  },
  statsRow: {
    display: 'flex',
    gap: 10,
    marginBottom: 24,
  },
  statCard: {
    ...glassCard,
    flex: 1,
    padding: '14px 10px',
    textAlign: 'center',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: 4,
  },
  statVal: {
    fontSize: 18,
    fontWeight: 800,
    color: '#fff',
  },
  statLabel: {
    fontSize: 10,
    fontWeight: 600,
    color: 'rgba(255,255,255,0.4)',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  replayBtn: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    width: '100%',
    padding: '14px 24px',
    borderRadius: 14,
    border: 'none',
    background: 'linear-gradient(135deg, #4361ee, #7c3aed)',
    color: '#fff',
    fontSize: 15,
    fontWeight: 700,
    cursor: 'pointer',
    fontFamily: 'inherit',
    outline: 'none',
  },
  navBtn: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    width: '100%',
    padding: '14px 24px',
    borderRadius: 14,
    border: '1px solid rgba(99,102,241,0.3)',
    background: 'rgba(67,97,238,0.08)',
    color: '#93a8f4',
    fontSize: 15,
    fontWeight: 700,
    cursor: 'pointer',
    fontFamily: 'inherit',
    outline: 'none',
    marginTop: 10,
  },
};
