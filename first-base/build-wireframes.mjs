import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const spec = JSON.parse(fs.readFileSync(path.join(__dirname, 'spec.json'), 'utf8'));
const outDir = path.resolve(__dirname, '..', 'wf', 'base1');
fs.mkdirSync(outDir, { recursive: true });

const esc = (s = '') => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const rect = (x, y, w, h, rx = 8, fill = '#FFFFFF', stroke = '#9AA0B4', sw = 1.2) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;

const line = (x1, y1, x2, y2, stroke = '#E6E8F0', sw = 1.2) =>
  `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${stroke}" stroke-width="${sw}"/>`;

const text = (x, y, str, { size = 12.5, weight = 400, fill = '#2B2F45', anchor = 'start' } = {}) =>
  `<text x="${x}" y="${y}" font-size="${size}" font-weight="${weight}" fill="${fill}" text-anchor="${anchor}">${esc(str)}</text>`;

const btn = (x, y, w, h, label, primary = true) =>
  rect(x, y, w, h, 10, primary ? '#F4C24A' : '#FFFFFF', primary ? '#D9A21E' : '#9AA0B4')
  + text(x + w / 2, y + h / 2 + 4.5, label, { size: 12.5, weight: 600, fill: '#2B2F45', anchor: 'middle' });

const pill = (x, y, w, label, active = false, tone = 'dark') => {
  const fill = active ? (tone === 'teal' ? '#186756' : '#2B2F45') : '#FFFFFF';
  const stroke = active ? fill : '#9AA0B4';
  const fg = active ? '#FFFFFF' : '#2B2F45';
  return rect(x, y, w, 26, 13, fill, stroke) + text(x + w / 2, y + 17, label, { size: 11.5, weight: active ? 600 : 400, fill: fg, anchor: 'middle' });
};

const fieldBox = (x, y, w, label, val = '', placeholder = false) =>
  text(x, y, label, { size: 11.5, weight: 600, fill: '#475E65' })
  + rect(x, y + 7, w, 36, 8, '#FFFFFF', '#9AA0B4')
  + text(x + 12, y + 30, val, { size: 12.5, fill: placeholder ? '#6B7088' : '#2B2F45' });

const noticeBox = (x, y, w, h, title, tone = 'warn') => {
  const bg = tone === 'good' ? '#EAF3ED' : tone === 'err' ? '#FDF0ED' : '#FFF8EA';
  const bd = tone === 'good' ? '#186756' : tone === 'err' ? '#B94A2A' : '#E8B86A';
  return rect(x, y, w, h, 8, bg, bd)
    + rect(x, y, 4, h, 2, bd, 'none', 0)
    + text(x + 16, y + h / 2 + 4, title, { size: 12, weight: 500, fill: '#2B2F45' });
};

const kvRow = (x, y, w, k, v) =>
  text(x, y, k, { size: 12.5, fill: '#6B7088' })
  + text(x + w, y, v, { size: 12.5, weight: 700, fill: '#2B2F45', anchor: 'end' })
  + line(x, y + 11, x + w, y + 11);

const pin = (n, x, y) =>
  `<circle cx="${x}" cy="${y}" r="11" fill="#E8590C"/><text x="${x}" y="${y + 4}" font-size="11" font-weight="700" fill="#FFFFFF" text-anchor="middle">${n}</text>`;

const tabBar = (x, y, items, activeIdx) => {
  let cx = x;
  return items.map((label, i) => {
    const w = Math.max(66, label.length * 7.8 + 26);
    const out = pill(cx, y, w, label, i === activeIdx);
    cx += w + 8;
    return out;
  }).join('');
};

