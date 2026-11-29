import { useEffect, useRef, useState, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence, useScroll, useTransform } from 'framer-motion';
import '../assets/css/materi.css';

/* ══════════════════════════════════════
   DATA
   ══════════════════════════════════════ */

const PERUBAHAN = [
  {
    no: 1, nama: 'Mencair', dari: 'Padat', ke: 'Cair',
    ikon: 'local_fire_department', kalor: 'Menyerap Kalor', kalorIkon: 'wb_sunny',
    warna: '#ef5350', warnaRing: 'rgba(239,83,80,0.18)',
    contoh: 'Es batu meleleh saat terkena panas matahari',
    penjelasan: 'Kalor membuat partikel padat bergetar kuat. Ikatan antarpartikel melemah, susunan rapat berubah menjadi longgar.',
  },
  {
    no: 2, nama: 'Membeku', dari: 'Cair', ke: 'Padat',
    ikon: 'ac_unit', kalor: 'Melepas Kalor', kalorIkon: 'severe_cold',
    warna: '#42a5f5', warnaRing: 'rgba(66,165,245,0.18)',
    contoh: 'Air di freezer berubah menjadi es batu',
    penjelasan: 'Partikel cair melambat saat melepas kalor, lalu saling mendekat dan tersusun rapat membentuk padatan.',
  },
  {
    no: 3, nama: 'Menguap', dari: 'Cair', ke: 'Gas',
    ikon: 'whatshot', kalor: 'Menyerap Kalor', kalorIkon: 'wb_sunny',
    warna: '#ff7043', warnaRing: 'rgba(255,112,67,0.18)',
    contoh: 'Air mendidih di panci berubah menjadi uap',
    penjelasan: 'Kalor membuat partikel cair bergerak sangat cepat hingga lepas ke udara sebagai gas.',
  },
  {
    no: 4, nama: 'Mengembun', dari: 'Gas', ke: 'Cair',
    ikon: 'water_drop', kalor: 'Melepas Kalor', kalorIkon: 'severe_cold',
    warna: '#26c6da', warnaRing: 'rgba(38,198,218,0.18)',
    contoh: 'Tetes air muncul di luar gelas berisi es',
    penjelasan: 'Partikel gas melambat saat melepas kalor, lalu saling mendekat dan membentuk tetesan cairan.',
  },
  {
    no: 5, nama: 'Menyublim', dari: 'Padat', ke: 'Gas',
    ikon: 'flare', kalor: 'Menyerap Kalor', kalorIkon: 'wb_sunny',
    warna: '#ab47bc', warnaRing: 'rgba(171,71,188,0.18)',
    contoh: 'Kapur barus mengecil lalu habis tanpa mencair',
    penjelasan: 'Partikel padat langsung lepas ke udara tanpa menjadi cair terlebih dahulu.',
  },
  {
    no: 6, nama: 'Mengkristal', dari: 'Gas', ke: 'Padat',
    ikon: 'diamond', kalor: 'Melepas Kalor', kalorIkon: 'severe_cold',
    warna: '#5c6bc0', warnaRing: 'rgba(92,107,192,0.18)',
    contoh: 'Salju terbentuk dari uap air di awan yang sangat dingin',
    penjelasan: 'Partikel gas langsung tersusun rapat menjadi padatan tanpa melewati fase cair.',
  },
];

const FITUR = [
  { ikon: 'science', judul: 'Stimulasi', desk: 'Amati 6 fenomena perubahan wujud di sekitarmu', warna: '#ef5350' },
  { ikon: 'edit_note', judul: 'Identifikasi', desk: 'Tulis dugaan awalmu tentang apa yang terjadi', warna: '#ff7043' },
  { ikon: 'videogame_asset', judul: 'Praktik', desk: '6 game drag & drop untuk tiap perubahan wujud', warna: '#fea619' },
  { ikon: 'menu_book', judul: 'Catatan Ilmiah', desk: 'Pelajari fakta sains di balik setiap perubahan', warna: '#66bb6a' },
  { ikon: 'quiz', judul: 'Kuis', desk: 'Jawab 5 soal pilihan ganda, uji pemahamanmu', warna: '#42a5f5' },
  { ikon: 'emoji_events', judul: 'Kesimpulan', desk: 'Lihat skor akhir dan raih predikat terbaik', warna: '#ab47bc' },
];

