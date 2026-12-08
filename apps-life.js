/* ============ iOS 27.2 Simulator — life & productivity mini apps ============ */
(function () {
  const { esc, st, set, el, pad2, fmtDur, rng, seedFrom, toast, shell, nav, row, chipBtn, MINI } = window.MA;
  const D = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return d; };
  const dkey = (d) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;

  /* ================= CALENDAR ================= */
  MINI.calendar = (() => {
    let cleanup = null;
    const views = {};
    let sel = dkey(new Date());
    let month = new Date();

    const evKey = 'cal_events';
    function events() {
      let e = st(evKey, null);
      if (!e) {
        const t = dkey(new Date());
        const tm = dkey(D(1));
        e = {
          [t]: [{ id: 'e1', time: '09:30', title: 'Stand-up' }, { id: 'e2', time: '14:00', title: 'Design review' }],
          [tm]: [{ id: 'e3', time: '11:00', title: 'Dentist' }],
        };
        set(evKey, e);
      }
      return e;
    }

    views.month = {
      title: 'Calendar',
      html() {
        const y = month.getFullYear(), m = month.getMonth();
        const first = new Date(y, m, 1);
        const startDow = (first.getDay() + 6) % 7; // Monday first
        const days = new Date(y, m + 1, 0).getDate();
        const evs = events();
        const todayK = dkey(new Date());
        let cells = '';
        for (let i = 0; i < startDow; i++) cells += '<span class="cal-cell empty"></span>';
        for (let d = 1; d <= days; d++) {
          const k = `${y}-${pad2(m + 1)}-${pad2(d)}`;
          const cls = ['cal-cell'];
          if (k === sel) cls.push('sel');
          if (k === todayK) cls.push('today');
          cells += `<button class="${cls.join(' ')}" data-d="${k}">${d}${evs[k]?.length ? '<i class="cal-dot"></i>' : ''}</button>`;
        }
        const selEvs = (evs[sel] || []).slice().sort((a, b) => a.time.localeCompare(b.time));
        const selDate = new Date(sel + 'T00:00:00');
        return `
          <div class="cal-head">
            <button class="cal-nav" data-mv="-1">‹</button>
            <b>${selDate.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}</b>
            <button class="cal-nav" data-mv="1">›</button>
            <button class="cal-today" data-today="1">Today</button>
          </div>
          <div class="cal-week">${['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((w) => `<span>${w}</span>`).join('')}</div>
          <div class="cal-grid">${cells}</div>
          <div class="ms-sect">${selDate.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}</div>
          ${selEvs.length
            ? selEvs.map((e) => `<div class="ms-row"><span class="cal-time">${esc(e.time)}</span><span class="ms-label">${esc(e.title)}</span></div>`).join('')
            : '<div class="ms-empty">No Events</div>'}
          <button class="ms-addbtn" data-add="1">＋ New Event</button>`;
      },
      wire(body, arg, n) {
        body.querySelectorAll('.cal-cell[data-d]').forEach((c) =>
          c.addEventListener('click', () => { sel = c.dataset.d; n.refresh(); })
        );
        body.querySelectorAll('.cal-nav').forEach((b) =>
          b.addEventListener('click', () => {
            month = new Date(month.getFullYear(), month.getMonth() + Number(b.dataset.mv), 1);
            sel = `${month.getFullYear()}-${pad2(month.getMonth() + 1)}-01`;
            n.refresh();
          })
        );
        body.querySelector('[data-today]')?.addEventListener('click', () => {
          sel = dkey(new Date()); month = new Date(); n.refresh();
        });
        body.querySelector('[data-add]')?.addEventListener('click', () => n.go('add'));
      },
    };

    views.add = {
      title: 'New Event',
      html() {
        return `<div class="ms-form">
          <input class="ms-input" id="evTitle" placeholder="Title" autocomplete="off">
          <div class="ms-row"><span class="ms-label">Date</span><span class="ms-value">${esc(sel)}</span></div>
          <input class="ms-input" id="evTime" type="time" value="10:00">
          <button class="ms-primary" id="evSave">Add Event</button>
        </div>`;
      },
      wire(body, arg, n) {
        body.querySelector('#evSave').addEventListener('click', () => {
          const t = body.querySelector('#evTitle').value.trim() || 'New Event';
          const time = body.querySelector('#evTime').value || '10:00';
          const evs = events();
          (evs[sel] = evs[sel] || []).push({ id: window.MA.uid(), time, title: t });
          set(evKey, evs);
          toast('Event added');
          n.back();
        });
      },
    };

    return {
      mount(root) {
        root.innerHTML = '';
        const s = shell({ title: 'Calendar', right: '<button class="ms-navbtn" id="calAdd">＋</button>' });
        root.appendChild(s);
        const n = nav(s, views, 'month');
        s.querySelector('#calAdd').onclick = () => n.go('add');
        cleanup = null;
      },
      unmount() { if (cleanup) cleanup(); cleanup = null; },
    };
  })();

  /* ================= NOTES ================= */
  MINI.notes = (() => {
    let cleanup = null;
    const key = 'notes_data';
    function notes() {
      let d = st(key, null);
      if (!d) {
        d = [
          { id: 'n1', title: 'Welcome to Notes', body: 'Everything you type here is saved on this device automatically.\n\nSwipe-free, account-free — just write.', u: Date.now() },
          { id: 'n2', title: 'Groceries', body: '- oat milk\n- coffee\n- pasta\n- apples', u: Date.now() - 86400000 },
        ];
        set(key, d);
      }
      return d;
    }
    const views = {};
    let q = '';

    views.list = {
      title: 'Notes',
      html() {
        const list = notes()
          .filter((n) => !q || (n.title + n.body).toLowerCase().includes(q.toLowerCase()))
          .sort((a, b) => b.u - a.u);
        return `
          <div class="ms-searchbar"><input id="noteQ" placeholder="Search" value="${esc(q)}"></div>
          <div class="ms-sect">${list.length} Note${list.length === 1 ? '' : 's'}</div>
          ${list.map((n) => `
            <button class="ms-row ms-nav-row" data-open="${n.id}">
              <span class="ms-col"><b>${esc(n.title || 'New Note')}</b><small>${new Date(n.u).toLocaleDateString()} · ${esc(n.body.split('\n')[0].slice(0, 42))}</small></span>
              <span class="chev">›</span>
            </button>`).join('') || '<div class="ms-empty">No Notes</div>'}
          <button class="ms-addbtn" data-new="1">＋ New Note</button>`;
      },
      wire(body, arg, n) {
        body.querySelector('#noteQ').addEventListener('input', (e) => { q = e.target.value; n.refresh(); body.querySelector('#noteQ').focus?.(); });
        body.querySelectorAll('[data-open]').forEach((b) => b.addEventListener('click', () => n.go('edit', b.dataset.open)));
        body.querySelector('[data-new]').addEventListener('click', () => {
          const d = notes();
          const nn = { id: window.MA.uid(), title: '', body: '', u: Date.now() };
          d.push(nn); set(key, d); n.go('edit', nn.id);
        });
      },
    };

    views.edit = {
      title: 'Note',
      html(id) {
        const nn = notes().find((x) => x.id === id) || {};
        return `<div class="note-edit">
          <input class="note-title" id="nTitle" placeholder="Title" value="${esc(nn.title || '')}">
          <textarea class="note-body" id="nBody" placeholder="Start writing…">${esc(nn.body || '')}</textarea>
          <div class="note-meta" id="nMeta">Saved</div>
        </div>`;
      },
      wire(body, id, n) {
        const save = () => {
          const d = notes();
          const nn = d.find((x) => x.id === id);
          if (!nn) return;
          nn.title = body.querySelector('#nTitle').value;
          nn.body = body.querySelector('#nBody').value;
          nn.u = Date.now();
          set(key, d);
          body.querySelector('#nMeta').textContent = 'Saved ✓';
        };
        let t = null;
        body.querySelectorAll('#nTitle,#nBody').forEach((i) =>
          i.addEventListener('input', () => {
            body.querySelector('#nMeta').textContent = 'Editing…';
            clearTimeout(t); t = setTimeout(save, 400);
          })
        );
      },
    };

    return {
      mount(root) {
        root.innerHTML = '';
        const s = shell({ title: 'Notes', right: '<button class="ms-navbtn" id="noteNew">＋</button>' });
        root.appendChild(s);
        const n = nav(s, views, 'list');
        s.querySelector('#noteNew').onclick = () => {
          const d = notes();
          const nn = { id: window.MA.uid(), title: '', body: '', u: Date.now() };
          d.push(nn); set(key, d); n.go('edit', nn.id);
        };
      },
      unmount() { if (cleanup) cleanup(); cleanup = null; },
    };
  })();

  /* ================= REMINDERS ================= */
  MINI.reminders = (() => {
    let cleanup = null;
    const key = 'rem_data';
    function items() {
      let d = st(key, null);
      if (!d) {
        d = [
          { id: 'r1', text: 'Pay rent', done: false, list: 'Today' },
          { id: 'r2', text: 'Call mom', done: false, list: 'Today' },
          { id: 'r3', text: 'Water the plants', done: true, list: 'Home' },
        ];
        set(key, d);
      }
      return d;
    }
    const views = {};
    views.main = {
      title: 'Reminders',
      html() {
        const all = items();
        const open = all.filter((r) => !r.done);
        const done = all.filter((r) => r.done);
        const group = (name, arr) => arr.length ? `
          <div class="ms-sect">${name}</div>
          ${arr.map((r) => `
            <label class="ms-row rem-row">
              <input type="checkbox" ${r.done ? 'checked' : ''} data-tog="${r.id}">
              <span class="rem-text ${r.done ? 'done' : ''}">${esc(r.text)}</span>
              <button class="rem-del" data-del="${r.id}" aria-label="Delete">✕</button>
            </label>`).join('')}` : '';
        return `
          <div class="ms-addbar">
            <input class="ms-input" id="remNew" placeholder="New Reminder" autocomplete="off">
            <button class="ms-primary sm" id="remAdd">Add</button>
          </div>
          ${group('Today', open)}${group('Completed', done)}
          ${all.length ? '' : '<div class="ms-empty">No Reminders</div>'}`;
      },
      wire(body, arg, n) {
        const add = () => {
          const i = body.querySelector('#remNew');
          const v = i.value.trim();
          if (!v) return;
          const d = items(); d.push({ id: window.MA.uid(), text: v, done: false, list: 'Today' });
          set(key, d); n.refresh();
        };
        body.querySelector('#remAdd').onclick = add;
        body.querySelector('#remNew').addEventListener('keydown', (e) => { if (e.key === 'Enter') add(); });
        body.querySelectorAll('[data-tog]').forEach((c) => c.addEventListener('change', () => {
          const d = items(); const r = d.find((x) => x.id === c.dataset.tog);
          if (r) { r.done = c.checked; set(key, d); n.refresh(); }
        }));
        body.querySelectorAll('[data-del]').forEach((b) => b.addEventListener('click', (e) => {
          e.preventDefault();
          set(key, items().filter((x) => x.id !== b.dataset.del)); n.refresh();
        }));
      },
    };
    return {
      mount(root) {
        root.innerHTML = '';
        const s = shell({ title: 'Reminders' });
        root.appendChild(s);
        nav(s, views, 'main');
      },
      unmount() { if (cleanup) cleanup(); cleanup = null; },
    };
  })();

  /* ================= CLOCK (world · alarm · stopwatch · timer) ================= */
  MINI.clock = (() => {
    let cleanup = null;
    const CITIES = ['Warsaw', 'London', 'New York', 'Tokyo', 'Sydney', 'Dubai', 'Berlin', 'Paris'];
    const OFFSET = { Warsaw: 1, London: 0, 'New York': -5, Tokyo: 9, Sydney: 10, Dubai: 4, Berlin: 1, Paris: 1 };
    const views = {};
    let tab = 'world';
    let sw = { run: false, t0: 0, acc: 0, laps: [], iv: null };
    let tm = { total: 0, left: 0, run: false, iv: null };
    const timers = [];

    views.main = {
      title: 'Clock',
      html() {
        const tabs = `<div class="ms-tabs clock-tabs">
          ${[['world', 'World'], ['alarm', 'Alarms'], ['sw', 'Stopwatch'], ['timer', 'Timer']]
            .map(([k, l]) => `<button data-tab="${k}" class="${tab === k ? 'sel' : ''}">${l}</button>`).join('')}
        </div>`;
        let body = '';
        if (tab === 'world') {
          const cities = st('clock_cities', ['Warsaw', 'Tokyo']);
          const now = new Date();
          body = cities.map((c) => {
            const t = new Date(now.getTime() + (OFFSET[c] ?? 0 - (now.getTimezoneOffset() / 60)) * 3600000);
            const utcH = now.getUTCHours() + (OFFSET[c] ?? 0);
            const h = ((utcH % 24) + 24) % 24;
            const diff = h - now.getHours();
            return `<div class="ms-row world-row"><span class="ms-col"><b>${esc(c)}</b><small>${diff === 0 ? 'Today' : diff > 0 ? 'Tomorrow' : 'Yesterday'} · GMT${(OFFSET[c] ?? 0) >= 0 ? '+' : ''}${OFFSET[c] ?? 0}</small></span>
              <span class="world-time">${pad2(h)}:${pad2(now.getUTCMinutes())}</span></div>`;
          }).join('') + `<button class="ms-addbtn" data-addcity="1">＋ Add City</button>`;
        } else if (tab === 'alarm') {
          const alarms = st('clock_alarms', [{ id: 'a1', t: '07:00', on: true, label: 'Wake up' }]);
          body = alarms.map((a) => `
            <div class="ms-row"><span class="ms-col"><b class="alarm-t">${esc(a.t)}</b><small>${esc(a.label)}</small></span>
            <button class="ms-switch ${a.on ? 'on' : ''}" data-alarm="${a.id}"></button></div>`).join('')
            + `<button class="ms-addbtn" data-addalarm="1">＋ Add Alarm</button>`;
        } else if (tab === 'sw') {
          const t0v = sw.acc + (sw.run ? Date.now() - sw.t0 : 0);
          const swStr = `${pad2(Math.floor(t0v / 60000))}:${pad2(Math.floor((t0v % 60000) / 1000))}.${pad2(Math.floor((t0v % 1000) / 10))}`;
          body = `
            <div class="sw-display" id="swDisp">${swStr}</div>
            <div class="sw-btns">
              <button class="sw-btn ghost" id="swLap">${sw.run ? 'Lap' : 'Reset'}</button>
              <button class="sw-btn ${sw.run ? 'stop' : 'start'}" id="swToggle">${sw.run ? 'Stop' : 'Start'}</button>
            </div>
            <div class="sw-laps">${sw.laps.map((l, i) => `<div class="ms-row"><span class="ms-label">Lap ${sw.laps.length - i}</span><span class="ms-value">${fmtDur(l / 1000).replace(/^(\d+):/, '$1:')}.${pad2(Math.floor((l % 1000) / 10)).slice(0, 2)}</span></div>`).reverse().join('')}</div>`;
        } else {
          const presets = [60, 180, 300, 600, 900];
          body = `
            <div class="sw-display" id="tmDisp">${fmtDur(tm.left || 0)}</div>
            <div class="tm-presets">${presets.map((p) => `<button data-set="${p}" class="ms-chip ${tm.total === p ? 'sel' : ''}">${p / 60} min</button>`).join('')}</div>
            <div class="sw-btns">
              <button class="sw-btn ghost" id="tmReset">Reset</button>
              <button class="sw-btn ${tm.run ? 'stop' : 'start'}" id="tmToggle">${tm.run ? 'Pause' : 'Start'}</button>
            </div>`;
        }
        return tabs + `<div class="clock-pane">${body}</div>`;
      },
      wire(body, arg, n) {
        body.querySelectorAll('[data-tab]').forEach((b) => b.addEventListener('click', () => { tab = b.dataset.tab; n.refresh(); }));
        body.querySelector('[data-addcity]')?.addEventListener('click', () => {
          window.UI.picker({
            title: 'Add City', options: CITIES, selected: null,
            onPick: (v) => { const c = st('clock_cities', ['Warsaw', 'Tokyo']); if (!c.includes(v)) c.push(v); set('clock_cities', c); n.refresh(); },
          });
        });
        body.querySelector('[data-addalarm]')?.addEventListener('click', () => {
          const list = st('clock_alarms', [{ id: 'a1', t: '07:00', on: true, label: 'Wake up' }]);
          list.push({ id: window.MA.uid(), t: '08:30', on: true, label: 'Alarm' });
          set('clock_alarms', list); n.refresh();
        });
        body.querySelectorAll('[data-alarm]').forEach((b) => b.addEventListener('click', () => {
          const list = st('clock_alarms', [{ id: 'a1', t: '07:00', on: true, label: 'Wake up' }]);
          const a = list.find((x) => x.id === b.dataset.alarm); if (a) a.on = !a.on;
          set('clock_alarms', list); n.refresh();
        }));

        /* stopwatch */
        const paint = () => {
          const swDisp = body.querySelector('#swDisp');
          if (!swDisp) return;
          const t = sw.acc + (sw.run ? Date.now() - sw.t0 : 0);
          const m = Math.floor(t / 60000), s = Math.floor((t % 60000) / 1000), cs = Math.floor((t % 1000) / 10);
          swDisp.textContent = `${pad2(m)}:${pad2(s)}.${pad2(cs)}`;
        };
        body.querySelector('#swToggle')?.addEventListener('click', () => {
          if (sw.run) { sw.acc += Date.now() - sw.t0; sw.run = false; }
          else { sw.t0 = Date.now(); sw.run = true; if (!sw.iv) { sw.iv = setInterval(paint, 47); timers.push(sw.iv); } }
          n.refresh();
        });
        body.querySelector('#swLap')?.addEventListener('click', () => {
          if (sw.run) sw.laps.push(sw.acc + Date.now() - sw.t0);
          else { sw = { run: false, t0: 0, acc: 0, laps: [], iv: sw.iv }; }
          n.refresh();
        });
        if (sw.run) paint();

        /* timer */
        const paintT = () => { const tmDisp = body.querySelector('#tmDisp'); if (tmDisp) tmDisp.textContent = fmtDur(tm.left); };
        body.querySelectorAll('[data-set]').forEach((b) => b.addEventListener('click', () => {
          tm.total = tm.left = Number(b.dataset.set); tm.run = false; clearInterval(tm.iv); n.refresh();
        }));
        body.querySelector('#tmToggle')?.addEventListener('click', () => {
          if (tm.run) { tm.run = false; clearInterval(tm.iv); }
          else {
            if (!tm.left) tm.left = tm.total || 300;
            tm.run = true;
            tm.iv = setInterval(() => {
              tm.left--;
              paintT();
              if (tm.left <= 0) { tm.run = false; clearInterval(tm.iv); toast('Timer finished ⏰'); n.refresh(); }
            }, 1000);
            timers.push(tm.iv);
          }
          n.refresh();
        });
        body.querySelector('#tmReset')?.addEventListener('click', () => {
          tm.run = false; clearInterval(tm.iv); tm.left = tm.total; n.refresh();
        });
      },
    };

    return {
      mount(root) {
        root.innerHTML = '';
        const s = shell({ title: 'Clock' });
        root.appendChild(s);
        nav(s, views, 'main');
      },
      unmount() {
        timers.forEach(clearInterval);
        timers.length = 0;
        if (sw.iv) { clearInterval(sw.iv); sw.iv = null; }
        if (tm.iv) { clearInterval(tm.iv); tm.iv = null; }
        sw.run = false; tm.run = false;
        if (cleanup) cleanup(); cleanup = null;
      },
    };
  })();

  /* ================= WEATHER ================= */
  MINI.weather = (() => {
    let cleanup = null;
    const CITIES = [
      { name: 'Gdańsk', base: 6, w: 'rain' },
      { name: 'Warsaw', base: 5, w: 'cloud' },
      { name: 'London', base: 10, w: 'rain' },
      { name: 'Tokyo', base: 14, w: 'sun' },
      { name: 'New York', base: 8, w: 'cloud' },
      { name: 'Sydney', base: 24, w: 'sun' },
    ];
    const ICONS = { sun: '☀️', cloud: '⛅', rain: '🌧️', snow: '❄️' };
    const conds = ['sun', 'cloud', 'rain'];
    function forecast(city) {
      const r = rng(seedFrom(city.name + dkey(new Date())));
      const days = [];
      for (let i = 0; i < 5; i++) {
        const d = D(i);
        const t = Math.round(city.base + (r() - 0.4) * 8);
        days.push({ d, t, c: conds[Math.floor(r() * 3)] });
      }
      const hours = [];
      const now = new Date().getHours();
      for (let i = 0; i < 8; i++) {
        const h = (now + i * 3) % 24;
        hours.push({ h, t: Math.round(city.base + (r() - 0.4) * 6), c: conds[Math.floor(r() * 3)] });
      }
      const cur = { t: Math.round(city.base + (r() - 0.4) * 5), c: city.w, wind: Math.round(4 + r() * 18), hum: Math.round(45 + r() * 45), feel: city.base + Math.round(r() * 3 - 1) };
      return { days, hours, cur };
    }
    const toF = (c) => Math.round(c * 9 / 5 + 32);
    const views = {};
    let ci = 0;

    views.main = {
      title: 'Weather',
      html() {
        const city = CITIES[ci] || CITIES[0];
        const f = forecast(city);
        const unit = st('tempUnit', 'Celsius') === 'Fahrenheit' ? 'F' : 'C';
        const conv = (c) => (unit === 'F' ? toF(c) : c);
        return `
          <div class="wx-hero wx-${f.cur.c}">
            <div class="wx-city">${esc(city.name)}</div>
            <div class="wx-temp">${conv(f.cur.t)}°</div>
            <div class="wx-cond">${ICONS[f.cur.c]} ${f.cur.c === 'sun' ? 'Sunny' : f.cur.c === 'rain' ? 'Rain' : 'Cloudy'}</div>
            <div class="wx-hl">H:${conv(Math.max(...f.days.map((d) => d.t)))}°  L:${conv(Math.min(...f.days.map((d) => d.t)))}°</div>
          </div>
          <div class="wx-card">
            <div class="ms-sect tight">HOURLY FORECAST</div>
            <div class="wx-hours">${f.hours.map((h) => `
              <div class="wx-hour"><small>${h.h}:00</small><span>${ICONS[h.c]}</span><b>${conv(h.t)}°</b></div>`).join('')}</div>
          </div>
          <div class="wx-card">
            <div class="ms-sect tight">5-DAY FORECAST</div>
            ${f.days.map((d) => `
              <div class="wx-day"><span class="wx-dname">${d.d.toLocaleDateString(undefined, { weekday: 'short' })}</span>
              <span>${ICONS[d.c]}</span><span class="wx-dt">${conv(d.d === f.days[0].d ? f.cur.t : d.t)}°</span></div>`).join('')}
          </div>
          <div class="wx-grid2">
            <div class="wx-card sm"><div class="ms-sect tight">WIND</div><b>${f.cur.wind} km/h</b><small>West</small></div>
            <div class="wx-card sm"><div class="ms-sect tight">HUMIDITY</div><b>${f.cur.hum}%</b><small>Dew point 2°</small></div>
            <div class="wx-card sm"><div class="ms-sect tight">FEELS LIKE</div><b>${conv(f.cur.feel)}°</b><small>Similar to actual</small></div>
            <div class="wx-card sm"><div class="ms-sect tight">UV INDEX</div><b>3 Moderate</b><small>Use sunscreen</small></div>
          </div>
          <button class="ms-addbtn" data-city="1">⇄ Change City</button>`;
      },
      wire(body, arg, n) {
        body.querySelector('[data-city]').addEventListener('click', () => {
          window.UI.picker({
            title: 'City', options: CITIES.map((c) => c.name), selected: CITIES[ci].name,
            onPick: (v) => { ci = CITIES.findIndex((c) => c.name === v); set('wcity', ci); n.refresh(); },
          });
        });
      },
    };
    return {
      mount(root) {
        root.innerHTML = '';
        ci = Number(st('wcity', 0)) || 0;
        const s = shell({ title: 'Weather' });
        root.appendChild(s);
        nav(s, views, 'main');
      },
      unmount() { if (cleanup) cleanup(); cleanup = null; },
    };
  })();

  /* ================= STOCKS ================= */
  MINI.stocks = (() => {
    let cleanup = null;
    const PRESET = { AAPL: 'Apple', NVDA: 'NVIDIA', MSFT: 'Microsoft', TSLA: 'Tesla', AMZN: 'Amazon', GOOG: 'Alphabet', META: 'Meta', NFLX: 'Netflix' };
    const key = 'stock_list';
    const list = () => st(key, ['AAPL', 'NVDA', 'MSFT', 'TSLA', 'AMZN']);
    function quote(sym) {
      const r = rng(seedFrom(sym) + new Date().getDate());
      const base = 40 + (seedFrom(sym) % 400);
      const chg = (r() - 0.48) * 6;
      const price = base * (1 + chg / 100);
      return { price: price.toFixed(2), chg: chg.toFixed(2), up: chg >= 0 };
    }
    function series(sym, n = 30) {
      const r = rng(seedFrom(sym) + 7);
      const out = []; let v = 50;
      for (let i = 0; i < n; i++) { v += (r() - 0.48) * 8; out.push(v); }
      return out;
    }
    const views = {};
    views.list = {
      title: 'Stocks',
      html() {
        return `<div class="ms-sect">Watchlist</div>` + list().map((s) => {
          const q = quote(s);
          return `<button class="ms-row ms-nav-row" data-sym="${s}">
            <span class="ms-col"><b>${s}</b><small>${esc(PRESET[s] || s)}</small></span>
            <span class="ms-col right"><b>${q.price}</b><small class="${q.up ? 'up' : 'down'}">${q.up ? '+' : ''}${q.chg}%</small></span>
          </button>`;
        }).join('') + `<button class="ms-addbtn" data-add="1">＋ Add Symbol</button>`;
      },
      wire(body, arg, n) {
        body.querySelectorAll('[data-sym]').forEach((b) => b.addEventListener('click', () => n.go('detail', b.dataset.sym)));
        body.querySelector('[data-add]').addEventListener('click', () => {
          window.UI.picker({
            title: 'Add Symbol', options: Object.keys(PRESET).filter((s) => !list().includes(s)), selected: null,
            onPick: (v) => { const l = list(); l.push(v); set(key, l); n.refresh(); },
          });
        });
      },
    };
    views.detail = {
      title: 'Symbol',
      html(sym) {
        const q = quote(sym);
        const s = series(sym);
        const min = Math.min(...s), max = Math.max(...s);
        const pts = s.map((v, i) => `${(i / (s.length - 1)) * 100},${100 - ((v - min) / (max - min || 1)) * 90 - 5}`).join(' ');
        return `
          <div class="stk-detail">
            <small>${esc(PRESET[sym] || sym)}</small>
            <div class="stk-price">${q.price}</div>
            <div class="${q.up ? 'up' : 'down'}">${q.up ? '▲' : '▼'} ${Math.abs(q.chg)} (${q.up ? '+' : ''}${q.chg}%) Today</div>
            <svg class="stk-chart" viewBox="0 0 100 100" preserveAspectRatio="none">
              <polyline points="${pts}" fill="none" stroke="${q.up ? '#34c759' : '#ff3b30'}" stroke-width="1.6" vector-effect="non-scaling-stroke"/>
            </svg>
            <div class="stk-stats">
              <div><small>Open</small><b>${(q.price * 0.99).toFixed(2)}</b></div>
              <div><small>High</small><b>${(q.price * 1.02).toFixed(2)}</b></div>
              <div><small>Low</small><b>${(q.price * 0.97).toFixed(2)}</b></div>
              <div><small>Mkt Cap</small><b>${(seedFrom(sym) % 900)}.${seedFrom(sym) % 90}B</b></div>
            </div>
            <div class="ms-sect">About</div>
            <p class="stk-about">${esc(PRESET[sym] || sym)} — simulated quote for demo purposes. Prices are deterministic and refresh each day.</p>
          </div>`;
      },
      wire() {},
    };
    return {
      mount(root) {
        root.innerHTML = '';
        const s = shell({ title: 'Stocks' });
        root.appendChild(s);
        nav(s, views, 'list');
      },
      unmount() { if (cleanup) cleanup(); cleanup = null; },
    };
  })();

  /* ================= FILES ================= */
  MINI.files = (() => {
    let cleanup = null;
    const TREE = {
      'iCloud Drive': { folders: { Documents: { files: [{ n: 'Report.txt', t: 'Quarterly report — revenue up 12%.', k: 'text' }, { n: 'Ideas.txt', t: '1. Glass dock tutorial\n2. More wallpapers', k: 'text' }] }, Desktop: { files: [{ n: 'Screenshot.png', k: 'img', g: 'linear-gradient(135deg,#5ac8fa,#0a84ff)' }] } }, files: [{ n: 'README.txt', t: 'Welcome to Files on iPhone 18.', k: 'text' }] },
      'On My iPhone': { folders: { Downloads: { files: [{ n: 'invoice.txt', t: 'Invoice #2720 — paid.', k: 'text' }] }, Music: { files: [{ n: 'demo.mp3', t: 'Audio file (simulated)', k: 'audio' }] } }, files: [] },
    };
    const views = {};
    let path = [];
    function node() {
      let n = { folders: TREE, files: [] };
      for (const p of path) n = n.folders ? n.folders[p] : n[p];
      return n || {};
    }
    views.main = {
      title: 'Files',
      html() {
        const n = node();
        const folders = Object.keys(n.folders || {});
        const crumb = path.length ? path.join(' / ') : 'Browse';
        return `
          <div class="ms-sect">${esc(crumb)}</div>
          ${folders.map((f) => `<button class="ms-row ms-nav-row" data-folder="${esc(f)}"><span class="file-ico">📁</span><span class="ms-label">${esc(f)}</span><span class="chev">›</span></button>`).join('')}
          ${(n.files || []).map((f, i) => `<button class="ms-row ms-nav-row" data-file="${i}"><span class="file-ico">${f.k === 'img' ? '🖼️' : f.k === 'audio' ? '🎵' : '📄'}</span><span class="ms-label">${esc(f.n)}</span><span class="chev">›</span></button>`).join('')}
          ${!folders.length && !(n.files || []).length ? '<div class="ms-empty">This folder is empty</div>' : ''}
          <button class="ms-addbtn" data-newfolder="1">＋ New Folder</button>`;
      },
      wire(body, arg, n) {
        body.querySelectorAll('[data-folder]').forEach((b) => b.addEventListener('click', () => { path.push(b.dataset.folder); n.refresh(); }));
        body.querySelectorAll('[data-file]').forEach((b) => b.addEventListener('click', () => n.go('preview', Number(b.dataset.file))));
        body.querySelector('[data-newfolder]').addEventListener('click', () => toast('Folder created (simulated)'));
      },
    };
    views.preview = {
      title: 'File',
      html(i) {
        const f = (node().files || [])[i] || {};
        if (f.k === 'img') return `<div class="file-img" style="background:${f.g || '#ccc'}"></div><p class="ms-note">${esc(f.n)}</p>`;
        if (f.k === 'audio') return `<div class="file-audio">🎵</div><p class="ms-note">${esc(f.n)} — tap Play in Music app</p>`;
        return `<div class="file-text"><h3>${esc(f.n)}</h3><p>${esc(f.t || 'Empty file')}</p></div>`;
      },
      wire() {},
    };
    return {
      mount(root) {
        root.innerHTML = '';
        path = [];
        const s = shell({ title: 'Files' });
        root.appendChild(s);
        const n = nav(s, views, 'main');
        const origBack = n.back;
        n.back = () => { if (n.top() !== 'main') origBack(); else if (path.length) { path.pop(); n.refresh(); } };
        s.querySelector('.ms-back').onclick = () => n.back();
      },
      unmount() { if (cleanup) cleanup(); cleanup = null; },
    };
  })();

  /* ================= SHORTCUTS ================= */
  MINI.shortcuts = (() => {
    let cleanup = null;
    const SC = [
      { id: 'night', n: 'Good Night', c: '#5e5ce6', i: '🌙', run: () => { set('focus_donotdisturb', true); set('wallpaper', 'graphite'); set('brightness', 0.35); toast('Good Night — Focus on, dimmed'); } },
      { id: 'morning', n: 'Morning Routine', c: '#ff9f0a', i: '☀️', run: () => { set('focus_donotdisturb', false); set('wallpaper', 'aurora'); set('brightness', 0.9); toast('Good morning! Wallpaper & brightness set'); } },
      { id: 'meeting', n: 'Meeting Mode', c: '#30b0c7', i: '📅', run: () => { set('focus_work', true); set('ringer', 0.2); toast('Meeting Mode — Work Focus, silent'); } },
      { id: 'wifi', n: 'Share Wi-Fi', c: '#34c759', i: '📶', run: () => toast(`Network: ${st('wifiNet', 'HomeNet-5G')} — password shared`) },
      { id: 'saver', n: 'Battery Saver', c: '#34c759', i: '🔋', run: () => { set('lowpower', true); set('brightness', 0.5); toast('Low Power Mode on, brightness 50%'); } },
      { id: 'water', n: 'Drink Water', c: '#5ac8fa', i: '💧', run: () => toast('Hydration reminder — drink a glass!') },
    ];
    const views = {};
    views.main = {
      title: 'Shortcuts',
      html() {
        return `<div class="ms-sect">All Shortcuts</div>
          <div class="sc-grid">${SC.map((s) => `
            <button class="sc-card" data-run="${s.id}" style="background:linear-gradient(160deg,${s.c},${s.c}cc)">
              <span class="sc-ico">${s.i}</span><b>${esc(s.n)}</b><small>Tap to run</small>
            </button>`).join('')}</div>
          <div class="ms-sect">Gallery</div>
          ${['Timer for10 minutes', 'Scan Document', 'Log Workout'].map((g) => `
            <div class="ms-row"><span class="ms-label">${esc(g)}</span><button class="ms-chip" data-gal="${esc(g)}">Add</button></div>`).join('')}`;
      },
      wire(body, arg, n) {
        body.querySelectorAll('[data-run]').forEach((b) => b.addEventListener('click', () => {
          b.classList.add('pulse'); setTimeout(() => b.classList.remove('pulse'), 400);
          SC.find((s) => s.id === b.dataset.run)?.run();
        }));
        body.querySelectorAll('[data-gal]').forEach((b) => b.addEventListener('click', () => { b.textContent = 'Added ✓'; toast('Shortcut added to My Shortcuts'); }));
      },
    };
    return {
      mount(root) {
        root.innerHTML = '';
        const s = shell({ title: 'Shortcuts' });
        root.appendChild(s);
        nav(s, views, 'main');
      },
      unmount() { if (cleanup) cleanup(); cleanup = null; },
    };
  })();

  /* ================= TIPS ================= */
  MINI.tips = (() => {
    let cleanup = null;
    const TIPS = [
      { t: 'Swipe between pages', d: 'On the Start Screen, swipe left or right — or tap the dots — to move between your two pages of apps.' },
      { t: 'Real glass dock', d: 'The dock uses layered refraction, specular sheen and edge rims. It is optical glass, not flat glassmorphism.' },
      { t: 'Side button tricks', d: 'Tap the side button to lock the iPhone. Press and hold it for the slide-to-power-off screen.' },
      { t: 'Create your own account', d: 'Settings ▸ Apple Account lets you create a brand-new account — no account is pre-made for you.' },
      { t: 'Fullscreen mode', d: 'Press F or tap ⛶ to fill your screen with the iPhone. Esc exits.' },
      { t: 'All apps work', d: 'Every icon on the Home Screen opens a real, interactive app — try Calculator, Notes or the Clock stopwatch.' },
    ];
    let i = 0;
    const views = {};
    views.main = {
      title: 'Tips',
      html() {
        const tip = TIPS[i];
        return `
          <div class="tip-card">
            <div class="tip-num">${i + 1} of ${TIPS.length}</div>
            <h3>${esc(tip.t)}</h3><p>${esc(tip.d)}</p>
          </div>
          <div class="tip-dots">${TIPS.map((_, j) => `<i class="${j === i ? 'on' : ''}"></i>`).join('')}</div>
          <div class="tip-nav">
            <button class="ms-chip" data-p="-1" ${i === 0 ? 'disabled' : ''}>‹ Previous</button>
            <button class="ms-chip" data-p="1" ${i === TIPS.length - 1 ? 'disabled' : ''}>Next ›</button>
          </div>
          <button class="ms-addbtn" data-share="1">Share Tip</button>`;
      },
      wire(body, arg, n) {
        body.querySelectorAll('[data-p]').forEach((b) => b.addEventListener('click', () => { i = Math.max(0, Math.min(TIPS.length - 1, i + Number(b.dataset.p))); n.refresh(); }));
        body.querySelector('[data-share]').addEventListener('click', () => toast('Tip copied to clipboard (simulated)'));
      },
    };
    return {
      mount(root) {
        root.innerHTML = '';
        const s = shell({ title: 'Tips' });
        root.appendChild(s);
        nav(s, views, 'main');
      },
      unmount() { if (cleanup) cleanup(); cleanup = null; },
    };
  })();

  /* ================= TRANSLATE ================= */
  MINI.translate = (() => {
    let cleanup = null;
    const DICT = {
      'hello': 'cześć', 'good morning': 'dzień dobry', 'good night': 'dobranoc', 'thank you': 'dziękuję',
      'please': 'proszę', 'sorry': 'przepraszam', 'yes': 'tak', 'no': 'nie', 'how are you': 'jak się masz',
      'i am fine': 'czuję się dobrze', 'what is your name': 'jak masz na imię', 'my name is': 'mam na imię',
      'nice to meet you': 'miło mi', 'goodbye': 'do widzenia', 'see you later': 'do zobaczenia',
      'water': 'woda', 'coffee': 'kawa', 'bread': 'chleb', 'food': 'jedzenie', 'help': 'pomoc',
      'where is the station': 'gdzie jest dworzec', 'how much is this': 'ile to kosztuje',
      'i do not understand': 'nie rozumiem', 'do you speak english': 'mówisz po angielsku',
      'the weather is nice': 'jest ładna pogoda', 'i love you': 'kocham cię', 'friend': 'przyjaciel',
      'phone': 'telefon', 'computer': 'komputer', 'book': 'książka', 'house': 'dom', 'city': 'miasto',
      'today': 'dzisiaj', 'tomorrow': 'jutro', 'now': 'teraz', 'time': 'czas', 'day': 'dzień',
      'welcome': 'witamy', 'free': 'darmowy', 'simulator': 'symulator', 'settings': 'ustawienia',
    };
    const REV = Object.fromEntries(Object.entries(DICT).map(([k, v]) => [v, k]));
    let from = 'en', to = 'pl', text = '', out = '';
    const views = {};
    views.main = {
      title: 'Translate',
      html() {
        return `
          <div class="tr-swap">
            <button class="ms-chip" data-lang="from">${from === 'en' ? 'English' : 'Polski'}</button>
            <button class="tr-arrow" data-swap="1">⇄</button>
            <button class="ms-chip" data-lang="to">${to === 'en' ? 'English' : 'Polski'}</button>
          </div>
          <div class="tr-pane">
            <textarea class="tr-text" id="trIn" placeholder="Type or pick a phrase…">${esc(text)}</textarea>
            ${text ? `<button class="tr-clear" data-clear="1">✕</button>` : ''}
          </div>
          <div class="tr-actions">
            <button class="ms-primary" id="trGo">Translate</button>
            <button class="ms-chip" id="trSpeak">🔊 Speak</button>
          </div>
          <div class="tr-pane out ${out ? 'on' : ''}"><div class="tr-text ro">${esc(out || 'Translation appears here')}</div></div>
          <div class="ms-sect">Try a phrase</div>
          <div class="tr-chips">${['Hello', 'Thank you', 'Good morning', 'How are you', 'Where is the station', 'Water'].map((p) => `<button class="ms-chip" data-phrase="${esc(p)}">${esc(p)}</button>`).join('')}</div>`;
      },
      wire(body, arg, n) {
        const inp = body.querySelector('#trIn');
        inp.addEventListener('input', () => { text = inp.value; });
        body.querySelector('[data-swap]')?.addEventListener('click', () => {
          [from, to] = [to, from]; const t = text; text = out || text; out = t; n.refresh();
        });
        body.querySelectorAll('[data-phrase]').forEach((b) => b.addEventListener('click', () => {
          text = b.dataset.phrase; out = ''; n.refresh();
        }));
        body.querySelector('[data-clear]')?.addEventListener('click', () => { text = ''; out = ''; n.refresh(); });
        body.querySelector('#trGo').addEventListener('click', () => {
          const q = text.trim().toLowerCase();
          if (!q) { toast('Type something first'); return; }
          const map = from === 'en' ? DICT : REV;
          out = map[q] || map[q.replace(/[.!?]$/, '')] || `— (${to.toUpperCase()}: no offline match)`;
          n.refresh();
        });
        body.querySelector('#trSpeak').addEventListener('click', () => {
          const s = out && !out.startsWith('—') ? out : text;
          if (!s) { toast('Nothing to speak'); return; }
          try {
            const u = new SpeechSynthesisUtterance(s);
            u.lang = to === 'pl' ? 'pl-PL' : 'en-US';
            speechSynthesis.cancel(); speechSynthesis.speak(u);
            toast('Speaking…');
          } catch (e) { toast('Speech not supported here'); }
        });
      },
    };
    return {
      mount(root) {
        root.innerHTML = '';
        const s = shell({ title: 'Translate' });
        root.appendChild(s);
        nav(s, views, 'main');
      },
      unmount() { if (cleanup) cleanup(); cleanup = null; },
    };
  })();
})();