function browserFrame(id, bodySvg, states = [], callouts = []) {
  const pills = states.map((s, i) => {
    const px = 76 + i * 168;
    if (px + 160 > 1260) return '';
    return rect(px, 813, 158, 26, 13, i === 0 ? '#172D35' : '#FFFFFF', i === 0 ? '#172D35' : '#9AA0B4')
      + text(px + 79, 830, s, { size: 11, weight: 600, fill: i === 0 ? '#FFFFFF' : '#2B2F45', anchor: 'middle' });
  }).join('');

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 856" width="1280" height="856" font-family="Segoe UI, Helvetica, Arial, sans-serif">
  <rect width="1280" height="856" fill="#F4F5F8"/>
  ${rect(1, 1, 1278, 798, 10, '#FFFFFF', '#2B2F45', 1.6)}
  ${rect(1, 1, 1278, 38, 9, '#E6E8F0', '#E6E8F0', 1.2)}
  <circle cx="22" cy="20" r="5" fill="#FFFFFF" stroke="#9AA0B4" stroke-width="1.2"/>
  <circle cx="42" cy="20" r="5" fill="#FFFFFF" stroke="#9AA0B4" stroke-width="1.2"/>
  <circle cx="62" cy="20" r="5" fill="#FFFFFF" stroke="#9AA0B4" stroke-width="1.2"/>
  ${rect(100, 8, 620, 24, 12, '#FFFFFF', '#9AA0B4')}
  ${text(116, 24, `astrowisdom.com/first-base-web.html#${id}`, { size: 11.5, fill: '#6B7088' })}
  ${rect(1, 39, 1278, 56, 0, '#FFFEFB', '#E6E8F0')}
  ${text(48, 73, '✧ Astro Wisdom', { size: 17, weight: 700, fill: '#172D35' })}
  ${text(810, 72, 'Explore', { size: 13, weight: id === 'H1' ? 700 : 400, fill: '#2B2F45' })}
  ${text(886, 72, 'Pricing', { size: 13, fill: '#475E65' })}
  ${text(958, 72, 'Wireframes', { size: 13, fill: '#475E65' })}
  ${text(1056, 72, 'My account', { size: 13, weight: id === 'H3' ? 700 : 400, fill: '#475E65' })}
  ${rect(1152, 54, 78, 28, 14, '#FFFFFF', '#D9DDDA')}
  ${text(1191, 72, 'தமிழ்', { size: 12, fill: '#475E65', anchor: 'middle' })}
  ${bodySvg}
  ${callouts.map(c => pin(c.n, c.x, c.y)).join('')}
  ${rect(1, 804, 1278, 46, 8, '#EEF1F4', '#CBD2DC')}
  ${text(18, 830, 'STATES', { size: 10.5, weight: 700, fill: '#475E65' })}
  ${pills}
</svg>`;
}

function twoColShell(s, subtitle, leftBody, badge = 'Demo flow') {
  const fieldsLabel = s.fields.length ? `${s.fields.length} form field(s) documented` : 'Read / action screen';
  return `
  ${text(60, 124, `Explore / ${s.module} / ${s.id}`, { size: 12, fill: '#6B7088' })}
  ${pill(60, 136, 98, badge, false)}
  ${text(60, 192, s.title, { size: 26, weight: 800, fill: '#172D35' })}
  ${text(60, 214, subtitle, { size: 12.5, fill: '#6B7088' })}
  ${rect(60, 232, 780, 536, 14, '#FFFFFF', '#9AA0B4')}
  ${leftBody}
  ${rect(864, 232, 356, 200, 14, '#EDF1ED', '#BAC7C5')}
  ${text(888, 268, `${s.module} · ${s.id}`, { size: 18, weight: 700, fill: '#172D35' })}
  ${text(888, 294, fieldsLabel, { size: 12.5, fill: '#475E65' })}
  ${line(888, 314, 1196, 314, '#CDD7D1')}
  ${text(888, 340, 'About this walkthrough', { size: 13, weight: 700, fill: '#172D35' })}
  ${text(888, 362, 'Use fictional details. Provider calls, records', { size: 12, fill: '#475E65' })}
  ${text(888, 380, 'and payments are simulated in this tab.', { size: 12, fill: '#475E65' })}
  ${btn(888, 396, 124, 30, 'All modules', false)}
  `;
}

function renderDetailedDesktop(s) {
  switch (s.id) {
    case 'H1':
      return `
      ${rect(60, 116, 1160, 216, 16, '#172D35', '#102E37')}
      ${rect(760, 132, 440, 184, 12, '#0B1B24', '#2F4B57')}
      <circle cx="980" cy="224" r="52" fill="#D6B783" opacity="0.9"/>
      <ellipse cx="980" cy="224" rx="108" ry="26" transform="rotate(-14 980 224)" fill="none" stroke="#F4C24A" stroke-width="5" opacity="0.85"/>
      <circle cx="845" cy="176" r="10" fill="#3FD0C9" opacity="0.7"/>
      <circle cx="1115" cy="268" r="14" fill="#F08BA8" opacity="0.65"/>
      ${text(100, 154, 'ASTRO WISDOM / BASE 1', { size: 11, weight: 700, fill: '#E7CCA2' })}
      ${text(100, 200, 'Explore your sky.', { size: 36, weight: 700, fill: '#FFFFFF' })}
      ${text(100, 228, 'Start with a birth chart, compare two profiles, or explore the tools below.', { size: 13.5, fill: '#E0E8E9' })}
      ${btn(100, 256, 166, 42, 'Create a Kundli', true)}
      ${text(100, 314, 'Parashari · Lahiri · Free Guest Kundli — no sign-up required', { size: 11.5, fill: '#B8D4CE' })}
      ${text(60, 366, 'Explore the tools', { size: 18, weight: 700, fill: '#172D35' })}
      ${text(1220, 366, 'Six walkthroughs', { size: 12.5, fill: '#6B7088', anchor: 'end' })}
      ${[
        ['☉', 'Kundli', 'Birth chart, planets & Dasha', 'Demo walkthrough'],
        ['⚭', 'Horoscope Matching', 'Two-profile match & 8 factors', 'Demo walkthrough'],
        ['∑', 'Calculator', 'Sun sign & Life Path locally', 'Working · local tools'],
        ['◇', 'Stores', 'Collection & sample checkout', 'Demo walkthrough'],
        ['№', 'Numerology', 'Preview & subscriber readings', 'Demo walkthrough'],
        ['⌂', 'Vasthu', 'Property facing & room layout', 'Illustrative assessment']
      ].map(([ic, title, sub, st], i) => {
        const col = i % 3, r = Math.floor(i / 3);
        const x = 60 + col * 392, y = 384 + r * 112;
        return rect(x, y, 374, 98, 12, '#FFFFFF', '#9AA0B4')
          + rect(x + 16, y + 14, 34, 34, 8, '#E3EEEA', '#BAC7C5')
          + text(x + 33, y + 38, ic, { size: 18, weight: 700, fill: '#186756', anchor: 'middle' })
          + text(x + 62, y + 30, title, { size: 14.5, weight: 700 })
          + text(x + 62, y + 50, sub, { size: 12, fill: '#6B7088' })
          + text(x + 16, y + 84, st, { size: 11, weight: 600, fill: '#186756' });
      }).join('')}
      ${text(60, 636, 'From the store', { size: 17, weight: 700, fill: '#172D35' })}
      ${btn(1110, 612, 110, 32, 'Visit store', false)}
      ${rect(60, 654, 570, 92, 12, '#FFFFFF', '#9AA0B4')}
      ${rect(76, 666, 60, 68, 6, '#E6ECE8', '#BAC7C5')}
      ${text(106, 706, '📓', { size: 24, anchor: 'middle' })}
      ${text(152, 686, 'Stationery · Sky journal', { size: 14, weight: 700 })}
      ${text(152, 710, '₹420 · Sample product', { size: 12.5, fill: '#6B7088' })}
      ${rect(650, 654, 570, 92, 12, '#FFFFFF', '#9AA0B4')}
      ${rect(666, 666, 60, 68, 6, '#F4EFE4', '#D6B783')}
      <circle cx="696" cy="700" r="20" fill="none" stroke="#C48A0A" stroke-width="1.8"/>
      <circle cx="696" cy="700" r="10" fill="none" stroke="#C48A0A" stroke-width="1.2"/>
      ${text(742, 686, 'Art prints · Zodiac art print', { size: 14, weight: 700 })}
      ${text(742, 710, '₹680 · Sample product', { size: 12.5, fill: '#6B7088' })}
      `;

    case 'H2':
      return twoColShell(s, 'Unified Sign in: Phone OTP (+91) OR Continue with Google → My profile (H3).', `
        ${noticeBox(88, 250, 724, 34, 'Demo account · Simulated in this browser tab. First-time login auto-creates account.')}
        ${fieldBox(88, 300, 148, 'Country *', 'IN +91 ▾')}
        ${fieldBox(248, 300, 360, 'Mobile number *', '9876543210')}
        ${btn(622, 318, 190, 40, 'Send OTP', true)}
        ${text(450, 386, '— OR —', { size: 12.5, weight: 700, fill: '#6B7088', anchor: 'middle' })}
        ${btn(260, 406, 380, 42, 'G · Continue with Google', false)}
        ${text(450, 472, 'By continuing, you confirm you are 18+ and agree to Terms & Privacy Policy.', { size: 12, fill: '#6B7088', anchor: 'middle' })}
        ${line(88, 502, 812, 502)}
        ${text(88, 526, 'OTP Stage 2: Enter 6-digit verification code → My profile (H3)', { size: 12.5, weight: 700 })}
        ${[0, 1, 2, 3, 4, 5].map(i => rect(88 + i * 50, 540, 42, 38, 8, '#FFFFFF', '#9AA0B4') + text(109 + i * 50, 564, String(i + 1), { size: 14, weight: 700, anchor: 'middle' })).join('')}
        ${btn(406, 540, 180, 38, 'Verify → H3', false)} ${btn(598, 540, 108, 38, 'Close', false)}
      `);

    case 'H3':
      return twoColShell(s, 'My profile: complete profile details after login, plus charts, subscription & orders.', `
        ${text(88, 260, 'My profile · client@example.test', { size: 15, weight: 700 })}
        ${text(88, 286, 'Profile details', { size: 13.5, weight: 700 })}
        ${fieldBox(88, 300, 232, 'Full name *', 'Demo Customer')}
        ${fieldBox(334, 300, 232, 'Email *', 'client@example.test')}
        ${fieldBox(580, 300, 232, 'Mobile *', '9876543210')}
        ${fieldBox(88, 366, 232, 'Gender (optional)', 'Prefer not to say ▾')}
        ${fieldBox(334, 366, 232, 'City', 'Chennai')}
        ${btn(580, 384, 168, 38, 'Save profile details', true)}
        ${line(88, 434, 812, 434)}
        ${text(88, 458, 'Saved birth profiles', { size: 13.5, weight: 700 })}
        ${rect(88, 468, 724, 42, 8, '#F6F6F1', '#D9DDDA')}
        ${text(104, 494, 'Ananya R. · 1995-08-01 · Chennai', { size: 12.5, weight: 600 })}
        ${btn(642, 473, 156, 30, 'Regenerate chart', false)}
        ${kvRow(88, 538, 724, 'Numerology subscription', 'Active · Plus Monthly')}
        ${kvRow(88, 570, 724, 'Store orders', 'AW-1001 · ₹460 · paid')}
        ${btn(88, 594, 120, 34, 'Sign out', false)}
      `);

    case 'H5':
      return twoColShell(s, 'New Kundli + Saved Kundli pill, Gender pills, Birth time (optional), and place lookup.', `
        ${text(88, 256, 'New Kundli', { size: 15, weight: 700 })}
        ${btn(666, 236, 146, 30, 'Saved Kundli →', false)}
        ${fieldBox(88, 276, 724, 'Full name *', 'Bharathidhasan')}
        ${text(88, 336, 'Gender (optional)', { size: 11.5, weight: 600, fill: '#475E65' })}
        ${rect(88, 344, 128, 34, 8, '#FFF4D4', '#D9A21E')} ${text(152, 366, '♂ Male', { size: 12, weight: 600, anchor: 'middle' })}
        ${rect(226, 344, 128, 34, 8, '#FFFFFF', '#9AA0B4')} ${text(290, 366, '♀ Female', { size: 12, weight: 600, anchor: 'middle' })}
        ${rect(364, 344, 150, 34, 8, '#FFFFFF', '#9AA0B4')} ${text(439, 366, 'Prefer not to say', { size: 11.5, anchor: 'middle' })}
        ${fieldBox(88, 392, 230, 'Birth date *', '2002-05-06')}
        ${fieldBox(334, 392, 220, 'Birth time (optional)', '06:00 AM')}
        ${rect(572, 420, 20, 20, 4, '#FFFFFF', '#9AA0B4')} ${text(600, 435, 'Time unknown', { size: 12, weight: 600 })}
        ${fieldBox(88, 456, 724, 'Birthplace (with × clear) *', 'Sivagangai District, Tamil Nadu, India')}
        ${noticeBox(88, 520, 724, 38, 'Data-use notice: confirm permission before entering another person’s birth details.')}
        ${btn(88, 576, 174, 42, 'Review details', true)} ${btn(274, 576, 108, 42, 'Back', false)}
      `);

    case 'K1':
      return twoColShell(s, 'Guest Parashari/Lahiri entry or quick-select from owned saved profiles.', `
        ${text(88, 268, 'Guest birth chart', { size: 18, weight: 700 })}
        ${text(88, 292, 'Explore a Parashari chart using Lahiri ayanamsa. No account required to preview.', { size: 12.5, fill: '#475E65' })}
        ${noticeBox(88, 314, 724, 54, 'Active guest input: Ananya R. · 1995-08-01 · 08:20 · Chennai, Tamil Nadu, India', 'good')}
        ${btn(88, 388, 186, 42, 'Enter birth details (H5)', true)} ${btn(286, 388, 166, 42, 'Review details (K2)', false)}
        ${line(88, 454, 812, 454)}
        ${text(88, 484, 'Saved profiles (when signed in)', { size: 14, weight: 700 })}
        ${rect(88, 500, 724, 54, 8, '#F6F6F1', '#D9DDDA')}
        ${text(104, 532, 'Ananya R. · 1995-08-01 · Asia/Kolkata', { size: 13, weight: 600 })}
        ${btn(676, 511, 120, 32, 'Load into K2', false)}
      `);

    case 'K2':
      return twoColShell(s, 'Confirm time, resolved place, timezone, method, and recovery states.', `
        ${text(88, 268, 'Ananya R.', { size: 19, weight: 700 })}
        ${kvRow(88, 304, 724, 'Birth date', '1995-08-01')}
        ${kvRow(88, 338, 724, 'Birth time', '08:20 AM')}
        ${kvRow(88, 372, 724, 'Place', 'Chennai, Tamil Nadu, India')}
        ${kvRow(88, 406, 724, 'Time zone', 'Asia/Kolkata')}
        ${kvRow(88, 440, 724, 'Method', 'Vedic · Parashari · Lahiri')}
        ${noticeBox(88, 466, 724, 42, 'If time is unknown: Ascendant and house placement require a birth time (blocks Generate).')}
        ${btn(88, 526, 200, 42, 'Generate demo chart', true)} ${btn(300, 526, 134, 42, 'Edit details', false)}
        ${text(88, 594, 'Preview recovery states:', { size: 12, weight: 700, fill: '#475E65' })}
        ${btn(88, 610, 152, 34, 'Provider timeout', false)} ${btn(252, 610, 168, 34, 'Guest limit reached', false)}
      `);

    case 'K3':
      return twoColShell(s, 'Basic (Birth Details, Panchang, Avakhada) & D1 Chart (North/South toggle).', `
        ${text(88, 256, 'Bharathidhasan\'s Kundli · 2002-05-06 · 06:00 AM · Sivagangai · Parashari · Lahiri', { size: 11.5, fill: '#6B7088' })}
        ${tabBar(88, 270, ['Basic', 'Chart', 'Planets', 'Dasha'], 0)}
        ${pill(474, 270, 94, 'D1 · D9', false)} ${pill(576, 270, 112, 'North Indian', false)} ${pill(696, 270, 116, 'South Indian', false)}
        ${rect(88, 310, 352, 166, 10, '#FFFFFF', '#D9DDDA')}
        ${text(104, 334, 'Birth Details', { size: 13.5, weight: 700 })}
        ${kvRow(104, 360, 320, 'Name · Gender', 'Bharathidhasan · Male')}
        ${kvRow(104, 390, 320, 'Lat · Long', '9.9651 · 78.7204')}
        ${kvRow(104, 420, 320, 'Timezone', 'Asia/Kolkata (GMT +05:30)')}
        ${rect(460, 310, 352, 166, 10, '#FFFFFF', '#D9DDDA')}
        ${text(476, 334, 'Panchang', { size: 13.5, weight: 700 })}
        ${kvRow(476, 360, 320, 'Tithi · Yoga', 'Krishna Dashami · Brahma')}
        ${kvRow(476, 390, 320, 'Nakshatra', 'Shatabhisha (Rahu)')}
        ${kvRow(476, 420, 320, 'Ascendant', 'Aries (Mars)')}
        ${rect(88, 490, 724, 96, 10, '#F6F6F1', '#D9DDDA')}
        ${text(104, 514, 'Avakhada Details (Varna · Vashya · Yoni · Gan · Nadi · Rashi · Charan · Tatva · Paya)', { size: 12.5, weight: 700 })}
        ${text(104, 544, 'Vaishya · Nara · Ashva · Rakshasa · Adhya · Aquarius · Charan 2 · Air · Copper', { size: 12, fill: '#475E65' })}
        ${btn(88, 602, 194, 40, 'Save birth profile', true)} ${btn(296, 602, 146, 40, 'Open D1 Chart', false)} ${btn(454, 602, 134, 40, 'Download PDF', false)}
      `);

    case 'K4':
      return twoColShell(s, 'Planet, Sign, Degree, House, Nakshatra, and Retrograde motion.', `
        ${text(88, 260, 'Ananya R. · Parashari · Lahiri', { size: 12, fill: '#6B7088' })}
        ${tabBar(88, 274, ['Basic', 'Chart', 'Planets', 'Dasha'], 2)}
        ${text(88, 336, 'Planet positions', { size: 16, weight: 700 })}
        ${[
          ['Sun · Sagittarius · 14°22\' · H7', 'Mula · Direct', true],
          ['Moon · Taurus · 08°45\' · H12', 'Rohini · Direct', false],
          ['Mars · Pisces · 21°10\' · H10', 'Revati · Direct', false],
          ['Saturn (R) · Aquarius · 18°11\' · H9', 'Shatabhisha · Retrograde', false]
        ].map(([p, detail, exp], i) => {
          const ry = 356 + i * 54 + (i > 0 ? 38 : 0);
          return rect(88, ry, 724, exp ? 82 : 46, 8, '#FFFFFF', '#D9DDDA')
            + text(108, ry + 28, p, { size: 13.5, weight: 700 })
            + text(790, ry + 28, `${detail} ▾`, { size: 12, fill: '#475E65', anchor: 'end' })
            + (exp ? text(108, ry + 58, `Nakshatra: Mula · Motion: Direct · Parashari v1`, { size: 12, fill: '#6B7088' }) : '');
        }).join('')}
      `);

    case 'K5':
      return twoColShell(s, 'Vimshottari Mahadasha → Antardasha drill-down & unavailable fallback.', `
        ${text(88, 260, 'Ananya R. · Parashari · Lahiri', { size: 12, fill: '#6B7088' })}
        ${tabBar(88, 274, ['Basic', 'Chart', 'Planets', 'Dasha'], 3)}
        ${text(88, 336, 'Vimshottari periods (Mahadasha → Antardasha)', { size: 16, weight: 700 })}
        ${rect(88, 356, 724, 96, 8, '#FFF8EA', '#D9A21E')}
        ${text(108, 382, 'Mars (Active) · 2026–2033', { size: 13.5, weight: 700 })}
        ${text(108, 408, '• Mars–Mars (2026–2027)   • Mars–Rahu (2027–2028)   • Mars–Jupiter (2028–2029)', { size: 12, fill: '#475E65' })}
        ${text(108, 430, 'Antardasha sub-periods expanded', { size: 11.5, fill: '#755128' })}
        ${rect(88, 464, 724, 48, 8, '#FFFFFF', '#D9DDDA') + text(108, 493, 'Rahu · 2033–2051 (Antardasha ▾)', { size: 13, weight: 600 })}
        ${noticeBox(88, 532, 724, 44, 'Fallback: Timeline temporarily unavailable. Your chart (K3) remains available.')}
        ${btn(88, 594, 210, 38, 'Preview unavailable timeline', false)} ${btn(310, 594, 150, 38, 'Return to chart', false)}
      `);

    case 'MT1':
      return twoColShell(s, 'Enter both partners’ details. Planned calculation uses team guidance and the Prokerala API.', `
        ${rect(88, 250, 352, 266, 10, '#F6F6F1', '#D9DDDA')}
        ${text(104, 276, 'Partner A (Boy / Person 1)', { size: 13.5, weight: 700, fill: '#C48A0A' })}
        ${fieldBox(104, 294, 320, 'Name *', 'Ananya R.')}
        ${fieldBox(104, 356, 154, 'DOB *', '1995-08-01')}
        ${fieldBox(270, 356, 154, 'Time *', '08:20')}
        ${fieldBox(104, 418, 320, 'Place *', 'Chennai, TN, IN')}
        ${rect(460, 250, 352, 266, 10, '#F6F6F1', '#D9DDDA')}
        ${text(476, 276, 'Partner B (Girl / Person 2)', { size: 13.5, weight: 700, fill: '#186756' })}
        ${fieldBox(476, 294, 320, 'Name *', 'Kiran S.')}
        ${fieldBox(476, 356, 154, 'DOB *', '1992-02-12')}
        ${fieldBox(642, 356, 154, 'Time *', '12:10')}
        ${fieldBox(476, 418, 320, 'Place *', 'Madurai, TN, IN')}
        ${noticeBox(88, 526, 724, 36, 'Sends entered birth details to external Prokerala API.')}
        ${rect(88, 574, 18, 18, 4, '#FFFFFF', '#9AA0B4')} ${text(114, 588, 'Confirm pair details, consent & purpose *', { size: 12, weight: 600 })}
        ${btn(88, 604, 148, 40, 'Submit → MT4', true)} ${btn(248, 604, 110, 40, 'Reset', false)}
      `);
    case 'MT2':
      return twoColShell(s, 'Alias route returning to side-by-side Partner A & B entry (MT1).', `
        ${rect(88, 250, 352, 232, 10, '#F6F6F1', '#D9DDDA')}
        ${text(104, 278, 'Partner A (Boy / Person 1)', { size: 15, weight: 700 })}
        ${fieldBox(104, 294, 320, 'Name *', 'Ananya R.')}
        ${fieldBox(104, 344, 152, 'Birth date *', '1995-08-01')} ${fieldBox(272, 344, 152, 'Birth time', '08:20')}
        ${fieldBox(104, 394, 320, 'Place of birth *', 'Chennai, Tamil Nadu, India')}
        ${rect(460, 250, 352, 232, 10, '#F6F6F1', '#D9DDDA')}
        ${text(476, 278, 'Partner B (Girl / Person 2)', { size: 15, weight: 700 })}
        ${fieldBox(476, 294, 320, 'Name *', 'Kiran S.')}
        ${fieldBox(476, 344, 152, 'Birth date *', '1992-02-12')} ${fieldBox(644, 344, 152, 'Birth time', '12:10')}
        ${fieldBox(476, 394, 320, 'Place of birth *', 'Madurai, Tamil Nadu, India')}
        ${noticeBox(88, 496, 724, 42, 'Data-use notice: sends both partners\' birth details to Prokerala API with consent.', 'warn')}
        ${btn(88, 552, 130, 40, 'Submit', true)} ${btn(230, 552, 108, 40, 'Reset', false)}
      `);

    case 'MT3':
      return twoColShell(s, 'Review both partners’ birth details and confirm consent.', `
        ${rect(88, 256, 352, 134, 10, '#F6F6F1', '#D9DDDA')}
        ${text(106, 284, 'Person A', { size: 14, weight: 700, fill: '#C48A0A' })}
        ${text(106, 308, 'Ananya R. · 1995-08-01 · 08:20', { size: 12.5 })}
        ${text(106, 328, 'Chennai, Tamil Nadu, India', { size: 12, fill: '#6B7088' })}
        ${btn(106, 346, 90, 30, 'Change', false)}
        ${rect(460, 256, 352, 134, 10, '#F6F6F1', '#D9DDDA')}
        ${text(478, 284, 'Person B', { size: 14, weight: 700, fill: '#186756' })}
        ${text(478, 308, 'Kiran S. · 1992-02-12 · 12:10', { size: 12.5 })}
        ${text(478, 328, 'Madurai, Tamil Nadu, India', { size: 12, fill: '#6B7088' })}
        ${btn(478, 346, 90, 30, 'Change', false)}
        ${text(88, 416, 'Planned match: apply team guidance together with the Prokerala calculation.', { size: 12, fill: '#475E65' })}
        ${noticeBox(88, 434, 724, 42, 'Unknown-time variants: [Block missing time] vs [Warn & continue with partial lens].')}
        ${rect(88, 496, 20, 20, 4, '#FFFFFF', '#9AA0B4')}
        ${text(118, 511, 'Confirm permission, data-use notice, and matching purpose *', { size: 12.5, weight: 600 })}
        ${btn(88, 536, 200, 42, 'Generate demo match', true)} ${btn(302, 536, 150, 42, 'Preview timeout', false)}
      `);

    case 'MT4':
      return twoColShell(s, 'Partner A/B Moon & Nakshatra strip, 36-point gauge, Mangal dosha & Porutham.', `
        ${rect(88, 254, 352, 54, 8, '#F6F6F1', '#D9DDDA') + text(104, 278, 'Ananya R.', { size: 13, weight: 700 }) + text(104, 296, 'Taurus · Rohini · Mangal: none', { size: 11.5, fill: '#475E65' })}
        ${rect(460, 254, 352, 54, 8, '#F6F6F1', '#D9DDDA') + text(476, 278, 'Kiran S.', { size: 13, weight: 700 }) + text(476, 296, 'Libra · Swati · Mangal: none', { size: 11.5, fill: '#475E65' })}
        ${rect(88, 322, 724, 184, 12, '#EAF3ED', '#186756')}
        <path d="M320 444A120 120 0 0 1 580 444" fill="none" stroke="#CBD2DC" stroke-width="14" stroke-linecap="round"/>
        <path d="M320 444A120 120 0 0 1 533 354" fill="none" stroke="#186756" stroke-width="14" stroke-linecap="round"/>
        ${text(450, 432, '26 / 36', { size: 34, weight: 800, fill: '#172D35', anchor: 'middle' })}
        ${text(450, 468, 'Demo score · Team calculation rules pending approval', { size: 12.5, fill: '#285C49', anchor: 'middle' })}
        ${pill(88, 520, 214, 'Mangal dosha: none (pattern)', true, 'teal')}
        ${pill(312, 520, 224, 'Tamil 10-Porutham · pending', false)}
        ${btn(88, 562, 196, 42, 'Read eight factors (MT5)', true)} ${btn(296, 562, 146, 42, 'Change pair', false)}
      `);

    case 'MT5': {
      const kootas = [['Varna', 1, 1], ['Vashya', 2, 2], ['Tara', 3, 3], ['Yoni', 3, 4], ['Graha Maitri', 4, 5], ['Gana', 5, 6], ['Bhakoot', 0, 7], ['Nadi', 8, 8]];
      return twoColShell(s, 'Eight matching factors adding up to the displayed 26 / 36 total.', `
        ${text(88, 268, 'Sample breakdown · 26 / 36', { size: 17, weight: 700 })}
        ${kootas.map(([nm, v, mx], i) => {
          const y = 296 + i * 44;
          const bw = Math.round((v / mx) * 340);
          return text(88, y + 14, nm, { size: 13, weight: 600 })
            + rect(250, y + 3, 340, 12, 6, '#E6E8F0', 'none', 0)
            + (bw > 0 ? rect(250, y + 3, bw, 12, 6, '#186756', 'none', 0) : '')
            + text(796, y + 14, `${v} / ${mx} ▾`, { size: 12.5, weight: 700, anchor: 'end' })
            + line(88, y + 26, 812, y + 26);
        }).join('')}
        ${btn(88, 666, 140, 38, 'Change pair', false)} ${btn(240, 666, 120, 38, 'Summary', false)}
      `);
    }

    case 'C1':
      return twoColShell(s, 'Instant local calculators plus shortcuts into Kundli, Numerology, and Matching.', `
        ${rect(88, 258, 352, 224, 10, '#F6F6F1', '#D9DDDA')}
        ${text(108, 288, 'Sun sign', { size: 17, weight: 700 })}
        ${fieldBox(108, 304, 312, 'Birth date *', '1995-08-01')}
        ${btn(108, 358, 104, 34, 'Calculate', false)}
        ${text(108, 422, 'Leo', { size: 28, weight: 700, fill: '#186756' })}
        ${text(108, 452, 'Western tropical estimate · Details →', { size: 12, fill: '#475E65' })}
        ${rect(460, 258, 352, 224, 10, '#F6F6F1', '#D9DDDA')}
        ${text(480, 288, 'Life Path', { size: 17, weight: 700 })}
        ${fieldBox(480, 304, 312, 'Birth date *', '2000-01-08')}
        ${btn(480, 358, 104, 34, 'Calculate', false)}
        ${text(480, 422, '11', { size: 28, weight: 700, fill: '#186756' })}
        ${text(480, 452, 'Retains 11, 22, 33 · Details →', { size: 12, fill: '#475E65' })}
        ${text(88, 520, 'Birth-chart, Numerology & Matching calculators', { size: 15, weight: 700 })}
        ${btn(88, 540, 156, 36, 'Moon sign / Rashi', false)} ${btn(256, 540, 156, 36, 'Ascendant (Rising)', false)} ${btn(424, 540, 128, 36, 'Nakshatra', false)} ${btn(564, 540, 112, 36, 'Dasha', false)} ${btn(688, 540, 124, 36, 'Birth Chart', false)}
        ${btn(88, 586, 156, 36, 'Full Numerology', false)} ${btn(256, 586, 156, 36, 'Love match (MT1)', false)}
      `, 'Browser calculation');

    case 'C2':
    case 'C3': {
      const sun = s.id === 'C2';
      return twoColShell(s, sun ? 'Western tropical calendar estimate with boundary disclaimer.' : 'Versioned digit reduction preserving 11, 22, and 33.', `
        ${fieldBox(88, 266, 360, 'Birth date *', sun ? '1995-08-01' : '2000-01-08')}
        ${btn(468, 284, 134, 40, 'Calculate', true)}
        ${rect(88, 350, 724, 118, 10, '#EAF3ED', '#186756')}
        ${text(112, 382, sun ? 'Western tropical calendar estimate' : 'Life Path · master numbers 11, 22, 33', { size: 12.5, fill: '#285C49' })}
        ${text(112, 434, sun ? 'Leo' : '11', { size: 38, weight: 800, fill: '#172D35' })}
        ${text(88, 498, sun ? 'Boundary dates are estimates; exact time/place uses Kundli (K1).' : 'Examples: 8 Jan 2000 → 11 · 1 Feb 1990 → 22 · 4 Jan 1999 → 33.', { size: 12.5, fill: '#6B7088' })}
        ${btn(88, 534, 214, 40, sun ? 'Life Path (C3)' : 'Explore full Numerology (N1)', true)} ${btn(314, 534, 160, 40, 'Chart shortcuts', false)}
      `, 'Browser calculation');
    }

    case 'C4':
      return twoColShell(s, 'Carry entered date directly into Kundli (K1), Numerology (N1), or Matching (MT1).', `
        ${text(88, 274, 'Tools that require birth time, place, name spelling, or a second profile.', { size: 13.5, fill: '#475E65' })}
        ${[
          ['Moon sign / Rashi & Nakshatra', 'Routes to K1 → highlights Moon sign / Nakshatra on K3'],
          ['Ascendant, Dasha & Birth Chart', 'Routes to K1 → opens Chart (K3) or Dasha (K5)'],
          ['Full Numerology (N1)', 'Carries birth date to Pythagorean Life Path & Mulank'],
          ['Love match (MT1)', 'Routes to side-by-side Partner A & B Matching (MT1)']
        ].map(([t, d], i) => {
          const x = 88 + (i % 2) * 368, y = 304 + Math.floor(i / 2) * 106;
          return rect(x, y, 352, 88, 10, '#F6F6F1', '#D9DDDA')
            + text(x + 18, y + 34, t, { size: 15, weight: 700 })
            + text(x + 18, y + 58, d, { size: 12, fill: '#6B7088' });
        }).join('')}
      `, 'Browser calculation');

    case 'S1':
      return twoColShell(s, 'Shop subdomain collection, category filters, and cart count.', `
        ${pill(88, 254, 160, 'Shop subdomain preview', false)}
        ${btn(560, 250, 120, 34, 'Main site', false)} ${btn(692, 250, 120, 34, 'Cart (1)', false)}
        ${tabBar(88, 304, ['All', 'Stationery', 'Art prints', 'Accessories'], 0)}
        ${rect(88, 356, 352, 130, 10, '#FFFFFF', '#9AA0B4')}
        ${rect(104, 376, 66, 86, 8, '#E6ECE8', '#BAC7C5')}
        ${text(137, 427, '📓', { size: 26, anchor: 'middle' })}
        ${text(188, 400, 'Stationery', { size: 11.5, fill: '#6B7088' })}
        ${text(188, 424, 'Sky journal', { size: 15, weight: 700 })}
        ${text(188, 448, '₹420 · Sample product', { size: 12.5, fill: '#475E65' })}
        ${rect(460, 356, 352, 130, 10, '#FFFFFF', '#9AA0B4')}
        ${rect(476, 376, 66, 86, 8, '#F4EFE4', '#D6B783')}
        <circle cx="509" cy="419" r="22" fill="none" stroke="#C48A0A" stroke-width="1.8"/>
        <circle cx="509" cy="419" r="11" fill="none" stroke="#C48A0A" stroke-width="1.2"/>
        ${text(560, 400, 'Art prints', { size: 11.5, fill: '#6B7088' })}
        ${text(560, 424, 'Zodiac art print', { size: 15, weight: 700 })}
        ${text(560, 448, '₹680 · Sample product', { size: 12.5, fill: '#475E65' })}
        ${noticeBox(88, 514, 724, 42, 'Empty category state (Accessories): No products in this category. Choose another.')}
      `);

    case 'S2':
      return twoColShell(s, 'Product detail, variant stock, preserved qty, and optional PIN delivery check.', `
        ${rect(88, 256, 260, 260, 10, '#EDF0EC', '#D9DDDA')}
        ${rect(148, 296, 140, 180, 10, '#172D35', '#9A7F52')}
        ${text(218, 366, '✧', { size: 32, fill: '#F4C24A', anchor: 'middle' })}
        ${text(218, 402, 'SKY JOURNAL', { size: 12, weight: 700, fill: '#FFFFFF', anchor: 'middle' })}
        ${text(376, 282, 'Sky journal', { size: 20, weight: 700 })}
        ${text(376, 308, 'A clothbound notebook for sky observations and reflections.', { size: 12.5, fill: '#475E65' })}
        ${kvRow(376, 344, 436, 'Sample unit price', '₹420')}
        ${fieldBox(376, 376, 210, 'Variant *', 'Indigo ▾')}
        ${fieldBox(602, 376, 210, 'Quantity (1–5) *', '1')}
        ${text(376, 442, 'In stock · Delivery in 3–5 days (Sage = Sold out example)', { size: 12, fill: '#186756' })}
        ${btn(376, 464, 160, 40, 'Add to cart', true)} ${btn(550, 464, 130, 40, 'Collection', false)}
        ${fieldBox(376, 526, 280, 'Check delivery & COD by PIN code', '600001')}
        ${btn(670, 544, 142, 38, 'Check PIN', false)}
      `);

    case 'S3':
      return twoColShell(s, 'Quantity controls, removal, and stock/price-change confirmation.', `
        ${text(88, 268, '1 item', { size: 18, weight: 700 })}
        ${rect(88, 286, 724, 92, 10, '#FFFFFF', '#D9DDDA')}
        ${text(108, 316, 'Sky journal · Indigo', { size: 14.5, weight: 700 })}
        ${text(108, 338, '₹420 each', { size: 12.5, fill: '#6B7088' })}
        ${btn(560, 312, 34, 32, '−', false)} ${text(608, 334, '1', { size: 14, weight: 700, anchor: 'middle' })} ${btn(626, 312, 34, 32, '+', false)} ${btn(676, 312, 114, 32, 'Remove', false)}
        ${kvRow(88, 412, 724, 'Subtotal', '₹420')}
        ${noticeBox(88, 440, 724, 46, 'Stock/price update state: Demo price changed. Accept changes before checkout.')}
        ${btn(88, 506, 200, 42, 'Continue to delivery', true)} ${btn(302, 506, 170, 42, 'Continue shopping', false)}
      `);

    case 'S4':
      return twoColShell(s, 'Contact, 10-digit mobile, split address, illustrative PIN check, and totals.', `
        ${fieldBox(88, 250, 232, 'Contact name *', 'Demo Customer')}
        ${fieldBox(334, 250, 232, 'Mobile number *', '9876543210')}
        ${fieldBox(580, 250, 232, 'Order email *', 'guest@example.test')}
        ${fieldBox(88, 316, 350, 'Address line 1 *', '12 Sample Lane')}
        ${fieldBox(462, 316, 350, 'Landmark / Line 2 (opt)', 'Near Park', true)}
        ${fieldBox(88, 382, 232, 'City *', 'Chennai')}
        ${fieldBox(334, 382, 232, 'State *', 'Tamil Nadu')}
        ${fieldBox(580, 382, 232, 'Postcode (demo 60/62) *', '600001')}
        ${fieldBox(88, 448, 350, 'Delivery option *', 'Standard (₹40) ▾')}
        ${fieldBox(462, 448, 350, 'Invoice name (optional)', 'Optional billing name', true)}
        ${kvRow(88, 524, 724, 'Items · Delivery', '₹420 · ₹40')}
        ${kvRow(88, 554, 724, 'Order total', '₹460')}
        ${btn(88, 588, 174, 40, 'Review checkout', true)} ${btn(274, 588, 108, 40, 'Back', false)}
      `);

    case 'S5':
      return twoColShell(s, 'Priced order handoff to Razorpay with return-outcome simulations.', `
        ${text(88, 268, 'Razorpay handoff', { size: 18, weight: 700 })}
        ${noticeBox(88, 286, 724, 38, 'Demo checkout · No payment details or money are collected.')}
        ${kvRow(88, 354, 724, 'Deliver to', '12 Sample Lane, 600001')}
        ${kvRow(88, 388, 724, 'Total', '₹460')}
        ${text(88, 434, 'Choose a payment outcome to review return to shop:', { size: 12.5, fill: '#475E65' })}
        ${btn(88, 456, 170, 42, 'Simulate payment', true)}
        ${btn(270, 456, 176, 42, 'Pending verification', false)}
        ${btn(458, 456, 108, 42, 'Failure', false)}
        ${btn(578, 456, 108, 42, 'Cancel', false)}
        ${btn(698, 456, 114, 42, 'Back (S4)', false)}
      `);

    case 'S6':
      return twoColShell(s, 'Verifying, paid, failed, and cancelled states with idempotent lookup.', `
        ${text(88, 272, 'Verifying payment', { size: 20, weight: 700 })}
        ${noticeBox(88, 294, 724, 42, 'Demo payment result · Pending verification before order confirmation.')}
        ${kvRow(88, 366, 724, 'Order reference', 'AW-1001')}
        ${kvRow(88, 400, 724, 'Amount', '₹460')}
        ${btn(88, 436, 150, 42, 'Check status', true)}
        ${btn(250, 436, 138, 42, 'View order (S7)', false)}
        ${btn(400, 436, 150, 42, 'Retry checkout', false)}
        ${btn(562, 436, 134, 42, 'Store home', false)}
      `);

    case 'S7':
      return twoColShell(s, 'Fulfilment, guest secure link, and after-sales cancellation/return fields.', `
        ${text(88, 266, 'Order AW-1001', { size: 18, weight: 700 })}
        ${pill(230, 246, 146, 'Guest secure link', false)}
        ${kvRow(88, 302, 724, 'Sky journal · Indigo', '1 unit · ₹420')}
        ${kvRow(88, 334, 724, 'Total · Fulfilment', '₹460 · Delivered (DEMO tracking)')}
        ${line(88, 360, 812, 360)}
        ${text(88, 386, 'After-sales request (Cancellation / Return)', { size: 14, weight: 700 })}
        ${fieldBox(88, 402, 350, 'Cancel / return reason *', 'Damaged or wrong item ▾')}
        ${fieldBox(462, 402, 350, 'Selected items *', '☑ Sky journal · Indigo (1)')}
        ${fieldBox(88, 474, 724, 'Additional note (optional)', 'Describe condition or refund preference…', true)}
        ${btn(88, 540, 174, 40, 'Submit return request', true)}
        ${btn(274, 540, 174, 40, 'Check refund status', false)}
        ${btn(460, 540, 180, 40, 'Ineligible → Support', false)}
      `);

    case 'N1':
      return twoColShell(s, 'Pythagorean inputs with confirmed Latin spelling for Tamil/Hindi names.', `
        ${text(88, 268, 'Pythagorean reading', { size: 18, weight: 700 })}
        ${fieldBox(88, 286, 724, 'Name as written (Tamil / Hindi / English) *', 'பிரியா / Priya')}
        ${fieldBox(88, 360, 724, 'Confirmed Latin / calculation spelling *', 'Priya')}
        ${text(88, 424, 'Confirm spelling convention used for Expression, Soul Urge & Personality.', { size: 12, fill: '#6B7088' })}
        ${fieldBox(88, 444, 350, 'Birth date (prefilled from C3) *', '2000-01-08')}
        ${btn(88, 514, 174, 42, 'See free preview', true)}
      `);

    case 'N2':
      return twoColShell(s, 'Local Life Path + Mulank preview plus locked subscriber sections.', `
        ${text(88, 268, 'Priya · Numerology preview', { size: 18, weight: 700 })}
        ${rect(88, 286, 724, 108, 10, '#EAF3ED', '#186756')}
        ${pill(108, 300, 180, 'Working · computed locally', true, 'teal')}
        ${text(108, 354, 'Life Path 11 · Mulank 8', { size: 28, weight: 800, fill: '#172D35' })}
        ${text(108, 380, 'Life Path reduces full DOB (keeping 11/22/33); Mulank reduces birth day.', { size: 12, fill: '#285C49' })}
        ${text(88, 424, 'Subscriber preview', { size: 15, weight: 700 })}
        ${[
          ['Life Path', 'Included in preview'],
          ['Expression', 'Locked · view options'],
          ['Soul Urge', 'Locked · view options'],
          ['Personality', 'Locked · view options']
        ].map(([r, st], i) => {
          const y = 438 + i * 48;
          return rect(88, y, 724, 40, 8, '#FFFFFF', '#D9DDDA')
            + text(108, y + 25, r, { size: 13, weight: 700 })
            + btn(642, y + 5, 156, 30, st, false);
        }).join('')}
        ${btn(88, 642, 134, 38, 'Edit details', false)}
      `);

    case 'N3':
      return twoColShell(s, 'Included sections, proposed price, renewal terms, and checkout action.', `
        ${text(88, 270, 'Plus Monthly · Proposed ₹349 / month', { size: 20, weight: 700 })}
        ${text(88, 296, 'Includes Life Path interpretation, Expression, Soul Urge and Personality.', { size: 13, fill: '#475E65' })}
        ${kvRow(88, 336, 724, 'Proposed price', '₹349 / month (or ₹3,490 / year)')}
        ${kvRow(88, 370, 724, 'Renewal & cancellation', 'Monthly · cancel anytime; keeps paid period')}
        ${noticeBox(88, 396, 724, 42, 'Demo checkout. Pricing, renewal terms and web gateway await client approval.')}
        ${btn(88, 460, 160, 42, 'Subscribe · demo', true)}
        ${btn(260, 460, 146, 42, 'Compare plans', false)}
        ${btn(418, 460, 198, 42, 'Already subscribed? Sign in', false)}
        ${btn(628, 460, 144, 42, 'Back to preview', false)}
      `);

    case 'N4':
      return twoColShell(s, 'Pending, active, failed, and cancelled subscription purchase states.', `
        ${text(88, 272, 'Verification pending', { size: 20, weight: 700 })}
        ${noticeBox(88, 296, 724, 44, 'Demo web purchase · Pending gateway verification before unlocking N5.')}
        ${btn(88, 362, 200, 42, 'Check purchase status', true)}
        ${btn(300, 362, 180, 42, 'Open selected N5', false)}
        ${btn(492, 362, 130, 42, 'Preview', false)}
        ${line(88, 428, 812, 428)}
        ${text(88, 458, 'Preview other outcomes:', { size: 12.5, weight: 700, fill: '#475E65' })}
        ${btn(88, 476, 120, 36, 'Failure', false)} ${btn(220, 476, 120, 36, 'Cancel', false)}
      `);

    case 'N5':
      return twoColShell(s, 'Four unlocked Pythagorean sections guarded by active subscription check.', `
        ${text(88, 260, 'Priya · Pythagorean · Verified active subscription', { size: 12, fill: '#186756' })}
        ${text(88, 288, 'Full reading', { size: 18, weight: 700 })}
        ${tabBar(88, 304, ['Life Path', 'Expression', 'Soul Urge', 'Personality'], 0)}
        ${rect(88, 348, 724, 152, 10, '#EAF3ED', '#186756')}
        ${text(112, 378, 'Local number · demo interpretation', { size: 12.5, fill: '#285C49' })}
        ${text(112, 428, '11', { size: 38, weight: 800, fill: '#172D35' })}
        ${text(182, 424, 'Life Path · Master number reflection prompt', { size: 14, weight: 600 })}
        ${text(112, 472, 'Use this number as a prompt to reflect on your choices.', { size: 13, fill: '#2B2F45' })}
        ${btn(88, 524, 196, 40, 'Manage subscription (N6)', false)} ${btn(296, 524, 140, 40, 'Overview (N2)', false)}
      `);

    case 'N6':
      return twoColShell(s, 'Status, access-until date, cancel/resume confirmation, and expiry.', `
        ${text(88, 270, 'Web subscription', { size: 18, weight: 700 })}
        ${kvRow(88, 308, 724, 'Status', 'active')}
        ${kvRow(88, 342, 724, 'Plan', 'Plus Monthly (₹349 / month)')}
        ${kvRow(88, 376, 724, 'Sample access period', '1 Jan 2027')}
        ${noticeBox(88, 402, 724, 44, 'Cancel / Restore confirmation: Cancel stops auto-renewal; paid access remains until 1 Jan 2027.')}
        ${btn(88, 466, 156, 40, 'Cancel renewal', false)} ${btn(256, 466, 160, 40, 'Resume renewal', true)} ${btn(428, 466, 166, 40, 'Preview expiry', false)}
      `);

    case 'V1':
      return twoColShell(s, 'Add your own property or choose a saved/sample property before measuring.', `
        ${text(88, 266, 'Add or choose a property', { size: 18, weight: 700 })}
        ${fieldBox(88, 286, 350, 'Property name *', 'My Home / Office')}
        ${fieldBox(462, 286, 350, 'City / Location (optional)', 'Chennai')}
        ${btn(88, 352, 224, 40, 'Add property & continue →', true)}
        ${line(88, 412, 812, 412)}
        ${text(88, 438, 'Sample & saved properties', { size: 14, weight: 700 })}
        ${btn(88, 454, 232, 38, 'Garden residence · Chennai', true)} ${btn(332, 454, 224, 38, 'Courtyard home · Salem', false)}
        ${noticeBox(88, 508, 724, 42, 'Garden residence · selected', 'good')}
        ${btn(88, 566, 210, 40, 'Review measurements (V2)', true)}
      `);

    case 'V2':
      return twoColShell(s, 'Property type, dimensions, facing, main entrance, repeatable rooms, and Unknown guard.', `
        ${text(88, 260, 'Garden residence · Prefilled rectangular plot', { size: 14, weight: 700 })}
        ${fieldBox(88, 280, 232, 'Property type *', 'Residential ▾')}
        ${fieldBox(334, 280, 150, 'Plot width *', '30')}
        ${fieldBox(498, 280, 150, 'Plot depth *', '40')}
        ${fieldBox(662, 280, 150, 'Units *', 'feet ▾')}
        ${fieldBox(88, 348, 350, 'Building facing *', 'East ▾')}
        ${fieldBox(462, 348, 350, 'Main entrance *', 'East ▾')}
        ${text(88, 424, 'Rooms (Prefilled vs Entered in this session)', { size: 13.5, weight: 700 })}
        ${rect(88, 436, 724, 88, 8, '#FFFFFF', '#D9DDDA')}
        ${text(104, 454, 'Prefilled room · direction missing', { size: 11, fill: '#B94A2A' })}
        ${fieldBox(104, 464, 326, 'Room type', 'Kitchen ▾')}
        ${fieldBox(450, 464, 344, 'Room direction *', 'Unknown ▾')}
        ${btn(88, 534, 130, 34, '+ Add room', false)}
        ${noticeBox(88, 578, 724, 34, 'Validation: Unknown facing, entrance, or room direction blocks submit.', 'err')}
        ${btn(88, 622, 190, 40, 'Review assessment (V3)', true)} ${btn(290, 622, 108, 40, 'Back', false)}
      `);

    case 'V3':
      return twoColShell(s, 'Confirm property, measurements, permission scope, and retry state.', `
        ${text(88, 268, 'Garden residence', { size: 18, weight: 700 })}
        ${kvRow(88, 304, 724, 'Plot', '30 × 40 feet')}
        ${kvRow(88, 338, 724, 'Building facing', 'East')}
        ${kvRow(88, 372, 724, 'Kitchen', 'Southeast')}
        ${kvRow(88, 406, 724, 'Bedroom', 'Southwest')}
        ${text(88, 444, 'Server verifies property grant before sending only approved measurements to provider.', { size: 12.5, fill: '#475E65' })}
        ${btn(88, 472, 224, 42, 'Request demo assessment', true)} ${btn(324, 472, 168, 42, 'Edit measurements', false)}
        ${btn(504, 472, 214, 42, 'Preview provider unavailable', false)}
      `);

    case 'V4':
      return twoColShell(s, 'Illustrative room-grouped findings citing measured inputs & conventions.', `
        ${text(88, 266, 'Garden residence', { size: 18, weight: 700 })}
        ${noticeBox(88, 286, 724, 42, 'Illustrative assessment · RoxyAPI is a candidate. No live assessment has been requested.')}
        ${[
          ['Kitchen · Southeast (Fire)', 'Measured input: Southeast', 'Review how this kitchen in the Fire zone relates to the building’s east facing.'],
          ['Pooja Room · Northeast (Water / Space)', 'Measured input: Northeast', 'Review how this pooja room in the Water/Space zone relates to the east facing.']
        ].map(([hd, inp, desc], i) => {
          const y = 346 + i * 114;
          return rect(88, y, 724, 100, 10, '#FFFFFF', '#D9DDDA')
            + text(108, y + 26, hd, { size: 14, weight: 700 })
            + text(790, y + 26, inp, { size: 12, weight: 600, fill: '#186756', anchor: 'end' })
            + text(108, y + 54, desc, { size: 12.5, fill: '#2B2F45' })
            + text(108, y + 78, 'Source type: example practice convention (pending client sample review).', { size: 11.5, fill: '#6B7088' });
        }).join('')}
        ${btn(88, 590, 150, 40, 'Review inputs (V2)', false)} ${btn(250, 590, 160, 40, 'Change property (V1)', false)}
      `);
  }
  return '';
}

function renderDetailedMobile(m) {
  let inner = '';
  switch (m.file) {
    case 'm-h5-birth':
      inner = `
        ${text(24, 146, 'Birth details (H5)', { size: 19, weight: 700, fill: '#172D35' })}
        ${fieldBox(24, 172, 327, 'Display name *', 'Ananya R.')}
        ${fieldBox(24, 240, 327, 'Birth date *', '1995-08-01')}
        ${fieldBox(24, 308, 327, 'Local birth time *', '08:20 AM')}
        ${rect(24, 372, 18, 18, 4, '#FFFFFF', '#9AA0B4')} ${text(50, 386, 'Time unknown', { size: 12.5, weight: 600 })}
        ${fieldBox(24, 406, 327, 'Birthplace *', 'Chennai, Tamil Nadu, India')}
        ${noticeBox(24, 474, 327, 56, 'Data-use notice: confirm permission.')}
        ${btn(24, 596, 327, 44, 'Review details', true)}
        ${btn(24, 650, 327, 40, 'Back', false)}
      `;
      break;
    case 'm-h5-birth-ta':
      inner = `
        ${text(24, 146, 'பிறப்பு விவரங்கள் (H5)', { size: 17, weight: 700, fill: '#172D35' })}
        ${fieldBox(24, 172, 327, 'பெயர் *', 'அனன்யா')}
        ${fieldBox(24, 240, 327, 'பிறந்த தேதி *', '1995-08-01')}
        ${fieldBox(24, 308, 327, 'பிறந்த நேரம் *', '08:20')}
        ${rect(24, 372, 18, 18, 4, '#FFFFFF', '#9AA0B4')} ${text(50, 386, 'நேரம் தெரியவில்லை', { size: 12, weight: 600 })}
        ${fieldBox(24, 406, 327, 'பிறந்த இடம் *', 'சென்னை, தமிழ்நாடு, இந்தியா')}
        ${noticeBox(24, 474, 327, 62, 'Verify Tamil wrapping via HTML/CSS shot', 'err')}
        ${btn(24, 596, 327, 44, 'விவரங்களைப் பார்க்க', true)}
        ${btn(24, 650, 327, 40, 'பின்னால்', false)}
      `;
      break;
    case 'm-k2-review':
      inner = `
        ${text(24, 146, 'Review birth details (K2)', { size: 19, weight: 700, fill: '#172D35' })}
        ${kvRow(24, 184, 327, 'Name', 'Ananya R.')}
        ${kvRow(24, 218, 327, 'Birth date', '1995-08-01')}
        ${kvRow(24, 252, 327, 'Birth time', '08:20 AM')}
        ${kvRow(24, 286, 327, 'Place', 'Chennai, TN, IN')}
        ${kvRow(24, 320, 327, 'Time zone', 'Asia/Kolkata')}
        ${kvRow(24, 354, 327, 'Method', 'Parashari · Lahiri')}
        ${noticeBox(24, 384, 327, 52, 'Unknown time blocks Ascendant/houses.')}
        ${btn(24, 596, 327, 44, 'Generate demo chart', true)}
        ${btn(24, 650, 327, 40, 'Edit details', false)}
      `;
      break;
    case 'm-k4-planets':
      inner = `
        ${text(24, 146, 'Planets (K4)', { size: 19, weight: 700, fill: '#172D35' })}
        ${tabBar(24, 166, ['Chart', 'Planets', 'Dasha'], 1)}
        ${[['Sun', 'Sagittarius', 'Mula'], ['Moon', 'Taurus', 'Rohini'], ['Mars', 'Pisces', 'Revati'], ['Venus', 'Leo', 'Magha']].map(([p, sg, nk], i) => {
          const y = 216 + i * 96;
          return rect(24, y, 327, 84, 10, '#FFFFFF', '#D9DDDA')
            + text(40, y + 26, `${p} · ${sg}`, { size: 14, weight: 700 })
            + text(40, y + 50, `Nakshatra: ${nk}`, { size: 12.5, fill: '#475E65' })
            + text(40, y + 70, 'Labelled row replaces desktop table', { size: 11, fill: '#6B7088' });
        }).join('')}
      `;
      break;
    case 'm-h2-login':
      inner = `
        ${text(24, 146, 'Sign in (H2)', { size: 20, weight: 700, fill: '#172D35' })}
        ${text(24, 170, 'Enter your phone number or continue with Google', { size: 12, fill: '#6B7088' })}
        ${fieldBox(24, 194, 96, 'Code', 'IN +91 ▾')}
        ${fieldBox(132, 194, 219, 'Mobile number *', '9876543210')}
        ${btn(24, 266, 327, 44, 'Send OTP', true)}
        ${text(187, 338, '— OR —', { size: 12, weight: 700, fill: '#6B7088', anchor: 'middle' })}
        ${btn(24, 358, 327, 44, 'G · Continue with Google', false)}
        ${text(187, 428, '18+ & Terms of Service and Privacy Policy', { size: 11.5, fill: '#6B7088', anchor: 'middle' })}
        ${btn(24, 650, 327, 40, 'Close', false)}
      `;
      break;
    case 'm-mt1-matching':
      inner = `
        ${text(24, 146, 'Horoscope Matching (MT1)', { size: 18, weight: 700, fill: '#172D35' })}
        ${rect(24, 168, 327, 178, 10, '#F6F6F1', '#D9DDDA')}
        ${text(38, 192, 'Partner A (Boy / Person 1)', { size: 13.5, weight: 700 })}
        ${fieldBox(38, 204, 299, 'Name *', 'Ananya R.')}
        ${fieldBox(38, 258, 144, 'Birth date *', '1995-08-01')} ${fieldBox(193, 258, 144, 'Time', '08:20')}
        ${rect(24, 358, 327, 178, 10, '#F6F6F1', '#D9DDDA')}
        ${text(38, 382, 'Partner B (Girl / Person 2)', { size: 13.5, weight: 700 })}
        ${fieldBox(38, 394, 299, 'Name *', 'Kiran S.')}
        ${fieldBox(38, 448, 144, 'Birth date *', '1992-02-12')} ${fieldBox(193, 448, 144, 'Time', '12:10')}
        ${rect(24, 550, 18, 18, 4, '#FFFFFF', '#9AA0B4')} ${text(50, 564, 'Confirm pair, consent & purpose *', { size: 12, weight: 600 })}
        ${btn(24, 596, 327, 44, 'Submit', true)}
        ${btn(24, 650, 327, 40, 'Reset', false)}
      `;
      break;
    case 'm-mt3-pair':
      inner = `
        ${text(24, 146, 'Review pair (MT3)', { size: 19, weight: 700, fill: '#172D35' })}
        ${rect(24, 174, 327, 104, 10, '#F6F6F1', '#D9DDDA')}
        ${text(40, 200, 'Person A · Ananya R.', { size: 14, weight: 700 })}
        ${text(40, 222, '1995-08-01 · 08:20 · Chennai', { size: 12.5, fill: '#475E65' })}
        ${btn(40, 238, 92, 28, 'Change', false)}
        ${rect(24, 290, 327, 104, 10, '#F6F6F1', '#D9DDDA')}
        ${text(40, 316, 'Person B · Kiran S.', { size: 14, weight: 700 })}
        ${text(40, 338, '1992-02-12 · 12:10 · Madurai', { size: 12.5, fill: '#475E65' })}
        ${btn(40, 354, 92, 28, 'Change', false)}
        ${noticeBox(24, 412, 327, 54, 'Unknown-time block vs warn variants.')}
        ${rect(24, 486, 18, 18, 4, '#FFFFFF', '#9AA0B4')} ${text(50, 500, 'Confirm pair & purpose *', { size: 12.5, weight: 600 })}
        ${btn(24, 596, 327, 44, 'Generate demo match', true)}
      `;
      break;
    case 'm-mt5-factors':
      inner = `
        ${text(24, 146, 'Eight factors · 26/36 (MT5)', { size: 19, weight: 700, fill: '#172D35' })}
        ${[['Varna', 1, 1], ['Vashya', 2, 2], ['Tara', 3, 3], ['Yoni', 3, 4], ['Graha Maitri', 4, 5], ['Gana', 5, 6], ['Bhakoot', 0, 7], ['Nadi', 8, 8]].map(([nm, v, mx], i) => {
          const y = 176 + i * 52;
          return text(24, y + 14, nm, { size: 12.5, weight: 600 })
            + text(351, y + 14, `${v} / ${mx}`, { size: 12.5, weight: 700, anchor: 'end' })
            + rect(24, y + 22, 327, 10, 5, '#E6E8F0', 'none', 0)
            + (v > 0 ? rect(24, y + 22, Math.round((v / mx) * 327), 10, 5, '#186756', 'none', 0) : '');
        }).join('')}
        ${btn(24, 624, 327, 42, 'Change pair', false)}
      `;
      break;
    case 'm-s1-store':
      inner = `
        ${text(24, 146, 'Store collection (S1)', { size: 19, weight: 700, fill: '#172D35' })}
        ${tabBar(24, 166, ['All', 'Stationery', 'Art'], 0)}
        ${rect(24, 214, 327, 140, 10, '#FFFFFF', '#9AA0B4')}
        ${rect(38, 232, 60, 84, 8, '#E6ECE8', '#BAC7C5')}
        ${text(68, 282, '📓', { size: 24, anchor: 'middle' })}
        ${text(114, 264, 'Sky journal · ₹420', { size: 15, weight: 700 })}
        ${text(114, 288, 'Stationery · Sample product', { size: 12, fill: '#6B7088' })}
        ${rect(24, 370, 327, 140, 10, '#FFFFFF', '#9AA0B4')}
        ${rect(38, 388, 60, 84, 8, '#F4EFE4', '#D6B783')}
        <circle cx="68" cy="430" r="18" fill="none" stroke="#C48A0A" stroke-width="1.6"/>
        ${text(114, 420, 'Zodiac art print · ₹680', { size: 15, weight: 700 })}
        ${text(114, 444, 'Art prints · Sample product', { size: 12, fill: '#6B7088' })}
        ${btn(24, 616, 327, 42, 'Cart (1)', false)}
      `;
      break;
    case 'm-s4-delivery':
      inner = `
        ${text(24, 146, 'Delivery details (S4)', { size: 19, weight: 700, fill: '#172D35' })}
        ${fieldBox(24, 170, 327, 'Contact name *', 'Demo Customer')}
        ${fieldBox(24, 232, 327, 'Mobile number *', '9876543210')}
        ${fieldBox(24, 294, 327, 'Address line 1 *', '12 Sample Lane')}
        ${fieldBox(24, 356, 156, 'City *', 'Chennai')}
        ${fieldBox(195, 356, 156, 'PIN (60/62) *', '600001')}
        ${fieldBox(24, 418, 327, 'Delivery option *', 'Standard ₹40 ▾')}
        ${kvRow(24, 512, 327, 'Order total', '₹460')}
        ${btn(24, 596, 327, 44, 'Review checkout', true)}
        ${btn(24, 650, 327, 40, 'Back to cart', false)}
      `;
      break;
    case 'm-s7-order':
      inner = `
        ${text(24, 146, 'Order AW-1001 (S7)', { size: 19, weight: 700, fill: '#172D35' })}
        ${kvRow(24, 184, 327, 'Total · Status', '₹460 · Delivered')}
        ${kvRow(24, 218, 327, 'Tracking', 'DEMO · Delivered')}
        ${fieldBox(24, 250, 327, 'Cancel / return reason *', 'Wrong item ▾')}
        ${fieldBox(24, 320, 327, 'Selected items *', '☑ Sky journal (1)')}
        ${fieldBox(24, 390, 327, 'Note (optional)', 'Add reason…', true)}
        ${btn(24, 596, 327, 44, 'Submit return request', true)}
        ${btn(24, 650, 327, 40, 'Guest secure link / Support', false)}
      `;
      break;
    case 'm-n3-offer':
      inner = `
        ${text(24, 146, 'Subscription offer (N3)', { size: 19, weight: 700, fill: '#172D35' })}
        ${rect(24, 174, 327, 230, 12, '#ECF3EE', '#94AFA0')}
        ${text(42, 208, 'Plus Monthly', { size: 18, weight: 700 })}
        ${text(42, 246, '₹349 / month', { size: 28, weight: 800, fill: '#172D35' })}
        ${text(42, 284, '• Life Path interpretation', { size: 13 })}
        ${text(42, 308, '• Expression, Soul Urge & Personality', { size: 13 })}
        ${text(42, 332, '• Cancel anytime; keeps paid period', { size: 13 })}
        ${btn(24, 540, 327, 44, 'Subscribe · demo', true)}
        ${btn(24, 596, 327, 40, 'Already subscribed? Sign in', false)}
        ${btn(24, 646, 327, 40, 'Back to preview', false)}
      `;
      break;
    case 'm-v2-vasthu':
      inner = `
        ${text(24, 146, 'Measurements (V2)', { size: 19, weight: 700, fill: '#172D35' })}
        ${fieldBox(24, 170, 327, 'Property type *', 'Residential ▾')}
        ${fieldBox(24, 232, 156, 'Width *', '30')}
        ${fieldBox(195, 232, 156, 'Depth *', '40')}
        ${fieldBox(24, 294, 156, 'Facing *', 'East ▾')}
        ${fieldBox(195, 294, 156, 'Entrance *', 'East ▾')}
        ${rect(24, 362, 327, 118, 8, '#FFFFFF', '#D9DDDA')}
        ${text(40, 382, 'Prefilled room · direction missing', { size: 11, fill: '#B94A2A' })}
        ${fieldBox(40, 392, 295, 'Room 1 · Kitchen', 'Unknown ▾')}
        ${btn(24, 492, 130, 34, '+ Add room', false)}
        ${btn(24, 596, 327, 44, 'Review assessment', true)}
        ${btn(24, 650, 327, 40, 'Back', false)}
      `;
      break;
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 375 820" width="375" height="820" font-family="Segoe UI, Helvetica, Arial, sans-serif">
  <rect width="375" height="820" fill="#F4F5F8"/>
  ${rect(6, 6, 363, 766, 28, '#FFFFFF', '#2B2F45', 1.6)}
  ${text(26, 30, '9:41', { size: 12.5, weight: 600 })}
  ${rect(144, 12, 86, 20, 10, '#2B2F45', '#2B2F45')}
  ${rect(8, 44, 359, 46, 0, '#FFFEFB', '#E6E8F0')}
  ${text(24, 72, '✧ Astro Wisdom', { size: 14.5, weight: 700, fill: '#172D35' })}
  ${text(348, 72, '☰', { size: 16, fill: '#475E65', anchor: 'end' })}
  ${text(24, 114, `Mobile 375px · ${m.id}`, { size: 11, weight: 700, fill: '#186756' })}
  ${inner}
  ${pin(1, 346, 174)}
  ${pin(2, 346, 596)}
  ${rect(6, 778, 363, 36, 8, '#EEF1F4', '#CBD2DC')}
  ${text(18, 800, m.note.slice(0, 52) + (m.note.length > 52 ? '…' : ''), { size: 10.5, fill: '#475E65' })}
</svg>`;
}