const WUJUD_DATA = [
  {
    w: 'Padat', ikon: 'grid_view',
    desk: 'Partikel rapat, bergetar di tempat',
    c: '#4361ee',
    detail: 'Partikel tersusun rapat dan teratur. Mereka hanya bergetar di tempat, tidak berpindah. Bentuk dan volume benda padat tetap.',
    sifat: ['Bentuk tetap', 'Volume tetap', 'Sulit dimampatkan'],
    contohNyata: ['Es batu', 'Buku', 'Meja kayu'],
  },
  {
    w: 'Cair', ikon: 'water',
    desk: 'Partikel berdekatan, bisa berpindah',
    c: '#42a5f5',
    detail: 'Partikel berdekatan tapi tidak teratur. Mereka bisa bergeser dan berpindah tempat. Bentuk mengikuti wadah, volume tetap.',
    sifat: ['Bentuk berubah', 'Volume tetap', 'Mengalir ke bawah'],
    contohNyata: ['Air minum', 'Minyak goreng', 'Susu'],
  },
  {
    w: 'Gas', ikon: 'air',
    desk: 'Partikel berjauhan, bergerak cepat',
    c: '#78909c',
    detail: 'Partikel sangat berjauhan dan bergerak bebas ke segala arah dengan cepat. Bentuk dan volume mengikuti wadah.',
    sifat: ['Bentuk berubah', 'Volume berubah', 'Mengisi ruang'],
    contohNyata: ['Udara', 'Uap air', 'Gas elpiji'],
  },
];

/* ══════════════════════════════════════
   ANIMATED PARTICLE CANVAS
   ══════════════════════════════════════ */

function ParticleCanvas({ wujud, warna, width = 280, height = 100 }) {
  const canvasRef = useRef(null);
  const particles = useRef([]);
  const raf = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const dpr = window.devicePixelRatio || 1;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.scale(dpr, dpr);

    const count = 12;
    const type = wujud.toLowerCase();

    // init particles
    particles.current = Array.from({ length: count }, (_, i) => {
      if (type === 'padat') {
        const cols = 4, rows = 3;
        const col = i % cols, row = Math.floor(i / cols);
        return {
          x: 30 + col * ((width - 60) / (cols - 1)),
          y: 20 + row * ((height - 40) / (rows - 1)),
          baseX: 30 + col * ((width - 60) / (cols - 1)),
          baseY: 20 + row * ((height - 40) / (rows - 1)),
          vx: 0, vy: 0, r: 5,
        };
      } else if (type === 'cair') {
        return {
          x: 15 + Math.random() * (width - 30),
          y: height * 0.35 + Math.random() * (height * 0.55),
          vx: (Math.random() - 0.5) * 0.6,
          vy: (Math.random() - 0.5) * 0.3,
          r: 4,
        };
      } else {
        return {
          x: 10 + Math.random() * (width - 20),
          y: 10 + Math.random() * (height - 20),
          vx: (Math.random() - 0.5) * 2,
          vy: (Math.random() - 0.5) * 2,
          r: 3,
        };
      }
    });

    function animate() {
      ctx.clearRect(0, 0, width, height);

      particles.current.forEach(p => {
        if (type === 'padat') {
          // vibrate around grid position
          p.x = p.baseX + (Math.random() - 0.5) * 2.5;
          p.y = p.baseY + (Math.random() - 0.5) * 2.5;
        } else if (type === 'cair') {
          p.x += p.vx;
          p.y += p.vy;
          // gravity pull downward
          p.vy += 0.02;
          // bounce walls
          if (p.x < 10 || p.x > width - 10) p.vx *= -0.8;
          if (p.y < height * 0.3) p.vy = Math.abs(p.vy) * 0.5;
          if (p.y > height - 10) { p.y = height - 10; p.vy *= -0.6; p.vx += (Math.random() - 0.5) * 0.5; }
          // dampen
          p.vx *= 0.995;
        } else {
          p.x += p.vx;
          p.y += p.vy;
          // bounce off all walls
          if (p.x < 5 || p.x > width - 5) p.vx *= -1;
          if (p.y < 5 || p.y > height - 5) p.vy *= -1;
          // keep in bounds
          p.x = Math.max(5, Math.min(width - 5, p.x));
          p.y = Math.max(5, Math.min(height - 5, p.y));
        }

        // draw glow
        const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 2.5);
        grad.addColorStop(0, warna);
        grad.addColorStop(1, 'transparent');
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * 2.5, 0, Math.PI * 2);
        ctx.fillStyle = grad;
        ctx.globalAlpha = 0.3;
        ctx.fill();

        // draw particle
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = warna;
        ctx.globalAlpha = 0.9;
        ctx.fill();
        ctx.globalAlpha = 1;
      });

      raf.current = requestAnimationFrame(animate);
    }

    animate();
    return () => { if (raf.current) cancelAnimationFrame(raf.current); };
  }, [wujud, warna, width, height]);

  return (
    <canvas
      ref={canvasRef}
      style={{ width, height, borderRadius: 14, background: 'rgba(255,255,255,0.03)' }}
    />
  );
}

