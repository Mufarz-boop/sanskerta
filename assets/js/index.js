(() => {
  const root = document.documentElement;
  const canvas = document.querySelector("canvas"), ctx = canvas.getContext("2d");
  const hero = document.querySelector(".hero"), link = document.querySelector(".start");
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  root.classList.add("play");

  // titik di permukaan bola, disaring agar membentuk "benua"
  const dots = [];
  for (let i = 0; i < 11000; i++) {
    const y = 1 - (i / 10999) * 2, r = Math.sqrt(1 - y * y), a = i * 2.39996;
    const x = Math.cos(a) * r, z = Math.sin(a) * r;
    const land = Math.sin(x * 4 + y * 2) + Math.sin(y * 5 - z * 3) + Math.sin(z * 4 + x * 3);
    if (land > .35) dots.push([x, y, z]);
  }
  const words = ["शब्द", "कला", "रस", "अर्थ", "वाच्", "कोश"].map((text, i) => {
    const lat = i % 2 ? .95 : .6, lon = i * Math.PI / 3;
    return { text, p: [Math.cos(lat) * Math.cos(lon), Math.sin(lat), Math.cos(lat) * Math.sin(lon)] };
  });
  let w, h, stars, spin = 0, tilt = .45, aim = .45, left = 0, start = 0;

  function resize() {
    const ratio = Math.min(devicePixelRatio || 1, 2);
    w = innerWidth; h = innerHeight;
    canvas.width = w * ratio; canvas.height = h * ratio;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    stars = Array.from({ length: 130 }, () => [Math.random() * w, Math.random() * h, Math.random() * 6]);
  }

  function draw(t) {
    if (!start) start = t;
    const intro = calm ? 1 : 1 - (1 - Math.min((t - start) / 2600, 1)) ** 4;
    const p = left ? Math.min((t - left) / 1500, 1) ** 3 : 0;
    const base = Math.max(Math.min(w * .52, 560), 300);
    const top = Math.max(link.offsetTop + link.offsetHeight + 56, h * .58);
    const R = base * (1 + p * 5);
    const cx = w / 2, cy = (top + base + (1 - intro) * 320) * (1 - p) + h / 2 * p;
    ctx.clearRect(0, 0, w, h);

    ctx.fillStyle = "#fff";
    for (const [x, y, s] of stars) {
      ctx.globalAlpha = .15 + .35 * Math.abs(Math.sin(t / 900 + s));
      ctx.fillRect(x, y, 1.3, 1.3);
    }
    ctx.globalAlpha = intro;

    // pendar jingga di luar bola
    const glow = ctx.createRadialGradient(cx, cy, R * .96, cx, cy, R * 1.28);
    glow.addColorStop(0, "#ff8a1fdd"); glow.addColorStop(.25, "#e2550e66"); glow.addColorStop(1, "#e2550e00");
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(cx, cy, R * 1.28, 0, 7); ctx.fill();

    const body = ctx.createRadialGradient(cx, cy, R * .55, cx, cy, R);
    body.addColorStop(0, "#150a20"); body.addColorStop(.8, "#25102a"); body.addColorStop(1, "#c2550f");
    ctx.fillStyle = body;
    ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.fill();

    if (!calm) spin += .0016 + p * .08;
    tilt += (aim - tilt) * .04;
    const cs = Math.cos(spin), sn = Math.sin(spin), ct = Math.cos(tilt), st = Math.sin(tilt);
    const project = ([x, y, z]) => {
      const rx = x * cs - z * sn, rz = x * sn + z * cs;
      return [cx + rx * R, cy - (y * ct - rz * st) * R, y * st + rz * ct];
    };
    ctx.fillStyle = "#f4dcff";
    for (const dot of dots) {
      const [x, y, z] = project(dot);
      if (z <= 0 || y > h) continue;
      ctx.globalAlpha = (.15 + z * .75) * intro;
      ctx.fillRect(x, y, 1 + z * 1.6, 1 + z * 1.6);
    }
    // kata-kata mengorbit sedikit di atas permukaan
    ctx.font = '500 22px "Noto Serif Devanagari", serif';
    ctx.textAlign = "center"; ctx.fillStyle = "#ffd3a3";
    ctx.shadowColor = "#ff7a1a"; ctx.shadowBlur = 14;
    for (const word of words) {
      const [x, y, z] = project(word.p.map((v) => v * 1.07));
      if (z <= 0) continue;
      ctx.globalAlpha = Math.min(z * 2, 1) * intro;
      ctx.fillText(word.text, x, y);
    }
    ctx.shadowBlur = 0;
    ctx.globalAlpha = p ** 2; ctx.fillStyle = "#07040a"; ctx.fillRect(0, 0, w, h);
    ctx.globalAlpha = 1;
    if (!calm) requestAnimationFrame(draw);
  }

  resize();
  requestAnimationFrame(draw);
  addEventListener("resize", () => { resize(); if (calm) requestAnimationFrame(draw); });
  addEventListener("pointermove", (e) => { aim = .3 + (e.clientY / h) * .35; });

  link.addEventListener("click", (e) => {
    if (calm || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    if (left) return;
    left = performance.now();
    root.classList.add("leaving");
    setTimeout(() => { location.href = link.href; }, 1600);
  });
  addEventListener("pageshow", (e) => { if (e.persisted) location.reload(); });
})();