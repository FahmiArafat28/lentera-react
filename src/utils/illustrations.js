

  // ── Helper ──
  function svg(w, h, inner, cls) {
    return `<svg viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg" class="${cls || ''}" role="img" aria-hidden="true">${inner}</svg>`;
  }

  // ── ParticleDiagram ──
  // Menampilkan susunan partikel: Padat (grid rapat), Cair (tersebar bawah), Gas (menyebar)
  function partikelDiagram(state, ukuran) {
    const w = ukuran || 110, h = ukuran ? Math.round(ukuran * 110/110) : 110;
    const r = Math.round(w * 6 / 110);
    let dots = '';

    if (state === 'Padat') {
      // Grid rapat 4x3
      for (let row = 0; row < 3; row++) {
        for (let col = 0; col < 4; col++) {
          const cx = 25 + col * 20;
          const cy = 20 + row * 20;
          dots += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="var(--primary-container)" class="partikel-getar"/>`;
        }
      }
    } else if (state === 'Cair') {
      // Tersebar di bagian bawah
      const posisi = [
        [15,50],[35,45],[55,55],[75,48],[95,52],
        [25,70],[45,65],[65,72],[85,68],
        [35,85],[55,80],[75,85]
      ];
      posisi.forEach(([cx, cy]) => {
        dots += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="var(--primary)" class="partikel-hanyut"/>`;
      });
    } else {
      // Gas: menyebar di seluruh area
      const posisi = [
        [15,15],[50,10],[85,20],[95,50],
        [20,45],[60,40],[80,65],[10,75],
        [45,70],[70,85],[30,30],[65,15]
      ];
      posisi.forEach(([cx, cy]) => {
        dots += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="var(--tertiary)" class="partikel-naik"/>`;
      });
    }

    const label = state === 'Padat' ? 'Rapat & teratur' : state === 'Cair' ? 'Renggang & bebas' : 'Sangat renggang';
    dots += `<text x="${w/2}" y="${h - 6}" text-anchor="middle" font-size="9" fill="var(--on-surface-variant)" font-family="var(--font-body)">${label}</text>`;

    return svg(w, h, dots, 'diagram-partikel');
  }

  // ── MatterCycleDiagram ──
  // Diagram segitiga: GAS (atas), PADAT (kiri bawah), CAIR (kanan bawah)
  // 6 panah dengan label perubahan wujud
  function diagramSiklusWujud() {
    const w = 680, h = 340;

    // Posisi node
    const gas = { x: 340, y: 50 };
    const padat = { x: 100, y: 290 };
    const cair = { x: 580, y: 290 };

    // Arrow marker definitions
    let defs = `<defs>
      <marker id="arr-kuning" viewBox="0 0 10 7" refX="10" refY="3.5" markerWidth="8" markerHeight="6" orient="auto">
        <polygon points="0 0, 10 3.5, 0 7" fill="var(--secondary-container)"/>
      </marker>
      <marker id="arr-biru" viewBox="0 0 10 7" refX="10" refY="3.5" markerWidth="8" markerHeight="6" orient="auto">
        <polygon points="0 0, 10 3.5, 0 7" fill="var(--primary-container)"/>
      </marker>
    </defs>`;

    // State circles
    let nodes = '';
    [[gas, 'GAS', 'var(--tertiary-container)'], [padat, 'PADAT', 'var(--primary-container)'], [cair, 'CAIR', 'var(--secondary-container)']].forEach(([pos, lbl, clr]) => {
      nodes += `<circle cx="${pos.x}" cy="${pos.y}" r="36" fill="${clr}" opacity="0.25"/>`;
      nodes += `<text x="${pos.x}" y="${pos.y + 5}" text-anchor="middle" font-size="14" font-weight="800" font-family="var(--font-headline)" fill="var(--on-surface)">${lbl}</text>`;
    });

    // Arrow helper
    function panah(dari, ke, label, serap, offset) {
      const dx = ke.x - dari.x, dy = ke.y - dari.y;
      const len = Math.sqrt(dx*dx + dy*dy);
      const nx = -dy/len, ny = dx/len;
      const o = offset || 12;

      const x1 = dari.x + (dx * 0.18) + nx*o;
      const y1 = dari.y + (dy * 0.18) + ny*o;
      const x2 = dari.x + (dx * 0.82) + nx*o;
      const y2 = dari.y + (dy * 0.82) + ny*o;

      const warna = serap ? 'var(--secondary-container)' : 'var(--primary-container)';
      const marker = serap ? 'arr-kuning' : 'arr-biru';
      const ikon = serap ? 'Serap Kalor ☀' : 'Lepas Kalor ❄';

      const mx = (x1+x2)/2 + nx*14;
      const my = (y1+y2)/2 + ny*14;

      return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${warna}" stroke-width="2.5" marker-end="url(#${marker})"/>
              <text x="${mx}" y="${my}" text-anchor="middle" font-size="10" font-weight="700" font-family="var(--font-headline)" fill="var(--on-surface)">${label}</text>
              <text x="${mx}" y="${my + 13}" text-anchor="middle" font-size="8" fill="var(--on-surface-variant)" font-family="var(--font-body)">${ikon}</text>`;
    }

    let arrows = '';
    // Padat → Cair (Mencair, serap)
    arrows += panah(padat, cair, 'Mencair', true, -14);
    // Cair → Padat (Membeku, lepas)
    arrows += panah(cair, padat, 'Membeku', false, 14);
    // Cair → Gas (Menguap, serap)
    arrows += panah(cair, gas, 'Menguap', true, -14);
    // Gas → Cair (Mengembun, lepas)
    arrows += panah(gas, cair, 'Mengembun', false, 14);
    // Padat → Gas (Menyublim, serap)
    arrows += panah(padat, gas, 'Menyublim', true, 14);
    // Gas → Padat (Mengkristal, lepas)
    arrows += panah(gas, padat, 'Mengkristal', false, -14);

    return svg(w, h, defs + arrows + nodes, 'diagram-siklus');
  }

  // ── FenomenaIllustration ──
  // 6 ilustrasi SVG untuk tiap fenomena stimulasi (mencair, membeku, menguap, mengembun, menyublim, mengkristal)
  function fenomenaIlustrasi(id, reacted) {
    const w = 200, h = 150;
    let inner = '';

    switch (id) {
      case 'mencair':
        // Es batu + api → genangan air
        if (!reacted) {
          // Es batu utuh
          inner += `<rect x="70" y="50" width="60" height="50" rx="6" fill="#a8d8ea" stroke="#7ec8e3" stroke-width="2"/>`;
          inner += `<rect x="78" y="58" width="12" height="12" rx="2" fill="#c8e6f0" opacity="0.6"/>`;
          inner += `<text x="100" y="120" text-anchor="middle" font-size="10" fill="var(--on-surface-variant)" font-family="var(--font-body)">Es Batu</text>`;
        } else {
          // Api bergoyang
          inner += `<g class="api-goyang"><ellipse cx="55" cy="68" rx="14" ry="24" fill="#ff6b35" opacity="0.8"/>`;
          inner += `<ellipse cx="55" cy="72" rx="9" ry="16" fill="#ffd166"/></g>`;
          // Es batu setengah meleleh
          inner += `<rect x="90" y="65" width="40" height="30" rx="6" fill="#a8d8ea" stroke="#7ec8e3" stroke-width="1.5" opacity="0.6"/>`;
          // Genangan melebar
          inner += `<ellipse cx="110" cy="98" rx="10" ry="10" fill="#7ec8e3" class="genangan-muncul"/>`;
          inner += `<ellipse cx="110" cy="96" rx="25" ry="6" fill="#a8d8ea" opacity="0.5"/>`;
          // Tetesan jatuh
          inner += `<circle cx="95" cy="92" r="2" fill="#7ec8e3" class="embun-jatuh"/>`;
          inner += `<circle cx="120" cy="90" r="1.5" fill="#7ec8e3" class="embun-jatuh"/>`;
          inner += `<text x="100" y="125" text-anchor="middle" font-size="10" fill="var(--success)" font-weight="700" font-family="var(--font-body)">Mencair!</text>`;
        }
        break;

      case 'membeku':
        if (!reacted) {
          // Gelas jus cair
          inner += `<rect x="78" y="40" width="44" height="60" rx="4" fill="#ffa94d" opacity="0.7" stroke="#ff922b" stroke-width="1.5"/>`;
          inner += `<rect x="82" y="44" width="36" height="20" rx="2" fill="#ffb347" opacity="0.5"/>`;
          inner += `<text x="100" y="120" text-anchor="middle" font-size="10" fill="var(--on-surface-variant)" font-family="var(--font-body)">Segelas Jus</text>`;
        } else {
          // Freezer box dengan glow
          inner += `<rect x="55" y="30" width="90" height="70" rx="8" fill="#e3f2fd" stroke="#90caf9" stroke-width="2" class="freezer-glow"/>`;
          // Kristal es di sudut freezer
          inner += `<polygon points="62,38 65,32 68,38" fill="#42a5f5" class="kristal-tumbuh" opacity="0.5"/>`;
          inner += `<polygon points="130,36 133,30 136,36" fill="#64b5f6" class="kristal-tumbuh" opacity="0.4"/>`;
          // Jus membeku solid
          inner += `<rect x="78" y="48" width="44" height="40" rx="4" fill="#90caf9" stroke="#42a5f5" stroke-width="1.5"/>`;
          inner += `<line x1="85" y1="55" x2="115" y2="55" stroke="#42a5f5" stroke-width="1" opacity="0.5"/>`;
          inner += `<line x1="85" y1="65" x2="115" y2="65" stroke="#42a5f5" stroke-width="1" opacity="0.3"/>`;
          // Partikel dingin
          inner += `<circle cx="68" cy="60" r="2" fill="#bbdefb" class="partikel-getar" opacity="0.6"/>`;
          inner += `<circle cx="135" cy="55" r="1.5" fill="#bbdefb" class="partikel-getar" opacity="0.5"/>`;
          inner += `<circle cx="72" cy="85" r="1.5" fill="#bbdefb" class="partikel-getar" opacity="0.4"/>`;
          inner += `<text x="100" y="125" text-anchor="middle" font-size="10" fill="var(--success)" font-weight="700" font-family="var(--font-body)">Membeku!</text>`;
        }
        break;

      case 'menguap':
        if (!reacted) {
          // Baju basah dengan tetesan
          inner += `<rect x="75" y="35" width="50" height="55" rx="4" fill="#74b9ff" opacity="0.6" stroke="#0984e3" stroke-width="1.5"/>`;
          inner += `<line x1="85" y1="35" x2="85" y2="25" stroke="#636e72" stroke-width="2"/>`;
          inner += `<line x1="115" y1="35" x2="115" y2="25" stroke="#636e72" stroke-width="2"/>`;
          inner += `<circle cx="88" cy="80" r="3" fill="#0984e3" opacity="0.6"/>`;
          inner += `<circle cx="98" cy="85" r="2" fill="#0984e3" opacity="0.4"/>`;
          inner += `<text x="100" y="120" text-anchor="middle" font-size="10" fill="var(--on-surface-variant)" font-family="var(--font-body)">Baju Basah</text>`;
        } else {
          // Matahari dengan sinar berdenyut
          inner += `<g class="matahari-putar"><circle cx="45" cy="28" r="18" fill="#ffd166"/>`;
          inner += `<line x1="45" y1="4" x2="45" y2="0" stroke="#ffd166" stroke-width="2" class="sinar-denyut"/>`;
          inner += `<line x1="25" y1="12" x2="21" y2="8" stroke="#ffd166" stroke-width="2" class="sinar-denyut"/>`;
          inner += `<line x1="65" y1="12" x2="69" y2="8" stroke="#ffd166" stroke-width="2" class="sinar-denyut"/>`;
          inner += `<line x1="23" y1="28" x2="18" y2="28" stroke="#ffd166" stroke-width="2" class="sinar-denyut"/>`;
          inner += `<line x1="67" y1="28" x2="72" y2="28" stroke="#ffd166" stroke-width="2" class="sinar-denyut"/></g>`;
          // Baju mengering (berubah warna)
          inner += `<rect x="80" y="40" width="50" height="50" rx="4" fill="#74b9ff" stroke="#b2bec3" stroke-width="1.5" class="baju-kering"/>`;
          inner += `<line x1="90" y1="40" x2="90" y2="30" stroke="#636e72" stroke-width="2"/>`;
          inner += `<line x1="120" y1="40" x2="120" y2="30" stroke="#636e72" stroke-width="2"/>`;
          // Banyak uap naik
          inner += `<path d="M88,38 Q91,28 94,38" fill="none" stroke="#b2bec3" stroke-width="1.5" opacity="0.7" class="uap-naik"/>`;
          inner += `<path d="M100,35 Q103,25 106,35" fill="none" stroke="#b2bec3" stroke-width="1.5" opacity="0.5" class="uap-naik"/>`;
          inner += `<path d="M112,37 Q115,27 118,37" fill="none" stroke="#b2bec3" stroke-width="1.5" opacity="0.4" class="uap-naik"/>`;
          inner += `<path d="M95,32 Q98,22 101,32" fill="none" stroke="#b2bec3" stroke-width="1.2" opacity="0.3" class="uap-naik"/>`;
          inner += `<text x="100" y="120" text-anchor="middle" font-size="10" fill="var(--success)" font-weight="700" font-family="var(--font-body)">Menguap!</text>`;
        }
        break;

      case 'mengembun':
        if (!reacted) {
          // Gelas teh hangat
          inner += `<rect x="75" y="35" width="50" height="60" rx="6" fill="#ffeaa7" opacity="0.4" stroke="#fdcb6e" stroke-width="1.5"/>`;
          inner += `<rect x="80" y="40" width="40" height="30" rx="3" fill="#fdcb6e" opacity="0.3"/>`;
          inner += `<text x="100" y="120" text-anchor="middle" font-size="10" fill="var(--on-surface-variant)" font-family="var(--font-body)">Gelas Teh</text>`;
        } else {
          // Uap air di udara sekitar gelas (sebelum jadi embun)
          inner += `<circle cx="55" cy="40" r="3" fill="#b2bec3" opacity="0.15" class="partikel-hanyut"/>`;
          inner += `<circle cx="150" cy="50" r="2.5" fill="#b2bec3" opacity="0.12" class="partikel-hanyut"/>`;
          inner += `<circle cx="45" cy="70" r="2" fill="#b2bec3" opacity="0.1" class="partikel-hanyut"/>`;
          // Gelas dingin
          inner += `<rect x="75" y="35" width="50" height="60" rx="6" fill="#dfe6e9" opacity="0.5" stroke="#b2bec3" stroke-width="1.5"/>`;
          // Es di dalam
          inner += `<rect x="82" y="55" width="36" height="20" rx="4" fill="#74b9ff" opacity="0.4"/>`;
          // Tetes embun jatuh perlahan di sisi luar
          inner += `<circle cx="73" cy="45" r="2" fill="#74b9ff" class="embun-jatuh"/>`;
          inner += `<circle cx="71" cy="55" r="2.5" fill="#74b9ff" class="embun-jatuh"/>`;
          inner += `<circle cx="74" cy="67" r="3" fill="#74b9ff" class="embun-jatuh"/>`;
          inner += `<circle cx="72" cy="80" r="3.5" fill="#74b9ff" class="embun-jatuh"/>`;
          inner += `<circle cx="127" cy="48" r="2" fill="#74b9ff" class="embun-jatuh"/>`;
          inner += `<circle cx="128" cy="60" r="2.5" fill="#74b9ff" class="embun-jatuh"/>`;
          inner += `<circle cx="126" cy="73" r="3" fill="#74b9ff" class="embun-jatuh"/>`;
          inner += `<text x="100" y="120" text-anchor="middle" font-size="10" fill="var(--success)" font-weight="700" font-family="var(--font-body)">Mengembun!</text>`;
        }
        break;

      case 'menyublim':
        if (!reacted) {
          // Kapur barus utuh besar
          inner += `<circle cx="100" cy="65" r="22" fill="#f5f6fa" stroke="#dcdde1" stroke-width="2"/>`;
          inner += `<circle cx="93" cy="58" r="6" fill="#ffffff" opacity="0.5"/>`;
          inner += `<text x="100" y="120" text-anchor="middle" font-size="10" fill="var(--on-surface-variant)" font-family="var(--font-body)">Kapur Barus</text>`;
        } else {
          // Lemari
          inner += `<rect x="60" y="25" width="80" height="80" rx="6" fill="#dfe6e9" stroke="#b2bec3" stroke-width="1.5"/>`;
          inner += `<line x1="100" y1="25" x2="100" y2="105" stroke="#b2bec3" stroke-width="1"/>`;
          // Kapur barus mengecil
          inner += `<circle cx="85" cy="80" r="22" fill="#f5f6fa" stroke="#dcdde1" stroke-width="1.5" class="kapur-mengecil"/>`;
          inner += `<circle cx="80" cy="74" r="4" fill="#ffffff" opacity="0.4"/>`;
          // Partikel gas naik dan menghilang
          inner += `<circle cx="80" cy="60" r="4" fill="#a29bfe" opacity="0.5" class="sublimasi-naik"/>`;
          inner += `<circle cx="95" cy="50" r="3" fill="#a29bfe" opacity="0.4" class="sublimasi-naik"/>`;
          inner += `<circle cx="70" cy="45" r="3.5" fill="#a29bfe" opacity="0.35" class="sublimasi-naik"/>`;
          inner += `<circle cx="110" cy="55" r="2.5" fill="#a29bfe" opacity="0.3" class="sublimasi-naik"/>`;
          inner += `<circle cx="90" cy="40" r="2" fill="#a29bfe" opacity="0.25" class="sublimasi-naik"/>`;
          inner += `<circle cx="115" cy="42" r="3" fill="#a29bfe" opacity="0.2" class="sublimasi-naik"/>`;
          inner += `<text x="100" y="125" text-anchor="middle" font-size="10" fill="var(--success)" font-weight="700" font-family="var(--font-body)">Menyublim!</text>`;
        }
        break;

      case 'mengkristal':
        if (!reacted) {
          // Uap air bergelombang
          inner += `<path d="M60,60 Q70,50 80,60 Q90,70 100,60 Q110,50 120,60 Q130,70 140,60" fill="none" stroke="#b2bec3" stroke-width="2" opacity="0.5"/>`;
          inner += `<path d="M70,75 Q80,65 90,75 Q100,85 110,75 Q120,65 130,75" fill="none" stroke="#b2bec3" stroke-width="1.5" opacity="0.3"/>`;
          inner += `<text x="100" y="120" text-anchor="middle" font-size="10" fill="var(--on-surface-variant)" font-family="var(--font-body)">Uap Air</text>`;
        } else {
          // Dinding freezer dengan glow
          inner += `<rect x="55" y="20" width="90" height="85" rx="6" fill="#e3f2fd" stroke="#90caf9" stroke-width="2" class="freezer-glow"/>`;
          // Kristal es tumbuh dan berkilau
          inner += `<polygon points="80,45 85,32 90,45" fill="#42a5f5" class="kristal-berkilau"/>`;
          inner += `<polygon points="100,52 107,36 114,52" fill="#64b5f6" class="kristal-berkilau"/>`;
          inner += `<polygon points="90,72 95,60 100,72" fill="#42a5f5" class="kristal-berkilau"/>`;
          inner += `<polygon points="115,68 120,55 125,68" fill="#64b5f6" class="kristal-berkilau"/>`;
          inner += `<polygon points="70,62 75,52 80,62" fill="#90caf9" class="kristal-berkilau"/>`;
          // Sisa uap menghilang
          inner += `<path d="M62,30 Q65,24 68,30" fill="none" stroke="#b2bec3" stroke-width="1" opacity="0.2" class="uap-naik"/>`;
          inner += `<path d="M130,28 Q133,22 136,28" fill="none" stroke="#b2bec3" stroke-width="1" opacity="0.15" class="uap-naik"/>`;
          inner += `<text x="100" y="125" text-anchor="middle" font-size="10" fill="var(--success)" font-weight="700" font-family="var(--font-body)">Mengkristal!</text>`;
        }
        break;
    }

    return svg(w, h, inner, 'fenomena-ilust' + (reacted ? ' reacted' : ''));
  }

  // ── DraggableObjectGraphic ──
  // Ikon 64x64 untuk benda yang bisa diseret di game
  function ikonBendaSeret(type) {
    const s = 64;
    let inner = '';

    switch (type) {
      case 'ice-cube':
        inner = `<rect x="12" y="16" width="40" height="32" rx="6" fill="#a8d8ea" stroke="#7ec8e3" stroke-width="2"/>
                 <rect x="18" y="22" width="10" height="10" rx="2" fill="#c8e6f0" opacity="0.6"/>`;
        break;
      case 'juice-glass':
        inner = `<rect x="18" y="12" width="28" height="40" rx="4" fill="#ffa94d" opacity="0.7" stroke="#ff922b" stroke-width="1.5"/>
                 <rect x="22" y="16" width="20" height="14" rx="2" fill="#ffb347" opacity="0.5"/>`;
        break;
      case 'wet-shirt':
        inner = `<rect x="16" y="18" width="32" height="30" rx="4" fill="#74b9ff" opacity="0.6" stroke="#0984e3" stroke-width="1.5"/>
                 <line x1="24" y1="18" x2="24" y2="12" stroke="#636e72" stroke-width="2"/>
                 <line x1="40" y1="18" x2="40" y2="12" stroke="#636e72" stroke-width="2"/>
                 <circle cx="30" cy="40" r="2" fill="#0984e3" opacity="0.5"/>`;
        break;
      case 'mothball':
        inner = `<circle cx="32" cy="32" r="16" fill="#f5f6fa" stroke="#dcdde1" stroke-width="2"/>
                 <circle cx="27" cy="27" r="5" fill="#fff" opacity="0.5"/>`;
        break;
      case 'water-vapor':
        inner = `<path d="M15,32 Q22,24 29,32 Q36,40 43,32 Q50,24 50,32" fill="none" stroke="#b2bec3" stroke-width="2.5" stroke-linecap="round" opacity="0.6"/>
                 <path d="M20,42 Q27,34 34,42 Q41,50 45,42" fill="none" stroke="#b2bec3" stroke-width="2" stroke-linecap="round" opacity="0.4"/>`;
        break;
      default:
        inner = `<circle cx="32" cy="32" r="20" fill="var(--surface-container-high)" stroke="var(--outline-variant)" stroke-width="2"/>`;
    }

    return svg(s, s, inner, 'ikon-benda');
  }

  // ── EnvironmentZoneGraphic ──
  // Ikon lingkungan untuk drop zone di game
  function ikonLingkungan(type) {
    const s = 48;
    let inner = '';

    switch (type) {
      case 'fire':
        inner = `<ellipse cx="24" cy="28" rx="12" ry="18" fill="#ff6b35" opacity="0.8"/>
                 <ellipse cx="24" cy="30" rx="8" ry="12" fill="#ffd166"/>`;
        break;
      case 'freezer':
        inner = `<rect x="8" y="8" width="32" height="32" rx="4" fill="#e3f2fd" stroke="#90caf9" stroke-width="1.5"/>
                 <line x1="24" y1="14" x2="24" y2="34" stroke="#90caf9" stroke-width="1"/>
                 <line x1="14" y1="24" x2="34" y2="24" stroke="#90caf9" stroke-width="1"/>`;
        break;
      case 'freezer-wall':
        inner = `<rect x="6" y="6" width="36" height="36" rx="4" fill="#bbdefb" stroke="#64b5f6" stroke-width="1.5"/>
                 <polygon points="18,14 21,10 24,14" fill="#42a5f5" opacity="0.6"/>
                 <polygon points="28,20 31,16 34,20" fill="#42a5f5" opacity="0.5"/>
                 <polygon points="14,28 17,24 20,28" fill="#42a5f5" opacity="0.4"/>`;
        break;
      case 'sun-clothesline':
        inner = `<circle cx="24" cy="16" r="10" fill="#ffd166"/>
                 <line x1="8" y1="30" x2="40" y2="30" stroke="#636e72" stroke-width="1.5"/>
                 <rect x="16" y="30" width="16" height="10" rx="2" fill="#74b9ff" opacity="0.5"/>`;
        break;
      case 'sunlight':
        inner = `<circle cx="24" cy="24" r="12" fill="#ffd166"/>
                 <line x1="24" y1="6" x2="24" y2="2" stroke="#ffd166" stroke-width="2"/>
                 <line x1="24" y1="46" x2="24" y2="42" stroke="#ffd166" stroke-width="2"/>
                 <line x1="6" y1="24" x2="2" y2="24" stroke="#ffd166" stroke-width="2"/>
                 <line x1="42" y1="24" x2="46" y2="24" stroke="#ffd166" stroke-width="2"/>`;
        break;
      case 'table':
        inner = `<rect x="8" y="20" width="32" height="4" rx="1" fill="#b2bec3"/>
                 <rect x="12" y="24" width="4" height="16" fill="#636e72"/>
                 <rect x="32" y="24" width="4" height="16" fill="#636e72"/>`;
        break;
      case 'iced-glass':
        inner = `<rect x="14" y="10" width="20" height="28" rx="3" fill="#ffeaa7" opacity="0.4" stroke="#fdcb6e" stroke-width="1.5"/>
                 <rect x="18" y="22" width="12" height="10" rx="2" fill="#74b9ff" opacity="0.4"/>
                 <circle cx="12" cy="20" r="2" fill="#74b9ff" opacity="0.6"/>
                 <circle cx="36" cy="25" r="1.5" fill="#74b9ff" opacity="0.5"/>`;
        break;
      case 'hot-pot':
        inner = `<rect x="10" y="22" width="28" height="18" rx="4" fill="#636e72" stroke="#2d3436" stroke-width="1"/>
                 <path d="M18,20 Q20,14 22,20" fill="none" stroke="#b2bec3" stroke-width="1.5" opacity="0.5"/>
                 <path d="M26,18 Q28,12 30,18" fill="none" stroke="#b2bec3" stroke-width="1.5" opacity="0.4"/>`;
        break;
      case 'cabinet':
      case 'wardrobe':
        inner = `<rect x="10" y="6" width="28" height="36" rx="3" fill="#dfe6e9" stroke="#b2bec3" stroke-width="1.5"/>
                 <line x1="24" y1="6" x2="24" y2="42" stroke="#b2bec3" stroke-width="1"/>
                 <circle cx="21" cy="24" r="1.5" fill="#636e72"/>
                 <circle cx="27" cy="24" r="1.5" fill="#636e72"/>`;
        break;
      case 'lamp':
        inner = `<rect x="20" y="28" width="8" height="12" fill="#636e72"/>
                 <ellipse cx="24" cy="22" rx="12" ry="10" fill="#ffd166" opacity="0.7"/>
                 <ellipse cx="24" cy="22" rx="8" ry="6" fill="#fff3cd"/>`;
        break;
      case 'ice-water':
        inner = `<rect x="12" y="14" width="24" height="24" rx="4" fill="#74b9ff" opacity="0.3" stroke="#0984e3" stroke-width="1"/>
                 <rect x="18" y="20" width="12" height="10" rx="2" fill="#a8d8ea" opacity="0.6"/>`;
        break;
      default:
        inner = `<rect x="8" y="8" width="32" height="32" rx="4" fill="var(--surface-container-high)" stroke="var(--outline-variant)" stroke-width="1.5"/>`;
    }

    return svg(s, s, inner, 'ikon-lingkungan');
  }

const Ilustrasi = {
    partikelDiagram,
    diagramSiklusWujud,
    fenomenaIlustrasi,
    ikonBendaSeret,
    ikonLingkungan
};

export default Ilustrasi;