/* ══════════════════════════════════════
   TRANSITION PARTICLE CANVAS
   ══════════════════════════════════════ */

function TransitionCanvas({ dari, ke, aktif, warna, width = 320, height = 110 }) {
  const canvasRef = useRef(null);
  const particles = useRef([]);
  const raf = useRef(null);
  const phase = useRef(aktif);

  useEffect(() => { phase.current = aktif; }, [aktif]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const dpr = window.devicePixelRatio || 1;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.scale(dpr, dpr);

    const count = 12;
    const getTargetPositions = (type) => {
      const t = type.toLowerCase();
      return Array.from({ length: count }, (_, i) => {
        if (t === 'padat') {
          const cols = 4, rows = 3;
          const col = i % cols, row = Math.floor(i / cols);
          return { x: 30 + col * ((width - 60) / (cols - 1)), y: 20 + row * ((height - 40) / (rows - 1)), r: 5 };
        } else if (t === 'cair') {
          return { x: 20 + Math.random() * (width - 40), y: height * 0.4 + Math.random() * (height * 0.45), r: 4 };
        } else {
          return { x: 15 + Math.random() * (width - 30), y: 15 + Math.random() * (height - 30), r: 3 };
        }
      });
    };

    const fromPos = getTargetPositions(dari);
    const toPos = getTargetPositions(ke);

    particles.current = fromPos.map((p, i) => ({
      x: p.x, y: p.y, r: p.r,
      tx: toPos[i].x, ty: toPos[i].y, tr: toPos[i].r,
      fx: p.x, fy: p.y, fr: p.r,
    }));

    function animate() {
      ctx.clearRect(0, 0, width, height);
      const isActive = phase.current;

      particles.current.forEach(p => {
        const targetX = isActive ? p.tx : p.fx;
        const targetY = isActive ? p.ty : p.fy;
        const targetR = isActive ? p.tr : p.fr;
        p.x += (targetX - p.x) * 0.04;
        p.y += (targetY - p.y) * 0.04;
        p.r += (targetR - p.r) * 0.04;

        const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 2.5);
        grad.addColorStop(0, warna);
        grad.addColorStop(1, 'transparent');
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * 2.5, 0, Math.PI * 2);
        ctx.fillStyle = grad;
        ctx.globalAlpha = 0.25;
        ctx.fill();

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = warna;
        ctx.globalAlpha = 0.9;
        ctx.fill();
        ctx.globalAlpha = 1;
      });

      // label
      ctx.font = '600 10px "Plus Jakarta Sans", system-ui';
      ctx.fillStyle = isActive ? '#7b93f7' : 'rgba(255,255,255,0.3)';
      ctx.textAlign = 'right';
      ctx.fillText(isActive ? ke : dari, width - 10, height - 8);

      raf.current = requestAnimationFrame(animate);
    }

    animate();
    return () => { if (raf.current) cancelAnimationFrame(raf.current); };
  }, [dari, ke, warna, width, height]);

  return (
    <canvas
      ref={canvasRef}
      style={{ width: '100%', height, borderRadius: 16, background: 'rgba(255,255,255,0.04)' }}
    />
  );
}

