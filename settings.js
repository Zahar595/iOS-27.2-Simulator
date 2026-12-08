/* ============ iOS 27.2 Simulator — Settings app (iPhone 18 · iOS 27.2) ============ */
(function () {
  const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const C = {
    blue: '#007AFF', red: '#FF3B30', green: '#34C759', orange: '#FF9500',
    yellow: '#FFCC00', teal: '#5AC8FA', indigo: '#5856D6', pink: '#FF2D55',
    purple: '#AF52DE', gray: '#8E8E93', brown: '#A2845E', mint: '#00C7BE',
    graphite: '#636366', navy: '#1C315E',
  };

  /* ---- row builders ---- */
  const link = (label, page, o = {}) => ({ type: 'link', label, page, ...o });
  const tog = (label, key, o = {}) => ({ type: 'toggle', label, key, ...o });
  const val = (label, value, o = {}) => ({ type: 'value', label, value, ...o });
  const pick = (label, key, options, o = {}) => ({ type: 'picker', label, key, options, ...o });
  const act = (label, a, o = {}) => ({ type: 'action', label, act: a, ...o });
  const note = (text) => ({ type: 'note', text });
  const ic = (name, color) => ({ icon: name, color });

  const stub = (title, rows, back) => ({
    title, back,
    groups: [{ rows: rows || [val('Status', 'Off')] }],
  });

  /* ================= PAGES ================= */
  const pages = {};

  /* --- Apple Account: nothing pre-made — the user creates their own --- */
  pages.appleAccount = {
    title: 'Apple Account',
    groups: [
      {
        rows: [{
          type: 'custom',
          render(el, ctx) {
            const email = window.Store.get('accEmail');
            const name = window.Store.get('accName');
            const signed = !!email;
            if (!signed) {
              el.innerHTML = `
                <div class="s-group acc-card">
                  <div class="acc-hero">👤</div>
                  <h3 class="acc-title">Create your Apple Account</h3>
                  <p class="acc-sub">No account is pre-made — create your own in seconds. It stays only on this device, everything remains free.</p>
                  <input class="acc-input" id="accNameI" placeholder="First and last name" autocomplete="off">
                  <input class="acc-input" id="accEmailI" placeholder="name@example.com" type="email" autocomplete="off">
                  <input class="acc-input" id="accPassI" placeholder="Password (6+ characters)" type="password" autocomplete="new-password">
                  <button class="acc-btn primary" id="accCreate">Create Account</button>
                  <div class="acc-or">or sign in with an existing account</div>
                  <input class="acc-input" id="accSignEmailI" placeholder="Apple ID (email)" type="email" autocomplete="username">
                  <button class="acc-btn" id="accSignIn">Sign In</button>
                  <div class="acc-err" id="accErr" hidden></div>
                </div>
                <div class="s-group">
                  <div class="s-gfooter" style="padding:10px 16px 14px">iCloud, Find My and backups unlock once you create your account. This simulator never sends your data anywhere — no ads, no tracking.</div>
                </div>`;
              const err = (m) => { const e2 = el.querySelector('#accErr'); e2.textContent = m; e2.hidden = false; };
              el.querySelector('#accCreate').addEventListener('click', () => {
                const n = el.querySelector('#accNameI').value.trim();
                const em = el.querySelector('#accEmailI').value.trim();
                const pw = el.querySelector('#accPassI').value;
                if (n.length < 2) return err('Enter your first and last name.');
                if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)) return err('Enter a valid email address.');
                if (pw.length < 6) return err('Password must be at least 6 characters.');
                window.Store.set('accName', n);
                window.Store.set('accEmail', em.toLowerCase());
                window.UI.toast(`Welcome, ${n.split(' ')[0]} — account created ✓`);
                ctx.refresh();
              });
              el.querySelector('#accSignIn').addEventListener('click', () => {
                const em = el.querySelector('#accSignEmailI').value.trim();
                if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)) return err('Enter a valid Apple ID.');
                const base = em.split('@')[0].replace(/[._-]+/g, ' ');
                const n = base.replace(/\b\w/g, (c) => c.toUpperCase());
                window.Store.set('accName', n);
                window.Store.set('accEmail', em.toLowerCase());
                window.UI.toast(`Signed in as ${em}`);
                ctx.refresh();
              });
            } else {
              const rowBtn = (label, page) => `<button class="s-row tappable" data-go="${page}"><span class="s-label">${label}</span><span class="s-chevron">${ICONS.chevron}</span></button>`;
              el.innerHTML = `
                <div class="s-group" style="margin-top:4px">
                  <div class="s-profile" style="cursor:default">
                    <div class="s-avatar">${esc((name || email)[0].toUpperCase())}</div>
                    <div class="s-profile-info">
                      <div class="s-profile-name">${esc(name || email)}</div>
                      <div class="s-profile-sub">${esc(email)}</div>
                    </div>
                  </div>
                </div>
                <div class="s-group">
                  ${rowBtn('Personal Information', 'accInfo')}
                  ${rowBtn('Sign-In & Security', 'accSecurity')}
                  <div class="s-row"><span class="s-label">Payment & Shipping</span><span class="s-value">None</span></div>
                  ${rowBtn('iCloud', 'accIcloud')}
                  <div class="s-row"><span class="s-label">Family Sharing</span><span class="s-value">Not Set Up</span></div>
                  ${rowBtn('Find My', 'accFindMy')}
                </div>
                <div class="s-group">
                  <button class="s-row tappable center red" id="accSignOut"><span class="s-label">Sign Out</span></button>
                </div>
                <div class="s-group">
                  <div class="s-gfooter" style="padding:10px 16px 14px">Your Apple Account is used for iCloud, Find My and device backups on this iPhone.</div>
                </div>`;
              el.querySelectorAll('[data-go]').forEach((b) => b.addEventListener('click', () => ctx.push(b.dataset.go)));
              el.querySelector('#accSignOut').addEventListener('click', () => {
                window.UI.alert({
                  title: 'Sign Out?',
                  msg: 'Your account data will be removed from this iPhone (simulated).',
                  buttons: [
                    { label: 'Cancel' },
                    { label: 'Sign Out', danger: true, onClick: () => {
                      window.Store.set('accName', '');
                      window.Store.set('accEmail', '');
                      window.UI.toast('Signed out');
                      ctx.refresh();
                    } },
                  ],
                });
              });
            }
          },
        }],
      },
    ],
  };
  pages.accInfo = stub('Personal Information', [
    val('Name', '', { live: () => window.Store.get('accName') || 'Not set' }),
    val('Date of Birth', 'Not Set'),
    val('Email', '', { live: () => window.Store.get('accEmail') || 'Not set' }),
    val('Phone Number', '+48 •• ••• 42'),
  ]);
  pages.accSecurity = stub('Sign-In & Security', [
    val('Password', '••••••••'), val('Two-Factor Authentication', 'On'),
    val('Recovery Contacts', 'None'), val('Recovery Keys', 'Not Set Up'),
  ]);
  pages.accIcloud = stub('iCloud', [
    val('Storage', '5 GB of 5 GB'), { type: 'custom', render(el) {
      el.innerHTML = `<div class="s-group"><div style="padding:14px 16px"><div class="s-batt-track" style="margin:0"><i style="width:64%;background:linear-gradient(90deg,#0a84ff,#5ac8fa)"></i></div><div style="font-size:13px;color:var(--label2);margin-top:8px">3.2 GB used · Backups, iCloud Drive, Photos</div></div></div>`;
    } },
    tog('iCloud Backup', 'icloudBackup'),
    val('iCloud Mail', 'On'), val('Private Relay', 'On'),
  ]);
  pages.accFindMy = stub('Find My', [
    tog('Find My iPhone', 'findMy'), val('Find My Network', 'On'), val('Send Last Location', 'On'),
  ]);

  /* --- Wi-Fi --- */
  pages.wifi = {
    title: 'Wi-Fi',
    groups: [
      { rows: [tog('Wi-Fi', 'wifi')] },
      { rows: [tog('Ask to Join Networks', 'askJoin')] },
      {
        header: 'Known Network',
        rows: [{
          type: 'custom', render(el, app) {
            const on = window.Store.get('wifi') && !window.Store.get('airplane');
            const name = window.Store.get('wifiNet');
            el.innerHTML = `<div class="s-group">
              ${on ? `<div class="s-row has-icon"><span class="s-icon" style="background:${C.blue}">${ICONS.wifi}</span><span class="s-label">${name}</span><span class="s-check">${ICONS.check}</span></div>` : ''}
              <div class="s-row has-icon"><span class="s-icon" style="background:${C.gray}">${ICONS.wifi}</span><span class="s-label">Other Networks</span><span class="s-value">${on ? 'Searching…' : 'Off'}</span></div>
            </div>
            ${on ? `<div class="s-gheader" style="padding-left:32px">NETWORKS</div><div class="s-group">${['CoffeeHouse Free', 'NETGEAR-5G', 'Play-LTE-A1B2'].map(n => `
              <div class="s-row tappable has-icon" data-join="${n}"><span class="s-icon" style="background:${C.gray}">${ICONS.wifi}</span><span class="s-label">${n}</span><span class="s-value" style="display:flex;gap:5px;align-items:center">${ICONS.lockSmall}</span></div>`).join('')}
            </div>` : ''}
            <div class="s-group"><div class="s-row"><span class="s-label">Hotspot 2.0</span><span class="s-switch" data-key="hotspot2"></span></div></div>`;
            el.querySelectorAll('[data-join]').forEach(r => r.addEventListener('click', () => {
              window.Store.set('wifiNet', r.dataset.join);
              window.UI.toast(`Joined “${r.dataset.join}”`);
              app.refresh();
            }));
            const hs = el.querySelector('[data-key="hotspot2"]');
            hs.classList.toggle('on', !!window.Store.get('hotspot2'));
            hs.addEventListener('click', () => { window.Store.set('hotspot2', !window.Store.get('hotspot2')); hs.classList.toggle('on'); });
          },
        }],
        footer: 'Known networks are joined automatically. This is a simulated Wi-Fi list — no real network is used.',
      },
    ],
  };

  /* --- Bluetooth --- */
  pages.bluetooth = {
    title: 'Bluetooth',
    groups: [
      { rows: [tog('Bluetooth', 'bluetooth')] },
      {
        header: 'MY DEVICES',
        rows: [
          val('AirPods Pro 2', '', { live: () => (window.Store.get('bluetooth') && !window.Store.get('airplane') ? 'Connected' : 'Not Connected') }),
          val('Sony WH-1000XM5', '', { live: () => (window.Store.get('bluetooth') && !window.Store.get('airplane') ? 'Not Connected' : 'Not Connected') }),
          val('Polar H10', '', { live: () => (window.Store.get('bluetooth') ? 'Not Connected' : 'Off') }),
        ],
        footer: 'Bluetooth accessories must be paired before use.',
      },
      {
        header: 'OTHER DEVICES',
        rows: [val('Searching…', '', { live: () => (window.Store.get('bluetooth') && !window.Store.get('airplane') ? '—' : 'Bluetooth is off') })],
      },
    ],
  };

  /* --- Cellular --- */
  pages.cellular = {
    title: 'Cellular',
    groups: [
      { rows: [tog('Cellular Data', 'cellular')] },
      {
        rows: [
          link('Cellular Data Options', 'cellularData', { value: '' }),
          tog('Wi-Fi Assist', 'wifiAssist'),
        ],
      },
      {
        header: 'USAGE',
        rows: [val('Safari', '482.1 MB'), val('System Services', '128.4 MB'), val('Mail', '12.2 MB')],
        footer: 'Cellular usage resets when you tap “Reset Statistics”.',
      },
      { rows: [act('Reset Statistics', 'resetStats', { center: true })] },
    ],
  };
  pages.cellularData = {
    title: 'Cellular Data Options',
    groups: [
      { rows: [pick('Voice & Data', 'voiceData', ['5G Auto', '5G On', 'LTE']), pick('Data Roaming', 'roaming', ['Off', 'On'])] },
      { rows: [tog('Low Data Mode', 'lowData')] },
    ],
  };

  /* --- Personal Hotspot --- */
  pages.hotspot = {
    title: 'Personal Hotspot',
    groups: [
      { rows: [tog('Personal Hotspot', 'hotspot')] },
      { rows: [tog('Allow Others to Join', 'hotspotJoin')] },
      { rows: [val('Wi-Fi Password', 'ios27simulator')] },
      {
        rows: [{
          type: 'custom', render(el, app) {
            el.innerHTML = `<div class="s-group"><div class="s-row tappable center blue" id="pwRow"><span class="s-label" style="flex:0 0 auto">Change Password…</span></div></div>`;
            el.querySelector('#pwRow').addEventListener('click', () => {
              window.UI.alert({ title: 'Wi-Fi Password', msg: 'Password editing is simulated in this free simulator.', buttons: [{ label: 'OK', primary: true }] });
            });
          },
        }],
        footer: 'When Personal Hotspot is on, nearby devices can join this iPhone using Wi-Fi, Bluetooth or USB.',
      },
    ],
  };

  /* --- Notifications --- */
  pages.notifications = {
    title: 'Notifications',
    groups: [
      { rows: [pick('Show Previews', 'showPreviews', ['Always', 'When Unlocked', 'Never']), tog('Announce Notifications', 'announce')] },
      {
        header: 'NOTIFICATION STYLE',
        rows: [
          { ...val('Safari', 'Banners, Sounds'), icon: 'safari', color: C.blue, type: 'value' },
          { ...val('Settings', 'Banners'), icon: 'gear', color: C.gray, type: 'value' },
        ],
        footer: 'Only apps installed on this iPhone appear here.',
      },
      { rows: [link('Siri Suggestions', 'notifSiri', { value: 'On' })] },
    ],
  };
  pages.notifSiri = stub('Siri Suggestions', [tog('Suggest from Siri', 'siriSuggest'), tog('Learn from this App', 'siriLearn')]);

  /* --- Sounds --- */
  pages.sounds = {
    title: 'Sounds & Haptics',
    groups: [
      { rows: [{ type: 'ringer', label: 'Ringer and Alerts', key: 'ringer' }] },
      { rows: [tog('Vibrate on Ring', 'vibRing'), tog('Vibrate on Silence', 'vibSilent')] },
      {
        rows: [
          pick('Ringtone', 'ringtone', ['Reflection', 'Spotlight', 'Chord', 'Signal', 'Note']),
          pick('Text Tone', 'textTone', ['Note', 'Chime', 'Ding', 'Pop']),
        ],
      },
      { rows: [tog('Keyboard Clicks', 'kbdClicks'), tog('Lock Sound', 'lockSound')] },
      { rows: [link('Headphone Safety', 'headSafety', { value: 'On' })] },
    ],
  };
  pages.headSafety = stub('Headphone Safety', [
    tog('Headphone Notifications', 'headNotif'), val('Reduce Loud Sounds', 'On'),
  ]);

  /* --- Focus --- */
  const focusNames = ['Do Not Disturb', 'Personal', 'Sleep', 'Work', 'Driving'];
  focusNames.forEach((n) => {
    const slug = n.toLowerCase().replace(/\s+/g, '');
    pages['focus_' + slug] = {
      title: n,
      groups: [
        { rows: [tog(n, 'focus_' + slug)] },
        { rows: [tog('Focus Status', 'focusStatus_' + slug), pick('Share Focus Status', 'focusShare_' + slug, ['On', 'Off'])] },
        { rows: [val('Schedule', 'None'), val('Smart Activation', 'Off')] },
        { rows: [note('A Focus filters notifications and Home Screen pages while it is on.')] },
      ],
    };
  });
  pages.focus = {
    title: 'Focus',
    groups: [
      { rows: [tog('Focus Status', 'focusStatus')] },
      { rows: focusNames.map((n) => {
        const slug = n.toLowerCase().replace(/\s+/g, '');
        return link(n, 'focus_' + slug, {
          icon: slug === 'dnd' || slug === 'donotdisturb' ? 'focus' : (slug === 'sleep' ? 'time' : 'focus'),
          color: slug === 'donotdisturb' ? C.indigo : (slug === 'sleep' ? C.teal : (slug === 'work' ? C.red : C.purple)),
          value: '', live: () => (window.Store.get('focus_' + slug) ? 'On' : 'Off'),
        });
      }) },
      { rows: [link('Focus Filters', 'focusFilters', { value: '2' })] },
    ],
  };
  pages.focusFilters = stub('Focus Filters', [val('Mail', 'Off'), val('Messages', 'Off'), val('Safari', 'Off')]);

  /* --- Screen Time --- */
  pages.screenTime = {
    title: 'Screen Time',
    groups: [
      {
        rows: [{
          type: 'custom', render(el, app) {
            if (!window.Store.get('screentime')) {
              el.innerHTML = `<div class="s-cta"><button id="stOn">Turn On Screen Time</button></div>
                <div class="s-group" style="margin-top:14px"><div class="s-row" style="background:transparent"><span class="s-label wrap" style="white-space:normal;color:var(--label2);font-size:14px">Screen Time provides detailed reports on how you use your iPhone and lets you set limits for yourself or your family.</span></div></div>`;
              el.querySelector('#stOn').addEventListener('click', () => { window.Store.set('screentime', true); app.refresh(); });
            } else {
              el.innerHTML = `
                <div class="s-batt-hero"><div class="num" style="font-size:44px">4h 12m</div><div class="cap">Daily Average · last 7 days</div></div>
                <div class="s-group" style="margin-top:12px">
                  <div class="s-row"><span class="s-label">Pickups</span><span class="s-value">63 per day</span></div>
                  <div class="s-row"><span class="s-label">Most Used</span><span class="s-value">Safari</span></div>
                  <div class="s-row"><span class="s-label">Notifications</span><span class="s-value">148 per day</span></div>
                </div>`;
            }
          },
        }],
      },
      {
        rows: [
          link('App Limits', 'stLimits', { value: 'None' }),
          link('Always Allowed', 'stAllowed', { value: 'Safari, Settings' }),
          link('Downtime', 'stDowntime', { value: 'Off' }),
        ],
      },
      {
        rows: [
          tog('Share Across Devices', 'stShare'),
          act('Turn Off Screen Time', 'screenTimeOff', { center: true, red: true }),
        ],
      },
    ],
  };
  pages.stLimits = stub('App Limits', [val('No Limits', 'Add One'), note('Limits apply to categories and individual apps.')]);
  pages.stAllowed = stub('Always Allowed', [val('Safari', 'Allowed'), val('Settings', 'Allowed')]);
  pages.stDowntime = stub('Downtime', [tog('Downtime', 'downtime'), val('Schedule', 'None')]);

  /* --- General --- */
  pages.general = {
    title: 'General',
    groups: [
      { rows: [link('About', 'about', { icon: 'gear', color: C.gray }), link('Software Update', 'softwareUpdate', { icon: 'update', color: C.blue, value: '', live: () => 'Up to Date' })] },
      { rows: [link('AirDrop & Handoff', 'airdrop', { icon: 'airdrop', color: C.blue, value: '', live: () => window.Store.get('airdrop') }), link('iPhone Storage', 'storage', { icon: 'storage', color: C.gray, value: '', live: () => '187.4 GB free' })] },
      { rows: [pick('Background App Refresh', 'bgRefresh', ['Off', 'Wi-Fi', 'Wi-Fi & Cellular'], { icon: 'home', color: C.indigo })] },
      { rows: [link('Date & Time', 'dateTime', { icon: 'date', color: C.gray }), link('Keyboard', 'keyboardPage', { icon: 'keyboard', color: C.gray }), link('Language & Region', 'langRegion', { icon: 'lang', color: C.blue })] },
      { rows: [val('Dictionary', 'English, Polish', { icon: 'lang', color: C.gray }), link('VPN & Device Management', 'vpn', { icon: 'privacy', color: C.gray, value: '', live: () => 'Not Configured' })] },
      { rows: [link('Transfer or Reset iPhone', 'resetPage', { icon: 'reset', color: C.blue })] },
      { rows: [act('Shut Down', 'shutdown', { center: true, red: true })] },
    ],
  };

  pages.about = {
    title: 'About',
    groups: [
      { rows: [val('Name', 'iPhone 18')] },
      {
        rows: [
          val('Software Version', '27.2 (24C100)'),
          val('Model Name', 'iPhone 18 Pro'),
          val('Model Number', 'MDY23PL/A'),
          val('Serial Number', 'DX3QK9X2J1'),
          val('Storage Capacity', '256 GB'),
          val('Available Storage', '187.4 GB'),
          val('Carrier', 'Play — PL'),
          val('Wi-Fi Address', 'A4:83:E7:2B:19:0C'),
          val('Bluetooth Address', 'A4:83:E7:2B:19:0D'),
          val('Modem Firmware', '4.11.02'),
          val('IMEI', '35 869011 047283 1'),
        ],
      },
      {
        rows: [
          val('Network', '5G'), val('Songs', '0'), val('Videos', '0'), val('Photos', '128'),
          val('Applications', '2'),
        ],
        footer: 'iOS 27.2 · Model A3501 · Designed by Apple in California. This simulator is not affiliated with Apple Inc.',
      },
    ],
  };

  pages.softwareUpdate = {
    title: 'Software Update',
    groups: [{
      rows: [{
        type: 'custom', render(el, app) {
          el.innerHTML = `
            <div class="s-su-hero">
              <div class="s-su-check">${ICONS.check}</div>
              <div class="s-su-title">iOS 27.2</div>
              <div class="s-su-sub">Your iPhone is up to date.</div>
              <div class="s-su-version"><b>iOS 27.2</b><span>This update contains bug fixes and improvements, including a new Start Screen experience, updated Safari and refined Settings for iPhone 18.</span></div>
            </div>
            <div class="s-group" style="margin-top:10px"><div class="s-row tappable" id="autoUpd"><span class="s-label">Automatic Updates</span><span class="s-value">On</span><span class="s-chevron">${ICONS.chevron}</span></div></div>`;
          el.querySelector('#autoUpd').addEventListener('click', () => {
            window.UI.picker({ title: 'Automatic Updates', options: ['On', 'Off'], selected: 'On', onPick: () => window.UI.toast('Automatic Updates: On') });
          });
        },
      }],
      footer: 'Checked just now. iOS 27.2 is the latest version for this simulator.',
    }],
  };

  pages.airdrop = {
    title: 'AirDrop & Handoff',
    groups: [
      { rows: [pick('AirDrop', 'airdrop', ['Receiving Off', 'Contacts Only', 'Everyone for 10 Minutes'])] },
      { rows: [tog('AirPlay & Handoff', 'handoff'), tog('Continuity Camera', 'continuity'), tog('Continuity Blur', 'continuityBlur')] },
    ],
  };

  pages.storage = {
    title: 'iPhone Storage',
    groups: [{
      rows: [{
        type: 'custom', render(el) {
          const segs = [
            ['System', 26, '#8e8e93'], ['Photos', 34, '#ff2d55'], ['Safari', 8, '#0a84ff'],
            ['Media', 14, '#af52de'], ['Apps', 12, '#34c759'], ['Free', 6, '#c7c7cc'],
          ];
          el.innerHTML = `
            <div class="s-group" style="padding:14px 16px">
              <div class="s-storage-bar">${segs.map(([n, p, c]) => `<span style="width:${p}%;background:${c}"></span>`).join('')}</div>
              <div class="s-legend">${segs.map(([n, p, c]) => `<span><i style="background:${c}"></i>${n}</span>`).join('')}</div>
            </div>
            <div class="s-group">
              ${[['System', '68.2 GB'], ['Photos', '54.1 GB'], ['Safari', '12.4 GB'], ['Media', '18.9 GB'], ['iOS', '9.7 GB']].map(([n, s]) => `<div class="s-row tappable"><span class="s-label">${n}</span><span class="s-value">${s}</span><span class="s-chevron">${ICONS.chevron}</span></div>`).join('')}
            </div>`;
        },
      }],
      footer: 'Storage figures are simulated for this demo device (256 GB model).',
    }],
  };

  pages.dateTime = {
    title: 'Date & Time',
    groups: [
      { rows: [tog('24-Hour Time', 'h24'), tog('Set Automatically', 'setTime')] },
      { rows: [val('Time Zone', 'Europe/Warsaw'), { type: 'value', label: 'Date', value: '', live: () => new Date().toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' }) }] },
      { rows: [note('The simulator clock follows your device time zone.')] },
    ],
  };

  pages.keyboardPage = {
    title: 'Keyboard',
    groups: [
      { rows: [tog('Auto-Capitalization', 'autoCap'), tog('Auto-Correction', 'autoCorr'), tog('Smart Punctuation', 'smartPunct'), tog('Check Spelling', 'checkSpell')] },
      { rows: [tog('Enable Dictation', 'dictation')] },
      { rows: [link('Keyboards', 'keyboardsAdd', { value: '', live: () => 'English (US), Polish' })] },
    ],
  };
  pages.keyboardsAdd = stub('Keyboards', [val('English (US)', 'QWERTY'), val('Polish', 'QWERTY'), val('Emoji', '—')]);

  pages.langRegion = {
    title: 'Language & Region',
    groups: [
      { rows: [pick('Region', 'region', ['Poland', 'United States', 'United Kingdom', 'Germany', 'France'])] },
      { rows: [pick('Calendar', 'calendar', ['Gregorian', 'Polish']), pick('Temperature Unit', 'tempUnit', ['Celsius', 'Fahrenheit'])] },
      { rows: [val('Language', 'English'), val('Preferred Language Order', 'English, Polski')] },
    ],
  };

  pages.vpn = {
    title: 'VPN & Device Management',
    groups: [
      { rows: [val('VPN', 'Not Connected')] },
      { rows: [link('Add VPN Configuration…', 'vpnAdd', { center: true, blue: true })] },
      { rows: [note('No configuration profiles are installed on this iPhone.')] },
    ],
  };
  pages.vpnAdd = stub('Add VPN', [val('Type', 'IKEv2'), val('Description', '—')]);

  pages.resetPage = {
    title: 'Transfer or Reset iPhone',
    groups: [
      { rows: [link('Prepare for New iPhone', 'resetPrep', { value: '' })] },
      { rows: [act('Reset', 'resetSheet', { center: true, blue: true })] },
      { rows: [act('Erase All Content and Settings', 'eraseAll', { center: true, red: true })] },
      { rows: [note('Erasing restarts the simulator from the boot screen with default settings.')] },
    ],
  };
  pages.resetPrep = stub('Prepare for New iPhone', [val('iCloud Backup', 'On'), val('Apps & Data', 'Back Up Now')]);

  /* --- Control Center --- */
  pages.controlCenter = {
    title: 'Control Center',
    groups: [
      { rows: [tog('Access Within Apps', 'ccAccess')] },
      {
        header: 'INCLUDED CONTROLS',
        rows: [
          val('Flashlight', 'Included', { icon: 'display', color: C.yellow }),
          val('Timer', 'Included', { icon: 'time', color: C.gray }),
          val('Calculator', 'Included', { icon: 'control', color: C.gray }),
          val('Camera', 'Included', { icon: 'camera', color: C.gray }),
          val('Low Power Mode', 'Included', { icon: 'battery', color: C.yellow }),
          val('Screen Recording', 'Included', { icon: 'display', color: C.purple }),
          val('Magnifier', 'Included', { icon: 'eye', color: C.gray }),
          val('Focus', 'Included', { icon: 'focus', color: C.indigo }),
          val('Screen Mirroring', 'Included', { icon: 'home', color: C.blue }),
          val('Sound Recognition', 'Included', { icon: 'mic', color: C.pink }),
        ],
        footer: 'Swipe down from the top-right corner of the screen to open Control Center.',
      },
    ],
  };

  /* --- Display & Brightness --- */
  pages.display = {
    title: 'Display & Brightness',
    groups: [
      {
        header: 'APPEARANCE',
        rows: [{
          type: 'custom', render(el, app) {
            el.innerHTML = `<div class="s-group" style="padding:14px 16px 6px">
              <div class="s-cards">
                <button class="s-card" data-app2="light"><span class="s-card-preview s-card-prev-light"></span><span class="s-card-label">Light</span></button>
                <button class="s-card" data-app2="dark"><span class="s-card-preview s-card-prev-dark"></span><span class="s-card-label">Dark</span></button>
                <button class="s-card" data-app2="auto"><span class="s-card-preview s-card-prev-auto"></span><span class="s-card-label">Auto</span></button>
              </div></div>`;
            const cur = window.Store.get('appearance') || 'light';
            el.querySelectorAll('.s-card').forEach((c) => {
              if (c.dataset.app2 === cur) c.classList.add('sel');
              c.addEventListener('click', () => { window.Store.set('appearance', c.dataset.app2); app.refresh(); });
            });
          },
        }],
      },
      { rows: [{ type: 'brightness', label: 'Brightness', key: 'brightness' }] },
      { rows: [tog('True Tone', 'truetone'), link('Night Shift', 'nightShift', { value: '', live: () => 'Off' })] },
      {
        rows: [
          pick('Auto-Lock', 'autolock', ['30 Seconds', '1 Minute', '2 Minutes', '5 Minutes', 'Never']),
          link('Text Size', 'textSizePage', { value: '', live: () => Math.round((window.Store.get('textScale') || 1) * 100) + '%' }),
        ],
      },
      { rows: [tog('Always On Display', 'alwayson'), tog('Auto-Brightness', 'autobright'), tog('Raise to Wake', 'raiseWake')] },
    ],
  };
  pages.nightShift = {
    title: 'Night Shift',
    groups: [
      { rows: [tog('Manually Enable Until Tomorrow', 'nightMan')] },
      { rows: [pick('Schedule', 'nightSched', ['Off', 'Sunset to Sunrise', 'Custom Schedule'])] },
      { rows: [{ type: 'ringer', label: 'Color Temperature', key: 'warmth' }] },
    ],
  };
  pages.textSizePage = {
    title: 'Text Size',
    groups: [
      { rows: [{ type: 'brightness', label: 'Text Size', key: 'textScale', min: 0.9, max: 1.3, step: 0.05 }] },
      { rows: [tog('Bold Text', 'boldText')] },
      { rows: [note('Text Size affects Settings and Safari labels in this simulator.')] },
    ],
  };

  /* --- Home Screen --- */
  pages.homeScreen = {
    title: 'Home Screen & App Library',
    groups: [
      { rows: [pick('Newly Downloaded Apps', 'newApps', ['Add to Home Screen', 'Add to App Library Only'])] },
      { rows: [tog('Show in Search', 'homeSearch'), tog('Notification Badges', 'notifBadges')] },
      { rows: [val('Home Screen Pages', '1'), val('App Library', 'Shown')] },
      { rows: [act('Reset Home Screen Layout', 'resetLayout', { center: true, blue: true })] },
      { rows: [note('All 31 apps live on the two-page Start Screen behind the glass dock — swipe left or right to browse them.')] },
    ],
  };

  /* --- Accessibility --- */
  pages.accessibility = {
    title: 'Accessibility',
    groups: [
      {
        header: 'VISION',
        rows: [
          link('VoiceOver', 'accVoiceOver', { icon: 'access', color: C.blue, value: '', live: () => (window.Store.get('voiceOver') ? 'On' : 'Off') }),
          link('Zoom', 'accZoom', { icon: 'eye', color: C.indigo, value: 'Off' }),
          link('Display & Text Size', 'accessDisplay', { icon: 'display', color: C.blue }),
          link('Spoken Content', 'accSpoken', { icon: 'sound', color: C.indigo, value: 'Off' }),
          link('Audio Description', 'accAudioDesc', { icon: 'mic', color: C.indigo, value: 'Off' }),
        ],
      },
      {
        header: 'PHYSICAL AND MOTOR',
        rows: [
          link('Touch', 'accTouch', { icon: 'person', color: C.blue }),
          link('Switch Control', 'accSwitch', { icon: 'control', color: C.indigo, value: 'Off' }),
          link('Voice Control', 'accVoiceCtrl', { icon: 'mic', color: C.indigo, value: 'Off' }),
        ],
      },
      {
        header: 'HEARING',
        rows: [
          link('Hearing Devices', 'accHearing', { icon: 'sound', color: C.pink, value: 'Off' }),
          link('Sound Recognition', 'accSound', { icon: 'bell', color: C.pink, value: 'Off' }),
          link('RTT / TTY', 'accRTT', { icon: 'phone', color: C.pink, value: 'Off' }),
        ],
      },
      {
        header: 'GENERAL',
        rows: [
          link('Siri', 'accSiri', { icon: 'siri', color: C.purple, value: 'Off' }),
          tog('Guided Access', 'guided'),
          link('Accessibility Shortcut', 'accShortcut', { icon: 'access', color: C.gray, value: 'Triple-click Side Button' }),
        ],
      },
    ],
  };
  pages.accessDisplay = {
    title: 'Display & Text Size',
    groups: [
      { rows: [tog('Bold Text', 'boldText'), tog('Button Shapes', 'buttonShape'), tog('Reduce Transparency', 'reduceTrans')] },
      { rows: [tog('Increase Contrast', 'increaseContrast'), tog('Reduce Motion', 'reduceMotion')] },
      { rows: [{ type: 'brightness', label: 'Text Size', key: 'textScale', min: 0.9, max: 1.3, step: 0.05 }] },
    ],
  };
  pages.accTouch = {
    title: 'Touch',
    groups: [
      { rows: [tog('AssistiveTouch', 'assistive'), tog('Shake to Undo', 'shakeUndo'), tog('Reachability', 'reachability')] },
      { rows: [pick('Touch Accommodations', 'touchAccom', ['Off', 'On'])] },
    ],
  };
  pages.accVoiceOver = { title: 'VoiceOver', groups: [{ rows: [tog('VoiceOver', 'voiceOver'), tog('Speak Hints', 'speakHints')] }, { rows: [note('VoiceOver is simulated — it does not change how this website is read by screen readers.')] }] };
  pages.accZoom = stub('Zoom', [tog('Zoom', 'zoomMode'), pick('Zoom Style', 'zoomStyle', ['Full Screen', 'Window'])]);
  pages.accSpoken = stub('Spoken Content', [tog('Speak Selection', 'speakSel'), tog('Speak Screen', 'speakScreen')]);
  pages.accAudioDesc = stub('Audio Description', [tog('Prefer Audio Descriptions', 'audioDesc')]);
  pages.accSwitch = stub('Switch Control', [tog('Switch Control', 'switchCtrl')]);
  pages.accVoiceCtrl = stub('Voice Control', [tog('Voice Control', 'voiceCtrl'), val('Language', 'English')]);
  pages.accHearing = stub('Hearing Devices', [val('MFi Hearing Devices', 'None')]);
  pages.accSound = stub('Sound Recognition', [tog('Sound Recognition', 'soundRec')]);
  pages.accRTT = stub('RTT / TTY', [tog('Software RTT', 'rtt')]);
  pages.accSiri = stub('Siri', [tog('Use Siri', 'siriAccess')]);
  pages.accShortcut = stub('Accessibility Shortcut', [val('Accessibility Shortcut', 'Triple-click Side Button'), val('Include', 'VoiceOver, Zoom')]);

  /* --- Wallpaper --- */
  pages.wallpaper = {
    title: 'Wallpaper',
    groups: [{
      rows: [{
        type: 'custom', render(el, app) {
          const wp = window.Store.get('wallpaper') || 'aurora';
          el.innerHTML = `
            <div class="s-group" style="padding:16px">
              <div style="display:flex;gap:16px;align-items:center">
                <div class="wp-${wp}" style="width:96px;height:170px;border-radius:16px;box-shadow:0 4px 14px rgba(0,0,0,0.25)"></div>
                <div style="flex:1">
                  <div style="font-size:17px;font-weight:600">iOS 27.2 Wallpaper</div>
                  <div style="font-size:13.5px;color:var(--label2);margin-top:4px">Dark &amp; Light variants included</div>
                  <button id="wpCustom" style="margin-top:12px;border:none;background:var(--accent);color:#fff;font-family:inherit;font-size:15px;font-weight:600;padding:9px 18px;border-radius:10px;cursor:pointer">Customise</button>
                </div>
              </div>
            </div>`;
          el.querySelector('#wpCustom').addEventListener('click', () => app.push('wallpaperPicker'));
        },
      }],
      footer: 'Wallpaper changes apply instantly to the Start Screen.',
    }],
  };
  pages.wallpaperPicker = {
    title: 'Choose Wallpaper',
    groups: [{
      rows: [{
        type: 'custom', render(el, app) {
          const wps = ['aurora', 'sunset', 'ocean', 'graphite', 'lime', 'rose'];
          const cur = window.Store.get('wallpaper') || 'aurora';
          el.innerHTML = `<div class="s-group" style="padding:14px 16px"><div class="s-wp-grid">${wps.map(w => `<button class="s-wp-tile wp-${w}${w === cur ? ' sel' : ''}" data-wp="${w}" aria-label="${w}"></button>`).join('')}</div></div>`;
          el.querySelectorAll('[data-wp]').forEach(t => t.addEventListener('click', () => {
            window.Store.set('wallpaper', t.dataset.wp);
            window.UI.toast('Wallpaper set');
            app.refresh();
          }));
        },
      }],
    }],
  };

  /* --- Siri --- */
  pages.siri = {
    title: 'Apple Intelligence & Siri',
    groups: [
      { rows: [tog('Apple Intelligence', 'appleIntel')] },
      { rows: [tog('Listen for “Siri”', 'listenSiri'), tog('Type to Siri', 'typeSiri')] },
      {
        rows: [
          val('Language', 'English (Poland)'),
          link('Siri Voice', 'siriVoice', { value: '', live: () => window.Store.get('siriVoice') || 'Voice 2' }),
          pick('Voice Feedback', 'siriFeedback', ['Always On', 'When Silent Mode Off', 'Never']),
        ],
      },
      { rows: [val('Siri & Dictation History', 'Deleted on demand')] },
      { rows: [act('Delete Siri & Dictation History', 'siriHistory', { center: true, red: true })] },
    ],
  };
  pages.siriVoice = stub('Siri Voice', [pick('Siri Voice', 'siriVoice', ['Voice 1', 'Voice 2', 'Voice 3']), val('Variety', 'Premium')]);

  /* --- Face ID --- */
  pages.faceid = {
    title: 'Face ID & Passcode',
    groups: [
      { rows: [val('Face ID', 'Set Up', { icon: 'face', color: C.green })] },
      {
        rows: [
          tog('iPhone Unlock', 'faceUnlock'),
          tog('Password Autofill', 'faceAutofill'),
          tog('Apple Pay', 'facePay'),
          tog('Require Attention for Face ID', 'faceAttention'),
        ],
      },
      { rows: [act('Set Up Alternate Appearance', 'altAppear', { center: true, blue: true }), act('Reset Face ID', 'resetFace', { center: true, red: true })] },
      { rows: [pick('Require Passcode', 'passDelay', ['Immediately', 'After 1 minute', 'After 5 minutes', 'After 15 minutes']), tog('Erase Data', 'eraseData')] },
      { rows: [note('Face ID data never leaves this device — everything here is simulated.')] },
    ],
  };

  /* --- Emergency SOS --- */
  pages.sos = {
    title: 'Emergency SOS',
    groups: [
      { rows: [tog('Call with Side Button', 'sosHold'), tog('Call with 5 Presses', 'sosFive'), tog('Auto Call', 'sosAuto')] },
      { rows: [val('Emergency Contacts', 'Not Set Up'), link('Add Emergency Contact…', 'sosAdd', { center: true, blue: true })] },
      { rows: [link('Medical ID', 'sosMedical', { value: '', live: () => 'Set Up' })] },
      { rows: [note('Emergency SOS is simulated and will not place real calls.')] },
    ],
  };
  pages.sosAdd = stub('Emergency Contact', [val('Relationship', '—'), val('Contact', '—')]);
  pages.sosMedical = stub('Medical ID', [val('Date of Birth', '—'), val('Allergies', 'None recorded'), val('Blood Type', 'Unknown')]);

  /* --- Battery --- */
  pages.battery = {
    title: 'Battery',
    groups: [{
      rows: [{
        type: 'custom', render(el) {
          const b = Math.round((window.Store.get('battery') || 87));
          el.innerHTML = `
            <div class="s-batt-hero"><div class="num">${b}%</div><div class="cap">Current Charge Level</div>
            <div class="s-batt-track"><i style="width:${b}%"></i></div></div>
            <div class="s-group" style="margin-top:8px">
              <div class="s-row"><span class="s-label">Battery Health</span><span class="s-value">100% — Maximum</span><span class="s-chevron">${ICONS.chevron}</span></div>
            </div>`;
        },
      }],
    },
    {
      rows: [tog('Low Power Mode', 'lowpower')],
      footer: 'Low Power Mode reduces background activity and turns the status-bar battery yellow.',
    },
    {
      rows: [link('Battery Health', 'battHealth', { value: '', live: () => '100%' })],
    },
    {
      header: 'USAGE BY APP (24H)',
      rows: [val('System', '21%'), val('Safari', '12%'), val('Settings', '2%')],
    },
  ],
  };
  pages.battHealth = {
    title: 'Battery Health',
    groups: [
      { rows: [val('Maximum Capacity', '100%'), val('Cycle Count', '41'), val('Manufacture Date', 'September 2026')] },
      { rows: [val('Peak Performance Capability', 'Normal')] },
      { rows: [tog('Optimised Battery Charging', 'optCharge')] },
    ],
  };

  /* --- Privacy & Security --- */
  pages.privacy = {
    title: 'Privacy & Security',
    groups: [
      { rows: [link('Location Services', 'locationPage', { icon: 'location', color: C.blue, value: '', live: () => (window.Store.get('location') ? 'On' : 'Off') })] },
      { rows: [link('Tracking', 'trackingPage', { icon: 'tracking', color: C.blue, value: '', live: () => (window.Store.get('sfTracking') ? 'On' : 'Off') })] },
      {
        header: 'SENSITIVE ACCESS',
        rows: [
          link('Contacts', 'pContacts', { icon: 'person', color: C.gray, value: '', live: () => (window.Store.get('accContacts') ? 'Safari' : 'None') }),
          link('Calendars', 'pCalendars', { icon: 'date', color: C.red, value: 'None' }),
          link('Reminders', 'pReminders', { icon: 'bell', color: C.red, value: 'None' }),
          link('Microphone', 'pMic', { icon: 'mic', color: C.pink, value: '', live: () => (window.Store.get('accMic') ? 'Safari' : 'None') }),
          link('Camera', 'pCamera', { icon: 'camera', color: C.gray, value: '', live: () => (window.Store.get('accCamera') ? 'Safari' : 'None') }),
          link('Photos', 'pPhotos', { icon: 'photos', color: C.teal, value: '', live: () => (window.Store.get('accPhotos') ? 'Safari' : 'None') }),
          link('Bluetooth', 'pBluetooth', { icon: 'bluetooth', color: C.blue, value: 'Off', live: () => (window.Store.get('bluetooth') ? 'Safari' : 'Off') }),
        ],
      },
      {
        rows: [
          link('Analytics & Improvements', 'analyticsPage', { icon: 'info', color: C.gray, value: '', live: () => (window.Store.get('analytics') ? 'On' : 'Off') }),
          link('Apple Advertising', 'advertisingPage', { icon: 'person', color: C.gray, value: 'Off' }),
        ],
      },
      { rows: [tog('Lockdown Mode', 'lockdown')] },
      { rows: [link('App Privacy Report', 'privacyReport', { value: '', live: () => 'Off' })] },
      { rows: [note('Location, camera and microphone toggles in this simulator only change what the UI shows — no real sensors are accessed.')] },
    ],
  };
  pages.locationPage = {
    title: 'Location Services',
    groups: [
      { rows: [tog('Location Services', 'location')] },
      {
        header: 'ALLOW WHILE USING APP',
        rows: [
          { type: 'value', label: 'Safari', value: '', icon: 'safari', color: C.blue, live: () => (window.Store.get('location') ? 'While Using App' : 'Never') },
          { type: 'value', label: 'Settings', value: '', icon: 'gear', color: C.gray, live: () => (window.Store.get('location') ? 'Never' : 'Never') },
        ],
        footer: 'System Services also use your location for Maps, Find My and time zone.',
      },
      { rows: [link('System Services', 'sysServices', { value: 'On' })] },
    ],
  };
  pages.sysServices = stub('System Services', [val('Location-Based Suggestions', 'On'), val('Find My iPhone', 'On'), val('Time Zone', 'On')]);
  pages.trackingPage = {
    title: 'Tracking',
    groups: [
      { rows: [tog('Allow Apps to Request to Track', 'sfTracking')] },
      { rows: [tog('Ask Apps Not to Track', 'askNoTrack')] },
      { rows: [note('Cross-site tracking prevention is also applied inside the simulated Safari.')] },
    ],
  };
  const pStub = (title, key) => ({
    title,
    groups: [
      { rows: [tog('Allow Access', key)] },
      { rows: [note(`Apps you allow can use your ${title.toLowerCase()} while running.`)] },
    ],
  });
  pages.pContacts = pStub('Contacts', 'accContacts');
  pages.pCalendars = pStub('Calendars', 'accCalendars');
  pages.pReminders = pStub('Reminders', 'accReminders');
  pages.pMic = pStub('Microphone', 'accMic');
  pages.pCamera = pStub('Camera', 'accCamera');
  pages.pPhotos = pStub('Photos', 'accPhotos');
  pages.pBluetooth = pStub('Bluetooth', 'accBluetooth');
  pages.analyticsPage = {
    title: 'Analytics & Improvements',
    groups: [
      { rows: [tog('Share iPhone Analytics', 'analytics')] },
      { rows: [tog('Share Siri & Dictation', 'shareSiri'), tog('Improve Health & Activity', 'improveHealth')] },
      { rows: [act('Delete All Analytics', 'delAnalytics', { center: true, red: true })] },
    ],
  };
  pages.advertisingPage = stub('Apple Advertising', [tog('Personalized Ads', 'personalAds')]);
  pages.privacyReport = stub('App Privacy Report', [val('Most Contacted Domains', '—'), val('Most Contacted Trackers', '—')]);

  /* --- Settings ▸ Safari --- */
  pages.safariSettings = {
    title: 'Safari',
    groups: [
      { rows: [pick('Search Engine', 'engine', ['Google', 'Yahoo!', 'Bing', 'DuckDuckGo', 'Ecosia'])] },
      { rows: [tog('Search with Suggestions', 'suggestions')] },
      {
        header: 'GENERAL',
        rows: [
          tog('Block Pop-ups', 'popups'),
          tog('Prevent Cross-Site Tracking', 'sfTracking'),
          pick('Hide IP Address', 'hideIP', ['From Trackers', 'Off']),
          pick('Cookies', 'cookies', ['Always Allow', 'Allow from Websites I Visit', 'Never Allow']),
          tog('Fraudulent Website Warning', 'fraud'),
        ],
      },
      {
        header: 'TAB BEHAVIOUR',
        rows: [
          pick('Open Links', 'openLinks', ['In New Tab', 'In Background']),
          pick('Tabs', 'tabLayout', ['Automatic', 'Grid', 'Compact']),
        ],
      },
      {
        header: 'SETTINGS FOR WEBSITES',
        rows: [
          pick('Camera Access', 'camAccess', ['Ask', 'Deny', 'Allow']),
          pick('Microphone Access', 'micAccess', ['Ask', 'Deny', 'Allow']),
          pick('Location Access', 'locAccess', ['Ask', 'Deny', 'Allow']),
        ],
      },
      { rows: [act('Clear History and Website Data', 'clearSafari', { center: true, red: true })] },
      { rows: [note('Private relaying of IP addresses is simulated; browsing history stays in this browser session only.')] },
    ],
  };

  /* ================= ROOT ================= */
  const root = {
    title: 'Settings',
    search: true,
    groups: [
      {
        rows: [{
          type: 'custom', render(el, app) {
            const email = window.Store.get('accEmail');
            const name = window.Store.get('accName');
            const signed = !!email;
            el.innerHTML = `<div class="s-group"><div class="s-profile" id="acctRow">
              <div class="s-avatar ${signed ? '' : 'ghost'}">${signed ? esc((name || email)[0].toUpperCase()) : '👤'}</div>
              <div class="s-profile-info">
                <div class="s-profile-name">${signed ? esc(name || email) : 'Sign in to your iPhone'}</div>
                <div class="s-profile-sub">${signed ? esc(email) : 'No account pre-made — create your own, free & local'}</div>
              </div>
              <span class="s-chevron">${ICONS.chevron}</span>
            </div></div>`;
            el.querySelector('#acctRow').addEventListener('click', () => app.push('appleAccount'));
          },
        }],
      },
      {
        rows: [
          tog('Airplane Mode', 'airplane', { icon: 'airplane', color: C.orange }),
          link('Wi-Fi', 'wifi', { icon: 'wifi', color: C.blue, value: '', live: () => (!window.Store.get('airplane') && window.Store.get('wifi') ? window.Store.get('wifiNet') : 'Off') }),
          link('Bluetooth', 'bluetooth', { icon: 'bluetooth', color: C.blue, value: '', live: () => (!window.Store.get('airplane') && window.Store.get('bluetooth') ? 'On' : 'Off') }),
          link('Cellular', 'cellular', { icon: 'cellular', color: C.green, value: '', live: () => (window.Store.get('airplane') || !window.Store.get('cellular') ? 'Off' : '5G') }),
          link('Personal Hotspot', 'hotspot', { icon: 'hotspot', color: C.green, value: '', live: () => (window.Store.get('hotspot') ? 'On' : 'Off') }),
        ],
      },
      {
        rows: [
          link('Notifications', 'notifications', { icon: 'bell', color: C.red }),
          link('Sounds & Haptics', 'sounds', { icon: 'sound', color: C.pink }),
          link('Focus', 'focus', { icon: 'focus', color: C.indigo, value: '', live: () => (window.Store.get('focus_donotdisturb') ? 'On' : 'Off') }),
          link('Screen Time', 'screenTime', { icon: 'time', color: C.purple, value: '', live: () => (window.Store.get('screentime') ? 'On' : 'Off') }),
        ],
      },
      {
        rows: [
          link('General', 'general', { icon: 'gear', color: C.gray }),
          link('Control Center', 'controlCenter', { icon: 'control', color: C.gray }),
          link('Display & Brightness', 'display', { icon: 'display', color: C.blue }),
          link('Home Screen & App Library', 'homeScreen', { icon: 'home', color: C.blue }),
          link('Accessibility', 'accessibility', { icon: 'access', color: C.indigo }),
          link('Wallpaper', 'wallpaper', { icon: 'image', color: C.teal }),
          link('Apple Intelligence & Siri', 'siri', { icon: 'siri', color: C.purple }),
          link('Face ID & Passcode', 'faceid', { icon: 'face', color: C.green }),
          link('Emergency SOS', 'sos', { icon: 'sos', color: C.red }),
          link('Battery', 'battery', { icon: 'battery', color: C.green }),
          link('Privacy & Security', 'privacy', { icon: 'privacy', color: C.blue }),
        ],
      },
      {
        rows: [
          link('App Store', 'appStoreSettings', { icon: 'download', color: C.blue }),
          link('Safari', 'safariSettings', { icon: 'safari', color: C.blue }),
        ],
      },
      {
        rows: [note('iOS 27.2 (24C100) · iPhone 18 Pro · Free simulator with the App Store and 31 apps included.')],
      },
    ],
  };

  /* --- App Store --- */
  pages.appStoreSettings = {
    title: 'App Store',
    groups: [
      { rows: [tog('Automatic Downloads', 'autoDownloads'), tog('App Updates', 'autoUpdates')] },
      { rows: [tog('In-App Purchases', 'inAppPurch'), tog('Offload Unused Apps', 'offloadApps')] },
      { rows: [note('Open the App Store icon on the Start Screen to browse and install apps — all downloads are simulated.')] },
    ],
  };

  /* ================= RENDERER ================= */
  const SettingsApp = (() => {
    let container = null;
    let stack = [];
    let animating = false;
    let liveId = 0;
    let liveFns = new Map();

    const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

    function resolve(v) { return typeof v === 'function' ? v() : v; }

    function switchHTML(key) {
      return `<span class="s-switch${window.Store.get(key) ? ' on' : ''}" data-key="${key}" role="switch"></span>`;
    }

    function rowHTML(r) {
      if (r.type === 'note') return '';
      const icon = r.icon ? `<span class="s-icon" style="background:${r.color || C.gray}">${ICONS[r.icon] || ''}</span>` : '';
      const chev = r.type === 'link' ? `<span class="s-chevron">${ICONS.chevron}</span>` : '';
      const cls = ['s-row'];
      if (r.type === 'link' || r.type === 'picker') cls.push('tappable');
      if (r.icon) cls.push('has-icon');
      if (r.center) cls.push('center');
      if (r.red) cls.push('red');
      if (r.blue) cls.push('blue');
      let inner = icon + `<span class="s-label${r.wrap ? ' wrap' : ''}">${esc(r.label)}</span>`;

      if (r.type === 'toggle') {
        inner += switchHTML(r.key);
      } else if (r.type === 'link' || r.type === 'picker') {
        if (r.type === 'picker') {
          inner += `<span class="s-value">${esc(window.Store.get(r.key))}</span>`;
        } else if (r.live) {
          const id = 'L' + (++liveId);
          liveFns.set(id, r.live);
          inner += `<span class="s-value" data-live="${id}">${esc(resolve(r.live))}</span>`;
        } else if (r.value) {
          inner += `<span class="s-value">${esc(resolve(r.value))}</span>`;
        }
        inner += chev;
      } else if (r.type === 'value') {
        const v = resolve(r.value);
        if (v) inner += `<span class="s-value">${esc(v)}</span>`;
        else if (r.live) { const id = 'L' + (++liveId); liveFns.set(id, r.live); inner += `<span class="s-value" data-live="${id}">${esc(resolve(r.live))}</span>`; }
      } else if (r.type === 'action') {
        inner = `<span class="s-label">${esc(r.label)}</span>`;
      } else if (r.type === 'slider' || r.type === 'brightness') {
        const min = r.min ?? 0, max = r.max ?? 1, step = r.step ?? 0.05;
        const cur = window.Store.get(r.key) ?? (min === 0 ? 0.5 : 1);
        const pct = ((cur - min) / (max - min)) * 100;
        const icons = r.type === 'brightness'
          ? `<span style="opacity:.55">${ICONS.display}</span>`
          : '';
        return `<div class="s-row s-slider-row" data-slider-row>
          <div class="s-slider-head"><span>${esc(r.label)}</span></div>
          <div class="s-slider-wrap">${icons}<input type="range" class="s-range" data-key="${r.key}" min="${min}" max="${max}" step="${step}" value="${cur}" style="--fill:${pct}%">${icons}</div>
        </div>`;
      } else if (r.type === 'ringer') {
        const cur = window.Store.get(r.key) ?? 0.7;
        const pct = r.key === 'warmth' ? (cur * 100) : cur * 100;
        return `<div class="s-row s-slider-row" data-slider-row>
          <div class="s-slider-head"><span>${esc(r.label)}</span></div>
          <div class="s-slider-wrap"><input type="range" class="s-range" data-key="${r.key}" min="0" max="1" step="0.05" value="${cur}" style="--fill:${pct}%"></div>
        </div>`;
      } else if (r.type === 'custom') {
        return '';
      }
      return `<div class="${cls.join(' ')}" data-rowtype="${r.type}">${inner}</div>`;
    }

    function renderPage(id, backId) {
      const data = id === 'root' ? root : pages[id];
      const page = document.createElement('section');
      page.className = 's-page';
      page.dataset.page = id;

      const backLabel = backId === 'root' || !backId
        ? 'Settings'
        : ((pages[backId] || {}).title || 'Back');
      const showBack = id !== 'root';
      page.innerHTML = `
        <div class="s-navbar">
          ${showBack ? `<button class="s-back">${ICONS.back}<span>${esc(backLabel)}</span></button>` : ''}
          <div class="s-nav-title">${esc(data.title)}</div>
        </div>
        <div class="s-scroll">
          <h1 class="s-large-title">${esc(data.title)}</h1>
          ${data.search ? `<div class="s-search"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" width="17" height="17"><circle cx="10.8" cy="10.8" r="6.6"/><path d="M15.6 15.6l4.6 4.6"/></svg><input type="search" placeholder="Search" enterkeyhint="search"></div>` : ''}
          <div class="s-groups"></div>
        </div>`;

      const groupsEl = page.querySelector('.s-groups');
      const ctx = { push, refresh };

      (data.groups || []).forEach((g) => {
        const notes = g.rows.filter((r) => r.type === 'note');
        const real = g.rows.filter((r) => r.type !== 'note');

        if (real.length === 1 && real[0].type === 'custom') {
          const holder = document.createElement('div');
          groupsEl.appendChild(holder);
          try { real[0].render(holder, ctx); } catch (e) { console.error(e); }
        } else if (real.length) {
          if (g.header) { const h = document.createElement('div'); h.className = 's-gheader'; h.textContent = g.header; groupsEl.appendChild(h); }
          const group = document.createElement('div');
          group.className = 's-group';
          real.forEach((r) => {
            if (r.type === 'custom') {
              const holder = document.createElement('div');
              group.appendChild(holder);
              try { r.render(holder, ctx); } catch (e) { console.error(e); }
              return;
            }
            const tmp = document.createElement('div');
            tmp.innerHTML = rowHTML(r);
            const rowEl = tmp.firstElementChild;
            if (rowEl) { group.appendChild(rowEl); wireRow(rowEl, r, ctx); }
          });
          if (group.children.length) groupsEl.appendChild(group);
        }

        if (g.footer) { const f = document.createElement('div'); f.className = 's-gfooter'; f.textContent = g.footer; groupsEl.appendChild(f); }
        notes.forEach((n) => {
          const f = document.createElement('div');
          f.className = 's-gfooter';
          f.textContent = n.text;
          groupsEl.appendChild(f);
        });
      });

      const scroll = page.querySelector('.s-scroll');
      scroll.addEventListener('scroll', () => {
        page.classList.toggle('scrolled', scroll.scrollTop > 6);
      });

      const backBtn = page.querySelector('.s-back');
      if (backBtn) backBtn.addEventListener('click', () => pop());

      const search = page.querySelector('.s-search input');
      if (search) {
        search.addEventListener('input', () => {
          const q = search.value.trim().toLowerCase();
          groupsEl.querySelectorAll('.s-group').forEach((grp) => {
            let visible = 0;
            grp.querySelectorAll(':scope > .s-row').forEach((r) => {
              const t = (r.textContent || '').toLowerCase();
              const show = !q || t.includes(q);
              r.style.display = show ? '' : 'none';
              if (show) visible++;
            });
            grp.style.display = visible ? '' : 'none';
          });
          groupsEl.querySelectorAll('.s-gheader, .s-gfooter').forEach((h) => {
            h.style.display = q ? 'none' : '';
          });
        });
      }

      return page;
    }

    function wireRow(rowEl, r, ctx) {
      if (r.type === 'toggle') {
        rowEl.addEventListener('click', (e) => {
          e.stopPropagation();
          const sw = rowEl.querySelector('.s-switch');
          const next = !window.Store.get(r.key);
          window.Store.set(r.key, next);
          sw.classList.toggle('on', next);
          updateLive();
        });
      } else if (r.type === 'link') {
        rowEl.addEventListener('click', () => push(r.page));
      } else if (r.type === 'picker') {
        rowEl.addEventListener('click', () => {
          window.UI.picker({
            title: r.label,
            options: r.options,
            selected: window.Store.get(r.key),
            onPick: (v) => { window.Store.set(r.key, v); refresh(); },
          });
        });
      } else if (r.type === 'action') {
        rowEl.addEventListener('click', () => handleAction(r.act, ctx));
      } else if (rowEl.matches('[data-slider-row]')) {
        const input = rowEl.querySelector('input');
        input.addEventListener('input', () => {
          const v = parseFloat(input.value);
          const min = parseFloat(input.min), max = parseFloat(input.max);
          input.style.setProperty('--fill', ((v - min) / (max - min)) * 100 + '%');
          window.Store.set(r.key, v, { silent: true });
          updateLive();
        });
        input.addEventListener('change', () => window.Store.set(r.key, parseFloat(input.value)));
      }
    }

    function handleAction(a, ctx) {
      const UI = window.UI;
      switch (a) {
        case 'shutdown':
          window.Sim.shutdown();
          break;
        case 'screenTimeOff':
          UI.alert({
            title: 'Turn Off Screen Time?',
            msg: 'Reports and limits will be reset on this device.',
            buttons: [
              { label: 'Cancel' },
              { label: 'Turn Off', danger: true, primary: true, onClick: () => { window.Store.set('screentime', false); refresh(); } },
            ],
          });
          break;
        case 'eraseAll':
          UI.alert({
            title: 'Erase All Content and Settings?',
            msg: 'This resets the simulator to its factory state and replays the iOS 27.2 boot and update screens.',
            buttons: [
              { label: 'Cancel' },
              { label: 'Erase', danger: true, primary: true, onClick: () => window.Sim.factoryReset() },
            ],
          });
          break;
        case 'resetSheet':
          UI.picker({
            title: 'Reset',
            options: ['Reset All Settings', 'Reset Network Settings', 'Reset Home Screen Layout', 'Reset Location & Privacy'],
            selected: null,
            onPick: (v) => {
              if (v === 'Reset Network Settings') { window.Store.set('wifiNet', 'HomeNet-5G'); window.UI.toast('Network settings reset'); }
              else window.UI.toast(v + ' — done');
              refresh();
            },
          });
          break;
        case 'resetLayout':
          window.UI.toast('Home Screen layout reset');
          break;
        case 'clearSafari':
          UI.alert({
            title: 'Clear History and Website Data?',
            msg: 'Clearing will remove cookies and other browsing data from Safari.',
            buttons: [
              { label: 'Cancel' },
              { label: 'Clear', danger: true, primary: true, onClick: () => { if (window.SafariApp) window.SafariApp.clearData(); window.UI.toast('Safari data cleared'); } },
            ],
          });
          break;
        case 'siriHistory':
          UI.alert({
            title: 'Delete Siri & Dictation History?',
            msg: 'Your request history will be deleted from Apple servers (simulated).',
            buttons: [
              { label: 'Cancel' },
              { label: 'Delete', danger: true, primary: true, onClick: () => window.UI.toast('Siri history deleted') },
            ],
          });
          break;
        case 'resetFace':
          UI.alert({
            title: 'Reset Face ID?',
            msg: 'Face ID will be removed from this iPhone (simulated).',
            buttons: [
              { label: 'Cancel' },
              { label: 'Reset', danger: true, primary: true, onClick: () => window.UI.toast('Face ID reset') },
            ],
          });
          break;
        case 'altAppear':
          window.UI.toast('Alternate appearance added');
          break;
        case 'delAnalytics':
          window.UI.toast('Analytics deleted');
          break;
        case 'resetStats':
          window.UI.toast('Statistics reset');
          break;
        default:
          window.UI.toast('Simulated action');
      }
    }

    function push(id) {
      if (animating || stack.some((s) => s.id === id)) return;
      animating = true;
      const prev = stack.length ? stack[stack.length - 1].el : null;
      const page = renderPage(id, stack.length ? stack[stack.length - 1].id : 'root');
      stack.push({ id, el: page });
      page.classList.add('pushing');
      container.appendChild(page);
      if (prev) prev.classList.add('behind');
      setTimeout(() => {
        page.classList.remove('pushing');
        if (prev) prev.style.visibility = 'hidden';
        animating = false;
      }, 330);
    }

    function pop() {
      if (animating || stack.length <= 1) return;
      animating = true;
      const top = stack.pop();
      const cur = top.el;
      const prev = stack[stack.length - 1].el;
      prev.style.visibility = '';
      prev.classList.remove('behind');
      prev.classList.add('returning');
      cur.classList.add('popping');
      setTimeout(() => {
        cur.remove();
        prev.classList.remove('returning');
        animating = false;
      }, 310);
    }

    function updateLive() {
      if (!container) return;
      container.querySelectorAll('[data-live]').forEach((el) => {
        const fn = liveFns.get(el.dataset.live);
        if (fn) { try { el.textContent = resolve(fn); } catch (e) {} }
      });
    }

    function refresh() {
      if (!container) return;
      const ids = stack.map((s) => s.id);
      const curScroll = container.querySelector('.s-page:last-child .s-scroll');
      const top = curScroll ? curScroll.scrollTop : 0;
      container.innerHTML = '';
      liveFns.clear();
      stack = [];
      ids.forEach((id, i) => {
        const el = renderPage(id, i ? ids[i - 1] : 'root');
        stack.push({ id, el });
        container.appendChild(el);
      });
      const sc = stack[stack.length - 1].el.querySelector('.s-scroll');
      if (sc) sc.scrollTop = top;
    }

    function mount(el) {
      el.innerHTML = '';
      container = document.createElement('div');
      container.className = 'settings-app s-pages';
      el.appendChild(container);
      stack = [];
      liveFns.clear();
      const pageEl = renderPage('root', null);
      stack.push({ id: 'root', el: pageEl });
      container.appendChild(pageEl);
    }

    function unmount() {
      container = null;
      stack = [];
      liveFns.clear();
    }

    return { mount, unmount, refresh, updateLive };
  })();

  window.SETTINGS_DATA = { root, pages };
  window.SettingsApp = SettingsApp;
})();
