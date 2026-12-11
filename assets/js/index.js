/* ==========================================================
   SASTRA — Gateway: Cinematic Transition (sisi PENGIRIM)

   GATEWAY_REVEAL → GATEWAY_IDLE → PARTICLE_DISSOLUTION
   → RING_FORMATION → PARTICLE_EXPLOSION → WHITE_FLASH
   → BERANDA_REVEAL (handoff ke beranda.html) → COMPLETED

   Phase 01 dikerjakan CSS (index.css). File ini mengurus Phase 02–05
   dan serah-terima ke Beranda. Sisi PENERIMA ada di handoff.js.

   Kenapa tidak langsung location.href setelah fade-out?
   Seluruh animasi (canvas + kilatan putih) berjalan DI DALAM dokumen
   Gateway sampai layar penuh putih. Baru setelah itu navigasi dilakukan;
   Beranda lahir dengan overlay putih yang sudah aktif sejak paint pertama,
   jadi tidak ada kedipan di antara dua dokumen.
   ========================================================== */
(function () {
  'use strict';

  /* ---------- Konfigurasi ---------- */
  const BERANDA_URL = 'pages/landing_page/beranda.html';
  const HANDOFF_KEY = 'sastra:handoff';
  const PREFETCH = [
    BERANDA_URL,
    'assets/css/beranda.css',
    'assets/js/handoff.js',
    'assets/js/beranda.js',
  ];

  const State = Object.freeze({
    GATEWAY_REVEAL: 'GATEWAY_REVEAL',
    GATEWAY_IDLE: 'GATEWAY_IDLE', // menunggu klik
    PARTICLE_DISSOLUTION: 'PARTICLE_DISSOLUTION',
    RING_FORMATION: 'RING_FORMATION',
    PARTICLE_EXPLOSION: 'PARTICLE_EXPLOSION',
    WHITE_FLASH: 'WHITE_FLASH',
    BERANDA_REVEAL: 'BERANDA_REVEAL',
    COMPLETED: 'COMPLETED',
  });

  const gateway = document.querySelector('.gateway');
  const button = document.getElementById('btn-mulai');
  if (!gateway || !button) return;

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  let state = State.GATEWAY_REVEAL;
  let session = 0;      // naik setiap reset → menggugurkan run lama
  let activeFx = null;

  function setState(next) {
    state = next;
    gateway.dataset.state = next;
  }

  /* ---------- Util ---------- */
  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const rand = (a, b) => a + Math.random() * (b - a);
  const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
  const easeInCubic = (t) => t * t * t;

  function cssColor(name, fallback) {
    const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
    return /^#[0-9a-f]{6}$/i.test(v) ? v : fallback;
  }
  function hexToRgb(hex) {
    const n = parseInt(hex.slice(1), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function shuffle(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = (Math.random() * (i + 1)) | 0;
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  /* ==========================================================
     MESIN PARTIKEL (Canvas 2D)
     Posisi dihitung dari fungsi waktu (bukan fisika bertahap) supaya
     tiap fase deterministik dan mulus di antara pergantian fase.
     ========================================================== */
  function createFx() {
    const canvas = document.createElement('canvas');
    canvas.className = 'fx';
    canvas.setAttribute('aria-hidden', 'true');
    gateway.appendChild(canvas);
    const ctx = canvas.getContext('2d');

    const lowPower =
      (navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 4;

    let w, h, dpr, cx, cy, minDim, R;
    function resize() {
      w = window.innerWidth;
      h = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, lowPower ? 1.5 : 2);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cx = w / 2;
      cy = h / 2;
      minDim = Math.min(w, h);
      R = minDim * 0.3; // radius cincin: selalu proporsional dengan layar
    }
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(document.documentElement);

    /* Warna partikel — hanya dari identitas visual SASTRA */
    const hex = {
      gold: cssColor('--antique-gold', '#D9AD66'),
      amber: cssColor('--warm-amber', '#D99B50'),
      ivory: cssColor('--literary-ivory', '#FFF1DC'),
      cream: cssColor('--soft-cream', '#F4E5D3'),
    };
    const rgb = Object.fromEntries(Object.entries(hex).map(([k, v]) => [k, hexToRgb(v)]));
    const rgba = (name, a) => `rgba(${rgb[name][0]},${rgb[name][1]},${rgb[name][2]},${a})`;

    const COLOR_NAMES = ['gold', 'amber', 'ivory', 'cream']; // indeks = p.col
    const sprites = COLOR_NAMES.map((n) => {
      const c = document.createElement('canvas');
      c.width = c.height = 64;
      const g = c.getContext('2d');
      const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
      grad.addColorStop(0, rgba(n, 1));
      grad.addColorStop(0.3, rgba(n, 0.85));
      grad.addColorStop(0.55, rgba(n, 0.2));
      grad.addColorStop(1, rgba(n, 0));
      g.fillStyle = grad;
      g.fillRect(0, 0, 64, 64);
      return c;
    });

    // [indeks warna, bobot]
    const PALETTES = {
      light: [[2, 0.5], [3, 0.3], [0, 0.2]],
      gold: [[0, 0.8], [1, 0.2]],
      amber: [[1, 0.5], [0, 0.3], [2, 0.2]],
    };
    function pickColor(pal) {
      let r = Math.random();
      for (const [i, wt] of PALETTES[pal]) if ((r -= wt) <= 0) return i;
      return PALETTES[pal][0][0];
    }

    /* ---------- Sampling elemen Gateway → partikel ---------- */
    let particles = [];
    const ring = { theta: 0, omega: 0, clock: 0 };

    function particleBudget() {
      return Math.round(clamp((w * h) / 900, 1000, 2600) * (lowPower ? 0.65 : 1));
    }

    function drawGlyphs(octx, el, ox, oy) {
      const cs = getComputedStyle(el);
      octx.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
      octx.fillStyle = '#fff';
      octx.textBaseline = 'alphabetic';
      const upper = cs.textTransform === 'uppercase';
      const m = octx.measureText('M');
      const range = document.createRange();
      const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      while (walker.nextNode()) {
        const node = walker.currentNode;
        const str = node.nodeValue;
        for (let i = 0; i < str.length; i++) {
          if (/\s/.test(str[i])) continue;
          range.setStart(node, i);
          range.setEnd(node, i + 1);
          const r = range.getBoundingClientRect();
          if (!r.width) continue;
          const asc = m.fontBoundingBoxAscent != null ? m.fontBoundingBoxAscent : r.height * 0.8;
          octx.fillText(upper ? str[i].toUpperCase() : str[i], r.left - ox, r.top - oy + asc);
        }
      }
    }

    function sampleElement(spec, target) {
      const rect = spec.el.getBoundingClientRect();
      if (!rect.width || !rect.height) return [];
      const pad = 6;
      const W = Math.ceil(rect.width) + pad * 2;
      const H = Math.ceil(rect.height) + pad * 2;
      const ox = rect.left - pad;
      const oy = rect.top - pad;
      const oc = document.createElement('canvas');
      oc.width = W;
      oc.height = H;
      const octx = oc.getContext('2d', { willReadFrequently: true });
      octx.fillStyle = '#fff';

      if (spec.kind === 'text') {
        drawGlyphs(octx, spec.el, ox, oy);
      } else if (spec.kind === 'button') {
        const rad = parseFloat(getComputedStyle(spec.el).borderTopLeftRadius) || 6;
        octx.beginPath();
        if (octx.roundRect) octx.roundRect(pad, pad, rect.width, rect.height, rad);
        else octx.rect(pad, pad, rect.width, rect.height);
        octx.fill();
      } else {
        const hh = Math.max(2, rect.height);
        octx.fillRect(pad, pad + (rect.height - hh) / 2, rect.width, hh);
      }

      const data = octx.getImageData(0, 0, W, H).data;
      const hits = [];
      for (let y = 0; y < H; y++) {
        for (let x = 0; x < W; x++) {
          if (data[(y * W + x) * 4 + 3] > 110) hits.push(x, y);
        }
      }
      const n = hits.length / 2;
      if (!n) return [];
      const keep = Math.min(1, target / n);
      const out = [];
      for (let i = 0; i < hits.length; i += 2) {
        if (Math.random() < keep) {
          out.push(makeParticle(ox + hits[i] + Math.random(), oy + hits[i + 1] + Math.random(), spec));
        }
      }
      return out;
    }

    function makeParticle(x, y, spec) {
      const dx = x - cx;
      const dy = y - cy;
      return {
        x, y, ox: x, oy: y,
        r0: Math.hypot(dx, dy),
        a0: Math.atan2(dy, dx),
        col: pickColor(spec.pal),
        size: clamp(minDim * 0.0028, 1.1, 2.4) * spec.sizeK * rand(0.8, 1.25),
        a: rand(0.7, 1),
        // Phase 02: pelarutan menyapu dari atas ke bawah + sedikit acak
        delay: 0.55 * clamp(y / h, 0, 1) + rand(0, 0.3),
        travel: rand(1.4, 1.9),
        swirl: rand(0.5, 1.4),
        bump: rand(0.04, 0.16),
        jr: rand(0, 0.02) * minDim,
        orb: false,
      };
    }

    function collectParticles() {
      const q = (s) => document.querySelector(s);
      const budget = particleBudget();
      const specs = [
        { el: q('.gateway__eyebrow'), kind: 'text', share: 0.09, pal: 'light', sizeK: 0.85 },
        { el: q('.gateway__title'), kind: 'text', share: 0.3, pal: 'light', sizeK: 1.2 },
        { el: q('.gateway__divider'), kind: 'rect', share: 0.03, pal: 'gold', sizeK: 1 },
        { el: q('.gateway__description'), kind: 'text', share: 0.33, pal: 'light', sizeK: 0.8 },
        { el: q('.gateway__button'), kind: 'button', share: 0.25, pal: 'amber', sizeK: 1 },
      ];
      particles = [];
      for (const s of specs) {
        if (s.el) particles.push(...sampleElement(s, Math.round(budget * s.share)));
      }
    }

    /* ---------- Gambar ---------- */
    function dot(p, x, y, a, k) {
      p.x = x;
      p.y = y;
      if (a <= 0.01) return;
      const s = p.size * k * 5;
      ctx.globalAlpha = a > 1 ? 1 : a;
      ctx.drawImage(sprites[p.col], x - s / 2, y - s / 2, s, s);
    }

    // Glow dirender SEKALI ke sprite, lalu hanya diskalakan + diatur alpha-nya per frame.
    function makeGlow(size, build) {
      const c = document.createElement('canvas');
      c.width = c.height = size;
      const g = c.getContext('2d');
      const half = size / 2;
      const grad = g.createRadialGradient(half, half, 0, half, half, half);
      build(grad);
      g.fillStyle = grad;
      g.fillRect(0, 0, size, size);
      return c;
    }
    const coreSprite = makeGlow(256, (g) => {
      g.addColorStop(0, rgba('ivory', 0.9));
      g.addColorStop(0.35, rgba('gold', 0.35));
      g.addColorStop(1, rgba('gold', 0));
    });
    // halo cincin: puncak di r = 1.0 (radius cincin), sprite mencakup 1.32 × radius
    const haloSprite = makeGlow(512, (g) => {
      g.addColorStop(0, rgba('gold', 0));
      g.addColorStop(0.59, rgba('gold', 0));      // (0.78 / 1.32)
      g.addColorStop(0.757, rgba('gold', 0.34));  // (1.0 / 1.32)
      g.addColorStop(1, rgba('gold', 0));
    });
    const mistSprite = makeGlow(256, (g) => {
      g.addColorStop(0, rgba('amber', 0));
      g.addColorStop(0.7, rgba('amber', 0));
      g.addColorStop(0.98, rgba('amber', 0.1));
      g.addColorStop(1, rgba('amber', 0)); // wajib 0 di tepi, kalau tidak sudut sprite ikut terisi (kotak)
    });

    function drawGlow(sprite, radius, alpha) {
      if (alpha <= 0.005) return;
      ctx.globalAlpha = Math.min(1, alpha);
      ctx.drawImage(sprite, cx - radius, cy - radius, radius * 2, radius * 2);
    }
    const drawCore = (strength, radius) => drawGlow(coreSprite, radius, strength);
    function drawRingGlow(radius, intensity) {
      drawGlow(haloSprite, radius * 1.32, intensity);
      drawGlow(mistSprite, radius, intensity);
    }

    /* ---------- Loop satu fase ---------- */
    let raf = 0;
    function runPhase(def) {
      return new Promise((resolve) => {
        if (def.init) def.init();
        let last = null;
        let t = 0;
        function tick(now) {
          if (last === null) last = now;
          const dt = Math.min(0.05, (now - last) / 1000); // jaga saat tab sempat tertidur
          last = now;
          t += dt;
          ctx.globalCompositeOperation = 'source-over';
          ctx.globalAlpha = 1;
          ctx.clearRect(0, 0, w, h);
          ctx.globalCompositeOperation = 'lighter';
          def.frame(Math.min(t, def.duration), dt);
          if (t >= def.duration) {
            raf = 0;
            resolve();
            return;
          }
          raf = requestAnimationFrame(tick);
        }
        raf = requestAnimationFrame(tick);
      });
    }

    /* ---------- PHASE 02 — Particle Dissolution ---------- */
    const dissolvePhase = {
      duration: 2.6,
      init: collectParticles,
      frame(t) {
        const fade = clamp(t / 0.45, 0, 1); // partikel menggantikan teks DOM yang memudar
        const coreT = clamp((t - 1.3) / 1.3, 0, 1);
        drawCore(easeInOut(coreT) * 0.55, minDim * 0.09);

        for (const p of particles) {
          const local = (t - p.delay) / p.travel;
          if (local <= 0) {
            dot(p, p.ox, p.oy, p.a * fade, 1);
            continue;
          }
          const lc = clamp(local, 0, 1);
          const e = easeInOut(lc);
          // spiral menuju pusat + sedikit lonjakan keluar di awal ("meninggalkan posisi awal")
          const r = p.r0 * (1 - e) + p.jr * e + p.r0 * p.bump * Math.sin(Math.PI * lc);
          const ang = p.a0 + p.swirl * e;
          const nearCenter = 1 - 0.7 * (1 - clamp(r / (minDim * 0.08), 0, 1)); // cegah blob putih
          dot(p, cx + Math.cos(ang) * r, cy + Math.sin(ang) * r, p.a * nearCenter, 1);
        }
      },
    };

    /* ---------- PHASE 03 — Ring Formation ---------- */
    const ringPhase = {
      duration: 3.2,
      init() {
        const main = shuffle(particles.filter((p) => !p.orb));
        // 4 lapisan untuk kedalaman: [bobot, faktor radius, faktor alpha]
        const layers = [[0.34, 1.0, 1.0], [0.3, 0.955, 0.85], [0.22, 1.045, 0.75], [0.14, 1.1, 0.55]];
        let idx = 0;
        layers.forEach(([wt, rf, af], l) => {
          const count = l === layers.length - 1 ? main.length - idx : Math.round(main.length * wt);
          for (let k = 0; k < count && idx < main.length; k++) {
            const p = main[idx++];
            p.rr = R * rf * (1 + rand(-0.012, 0.012));
            p.ra = (k / count) * TAU + rand(-0.5, 0.5) * (TAU / count); // sebaran merata → simetris
            p.la = af;
            if (l === layers.length - 1) p.size *= 0.8;
            p.start = p.a0 + p.swirl;
            p.delta = (((p.ra - p.start) % TAU) + TAU) % TAU;
            p.formDelay = rand(0, 0.9);
            p.formT = rand(1.3, 1.8);
          }
        });
        // Partikel kecil yang mengorbit di luar cincin
        const orbCount = Math.max(40, Math.round(main.length * 0.08));
        for (let i = 0; i < orbCount; i++) {
          particles.push({
            x: cx, y: cy, ox: cx, oy: cy, r0: 0, a0: 0,
            orb: true,
            col: pickColor('light'),
            size: clamp(minDim * 0.0028, 1.1, 2.4) * rand(0.5, 0.9),
            a: rand(0.4, 0.8),
            orbR: R * rand(1.12, 1.6),
            orbA: rand(0, TAU),
            orbW: rand(0.25, 0.9) * (Math.random() < 0.75 ? 1 : -1),
            twRate: rand(2, 5),
            twPh: rand(0, TAU),
            start: rand(0, TAU),
            jr: 0,
            formDelay: rand(0.3, 1.2),
            formT: rand(1.2, 1.8),
          });
        }
        ring.theta = 0;
        ring.omega = 0;
        ring.clock = 0;
      },
      frame(t, dt) {
        ring.omega = 0.45 * easeInOut(clamp(t / 1.8, 0, 1)); // rotasi halus, tidak liar
        ring.theta += ring.omega * dt;
        ring.clock += dt;

        const I = 0.6 * easeInOut(clamp(t / 2.4, 0, 1));
        drawCore(0.55 * (1 - clamp(t / 1.6, 0, 1)), minDim * 0.09);
        drawRingGlow(R, I);

        for (const p of particles) {
          const local = (t - p.formDelay) / p.formT;
          if (local <= 0) {
            if (!p.orb) {
              dot(p, cx + Math.cos(p.start) * p.jr, cy + Math.sin(p.start) * p.jr, p.a * 0.3, 1);
            }
            continue;
          }
          const e = easeOutCubic(clamp(local, 0, 1));
          if (p.orb) {
            const r = p.orbR * e;
            const ang = p.orbA + p.orbW * ring.clock + (1 - e) * 2;
            const tw = 0.55 + 0.45 * Math.sin(ring.clock * p.twRate + p.twPh);
            dot(p, cx + Math.cos(ang) * r, cy + Math.sin(ang) * r, p.a * e * tw, 1);
          } else {
            const r = lerp(p.jr, p.rr, e);
            const ang = p.start + p.delta * e + ring.theta * e;
            dot(p, cx + Math.cos(ang) * r, cy + Math.sin(ang) * r, p.a * p.la * (0.3 + 0.7 * e), 1);
          }
        }
      },
    };

    /* ---------- PHASE 04 — Particle Explosion ---------- */
    const BUILD = 1.1;   // detik pengumpulan energi
    const DRAG = 1.25;   // redaman kecepatan setelah ledakan
    const AFTER = 1.9;   // umur terpanjang partikel setelah ledakan
    let burstDone = false;

    function doBurst() {
      burstDone = true;
      for (const p of particles) {
        const dx = p.x - cx;
        const dy = p.y - cy;
        const r = Math.hypot(dx, dy) || 1;
        const ang = Math.atan2(dy, dx) + rand(-0.38, 0.38);
        const sp = R * lerp(0.9, 4.4, Math.pow(Math.random(), 1.2)) * (p.orb ? 0.8 : 1);
        const tan = ring.omega * r * 0.3; // bawa momentum putaran cincin
        p.bx = p.x;
        p.by = p.y;
        p.bvx = Math.cos(ang) * sp - Math.sin(ang) * tan;
        p.bvy = Math.sin(ang) * sp + Math.cos(ang) * tan;
        p.life = rand(1.0, AFTER);
      }
    }

    const explodePhase = {
      duration: BUILD + AFTER + 0.35, // + jeda gelap sebelum kilatan
      init() { burstDone = false; },
      frame(t, dt) {
        if (t < BUILD) {
          const u = t / BUILD;
          ring.omega = lerp(0.45, 3.4, easeInCubic(u));
          ring.theta += ring.omega * dt;
          ring.clock += dt;
          const scale = 1 - 0.1 * easeInOut(u) + Math.sin(t * 70) * 0.004 * u;
          drawRingGlow(R * scale, lerp(0.6, 1.35, easeInCubic(u)));
          drawCore(0.35 * u * u, R * 0.6);
          for (const p of particles) {
            if (p.orb) {
              const ang = p.orbA + p.orbW * ring.clock;
              const tw = 0.55 + 0.45 * Math.sin(ring.clock * p.twRate + p.twPh);
              dot(p, cx + Math.cos(ang) * p.orbR * scale, cy + Math.sin(ang) * p.orbR * scale, p.a * tw * (1 + 0.5 * u), 1 + 0.5 * u);
            } else {
              const ang = p.start + p.delta + ring.theta;
              dot(p, cx + Math.cos(ang) * p.rr * scale, cy + Math.sin(ang) * p.rr * scale, p.a * p.la * (1 + 0.5 * u), 1 + 0.55 * u);
            }
          }
          return;
        }

        if (!burstDone) doBurst();
        const tb = t - BUILD;
        const disp = (1 - Math.exp(-DRAG * tb)) / DRAG;

        // kilau pusat + gelombang kejut
        drawCore(Math.exp(-3.2 * tb), R * lerp(0.5, 2.4, 1 - Math.exp(-4 * tb)));
        const sw = Math.exp(-3.2 * tb) * 0.55;
        if (sw > 0.01) {
          ctx.globalAlpha = 1;
          ctx.strokeStyle = rgba('ivory', sw);
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(cx, cy, R + 2.6 * R * (1 - Math.exp(-3 * tb)), 0, TAU);
          ctx.stroke();
        }

        for (const p of particles) {
          const f = tb / p.life;
          if (f >= 1) continue;
          const a = (p.orb ? p.a : p.a * (p.la || 1)) * Math.pow(1 - f, 1.4) * 1.1;
          dot(p, p.bx + p.bvx * disp, p.by + p.bvy * disp, a, 1.5 * (1 - 0.5 * f));
        }
      },
    };

    return {
      dissolve: () => runPhase(dissolvePhase),
      form: () => runPhase(ringPhase),
      explode: () => runPhase(explodePhase),
      destroy() {
        if (raf) cancelAnimationFrame(raf);
        raf = 0;
        ro.disconnect();
        particles = [];
        canvas.remove(); // tidak ada canvas/loop yang tertinggal
      },
    };
  }

  /* ==========================================================
     PHASE 05 — Horizontal White Flash (Web Animations API)
     ========================================================== */
  async function playFlash() {
    const flash = gateway.querySelector('.flash');
    const fill = flash.querySelector('.flash__fill');
    const line = flash.querySelector('.flash__line');
    flash.classList.add('is-active');

    // 1) titik cahaya muncul di tengah
    await line.animate(
      [{ opacity: 0, transform: 'scaleX(0)' }, { opacity: 1, transform: 'scaleX(0.04)' }],
      { duration: 380, easing: 'ease-out', fill: 'forwards' }
    ).finished;

    // 2) garis melebar ke kiri & kanan hingga memenuhi layar
    await line.animate(
      [
        { transform: 'scaleX(0.04)', boxShadow: '0 0 14px 2px rgba(255,241,220,.7)' },
        { transform: 'scaleX(1)', boxShadow: '0 0 60px 14px rgba(255,255,255,.95)' },
      ],
      { duration: 1000, easing: 'cubic-bezier(.65,0,.25,1)', fill: 'forwards' }
    ).finished;

    // 3) garis membuka menjadi kilatan penuh (bukan kedip mendadak)
    fill.style.opacity = '1';
    await fill.animate(
      [{ clipPath: 'inset(calc(50% - 1px) 0px)' }, { clipPath: 'inset(0px 0px)' }],
      { duration: 750, easing: 'cubic-bezier(.7,0,.3,1)', fill: 'forwards' }
    ).finished;
  }

  /* ==========================================================
     Navigasi / handoff
     ========================================================== */
  function storeHandoff() {
    const t = Date.now();
    try { sessionStorage.setItem(HANDOFF_KEY, JSON.stringify({ t })); } catch (_) { /* diabaikan */ }
    try { window.name = HANDOFF_KEY + ':' + t; } catch (_) { /* cadangan bila storage diblokir */ }
  }
  function clearHandoff() {
    try { sessionStorage.removeItem(HANDOFF_KEY); } catch (_) { /* diabaikan */ }
    if (String(window.name).indexOf(HANDOFF_KEY + ':') === 0) window.name = '';
  }

  function navigate(withHandoff) {
    setState(State.BERANDA_REVEAL);
    if (withHandoff) storeHandoff();
    window.location.assign(BERANDA_URL); // assign → tombol Back kembali ke Gateway
  }

  function prefetchBeranda() {
    PREFETCH.forEach((href) => {
      const l = document.createElement('link');
      l.rel = 'prefetch';
      l.href = href;
      document.head.appendChild(l);
    });
  }

  /* ==========================================================
     Orkestrasi fase
     ========================================================== */
  async function play() {
    const token = session;
    const stale = () => token !== session;
    const fx = createFx();
    activeFx = fx;

    setState(State.PARTICLE_DISSOLUTION);
    const dissolving = fx.dissolve();            // sampling DOM terjadi sinkron di sini…
    gateway.classList.add('is-dissolving');      // …baru kemudian teks DOM dipudarkan
    await dissolving;
    if (stale()) return;

    setState(State.RING_FORMATION);
    gateway.classList.add('is-ringing');
    await fx.form();
    if (stale()) return;

    setState(State.PARTICLE_EXPLOSION);
    await fx.explode();
    if (stale()) return;

    fx.destroy();
    activeFx = null;

    setState(State.WHITE_FLASH);
    await playFlash();
    if (stale()) return;

    navigate(true);
  }

  /* ---------- Phase 01 → siap ---------- */
  function markReady() {
    gateway.classList.add('is-ready');
    setState(State.GATEWAY_IDLE);
  }
  function onButtonRevealed(e) {
    if (e.animationName !== 'gwReveal') return;
    button.removeEventListener('animationend', onButtonRevealed);
    markReady();
  }
  function armReveal() {
    setState(State.GATEWAY_REVEAL);
    if (reduceMotion.matches) markReady();
    else button.addEventListener('animationend', onButtonRevealed);
  }

  button.addEventListener('click', (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return; // biarkan buka tab baru
    e.preventDefault();
    if (state !== State.GATEWAY_IDLE) return; // cegah klik berulang / double navigation

    gateway.classList.add('is-locked');
    button.setAttribute('aria-disabled', 'true');
    button.blur();

    if (reduceMotion.matches) {
      navigate(false); // tanpa sinematik
      return;
    }
    prefetchBeranda();
    play();
  });

  /* Tombol Back (bfcache): kembalikan Gateway ke kondisi awal dan putar ulang Phase 01 */
  function resetGateway() {
    session++;
    if (activeFx) { activeFx.destroy(); activeFx = null; }
    const flash = gateway.querySelector('.flash');
    flash.getAnimations({ subtree: true }).forEach((a) => a.cancel());
    flash.classList.remove('is-active');
    flash.querySelector('.flash__fill').style.opacity = '';

    gateway.classList.add('no-anim');
    gateway.classList.remove('is-ready', 'is-dissolving', 'is-ringing', 'is-locked');
    button.removeAttribute('aria-disabled');
    void gateway.offsetWidth; // paksa reflow agar animasi CSS mulai dari awal
    gateway.classList.remove('no-anim');

    clearHandoff();
    armReveal();
  }
  window.addEventListener('pageshow', (e) => { if (e.persisted) resetGateway(); });

  clearHandoff();
  armReveal();
})();