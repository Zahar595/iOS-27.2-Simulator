/* Smoke test: serves the site locally, boots it in jsdom and clicks through the UI. */
import { JSDOM, VirtualConsole } from 'jsdom';
import { spawn } from 'child_process';
import path from 'path';
import { fileURLToPath } from 'url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let failures = 0;

function check(name, cond) {
  if (cond) console.log(`  ✓ ${name}`);
  else { failures++; console.error(`  ✗ ${name}`); }
}

const port = 8123 + (Date.now() % 600);
const server = spawn('python3', ['-m', 'http.server', String(port), '--bind', '127.0.0.1'], { cwd: root, stdio: 'ignore' });
await sleep(600);

const vc = new VirtualConsole();
vc.on('jsdomError', (e) => {
  // iframe fetches to real sites are expected to fail in the sandbox — ignore those
  if (/Could not load|iframe/i.test(e.message)) return;
  failures++;
  console.error('  ✗ jsdom error:', e.message);
});

let window;
try {
  const dom = await JSDOM.fromURL(`http://127.0.0.1:${port}/index.html`, {
    runScripts: 'dangerously',
    resources: 'usable',
    pretendToBeVisual: true,
    virtualConsole: vc,
  });
  window = dom.window;
} catch (e) {
  console.error('failed to load page:', e);
  server.kill();
  process.exit(1);
}

window.addEventListener('error', (e) => { failures++; console.error('  ✗ page error:', e.message); });
window.HTMLElement.prototype.setPointerCapture ??= () => {};
window.open = () => null;

await sleep(700); // let scripts load & boot start

const $ = (s) => window.document.querySelector(s);
const $$ = (s) => [...window.document.querySelectorAll(s)];

console.log('· scripts & boot');
check('Store exists', !!window.Store);
check('UI exists', !!window.UI);
check('SettingsApp exists', !!window.SettingsApp);
check('SafariApp exists', !!window.SafariApp);
check('boot layer visible initially', $('#bootLayer').hidden === false);
check('Apple logo rendered', $('#bootLogo').innerHTML.includes('svg'));
check('state=boot', $('#screen').dataset.state === 'boot');

console.log('· skip to Start Screen');
$('#bootLayer').click(); // skip boot + update
await sleep(120);
check('home layer shown', $('#homeLayer').hidden === false && $('#homeLayer').classList.contains('on'));
check('state=home', $('#screen').dataset.state === 'home');
check('clock widget filled', $('#cwTime').textContent.length > 0);
check('status bar has battery', $('#sbRight').innerHTML.includes('sb-batt'));
check('Safari glyph rendered', $('#iconSafari .app-glyph').innerHTML.includes('svg'));
check('Settings glyph rendered', $('#iconSettings .app-glyph').innerHTML.includes('svg'));
check('31 app icons on Home Screen', $$('.app-icon').length === 31);
check('App Store icon present', !!$('[data-app="appstore"]'));
check('page 1 has 8 icons', $('#homeGrid').children.length === 8);
check('page 2 has 19 icons', $('#homeGrid2').children.length === 19);
check('two home pages', $$('.home-page').length === 2);
check('two page dots', $$('#pageDots .dot').length === 2);
check('dock has 4 icons', $$('#dock .app-icon').length === 4);
check('dock uses real glass class', $('#dock').classList.contains('glass-dock'));
check('calculator in dock', !!$('#dock [data-app="calculator"]'));

console.log('· Settings navigation');
$('#iconSettings').click();
await sleep(350);
check('settings mounted', !!$('.settings-app'));
check('root page present', !!$('.s-page[data-page="root"]'));
const rootRows = $$('.s-page[data-page="root"] .s-row');
check('root has many rows (>= 20): ' + rootRows.length, rootRows.length >= 20);
check('App Store row present', $$('.s-page[data-page="root"] .s-label').some((e) => /app store/i.test(e.textContent)));
check('profile row present', !!$('#acctRow'));

