/* ============ iOS 27.2 Simulator — media & content mini apps ============ */
(function () {
  const { esc, st, set, el, pad2, fmtDur, rng, seedFrom, toast, shell, nav, MINI } = window.MA;
  const D = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return d; };

  /* ================= PHOTOS ================= */
  MINI.photos = (() => {
    let cleanup = null;
    const key = 'photo_data';
    const HUES = [ '#ff9f0a,#ff375f', '#5e5ce6,#0a84ff', '#34c759,#0a84ff', '#ff2d55,#af52de', '#0a84ff,#00c7b8', '#ffcc00,#ff9f0a', '#af52de,#0a84ff', '#30b0c7,#5e5ce6' ];
    function photos() {
      let p = st(key, null);
      if (!p) {
        p = [];
        for (let i = 0; i < 24; i++) {
          p.push({ id: 'p' + i, g: `linear-gradient(${120 + i * 15}deg, ${HUES[i % HUES.length].split(',').join(',')})`, fav: i % 7 === 0, d: D(-(i % 12)).toISOString() });
        }
        set(key, p);
      }
      return p;
    }
    const views = {};
    let idx = 0;
    views.albums = {
      title: 'Photos',
      html() {
        const p = photos();
        const favs = p.filter((x) => x.fav).length;
        return `
          <div class="ms-sect">Albums</div>
          <button class="ms-row ms-nav-row" data-al="all"><span class="file-ico">🏞️</span><span class="ms-label">Recents</span><span class="ms-value">${p.length}</span><span class="chev">›</span></button>
          <button class="ms-row ms-nav-row" data-al="fav"><span class="file-ico">❤️</span><span class="ms-label">Favorites</span><span class="ms-value">${favs}</span><span class="chev">›</span></button>
          <div class="ms-sect">Memories</div>
          <div class="mem-row">${p.slice(0, 6).map((x, i) => `<span class="mem-thumb" style="background:${x.g}" data-mem="${i}"></span>`).join('')}</div>`;
      },
      wire(body, arg, n) {
        body.querySelectorAll('[data-al]').forEach((b) => b.addEventListener('click', () => n.go('grid', b.dataset.al)));
        body.querySelectorAll('[data-mem]').forEach((b) => b.addEventListener('click', () => { idx = Number(b.dataset.mem); n.go('view'); }));
      },
    };
    views.grid = {
      title: 'Recents',
      html(al) {
        const p = al === 'fav' ? photos().map((x, i) => ({ x, i })).filter(({ x }) => x.fav) : photos().map((x, i) => ({ x, i }));
        return `<div class="ph-grid">${p.map(({ x, i }) => `
          <button class="ph-cell" data-i="${i}" style="background:${x.g}">${x.fav ? '<span class="ph-fav">❤️</span>' : ''}</button>`).join('')}</div>`;
      },
      wire(body, al, n) {
        body.querySelectorAll('[data-i]').forEach((b) => b.addEventListener('click', () => { idx = Number(b.dataset.i); n.go('view'); }));
      },
    };
    views.view = {
      title: 'Photo',
      html() {
        const p = photos(); const x = p[idx] || p[0];
        return `
          <div class="ph-view" style="background:${x.g}">
            <div class="ph-view-bar">
              <button class="ph-vbtn" data-nav="-1">‹</button>
              <span>${new Date(x.d).toLocaleDateString()}</span>
              <button class="ph-vbtn" data-nav="1">›</button>
            </div>
          </div>
          <div class="ph-tools">
            <button class="ph-tool ${x.fav ? 'on' : ''}" data-fav="1">${x.fav ? '❤️ Unlike' : '🤍 Favorite'}</button>
            <button class="ph-tool" data-del="1">🗑 Delete</button>
            <button class="ph-tool" data-share="1">↗ Share</button>
          </div>`;
      },
      wire(body, arg, n) {
        body.querySelectorAll('[data-nav]').forEach((b) => b.addEventListener('click', () => {
          const p = photos(); idx = (idx + Number(b.dataset.nav) + p.length) % p.length; n.refresh();
        }));
        body.querySelector('[data-fav]').addEventListener('click', () => {
          const p = photos(); p[idx].fav = !p[idx].fav; set(key, p); n.refresh();
        });
        body.querySelector('[data-del]').addEventListener('click', () => {
          const p = photos(); p.splice(idx, 1); set(key, p); idx = Math.max(0, idx - 1); toast('Photo deleted'); n.back();
        });
        body.querySelector('[data-share]').addEventListener('click', () => toast('Share sheet (simulated)'));
      },
    };
    return {
      mount(root) {
        root.innerHTML = '';
        const s = shell({ title: 'Photos' });
        root.appendChild(s);
        nav(s, views, 'albums');
      },
      unmount() { if (cleanup) cleanup(); cleanup = null; },
    };
  })();

  /* ================= CAMERA ================= */
  MINI.camera = (() => {
    let cleanup = null;
    let mode = 'PHOTO', facing = 'back', zoom = 1, rec = 0, recIv = null;
    const SCENES = ['linear-gradient(160deg,#0f2027,#2c5364 55%,#203a43)', 'linear-gradient(160deg,#3a1c71,#d76d77 60%,#ffaf7b)', 'linear-gradient(160deg,#134e5e,#71b280)'];
    let scene = 0;
    const views = {};
    views.main = {
      title: 'Camera',
      html() {
        return `
          <div class="cam-frame" style="background:${SCENES[scene]}">
            <div class="cam-gridlines"></div>
            <div class="cam-flash" id="camFlash"></div>
            <div class="cam-top"><span>${mode === 'VIDEO' ? (rec ? `● REC ${pad2(Math.floor(rec / 60))}:${pad2(rec % 60)}` : '00:00') : ''}</span></div>
            <div class="cam-focus" id="camFocus" hidden></div>
            <div class="cam-zoom"><button data-z="0.5" class="${zoom === 0.5 ? 'sel' : ''}">.5×</button><button data-z="1" class="${zoom === 1 ? 'sel' : ''}">1×</button><button data-z="2" class="${zoom === 2 ? 'sel' : ''}">2×</button></div>
            <div class="cam-thumb" id="camThumb"></div>
          </div>
          <div class="cam-modes">${['PHOTO', 'VIDEO', 'PORTRAIT'].map((m) => `<button data-mode="${m}" class="${mode === m ? 'sel' : ''}">${m}</button>`).join('')}</div>
          <div class="cam-controls">
            <button class="cam-flip" data-flip="1">🔄</button>
            <button class="cam-shutter ${mode === 'VIDEO' ? 'video' : ''} ${rec ? 'recording' : ''}" data-shot="1"></button>
            <button class="cam-last" data-last="1"></button>
          </div>`;
      },
      wire(body, arg, n) {
        body.querySelectorAll('[data-mode]').forEach((b) => b.addEventListener('click', () => { mode = b.dataset.mode; n.refresh(); }));
        body.querySelectorAll('[data-z]').forEach((b) => b.addEventListener('click', () => { zoom = Number(b.dataset.z); n.refresh(); }));
        body.querySelector('[data-flip]').addEventListener('click', () => { scene = (scene + 1) % SCENES.length; facing = facing === 'back' ? 'front' : 'back'; n.refresh(); });
        body.querySelector('.cam-frame').addEventListener('click', (e) => {
          const f = body.querySelector('#camFocus');
          const r = e.currentTarget.getBoundingClientRect();
          f.style.left = ((e.clientX - r.left) / r.width * 100) + '%';
          f.style.top = ((e.clientY - r.top) / r.height * 100) + '%';
          f.hidden = false; clearTimeout(f._t); f._t = setTimeout(() => (f.hidden = true), 700);
        });
        body.querySelector('[data-last]').addEventListener('click', () => toast('Last photo — open Photos app'));
        body.querySelector('[data-shot]').addEventListener('click', () => {
          if (mode === 'VIDEO') {
            if (!rec) {
              rec = 1; recIv = setInterval(() => { rec++; const t = body.querySelector('.cam-top span'); if (t) t.textContent = `● REC ${pad2(Math.floor(rec / 60))}:${pad2(rec % 60)}`; }, 1000);
              cleanup = () => { clearInterval(recIv); rec = 0; };
              n.refresh();
            } else {
              clearInterval(recIv); recIv = null; rec = 0; cleanup = null;
              toast('Video saved to Photos'); n.refresh();
            }
            return;
          }
          const fl = body.querySelector('#camFlash');
          fl.classList.add('on'); setTimeout(() => fl.classList.remove('on'), 240);
          const p = st('photo_data', null) || [];
          p.unshift({ id: 'c' + Date.now(), g: SCENES[scene], fav: false, d: new Date().toISOString() });
          set('photo_data', p.slice(0, 60));
          const th = body.querySelector('#camThumb');
          th.style.background = SCENES[scene]; th.classList.add('pop'); setTimeout(() => th.classList.remove('pop'), 400);
          toast(mode === 'PORTRAIT' ? 'Portrait photo saved' : 'Photo saved to Photos');
        });
      },
    };
    return {
      mount(root) {
        root.innerHTML = '';
        rec = 0;
        const s = shell({ title: 'Camera', dark: true });
        root.appendChild(s);
        nav(s, views, 'main');
      },
      unmount() { if (recIv) clearInterval(recIv); recIv = null; rec = 0; if (cleanup) { cleanup(); cleanup = null; } },
    };
  })();

  /* ================= MUSIC ================= */
  MINI.music = (() => {
    let cleanup = null;
    const TRACKS = [
      { id: 't1', t: 'Glass Horizon', a: 'Sim Waves', dur: 214, g: 'linear-gradient(135deg,#111,#5e5ce6)' },
      { id: 't2', t: 'Aurora Drift', a: 'North Lights', dur: 187, g: 'linear-gradient(135deg,#0a84ff,#00c7b8)' },
      { id: 't3', t: 'Sodium Lamps', a: 'Night Ferry', dur: 243, g: 'linear-gradient(135deg,#ff9f0a,#ff375f)' },
      { id: 't4', t: 'Baltic Rain', a: 'Sim Waves', dur: 198, g: 'linear-gradient(135deg,#30b0c7,#5e5ce6)' },
      { id: 't5', t: 'Home Screen', a: 'The Icons', dur: 165, g: 'linear-gradient(135deg,#34c759,#0a84ff)' },
      { id: 't6', t: 'Update Night', a: '24C100', dur: 226, g: 'linear-gradient(135deg,#af52de,#ff2d55)' },
    ];
    let idx = 0, playing = false, pos = 0, iv = null, shuffle = false, repeat = false;
    const views = {};
    const tick = () => { pos++; if (pos >= TRACKS[idx].dur) { next(); } paint(); };
    function paint() {
      const b = document.getElementById('muProg'); if (b) b.style.width = (pos / TRACKS[idx].dur * 100) + '%';
      const t = document.getElementById('muPos'); if (t) t.textContent = fmtDur(pos);
      const pl = document.getElementById('muPlay'); if (pl) pl.textContent = playing ? '❚❚' : '▶';
    }
    function playPause() {
      playing = !playing;
      if (playing) { if (!iv) iv = setInterval(tick, 1000); }
      else { clearInterval(iv); iv = null; }
      paint();
    }
    function next() { idx = shuffle ? Math.floor(Math.random() * TRACKS.length) : (idx + 1) % TRACKS.length; pos = 0; paint(); refreshMeta(); }
    function prev() { if (pos > 3) { pos = 0; paint(); return; } idx = (idx - 1 + TRACKS.length) % TRACKS.length; pos = 0; paint(); refreshMeta(); }
    function refreshMeta() {
      const t = TRACKS[idx];
      const n = document.getElementById('muTitle'); if (n) n.textContent = t.t;
      const a = document.getElementById('muArtist'); if (a) a.textContent = t.a;
      const c = document.getElementById('muCover'); if (c) c.style.background = t.g;
      const d = document.getElementById('muDur'); if (d) d.textContent = fmtDur(t.dur);
      const b = document.getElementById('muProg'); if (b) b.style.width = '0%';
    }
    const views2 = {};
    views2.library = {
      title: 'Music',
      html() {
        return `
          <div class="mu-hero" style="background:${TRACKS[idx].g}">
            <b>${esc(TRACKS[idx].t)}</b><small>${esc(TRACKS[idx].a)}</small>
          </div>
          <div class="ms-sect">Library</div>
          ${['Recently Added', 'Playlists', 'Artists', 'Albums'].map((x) => `<div class="ms-row"><span class="ms-label">🎵 ${x}</span><span class="chev">›</span></div>`).join('')}
          <div class="ms-sect">Made for You</div>
          ${TRACKS.map((t, i) => `
            <button class="ms-row ms-nav-row" data-t="${i}">
              <span class="mu-mini" style="background:${t.g}"></span>
              <span class="ms-col"><b>${esc(t.t)}</b><small>${esc(t.a)} · ${fmtDur(t.dur)}</small></span>
              ${i === idx && playing ? '<span class="mu-eq">(eq)</span>' : ''}
            </button>`).join('')}`;
      },
      wire(body, arg, n) {
        body.querySelectorAll('[data-t]').forEach((b) => b.addEventListener('click', () => {
          idx = Number(b.dataset.t); pos = 0;
          if (!playing) playPause(); else { paint(); refreshMeta(); }
          n.go('now');
        }));
      },
    };
    views2.now = {
      title: 'Now Playing',
      html() {
        const t = TRACKS[idx];
        return `
          <div class="np-wrap">
            <div class="np-cover" id="muCover" style="background:${t.g}"></div>
            <div class="np-meta"><b id="muTitle">${esc(t.t)}</b><span id="muArtist">${esc(t.a)}</span></div>
            <div class="np-bar"><div class="np-track" id="muProg"></div></div>
            <div class="np-times"><span id="muPos">${fmtDur(pos)}</span><span id="muDur">${fmtDur(t.dur)}</span></div>
            <div class="np-controls">
              <button class="np-btn" data-s="shuffle" title="Shuffle">🔀</button>
              <button class="np-btn big" data-s="prev">⏮</button>
              <button class="np-btn play" id="muPlay" data-s="play">${playing ? '❚❚' : '▶'}</button>
              <button class="np-btn big" data-s="next">⏭</button>
              <button class="np-btn" data-s="repeat" title="Repeat">🔁</button>
            </div>
            <div class="np-toggles">
              <button class="ms-chip ${shuffle ? 'sel' : ''}" data-s="shuffle">Shuffle ${shuffle ? 'On' : 'Off'}</button>
              <button class="ms-chip ${repeat ? 'sel' : ''}" data-s="repeat">Repeat ${repeat ? 'On' : 'Off'}</button>
            </div>
          </div>`;
      },
      wire(body, arg, n) {
        body.querySelectorAll('[data-s]').forEach((b) => b.addEventListener('click', () => {
          const s = b.dataset.s;
          if (s === 'play') playPause();
          else if (s === 'next') next();
          else if (s === 'prev') prev();
          else if (s === 'shuffle') { shuffle = !shuffle; n.refresh(); }
          else if (s === 'repeat') { repeat = !repeat; n.refresh(); }
        }));
        body.querySelector('.np-track').parentElement.addEventListener('click', (e) => {
          const r = e.currentTarget.getBoundingClientRect();
          pos = Math.floor(((e.clientX - r.left) / r.width) * TRACKS[idx].dur);
          paint();
        });
      },
    };
    return {
      mount(root) {
        root.innerHTML = '';
        const s = shell({ title: 'Music', right: '<button class="ms-navbtn" id="muNow">▶</button>' });
        root.appendChild(s);
        const n = nav(s, views2, 'library');
        s.querySelector('#muNow').onclick = () => n.go('now');
        paint();
      },
      unmount() { if (iv) clearInterval(iv); iv = null; playing = false; if (cleanup) { cleanup(); cleanup = null; } },
    };
  })();

  /* ================= PODCASTS ================= */
  MINI.podcasts = (() => {
    let cleanup = null;
    const SHOWS = [
      { id: 's1', n: 'Design Details', c: '#5e5ce6', eps: [{ t: 'The glass interface', d: '42 min' }, { t: 'Icons that talk', d: '38 min' }] },
      { id: 's2', n: 'Orbit Physics', c: '#30b0c7', eps: [{ t: 'Why orbits wobble', d: '51 min' }, { t: 'Tides of Europa', d: '47 min' }] },
      { id: 's3', n: 'Kitchen Lab', c: '#ff9f0a', eps: [{ t: 'Bread chemistry', d: '33 min' }, { t: 'Salt & time', d: '29 min' }] },
    ];
    let playing = null, pos = 0, run = false, iv = null;
    const views = {};
    function player() {
      if (!playing) return '<div class="ms-empty">Nothing playing</div>';
      return `
        <div class="pc-player">
          <div class="pc-art" style="background:linear-gradient(160deg,${playing.c},${playing.c}aa)">${esc(playing.show)}</div>
          <b>${esc(playing.t)}</b><small>${esc(playing.show)}</small>
          <div class="np-bar"><div class="np-track" style="width:${Math.min(100, pos / 30)}%"></div></div>
          <div class="np-controls">
            <button class="np-btn big" data-p="back15">«15</button>
            <button class="np-btn play" data-p="toggle">${run ? '❚❚' : '▶'}</button>
            <button class="np-btn big" data-p="fwd30">30»</button>
          </div>
        </div>`;
    }
    views.main = {
      title: 'Podcasts',
      html() {
        return player() + `<div class="ms-sect">Shows</div>` + SHOWS.map((s) => `
          <button class="ms-row ms-nav-row" data-show="${s.id}">
            <span class="pc-art sm" style="background:linear-gradient(160deg,${s.c},${s.c}aa)"></span>
            <span class="ms-col"><b>${esc(s.n)}</b><small>${s.eps.length} episodes</small></span><span class="chev">›</span>
          </button>`).join('');
      },
      wire(body, arg, n) {
        body.querySelectorAll('[data-show]').forEach((b) => b.addEventListener('click', () => n.go('show', b.dataset.show)));
        body.querySelectorAll('[data-p]').forEach((b) => b.addEventListener('click', () => {
          const a = b.dataset.p;
          if (a === 'toggle') { run = !run; if (run && !iv) { iv = setInterval(() => { pos++; paintPlayer(); }, 1000); } else { clearInterval(iv); iv = null; } n.refresh(); }
          if (a === 'back15') { pos = Math.max(0, pos - 15); n.refresh(); }
          if (a === 'fwd30') { pos += 30; n.refresh(); }
        }));
      },
    };
    function paintPlayer() {
      const bar = document.querySelector('.pc-player .np-track');
      if (bar) bar.style.width = Math.min(100, (pos / 30) * 100) + '%';
    }
    views.show = {
      title: 'Show',
      html(id) {
        const s = SHOWS.find((x) => x.id === id);
        return `<div class="pc-hero" style="background:linear-gradient(160deg,${s.c},${s.c}aa)">${esc(s.n)}</div>
          <div class="ms-sect">Episodes</div>
          ${s.eps.map((e, i) => `
            <button class="ms-row ms-nav-row" data-ep="${i}">
              <span class="ms-col"><b>${esc(e.t)}</b><small>${esc(e.d)}</small></span>
              <span class="pc-play">▶</span>
            </button>`).join('')}`;
      },
      wire(body, id, n) {
        const s = SHOWS.find((x) => x.id === id);
        body.querySelectorAll('[data-ep]').forEach((b) => b.addEventListener('click', () => {
          const e = s.eps[Number(b.dataset.ep)];
          playing = { ...e, show: s.n, c: s.c }; pos = 0; run = true;
          if (iv) clearInterval(iv);
          iv = setInterval(() => { pos++; paintPlayer(); }, 1000);
          n.reset('main'); toast('Playing episode');
        }));
      },
    };
    return {
      mount(root) {
        root.innerHTML = '';
        const s = shell({ title: 'Podcasts' });
        root.appendChild(s);
        nav(s, views, 'main');
      },
      unmount() { if (iv) clearInterval(iv); iv = null; run = false; if (cleanup) { cleanup(); cleanup = null; } },
    };
  })();

  /* ================= TV ================= */
  MINI.tv = (() => {
    let cleanup = null;
    const SHOWS = [
      { id: 'v1', n: 'Sever the Cord', g: 'linear-gradient(160deg,#0a84ff,#5e5ce6)', d: 'A cable technician discovers the last analog signal in the city.', r: '2026 · Drama' },
      { id: 'v2', n: 'Dock Masters', g: 'linear-gradient(160deg,#34c759,#0a84ff)', d: 'Teams compete to build the most beautiful glass interface.', r: '2026 · Reality' },
      { id: 'v3', n: '24C100', g: 'linear-gradient(160deg,#111,#af52de)', d: 'Thriller: an OS update that knows too much.', r: '2025 · Sci-Fi' },
      { id: 'v4', n: 'Baltic Kitchen', g: 'linear-gradient(160deg,#ff9f0a,#ff375f)', d: 'Chefs from Gdańsk compete across the Baltic coast.', r: '2026 · Food' },
    ];
    let timer = null, prog = 0, playing = null;
    const views = {};
    views.main = {
      title: 'TV',
      html() {
        return `
          <div class="ms-sect">Up Next</div>
          <div class="tv-hero" style="background:${SHOWS[0].g}"><b>${esc(SHOWS[0].n)}</b><small>${esc(SHOWS[0].r)}</small><button class="ms-primary sm" data-open="${SHOWS[0].id}">▶ Play</button></div>
          <div class="ms-sect">Library</div>
          <div class="tv-grid">${SHOWS.map((s) => `
            <button class="tv-card" data-open="${s.id}" style="background:${s.g}"><b>${esc(s.n)}</b></button>`).join('')}</div>`;
      },
      wire(body, arg, n) {
        body.querySelectorAll('[data-open]').forEach((b) => b.addEventListener('click', () => n.go('detail', b.dataset.open)));
      },
    };
    views.detail = {
      title: 'Show',
      html(id) {
        const s = SHOWS.find((x) => x.id === id) || SHOWS[0];
        return `
          <div class="tv-poster" style="background:${s.g}"><button class="tv-playbtn" data-play="${s.id}">▶</button></div>
          <h3 class="tv-title">${esc(s.n)}</h3><small class="tv-meta">${esc(s.r)}</small>
          <p class="tv-desc">${esc(s.d)}</p>
          <div class="ms-sect">Episodes</div>
          ${['Pilot', 'Signal Loss', 'The Update'].map((e, i) => `
            <button class="ms-row ms-nav-row" data-play="${s.id}"><span class="ms-label">${i + 1}. ${e}</span><span class="pc-play">▶</span></button>`).join('')}`;
      },
      wire(body, id, n) {
        body.querySelectorAll('[data-play]').forEach((b) => b.addEventListener('click', () => { playing = id; prog = 0; n.go('player', id); }));
      },
    };
    views.player = {
      title: 'Now Playing',
      html(id) {
        const s = SHOWS.find((x) => x.id === id) || SHOWS[0];
        return `
          <div class="tv-stage" style="background:${s.g}">
            <div class="tv-stage-label">${esc(s.n)}</div>
            <div class="tv-stage-time">${fmtDur(prog)} / 45:00</div>
          </div>
          <div class="np-bar"><div class="np-track" style="width:${(prog / 2700) * 100}%"></div></div>
          <div class="np-controls">
            <button class="np-btn big" data-t="-15">«15</button>
            <button class="np-btn play" data-t="toggle">${timer ? '❚❚' : '▶'}</button>
            <button class="np-btn big" data-t="15">15»</button>
          </div>
          <p class="ms-note">Playing simulated stream — no account needed.</p>`;
      },
      wire(body, id, n) {
        body.querySelectorAll('[data-t]').forEach((b) => b.addEventListener('click', () => {
          const a = b.dataset.t;
          if (a === 'toggle') {
            if (timer) { clearInterval(timer); timer = null; }
            else timer = setInterval(() => { prog = Math.min(2700, prog + 1); const bar = body.querySelector('.np-track'); if (bar) bar.style.width = (prog / 2700) * 100 + '%'; const t = body.querySelector('.tv-stage-time'); if (t) t.textContent = `${fmtDur(prog)} / 45:00`; }, 1000);
            n.refresh();
          } else { prog = Math.max(0, prog + Number(a)); n.refresh(); }
        }));
      },
    };
    return {
      mount(root) {
        root.innerHTML = '';
        const s = shell({ title: 'TV' });
        root.appendChild(s);
        nav(s, views, 'main');
      },
      unmount() { if (timer) clearInterval(timer); timer = null; if (cleanup) { cleanup(); cleanup = null; } },
    };
  })();

  /* ================= VOICE MEMOS ================= */
  MINI.voicememos = (() => {
    let cleanup = null;
    const key = 'vm_data';
    function memos() {
      let m = st(key, null);
      if (!m) { m = [{ id: 'm1', n: 'Grocery list', d: 34 }, { id: 'm2', n: 'Song idea', d: 12 }]; set(key, m); }
      return m;
    }
    let rec = false, recT = 0, recIv = null, playIv = null;
    const views = {};
    views.main = {
      title: 'Voice Memos',
      html() {
        return `
          <div class="vm-rec ${rec ? 'on' : ''}">
            <div class="vm-wave">${Array.from({ length: 22 }, (_, i) => `<i style="animation-delay:${i * 40}ms"></i>`).join('')}</div>
            <div class="vm-time">${pad2(Math.floor(recT / 60))}:${pad2(recT % 60)}</div>
            <button class="vm-btn" data-rec="1">${rec ? '■' : '●'}</button>
            <small>${rec ? 'Recording… tap to stop' : 'Tap to record'}</small>
          </div>
          <div class="ms-sect">All Memos</div>
          ${memos().map((m) => `
            <div class="ms-row">
              <button class="vm-play" data-play="${m.id}">▶</button>
              <span class="ms-col"><b>${esc(m.n)}</b><small>${fmtDur(m.d)}</small></span>
              <button class="rem-del" data-del="${m.id}">✕</button>
            </div>
            <div class="vm-prog" data-bar="${m.id}"><i style="width:0%"></i></div>`).join('') || '<div class="ms-empty">No memos</div>'}`;
      },
      wire(body, arg, n) {
        body.querySelector('[data-rec]').addEventListener('click', () => {
          if (!rec) {
            rec = true; recT = 0;
            recIv = setInterval(() => { recT++; const t = body.querySelector('.vm-time'); if (t) t.textContent = `${pad2(Math.floor(recT / 60))}:${pad2(recT % 60)}`; }, 1000);
            n.refresh();
          } else {
            clearInterval(recIv); recIv = null; rec = false;
            const m = memos();
            m.unshift({ id: window.MA.uid(), n: `Recording ${m.length + 1}`, d: Math.max(1, recT) });
            set(key, m); recT = 0; toast('Memo saved'); n.refresh();
          }
        });
        body.querySelectorAll('[data-play]').forEach((b) => b.addEventListener('click', () => {
          const m = memos().find((x) => x.id === b.dataset.play);
          const bar = body.querySelector(`[data-bar="${m.id}"] i`);
          let p = 0;
          if (playIv) clearInterval(playIv);
          playIv = setInterval(() => {
            p += 4; if (bar) bar.style.width = Math.min(100, p) + '%';
            if (p >= 100) { clearInterval(playIv); playIv = null; if (bar) bar.style.width = '0%'; }
          }, Math.max(60, (m.d * 1000) / 25));
        }));
        body.querySelectorAll('[data-del]').forEach((b) => b.addEventListener('click', () => {
          set(key, memos().filter((x) => x.id !== b.dataset.del)); n.refresh();
        }));
      },
    };
    return {
      mount(root) {
        root.innerHTML = '';
        rec = false;
        const s = shell({ title: 'Voice Memos' });
        root.appendChild(s);
        nav(s, views, 'main');
      },
      unmount() { if (recIv) clearInterval(recIv); if (playIv) clearInterval(playIv); recIv = playIv = null; rec = false; if (cleanup) { cleanup(); cleanup = null; } },
    };
  })();

  /* ================= BOOKS ================= */
  MINI.books = (() => {
    let cleanup = null;
    const LIB = [
      { id: 'b1', t: 'The Open Sea', a: 'A. Marek', g: 'linear-gradient(160deg,#0a84ff,#00c7b8)', ch: ['Chapter 1\n\nThe lighthouse keeper counted the ships the way other men count sheep — one by one, until the fog swallowed the horizon.', 'Chapter 2\n\nBy morning the glass of the lamp was salted, and the sea had changed its mind about the weather.'] },
      { id: 'b2', t: 'Glass & Light', a: 'V. Refract', g: 'linear-gradient(160deg,#5e5ce6,#0a84ff)', ch: ['Chapter 1\n\nReal glass bends light three times: once entering, once inside, once leaving. Flat glassmorphism bends none — that is the difference.', 'Chapter 2\n\nA dock made of optical glass shows you the world behind it, softened but not erased.'] },
      { id: 'b3', t: '27.2', a: 'C. Update', g: 'linear-gradient(160deg,#111,#af52de)', ch: ['Chapter 1\n\nAt 3:41 the download began. 4.81 GB of promises, one progress bar at a time.', 'Chapter 2\n\nVerifying… the phone whispered, and the start screen bloomed like a wallpaper sunrise.'] },
      { id: 'b4', t: 'Baltic Tales', a: 'J. Coast', g: 'linear-gradient(160deg,#30b0c7,#34c759)', ch: ['Chapter 1\n\nGdańsk smells of amber and rain in equal measure, and both are traded on the same street.', 'Chapter 2\n\nThe crane stood for four hundred years, lifting ships and stories in equal measure.'] },
      { id: 'b5', t: 'Quiet Circuits', a: 'M. Volt', g: 'linear-gradient(160deg,#ff9f0a,#ff375f)', ch: ['Chapter 1\n\nBetween the transistors there is a silence engineers call steady state. It hums if you listen right.', 'Chapter 2\n\nCurrent takes the path of least resistance — and so does attention.'] },
      { id: 'b6', t: 'Home Screen', a: 'D. Icon', g: 'linear-gradient(160deg,#34c759,#0a84ff)', ch: ['Chapter 1\n\nThirty-one icons waited on two pages, and each promised a different world behind a rounded square.', 'Chapter 2\n\nThe dock at the bottom was made of glass, and the glass remembered every finger.'] },
    ];
    let book = null, ch = 0, size = 16;
    const views = {};
    views.shelf = {
      title: 'Books',
      html() {
        return `<div class="ms-sect">My Library</div>
          <div class="bk-shelf">${LIB.map((b) => `
            <button class="bk-cover" data-b="${b.id}" style="background:${b.g}"><b>${esc(b.t)}</b><small>${esc(b.a)}</small></button>`).join('')}</div>`;
      },
      wire(body, arg, n) {
        body.querySelectorAll('[data-b]').forEach((b) => b.addEventListener('click', () => { book = LIB.find((x) => x.id === b.dataset.b); ch = 0; n.go('read'); }));
      },
    };
    views.read = {
      title: 'Reading',
      html() {
        return `
          <div class="bk-tools">
            <button class="ms-chip" data-fs="-1">A−</button>
            <span class="ms-value">${ch + 1} / ${book.ch.length}</span>
            <button class="ms-chip" data-fs="1">A＋</button>
          </div>
          <div class="bk-page" style="font-size:${size}px">${esc(book.ch[ch]).replace(/\n/g, '<br><br>')}</div>
          <div class="bk-nav">
            <button class="ms-chip" data-c="-1" ${ch === 0 ? 'disabled' : ''}>‹ Prev</button>
            <button class="ms-chip" data-c="1" ${ch === book.ch.length - 1 ? 'disabled' : ''}>Next ›</button>
          </div>`;
      },
      wire(body, arg, n) {
        body.querySelectorAll('[data-fs]').forEach((b) => b.addEventListener('click', () => { size = Math.max(13, Math.min(22, size + Number(b.dataset.fs))); n.refresh(); }));
        body.querySelectorAll('[data-c]').forEach((b) => b.addEventListener('click', () => { ch = Math.max(0, Math.min(book.ch.length - 1, ch + Number(b.dataset.c))); n.refresh(); }));
      },
    };
    return {
      mount(root) {
        root.innerHTML = '';
        const s = shell({ title: 'Books' });
        root.appendChild(s);
        nav(s, views, 'shelf');
      },
      unmount() { if (cleanup) cleanup(); cleanup = null; },
    };
  })();

  /* ================= NEWS ================= */
  MINI.news = (() => {
    let cleanup = null;
    const ART = [
      { c: 'For You', t: 'iOS 27.2 simulator adds a real glass dock', s: 'Sim Daily', d: '08 Dec', b: 'The free browser-based iPhone simulator shipped its biggest update yet: all 31 apps now work, including a full App Store experience.\n\n"The dock uses layered refraction instead of flat glassmorphism," the release notes read. Users can now swipe between two Home Screen pages and create their own Apple Account — no account is pre-made.' },
      { c: 'For You', t: 'Gdańsk amber fair opens this weekend', s: 'Baltic Post', d: '07 Dec', b: 'Hundreds of vendors will gather along the waterfront for the annual amber fair, with workshops on polishing, setting and identifying natural inclusions.' },
      { c: 'World', t: 'Cities test glass bus shelters', s: 'Global Wire', d: '07 Dec', b: 'Pilot programs in five capitals are testing smart shelters with heated glass and real-time arrival panels powered by solar cells.' },
      { c: 'Tech', t: 'Backdrop-filter: the honest benchmark', s: 'Render Weekly', d: '06 Dec', b: 'New measurements show that stacking blur, saturation and contrast outperforms a single blur pass by 38% in perceived depth — proof that real glass is more than one filter.' },
      { c: 'Tech', t: 'Calculator app turns five, adds nothing', s: 'Sim Daily', d: '05 Dec', b: 'To celebrate its fifth birthday, the Calculator added no features at all — but it still handles 7×8 correctly, which is more than can be said for some.' },
      { c: 'Sports', t: 'Local team wins on last-second kick', s: 'Stadium', d: '06 Dec', b: 'A 48-yard field goal as time expired sealed a 24–21 victory in front of a roaring home crowd.' },
      { c: 'Sports', t: 'Marathon course record falls in Gdańsk', s: 'Stadium', d: '05 Dec', b: 'Perfect wind along the waterfront helped the defending champion shave 41 seconds off the course record.' },
    ];
    const CATS = ['For You', 'World', 'Tech', 'Sports'];
    let cat = 'For You';
    const views = {};
    views.main = {
      title: 'News',
      html() {
        const list = ART.filter((a) => cat === 'For You' || a.c === cat);
        return `
          <div class="nw-cats">${CATS.map((c) => `<button class="ms-chip ${c === cat ? 'sel' : ''}" data-cat="${c}">${c}</button>`).join('')}</div>
          ${list.map((a, i) => `
            <button class="nw-card" data-i="${ART.indexOf(a)}">
              <b>${esc(a.t)}</b>
              <small>${esc(a.s)} · ${esc(a.d)}</small>
            </button>`).join('')}`;
      },
      wire(body, arg, n) {
        body.querySelectorAll('[data-cat]').forEach((b) => b.addEventListener('click', () => { cat = b.dataset.cat; n.refresh(); }));
        body.querySelectorAll('[data-i]').forEach((b) => b.addEventListener('click', () => n.go('article', Number(b.dataset.i))));
      },
    };
    views.article = {
      title: 'Article',
      html(i) {
        const a = ART[i];
        return `
          <div class="nw-hero" style="background:linear-gradient(135deg,#0a84ff,#5e5ce6)"></div>
          <h3 class="nw-title">${esc(a.t)}</h3>
          <small class="nw-by">${esc(a.s)} · ${esc(a.d)}</small>
          <p class="nw-body">${esc(a.b).replace(/\n\n/g, '</p><p>')}</p>
          <button class="ms-addbtn" data-share="1">↗ Share</button>`;
      },
      wire(body) {
        body.querySelector('[data-share]').addEventListener('click', () => toast('Share sheet (simulated)'));
      },
    };
    return {
      mount(root) {
        root.innerHTML = '';
        const s = shell({ title: 'News' });
        root.appendChild(s);
        nav(s, views, 'main');
      },
      unmount() { if (cleanup) cleanup(); cleanup = null; },
    };
  })();

  /* ================= MAPS ================= */
  MINI.maps = (() => {
    let cleanup = null;
    const PLACES = [
      { n: 'Gdańsk Old Town', x: 52, y: 44, d: 'Historic heart of the city — amber shops and the crane.' },
      { n: 'Wrzeszcz', x: 38, y: 30, d: 'District of cafés and the technical university.' },
      { n: 'Sopot Pier', x: 62, y: 60, d: 'Longest wooden pier on the Baltic coast.' },
      { n: 'Warsaw', x: 24, y: 70, d: 'Capital city, 3 hours south.' },
      { n: 'Malbork Castle', x: 74, y: 26, d: 'Largest brick castle in the world.' },
    ];
    let sel = 0, zoom = 1, q = '';
    const views = {};
    views.main = {
      title: 'Maps',
      html() {
        const list = PLACES.filter((p) => !q || p.n.toLowerCase().includes(q.toLowerCase()));
        const p = PLACES[sel];
        return `
          <div class="mp-search"><input id="mpQ" placeholder="Search Maps" value="${esc(q)}"></div>
          <div class="mp-canvas" style="transform:scale(${zoom})">
            <svg viewBox="0 0 100 100" class="mp-svg">
              <rect width="100" height="100" fill="#e8f0e4"/>
              <path d="M0 78 Q30 70 55 82 T100 76 L100 100 L0 100 Z" fill="#aad3df"/>
              <path d="M0 20 L100 34" stroke="#fff" stroke-width="3" fill="none"/>
              <path d="M10 0 L36 100" stroke="#fff" stroke-width="2.4" fill="none"/>
              <path d="M70 0 L58 100" stroke="#ffe9a8" stroke-width="3.4" fill="none"/>
              <path d="M0 55 L100 48" stroke="#fff" stroke-width="2" fill="none"/>
              <circle cx="20" cy="14" r="7" fill="#cde8c8"/><circle cx="84" cy="58" r="9" fill="#cde8c8"/>
              <rect x="40" y="36" width="18" height="14" fill="#dcdcdc"/>
              ${PLACES.map((pl, i) => `
                <g class="mp-pin ${i === sel ? 'sel' : ''}" data-p="${i}">
                  <path d="M${pl.x} ${pl.y - 1} c-2.4 -3.4 -4 -5.4 -4 -7.6 a4 4 0 1 1 8 0 c0 2.2 -1.6 4.2 -4 7.6 z" fill="${i === sel ? '#ff3b30' : '#0a84ff'}"/>
                  <circle cx="${pl.x}" cy="${pl.y - 8.6}" r="1.5" fill="#fff"/>
                </g>`).join('')}
            </svg>
            <div class="mp-zoom"><button data-z="1">＋</button><button data-z="-1">－</button></div>
          </div>
          <div class="mp-card">
            <b>${esc(p.n)}</b><p>${esc(p.d)}</p>
            <div class="mp-card-btns">
              <button class="ms-primary sm" data-dir="1">Directions</button>
              <button class="ms-chip" data-share="1">Share</button>
            </div>
          </div>
          ${q ? `<div class="ms-sect">Results</div>${list.map((pl) => `<button class="ms-row ms-nav-row" data-go="${PLACES.indexOf(pl)}"><span class="ms-label">${esc(pl.n)}</span><span class="chev">›</span></button>`).join('') || '<div class="ms-empty">No results</div>'}` : ''}`;
      },
      wire(body, arg, n) {
        body.querySelector('#mpQ').addEventListener('input', (e) => { q = e.target.value; n.refresh(); body.querySelector('#mpQ').focus(); });
        body.querySelectorAll('[data-p]').forEach((g) => g.addEventListener('click', () => { sel = Number(g.dataset.p); n.refresh(); }));
        body.querySelectorAll('[data-go]').forEach((b) => b.addEventListener('click', () => { sel = Number(b.dataset.go); q = ''; n.refresh(); }));
        body.querySelectorAll('.mp-zoom button').forEach((b) => b.addEventListener('click', () => { zoom = Math.max(1, Math.min(2.2, zoom + 0.3 * Number(b.dataset.z))); n.refresh(); }));
        body.querySelector('[data-dir]').addEventListener('click', () => toast(`Directions to ${PLACES[sel].n} (simulated)`));
        body.querySelector('[data-share]').addEventListener('click', () => toast('Place shared'));
      },
    };
    return {
      mount(root) {
        root.innerHTML = '';
        const s = shell({ title: 'Maps' });
        root.appendChild(s);
        nav(s, views, 'main');
      },
      unmount() { if (cleanup) cleanup(); cleanup = null; },
    };
  })();
})();
