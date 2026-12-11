(function () {
  'use strict';

  var CONTRIBUTORS = [
    {
     id: "Angkasa",             
     name: "Angkasa Aryanegara Aleandra",              
     nickname: "Putra Aleandra",                      
     role: "Developer Utama",      
     expertise: ["Pengembangan Perangkat Lunak"],
     bio: "Tidak ada hal yang lebih berharga daripada kegagalan bagi seorang jenius.",
     photo: "../../assets/image/Angkasa-Aryanegara-Aleandra.png", 
     active: true,
     social: {
       instagram: "username atau URL",
       tiktok: "username atau URL",
       email: "alamat@email.com",
       whatsapp: "62812xxxxxxx",        
       github: "username atau URL",
       website: "https://situs-pribadi.id"
     }
    }
  ];

  var DATA = CONTRIBUTORS;

  var root = document.documentElement;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Reveal awal (hero & navbar) ---------- */
  root.dataset.phase = 'KONTRIBUTOR_REVEAL';

  function startReveal() {
    root.classList.add('is-revealing');
    requestAnimationFrame(function () {
      var anims = (document.getAnimations ? document.getAnimations() : []).map(function (a) {
        return a.finished.catch(function () {});
      });
      Promise.all(anims).then(function () {
        root.classList.add('is-revealed');
        root.classList.remove('is-revealing');
        root.dataset.phase = 'COMPLETED';
      });
    });
  }

  if (window.SastraHandoff && typeof window.SastraHandoff.arrive === 'function') {
    window.SastraHandoff.arrive({
      imageUrl: '../../assets/image/gateway_background.png',
      onReveal: startReveal,
    });
  } else {
    root.classList.add('is-revealed');
  }

  /* ---------- Navbar ---------- */
  var nav = document.getElementById('nav');
  var toggle = document.getElementById('nav-toggle');
  var menu = document.getElementById('nav-menu');

  function setMenu(open) {
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Tutup menu' : 'Buka menu');
    menu.classList.toggle('is-open', open);
  }
  toggle.addEventListener('click', function () {
    setMenu(toggle.getAttribute('aria-expanded') !== 'true');
  });
  menu.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
  window.addEventListener('resize', function () { if (window.innerWidth > 820) setMenu(false); });

  function onScroll() { nav.classList.toggle('is-scrolled', window.scrollY > 12); }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ==========================================================
     Direktori
     ========================================================== */
  var $ = function (id) { return document.getElementById(id); };
  var els = {
    stats: $('stats'), statsList: $('stats-list'),
    toolbar: $('toolbar'), search: $('cari'), filters: $('filters'),
    status: $('status'), grid: $('grid'),
    empty: $('empty'), noResult: $('no-result'),
    dialog: $('profile'), dialogBody: $('profile-body'), dialogClose: $('profile-close'),
  };

  /* ---------- Normalisasi & validasi data ---------- */
  function str(v) { return typeof v === 'string' ? v.trim() : ''; }

  var seen = {};
  var people = (DATA || []).map(function (c, i) {
    if (!c || typeof c !== 'object') return null;
    var name = str(c.name);
    if (!name) return null;
    var id = str(c.id) || ('k' + i);
    if (seen[id]) id = id + '-' + i;
    seen[id] = true;
    var s = c.social && typeof c.social === 'object' ? c.social : {};
    return {
      id: id,
      name: name,
      nickname: str(c.nickname),
      role: str(c.role),
      expertise: Array.isArray(c.expertise) ? c.expertise.map(str).filter(Boolean) : [],
      bio: str(c.bio),
      photo: str(c.photo),
      active: typeof c.active === 'boolean' ? c.active : null,
      social: {
        instagram: str(s.instagram), tiktok: str(s.tiktok), email: str(s.email),
        whatsapp: str(s.whatsapp), github: str(s.github), website: str(s.website),
      },
    };
  }).filter(Boolean);

  /* ---------- Tautan sosial (hanya yang valid) ---------- */
  var ICONS = {
    instagram: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.2" cy="6.8" r="0.6" fill="currentColor"/></svg>',
    tiktok: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 3v11.2a4.2 4.2 0 1 1-4.2-4.2"/><path d="M15 3c.4 2.6 2.2 4.4 5 4.6"/></svg>',
    email: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3.5 7l8.5 6 8.5-6"/></svg>',
    whatsapp: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 11.5a8.5 8.5 0 0 1-12.6 7.4L3 20.5l1.7-5.2A8.5 8.5 0 1 1 21 11.5z"/><path d="M9 8.8c.2 2.6 2.6 5.4 5.9 6.2l1.3-1.2-2-1-1 .7c-.9-.4-1.7-1.2-2.1-2.1l.7-1-1-2z"/></svg>',
    github: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 19c-4.3 1.4-4.3-2.5-6-3m12 5v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.2 4.2 0 0 0-.1-3.2s-1.1-.3-3.5 1.3a12 12 0 0 0-6.2 0C6.5 2.8 5.4 3.1 5.4 3.1a4.2 4.2 0 0 0-.1 3.2A4.6 4.6 0 0 0 4 9.5c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2V21"/></svg>',
    website: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z"/></svg>',
  };
  var LABELS = { instagram: 'Instagram', tiktok: 'TikTok', email: 'Email', whatsapp: 'WhatsApp', github: 'GitHub', website: 'Situs web' };
  var ORDER = ['instagram', 'tiktok', 'email', 'whatsapp', 'github', 'website'];

  function handle(v) { v = v.replace(/^@/, ''); return /^[\w.\-]+$/.test(v) ? v : ''; }
  function httpUrl(v) {
    if (!/^https?:\/\//i.test(v)) v = 'https://' + v;
    try { var u = new URL(v); return /^https?:$/.test(u.protocol) ? u.href : ''; } catch (e) { return ''; }
  }
  function buildLink(kind, v) {
    if (!v) return null;
    var href = '';
    switch (kind) {
      case 'instagram':
        href = /^https?:\/\//i.test(v) ? httpUrl(v) : (handle(v) ? 'https://www.instagram.com/' + handle(v) + '/' : ''); break;
      case 'tiktok':
        href = /^https?:\/\//i.test(v) ? httpUrl(v) : (handle(v) ? 'https://www.tiktok.com/@' + handle(v) : ''); break;
      case 'github':
        href = /^https?:\/\//i.test(v) ? httpUrl(v) : (handle(v) ? 'https://github.com/' + handle(v) : ''); break;
      case 'website':
        href = httpUrl(v); break;
      case 'email':
        href = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? 'mailto:' + v : ''; break;
      case 'whatsapp':
        var d = v.replace(/\D/g, '');
        href = d.length >= 8 ? 'https://wa.me/' + d : ''; break;
    }
    return href ? { kind: kind, href: href } : null;
  }

  function socialList(p) {
    var ul = document.createElement('div');
    ul.className = 'social';
    ORDER.forEach(function (k) {
      var l = buildLink(k, p.social[k]);
      if (!l) return;
      var a = document.createElement('a');
      a.href = l.href;
      a.setAttribute('aria-label', LABELS[k] + ' ' + p.name);
      a.title = LABELS[k];
      if (k !== 'email') { a.target = '_blank'; a.rel = 'noopener noreferrer'; }
      a.innerHTML = ICONS[k]; // ikon statis, bukan data pengguna
      ul.appendChild(a);
    });
    return ul.children.length ? ul : null;
  }

  /* ---------- Foto / placeholder ---------- */
  var MARK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" aria-hidden="true"><path d="M4 21V11a8 8 0 0 1 16 0v10M8 21v-9a4 4 0 0 1 8 0v9M2 21h20"/></svg>';
  function initials(name) {
    var w = name.split(/\s+/).filter(Boolean);
    return (w[0] ? w[0][0] : '') + (w.length > 1 ? w[w.length - 1][0] : '');
  }
  function placeholder(p) {
    var d = document.createElement('div');
    d.className = 'ph';
    d.setAttribute('role', 'img');
    d.setAttribute('aria-label', 'Foto ' + p.name + ' belum tersedia');
    d.innerHTML = MARK;
    var s = document.createElement('span');
    s.textContent = initials(p.name).toUpperCase();
    d.appendChild(s);
    return d;
  }
  function photo(p) {
    if (!p.photo || /^\s*(javascript|data):/i.test(p.photo)) return placeholder(p);
    var img = document.createElement('img');
    img.alt = 'Foto ' + p.name;
    img.loading = 'lazy';
    img.decoding = 'async';
    img.src = p.photo;
    img.addEventListener('error', function () { if (img.parentNode) img.parentNode.replaceChild(placeholder(p), img); });
    return img;
  }

  /* ---------- Kartu ---------- */
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text) n.textContent = text;
    return n;
  }

  function card(p) {
    var li = el('li');
    var art = el('article', 'card sr');
    art.setAttribute('aria-labelledby', 'n-' + p.id);

    var ph = el('div', 'card__photo');
    ph.appendChild(photo(p));
    art.appendChild(ph);

    var body = el('div', 'card__body');
    var h = el('h3', 'card__name', p.name);
    h.id = 'n-' + p.id;
    body.appendChild(h);
    if (p.nickname) body.appendChild(el('p', 'card__nick', '“' + p.nickname + '”'));
    if (p.role) body.appendChild(el('p', 'card__role', p.role));
    if (p.expertise.length) body.appendChild(el('p', 'card__field', p.expertise.join(' · ')));
    if (p.bio) body.appendChild(el('p', 'card__bio', p.bio));

    var foot = el('div', 'card__foot');
    var soc = socialList(p);
    if (soc) foot.appendChild(soc);
    var more = el('button', 'more', 'Lihat profil');
    more.type = 'button';
    more.setAttribute('aria-label', 'Lihat profil ' + p.name);
    more.addEventListener('click', function () { openProfile(p, more); });
    foot.appendChild(more);
    body.appendChild(foot);

    art.appendChild(body);
    li.appendChild(art);
    return li;
  }

  /* ---------- Panel profil ---------- */
  var lastTrigger = null;
  function openProfile(p, trigger) {
    lastTrigger = trigger;
    var b = els.dialogBody;
    b.textContent = '';

    var pw = el('div', 'profile__photo');
    pw.appendChild(photo(p));
    b.appendChild(pw);

    var info = el('div', 'profile__info');
    if (p.role) info.appendChild(el('p', 'card__role', p.role));
    var h = el('h2', 'profile__name', p.name);
    h.id = 'profile-name';
    info.appendChild(h);
    if (p.nickname) info.appendChild(el('p', 'card__nick', '“' + p.nickname + '”'));
    info.appendChild(el('span', 'rule'));
    if (p.bio) info.appendChild(el('p', 'profile__bio', p.bio));
    if (p.expertise.length) {
      var ul = el('ul', 'profile__tags');
      p.expertise.forEach(function (x) { ul.appendChild(el('li', '', x)); });
      info.appendChild(ul);
    }
    var soc = socialList(p);
    if (soc) info.appendChild(soc);
    b.appendChild(info);

    if (typeof els.dialog.showModal === 'function') els.dialog.showModal();
    else els.dialog.setAttribute('open', '');
    document.body.style.overflow = 'hidden';
  }
  function closeProfile() {
    if (typeof els.dialog.close === 'function') els.dialog.close(); else els.dialog.removeAttribute('open');
  }
  els.dialogClose.addEventListener('click', closeProfile);
  els.dialog.addEventListener('click', function (e) { if (e.target === els.dialog) closeProfile(); }); // klik latar
  els.dialog.addEventListener('close', function () {
    document.body.style.overflow = '';
    if (lastTrigger && document.contains(lastTrigger)) lastTrigger.focus();
  });

  /* ---------- Reveal kartu saat masuk viewport ---------- */
  var io = null;
  if (!reduceMotion && 'IntersectionObserver' in window) {
    io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -6% 0px' });
    root.classList.add('sr-ready');
  }

  /* ---------- Render, pencarian, filter ---------- */
  var state = { q: '', cat: '' };

  function norm(s) { return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }

  function categories() {
    var set = {}, list = [];
    people.forEach(function (p) { p.expertise.forEach(function (x) { if (!set[x]) { set[x] = 1; list.push(x); } }); });
    var useRole = false;
    if (!list.length) {
      people.forEach(function (p) { if (p.role && !set[p.role]) { set[p.role] = 1; list.push(p.role); } });
      useRole = true;
    }
    return { list: list, byRole: useRole };
  }
  var cats = categories();

  function matches(p) {
    if (state.q) {
      var hay = norm(p.name + ' ' + p.nickname);
      if (hay.indexOf(norm(state.q)) === -1) return false;
    }
    if (state.cat) {
      if (cats.byRole ? p.role !== state.cat : p.expertise.indexOf(state.cat) === -1) return false;
    }
    return true;
  }

  function render() {
    var shown = people.filter(matches);
    els.grid.textContent = '';
    shown.forEach(function (p, i) {
      var li = card(p);
      var art = li.firstChild;
      art.style.setProperty('--d', Math.min(i, 8) * 70 + 'ms');
      els.grid.appendChild(li);
      if (io) io.observe(art);
    });
    els.noResult.hidden = shown.length > 0;
    els.status.textContent = 'Menampilkan ' + shown.length + ' dari ' + people.length + ' kontributor.';
  }

  function buildStats() {
    var items = [];
    items.push(['Total Kontributor', people.length]);
    var fields = {};
    people.forEach(function (p) { p.expertise.forEach(function (x) { fields[x] = 1; }); });
    var nf = Object.keys(fields).length;
    if (nf) items.push(['Bidang Kontribusi', nf]);
    var known = people.filter(function (p) { return p.active !== null; });
    if (known.length) items.push(['Anggota Aktif', known.filter(function (p) { return p.active; }).length]);
    items.forEach(function (it) {
      var d = el('div', 'stat');
      d.appendChild(el('dt', '', it[0]));
      d.appendChild(el('dd', '', String(it[1])));
      els.statsList.appendChild(d);
    });
    els.stats.hidden = false;
  }

  function buildFilters() {
    if (cats.list.length < 2) return;
    function chip(label, value) {
      var b = el('button', 'chip', label);
      b.type = 'button';
      b.setAttribute('aria-pressed', value === state.cat ? 'true' : 'false');
      b.addEventListener('click', function () {
        state.cat = value;
        Array.prototype.forEach.call(els.filters.children, function (c) { c.setAttribute('aria-pressed', c === b ? 'true' : 'false'); });
        render();
      });
      els.filters.appendChild(b);
    }
    chip('Semua', '');
    cats.list.forEach(function (c) { chip(c, c); });
    els.filters.hidden = false;
  }

  if (people.length) {
    els.empty.hidden = true;
    els.toolbar.hidden = false;
    buildStats();
    buildFilters();
    els.search.addEventListener('input', function () { state.q = els.search.value.trim(); render(); });
    render();
  } else {
    els.noResult.hidden = true;
  }
})();