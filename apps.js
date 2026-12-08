/* ============ iOS 27.2 Simulator — extra apps (App Store, Calculator, previews) ============ */
(function () {
  const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  /* ---------- preview screen for apps without a full build ---------- */
  const AppPlaceholder = {
    mount(el, app) {
      el.innerHTML = `
        <div class="mini-app">
          <div class="ma-glyph">${window.APP_ICONS[app.id] || ''}</div>
          <h2>${esc(app.label)}</h2>
          <p><b>${esc(app.label)}</b> is installed on the Home Screen, but its full experience is not part of this simulator build yet.
          <br><br>Try the fully interactive apps: <b>Safari</b>, <b>Settings</b>, <b>App Store</b> and <b>Calculator</b>.</p>
          <button class="ma-home">Back to Start Screen</button>
        </div>`;
      el.querySelector('.ma-home').addEventListener('click', () => {
        const hi = document.getElementById('homeIndicator');
        if (hi) hi.click();
      });
    },
    unmount() {},
  };

  /* ---------- App Store (mock) ---------- */
  const AS_TABS = [
    {
      id: 'today', label: 'Today', content: () => `
        <div class="as-hero" style="background:linear-gradient(135deg,#0ba3ff,#5856d6)">
          <div class="as-hero-kicker">NOW TRENDING</div>
          <div class="as-hero-title">Simulator Pro</div>
          <div class="as-hero-sub">Everything your iPhone can do — in a browser tab.</div>
        </div>
        <div class="as-hero" style="background:linear-gradient(135deg,#34c759,#0a84ff)">
          <div class="as-hero-kicker">EDITOR’S CHOICE</div>
          <div class="as-hero-title">Glass Dock Studio</div>
          <div class="as-hero-sub">Design your own home screen dock with real optical glass.</div>
        </div>`,
    },
    {
      id: 'games', label: 'Games', content: () => asList([
        ['Sky Runners', 'Arcade', 'Adventure', '#ff9f0a'],
        ['Pixel Quest', 'Games', 'Puzzle', '#af52de'],
        ['Turbo Kart', 'Games', 'Racing', '#ff375f'],
        ['Dungeon Deli', 'Arcade', 'RPG', '#34c759'],
      ]),
    },
    {
      id: 'apps', label: 'Apps', content: () => asList([
        ['Focus Flow', 'Productivity', 'To-do & habits', '#0a84ff'],
        ['Lens Lab', 'Photo & Video', 'Filters', '#ff2d55'],
        ['Meal Mate', 'Food & Drink', 'Recipes', '#ff9500'],
        ['Deep Sleep', 'Health & Fitness', 'Sounds', '#5856d6'],
      ]),
    },
    {
      id: 'arcade', label: 'Arcade', content: () => `
        <div class="as-hero" style="background:linear-gradient(135deg,#111,#3a3a3c)">
          <div class="as-hero-kicker">ARCADE</div>
          <div class="as-hero-title">Play 200+ new games</div>
          <div class="as-hero-sub">No ads. No in-app purchases. One subscription.</div>
        </div>
        ${asList([
          ['Balatro+ (Preview)', 'Arcade', 'Cards', '#34c759'],
          ['Oceanic', 'Arcade', 'Exploration', '#0a84ff'],
        ])}`,
    },
    {
      id: 'search', label: 'Search', content: () => `
        <div class="as-search"><input placeholder="Games, Apps, Stories and More" enterkeyhint="search"></div>
        <div class="as-gheader">TRENDING SEARCHES</div>
        ${['weather', 'calculator', 'photo editor', 'focus timer', 'glass dock'].map((t) => `
          <div class="as-row"><span class="s-label">${esc(t)}</span><span class="s-value">Suggested</span></div>`).join('')}`,
    },
  ];

  function asList(items) {
    return `<div class="as-list">${items.map(([name, cat, sub, color]) => `
      <div class="as-item">
        <span class="as-item-icon" style="background:linear-gradient(180deg,${color},${color}bb)">${esc(name[0])}</span>
        <span class="as-item-info"><b>${esc(name)}</b><small>${esc(cat)} · ${esc(sub)}</small></span>
        <button class="as-get" data-app="${esc(name)}">GET</button>
      </div>`).join('')}</div>`;
  }

  const AppStoreApp = {
    mount(el) {
      el.innerHTML = `
        <div class="appstore-app">
          <div class="as-scroll">
            <h1 class="as-title">App Store</h1>
            <div class="as-content" id="asContent"></div>
          </div>
          <div class="as-tabs">
            ${AS_TABS.map((t, i) => `<button class="as-tab${i === 0 ? ' sel' : ''}" data-tab="${t.id}">
              <span class="as-tab-ico">${tabIcon(t.id)}</span><span>${esc(t.label)}</span></button>`).join('')}
          </div>
        </div>`;
      const content = el.querySelector('#asContent');
      const render = (id) => {
        const tab = AS_TABS.find((t) => t.id === id) || AS_TABS[0];
        content.innerHTML = tab.content();
        content.querySelectorAll('.as-get').forEach((b) =>
          b.addEventListener('click', () => {
            b.textContent = 'OPEN';
            b.classList.add('open');
            window.UI.toast(`“${b.dataset.app}” installed (simulated)`);
          })
        );
        const search = content.querySelector('.as-search input');
        if (search) search.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' && search.value.trim()) window.UI.toast(`Results for “${search.value.trim()}” (simulated)`);
        });
        el.querySelector('.as-scroll').scrollTop = 0;
      };
      el.querySelectorAll('.as-tab').forEach((b) =>
        b.addEventListener('click', () => {
          el.querySelectorAll('.as-tab').forEach((x) => x.classList.remove('sel'));
          b.classList.add('sel');
          render(b.dataset.tab);
        })
      );
      render('today');
    },
    unmount() {},
  };

  function tabIcon(id) {
    const p = {
      today: '<rect x="4" y="5" width="16" height="15" rx="3"/><path d="M8 3v4M16 3v4M4 10h16" stroke-width="1.8" fill="none"/>',
      games: '<path d="M7 9h10a5 5 0 0 1 5 5.5A3.5 3.5 0 0 1 18.5 18c-1.4 0-2.2-.8-3.5-.8S13 18 11.5 18 9.3 17.2 8 18a3.5 3.5 0 0 1-3.5-3.5A5 5 0 0 1 7 9z"/><path d="M8.5 12.5v3M7 14h3M15.5 13h.01M17.5 15h.01"/>',
      apps: '<rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="4" width="7" height="7" rx="2"/><rect x="4" y="13" width="7" height="7" rx="2"/><rect x="13" y="13" width="7" height="7" rx="2"/>',
      arcade: '<path d="M8 4h8l-1.5 16h-5z"/><path d="M6 9h12M9 20h6"/>',
      search: '<circle cx="11" cy="11" r="6.5" fill="none"/><path d="M16 16l4.5 4.5"/>',
    }[id];
    return `<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" stroke="currentColor" stroke-width="1.6" stroke-linecap="round">${p}</svg>`;
  }

  /* ---------- Calculator (functional) ---------- */
  const CalculatorApp = {
    mount(el) {
      const keys = [
        ['AC', 'fn'], ['±', 'fn'], ['%', 'fn'], ['÷', 'op'],
        ['7', ''], ['8', ''], ['9', ''], ['×', 'op'],
        ['4', ''], ['5', ''], ['6', ''], ['−', 'op'],
        ['1', ''], ['2', ''], ['3', ''], ['+', 'op'],
        ['0', 'zero'], ['.', ''], ['=', 'op'],
      ];
      el.innerHTML = `
        <div class="calc-app">
          <div class="calc-display" id="calcDisp">0</div>
          <div class="calc-pad">
            ${keys.map(([k, cls]) => `<button class="calc-btn ${cls === 'zero' ? 'zero' : ''} ${cls === 'fn' ? 'fn' : ''} ${cls === 'op' ? 'op' : ''} ${cls === 'op' && ['÷', '×', '−', '+'].includes(k) ? 'op-avail' : ''}" data-k="${k}">${k}</button>`).join('')}
          </div>
        </div>`;

      const disp = el.querySelector('#calcDisp');
      let acc = null, op = null, cur = '0', fresh = true;

      const fmt = (v) => {
        if (v === 'Error') return v;
        const n = parseFloat(v);
        if (!isFinite(n)) return 'Error';
        let s = String(v);
        if (s.replace(/[^0-9]/g, '').length > 9) s = String(Number(n.toPrecision(9)));
        return s.length > 12 ? Number(n).toExponential(4) : s;
      };
      const show = () => {
        disp.textContent = fmt(cur);
        disp.classList.toggle('small', disp.textContent.length > 8);
        el.querySelectorAll('.calc-btn.op').forEach((b) => b.classList.toggle('active', b.dataset.k === op && fresh));
      };
      const apply = (a, b, o) => {
        if (o === '+') return a + b;
        if (o === '−') return a - b;
        if (o === '×') return a * b;
        if (o === '÷') return b === 0 ? NaN : a / b;
        return b;
      };

      el.querySelectorAll('.calc-btn').forEach((b) =>
        b.addEventListener('click', () => {
          const k = b.dataset.k;
          if (cur === 'Error' && k !== 'AC') { acc = null; op = null; cur = '0'; fresh = true; }
          if (/^[0-9]$/.test(k)) {
            if (fresh) { cur = k; fresh = false; }
            else if (cur.replace(/[^0-9]/g, '').length < 9) cur = cur === '0' ? k : cur + k;
          } else if (k === '.') {
            if (fresh) { cur = '0.'; fresh = false; }
            else if (!cur.includes('.')) cur += '.';
          } else if (k === 'AC') {
            acc = null; op = null; cur = '0'; fresh = true;
          } else if (k === '±') {
            if (cur !== '0' && cur !== 'Error') cur = cur.startsWith('-') ? cur.slice(1) : '-' + cur;
          } else if (k === '%') {
            if (cur !== 'Error') cur = String(parseFloat(cur) / 100);
          } else if (['+', '−', '×', '÷'].includes(k)) {
            if (acc !== null && op && !fresh) {
              const r = apply(acc, parseFloat(cur), op);
              cur = isNaN(r) ? 'Error' : String(r);
              acc = isNaN(r) ? null : r;
            } else acc = parseFloat(cur);
            op = k; fresh = true;
          } else if (k === '=') {
            if (acc !== null && op) {
              const r = apply(acc, parseFloat(cur), op);
              cur = isNaN(r) ? 'Error' : String(r);
              acc = null; op = null; fresh = true;
            }
          }
          show();
        })
      );
      show();
    },
    unmount() {},
  };

  window.AppPlaceholder = AppPlaceholder;
  window.AppStoreApp = AppStoreApp;
  window.CalculatorApp = CalculatorApp;
})();

