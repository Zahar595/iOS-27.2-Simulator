/* ============ iOS 27.2 Simulator — icon library ============ */
(function () {
  const S = (inner, opts = {}) => {
    const vb = opts.vb || '0 0 24 24';
    const fill = opts.fill || 'none';
    return `<svg viewBox="${vb}" fill="${fill}" stroke="${opts.stroke === false ? 'none' : 'currentColor'}" stroke-width="${opts.sw || 1.8}" stroke-linecap="round" stroke-linejoin="round">${inner}</svg>`;
  };

  const ICONS = {
    airplane: S('<path d="M12 2.6c.72 0 1.25.62 1.25 1.44v4.2l7.1 4.15c.6.35.95.98.95 1.67v1.5l-8.05-2.4v4.25l2.3 1.72c.35.26.55.66.55 1.08v1.2L12 19.7l-4.1 1.11v-1.2c0-.42.2-.82.55-1.08l2.3-1.72v-4.25L2.65 15.56v-1.5c0-.69.35-1.32.95-1.67l7.1-4.15V4.04c0-.82.53-1.44 1.3-1.44z" fill="currentColor" stroke="none"/>'),
    wifi: S('<path d="M3.2 9.3a13.8 13.8 0 0 1 17.6 0"/><path d="M6.3 12.7a9.2 9.2 0 0 1 11.4 0"/><path d="M9.4 16.1a4.7 4.7 0 0 1 5.2 0"/><circle cx="12" cy="19.4" r="1.15" fill="currentColor" stroke="none"/>'),
    bluetooth: S('<path d="M7.2 7.3 16.8 17l-4.8 4V3l4.8 4-9.6 9.7"/>'),
    cellular: S('<rect x="1.6" y="14" width="3.6" height="6" rx="1.2" fill="currentColor" stroke="none"/><rect x="7.2" y="10.5" width="3.6" height="9.5" rx="1.2" fill="currentColor" stroke="none"/><rect x="12.8" y="7" width="3.6" height="13" rx="1.2" fill="currentColor" stroke="none"/><rect x="18.4" y="3.5" width="3.6" height="16.5" rx="1.2" fill="currentColor" stroke="none"/>'),
    hotspot: S('<circle cx="12" cy="15.5" r="2.4" fill="currentColor" stroke="none"/><path d="M7.8 11.6a6 6 0 0 1 8.4 0"/><path d="M4.8 8.2a10.3 10.3 0 0 1 14.4 0"/>'),
    bell: S('<path d="M18 15.2V10.6a6 6 0 0 0-12 0v4.6L4.4 18h15.2L18 15.2z"/><path d="M10 20.4a2.2 2.2 0 0 0 4 0"/>'),
    sound: S('<path d="M4.5 9.3h3.1L12 5.2v13.6l-4.4-4.1H4.5a.8.8 0 0 1-.8-.8v-3.8c0-.44.36-.8.8-.8z" fill="currentColor" stroke="none"/><path d="M15.5 9.5a4.2 4.2 0 0 1 0 5"/><path d="M17.9 7a7.6 7.6 0 0 1 0 10"/>'),
    focus: S('<path d="M20.2 14.8A8.6 8.6 0 1 1 9.4 3.9a7 7 0 0 0 10.8 10.9z" fill="currentColor" stroke="none"/>'),
    time: S('<circle cx="12" cy="12" r="8.6"/><path d="M12 6.8V12l3.4 2.1"/>'),
    gear: S('<circle cx="12" cy="12" r="3.1"/><path d="M12 2.9v2.6M12 18.5v2.6M2.9 12h2.6M18.5 12h2.6M5.5 5.5l1.9 1.9M16.6 16.6l1.9 1.9M18.5 5.5l-1.9 1.9M7.4 16.6l-1.9 1.9" stroke-width="2.1"/>'),
    control: S('<path d="M5 6.5h14M5 12h14M5 17.5h14"/><circle cx="9" cy="6.5" r="2.1" fill="var(--bg-cell, #fff)" stroke-width="2"/><circle cx="15.5" cy="12" r="2.1" fill="var(--bg-cell, #fff)" stroke-width="2"/><circle cx="8" cy="17.5" r="2.1" fill="var(--bg-cell, #fff)" stroke-width="2"/>'),
    display: S('<circle cx="12" cy="12" r="4.1" fill="currentColor" stroke="none"/><path d="M12 2.6v2.6M12 18.8v2.6M2.6 12h2.6M18.8 12h2.6M5.4 5.4l1.8 1.8M16.8 16.8l1.8 1.8M18.6 5.4l-1.8 1.8M7.2 16.8l-1.8 1.8"/>'),
    home: S('<rect x="3.5" y="3.5" width="7.2" height="7.2" rx="2"/><rect x="13.3" y="3.5" width="7.2" height="7.2" rx="2"/><rect x="3.5" y="13.3" width="7.2" height="7.2" rx="2"/><rect x="13.3" y="13.3" width="7.2" height="7.2" rx="2"/>'),
    access: S('<circle cx="12" cy="4.8" r="2"/><path d="M4.2 8.6c2.5 1.1 5.1 1.7 7.8 1.7s5.3-.6 7.8-1.7"/><path d="M12 10.3v4.4M12 14.7l-3.3 6.2M12 14.7l3.3 6.2"/>'),
    image: S('<rect x="3.2" y="4.6" width="17.6" height="14.8" rx="2.6"/><circle cx="8.8" cy="9.8" r="1.7"/><path d="M3.6 16.6l4.6-4.4 3.4 3 3-2.6 5.2 4.4"/>'),
    siri: S('<circle cx="12" cy="12" r="2.6" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="5.6" opacity="0.75"/><circle cx="12" cy="12" r="9.2" opacity="0.45"/>'),
    face: S('<path d="M4 9.2V6.4A2.4 2.4 0 0 1 6.4 4h2.8M14.8 4h2.8A2.4 2.4 0 0 1 20 6.4v2.8M20 14.8v2.8a2.4 2.4 0 0 1-2.4 2.4h-2.8M9.2 20H6.4A2.4 2.4 0 0 1 4 17.6v-2.8"/><circle cx="9.4" cy="11.2" r="0.9" fill="currentColor" stroke="none"/><circle cx="14.6" cy="11.2" r="0.9" fill="currentColor" stroke="none"/><path d="M9.3 15.2c.8.8 1.7 1.2 2.7 1.2s1.9-.4 2.7-1.2"/>'),
    sos: S('<path d="M12 3.2l7.6 3.3v5.2c0 4.7-3.2 8.8-7.6 10.5-4.4-1.7-7.6-5.8-7.6-10.5V6.5L12 3.2z"/><path d="M12 8.6v4.2M12 15.6v.4"/>'),
    battery: S('<path d="M12 20.2s-7.4-4.6-7.4-10A4.3 4.3 0 0 1 12 7.1a4.3 4.3 0 0 1 7.4 3.1c0 5.4-7.4 10-7.4 10z" fill="currentColor" stroke="none"/>'),
    privacy: S('<path d="M12 3.1l7.4 3.1v5.4c0 4.7-3.1 8.7-7.4 10.4-4.3-1.7-7.4-5.7-7.4-10.4V6.2L12 3.1z"/><path d="M9.2 12.1l2 2 3.8-4"/>'),
    safari: S('<circle cx="12" cy="12" r="8.7"/><path d="M15.4 8.6l-2.1 5.4-5.4 2.1 2.1-5.4 5.4-2.1z" fill="currentColor" stroke-width="1.2"/>'),
    download: S('<path d="M12 3.5v11.2M7.6 10.3 12 14.7l4.4-4.4"/><path d="M4.8 17.2v2A1.8 1.8 0 0 0 6.6 21h10.8a1.8 1.8 0 0 0 1.8-1.8v-2"/>'),
    about: S('<circle cx="12" cy="12" r="8.7"/><path d="M12 11.2v5M12 7.8v.4"/>'),
    update: S('<path d="M12 4.2v9.8M8.4 10.6L12 14.2l3.6-3.6"/><path d="M4.8 15.4v2.2a2.4 2.4 0 0 0 2.4 2.4h9.6a2.4 2.4 0 0 0 2.4-2.4v-2.2"/>'),
    storage: S('<rect x="3.4" y="6" width="17.2" height="12" rx="2.4"/><path d="M7 10h.4M7 14h.4M11 10h6M11 14h4"/>'),
    date: S('<rect x="3.6" y="5.2" width="16.8" height="15.2" rx="2.4"/><path d="M3.6 10h16.8M8.4 3.4v3.4M15.6 3.4v3.4"/>'),
    keyboard: S('<rect x="2.6" y="6.4" width="18.8" height="11.2" rx="2.2"/><path d="M6.4 10h.4M10 10h.4M13.6 10h.4M17.2 10h.4M6.4 14h.4M9.4 14h5.2M17.2 14h.4"/>'),
    lang: S('<circle cx="12" cy="12" r="8.7"/><path d="M3.6 12h16.8M12 3.3c2.4 2.4 3.6 5.3 3.6 8.7s-1.2 6.3-3.6 8.7M12 3.3c-2.4 2.4-3.6 5.3-3.6 8.7s1.2 6.3 3.6 8.7"/>'),
    reset: S('<path d="M6.6 7.4A8.2 8.2 0 1 1 3.8 12"/><path d="M3.8 4.6v5.2h5.2"/>'),
    airdrop: S('<path d="M12 20.4c4 0 7.2-3.2 7.2-7.2S16 6 12 6s-7.2 3.2-7.2 7.2c0 2.1.9 4 2.4 5.4"/><path d="M12 15.6a2.6 2.6 0 1 0 0-5.2 2.6 2.6 0 0 0 0 5.2z"/><path d="M7.4 4.4L5.6 6.2M16.6 4.4l1.8 1.8M12 2.4v2.6"/>'),
    location: S('<path d="M19.6 4.8l-7.2 15.4-2.2-6.6-6.6-2.2 15.4-7.2z" fill="currentColor" stroke="none"/>'),
    tracking: S('<circle cx="10.4" cy="10.4" r="6.4"/><path d="M15.2 15.2l5 5M10.4 7.6v5.6M7.6 10.4h5.6"/>'),
    mic: S('<rect x="9" y="3.2" width="6" height="11.2" rx="3" fill="currentColor" stroke="none"/><path d="M5.8 11.6a6.2 6.2 0 0 0 12.4 0M12 17.8v3"/>'),
    camera: S('<rect x="3" y="6.8" width="18" height="13" rx="2.6"/><circle cx="12" cy="13.3" r="3.6"/><path d="M8.4 6.8l1.3-2.4h4.6l1.3 2.4"/>'),
    photos: S('<rect x="3.2" y="4.6" width="17.6" height="14.8" rx="2.6"/><circle cx="9" cy="9.6" r="1.6"/><path d="M3.6 17l5-4.8 3.6 3.2 3-2.6 4.8 4.2"/>'),
    lock: S('<rect x="5.4" y="10.4" width="13.2" height="9.6" rx="2.4"/><path d="M8.4 10.4V7.8a3.6 3.6 0 0 1 7.2 0v2.6"/>'),
    key: S('<circle cx="8.2" cy="14.6" r="4.4"/><path d="M11.4 11.5l8-8M16.6 6.4l2.4 2.4M14.2 8.8l2.4 2.4"/>'),
    globe: S('<circle cx="12" cy="12" r="8.7"/><path d="M3.6 12h16.8M12 3.3c2.4 2.4 3.6 5.3 3.6 8.7s-1.2 6.3-3.6 8.7M12 3.3c-2.4 2.4-3.6 5.3-3.6 8.7s1.2 6.3 3.6 8.7"/>'),
    person: S('<circle cx="12" cy="7.6" r="3.6"/><path d="M4.8 20.2c.9-3.6 3.8-5.6 7.2-5.6s6.3 2 7.2 5.6"/>'),
    cloud: S('<path d="M7.4 18.4a4.4 4.4 0 0 1-.5-8.8 6 6 0 0 1 11.5 1.6 3.6 3.6 0 0 1-.6 7.2H7.4z"/>'),
    mail: S('<rect x="3" y="5.6" width="18" height="12.8" rx="2.4"/><path d="M3.8 7l8.2 6 8.2-6"/>'),
    phone: S('<path d="M7.2 3.8l2.6 4.2-2 2c1.2 2.6 3.4 4.8 6 6l2-2 4.2 2.6-1.4 3.2c-.5 1-1.7 1.5-2.8 1.2C10 19.6 4.4 14 3.2 7.2 2.9 6.1 3.4 4.9 4.4 4.4l2.8-1.6z" fill="currentColor" stroke="none"/>'),
    health: S('<path d="M12 20.4S4.4 15.6 4.4 9.9A4.5 4.5 0 0 1 12 6.9a4.5 4.5 0 0 1 7.6 3c0 5.7-7.6 10.5-7.6 10.5z"/>'),
    info: S('<circle cx="12" cy="12" r="8.7"/><path d="M12 11.4v5M12 7.8v.4"/>'),
    trash: S('<path d="M5.4 7.4h13.2M9.6 7.4V5.8a1.6 1.6 0 0 1 1.6-1.6h1.6a1.6 1.6 0 0 1 1.6 1.6v1.6"/><path d="M7 7.4l.9 12a1.8 1.8 0 0 0 1.8 1.7h4.6a1.8 1.8 0 0 0 1.8-1.7l.9-12"/><path d="M10.6 11v5.6M13.4 11v5.6"/>'),
    eye: S('<path d="M2.8 12s3.6-6.4 9.2-6.4S21.2 12 21.2 12s-3.6 6.4-9.2 6.4S2.8 12 2.8 12z"/><circle cx="12" cy="12" r="2.8"/>'),
    check: S('<path d="M4.8 12.6l4.6 4.6L19.4 7.2"/>'),
    chevron: S('<path d="M9 5.2l6.6 6.8L9 18.8"/>', { sw: 2.2 }),
    back: S('<path d="M15 5.2L8.4 12 15 18.8"/>', { sw: 2.4 }),
    plus: S('<path d="M12 5v14M5 12h14"/>', { sw: 2.2 }),
    share: S('<path d="M12 15.4V3.6M8.4 7.2L12 3.6l3.6 3.6"/><path d="M6.6 11.4H5.4a1.8 1.8 0 0 0-1.8 1.8v5.6a1.8 1.8 0 0 0 1.8 1.8h13.2a1.8 1.8 0 0 0 1.8-1.8v-5.6a1.8 1.8 0 0 0-1.8-1.8h-1.2"/>'),
    xmark: S('<path d="M6 6l12 12M18 6L6 18"/>', { sw: 2.2 }),
    reload: S('<path d="M19.6 12a7.6 7.6 0 1 1-2.4-5.5"/><path d="M19.8 4.4v4.4h-4.4"/>', { sw: 2 }),
    lockSmall: S('<rect x="6.4" y="10.6" width="11.2" height="8.4" rx="2"/><path d="M9 10.6V8.4a3 3 0 0 1 6 0v2.2"/>', { sw: 2 }),
  };

  const APPLE_LOGO =
    '<svg viewBox="0 0 170 170" xmlns="http://www.w3.org/2000/svg"><path fill="currentColor" d="M150.37 130.25c-2.45 5.66-5.35 10.87-8.71 15.66-4.58 6.53-8.33 11.05-11.22 13.56-4.48 4.12-9.28 6.23-14.42 6.35-3.69 0-8.14-1.05-13.32-3.18-5.2-2.12-9.97-3.17-14.34-3.17-4.58 0-9.49 1.05-14.75 3.17-5.26 2.13-9.5 3.24-12.74 3.35-4.93.21-9.84-1.96-14.75-6.52-3.13-2.73-7.04-7.41-11.73-14.04-5.03-7.08-9.17-15.29-12.41-24.65-3.47-10.11-5.21-19.9-5.21-29.38 0-10.86 2.35-20.22 7.04-28.07 3.69-6.3 8.61-11.27 14.76-14.92s12.79-5.51 19.95-5.63c3.91 0 9.05 1.21 15.43 3.59 6.36 2.39 10.45 3.6 12.24 3.6 1.34 0 5.88-1.42 13.57-4.24 7.27-2.62 13.41-3.7 18.44-3.27 13.63 1.1 23.87 6.47 30.68 16.15-12.19 7.39-18.22 17.73-18.1 31 .11 10.34 3.86 18.94 11.23 25.77 3.34 3.17 7.07 5.62 11.22 7.36-.9 2.61-1.85 5.11-2.86 7.51zM119.11 7.24c0 8.1-2.96 15.67-8.86 22.67-7.12 8.32-15.73 13.13-25.07 12.37a25.2 25.2 0 0 1-.19-3.07c0-7.78 3.39-16.1 9.4-22.91 3-3.45 6.82-6.31 11.45-8.6 4.62-2.25 8.99-3.5 13.1-3.71.12 1.08.17 2.17.17 3.24z"/></svg>';

  /* app home-screen glyphs */
  const SAFARI_GLYPH = `
  <svg viewBox="0 0 62 62" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="sfbg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#1ee0ff"/><stop offset="1" stop-color="#0a6bff"/>
      </linearGradient>
      <radialGradient id="sfin" cx="0.5" cy="0.35" r="0.8">
        <stop offset="0" stop-color="#f4fbff"/><stop offset="1" stop-color="#dceefc"/>
      </radialGradient>
    </defs>
    <rect width="62" height="62" rx="14.5" fill="url(#sfbg)"/>
    <circle cx="31" cy="31" r="22.5" fill="url(#sfin)"/>
    <circle cx="31" cy="31" r="22.5" fill="none" stroke="rgba(255,255,255,0.85)" stroke-width="1.4"/>
    <g stroke="#8aa0b4" stroke-width="1.3" stroke-linecap="round">
      <path d="M31 9.5v4M31 48.5v4M9.5 31h4M48.5 31h4"/>
      <path d="M15.8 15.8l2.6 2.6M43.6 43.6l2.6 2.6M46.2 15.8l-2.6 2.6M18.4 43.6l-2.6 2.6" opacity="0.7"/>
    </g>
    <g transform="rotate(-45 31 31)">
      <path d="M31 14.5l6.2 14.3L31 47.5l-6.2-18.7z" fill="#ff3b30"/>
      <path d="M31 47.5l-6.2-18.7L31 14.5z" fill="#f7f7f7"/>
      <path d="M31 14.5l6.2 14.3L31 47.5z" fill="#d7d7dc"/>
    </g>
    <circle cx="31" cy="31" r="2.4" fill="#fff" stroke="#b0b6be" stroke-width="0.8"/>
  </svg>`;

  const SETTINGS_GLYPH = `
  <svg viewBox="0 0 62 62" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="setbg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#f5f5f7"/><stop offset="1" stop-color="#c8c9cd"/>
      </linearGradient>
      <linearGradient id="setg1" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#9ea1a8"/><stop offset="1" stop-color="#5c5f66"/>
      </linearGradient>
      <linearGradient id="setg2" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#7c7f86"/><stop offset="1" stop-color="#43464d"/>
      </linearGradient>
    </defs>
    <rect width="62" height="62" rx="14.5" fill="url(#setbg)"/>
    <g fill="url(#setg1)" stroke="none">
      <path d="M36.8 17.4l1.1 3.2 3.4 1.4 3.1-1.2 2.4 4.1-2.3 2.6.5 3.5 2.7 2.4-2.4 4.1-3.3-.7-2.9 2-.7 3.4-4.7.3-1.9-2.9-3.6-.6-2.7 2.1-3.9-2.4.4-3.5-2.4-2.8.9-3.4-1.9-3.1 2.9-3.7 3.4.5 2.6-2.3.6-3.4 4.5-.9 1.7 3z" opacity="0"/>
    </g>
    <!-- big gear -->
    <g transform="translate(24.5 23.5)" fill="url(#setg1)">
      <path d="M-.6-11.2h3.6l.9 2.7a9.6 9.6 0 0 1 2.4 1l2.4-1.3 2.5 2.5-1.3 2.4a9.6 9.6 0 0 1 1 2.4l2.7.9v3.6l-2.7.9a9.6 9.6 0 0 1-1 2.4l1.3 2.4-2.5 2.5-2.4-1.3a9.6 9.6 0 0 1-2.4 1l-.9 2.7H-.6l-.9-2.7a9.6 9.6 0 0 1-2.4-1l-2.4 1.3-2.5-2.5 1.3-2.4a9.6 9.6 0 0 1-1-2.4l-2.7-.9v-3.6l2.7-.9a9.6 9.6 0 0 1 1-2.4l-1.3-2.4 2.5-2.5 2.4 1.3a9.6 9.6 0 0 1 2.4-1z"/>
      <circle cx="1.2" cy="1.6" r="4.4" fill="#e9e9ec"/>
    </g>
    <!-- small gear -->
    <g transform="translate(42 41)" fill="url(#setg2)">
      <path d="M-.4-6.6h2.2l.6 1.7a6.2 6.2 0 0 1 1.5.6l1.6-.8 1.6 1.6-.8 1.6a6.2 6.2 0 0 1 .6 1.5l1.7.6v2.2l-1.7.6a6.2 6.2 0 0 1-.6 1.5l.8 1.6-1.6 1.6-1.6-.8a6.2 6.2 0 0 1-1.5.6l-.6 1.7H-.4l-.6-1.7a6.2 6.2 0 0 1-1.5-.6l-1.6.8-1.6-1.6.8-1.6a6.2 6.2 0 0 1-.6-1.5L-7.2 5V2.8l1.7-.6a6.2 6.2 0 0 1 .6-1.5l-.8-1.6 1.6-1.6 1.6.8a6.2 6.2 0 0 1 1.5-.6z"/>
      <circle cx="1" cy="1.6" r="2.6" fill="#e9e9ec"/>
    </g>
  </svg>`;

  /* ===================== Home-screen app icons ===================== */
  const APP_ICONS = {};
  function tile(id, c1, c2, inner) {
    APP_ICONS[id] =
      `<svg viewBox="0 0 62 62" xmlns="http://www.w3.org/2000/svg">` +
      `<defs><linearGradient id="ag-${id}" x1="0" y1="0" x2="0" y2="1">` +
      `<stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient></defs>` +
      `<rect width="62" height="62" rx="14.5" fill="url(#ag-${id})"/>${inner}</svg>`;
  }
  const W = (p) => `<g fill="#fff">${p}</g>`;

  tile('phone', '#6df079', '#2ecb50',
    W(`<g transform="translate(14.8 14.8) scale(1.3)"><path d="M7.2 3.8l2.6 4.2-2 2c1.2 2.6 3.4 4.8 6 6l2-2 4.2 2.6-1.4 3.2c-.5 1-1.7 1.5-2.8 1.2C10 19.6 4.4 14 3.2 7.2 2.9 6.1 3.4 4.9 4.4 4.4l2.8-1.6z"/></g>`));
  tile('messages', '#6ef17d', '#28c74f',
    W(`<path d="M31 14c-9.4 0-17 5.6-17 12.5 0 4.1 2.6 7.8 6.6 10.1-.6 2.5-2.2 4.8-4.5 6.6 3.1-.4 6-1.5 8.5-3.1 1.8.5 3.7.7 5.7.7 9.4 0 17-5.6 17-12.5S40.4 14 31 14z"/>`));
  tile('mail', '#5eb6ff', '#1476ff',
    W(`<path d="M15 23.5h32a3.5 3.5 0 0 1 3.5 3.5v12a3.5 3.5 0 0 1-3.5 3.5H15A3.5 3.5 0 0 1 11.5 39v-12A3.5 3.5 0 0 1 15 23.5z"/><path d="M13 25.2l16.6 10.6a2.2 2.2 0 0 0 2.8 0L49 25.2" fill="none" stroke="#5eb6ff" stroke-width="2.6"/></g><g>`));
  tile('facetime', '#5ef08a', '#1fc455',
    W(`<rect x="11" y="21" width="26" height="19" rx="5"/><path d="M39.5 26.5L49 21v19l-9.5-5.5z"/>`));
  tile('calendar', '#ffffff', '#f2f2f7',
    `<text x="31" y="24" text-anchor="middle" font-size="11.5" font-weight="700" fill="#FF3B30" font-family="-apple-system,Helvetica,Arial">${new Date().toLocaleDateString('en-US', { weekday: 'short' }).toUpperCase()}</text>` +
    `<text x="31" y="50" text-anchor="middle" font-size="27" font-weight="300" fill="#1c1c1e" font-family="-apple-system,Helvetica,Arial">${new Date().getDate()}</text>`);
  tile('photos', '#ffffff', '#f5f5f7',
    `<g transform="translate(31,31)">${['#F9C40A', '#F28B22', '#E8493B', '#D6339C', '#7B5CF0', '#3B82F6', '#0FB5AE', '#57B84A']
      .map((c, i) => `<ellipse cx="0" cy="-9" rx="5.4" ry="10.5" fill="${c}" opacity="0.92" transform="rotate(${i * 45})"/>`).join('')}</g>`);
  tile('camera', '#8e8e93', '#3a3a3c',
    W(`<rect x="11" y="21" width="40" height="26" rx="6"/><path d="M23.5 21l2.8-5h9.4l2.8 5z"/></g><circle cx="31" cy="34" r="8.5" fill="#3a3a3c"/><circle cx="31" cy="34" r="4.6" fill="#fff"/>`));
  tile('clock', '#1c1c1e', '#000000',
    `<circle cx="31" cy="31" r="20" fill="#0a0a0a" stroke="rgba(255,255,255,0.28)" stroke-width="1.4"/>` +
    `<g stroke="#fff" stroke-width="2" stroke-linecap="round"><path d="M31 14.5v3.5M31 44v3.5M14.5 31h3.5M44 31h3.5"/></g>` +
    `<path d="M31 31V21.5M31 31l6.5 4.5" stroke="#fff" stroke-width="2.6" stroke-linecap="round" fill="none"/>` +
    `<path d="M31 31l-3.5 8.5" stroke="#FF3B30" stroke-width="1.6" stroke-linecap="round"/>` +
    `<circle cx="31" cy="31" r="2.1" fill="#fff"/>`);
  tile('notes', '#ffd60a', '#ffcc00',
    `<rect x="9" y="12" width="44" height="9" rx="4" fill="#fff"/>` +
    `<g stroke="rgba(0,0,0,0.28)" stroke-width="2.6" stroke-linecap="round"><path d="M16 30h30M16 38h30M16 46h19"/></g>`);
  tile('reminders', '#ffffff', '#f5f5f7',
    ['#FF3B30', '#FF9500', '#007AFF', '#8E8E93'].map((c, i) =>
      `<circle cx="18" cy="${21 + i * 9}" r="3.6" fill="${c}"/><path d="M26 ${21 + i * 9}h19" stroke="#d1d1d6" stroke-width="3" stroke-linecap="round"/>`).join(''));
  tile('news', '#ffffff', '#f7f7f7',
    `<path d="M21 45V20l20 25V20" fill="none" stroke="#FF3B30" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`);
  tile('books', '#FFB340', '#FF7B00',
    W(`<path d="M31 21c-4-2.8-9-4.2-14-4.2v24.4c5 0 10 1.4 14 4.2 4-2.8 9-4.2 14-4.2V16.8c-5 0-10 1.4-14 4.2z"/><path d="M31 21v24.4" stroke="#ff8c00" stroke-width="2"/></g><g>`));
  tile('appstore', '#41b9ff', '#0a76ff',
    `<g stroke="#fff" stroke-width="4.4" stroke-linecap="round" fill="none"><path d="M31 16L21 42"/><path d="M31 16l10 26"/><path d="M20.5 39.5h21"/></g>`);
  tile('weather', '#41b9ff', '#0a76ff',
    `<circle cx="24" cy="25" r="7.5" fill="#FFD60A"/>` +
    `<path d="M27 45a7.2 7.2 0 0 1 .6-14.3A9.6 9.6 0 0 1 45 33.8 6.6 6.6 0 0 1 43.5 45z" fill="#fff"/>`);
  tile('stocks', '#1c1c1e', '#000000',
    `<path d="M14 17v31h34" stroke="rgba(255,255,255,0.35)" stroke-width="2.4" fill="none" stroke-linecap="round"/>` +
    `<path d="M17 41l9.5-11 6.5 5.5L44 22" fill="none" stroke="#fff" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>` +
    `<path d="M38.5 21.5H45v6.5" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>`);
  tile('maps', '#7ed98a', '#58b6e8',
    `<g stroke="#fff" stroke-width="4.5" fill="none" stroke-linecap="round"><path d="M8 44c10.5 0 14-11 24-13.5S46 33 54 31"/><path d="M22 10c2 8-2 14-2 22s4 12 2 20"/></g>` +
    `<path d="M41 36c-3.6-4.6-5.5-7.4-5.5-10a5.5 5.5 0 1 1 11 0c0 2.6-1.9 5.4-5.5 10z" fill="#FF3B30"/><circle cx="41" cy="26" r="2.3" fill="#fff"/>`);
  tile('podcasts', '#a06bf8', '#6a2fd0',
    `<circle cx="31" cy="35" r="5.6" fill="#fff"/><rect x="29.4" y="38" width="3.2" height="9" rx="1.6" fill="#fff"/>` +
    `<g stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"><path d="M24 30.5a10 10 0 0 1 14 0"/><path d="M19.5 25.5a17 17 0 0 1 23 0"/><path d="M15.5 21a23 23 0 0 1 31 0"/></g>`);
  tile('tv', '#1c1c1e', '#000000',
    `<text x="31" y="40" text-anchor="middle" font-size="21" font-weight="700" fill="#fff" font-family="Helvetica,Arial,sans-serif">tv</text>`);
  tile('health', '#ffffff', '#f5f5f7',
    `<path transform="translate(14.8 13.5) scale(1.35)" d="M12 20.2s-7.4-4.6-7.4-10A4.3 4.3 0 0 1 12 7.1a4.3 4.3 0 0 1 7.4 3.1c0 5.4-7.4 10-7.4 10z" fill="#FF2D55"/>`);
  tile('wallet', '#2c2c2e', '#0a0a0a',
    `<rect x="14" y="14" width="34" height="9" rx="2.5" fill="#FF9F0A"/><rect x="14" y="24.5" width="34" height="9" rx="2.5" fill="#34C759"/>` +
    `<rect x="14" y="35" width="34" height="9" rx="2.5" fill="#0A84FF"/><rect x="12" y="45" width="38" height="7" rx="3.5" fill="#48484a"/>`);
  tile('home', '#ffffff', '#f5f5f7',
    `<path d="M31 15L14 29.5V47a3 3 0 0 0 3 3h9.5V37.5h9V50H45a3 3 0 0 0 3-3V29.5z" fill="#FF9F0A"/>` +
    `<rect x="28.2" y="41" width="5.6" height="9" rx="1.2" fill="#fff"/>`);
  tile('shortcuts', '#ff5fa2', '#8a5cf6',
    W(`<rect x="14" y="14" width="19" height="19" rx="5.5"/><rect x="29" y="29" width="19" height="19" rx="5.5" opacity="0.8"/>`));
  tile('files', '#ffffff', '#f5f5f7',
    `<path d="M14 23a3.5 3.5 0 0 1 3.5-3.5h7.8l4.2 5.2H44A3.5 3.5 0 0 1 47.5 28v14A3.5 3.5 0 0 1 44 45.5H17.5A3.5 3.5 0 0 1 14 42z" fill="#4DA3FF"/>`);
  tile('translate', '#4da3ff', '#0a6cff',
    `<rect x="11" y="15" width="25" height="20" rx="5.5" fill="#fff"/>` +
    `<text x="23.5" y="30.5" text-anchor="middle" font-size="14.5" font-weight="700" fill="#0a6cff" font-family="Helvetica,Arial">A</text>` +
    `<rect x="28" y="30" width="23" height="18" rx="5.5" fill="#fff"/>` +
    `<text x="39.5" y="44" text-anchor="middle" font-size="14" fill="#0a6cff" font-family="Helvetica,Arial">文</text>`);
  tile('calculator', '#1c1c1e', '#000000',
    `<rect x="12" y="13" width="38" height="11" rx="3" fill="#2c2c2e"/>` +
    [0, 1, 2, 3].map((r) => [0, 1, 2, 3].map((c) => {
      const x = 12 + c * 9.8, y = 28.5 + r * 7.6;
      const fill = c === 0 ? '#a5a5a5' : (c === 3 ? '#FF9F0A' : '#3a3a3c');
      return `<rect x="${x}" y="${y}" width="8.4" height="6.4" rx="2" fill="${fill}"/>`;
    }).join('')).join(''));
  tile('voicememos', '#1c1c1e', '#000000',
    [8, 20, 30, 24, 15, 9].map((h, i) =>
      `<rect x="${15 + i * 5.6}" y="${31 - h / 2}" width="3.6" height="${h}" rx="1.8" fill="#FF3B30"/>`).join(''));
  tile('fitness', '#111111', '#000000',
    `<g fill="none" stroke-linecap="round"><circle cx="31" cy="31" r="17" stroke="#FA114F" stroke-width="5.5"/>` +
    `<circle cx="31" cy="31" r="11.5" stroke="#92E82A" stroke-width="5.5"/>` +
    `<circle cx="31" cy="31" r="6" stroke="#1AD5E0" stroke-width="5.5"/></g>`);
  tile('tips', '#ffd60a', '#ffab00',
    W(`<path d="M31 15a11.5 11.5 0 0 1 6.8 20.8c-1.5 1.1-2.6 2.4-2.6 4.2h-8.4c0-1.8-1.1-3.1-2.6-4.2A11.5 11.5 0 0 1 31 15z"/><rect x="26.5" y="42" width="9" height="4.4" rx="2.2"/><rect x="28.2" y="48" width="5.6" height="3.4" rx="1.7"/></g><g>`));
  tile('music', '#ffffff', '#f7f7f7',
    `<g fill="#FA2D48"><ellipse cx="21.5" cy="43" rx="6.3" ry="5.3"/><ellipse cx="39.5" cy="39.5" rx="6.3" ry="5.3"/>` +
    `<path d="M27.5 42.5V20.5l18-4v22" fill="none" stroke="#FA2D48" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/></g>`);

  APP_ICONS.safari = SAFARI_GLYPH;
  APP_ICONS.settings = SETTINGS_GLYPH;

  window.ICONS = ICONS;
  window.APPLE_LOGO = APPLE_LOGO;
  window.APP_GLYPHS = { safari: SAFARI_GLYPH, settings: SETTINGS_GLYPH };
  window.APP_ICONS = APP_ICONS;
})();
