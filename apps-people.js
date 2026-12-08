/* ============ iOS 27.2 Simulator — communication & wellness mini apps ============ */
(function () {
  const { esc, st, set, pad2, fmtDur, rng, seedFrom, toast, shell, nav, MINI } = window.MA;

  /* ================= PHONE ================= */
  MINI.phone = (() => {
    let cleanup = null;
    const key = 'phone_log';
    function log() {
      let l = st(key, null);
      if (!l) {
        l = [
          { id: 'c1', n: 'Anna', num: '+48 500 100 200', dir: 'out', t: Date.now() - 3600000 },
          { id: 'c2', n: 'Support', num: '+48 800 000 111', dir: 'in', t: Date.now() - 86400000 },
          { id: 'c3', n: 'Mom', num: '+48 600 700 800', dir: 'miss', t: Date.now() - 172800000 },
        ];
        set(key, l);
      }
      return l;
    }
    let dialed = '', inCall = false, callT = 0, callIv = null, callName = '';
    const views = {};
    views.keypad = {
      title: 'Phone',
      html() {
        return `
          <div class="ph-display">${esc(dialed) || '<span class="ph-ph">Enter a number</span>'}</div>
          <div class="ph-keys">
            ${[['1', ''], ['2', 'ABC'], ['3', 'DEF'], ['4', 'GHI'], ['5', 'JKL'], ['6', 'MNO'], ['7', 'PQRS'], ['8', 'TUV'], ['9', 'WXYZ'], ['*', ''], ['0', '+'], ['#', '']]
              .map(([d, s]) => `<button class="ph-key" data-k="${d}"><b>${d}</b>${s ? `<small>${s}</small>` : ''}</button>`).join('')}
          </div>
          <div class="ph-actions">
            <span></span>
            <button class="ph-call" data-call="1">📞</button>
            <button class="ph-del" data-del="1">⌫</button>
          </div>
          <div class="ms-tabs clock-tabs">
            <button data-tab="keypad" class="sel">Keypad</button>
            <button data-tab="recents">Recents</button>
            <button data-tab="contacts">Contacts</button>
          </div>`;
      },
      wire(body, arg, n) {
        body.querySelectorAll('[data-k]').forEach((b) => b.addEventListener('click', () => { if (dialed.length < 16) dialed += b.dataset.k; n.refresh(); }));
        body.querySelector('[data-del]').addEventListener('click', () => { dialed = dialed.slice(0, -1); n.refresh(); });
        body.querySelector('[data-call]').addEventListener('click', () => {
          if (!dialed) { toast('Enter a number first'); return; }
          startCall(body, dialed, dialed, n);
        });
        body.querySelectorAll('[data-tab]').forEach((b) => b.addEventListener('click', () => b.dataset.tab === 'recents' ? n.go('recents') : b.dataset.tab === 'contacts' ? n.go('contacts') : null));
      },
    };
    views.recents = {
      title: 'Recents',
      html() {
        return log().map((c) => `
          <button class="ms-row ms-nav-row" data-c="${c.id}">
            <span class="ms-col ${c.dir === 'miss' ? 'miss' : ''}">
              <b>${esc(c.n)}</b>
              <small>${c.dir === 'miss' ? 'Missed' : c.dir === 'in' ? 'Incoming' : 'Outgoing'} · ${new Date(c.t).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</small>
            </span>
            <span class="ph-info">ⓘ</span>
          </button>`).join('') + `
          <div class="ms-tabs clock-tabs">
            <button data-tab="keypad">Keypad</button>
            <button data-tab="recents" class="sel">Recents</button>
            <button data-tab="contacts">Contacts</button>
          </div>`;
      },
      wire(body, arg, n) {
        body.querySelectorAll('[data-c]').forEach((b) => b.addEventListener('click', () => {
          const c = log().find((x) => x.id === b.dataset.c);
          startCall(body, c.num, c.n, n);
        }));
        body.querySelectorAll('[data-tab]').forEach((b) => b.addEventListener('click', () => b.dataset.tab === 'keypad' ? n.reset('keypad') : b.dataset.tab === 'contacts' ? n.go('contacts') : null));
      },
    };
    views.contacts = {
      title: 'Contacts',
      html() {
        const CS = [['Anna', '+48 500 100 200'], ['Dad', '+48 601 202 303'], ['Doctor', '+48 58 111 222'], ['Mom', '+48 600 700 800'], ['Work', '+48 58 555 0100']];
        return CS.map(([n2, num]) => `
          <button class="ms-row ms-nav-row" data-num="${esc(num)}" data-n="${esc(n2)}">
            <span class="av">${esc(n2[0])}</span><span class="ms-col"><b>${esc(n2)}</b><small>${esc(num)}</small></span>
            <span class="ph-info">ⓘ</span>
          </button>`).join('') + `
          <div class="ms-tabs clock-tabs">
            <button data-tab="keypad">Keypad</button>
            <button data-tab="recents">Recents</button>
            <button data-tab="contacts" class="sel">Contacts</button>
          </div>`;
      },
      wire(body, arg, n) {
        body.querySelectorAll('[data-num]').forEach((b) => b.addEventListener('click', () => startCall(body, b.dataset.num, b.dataset.n, n)));
        body.querySelectorAll('[data-tab]').forEach((b) => b.addEventListener('click', () => b.dataset.tab === 'keypad' ? n.reset('keypad') : b.dataset.tab === 'recents' ? n.go('recents') : null));
      },
    };
    function startCall(body, num, name, n) {
      inCall = true; callT = 0; callName = name;
      const l = log(); l.unshift({ id: window.MA.uid(), n: name, num, dir: 'out', t: Date.now() }); set(key, l.slice(0, 30));
      const overlay = window.MA.el(`
        <div class="call-screen">
          <div class="av big">${esc((name || '?')[0])}</div>
          <b class="call-name">${esc(name)}</b>
          <span class="call-status" id="callStat">calling…</span>
          <span class="call-time" id="callTime"></span>
          <div class="call-tools">
            <button class="ct">🎙<small>mute</small></button>
            <button class="ct">⌨<small>keypad</small></button>
            <button class="ct">🔊<small>speaker</small></button>
          </div>
          <button class="call-end" data-end="1">📱</button>
        </div>`);
      body.appendChild(overlay);
      let conn = setTimeout(() => {
        const s = overlay.querySelector('#callStat'); if (s) s.textContent = '00:00';
        callIv = setInterval(() => {
          callT++;
          const t = overlay.querySelector('#callTime');
          if (t) t.textContent = fmtDur(callT);
          const s2 = overlay.querySelector('#callStat'); if (s2) s2.textContent = fmtDur(callT);
        }, 1000);
      }, 1400);
      cleanup = () => { clearTimeout(conn); if (callIv) clearInterval(callIv); callIv = null; inCall = false; callT = 0; };
      overlay.querySelector('[data-end]').addEventListener('click', () => {
        cleanup(); cleanup = null; overlay.remove(); toast('Call ended');
      });
    }
    return {
      mount(root) {
        root.innerHTML = '';
        dialed = '';
        const s = shell({ title: 'Phone' });
        root.appendChild(s);
        nav(s, views, 'keypad');
      },
      unmount() { if (cleanup) { cleanup(); cleanup = null; } if (callIv) clearInterval(callIv); callIv = null; },
    };
  })();

  /* ================= MESSAGES ================= */
  MINI.messages = (() => {
    let cleanup = null;
    const key = 'msg_data';
    const CONVOS = [
      { id: 'm1', n: 'Anna', c: '#ff9f0a', seed: ['Hey! Are you coming today?', 'The dock looks amazing 😍', 'See you at 6 then!'] },
      { id: 'm2', n: 'Mom', c: '#34c759', seed: ['Call me when you can ❤️', 'Did you eat?'] },
      { id: 'm3', n: 'Sim Team', c: '#0a84ff', seed: ['Release 27.2 is live!', 'All 31 apps working 🎉'] },
    ];
    const REPLIES = ['Ok!', 'Sounds good 👍', 'Haha, sure', 'On my way', 'Perfect, thanks', '👍'];
    function threads() {
      let t = st(key, null);
      if (!t) {
        t = {};
        CONVOS.forEach((c) => { t[c.id] = c.seed.map((s, i) => ({ me: i % 2 === 1, t: s, ts: Date.now() - (c.seed.length - i) * 3600000 })); });
        set(key, t);
      }
      return t;
    }
    const views = {};
    views.list = {
      title: 'Messages',
      html() {
        const t = threads();
        return CONVOS.map((c) => {
          const last = t[c.id][t[c.id].length - 1];
          return `<button class="ms-row ms-nav-row msg-row" data-c="${c.id}">
            <span class="av" style="background:${c.c}">${c.n[0]}</span>
            <span class="ms-col"><b>${esc(c.n)}</b><small>${esc(last.t.slice(0, 44))}</small></span>
            <span class="msg-time">${new Date(last.ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
          </button>`;
        }).join('') + `<button class="ms-addbtn" data-new="1">＋ New Message</button>`;
      },
      wire(body, arg, n) {
        body.querySelectorAll('[data-c]').forEach((b) => b.addEventListener('click', () => n.go('thread', b.dataset.c)));
        body.querySelector('[data-new]').addEventListener('click', () => toast('Pick a contact to start (simulated)'));
      },
    };
    views.thread = {
      title: 'Chat',
      html(id) {
        const c = CONVOS.find((x) => x.id === id);
        const t = threads()[id];
        return `
          <div class="chat-av" style="background:${c.c}">${c.n[0]}</div>
          <div class="chat-name">${esc(c.n)}</div>
          <div class="chat-list" id="chatList">
            ${t.map((m) => `<div class="bub ${m.me ? 'me' : ''}">${esc(m.t)}</div>`).join('')}
          </div>
          <div class="chat-input">
            <input id="chatIn" placeholder="iMessage" autocomplete="off">
            <button class="chat-send" id="chatSend">↑</button>
          </div>`;
      },
      wire(body, id, n) {
        const list = body.querySelector('#chatList');
        list.scrollTop = list.scrollHeight;
        const send = () => {
          const i = body.querySelector('#chatIn');
          const v = i.value.trim();
          if (!v) return;
          const t = threads();
          t[id].push({ me: true, t: v, ts: Date.now() });
          set(key, t);
          i.value = '';
          n.refresh();
          const reply = () => {
            const t2 = threads();
            const c = CONVOS.find((x) => x.id === id);
            t2[id].push({ me: false, t: REPLIES[Math.floor(Math.random() * REPLIES.length)], ts: Date.now() });
            set(key, t2);
            if (n.top() === 'thread') n.refresh();
          };
          const to = setTimeout(reply, 900 + Math.random() * 900);
          cleanup = () => clearTimeout(to);
        };
        body.querySelector('#chatSend').addEventListener('click', send);
        body.querySelector('#chatIn').addEventListener('keydown', (e) => { if (e.key === 'Enter') send(); });
      },
    };
    return {
      mount(root) {
        root.innerHTML = '';
        const s = shell({ title: 'Messages' });
        root.appendChild(s);
        nav(s, views, 'list');
      },
      unmount() { if (cleanup) { cleanup(); cleanup = null; } },
    };
  })();

  /* ================= MAIL ================= */
  MINI.mail = (() => {
    let cleanup = null;
    const MAILS = [
      { id: 'e1', f: 'Apple', s: 'Your Apple Account', b: 'Welcome! You created your Apple Account on this iPhone. No password needed beyond this device — everything stays local.', d: '08 Dec', un: true },
      { id: 'e2', f: 'Vercel', s: 'Deployment ready ✅', b: 'ios-27-2-simulator is live. Production alias assigned, all checks green.', d: '08 Dec', un: true },
      { id: 'e3', f: 'Anna', s: 'Weekend plans?', b: 'Hey — beach on Saturday? The forecast says sun in Gdańsk 🌞', d: '07 Dec', un: false },
      { id: 'e4', f: 'Sim Weekly', s: '31 apps, one glass dock', b: 'This week: how layered refraction beat flat glassmorphism, plus 29 new mini apps in the simulator.', d: '06 Dec', un: false },
      { id: 'e5', f: 'Gdańsk City', s: 'Amber fair this weekend', b: 'Waterfront stalls open 10:00–20:00. Free entry for residents.', d: '05 Dec', un: false },
    ];
    const readKey = 'mail_read';
    const isRead = (id) => st(readKey, []).includes(id);
    const views = {};
    views.mailboxes = {
      title: 'Mail',
      html() {
        const un = MAILS.filter((m) => m.un && !isRead(m.id)).length;
        return `
          <div class="ms-sect">Mailboxes</div>
          <button class="ms-row ms-nav-row" data-mb="inbox"><span class="file-ico">📥</span><span class="ms-label">Inbox</span><span class="ms-value ${un ? 'red' : ''}">${un || ''}</span><span class="chev">›</span></button>
          <button class="ms-row ms-nav-row" data-mb="sent"><span class="file-ico">📤</span><span class="ms-label">Sent</span><span class="ms-value">${st('mail_sent', []).length || ''}</span><span class="chev">›</span></button>
          <button class="ms-row ms-nav-row" data-mb="drafts"><span class="file-ico">📝</span><span class="ms-label">Drafts</span><span class="chev">›</span></button>
          <button class="ms-addbtn" data-compose="1">✎ Compose</button>`;
      },
      wire(body, arg, n) {
        body.querySelectorAll('[data-mb]').forEach((b) => b.addEventListener('click', () => n.go('list', b.dataset.mb)));
        body.querySelector('[data-compose]').addEventListener('click', () => n.go('compose'));
      },
    };
    views.list = {
      title: 'Inbox',
      html(mb) {
        if (mb === 'sent') {
          const s = st('mail_sent', []);
          return s.length ? s.map((m) => `<div class="ms-row"><span class="ms-col"><b>To: ${esc(m.to)}</b><small>${esc(m.s)}</small></span></div>`).join('') : '<div class="ms-empty">No Sent Mail</div>';
        }
        if (mb === 'drafts') return '<div class="ms-empty">No Drafts</div>';
        return MAILS.map((m) => {
          const rd = isRead(m.id);
          return `<button class="ms-row ms-nav-row mail-row ${rd ? '' : 'unread'}" data-mail="${m.id}">
            <span class="mail-dot">${m.un && !rd ? '<i></i>' : ''}</span>
            <span class="ms-col"><b>${esc(m.f)}</b><span class="mail-s">${esc(m.s)}</span><small>${esc(m.b.slice(0, 60))}…</small></span>
            <span class="msg-time">${esc(m.d)}</span>
          </button>`;
        }).join('');
      },
      wire(body, mb, n) {
        body.querySelectorAll('[data-mail]').forEach((b) => b.addEventListener('click', () => n.go('read', b.dataset.mail)));
      },
    };
    views.read = {
      title: 'Message',
      html(id) {
        const m = MAILS.find((x) => x.id === id);
        return `
          <h3 class="mail-sub">${esc(m.s)}</h3>
          <div class="mail-from"><span class="av">${m.f[0]}</span><span class="ms-col"><b>${esc(m.f)}</b><small>to me · ${esc(m.d)}</small></span></div>
          <p class="mail-body">${esc(m.b)}</p>
          <div class="mail-tools">
            <button class="ms-chip" data-act="reply">↩ Reply</button>
            <button class="ms-chip" data-act="archive">📦 Archive</button>
            <button class="ms-chip" data-act="trash">🗑 Trash</button>
          </div>`;
      },
      wire(body, id, n) {
        const r = st(readKey, []); if (!r.includes(id)) { r.push(id); set(readKey, r); }
        body.querySelectorAll('[data-act]').forEach((b) => b.addEventListener('click', () => {
          const a = b.dataset.act;
          toast(a === 'reply' ? 'Opening reply (simulated)' : a === 'archive' ? 'Archived' : 'Moved to Trash');
          n.back();
        }));
      },
    };
    views.compose = {
      title: 'New Message',
      html() {
        return `<div class="ms-form">
          <input class="ms-input" id="mTo" placeholder="To:" autocomplete="off">
          <input class="ms-input" id="mSub" placeholder="Subject:" autocomplete="off">
          <textarea class="ms-input tall" id="mBody" placeholder="Message…"></textarea>
          <button class="ms-primary" id="mSend">Send</button>
        </div>`;
      },
      wire(body, arg, n) {
        body.querySelector('#mSend').addEventListener('click', () => {
          const to = body.querySelector('#mTo').value.trim();
          const s = body.querySelector('#mSub').value.trim() || '(no subject)';
          if (!to) { toast('Add a recipient'); return; }
          const sent = st('mail_sent', []); sent.unshift({ to, s }); set('mail_sent', sent);
          toast('Mail sent ✓'); n.back();
        });
      },
    };
    return {
      mount(root) {
        root.innerHTML = '';
        const s = shell({ title: 'Mail' });
        root.appendChild(s);
        nav(s, views, 'mailboxes');
      },
      unmount() { if (cleanup) { cleanup(); cleanup = null; } },
    };
  })();

  /* ================= FACETIME ================= */
  MINI.facetime = (() => {
    let cleanup = null;
    const key = 'ft_log';
    function recents() {
      let l = st(key, null);
      if (!l) { l = [{ id: 'f1', n: 'Anna', t: Date.now() - 7200000, kind: 'video' }, { id: 'f2', n: 'Work', t: Date.now() - 90000000, kind: 'audio' }]; set(key, l); }
      return l;
    }
    const views = {};
    views.main = {
      title: 'FaceTime',
      html() {
        return `
          <div class="ft-hero">
            <h3>FaceTime</h3>
            <p>Free video calls over the internet — no account needed, everything simulated on-device.</p>
            <button class="ms-primary" data-new="1">＋ New FaceTime</button>
          </div>
          <div class="ms-sect">Recents</div>
          ${recents().map((r) => `
            <button class="ms-row ms-nav-row" data-call="${esc(r.n)}">
              <span class="av ${r.kind}">${r.n[0]}</span>
              <span class="ms-col"><b>${esc(r.n)}</b><small>${r.kind === 'video' ? '📹' : '🔊'} ${new Date(r.t).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</small></span>
              <span class="ph-info">ⓘ</span>
            </button>`).join('')}`;
      },
      wire(body, arg, n) {
        body.querySelectorAll('[data-call]').forEach((b) => b.addEventListener('click', () => ftCall(body, b.dataset.call)));
        body.querySelector('[data-new]').addEventListener('click', () => {
          window.UI.picker({ title: 'FaceTime', options: ['Anna', 'Mom', 'Work', 'Dad'], selected: null, onPick: (v) => ftCall(body, v) });
        });
      },
    };
    function ftCall(body, name) {
      const o = window.MA.el(`
        <div class="ft-call">
          <div class="ft-video"><div class="ft-self"></div><span class="ft-label">you</span></div>
          <div class="ft-info"><b>${esc(name)}</b><span id="ftStat">connecting…</span></div>
          <div class="call-tools light">
            <button class="ct">🎙<small>mute</small></button>
            <button class="ct">🔄<small>flip</small></button>
            <button class="ct">✨<small>effects</small></button>
          </div>
          <button class="call-end" data-end="1">📱</button>
        </div>`);
      body.appendChild(o);
      let t = 0, iv = null;
      const conn = setTimeout(() => {
        const s = o.querySelector('#ftStat'); if (s) s.textContent = '00:00';
        iv = setInterval(() => { t++; const s2 = o.querySelector('#ftStat'); if (s2) s2.textContent = fmtDur(t); }, 1000);
      }, 1300);
      const l = recents(); l.unshift({ id: window.MA.uid(), n: name, t: Date.now(), kind: 'video' }); set(key, l.slice(0, 20));
      cleanup = () => { clearTimeout(conn); if (iv) clearInterval(iv); };
      o.querySelector('[data-end]').addEventListener('click', () => { cleanup(); cleanup = null; o.remove(); toast(`FaceTime ended · ${fmtDur(t)}`); });
    }
    return {
      mount(root) {
        root.innerHTML = '';
        const s = shell({ title: 'FaceTime' });
        root.appendChild(s);
        nav(s, views, 'main');
      },
      unmount() { if (cleanup) { cleanup(); cleanup = null; } },
    };
  })();

  /* ================= HEALTH ================= */
  MINI.health = (() => {
    let cleanup = null;
    const stepsToday = () => Math.round(6000 + rng(seedFrom(new Date().toDateString()))() * 6000);
    const week = () => {
      const r = rng(seedFrom('wk' + new Date().toDateString()));
      return Array.from({ length: 7 }, () => Math.round(4000 + r() * 9000));
    };
    const views = {};
    views.summary = {
      title: 'Health',
      html() {
        const s = stepsToday();
        const w = week();
        const max = Math.max(...w, 10000);
        const days = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
        return `
          <div class="hl-profile"><span class="av">A</span><span class="ms-col"><b>Health Summary</b><small>No account needed — data stays on this iPhone</small></span></div>
          <div class="ms-sect">Today</div>
          <div class="hl-cards">
            <div class="hl-card steps"><small>Steps</small><b>${s.toLocaleString()}</b><span>of 10,000</span></div>
            <div class="hl-card sleep"><small>Sleep</small><b>7h 24m</b><span>Quality: good</span></div>
            <div class="hl-card heart"><small>Heart Rate</small><b>${62 + (s % 9)} bpm</b><span>Resting</span></div>
            <div class="hl-card kcal"><small>Active</small><b>${Math.round(s / 40)} kcal</b><span>Energy burned</span></div>
          </div>
          <div class="ms-sect">Steps · last 7 days</div>
          <div class="hl-chart">
            ${w.map((v, i) => `<div class="hl-bar"><i style="height:${(v / max) * 100}%"></i><small>${days[i]}</small></div>`).join('')}
          </div>
          <div class="ms-sect">Browse</div>
          ${['Activity', 'Sleep', 'Heart', 'Nutrition', 'Medical ID'].map((x) => `<div class="ms-row"><span class="ms-label">${x}</span><span class="chev">›</span></div>`).join('')}`;
      },
      wire() {},
    };
    return {
      mount(root) {
        root.innerHTML = '';
        const s = shell({ title: 'Health' });
        root.appendChild(s);
        nav(s, views, 'summary');
      },
      unmount() { if (cleanup) cleanup(); cleanup = null; },
    };
  })();

  /* ================= FITNESS ================= */
  MINI.fitness = (() => {
    let cleanup = null;
    const key = 'fit_data';
    function workouts() {
      let w = st(key, null);
      if (!w) { w = [{ id: 'w1', n: 'Outdoor Run', c: 42, k: 310, d: Date.now() - 86400000 }, { id: 'w2', n: 'Yoga', c: 30, k: 120, d: Date.now() - 259200000 }]; set(key, w); }
      return w;
    }
    const goals = { move: 0.72, exercise: 0.55, stand: 0.83 };
    const views = {};
    views.main = {
      title: 'Fitness',
      html() {
        const r = 56, sw = 10;
        const arc = (p, color, off) => {
          const c = 2 * Math.PI * r;
          return `<circle cx="70" cy="70" r="${r}" fill="none" stroke="#2c2c2e" stroke-width="${sw}"/>
            <circle cx="70" cy="70" r="${r}" fill="none" stroke="${color}" stroke-width="${sw}" stroke-linecap="round"
              stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - p)}" transform="rotate(-90 70 70)" style="transition:stroke-dashoffset .8s"/>`;
        };
        return `
          <div class="fit-rings">
            <svg viewBox="0 0 140 140">
              ${arc(goals.move, '#fa114f', 0)}
              <g transform="translate(0,0) scale(0.76) translate(22,22)">${arc(goals.exercise, '#92e82a', 0)}</g>
              <g transform="scale(0.52) translate(67,67)">${arc(goals.stand, '#1ad5e0', 0)}</g>
            </svg>
            <div class="fit-legend">
              <div><i style="background:#fa114f"></i> Move <b>${Math.round(420 * goals.move)} / 420 kcal</b></div>
              <div><i style="background:#92e82a"></i> Exercise <b>${Math.round(30 * goals.exercise)} / 30 min</b></div>
              <div><i style="background:#1ad5e0"></i> Stand <b>${Math.round(12 * goals.stand)} / 12 hr</b></div>
            </div>
          </div>
          <div class="ms-sect">Workouts</div>
          ${workouts().map((w) => `
            <div class="ms-row"><span class="fit-dot"></span>
              <span class="ms-col"><b>${esc(w.n)}</b><small>${w.c} min · ${w.k} kcal · ${new Date(w.d).toLocaleDateString()}</small></span>
              <button class="rem-del" data-del="${w.id}">✕</button>
            </div>`).join('')}
          <button class="ms-addbtn" data-add="1">＋ Add Workout</button>`;
      },
      wire(body, arg, n) {
        body.querySelector('[data-add]').addEventListener('click', () => {
          window.UI.picker({
            title: 'Workout', options: ['Outdoor Run', 'Cycling', 'Swimming', 'Yoga', 'Strength Training', 'Walk'], selected: null,
            onPick: (v) => {
              const w = workouts(); const k = 60 + Math.round(Math.random() * 240);
              w.unshift({ id: window.MA.uid(), n: v, c: 20 + Math.round(Math.random() * 40), k, d: Date.now() });
              set(key, w); toast('Workout logged'); n.refresh();
            },
          });
        });
        body.querySelectorAll('[data-del]').forEach((b) => b.addEventListener('click', () => { set(key, workouts().filter((x) => x.id !== b.dataset.del)); n.refresh(); }));
      },
    };
    return {
      mount(root) {
        root.innerHTML = '';
        const s = shell({ title: 'Fitness' });
        root.appendChild(s);
        nav(s, views, 'main');
      },
      unmount() { if (cleanup) cleanup(); cleanup = null; },
    };
  })();

  /* ================= WALLET ================= */
  MINI.wallet = (() => {
    let cleanup = null;
    const key = 'wallet_cards';
    const PRESETS = [
      { n: 'Visa', last: '4242', g: 'linear-gradient(135deg,#1a1f71,#4b5bc4)' },
      { n: 'Mastercard', last: '8210', g: 'linear-gradient(135deg,#eb001b,#f79e1b)' },
      { n: 'Apple Cash', last: '$50', g: 'linear-gradient(135deg,#333,#8e8e93)' },
      { n: 'mBank', last: '1177', g: 'linear-gradient(135deg,#003580,#00a4ff)' },
    ];
    function cards() {
      let c = st(key, null);
      if (!c) { c = PRESETS.slice(0, 3).map((p, i) => ({ ...p, id: 'card' + i })); set(key, c); }
      return c;
    }
    let front = 0;
    const views = {};
    views.main = {
      title: 'Wallet',
      html() {
        const c = cards();
        return `
          <div class="wl-stack">
            ${c.map((x, i) => `
              <button class="wl-card ${i === front ? 'front' : ''}" data-c="${i}" style="background:${x.g}; z-index:${c.length - i}; transform:translateY(${i * 14}px) rotate(${(i - front) * 2}deg)">
                <b>${esc(x.n)}</b><span class="wl-num">•••• ${esc(x.last)}</span>
                <small>Default payment: ${i === 0 ? '✓' : ''}</small>
              </button>`).join('')}
          </div>
          <div class="ms-sect">Cards & Passes</div>
          ${c.map((x, i) => `<div class="ms-row"><span class="ms-label">${esc(x.n)} ·· ${esc(x.last)}</span>${i === front ? '<span class="ms-value">Default</span>' : `<button class="ms-chip" data-def="${i}">Set Default</button>`}</div>`).join('')}
          <div class="ms-sect">Transit Card</div>
          <div class="ms-row"><span class="ms-label">Gdańsk Bilety</span><span class="ms-value">2 tickets</span></div>
          <button class="ms-addbtn" data-add="1">＋ Add Card</button>
          <p class="ms-note">All card data is simulated and stored only on this device.</p>`;
      },
      wire(body, arg, n) {
        body.querySelectorAll('[data-c]').forEach((b) => b.addEventListener('click', () => { front = Number(b.dataset.c); n.refresh(); }));
        body.querySelectorAll('[data-def]').forEach((b) => b.addEventListener('click', () => {
          const c = cards(); const i = Number(b.dataset.def);
          const [x] = c.splice(i, 1); c.unshift(x); set(key, c); front = 0; toast('Default card updated'); n.refresh();
        }));
        body.querySelector('[data-add]').addEventListener('click', () => {
          window.UI.picker({
            title: 'Add Card', options: PRESETS.map((p) => p.n), selected: null,
            onPick: (v) => {
              const p = PRESETS.find((x) => x.n === v);
              const c = cards(); c.push({ ...p, id: window.MA.uid() }); set(key, c);
              toast(`${v} added to Wallet`); n.refresh();
            },
          });
        });
      },
    };
    return {
      mount(root) {
        root.innerHTML = '';
        front = 0;
        const s = shell({ title: 'Wallet' });
        root.appendChild(s);
        nav(s, views, 'main');
      },
      unmount() { if (cleanup) cleanup(); cleanup = null; },
    };
  })();

  /* ================= HOME ================= */
  MINI.home = (() => {
    let cleanup = null;
    const key = 'home_acc';
    function accs() {
      let a = st(key, null);
      if (!a) {
        a = [
          { id: 'l1', n: 'Living Room Lights', on: true, s: '80%', i: '💡' },
          { id: 'l2', n: 'Hall Lamp', on: false, s: 'Off', i: '🕯️' },
          { id: 't1', n: 'Thermostat', on: true, s: '21.5°', i: '🌡️' },
          { id: 'd1', n: 'Front Door', on: false, s: 'Locked', i: '🔒' },
          { id: 'f1', n: 'Fan', on: false, s: 'Off', i: '🌀' },
          { id: 'c1', n: 'Coffee Maker', on: true, s: 'Brewing', i: '☕' },
        ];
        set(key, a);
      }
      return a;
    }
    const views = {};
    views.main = {
      title: 'Home',
      html() {
        return `
          <div class="hm-scenes">
            <button class="ms-chip" data-scene="morning">☀️ Good Morning</button>
            <button class="ms-chip" data-scene="away">🚪 I'm Leaving</button>
            <button class="ms-chip" data-scene="night">🌙 Good Night</button>
          </div>
          <div class="ms-sect">My Accessories</div>
          <div class="hm-grid">
            ${accs().map((a) => `
              <button class="hm-tile ${a.on ? 'on' : ''}" data-a="${a.id}">
                <span class="hm-ico">${a.i}</span>
                <b>${esc(a.n)}</b><small>${esc(a.s)}</small>
              </button>`).join('')}
          </div>
          <button class="ms-addbtn" data-add="1">＋ Add Accessory</button>`;
      },
      wire(body, arg, n) {
        body.querySelectorAll('[data-a]').forEach((b) => b.addEventListener('click', () => {
          const a = accs().find((x) => x.id === b.dataset.a);
          a.on = !a.on;
          if (a.n.includes('Door')) a.s = a.on ? 'Unlocked' : 'Locked';
          else if (a.n.includes('Thermostat')) a.s = a.on ? '21.5°' : 'Off';
          else a.s = a.on ? (a.n.includes('Light') || a.n.includes('Lamp') ? '80%' : 'On') : 'Off';
          set(key, accs());
          n.refresh();
          toast(`${a.n}: ${a.s}`);
        }));
        body.querySelectorAll('[data-scene]').forEach((b) => b.addEventListener('click', () => {
          const sc = b.dataset.scene;
          const a = accs();
          a.forEach((x) => {
            if (sc === 'night') { if (!x.n.includes('Door')) x.on = false; }
            else if (sc === 'morning') { if (x.n.includes('Coffee') || x.n.includes('Light')) x.on = true; }
            else { if (!x.n.includes('Door')) x.on = false; }
            x.s = x.on ? (x.n.includes('Door') ? 'Locked' : 'On') : (x.n.includes('Door') ? 'Locked' : 'Off');
          });
          set(key, a); n.refresh();
          toast(sc === 'night' ? 'Good Night scene activated' : sc === 'morning' ? 'Good Morning scene activated' : 'Away scene activated');
        }));
        body.querySelector('[data-add]').addEventListener('click', () => toast('Scanning for accessories… none found (simulated)'));
      },
    };
    return {
      mount(root) {
        root.innerHTML = '';
        const s = shell({ title: 'Home' });
        root.appendChild(s);
        nav(s, views, 'main');
      },
      unmount() { if (cleanup) cleanup(); cleanup = null; },
    };
  })();
})();