console.log('· create your own Apple Account (no pre-made account)');
check('signed out by default', /Sign in to your iPhone/.test($('#acctRow')?.textContent || ''));
$('#acctRow').click();
await sleep(420);
check('account screen offers Create Account + Sign In', !!$('#accCreate') && !!$('#accSignIn'));
check('create form has name/email/password', !!$('#accNameI') && !!$('#accEmailI') && !!$('#accPassI'));
$('#accNameI').value = 'Jan Kowalski';
$('#accEmailI').value = 'jan@example.com';
$('#accPassI').value = 'secret123';
$('#accCreate').click();
await sleep(320);
check('account stored locally', window.Store.get('accEmail') === 'jan@example.com' && window.Store.get('accName') === 'Jan Kowalski');
check('root row shows the new account', /Jan Kowalski/.test($('#acctRow')?.textContent || ''));
check('signed-in profile with Sign Out', !!$('#accSignOut'));
$('#accSignOut').click();
await sleep(260);
$$('.alert-btns button').find((b) => /Sign Out/.test(b.textContent))?.click();
await sleep(450);
check('signed out again', !window.Store.get('accEmail') && /Sign in to your iPhone/.test($('#acctRow')?.textContent || ''));
$('.s-page:last-child .s-back')?.click();
await sleep(420);
check('back to Settings root after account flow', $('.s-page:last-child')?.dataset.page === 'root');

// Wi-Fi page
const wifiRow = $$('.s-page[data-page="root"] .s-row').find((r) => r.textContent.includes('Wi-Fi'));
check('Wi-Fi row found', !!wifiRow);
wifiRow.click();
await sleep(400);
check('wifi page pushed', !!$('.s-page[data-page="wifi"]'));
check('wifi back label = Settings', $('.s-page[data-page="wifi"] .s-back span')?.textContent === 'Settings');
check('wifi toggle present', !!$('.s-page[data-page="wifi"] .s-switch'));

// toggle Wi-Fi off
const wifiSwitch = $('.s-page[data-page="wifi"] .s-switch');
wifiSwitch.click();
await sleep(60);
check('wifi toggled off in store', window.Store.get('wifi') === false);
check('switch reflects off', !wifiSwitch.classList.contains('on'));
wifiSwitch.click();
await sleep(60);
check('wifi toggled back on', window.Store.get('wifi') === true);

// back to root
$('.s-page[data-page="wifi"] .s-back').click();
await sleep(400);
check('popped back to root', !$('.s-page[data-page="wifi"]'));

console.log('· sub-pages deep links');
const rootLinks = $$('.s-page[data-page="root"] .s-row[data-rowtype="link"]');
check('root has link rows: ' + rootLinks.length, rootLinks.length >= 20);
const visited = new Set();
for (let i = 0; i < rootLinks.length; i++) {
  const row = $$('.s-page[data-page="root"] .s-row[data-rowtype="link"]')[i];
  row.click();
  await sleep(380);
  const page = $('.s-page:last-child');
  const id = page?.dataset.page;
  if (!id || id === 'root') { failures++; console.error(`  ✗ link row ${i} did not push (${id})`); continue; }
  visited.add(id);
  // drill one deeper if the page has link rows
  const sub = page.querySelectorAll('.s-row[data-rowtype="link"]');
  if (sub.length) {
    sub[0].click();
    await sleep(380);
    const subPage = $('.s-page:last-child');
    if (subPage === page) { failures++; console.error(`  ✗ sub-link on ${id} did not push`); }
    else {
      const back = subPage.querySelector('.s-back');
      back?.click();
      await sleep(360);
    }
  }
  const backBtn = $('.s-page:last-child')?.querySelector('.s-back');
  if (backBtn) { backBtn.click(); await sleep(360); }
}
check('visited settings pages: ' + visited.size, visited.size >= 15);
check('back at root after walk', $('.s-page:last-child')?.dataset.page === 'root');

console.log('· pickers & appearance');
const displayRow = $$('.s-page[data-page="root"] .s-row[data-rowtype="link"]')
  .find((r) => r.textContent.includes('Display & Brightness'));
check('Display & Brightness row found', !!displayRow);
displayRow?.click();
await sleep(380);
const appearanceCard = $('.s-card[data-app2="dark"]');
if (appearanceCard) {
  appearanceCard.click();
  await sleep(80);
  check('dark mode applied', $('#screen').dataset.theme === 'dark');
  check('dark theme attr', $('#screen').dataset.theme === 'dark' && !!$('.settings-app'));
  $('.s-card[data-app2="light"]')?.click();
  await sleep(80);
  check('light mode restored', $('#screen').dataset.theme === 'light');
} else { failures++; console.error('  ✗ appearance cards not found'); }
$('.s-page:last-child .s-back')?.click();
await sleep(360);
check('back to root from display', $('.s-page:last-child')?.dataset.page === 'root');

