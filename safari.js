/* ============ iOS 27.2 Simulator — Safari app ============ */
(function () {
  const FAVORITES = [
    { name: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Main_Page', letter: 'W', color: '#3d3d40' },
    { name: 'Example', url: 'https://example.com', letter: 'E', color: '#2557a7' },
    { name: 'OpenStreetMap', url: 'https://www.openstreetmap.org/export/embed.html?bbox=18.55,54.30,18.75,54.42&layer=mapnik', letter: 'O', color: '#7ebc6f' },
    { name: 'Hacker News', url: 'https://news.ycombinator.com', letter: 'Y', color: '#ff6600' },
    { name: 'Internet Archive', url: 'https://archive.org', letter: 'A', color: '#5a5a5e' },
    { name: 'MDN Docs', url: 'https://developer.mozilla.org', letter: 'M', color: '#1b1b1f' },
    { name: 'DuckDuckGo', url: 'https://duckduckgo.com', letter: 'D', color: '#de5833' },
    { name: 'Wikinews', url: 'https://en.wikinews.org/wiki/Main_Page', letter: 'N', color: '#555' },
  ];

  const SEARCH_ENGINES = {
    Google: 'https://www.google.com/search?q=',
    'Yahoo!': 'https://search.yahoo.com/search?p=',
    Bing: 'https://www.bing.com/search?q=',
    DuckDuckGo: 'https://duckduckgo.com/?q=',
    Ecosia: 'https://www.ecosia.org/search?q=',
  };

  const SafariApp = (() => {
    let container = null;
    let tabs = [];
    let active = 0;
    let uid = 1;
    let loadTimer = null;
    let loadedFlag = false;

    const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

    function newTab() {
      return { id: uid++, history: [], hIdx: -1, title: 'Start Page' };
    }

    function cur() { return tabs[active]; }

    function currentURL() {
      const t = cur();
      return t.hIdx >= 0 ? t.history[t.hIdx] : '';
    }

    function normalize(input) {
      const s = input.trim();
      if (!s) return '';
      if (/^https?:\/\//i.test(s)) return s;
      if (/^[\w-]+(\.[\w-]+)+([/?#].*)?$/.test(s) || s.startsWith('localhost')) return 'https://' + s;
      const engine = SEARCH_ENGINES[window.Store ? window.Store.get('engine') || 'Google' : 'Google'] || SEARCH_ENGINES.Google;
      return engine + encodeURIComponent(s);
    }

    function hostOf(url) {
      try { return new URL(url).hostname.replace(/^www\./, ''); } catch (e) { return url; }
    }

    /* ---------- rendering ---------- */
    function mount(el) {
      container = el;
      if (!tabs.length) tabs = [newTab()];
      container.innerHTML = `
        <div class="safari-app">
          <div class="sf-progress" id="sfProg"><i></i></div>
          <div class="sf-content">
            <iframe class="sf-frame" id="sfFrame" title="Safari webpage" referrerpolicy="no-referrer"></iframe>
            <div class="sf-start" id="sfStart">
              <h2>Favorites</h2>
              <div class="sf-fav-grid">
                ${FAVORITES.map((f) => `<button class="sf-fav" data-url="${esc(f.url)}"><span class="tile" style="background:${f.color}">${f.letter}</span><span class="name">${esc(f.name)}</span></button>`).join('')}
              </div>
              <div class="sf-privacy">
                <span class="pi">${ICONS.privacy}</span>
                <div><b>Privacy Report</b><p>Safari prevents trackers from profiling you and shows how many trackers it has blocked on this page.</p></div>
              </div>
              <p class="sf-note">Tip: most real websites refuse to open inside embedded frames. If a page does not load, tap Share → “Open in New Tab” to visit it in a real browser tab.</p>
            </div>
            <div class="sf-fallback" id="sfFallback">
              <span class="glyph">${ICONS.globe}</span>
              <h3>Safari Can’t Open the Page</h3>
              <p>The server stopped responding, or this website prevents being displayed inside the simulator.</p>
              <span class="url" id="fbUrl"></span>
              <div class="btns">
                <button id="fbReload">Try Again</button>
                <button class="primary" id="fbOpen">Open in New Tab ↗</button>
              </div>
            </div>
          </div>
          <div class="sf-bottom">
            <div class="sf-field-row">
              <div class="sf-field">
                <button class="sf-aa" id="sfAa" aria-label="Page settings">aA</button>
                <input class="sf-url" id="sfUrl" placeholder="Search or enter website name" autocapitalize="none" autocorrect="off" spellcheck="false" enterkeyhint="go">
                <button class="sf-reload" id="sfReload" aria-label="Reload">${ICONS.reload}</button>
              </div>
            </div>
            <div class="sf-ctrl-row">
              <button id="sfBack" aria-label="Back">${ICONS.back}</button>
              <button id="sfFwd" aria-label="Forward">${ICONS.chevron}</button>
              <button id="sfShare" aria-label="Share">${ICONS.share}</button>
              <button id="sfTabs" class="sf-tabs-btn" aria-label="Tabs"><span class="count" id="sfTabCount">1</span></button>
            </div>
          </div>
          <div class="sf-tabs-view" id="sfTabsView">
            <div class="sf-tabs-head"><b>Tabs</b><button id="sfTabsDone">Done</button></div>
            <div class="sf-tabs-grid" id="sfTabsGrid"></div>
          </div>
        </div>`;

      container.querySelectorAll('.sf-fav').forEach((b) =>
        b.addEventListener('click', () => navigate(b.dataset.url, true))
      );

      const urlInput = container.querySelector('#sfUrl');
      urlInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          const u = normalize(urlInput.value);
          if (u) navigate(u, true);
          urlInput.blur();
        }
      });
      urlInput.addEventListener('focus', () => urlInput.select());

      container.querySelector('#sfBack').addEventListener('click', () => go(-1));
      container.querySelector('#sfFwd').addEventListener('click', () => go(1));
      container.querySelector('#sfReload').addEventListener('click', () => reload());
      container.querySelector('#sfShare').addEventListener('click', shareSheet);
      container.querySelector('#sfAa').addEventListener('click', aaSheet);
      container.querySelector('#sfTabs').addEventListener('click', () => showTabs(true));
      container.querySelector('#sfTabsDone').addEventListener('click', () => showTabs(false));
      container.querySelector('#fbReload').addEventListener('click', () => reload());
      container.querySelector('#fbOpen').addEventListener('click', () => {
        const u = currentURL();
        if (u) window.open(u, '_blank', 'noopener');
      });

      const frame = container.querySelector('#sfFrame');
      frame.addEventListener('load', () => {
        loadedFlag = true;
        hideProgress();
      });

      paint();
    }

    function unmount() {
      clearTimeout(loadTimer);
      container = null;
    }

    /* ---------- navigation ---------- */
    function navigate(url, push) {
      const t = cur();
      if (push) {
        t.history = t.history.slice(0, t.hIdx + 1);
        t.history.push(url);
        t.hIdx = t.history.length - 1;
      }
      t.title = hostOf(url) || 'Start Page';
      paint();
      showProgress();
      loadedFlag = false;
      const frame = container.querySelector('#sfFrame');
      frame.src = url;
      clearTimeout(loadTimer);
      loadTimer = setTimeout(() => {
        if (!loadedFlag) showFallback();
        else hideProgress();
      }, 7000);
    }

    function go(dir) {
      const t = cur();
      const ni = t.hIdx + dir;
      if (ni < -1 || ni >= t.history.length) return;
      t.hIdx = ni;
      paint();
      if (ni === -1) { hideProgress(); clearTimeout(loadTimer); return; }
      showProgress();
      loadedFlag = false;
      container.querySelector('#sfFrame').src = t.history[ni];
      clearTimeout(loadTimer);
      loadTimer = setTimeout(() => { if (!loadedFlag) showFallback(); else hideProgress(); }, 7000);
    }

    function reload() {
      const url = currentURL();
      if (!url) return;
      hideFallback();
      showProgress();
      loadedFlag = false;
      container.querySelector('#sfFrame').src = url;
      clearTimeout(loadTimer);
      loadTimer = setTimeout(() => { if (!loadedFlag) showFallback(); else hideProgress(); }, 7000);
    }

    function showProgress() {
      if (!container) return;
      container.querySelector('#sfProg').classList.add('on');
    }
    function hideProgress() {
      if (!container) return;
      container.querySelector('#sfProg').classList.remove('on');
    }
    function showFallback() {
      if (!container) return;
      hideProgress();
      container.querySelector('#fbUrl').textContent = currentURL();
      container.querySelector('#sfFallback').classList.add('on');
    }
    function hideFallback() {
      if (!container) return;
      container.querySelector('#sfFallback').classList.remove('on');
    }

    function paint() {
      if (!container) return;
      const url = currentURL();
      const start = container.querySelector('#sfStart');
      const frame = container.querySelector('#sfFrame');
      const fallback = container.querySelector('#sfFallback');
      const input = container.querySelector('#sfUrl');

      fallback.classList.remove('on');

      if (!url) {
        start.style.display = '';
        frame.classList.remove('on');
        frame.src = 'about:blank';
        input.value = '';
        input.placeholder = 'Search or enter website name';
        hideProgress();
      } else {
        start.style.display = 'none';
        frame.classList.add('on');
        input.value = url.replace(/^https?:\/\//, '').replace(/\/$/, '');
        input.placeholder = hostOf(url);
      }

      const t = cur();
      container.querySelector('#sfBack').disabled = t.hIdx < 0;
      container.querySelector('#sfFwd').disabled = t.hIdx >= t.history.length - 1;
      container.querySelector('#sfTabCount').textContent = tabs.length;
    }

    /* ---------- tabs ---------- */
    function showTabs(on) {
      if (!container) return;
      const view = container.querySelector('#sfTabsView');
      if (on) { renderTabs(); view.classList.add('on'); }
      else view.classList.remove('on');
    }

    function renderTabs() {
      const grid = container.querySelector('#sfTabsGrid');
      grid.innerHTML = tabs.map((t, i) => {
        const url = t.hIdx >= 0 ? t.history[t.hIdx] : '';
        return `<button class="sf-tab-card${i === active ? '' : ''}" data-i="${i}">
          <span class="bar"><span class="fav"></span>${esc(url ? hostOf(url) : 'Start Page')}</span>
          <span class="body">${url ? '🌐' : '✦'}</span>
          <span class="x" data-close="${i}">✕</span>
        </button>`;
      }).join('') + `<button class="sf-tab-card new" data-new="1">＋</button>`;

      grid.querySelectorAll('[data-i]').forEach((c) =>
        c.addEventListener('click', (e) => {
          if (e.target.dataset.close !== undefined) return;
          active = parseInt(c.dataset.i, 10);
          showTabs(false);
          paint();
          const url = currentURL();
          if (url) {
            showProgress(); loadedFlag = false;
            container.querySelector('#sfFrame').src = url;
          }
        })
      );
      grid.querySelectorAll('[data-close]').forEach((x) =>
        x.addEventListener('click', (e) => {
          e.stopPropagation();
          const i = parseInt(x.dataset.close, 10);
          if (tabs.length === 1) { tabs = [newTab()]; active = 0; }
          else {
            tabs.splice(i, 1);
            if (active >= tabs.length) active = tabs.length - 1;
            else if (active > i) active--;
          }
          renderTabs();
          container.querySelector('#sfTabCount').textContent = tabs.length;
        })
      );
      const nb = grid.querySelector('[data-new]');
      if (nb) nb.addEventListener('click', () => {
        tabs.push(newTab());
        active = tabs.length - 1;
        showTabs(false);
        paint();
      });
    }

    /* ---------- sheets ---------- */
    function shareSheet() {
      const url = currentURL();
      window.UI.picker({
        title: url ? hostOf(url) : 'Start Page',
        options: url ? ['Open in New Tab', 'Copy Link', 'Add to Favorites', 'Add to Reading List'] : ['Add Bookmark', 'Add to Favorites'],
        selected: null,
        onPick: (v) => {
          if (v === 'Open in New Tab' && url) window.open(url, '_blank', 'noopener');
          else if (v === 'Copy Link') {
            if (navigator.clipboard && url) navigator.clipboard.writeText(url).catch(() => {});
            window.UI.toast('Copied to clipboard');
          } else window.UI.toast(v + ' — saved');
        },
      });
    }

    function aaSheet() {
      window.UI.picker({
        title: 'Page Settings',
        options: ['Show Reader', 'Request Mobile Site', 'Website Settings…', 'Open in New Tab', 'Privacy Report'],
        selected: null,
        onPick: (v) => {
          if (v === 'Open in New Tab') {
            const u = currentURL();
            if (u) window.open(u, '_blank', 'noopener');
            else window.UI.toast('No page open');
          } else if (v === 'Privacy Report') {
            window.UI.alert({ title: 'Privacy Report', msg: 'Safari prevented 23 trackers from profiling you over the last seven days (simulated).', buttons: [{ label: 'OK', primary: true }] });
          } else window.UI.toast(v + ' (simulated)');
        },
      });
    }

    /* ---------- api ---------- */
    function clearData() {
      tabs = [newTab()];
      active = 0;
      if (container) { paint(); showTabs(false); }
    }

    return { mount, unmount, clearData };
  })();

  window.SafariApp = SafariApp;
})();