function handoffDiagram(h) {
  const nodes = [
    ['1. Main site (H1 / S1)', 'Browse featured items', 'astro-wisdom.com', 80],
    ['2. Shop subdomain (S2–S4)', 'Cart, PIN check & server price', 'shop.<client-domain>', 370],
    ['3. Razorpay (S5)', 'Checkout & signature verify', 'api.razorpay.com', 660],
    ['4. Verified return (S6–S7)', 'Order status, tracking & returns', 'shop.<client-domain>', 950]
  ];
  const boxes = nodes.map(([t, sub, dom, x], i) =>
    rect(x, 260, 250, 170, 12, i === 2 ? '#FFF8E6' : '#FFFEFB', i === 2 ? '#D9A21E' : '#2B2F45', 1.5)
    + text(x + 20, 306, t, { size: 14.5, weight: 700, fill: '#172D35' })
    + text(x + 20, 336, sub, { size: 12, fill: '#475E65' })
    + pill(x + 20, 362, 160, dom, false)
    + (i < 3 ? `<path d="M${x + 254} 345 L${x + 286} 345" stroke="#E8590C" stroke-width="2.5" marker-end="url(#arr)"/>` : '')
  ).join('');

  const body = `
  <defs><marker id="arr" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0,0 L0,6 L7,3 z" fill="#E8590C"/></marker></defs>
  ${text(64, 150, h.title, { size: 28, weight: 700, fill: '#172D35' })}
  ${text(64, 180, h.note, { size: 14, fill: '#475E65' })}
  ${boxes}
  ${rect(80, 480, 1120, 96, 10, '#EAF3ED', '#186756')}
  ${text(104, 516, 'Idempotency & Reconciliation Contract', { size: 14, weight: 700, fill: '#186756' })}
  ${text(104, 542, 'Pending verification (S6) & webhook replay resolve to the same order ID; cart stays intact on failed/cancelled checkout.', { size: 13, fill: '#172D35' })}
  `;
  return browserFrame(h.id, body, ['main-to-shop', 'razorpay-handoff', 'pending-verify', 'paid-return'], [
    { n: 1, x: 80, y: 260 },
    { n: 2, x: 370, y: 260 },
    { n: 3, x: 660, y: 260 },
    { n: 4, x: 950, y: 260 }
  ]);
}

let count = 0;
for (const s of spec.screens) {
  const file = `b-${s.id.toLowerCase()}.svg`;
  fs.writeFileSync(path.join(outDir, file), browserFrame(s.id, renderDetailedDesktop(s), s.states, s.callouts), 'utf8');
  count++;
}
for (const m of spec.mobileDeltas) {
  fs.writeFileSync(path.join(outDir, `${m.file}.svg`), renderDetailedMobile(m), 'utf8');
  count++;
}
for (const h of spec.handoff) {
  fs.writeFileSync(path.join(outDir, `${h.file}.svg`), handoffDiagram(h), 'utf8');
  count++;
}
fs.writeFileSync(
  path.join(__dirname, 'spec-data.js'),
  `'use strict';\nwindow.BASE1_SPEC = ${JSON.stringify(spec)};\n`,
  'utf8'
);
console.log(`Generated ${count} detailed Base 1 wireframe SVGs in ${outDir}`);
