/* ============ iOS 27.2 Simulator — core (boot · update · home · store · UI) ============ */
(function () {
  const $ = (s) => document.querySelector(s);
  const screen = $('#screen');
  const statusBar = $('#statusBar');
  const sbTime = $('#sbTime');
  const sbRight = $('#sbRight');
  const homeIndicator = $('#homeIndicator');
  const bootLayer = $('#bootLayer');
  const updateLayer = $('#updateLayer');
  const homeLayer = $('#homeLayer');
  const appLayer = $('#appLayer');
  const wallpaper = $('#wallpaper');
  const dimmer = $('#dimmer');
  const powerLayer = $('#powerLayer');
  const screenOff = $('#screenOff');

  /* ================= STORE ================= */
  const DEFAULT = {
    /* connectivity */
    airplane: false, wifi: true, wifiNet: 'HomeNet-5G', askJoin: true, hotspot2: false,
    bluetooth: true, cellular: true, wifiAssist: true, roaming: 'Off', lowData: false, voiceData: '5G Auto',
    hotspot: false, hotspotJoin: false,
    /* notifications & sounds */
    showPreviews: 'When Unlocked', announce: false, siriSuggest: true, siriLearn: true,
    ringer: 0.7, warmth: 0.5, vibRing: true, vibSilent: true,
    ringtone: 'Reflection', textTone: 'Note', kbdClicks: true, lockSound: true, headNotif: true,
    /* focus / screen time */
    focusStatus: true, screentime: false, stShare: false, downtime: false,
    /* general */
    bgRefresh: 'Wi-Fi & Cellular', h24: false, setTime: true,
    autoUpdates: true, autoDownloads: true, inAppPurch: true, offloadApps: false,
    autoCap: true, autoCorr: true, smartPunct: true, checkSpell: true, dictation: true,
    region: 'Poland', calendar: 'Gregorian', tempUnit: 'Celsius',
    airdrop: 'Contacts Only', handoff: true, continuity: true, continuityBlur: true,
    icloudBackup: true, findMy: true,
    /* control centre / display */
    ccAccess: true,
    appearance: 'light', dark: false, brightness: 0.9, truetone: true,
    nightMan: false, nightSched: 'Sunset to Sunrise',
    autolock: '1 Minute', textScale: 1, boldText: false, buttonShape: false,
    reduceTrans: false, increaseContrast: false, reduceMotion: false,
    alwayson: true, autobright: true, raiseWake: true,
    /* home screen */
    newApps: 'Add to Home Screen', homeSearch: true, notifBadges: true,
    /* accessibility */
    voiceOver: false, speakHints: false, zoomMode: false, zoomStyle: 'Full Screen',
    speakSel: false, speakScreen: false, audioDesc: false,
    assistive: false, shakeUndo: true, reachability: true, touchAccom: 'Off',
    switchCtrl: false, voiceCtrl: false, soundRec: false, rtt: false,
    siriAccess: false, guided: false,
    /* wallpaper */
    wallpaper: 'aurora',
    /* siri */
    appleIntel: true, listenSiri: true, typeSiri: false,
    siriFeedback: 'Always On', siriVoice: 'Voice 2',
    /* face id / sos / battery */
    faceUnlock: true, faceAutofill: true, facePay: true, faceAttention: true,
    passDelay: 'Immediately', eraseData: false,
    sosHold: true, sosFive: true, sosAuto: true,
    battery: 87, lowpower: false, optCharge: true,
    /* privacy */
    location: true, sfTracking: true, askNoTrack: false,
    accContacts: false, accCalendars: false, accReminders: false,
    accMic: false, accCamera: false, accPhotos: false, accBluetooth: false,
    analytics: false, shareSiri: false, improveHealth: false,
    personalAds: false, lockdown: false,
    /* safari settings */
    engine: 'Google', suggestions: true, popups: true, hideIP: 'From Trackers',
    cookies: 'Allow from Websites I Visit', fraud: true, openLinks: 'In New Tab',
    tabLayout: 'Automatic', camAccess: 'Ask', micAccess: 'Ask', locAccess: 'Ask',
  };
  ['donotdisturb', 'personal', 'sleep', 'work', 'driving'].forEach((s) => {
    DEFAULT['focus_' + s] = false;
    DEFAULT['focusStatus_' + s] = true;
    DEFAULT['focusShare_' + s] = 'On';
  });

  const clone = (o) => JSON.parse(JSON.stringify(o));
  const LS_KEY = 'ios272sim-state';

  let store = clone(DEFAULT);
  try {
    const raw = localStorage.getItem(LS_KEY);
    if (raw) Object.assign(store, JSON.parse(raw));
  } catch (e) {}

  function persist() {
    try { localStorage.setItem(LS_KEY, JSON.stringify(store)); } catch (e) {}
  }

  function effect(k, v) {
    switch (k) {
      case 'appearance': {
        const dark = v === 'dark' || (v === 'auto' && (new Date().getHours() >= 19 || new Date().getHours() < 7));
        store.dark = dark;
        applyTheme();
        break;
      }
      case 'dark': applyTheme(); break;
      case 'brightness': dimmer.style.opacity = String(Math.max(0, (1 - v) * 0.55)); break;
      case 'textScale': screen.style.setProperty('--ts', String(v)); break;
      case 'boldText': screen.classList.toggle('bold', !!v); break;
      case 'reduceMotion': screen.classList.toggle('reduce-motion', !!v); break;
      case 'reduceTrans': screen.classList.toggle('no-trans', !!v); break;
      case 'increaseContrast': screen.classList.toggle('hi-contrast', !!v); break;
      case 'buttonShape': screen.classList.toggle('btn-shape', !!v); break;
      case 'notifBadges': screen.classList.toggle('badges-off', !v); break;
      case 'warmth': {
        const wl = document.getElementById('warmLayer');
        if (wl) wl.style.opacity = String(Math.max(0, Math.min(1, Number(v) || 0)) * 0.32);
        break;
      }
      case 'wallpaper': wallpaper.className = 'wallpaper wp-' + v; break;
      case 'lowpower': case 'battery': case 'airplane': case 'wifi': case 'cellular': case 'h24':
        renderStatus(); renderClock(); break;
      default: break;
    }
  }

  const Store = {
    get(k) { return k in store ? store[k] : (k in DEFAULT ? DEFAULT[k] : ''); },
    set(k, v) {
      store[k] = v;
      persist();
      effect(k, v);
    },
    resetAll() {
      store = clone(DEFAULT);
      try { localStorage.removeItem(LS_KEY); } catch (e) {}
      applyAll();
    },
    all() { return store; },
  };
  window.Store = Store;

  function applyTheme() {
    screen.dataset.theme = store.dark ? 'dark' : 'light';
    updateChrome();
  }

  function applyAll() {
    applyTheme();
    dimmer.style.opacity = String(Math.max(0, (1 - store.brightness) * 0.55));
    screen.style.setProperty('--ts', String(store.textScale));
    screen.classList.toggle('bold', !!store.boldText);
    screen.classList.toggle('reduce-motion', !!store.reduceMotion);
    screen.classList.toggle('no-trans', !!store.reduceTrans);
    screen.classList.toggle('hi-contrast', !!store.increaseContrast);
    screen.classList.toggle('btn-shape', !!store.buttonShape);
    screen.classList.toggle('badges-off', !store.notifBadges);
    const warmLayer = document.getElementById('warmLayer');
    if (warmLayer) warmLayer.style.opacity = String(Math.max(0, Math.min(1, Number(store.warmth) || 0)) * 0.32);
    wallpaper.className = 'wallpaper wp-' + store.wallpaper;
    renderStatus();
    renderClock();
  }

  /* ================= UI HELPERS ================= */
  const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  let toastEl = null;
  let toastTimer = null;
  function toast(msg) {
    if (!toastEl) {
      toastEl = document.createElement('div');
      toastEl.className = 'toast';
      screen.appendChild(toastEl);
    }
    toastEl.textContent = msg;
    requestAnimationFrame(() => toastEl.classList.add('on'));
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('on'), 1900);
  }

  function picker({ title, options, selected, onPick }) {
    const bd = document.createElement('div');
    bd.className = 'sheet-backdrop';
    bd.innerHTML = `<div class="sheet">
      <div class="sheet-group">
        ${title ? `<div class="sheet-title">${esc(title)}</div>` : ''}
        ${options.map((o) => `<button class="sheet-opt${o === selected ? ' sel' : ''}" data-v="${esc(o)}">${esc(o)}<span class="tick">${ICONS.check}</span></button>`).join('')}
      </div>
      <button class="sheet-cancel">Cancel</button>
    </div>`;
    screen.appendChild(bd);
    requestAnimationFrame(() => bd.classList.add('on'));
    const close = () => { bd.classList.remove('on'); setTimeout(() => bd.remove(), 250); };
    bd.addEventListener('click', (e) => { if (e.target === bd) close(); });
    bd.querySelectorAll('.sheet-opt').forEach((b) =>
      b.addEventListener('click', () => { close(); if (onPick) onPick(b.dataset.v); })
    );
    bd.querySelector('.sheet-cancel').addEventListener('click', close);
  }

  function alertBox({ title, msg, buttons }) {
    const bd = document.createElement('div');
    bd.className = 'alert-backdrop';
    bd.innerHTML = `<div class="alert"><div class="alert-body"><h3>${esc(title)}</h3>${msg ? `<p>${esc(msg)}</p>` : ''}</div>
      <div class="alert-btns">${buttons.map((b, i) => `<button data-i="${i}" class="${b.danger ? 'danger' : ''}">${esc(b.label)}</button>`).join('')}</div></div>`;
    screen.appendChild(bd);
    requestAnimationFrame(() => bd.classList.add('on'));
    const close = () => { bd.classList.remove('on'); setTimeout(() => bd.remove(), 200); };
    bd.querySelectorAll('button').forEach((btn) =>
      btn.addEventListener('click', () => {
        const b = buttons[parseInt(btn.dataset.i, 10)];
        close();
        if (b.onClick) setTimeout(b.onClick, 120);
      })
    );
    bd.addEventListener('click', (e) => { if (e.target === bd) close(); });
  }

  window.UI = { toast, picker, alert: alertBox };

  /* ================= STATUS BAR / CLOCK ================= */
  function renderStatus() {
    const airplane = Store.get('airplane');
    let html = '';
    if (airplane) {
      html += `<svg viewBox="0 0 24 24" width="16" height="16"><path fill="currentColor" d="M12 2.6c.72 0 1.25.62 1.25 1.44v4.2l7.1 4.15c.6.35.95.98.95 1.67v1.5l-8.05-2.4v4.25l2.3 1.72c.35.26.55.66.55 1.08v1.2L12 19.7l-4.1 1.11v-1.2c0-.42.2-.82.55-1.08l2.3-1.72v-4.25L2.65 15.56v-1.5c0-.69.35-1.32.95-1.67l7.1-4.15V4.04c0-.82.53-1.44 1.3-1.44z"/></svg>`;
    } else {
      if (Store.get('cellular')) html += ICONS.cellular;
      if (Store.get('wifi')) html += ICONS.wifi;
    }
    const pct = Math.round(Store.get('battery'));
    const cls = Store.get('lowpower') ? 'heat' : (pct <= 20 ? 'low' : '');
    html += `<span class="sb-batt ${cls}"><span class="pct">${pct}</span><span class="sb-batt-body"><span class="sb-batt-fill" style="width:${pct}%"></span></span></span>`;
    sbRight.innerHTML = html;
  }

  function timeString() {
    const d = new Date();
    return Store.get('h24')
      ? d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false })
      : d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  }

  function renderClock() {
    const t = timeString();
    sbTime.textContent = t;
    const cwT = $('#cwTime');
    const cwD = $('#cwDate');
    if (cwT) cwT.textContent = t;
    if (cwD) cwD.textContent = new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' });
  }
  setInterval(renderClock, 10000);

  function setState(s) { screen.dataset.state = s; }

  function updateChrome() {
    const appOpen = !!currentApp;
    const dark = !!store.dark;
    let chrome;
    if (!appOpen) chrome = 'light'; // home wallpaper → white glyphs
    else if (DARK_APPS.has(currentApp)) chrome = 'light'; // dark app UI → white glyphs
    else chrome = dark ? 'light' : 'dark'; // light theme app → dark glyphs
    screen.dataset.chrome = chrome;
  }

  /* ================= BOOT / UPDATE / HOME ================= */
  let seq = 0;
  let currentApp = null;

  document.querySelectorAll('.apple-logo').forEach((el) => { el.innerHTML = APPLE_LOGO; });

  /* ---- Home Screen: two swipeable pages of apps + glass dock ---- */
  const CATALOG = [
    { id: 'safari', label: 'Safari', page: 0 },
    { id: 'settings', label: 'Settings', page: 0 },
    { id: 'appstore', label: 'App Store', page: 0 },
    { id: 'calendar', label: 'Calendar', page: 0 },
    { id: 'photos', label: 'Photos', page: 0 },
    { id: 'camera', label: 'Camera', page: 0 },
    { id: 'facetime', label: 'FaceTime', page: 0 },
    { id: 'clock', label: 'Clock', page: 0 },
    { id: 'weather', label: 'Weather', page: 1 },
    { id: 'notes', label: 'Notes', page: 1 },
    { id: 'reminders', label: 'Reminders', page: 1 },
    { id: 'news', label: 'News', page: 1 },
    { id: 'books', label: 'Books', page: 1 },
    { id: 'mail', label: 'Mail', page: 1 },
    { id: 'stocks', label: 'Stocks', page: 1 },
    { id: 'maps', label: 'Maps', page: 1 },
    { id: 'podcasts', label: 'Podcasts', page: 1 },
    { id: 'tv', label: 'TV', page: 1 },
    { id: 'health', label: 'Health', page: 1 },
    { id: 'wallet', label: 'Wallet', page: 1 },
    { id: 'home', label: 'Home', page: 1 },
    { id: 'shortcuts', label: 'Shortcuts', page: 1 },
    { id: 'files', label: 'Files', page: 1 },
    { id: 'translate', label: 'Translate', page: 1 },
    { id: 'voicememos', label: 'Voice Memos', page: 1 },
    { id: 'fitness', label: 'Fitness', page: 1 },
    { id: 'tips', label: 'Tips', page: 1 },
    { id: 'phone', label: 'Phone', dock: true },
    { id: 'messages', label: 'Messages', dock: true },
    { id: 'music', label: 'Music', dock: true },
    { id: 'calculator', label: 'Calculator', dock: true },
  ];

  function appIconEl(a) {
    const b = document.createElement('button');
    b.className = 'app-icon';
    b.dataset.app = a.id;
    b.id = 'icon' + a.id.charAt(0).toUpperCase() + a.id.slice(1);
    b.setAttribute('aria-label', a.label);
    b.innerHTML = `<span class="app-glyph" aria-hidden="true">${window.APP_ICONS[a.id] || ''}</span><span class="app-label">${esc(a.label)}</span>`;
    return b;
  }

  function renderHomeScreens() {
    const g0 = $('#homeGrid');
    const g1 = $('#homeGrid2');
    const dk = $('#dock');
    if (!g0 || !g1 || !dk) return;
    g0.innerHTML = '';
    g1.innerHTML = '';
    dk.innerHTML = '';
    CATALOG.forEach((a) => {
      const el = appIconEl(a);
      if (a.dock) dk.appendChild(el);
      else if (a.page === 0) g0.appendChild(el);
      else g1.appendChild(el);
    });
  }
  renderHomeScreens();

  /* ---- page dots + swipe between pages ---- */
  const homePages = $('#homePages');
  const homeTrack = $('#homeTrack');
  const pageDots = [...document.querySelectorAll('#pageDots .dot')];
  let pageIdx = 0;

  function gotoPage(i) {
    pageIdx = Math.max(0, Math.min(1, i));
    if (homeTrack) homeTrack.style.transform = `translateX(${-pageIdx * 50}%)`;
    pageDots.forEach((d, j) => d.classList.toggle('active', j === pageIdx));
  }

  pageDots.forEach((d, j) => d.addEventListener('click', () => gotoPage(j)));

  let swX = 0, swY = 0, swiped = false;
  if (homePages) {
    homePages.addEventListener('pointerdown', (e) => { swX = e.clientX; swY = e.clientY; swiped = false; });
    homePages.addEventListener('pointerup', (e) => {
      const dx = e.clientX - swX, dy = e.clientY - swY;
      if (Math.abs(dx) > 44 && Math.abs(dx) > Math.abs(dy) * 1.2) {
        swiped = true;
        gotoPage(pageIdx + (dx < 0 ? 1 : -1));
        setTimeout(() => { swiped = false; }, 320);
      }
    });
    homePages.addEventListener('click', (e) => {
      if (swiped) { e.stopPropagation(); e.preventDefault(); }
    }, true);
  }

  function barAnim(el, dur, done) {
    const token = seq;
    const t0 = performance.now();
    el.style.width = '0%';
    function step(t) {
      if (token !== seq) return;
      const p = Math.min(1, (t - t0) / dur);
      el.style.width = (p * 100).toFixed(1) + '%';
      if (p < 1) requestAnimationFrame(step);
      else if (done) done();
    }
    requestAnimationFrame(step);
  }

  function runBoot() {
    seq++;
    const token = seq;
    powerLayer.hidden = true;
    screenOff.hidden = true;
    closeAppNow();
    setState('boot');
    bootLayer.hidden = false;
    updateLayer.hidden = true;
    homeLayer.hidden = true;
    homeLayer.classList.remove('on');
    $('#updStripes').hidden = true;
    $('#updFill').style.width = '0%';

    const bootFill = $('#bootFill');
    barAnim(bootFill, 1900, () => {
      if (token !== seq) return;
      setTimeout(() => {
        if (token !== seq) return;
        runUpdate(token);
      }, 350);
    });
  }

  function runUpdate(token) {
    bootLayer.hidden = true;
    updateLayer.hidden = false;
    setState('update');

    const fill = $('#updFill');
    const stripes = $('#updStripes');
    const title = $('#updTitle');
    const status = $('#updStatus');
    const eta = $('#updEta');
    stripes.hidden = true;
    fill.hidden = false;
    title.textContent = 'Downloading iPhone 27.2';

    const dur = 4300;
    const t0 = performance.now();
    function step(t) {
      if (token !== seq) return;
      const p = Math.min(1, (t - t0) / dur);
      fill.style.width = (p * 100).toFixed(1) + '%';
      const gb = (p * 4.81).toFixed(2);
      status.textContent = `${Math.round(p * 100)}% — ${gb} GB of 4.81 GB`;
      eta.textContent = p < 1 ? `About ${Math.max(1, Math.ceil((1 - p) * 8))} minutes remaining` : 'Finishing download…';
      if (p < 1) requestAnimationFrame(step);
      else preparePhase(token);
    }
    requestAnimationFrame(step);
  }

  function preparePhase(token) {
    if (token !== seq) return;
    const fill = $('#updFill');
    const stripes = $('#updStripes');
    const title = $('#updTitle');
    const status = $('#updStatus');
    const eta = $('#updEta');
    stripes.hidden = false;
    fill.style.width = '100%';
    title.textContent = 'Preparing iPhone 27.2';
    status.textContent = 'Preparing update…';
    eta.textContent = 'Time remaining: about 1 minute';
    setTimeout(() => {
      if (token !== seq) return;
      title.textContent = 'Verifying Update…';
      status.textContent = 'Verifying iOS 27.2 (24C100)';
      eta.textContent = 'Do not disconnect your iPhone.';
      setTimeout(() => {
        if (token !== seq) return;
        showHome();
      }, 1100);
    }, 1600);
  }

  function skipUpdate() {
    seq++;
    showHome();
  }

  function showHome() {
    seq++;
    bootLayer.hidden = true;
    updateLayer.hidden = true;
    homeLayer.hidden = false;
    homeLayer.classList.add('on');
    setState('home');
    updateChrome();
    renderStatus();
    renderClock();
    gotoPage(0);
  }

  updateLayer.addEventListener('click', skipUpdate);
  bootLayer.addEventListener('click', () => { if (!bootLayer.hidden) skipUpdate(); });

  /* ================= APPS ================= */
  const IMPL = {
    settings: window.SettingsApp,
    safari: window.SafariApp,
    appstore: window.AppStoreApp,
    calculator: window.CalculatorApp,
  };
  /* apps with a dark full-screen background → keep status-bar glyphs white */
  const DARK_APPS = new Set(['calculator']);

  /* every app lives either in the MINI registry (all mini apps) or in IMPL */
  function implFor(name) {
    return (window.MINI && window.MINI[name]) || IMPL[name] || null;
  }

  function unmountApp(name) {
    const impl = implFor(name);
    if (impl && impl.unmount) impl.unmount();
  }

  function openApp(name) {
    if (!name || currentApp === name || screenOff.hidden === false) return;
    currentApp = name;
    appLayer.hidden = false;
    appLayer.classList.remove('off');
    appLayer.innerHTML = '';
    const impl = implFor(name);
    if (impl) impl.mount(appLayer, CATALOG.find((a) => a.id === name));
    else {
      const meta = CATALOG.find((a) => a.id === name) || { id: name, label: name };
      window.AppPlaceholder.mount(appLayer, meta);
    }
    requestAnimationFrame(() => appLayer.classList.add('on'));
    setState('app');
    updateChrome();
  }

  function closeAppNow() {
    if (!currentApp) return;
    unmountApp(currentApp);
    currentApp = null;
    appLayer.classList.remove('on');
    appLayer.hidden = true;
    appLayer.innerHTML = '';
    if (screen.dataset.state === 'app') setState('home');
    updateChrome();
  }

  function closeAppAnimated() {
    if (!currentApp) return;
    unmountApp(currentApp);
    currentApp = null;
    appLayer.classList.remove('on');
    appLayer.classList.add('off');
    setState('home');
    updateChrome();
    setTimeout(() => {
      if (!currentApp) {
        appLayer.hidden = true;
        appLayer.classList.remove('off');
        appLayer.innerHTML = '';
      }
    }, 230);
  }

  document.querySelectorAll('.app-icon').forEach((btn) =>
    btn.addEventListener('click', () => openApp(btn.dataset.app))
  );
  homeIndicator.addEventListener('click', () => { if (currentApp) closeAppAnimated(); });

  /* ================= POWER / LOCK ================= */
  let preLockState = 'home';

  function openPowerMenu() {
    if (!powerLayer.hidden) return;
    if (!screenOff.hidden) {
      // wake first so the slider is visible above the locked screen
      screenOff.hidden = true;
      setState(preLockState === 'app' && currentApp ? 'app' : 'home');
      updateChrome();
    }
    powerLayer.hidden = false;
    resetKnob();
  }

  function lockScreen() {
    if (!screenOff.hidden) return;
    preLockState = screen.dataset.state === 'app' ? 'app' : 'home';
    screenOff.dataset.mode = 'lock';
    const hint = screenOff.querySelector('.off-hint');
    if (hint) hint.textContent = 'Press the side button or tap to wake';
    screenOff.hidden = false;
    setState('off');
  }

  function powerOff() {
    seq++;
    closeAppNow();
    powerLayer.hidden = true;
    screenOff.dataset.mode = 'off';
    const hint = screenOff.querySelector('.off-hint');
    if (hint) hint.textContent = 'Press the side button to turn on';
    screenOff.hidden = false;
    setState('off');
    resetKnob();
  }

  function wake() {
    if (screenOff.hidden) return;
    const mode = screenOff.dataset.mode;
    screenOff.hidden = true;
    if (mode === 'off') { runBoot(); return; }
    setState(preLockState === 'app' && currentApp ? 'app' : 'home');
    updateChrome();
    renderStatus();
  }

  /* side button: quick tap = lock, press & hold (450 ms) = power menu */
  const powerBtn = $('#powerBtn');
  let holdTimer = null;
  let holdFired = false;
  powerBtn.addEventListener('contextmenu', (e) => e.preventDefault());
  powerBtn.addEventListener('pointerdown', () => {
    holdFired = false;
    clearTimeout(holdTimer);
    holdTimer = setTimeout(() => { holdFired = true; openPowerMenu(); }, 450);
  });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach((ev) =>
    powerBtn.addEventListener(ev, () => clearTimeout(holdTimer))
  );
  powerBtn.addEventListener('click', () => {
    if (holdFired) { holdFired = false; return; }
    if (!screenOff.hidden) { wake(); return; }
    if (!powerLayer.hidden) { powerLayer.hidden = true; resetKnob(); return; }
    lockScreen();
  });
  screenOff.addEventListener('click', wake);
  $('#s2pCancel').addEventListener('click', () => { powerLayer.hidden = true; resetKnob(); });

  /* slide-to-power-off */
  const knob = $('#s2pKnob');
  const track = $('#s2p');
  let dragging = false;
  let knobX = 0;
  const maxTravel = () => track.clientWidth - knob.offsetWidth - 6;

  function resetKnob() {
    dragging = false;
    knobX = 0;
    knob.style.transition = 'transform 0.2s';
    knob.style.transform = 'translateX(0)';
    setTimeout(() => { knob.style.transition = ''; }, 220);
  }

  knob.addEventListener('pointerdown', (e) => {
    dragging = true;
    knob.setPointerCapture(e.pointerId);
    e.preventDefault();
  });
  knob.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const r = track.getBoundingClientRect();
    const ratio = (e.clientX - r.left) / r.width;
    knobX = Math.max(0, Math.min(maxTravel(), ratio * track.clientWidth - knob.offsetWidth / 2 - 3));
    knob.style.transform = `translateX(${knobX}px)`;
  });
  knob.addEventListener('pointerup', () => {
    if (!dragging) return;
    if (knobX >= maxTravel() * 0.82) powerOff();
    else resetKnob();
  });
  knob.addEventListener('pointercancel', resetKnob);

  /* ================= SIM API ================= */
  window.Sim = {
    shutdown: openPowerMenu,
    powerOff,
    turnOn: wake,
    wake,
    lock: lockScreen,
    replayBoot: runBoot,
    factoryReset() {
      Store.resetAll();
      closeAppNow();
      powerLayer.hidden = true;
      runBoot();
      toast('All content and settings erased');
    },
    toast,
  };

  $('#replayBtn').addEventListener('click', () => runBoot());

  /* ================= FULLSCREEN ================= */
  const stageEl = $('#stage');
  const fsBtn = $('#fsBtn');
  const fsExit = $('#fsExit');
  let fsActive = false;

  function applyFsClass(on) {
    if (fsActive === on) { fit(); return; }
    fsActive = on;
    document.body.classList.toggle('fs-on', on);
    fit();
  }

  async function enterFs() {
    if (fsActive) return;
    applyFsClass(true); // CSS fullscreen works everywhere (incl. iPhone Safari)
    try {
      if (stageEl.requestFullscreen) await stageEl.requestFullscreen(); // native where supported
      else if (stageEl.webkitRequestFullscreen) stageEl.webkitRequestFullscreen();
    } catch (e) { /* keep the CSS fallback */ }
    fit();
  }

  function exitFs() {
    const el = document.fullscreenElement || document.webkitFullscreenElement;
    try {
      if (el && el.exitFullscreen) el.exitFullscreen();
      else if (el && el.webkitExitFullscreen) el.webkitExitFullscreen();
    } catch (e) {}
    applyFsClass(false);
  }

  function toggleFs() {
    if (fsActive || document.fullscreenElement || document.webkitFullscreenElement) exitFs();
    else enterFs();
  }

  fsBtn.addEventListener('click', () => toggleFs());
  fsExit.addEventListener('click', () => exitFs());

  ['fullscreenchange', 'webkitfullscreenchange'].forEach((ev) =>
    document.addEventListener(ev, () => {
      const el = document.fullscreenElement || document.webkitFullscreenElement;
      if (el) applyFsClass(true);
      else if (fsActive) applyFsClass(false); // user pressed ESC / left fullscreen
    })
  );

  window.addEventListener('keydown', (e) => {
    const t = e.target;
    if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return;
    if (e.key === 'f' || e.key === 'F') { e.preventDefault(); toggleFs(); }
    else if (e.key === 'Escape' && fsActive && !document.fullscreenElement && !document.webkitFullscreenElement) exitFs();
  });

  /* ================= LAYOUT ================= */
  const device = $('#device');
  const wrap = $('#deviceWrap');
  function fit() {
    const vh = (window.visualViewport && window.visualViewport.height) || window.innerHeight;
    const vw = (window.visualViewport && window.visualViewport.width) || window.innerWidth;
    // measure the real height of everything around the device (respects CSS breakpoints)
    const header = document.querySelector('.site-header');
    const controls = document.querySelector('.stage-controls');
    const footer = document.querySelector('.site-footer');
    const stage = document.querySelector('.stage');
    const chromeH =
      (header && getComputedStyle(header).display !== 'none' ? header.offsetHeight : 0) +
      (controls && getComputedStyle(controls).display !== 'none' ? controls.offsetHeight : 0) +
      (footer && getComputedStyle(footer).display !== 'none' ? footer.offsetHeight : 0);
    let stagePad = 20;
    if (stage) {
      const cs = getComputedStyle(stage);
      stagePad = (parseFloat(cs.paddingTop) || 0) + (parseFloat(cs.paddingBottom) || 0);
    }
    const fs = document.body.classList.contains('fs-on');
    const gaps = fs ? 10 : 24;
    const availH = vh - chromeH - stagePad - gaps - (fs ? 6 : 12);
    const availW = vw - (fs ? 12 : 16);
    // in fullscreen the device may scale beyond 1 to truly fill the screen
    const maxScale = fs ? 1.4 : 1;
    const s = Math.max(0.3, Math.min(maxScale, availH / 868, availW / 414));
    wrap.style.width = 414 * s + 'px';
    wrap.style.height = 868 * s + 'px';
    device.style.transform = `scale(${s})`;
  }
  window.addEventListener('resize', fit);
  window.addEventListener('orientationchange', () => setTimeout(fit, 120));
  if (window.visualViewport) window.visualViewport.addEventListener('resize', fit);
  window.addEventListener('load', fit);
  fit();
  setTimeout(fit, 200);

  /* ================= INIT ================= */
  applyAll();
  runBoot();
})();