/* ══════════════════════════════════════
   FLOATING PARTICLES (CTA background)
   ══════════════════════════════════════ */

function FloatingParticles({ count = 30 }) {
  const canvasRef = useRef(null);
  const raf = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let w = canvas.parentElement.offsetWidth;
    let h = canvas.parentElement.offsetHeight;
    const dpr = window.devicePixelRatio || 1;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.scale(dpr, dpr);

    const pts = Array.from({ length: count }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.4,
      vy: (Math.random() - 0.5) * 0.4,
      r: 1.5 + Math.random() * 2,
      alpha: 0.15 + Math.random() * 0.3,
    }));

    function draw() {
      ctx.clearRect(0, 0, w, h);
      pts.forEach(p => {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0 || p.x > w) p.vx *= -1;
        if (p.y < 0 || p.y > h) p.vy *= -1;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(99,130,255,${p.alpha})`;
        ctx.fill();
      });
      raf.current = requestAnimationFrame(draw);
    }
    draw();
    return () => { if (raf.current) cancelAnimationFrame(raf.current); };
  }, [count]);

  return <canvas ref={canvasRef} className="mt-floating-canvas" />;
}

/* ══════════════════════════════════════
   WUJUD CARD — with AnimatePresence accordion
   ══════════════════════════════════════ */

function WujudCard({ data, expanded, onClick, index }) {
  const { w, ikon, desk, detail, c, sifat, contohNyata } = data;
  return (
    <motion.div
      className={`mt-wujud-card ${expanded ? 'mt-wujud-open' : ''}`}
      style={{ '--sc': c }}
      onClick={onClick}
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ delay: index * 0.15, duration: 0.5 }}
      whileHover={!expanded ? { y: -6, boxShadow: `0 12px 40px ${c}33` } : {}}
    >
      <div className="mt-wujud-pbox-wrap">
        <ParticleCanvas wujud={w} warna={c} width={260} height={90} />
      </div>
      <h3 className="mt-wujud-nama">
        <span className="material-symbols-outlined">{ikon}</span> {w}
      </h3>
      <p className="mt-wujud-ringkas">{desk}</p>

      <AnimatePresence>
        {expanded && (
          <motion.div
            className="mt-wujud-expand"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.35, ease: [0.4, 0, 0.2, 1] }}
          >
            <div className="mt-wujud-expand-inner">
              <p className="mt-wujud-detail-text">{detail}</p>

              <div className="mt-wujud-props">
                <span className="mt-wujud-props-title">Sifat:</span>
                <div className="mt-wujud-tags">
                  {sifat.map((s, i) => (
                    <span key={i} className="mt-wujud-tag" style={{ borderColor: `${c}44`, color: c }}>{s}</span>
                  ))}
                </div>
              </div>

              <div className="mt-wujud-props">
                <span className="mt-wujud-props-title">Contoh:</span>
                <div className="mt-wujud-examples">
                  {contohNyata.map((ex, i) => (
                    <span key={i} className="mt-wujud-example">
                      <span className="material-symbols-outlined" style={{ fontSize: 14, color: c }}>circle</span>
                      {ex}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <span className="mt-wujud-toggle material-symbols-outlined">
        {expanded ? 'expand_less' : 'expand_more'}
      </span>
    </motion.div>
  );
}

/* ══════════════════════════════════════
   CYCLE DIAGRAM (enhanced SVG)
   ══════════════════════════════════════ */

function SiklusDiagram({ onSelect, activeIdx }) {
  const nodes = [
    { id: 'Padat', cx: 220, cy: 58, color: '#4361ee', ikon: 'grid_view' },
    { id: 'Cair',  cx: 82,  cy: 310, color: '#42a5f5', ikon: 'water' },
    { id: 'Gas',   cx: 358, cy: 310, color: '#78909c', ikon: 'air' },
  ];
  const R = 42;

  const arrows = [
    { from: 0, to: 1, idx: 0, color: '#ef5350', curve: -50, kalor: 'serap' },
    { from: 1, to: 0, idx: 1, color: '#42a5f5', curve: 50, kalor: 'lepas' },
    { from: 1, to: 2, idx: 2, color: '#ff7043', curve: -42, kalor: 'serap' },
    { from: 2, to: 1, idx: 3, color: '#26c6da', curve: 42, kalor: 'lepas' },
    { from: 0, to: 2, idx: 4, color: '#ab47bc', curve: 50, kalor: 'serap' },
    { from: 2, to: 0, idx: 5, color: '#5c6bc0', curve: -50, kalor: 'lepas' },
  ];

  const [hovered, setHovered] = useState(null);

  function arc(f, t, curve) {
    const dx = t.cx - f.cx, dy = t.cy - f.cy;
    const len = Math.sqrt(dx * dx + dy * dy);
    const ux = dx / len, uy = dy / len;
    const sx = f.cx + ux * R, sy = f.cy + uy * R;
    const ex = t.cx - ux * R, ey = t.cy - uy * R;
    const mx = (sx + ex) / 2 + (-uy) * curve;
    const my = (sy + ey) / 2 + ux * curve;
    return { d: `M${sx},${sy} Q${mx},${my} ${ex},${ey}`, mx, my };
  }

  return (
    <svg viewBox="0 0 440 390" className="mt-siklus-svg" aria-label="Diagram siklus perubahan wujud">
      <defs>
        <filter id="nSh" x="-30%" y="-30%" width="160%" height="160%">
          <feDropShadow dx="0" dy="3" stdDeviation="6" floodColor="#000" floodOpacity="0.3" />
        </filter>
        <filter id="glowF" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="6" result="b" />
          <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
        {/* Pulse glow for active nodes */}
        <filter id="nodePulse" x="-60%" y="-60%" width="220%" height="220%">
          <feGaussianBlur stdDeviation="8" result="b" />
          <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
        {arrows.map(a => (
          <marker key={a.idx} id={`ah${a.idx}`} markerWidth="10" markerHeight="8" refX="9" refY="4" orient="auto">
            <polygon points="0 0, 10 4, 0 8"
              fill={(activeIdx === a.idx || hovered === a.idx) ? a.color : 'rgba(255,255,255,0.2)'} />
          </marker>
        ))}
      </defs>

      {/* Energy flow animated dots on active arrow */}
      {arrows.map(a => {
        const f = nodes[a.from], t = nodes[a.to];
        const on = activeIdx === a.idx;
        const hot = hovered === a.idx;
        const { d } = arc(f, t, a.curve);
        return (
          <g key={a.idx}
            onClick={() => onSelect(a.idx)}
            onMouseEnter={() => setHovered(a.idx)}
            onMouseLeave={() => setHovered(null)}
            style={{ cursor: 'pointer' }}
            className={`mt-siklus-arrow ${on ? 'mt-siklus-active' : ''}`}>
            <path d={d} fill="none" stroke="transparent" strokeWidth="26" />
            <path d={d} fill="none"
              stroke={(on || hot) ? a.color : 'rgba(255,255,255,0.12)'}
              strokeWidth={(on || hot) ? 4.5 : 2}
              strokeLinecap="round"
              markerEnd={`url(#ah${a.idx})`}
              filter={(on || hot) ? 'url(#glowF)' : 'none'}
              style={{ transition: 'stroke .3s, stroke-width .3s' }} />
            {/* Animated energy dot */}
            {on && (
              <circle r="4" fill={a.color} opacity="0.9" filter="url(#glowF)">
                <animateMotion dur="2s" repeatCount="indefinite" path={d} />
              </circle>
            )}
          </g>
        );
      })}

      {/* Nodes with pulse glow on active */}
      {nodes.map(n => {
        const isActive = arrows.some(a =>
          (activeIdx === a.idx) && (nodes[a.from].id === n.id || nodes[a.to].id === n.id)
        );
        return (
          <g key={n.id}>
            {isActive && (
              <circle cx={n.cx} cy={n.cy} r={R + 8} fill="none" stroke={n.color} strokeWidth="2" opacity="0.4">
                <animate attributeName="r" values={`${R + 4};${R + 14};${R + 4}`} dur="2s" repeatCount="indefinite" />
                <animate attributeName="opacity" values="0.4;0.1;0.4" dur="2s" repeatCount="indefinite" />
              </circle>
            )}
            <circle cx={n.cx} cy={n.cy} r={R}
              fill="rgba(255,255,255,0.08)"
              stroke={n.color}
              strokeWidth={isActive ? 4 : 3}
              filter={isActive ? 'url(#nodePulse)' : 'url(#nSh)'}
              style={{ transition: 'stroke-width .3s' }} />
            <text x={n.cx} y={n.cy + 1} textAnchor="middle" dominantBaseline="middle"
              fill={n.color} fontSize="14" fontWeight="800"
              fontFamily="'Plus Jakarta Sans',system-ui">
              {n.id}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

/* ══════════════════════════════════════
   TAB CONTENT — with AnimatePresence
   ══════════════════════════════════════ */

function TabKonten({ data }) {
  if (!data) return null;
  const isSerap = data.kalor.includes('Menyerap');

  return (
    <motion.div
      className="mt-tab-konten"
      key={data.no}
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -14 }}
      transition={{ duration: 0.3 }}
    >
      <div className="mt-tab-head">
        <span className="mt-tab-no" style={{ background: data.warna }}>{data.no}</span>
        <div>
          <h3 className="mt-tab-nama">{data.nama}</h3>
          <span className="mt-tab-arah">{data.dari} → {data.ke}</span>
        </div>
        <span className="material-symbols-outlined" style={{ fontSize: 32, color: data.warna, opacity: 0.8, marginLeft: 'auto' }}>{data.ikon}</span>
      </div>

      <div className="mt-tab-body">
        <div className="mt-tab-demo">
          <TransitionCanvas dari={data.dari} ke={data.ke} aktif={true} warna={data.warna} />
          <div className="mt-tab-kalor">
            <span className="material-symbols-outlined" style={{ color: isSerap ? '#ff7043' : '#42a5f5', fontSize: 28 }}>{data.kalorIkon}</span>
            <small style={{ color: isSerap ? '#ff7043' : '#42a5f5' }}>{data.kalor}</small>
          </div>
        </div>

        {/* Kalor direction particles */}
        <div className={`mt-kalor-indicator ${isSerap ? 'mt-kalor-serap' : 'mt-kalor-lepas'}`}>
          <span className="material-symbols-outlined">{isSerap ? 'arrow_downward' : 'arrow_upward'}</span>
          <span>{isSerap ? 'Energi masuk ke benda' : 'Energi keluar dari benda'}</span>
        </div>

        <p className="mt-tab-desk">{data.penjelasan}</p>

        <div className="mt-tab-contoh">
          <span className="material-symbols-outlined">lightbulb</span>
          <span>{data.contoh}</span>
        </div>
      </div>
    </motion.div>
  );
}

/* ══════════════════════════════════════
   MAIN COMPONENT
   ══════════════════════════════════════ */

export default function Materi() {
  const navigate = useNavigate();
  const { scrollYProgress } = useScroll();
  const progBarScale = useTransform(scrollYProgress, [0, 1], [0, 1]);
  const [activeTab, setActiveTab] = useState(0);
  const [expandedCard, setExpandedCard] = useState(null);
  const [showTop, setShowTop] = useState(false);

  /* Show back-to-top after scrolling */
  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 400);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const scrollToTop = useCallback(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const switchTab = useCallback((idx) => {
    setActiveTab(idx);
  }, []);

  return (
    <div className="mt-page">
      {/* Progress bar */}
      <motion.div className="mt-progbar" style={{ scaleX: progBarScale }} />

      {/* ═══ STICKY HEADER ═══ */}
      <nav className="mt-topbar">
        <button className="mt-back" onClick={() => navigate('/')} title="Kembali">
          <span className="material-symbols-outlined">arrow_back</span>
        </button>
        <div className="mt-topbar-title">
          <span className="material-symbols-outlined" style={{ fontSize: 20 }}>science</span>
          <span>Materi Perubahan Wujud</span>
        </div>

        {/* Back to top */}
        <AnimatePresence>
          {showTop && (
            <motion.button
              className="mt-btn-top"
              onClick={scrollToTop}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              title="Kembali ke atas"
            >
              <span className="material-symbols-outlined">keyboard_arrow_up</span>
            </motion.button>
          )}
        </AnimatePresence>

        <button className="mt-btn-masuk" onClick={() => navigate('/masuk')}>
          <span className="material-symbols-outlined">login</span>
          Masuk
        </button>
      </nav>

      {/* ═══ SECTION 1: PENGERTIAN ═══ */}
      <section className="mt-seksi mt-seksi-pengertian">
        <div className="mt-container">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <div className="mt-badge">
              <span className="material-symbols-outlined">auto_stories</span>
            </div>
            <h1 className="mt-judul-utama">Apa itu Perubahan Wujud Benda?</h1>
            <p className="mt-deskripsi">
              Semua benda tersusun dari <strong>partikel-partikel kecil</strong>.
              Saat benda menerima atau melepas <strong>kalor (panas)</strong>,
              susunan partikelnya berubah, dan benda berubah wujud.
            </p>
          </motion.div>

          {/* 3 interactive state cards */}
          <div className="mt-wujud-row">
            {WUJUD_DATA.map((s, i) => (
              <WujudCard
                key={i}
                data={s}
                index={i}
                expanded={expandedCard === i}
                onClick={() => setExpandedCard(expandedCard === i ? null : i)}
              />
            ))}
          </div>

          <motion.div
            className="mt-hint"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.5, duration: 0.5 }}
          >
            <span className="material-symbols-outlined">swap_horiz</span>
            <span>Benda bisa berubah dari satu wujud ke wujud lain. Ada <strong>6 jenis</strong> perubahan wujud:</span>
          </motion.div>
        </div>
      </section>

      {/* ═══ SECTION 2: INTERACTIVE CYCLE + 6 JENIS ═══ */}
      <section className="mt-seksi mt-seksi-jenis">
        <div className="mt-container">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <div className="mt-badge mt-badge-accent">
              <span className="material-symbols-outlined">change_circle</span>
            </div>
            <h2 className="mt-judul-seksi">6 Perubahan Wujud Benda</h2>
            <p className="mt-sub-seksi">Klik panah pada diagram atau pilih tab untuk melihat penjelasan</p>
          </motion.div>

          <motion.div
            className="mt-jenis-layout"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2, duration: 0.6 }}
          >
            {/* Left: cycle diagram */}
            <div className="mt-siklus-wrap">
              <SiklusDiagram onSelect={switchTab} activeIdx={activeTab} />
            </div>

            {/* Right: tab content */}
            <div className="mt-detail-wrap">
              {/* Tab pills with layoutId */}
              <div className="mt-tabs">
                {PERUBAHAN.map((p, i) => (
                  <button key={i}
                    className={`mt-tab-pill ${activeTab === i ? 'mt-tab-active' : ''}`}
                    onClick={() => switchTab(i)}
                    style={{ position: 'relative' }}
                  >
                    {activeTab === i && (
                      <motion.div
                        className="mt-tab-pill-bg"
                        layoutId="activeTabBg"
                        style={{ background: p.warna }}
                        transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                      />
                    )}
                    <span className="material-symbols-outlined" style={{ fontSize: 16, position: 'relative', zIndex: 1 }}>{p.ikon}</span>
                    <span style={{ position: 'relative', zIndex: 1 }}>{p.nama}</span>
                  </button>
                ))}
              </div>

              <AnimatePresence mode="wait">
                <TabKonten key={activeTab} data={PERUBAHAN[activeTab]} />
              </AnimatePresence>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ═══ SECTION 3: ALUR BELAJAR (Roadmap) ═══ */}
      <section className="mt-seksi mt-seksi-alur">
        <div className="mt-container">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <div className="mt-badge mt-badge-accent">
              <span className="material-symbols-outlined">route</span>
            </div>
            <h2 className="mt-judul-seksi">Alur Pembelajaran</h2>
            <p className="mt-sub-seksi">Ikuti langkah Discovery Learning untuk memahami perubahan wujud benda</p>
          </motion.div>

          <div className="mt-alur-grid">
            {FITUR.map((f, i) => (
              <motion.div
                key={i}
                className="mt-alur-card"
                style={{ '--ac': f.warna }}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-30px' }}
                transition={{ delay: i * 0.1, duration: 0.5 }}
                whileHover={{
                  y: -6,
                  borderColor: f.warna,
                  boxShadow: `0 16px 48px rgba(0,0,0,0.3), 0 0 20px ${f.warna}22`,
                  transition: { duration: 0.25 },
                }}
              >
                <div className="mt-alur-num">{i + 1}</div>
                <div className="mt-alur-ikon">
                  <span className="material-symbols-outlined">{f.ikon}</span>
                </div>
                <h3>{f.judul}</h3>
                <p>{f.desk}</p>
                <motion.div
                  className="mt-alur-step-label"
                  initial={{ opacity: 0, x: -8 }}
                  whileHover={{ opacity: 1, x: 0 }}
                >
                  Tahap Pembelajaran →
                </motion.div>
                <div className="mt-alur-glow" aria-hidden="true" />
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ CTA — Glassmorphism ═══ */}
      <section className="mt-cta">
        <FloatingParticles count={30} />
        <div className="mt-cta-glass">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="mt-cta-inner"
          >
            <div className="mt-badge" style={{ margin: '0 auto 16px' }}>
              <span className="material-symbols-outlined">rocket_launch</span>
            </div>
            <h2>Siap Mempraktikkan?</h2>
            <p>Masuk dan mulai petualangan sains lewat game, kuis, dan eksperimen.</p>
            <motion.button
              className="mt-btn-cta"
              onClick={() => navigate('/masuk')}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
            >
              <span className="mt-btn-cta-shimmer" />
              <motion.span
                className="material-symbols-outlined mt-btn-cta-rocket"
                whileHover={{ rotate: -15, x: 3, y: -3 }}
                transition={{ type: 'spring', stiffness: 300 }}
              >
                rocket_launch
              </motion.span>
              Mulai Belajar
            </motion.button>
          </motion.div>
        </div>
      </section>

      <footer className="mt-kaki">
        Media Pembelajaran IPAS &bull; Discovery Learning &bull; SD/MI Kelas IV
      </footer>
    </div>
  );
}