/* ================= shared toolkit for all mini apps ================= */
(function () {
  const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const MINI = (window.MINI = window.MINI || {});
  const st = (k, def) => {
    try {
      const v = window.Store ? window.Store.get(k) : '';
      return v === '' || v === undefined || v === null ? def : v;
    } catch (e) { return def; }
  };
  const set = (k, v) => window.Store.set(k, v);
  const el = (html) => {
    const t = document.createElement('template');
    t.innerHTML = String(html).trim();
    return t.content.firstElementChild;
  };
  const pad2 = (n) => String(n).padStart(2, '0');
  const fmtDur = (s) => {
    s = Math.max(0, Math.floor(s));
    const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), sec = s % 60;
    return h ? `${h}:${pad2(m)}:${pad2(sec)}` : `${m}:${pad2(sec)}`;
  };
  const rng = (seed) => {
    let s = (seed >>> 0) || 1;
    return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  };
  const seedFrom = (str) => {
    let h = 2166136261;
    for (const c of String(str)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); }
    return h >>> 0;
  };
  const toast = (m) => window.UI.toast(m);
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

  /* standard screen shell; returns root element with .ms-body inside */
  function shell({ title, dark = false, right = '', sub = '' }) {
    return el(`
      <div class="mini-screen${dark ? ' ms-dark' : ''}">
        <div class="ms-nav">
          <button class="ms-back" aria-label="Back">‹ <span>Back</span></button>
          <span class="ms-nav-title">${esc(title)}</span>
          <span class="ms-nav-right">${right}</span>
        </div>
        <div class="ms-scroll">
          <div class="ms-h1">${esc(title)}</div>
          ${sub ? `<div class="ms-sub">${esc(sub)}</div>` : ''}
          <div class="ms-body"></div>
        </div>
      </div>`);
  }

  /* tiny view stack inside a screen: views = { name: { title?, html(arg), wire?(body, arg, nav) } } */
  function nav(screen, views, initial) {
    const scroll = screen.querySelector('.ms-scroll');
    const backBtn = screen.querySelector('.ms-back');
    const navTitle = screen.querySelector('.ms-nav-title');
    const baseTitle = navTitle.textContent;
    let stack = [[initial, undefined]];

    function render() {
      const [name, arg] = stack[stack.length - 1];
      const v = views[name] || views[Object.keys(views)[0]];
      scroll.innerHTML = `<div class="ms-h1">${esc(v.title || name)}</div>${v.html(arg)}`;
      scroll.scrollTop = 0;
      navTitle.textContent = stack.length > 1 ? (v.title || name) : baseTitle;
      backBtn.style.visibility = stack.length > 1 ? 'visible' : 'hidden';
      if (v.wire) v.wire(scroll, arg, api);
    }
    const api = {
      go(name, arg) { stack.push([name, arg]); render(); },
      back() { if (stack.length > 1) { stack.pop(); render(); } },
      top() { return stack[stack.length - 1][0]; },
      refresh() { render(); },
      reset(name) { stack = [[name || initial, undefined]]; render(); },
    };
    backBtn.onclick = () => api.back();
    render();
    return api;
  }

  /* list-row helper */
  const row = (html, cls = '') => `<div class="ms-row ${cls}">${html}</div>`;
  const chipBtn = (label, cls = '') => `<button class="ms-chip ${cls}">${esc(label)}</button>`;

  /* run a fake async op with button state */
  function busy(btn, ms, done) {
    const t = btn.textContent;
    btn.disabled = true;
    btn.classList.add('busy');
    setTimeout(() => { btn.disabled = false; btn.classList.remove('busy'); btn.textContent = t; if (done) done(); }, ms);
  }

  window.MA = { esc, st, set, el, pad2, fmtDur, rng, seedFrom, toast, uid, shell, nav, row, chipBtn, busy, MINI };
})();