console.log('· close settings, open Safari');
$('#homeIndicator').click();
await sleep(350);
check('settings closed', !$('.settings-app'));
$('#iconSafari').click();
await sleep(350);
check('safari mounted', !!$('.safari-app'));
check('8 favorites', $$('.sf-fav').length === 8);
const urlInput = $('#sfUrl');
urlInput.value = 'example.com';
urlInput.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
await sleep(120);
check('iframe navigated', $('#sfFrame').src.startsWith('https://example.com'));
check('back enabled (returns to Start Page)', $('#sfBack').disabled === false);
$('#sfBack').click();
await sleep(120);
check('back returns to start page', $('#sfFrame').src === 'about:blank' || $('#sfStart').style.display === '');
check('back disabled on start page', $('#sfBack').disabled === true);
check('forward enabled on start page', $('#sfFwd').disabled === false);
$('#sfFwd').click();
await sleep(120);
check('forward reopens page', $('#sfFrame').src.startsWith('https://example.com'));
urlInput.value = 'example.org';
urlInput.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
await sleep(120);
check('second navigation', $('#sfFrame').src.startsWith('https://example.org'));
$('#sfBack').click();
await sleep(120);
check('back goes to previous page', $('#sfFrame').src.startsWith('https://example.com'));
$('#sfBack').click();
await sleep(120);
check('back returns to start page again', $('#sfFrame').src === 'about:blank');
$('#sfTabs').click();
await sleep(80);
check('tabs view open', $('#sfTabsView').classList.contains('on'));
$('#sfTabsDone').click();
await sleep(80);
check('tabs view closed', !$('#sfTabsView').classList.contains('on'));

console.log('· App Store, Calculator & previews');
$('#homeIndicator').click(); // close Safari
await sleep(350);
check('safari closed', !$('.safari-app'));

$('[data-app="appstore"]').click();
await sleep(350);
check('app store mounted', !!$('.appstore-app'));
check('5 store tabs', $$('.as-tab').length === 5);
check('today hero shown', !!$('.as-hero'));
const gamesTab = $$('.as-tab').find((t) => t.dataset.tab === 'games');
gamesTab?.click();
await sleep(80);
check('games list shown (4 items)', $$('.as-list .as-item').length === 4);
const getBtn = $('.as-get');
getBtn?.click();
await sleep(60);
check('GET becomes OPEN', !!getBtn && getBtn.textContent === 'OPEN');
$('#homeIndicator').click();
await sleep(350);
check('app store closed', !$('.appstore-app'));

$('#dock [data-app="calculator"]').click();
await sleep(300);
check('calculator mounted', !!$('.calc-app'));
['7', '×', '8', '='].forEach((k) => $(`.calc-btn[data-k="${k}"]`)?.click());
check('7×8=56', $('#calcDisp').textContent === '56');
$('.calc-btn[data-k="AC"]')?.click();
check('AC resets display', $('#calcDisp').textContent === '0');
$('#homeIndicator').click();
await sleep(350);

$('[data-app="weather"]').click();
await sleep(300);
check('weather app opens (real, not placeholder)', !!$('.wx-hero') && !!$('.wx-temp'));
const cityBtn = $$('.ms-addbtn').find((b) => /Change City/.test(b.textContent));
cityBtn?.click();
await sleep(180);
$$('.sheet-opt').find((o) => /Tokyo/.test(o.textContent))?.click();
await sleep(320);
check('weather city switched to Tokyo', /Tokyo/.test($('.wx-city')?.textContent || ''));
$('#homeIndicator').click();
await sleep(380);
check('back to Start Screen from weather', $('#screen').dataset.state === 'home');

$$('#pageDots .dot')[1].click();
check('dot navigates to page 2', $('#homeTrack').style.transform.includes('-50%') && $$('#pageDots .dot')[1].classList.contains('active'));
$$('#pageDots .dot')[0].click();
check('dot navigates back to page 1', !$('#homeTrack').style.transform.includes('-50%') && $$('#pageDots .dot')[0].classList.contains('active'));

console.log('· every app opens (27 mini apps)');
const MINI_IDS = ['calendar', 'notes', 'reminders', 'clock', 'weather', 'stocks', 'files', 'shortcuts', 'tips', 'translate',
  'photos', 'camera', 'music', 'podcasts', 'tv', 'voicememos', 'books', 'news', 'maps',
  'phone', 'messages', 'mail', 'facetime', 'health', 'fitness', 'wallet', 'home'];
