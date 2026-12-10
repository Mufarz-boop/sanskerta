window.S = window.S || {};
S.fit = (c, w = innerWidth, h = innerHeight) => {
  const d = Math.min(devicePixelRatio || 1, 2), x = c.getContext('2d');
  c.width = w * d; c.height = h * d; x.setTransform(d, 0, 0, d, 0, 0);
  return x;
};
S.rain = canvas => {
  const glyphs = 'अआइईउकखगचजटतदनपबमयरलवसह';
  const colors = ['#D9AD66', '#F2D7A6', '#8f8a99'];
  let ctx, drops, id, last = 0;
  const resize = () => {
    ctx = S.fit(canvas);
    drops = Array.from({ length: Math.ceil(innerWidth / 18) }, (_, i) => {
      const z = Math.random();
      return { x: i * 18, y: Math.random() * -innerHeight, z, size: 10 + z * 12, speed: 12 + z * 22, color: colors[i % 3] };
    });
  };
  const draw = t => {
    id = requestAnimationFrame(draw);
    if (t - last < 50) return;
    last = t;
    ctx.globalAlpha = 0.18; ctx.fillStyle = '#07070A';
    ctx.fillRect(0, 0, innerWidth, innerHeight);
    for (const d of drops) {
      ctx.globalAlpha = 0.2 + d.z * 0.7;
      ctx.fillStyle = d.color;
      ctx.font = d.size + 'px serif';
      ctx.fillText(glyphs[Math.random() * glyphs.length | 0], d.x, d.y);
      d.y += d.speed;
      if (d.y > innerHeight && Math.random() > 0.95) d.y = -20;
    }
  };
  resize(); addEventListener('resize', resize); id = requestAnimationFrame(draw);
  return () => { cancelAnimationFrame(id); removeEventListener('resize', resize); };
};
S.gateway = () => {
  const orb = document.getElementById('orb'), amb = document.getElementById('ambient');
  const small = innerWidth < 760;
  const pointer = { x: -999, y: -999 }, cur = { x: 0, y: 0, glow: 0 };
  let o, a, size, id;
  // tiga cincin miring + bola titik (fibonacci)
  const pts = [];
  [[1.2, 0], [-0.5, 0.9], [0.4, -1]].forEach(([tx, tz], k) => {
    for (let i = 0; i < 150; i++) {
      const q = i / 150 * Math.PI * 2, r = 1 - k * 0.1;
      const x = Math.cos(q) * r, z = Math.sin(q) * r;
      const y = -z * Math.sin(tx), z2 = z * Math.cos(tx);
      pts.push([x * Math.cos(tz) - y * Math.sin(tz), x * Math.sin(tz) + y * Math.cos(tz), z2]);
    }
  });
  for (let i = 0; i < 260; i++) {
    const y = 1 - i / 130, r = Math.sqrt(1 - y * y), q = i * 2.39996;
    pts.push([Math.cos(q) * r * 0.5, y * 0.5, Math.sin(q) * r * 0.5]);
  }
  const dust = Array.from({ length: small ? 60 : 160 }, () => ({
    x: Math.random() * innerWidth, y: Math.random() * innerHeight, z: Math.random(), dx: 0, dy: 0 }));
  const state = { dust, screen: [], on: true };
  const resize = () => {
    size = orb.clientWidth;
    o = S.fit(orb, size, size); a = S.fit(amb);
  };
  const move = e => { pointer.x = e.clientX; pointer.y = e.clientY; };
  const leave = () => { pointer.x = pointer.y = -999; };
  const draw = ms => {
    const t = S.still ? 0 : ms / 1000;
    const box = orb.getBoundingClientRect();
    const dx = pointer.x - (box.left + cur.x * 0 + size / 2), dy = pointer.y - (box.top + size / 2);
    const near = pointer.x < 0 ? 0 : Math.max(0, 1 - Math.hypot(dx, dy) / size);
    cur.x += (dx * near * 0.12 - cur.x) * 0.05;
    cur.y += (dy * near * 0.12 - cur.y) * 0.05;
    cur.glow += (near - cur.glow) * 0.05;
    a.clearRect(0, 0, innerWidth, innerHeight);
    a.fillStyle = '#F2D7A6';
    for (const p of dust) {
      if (!S.still) p.y -= 0.08 + p.z * 0.2;
      if (p.y < 0) p.y = innerHeight;
      const ex = p.x - pointer.x, ey = p.y - pointer.y, d = Math.hypot(ex, ey) || 1;
      const push = d < 130 ? (130 - d) * 0.3 : 0;
      p.dx += (ex / d * push - p.dx) * 0.08; p.dy += (ey / d * push - p.dy) * 0.08;
      a.globalAlpha = 0.15 + p.z * 0.5;
      a.fillRect(p.x + p.dx, p.y + p.dy, 1 + p.z, 1 + p.z);
    }
    o.clearRect(0, 0, size, size);
    const c = size / 2, cx = c + cur.x, cy = c + cur.y + Math.sin(t * 0.8) * 6;
    const g = o.createRadialGradient(c, c, 0, c, c, c);
    g.addColorStop(0, `rgba(217,173,102,${0.2 + cur.glow * 0.2 + Math.sin(t) * 0.03})`);
    g.addColorStop(1, 'rgba(217,173,102,0)');
    o.fillStyle = g; o.fillRect(0, 0, size, size);
    const ry = t * 0.25 + cur.x * 0.01;
    state.screen = pts.map(([x, y, z]) => {
      const X = x * Math.cos(ry) + z * Math.sin(ry), Z = z * Math.cos(ry) - x * Math.sin(ry);
      const s = size * 0.4 * (3 / (3 - Z));
      const px = cx + X * s, py = cy + y * s;
      o.globalAlpha = 0.25 + (Z + 1) * 0.35;
      o.fillStyle = Z > 0 ? '#F2D7A6' : '#D9AD66';
      o.fillRect(px, py, 1.6 + Z * 0.6, 1.6 + Z * 0.6);
      return [box.left + px, box.top + py];
    });
    o.globalAlpha = 1; o.fillStyle = '#FFFFFF';
    o.font = `${size * 0.24}px "Noto Sans Devanagari", sans-serif`;
    o.textAlign = 'center'; o.textBaseline = 'middle';
    o.fillText('स', cx, cy);
    if (state.on) id = requestAnimationFrame(draw);
  };
  resize();
  addEventListener('resize', resize);
  addEventListener('pointermove', move);
  document.addEventListener('pointerleave', leave);
  id = requestAnimationFrame(draw);
  state.stop = () => {
    state.on = false; cancelAnimationFrame(id);
    removeEventListener('resize', resize);
    removeEventListener('pointermove', move);
    document.removeEventListener('pointerleave', leave);
  };
  return state;
};
S.initiate = (gate, destination) => {
  const $ = id => document.getElementById(id);
  const go = () => location.assign(destination);
  if (!window.gsap) return go();
  if (S.still) return gsap.to(document.body, { opacity: 0, duration: 0.6, onComplete: go });
  const W = innerWidth, H = innerHeight, cx = W / 2, cy = H / 2;
  const ctx = S.fit($('fx'));
  const max = W < 760 ? 2200 : W < 1100 ? 3500 : 6000;
  const parts = [];
  const add = (x, y, delay, tone) => parts.push({ x, y, delay, tone,
    z: Math.random(), dx: (Math.random() - 0.3) * 60, dy: (Math.random() - 0.7) * 60 });
  // ambil titik dari bentuk asli teks tiap elemen
  const sampleText = (el, share, delay) => {
    const r = el.getBoundingClientRect(), st = getComputedStyle(el);
    const c = document.createElement('canvas');
    c.width = Math.ceil(r.width); c.height = Math.ceil(r.height);
    const x = c.getContext('2d', { willReadFrequently: true });
    x.font = `${st.fontWeight} ${st.fontSize} ${st.fontFamily}`;
    x.letterSpacing = st.letterSpacing;
    x.textBaseline = 'middle';
    const range = document.createRange(); range.selectNodeContents(el);
    for (const line of range.getClientRects()) {
      // elemen satu baris; teks yang terlipat dipadatkan selebar kotaknya
      x.fillText(el.textContent, line.left - r.left, line.top - r.top + line.height / 2, line.width);
      break;
    }
    const data = x.getImageData(0, 0, c.width, c.height).data, found = [];
    for (let j = 0; j < c.height; j += 2)
      for (let i = 0; i < c.width; i += 2)
        if (data[(j * c.width + i) * 4 + 3] > 100) found.push([i, j]);
    const n = Math.min(found.length, max * share);
    for (let k = 0; k < n; k++) {
      const [i, j] = found[Math.floor(k * found.length / n)];
      add(r.left + i, r.top + j, delay + i / c.width * 0.6, 0);
    }
  };
  const btn = $('start');
  sampleText(btn, 0.08, 0);
  sampleText($('title'), 0.25, 0.45);
  sampleText($('tagline'), 0.12, 0.65);
  const b = btn.getBoundingClientRect();
  for (let i = 0; i < max * 0.06; i++) {
    const q = i / (max * 0.06) * Math.PI * 2;
    add(b.left + b.width / 2 * (1 + Math.cos(q)), b.top + b.height / 2 * (1 + Math.sin(q)), Math.random() * 0.4, 1);
  }
  gate.screen.forEach(([x, y]) => add(x, y, 0.6 + Math.random() * 0.8, 1));
  gate.dust.forEach(p => add(p.x, p.y, 0, 2));
  const floats = [...document.querySelectorAll('.float')];
  floats.forEach(el => {
    const f = el.getBoundingClientRect();
    for (let i = 0; f.width && i < max * 0.03; i++)
      add(f.left + Math.random() * f.width, f.top + Math.random() * f.height, 0.3 + Math.random() * 0.8, i % 3);
  });
  const r = $('panel').getBoundingClientRect();
  while (parts.length < max) {
    let x = r.left + Math.random() * r.width, y = r.top + Math.random() * r.height;
    if (parts.length % 2) {
      if (Math.random() < 0.5) x = Math.random() < 0.5 ? r.left : r.right;
      else y = Math.random() < 0.5 ? r.top : r.bottom;
    }
    add(x, y, 1 + (x - r.left) / r.width * 0.8, 2);
  }
  const clamp = v => Math.max(0, Math.min(1, v));
  const colors = ['#FFFFFF', '#F2D7A6', '#D9AD66'], R = Math.hypot(W, H) / 2;
  const clock = { t: 0 };
  const render = () => {
    const t = clock.t;
    ctx.globalCompositeOperation = 'destination-out';
    ctx.fillStyle = 'rgba(0,0,0,.38)'; ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'lighter';
    const v = clamp((t - 2.4) / 3), burst = clamp((t - 5.4) / 1.2);
    for (const p of parts) {
      const age = t - p.delay;
      if (age < 0) continue;
      const drift = 1 - Math.exp(-Math.min(age, 3));
      let x = p.x + p.dx * drift, y = p.y + p.dy * drift, s = 1 + p.z * 1.4;
      if (v > 0) {
        const r0 = Math.hypot(x - cx, y - cy), a0 = Math.atan2(y - cy, x - cx);
        const pull = v * v * (3 - 2 * v);
        let rad = r0 + (12 + p.z * p.z * R * 0.28 - r0) * pull;
        const ang = a0 + v * v * v * (9 + (1 - p.z) * 7) + v * 2;
        rad += (1 - Math.pow(1 - burst, 3)) * R * (0.3 + p.z * 1.4);
        const tilt = 1 - 0.45 * Math.sin(Math.PI * v) * (1 - burst);
        x = cx + Math.cos(ang) * rad;
        y = cy + Math.sin(ang) * rad * tilt;
        s *= 1 + Math.sin(ang) * 0.5 * v;
      }
      ctx.globalAlpha = (0.45 + p.z * 0.5) * (1 - burst);
      ctx.fillStyle = colors[p.tone];
      ctx.fillRect(x, y, s, s);
    }
    const light = v * (1 - burst);
    if (light > 0) {
      const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, 40 + light * 160);
      g.addColorStop(0, `rgba(255,255,255,${light * 0.25})`); g.addColorStop(1, 'rgba(217,173,102,0)');
      ctx.globalAlpha = 1; ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    }
  };
  const wipe = (el, at) => {
    const m = { p: -20 };
    tl.to(m, { p: 100, duration: 0.8, ease: 'none', onUpdate: () => {
      const g = `linear-gradient(90deg,transparent ${m.p}%,#000 ${m.p + 20}%)`;
      el.style.maskImage = el.style.webkitMaskImage = g;
    }, onComplete: () => { el.style.visibility = 'hidden'; } }, at);
  };
  const tl = gsap.timeline({ onComplete: go });
  tl.to(clock, { t: 6.6, duration: 6.6, ease: 'none', onUpdate: render }, 0)
    .to(btn, { scale: 1.07, duration: 0.18, yoyo: true, repeat: 1 }, 0);
  wipe(btn, 0.2); wipe($('title'), 0.45); wipe($('tagline'), 0.65); wipe($('orb'), 0.9);
  floats.forEach(el => wipe(el, 0.35));
  wipe(document.querySelector('.scene'), 1.1);
  tl.to($('panel'), { '--glass': 0, duration: 1.2 }, 1)
    .to($('ambient'), { opacity: 0, duration: 0.5 }, 0.1)
    .to($('flash'), { opacity: 0.7, duration: 0.18 }, 5.35)
    .to($('flash'), { opacity: 0, duration: 0.7 }, 5.53)
    .to(document.body, { '--bgo': 0, duration: 2 }, 1.5)
    .to(document.body, { backgroundColor: '#000', backgroundImage: 'none', duration: 0.4 }, 5.6)
    .call(gate.stop, null, 1.5)
    .to({}, { duration: 0.8 }, 6.6);
};
(() => {
  const $ = id => document.getElementById(id);
  S.still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const loader = $('loader'), word = loader.querySelector('span'), button = $('start');
  const stopRain = S.still ? () => {} : S.rain($('rain'));
  const wait = ms => new Promise(done => setTimeout(done, ms));
  word.style.transition = 'opacity 1.6s';
  setTimeout(() => { word.style.opacity = 1; }, S.still ? 0 : 1100);
  const ready = Promise.race([document.fonts.ready, wait(5000)]);
  let gate;
  Promise.all([ready, wait(S.still ? 600 : 3400)]).then(async () => {
    gate = S.gateway();
    loader.style.transition = 'opacity 1.2s';
    loader.style.opacity = 0;
    await wait(1200);
    stopRain(); loader.remove();
    $('gate').inert = false;
  });
  // parallax dan tombol magnetik
  const hover = e => {
    if (S.still || button.disabled) return;
    const root = document.documentElement.style, b = button.getBoundingClientRect();
    root.setProperty('--px', e.clientX / innerWidth - 0.5);
    root.setProperty('--py', e.clientY / innerHeight - 0.5);
    const mx = parseFloat(button.style.getPropertyValue('--mx')) || 0, my = parseFloat(button.style.getPropertyValue('--my')) || 0;
    const dx = e.clientX - (b.left - mx + b.width / 2), dy = e.clientY - (b.top - my + b.height / 2);
    const k = e.pointerType === 'mouse' && Math.hypot(dx, dy) < 160 ? 0.18 : 0;
    button.style.setProperty('--mx', dx * k + 'px');
    button.style.setProperty('--my', dy * k + 'px');
  };
  addEventListener('pointermove', hover);
  button.addEventListener('click', () => {
    button.disabled = true;
    removeEventListener('pointermove', hover);
    S.initiate(gate, 'pages/landing_page/about.html#gerbang');
  }, { once: true });
  // tombol Back dari about.html: muat ulang agar gerbang utuh kembali
  addEventListener('pageshow', e => { if (e.persisted) location.reload(); });
})();