const openedOk = [];
for (const id of MINI_IDS) {
  $(`[data-app="${id}"]`)?.click();
  await sleep(150);
  if ($('.mini-screen')) openedOk.push(id);
  else { failures++; console.error(`  ✗ app did not open: ${id}`); }
  $('#homeIndicator').click();
  await sleep(290);
}
check(`all ${MINI_IDS.length} mini apps open (${openedOk.length})`, openedOk.length === MINI_IDS.length);

console.log('· app interactions');
// Notes: create + autosave
$('[data-app="notes"]').click();
await sleep(220);
$('#noteNew')?.click();
await sleep(220);
check('notes: new note editor opens', !!$('.note-edit'));
const noteBody = $('#nBody');
if (noteBody) {
  noteBody.value = 'smoke test body';
  noteBody.dispatchEvent(new window.Event('input', { bubbles: true }));
  await sleep(650);
}
$('#homeIndicator').click();
await sleep(320);

// Phone: keypad
$('[data-app="phone"]').click();
await sleep(220);
['1', '2', '3'].forEach((k) => $(`.ph-key[data-k="${k}"]`)?.click());
check('phone keypad dials 123', ($('.ph-display')?.textContent || '').includes('123'));
$('#homeIndicator').click();
await sleep(320);

// Messages: send + auto-reply
$('[data-app="messages"]').click();
await sleep(220);
$('.msg-row')?.click();
await sleep(260);
$('#chatIn').value = 'Hello from smoke test';
$('#chatSend')?.click();
await sleep(220);
check('message sent', /Hello from smoke test/.test($('#chatList')?.textContent || ''));
await sleep(2400);
check('auto-reply received', ($('#chatList')?.children.length || 0) >= 5);
$('#homeIndicator').click();
await sleep(320);

// Clock: stopwatch runs
$('[data-app="clock"]').click();
await sleep(220);
$$('[data-tab]').find((b) => b.dataset.tab === 'sw')?.click();
await sleep(200);
check('stopwatch tab shows display', !!$('#swDisp'));
$('#swToggle')?.click();
await sleep(1250);
check('stopwatch ticking', $('#swDisp')?.textContent !== '00:00.00');
$('#swToggle')?.click();
await sleep(80);
check('stopwatch paused (holds value)', $('#swDisp')?.textContent !== '00:00.00');
$('#homeIndicator').click();
await sleep(320);

// Mail: inbox
$('[data-app="mail"]').click();
await sleep(220);
$$('[data-mb]').find((b) => b.dataset.mb === 'inbox')?.click();
await sleep(240);
check('mail inbox lists messages', $$('[data-mail]').length >= 4);
$('#homeIndicator').click();
await sleep(320);

console.log('· lock & power menu');
$('#homeIndicator').click();
await sleep(350);
$('#powerBtn').click(); // quick tap → lock
await sleep(80);
check('short press locks the screen', $('#screenOff').hidden === false && $('#screenOff').dataset.mode === 'lock');
check('power menu not shown on tap', $('#powerLayer').hidden === true);
$('#screenOff').click(); // tap to wake
await sleep(80);
check('wake returns to Start Screen', $('#screenOff').hidden === true && $('#screen').dataset.state === 'home');
$('#powerBtn').dispatchEvent(new window.Event('pointerdown')); // press & hold
await sleep(560);
check('hold opens slide-to-power-off', $('#powerLayer').hidden === false);
$('#powerBtn').dispatchEvent(new window.Event('pointerup'));
$('#s2pCancel').click();
await sleep(60);
check('cancel closes power menu', $('#powerLayer').hidden === true && $('#screenOff').hidden === true);

console.log('· fullscreen mode');
$('#fsBtn').click();
await sleep(80);
check('fullscreen class applied', window.document.body.classList.contains('fs-on'));
check('stage is the fullscreen container', !!$('#stage') && !!$('#fsExit'));
$('#fsExit').click();
await sleep(80);
check('fullscreen exited', !window.document.body.classList.contains('fs-on'));

console.log('· persistence');
window.Store.set('brightness', 0.5);
const raw = window.localStorage.getItem('ios272sim-state');
check('state persisted', !!raw && JSON.parse(raw).brightness === 0.5);

console.log('');
if (failures) {
  console.error(`FAILED: ${failures} check(s)`);
  server.kill();
  process.exit(1);
}
console.log('ALL CHECKS PASSED');
window.close();
server.kill();
process.exit(0);
