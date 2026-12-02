'use strict';

const birthFields = () => state.birthOwner === 'K' ? state.birth : state.guestInputs[Number(state.birthOwner)];
const birthReturn = () => state.birthOwner === 'K' ? 'K1' : Number(state.birthOwner) === 0 ? 'MT1' : 'MT2';
pages.K1 = () => `<h2>Guest birth chart</h2><p>Explore a Parashari chart using Lahiri ayanamsa. Enter fictional birth details to preview the reading.</p>${state.birth.name ? info(describe(state.birth), true) : ''}${actionsRow(primary('birth', 'Enter birth details', 'K'), state.birth.date ? link('K2', 'Review details') : '')}${state.signed ? `<h3>Saved profiles</h3>${state.profiles.length ? state.profiles.map((p, i) => act('useProfile', p.name, i)).join('') : '<p class="empty">No saved birth profiles yet. Generate a chart and select Save birth profile.</p>'}` : ''}`;
actions.birth = v => {
  state.birthOwner = v;
  go('H5');
};
pages.H5 = () => {
  const b = birthFields();
  const gVal = b.gender || 'Prefer not to say';
  return `<div class="line" style="border:0;padding:0;margin-bottom:8px"><strong>${state.birthOwner === 'K' ? 'New Kundli' : `Guest matching · Person ${Number(state.birthOwner) + 1}`}</strong>${state.birthOwner === 'K' ? (state.signed && state.profiles.length ? link('K1', 'Saved Kundli →', 'smallbtn') : act('savedKundli', 'Saved Kundli →', '', 'smallbtn')) : ''}</div>` + form('birth', `<label>${t('Display name', 'பெயர்')}<input name="name" type="text" value="${esc(b.name)}" required maxlength="60" placeholder="Full name"></label><div style="margin-bottom:12px"><span class="field-lbl">${t('Gender (optional)', 'பாலினம் (விருப்பம்)')}</span><div class="seg-pills">${['Male', 'Female', 'Prefer not to say'].map(g => act('birthGender', g === 'Male' ? '♂ Male' : g === 'Female' ? '♀ Female' : 'Prefer not to say', g, gVal === g ? 'seg-pill on' : 'seg-pill')).join('')}</div></div><div class="fields">${field('date', t('Birth date', 'பிறந்த தேதி'), b.date, 'date', `required max="${today()}"`)}${field('time', t('Local birth time (optional)', 'பிறந்த நேரம்'), b.time, 'time', b.unknown ? 'disabled' : '')}</div><label class="check"><input type="checkbox" name="unknown" ${b.unknown ? 'checked' : ''}>${t('Time unknown', 'நேரம் தெரியவில்லை')}</label><small style="display:block;margin:-4px 0 12px">Exact birth time fixes the Lagna — it sharpens every placement in your chart.</small>${b.unknown ? info('Ascendant and house placement require a birth time. Moon-only fallback awaits client decision.') : ''}<label for="birthplace">${t('Birthplace', 'பிறந்த இடம்')}</label><div class="input-clear"><input id="birthplace" name="place" list="places" required value="${esc(b.place)}" placeholder="${t('Type Salem to compare two places', 'சேலம் எனத் தேடவும்')}"><button type="button" data-act="clearBirthPlace" class="clear-btn" aria-label="${t('Clear birthplace', 'பிறந்த இடத்தை அழிக்க')}" ${b.place ? '' : 'hidden'}>×</button></div><datalist id="places">${Object.keys(places).map(p => `<option value="${p}"></option>`).join('')}</datalist><small>${t('Select a city, region and country from the sample places.', 'நகரம், மாநிலம் மற்றும் நாட்டை பட்டியலிலிருந்து தேர்ந்தெடுக்கவும்.')}</small>${info('Data-use notice: confirm permission before entering another person’s birth details.')}<div class="validation" aria-live="polite"></div>`, t('Review details', 'விவரங்களைப் பார்க்க'), backLink(birthReturn()));
};
actions.birthGender = v => {
  const b = birthFields();
  b.gender = v;
  refresh();
};
actions.clearBirthPlace = (_, button) => {
  const input = button.form.elements.place;
  input.value = '';
  input.dispatchEvent(new Event('input', { bubbles: true }));
  input.focus();
};
actions.savedKundli = () => {
  if (state.signed) go('K1');
  else needAccount('K1', 'H5');
};
changes.birth = (el, f) => {
  const b = birthFields();
  const wasUnknown = Boolean(b.unknown);
  Object.assign(b, {
    name: f.name.value,
    date: f.date.value,
    time: f.time.value,
    unknown: f.unknown.checked,
    place: f.place.value
  });
  f.time.disabled = b.unknown;
  f.time.required = !b.unknown;
  if (b.unknown) f.time.value = b.time = '';
  save();
  if (el.name === 'place') {
    f.querySelector('.clear-btn').hidden = !b.place;
    f.querySelector('.validation').textContent = '';
  }
  if (wasUnknown !== b.unknown) refresh();
};
submitters.birth = (data, f) => {
  const b = birthFields();
  if (!places[data.place]) {
    f.querySelector('.validation').textContent = t('Choose a listed city with its region and country.', 'பட்டியலில் இருந்து மாநிலம் மற்றும் நாட்டுடன் பிறந்த நகரத்தைத் தேர்ந்தெடுக்கவும்.');
    return;
  }
  Object.assign(b, data, {
    unknown: !!data.unknown || !data.time,
    time: (data.unknown || !data.time) ? '' : data.time,
    zone: places[data.place]
  });
  if (state.birthOwner === 'K') go('K2');else if (state.birthOwner === '0' && !state.guestInputs[1].name) {
    state.birthOwner = '1';
    go('H5');
  } else go('MT3');
};
pages.K2 = () => `<h2>${esc(state.birth.name)}</h2>${row('Birth date', state.birth.date)}${row('Birth time', state.birth.time || 'Unknown')}${row('Place', state.birth.place)}${row('Time zone', state.birth.zone)}${row('Method', 'Vedic · Parashari · Lahiri')}${state.birth.unknown ? info('Ascendant and house placement require a birth time. Edit the profile to continue.') : ''}${actionsRow(act('gen', 'Generate demo chart', '', 'btn', state.birth.unknown), act('birth', 'Edit details', 'K'))}<details><summary>Preview recovery states</summary>${actionsRow(act('kError', 'Provider timeout', 'timeout'), act('kError', 'Guest limit reached', 'limit'))}</details>`;
actions.gen = () => simulate('K3', 'Sample chart ready');
actions.kError = v => warn(v === 'limit' ? 'Demo daily limit reached. Try again tomorrow. For this walkthrough use Generate demo chart to reset.' : 'Demo provider timed out. Your inputs are retained. Select Generate demo chart to retry.');
const chartTabs = () => `
  <div class="kundli-head">
    <div class="line" style="border:0;padding:0;margin:0">
      <div><h2>${esc(state.birth.name || 'Guest')}'s Kundli</h2><small>${esc(state.birth.date || '—')} · ${esc(state.birth.time || 'Unknown time')} · ${esc(state.birth.place || '—')} · Parashari · Lahiri</small></div>
      <div class="chips">${act('kundliPdf', 'Download PDF', '', 'smallbtn')}${act('kundliShare', 'Share', '', 'smallbtn')}</div>
    </div>
  </div>
  <nav class="tabs" aria-label="Kundli sections">
    ${act('k3Tab', 'Basic', 'basic', screen === 'K3' && state.k3View === 'basic' ? 'on' : '')}
    ${act('k3Tab', 'Chart', 'chart', screen === 'K3' && state.k3View !== 'basic' ? 'on' : '')}
    ${link('K4', 'Planets', screen === 'K4' ? 'on' : '')}
    ${link('K5', 'Dasha', screen === 'K5' ? 'on' : '')}
  </nav>
  ${info(t('Demo result · Fixed example, independent of the entered birth details.', 'மாதிரி முடிவு · உள்ளிடப்பட்ட பிறப்பு விவரங்களிலிருந்து கணக்கிடப்படப்படவில்லை.'))}`;
actions.kundliPdf = () => toast('Demo PDF export · Full Kundli report preview');
actions.kundliShare = () => toast('Demo share link copied · valid in this session');
actions.k3Tab = v => {
  state.k3View = v;
  go('K3');
};
function chartSvg(style, div) {
  const lbl = div === 'D9' ? 'D9 Navamsha' : 'D1 Lagna';
  if (style === 'South Indian') {
    return `<svg class="chart" viewBox="0 0 220 220" role="img" aria-label="Sample South Indian ${lbl} chart. Gemini ascendant, Taurus Moon, Rohini Nakshatra."><rect x="1" y="1" width="218" height="218" rx="4" fill="#f3eee1" stroke="#9a7f52"/><path d="M55 1V219M110 1V55M110 165V219M165 1V219M1 55H219M1 110H55M165 110H219M1 165H219" fill="none" stroke="#9a7f52"/><g fill="#35464a" font-size="11" text-anchor="middle"><text x="28" y="34">Ma</text><text x="82" y="34">Ve</text><text x="138" y="34">Mo</text><text x="192" y="34" font-weight="700">Asc</text><text x="192" y="142">Su</text><text x="110" y="114" font-size="12" fill="#755128">South ${div}</text></g></svg>`;
  }
  return `<svg class="chart" viewBox="0 0 220 220" role="img" aria-label="Sample North Indian ${lbl} chart. Gemini ascendant, Taurus Moon, Rohini Nakshatra."><rect x="1" y="1" width="218" height="218" rx="4" fill="#f3eee1" stroke="#9a7f52"/><path d="M1 1L219 219M219 1L1 219M110 1L219 110L110 219L1 110Z" fill="none" stroke="#9a7f52"/><g fill="#35464a" font-size="14" text-anchor="middle"><text x="110" y="66">Asc</text><text x="52" y="35">Mo</text><text x="42" y="116">Ve</text><text x="110" y="170">Su</text><text x="180" y="116">Ma</text><text x="110" y="114" font-size="11" fill="#755128">${div}</text></g></svg>`;
}
actions.chartStyle = v => {
  state.chartStyle = v;
  refresh();
};
actions.chartDiv = v => {
  state.chartDivision = v;
  refresh();
};
function basicSummaryView() {
  const b = state.birth;
  const coords = placeCoords[b.place] || '13.0827° N · 80.2707° E';
  return `${state.shortcut ? info('Requested value · ' + esc(state.shortcut), true) : ''}<div class="basic-grid">
    <div class="box"><h3>Birth Details</h3>
      ${row('Name', b.name || 'Sample')}
      ${row('Gender', b.gender || 'Prefer not to say')}
      ${row('Date of birth', b.date || '—')}
      ${row('Time of birth', b.time || 'Unknown')}
      ${row('Place', b.place || '—')}
      ${row('Latitude · Longitude', coords)}
      ${row('Timezone', b.zone || 'Asia/Kolkata')}
    </div>
    <div class="box"><h3>Panchang</h3>
      ${row('Tithi', 'Krishna Dashami')}
      ${row('Karana · Yoga', 'Vanij · Brahma')}
      ${row('Nakshatra', 'Rohini (Moon)')}
      ${row('Ascendant', 'Gemini (Mercury)')}
      ${row('Sunrise · Sunset', '06:12 · 18:27')}
    </div>
  </div>
  <div class="box"><h3>Avakhada Details</h3>
    <div class="avakhada-grid">
      <div><small>Varna</small><strong>Vaishya</strong></div>
      <div><small>Vashya</small><strong>Nara</strong></div>
      <div><small>Yoni</small><strong>Ashva</strong></div>
      <div><small>Gan</small><strong>Rakshasa</strong></div>
      <div><small>Nadi</small><strong>Adhya</strong></div>
      <div><small>Sign (Rashi)</small><strong>Taurus</strong></div>
      <div><small>Sign Lord</small><strong>Venus</strong></div>
      <div><small>Charan</small><strong>2</strong></div>
      <div><small>Tatva</small><strong>Earth</strong></div>
      <div><small>Name Alphabet</small><strong>Va</strong></div>
      <div><small>Paya</small><strong>Copper</strong></div>
      <div><small>Yunja</small><strong>Antya</strong></div>
    </div>
  </div>`;
}
pages.K3 = () => chartTabs() + (state.k3View === 'basic'
  ? basicSummaryView() + actionsRow(primary('saveBirth', 'Save birth profile'), act('k3Tab', 'Open D1 Chart', 'chart'), act('birth', 'Edit birth details', 'K'))
  : `<div class="line" style="border:0;padding:0"><h2>${esc(state.chartDivision || 'D1')} Chart</h2><div class="chips">${['D1', 'D9'].map(dv => act('chartDiv', dv === 'D1' ? 'D1 Lagna' : 'D9 Navamsha', dv, (state.chartDivision || 'D1') === dv ? 'btn' : 'smallbtn')).join('')}${['North Indian', 'South Indian'].map(st => act('chartStyle', st, st, state.chartStyle === st ? 'btn' : 'smallbtn')).join('')}</div></div>${chartSvg(state.chartStyle, state.chartDivision || 'D1')}${state.shortcut ? info('Requested value · ' + esc(state.shortcut), true) : ''}${row('Ascendant', 'Gemini')}${row('Moon sign', 'Taurus')}${row('Nakshatra', 'Rohini')}${actionsRow(primary('saveBirth', 'Save birth profile'), act('birth', 'Edit birth details', 'K'))}`);
pages.K4 = () => chartTabs() + `<h2>Planet positions</h2>${[
  ['Sun', 'Sagittarius', '14°22\'', 'H7', 'Mula', 'Direct'],
  ['Moon', 'Taurus', '08°45\'', 'H12', 'Rohini', 'Direct'],
  ['Mars', 'Pisces', '21°10\'', 'H10', 'Revati', 'Direct'],
  ['Venus', 'Leo', '03°54\'', 'H3', 'Magha', 'Direct'],
  ['Saturn (R)', 'Aquarius', '18°11\'', 'H9', 'Shatabhisha', 'Retrograde (Vakri)']
].map(([p, s, deg, h, nk, mot]) => `<details><summary>${p} · ${s} · ${deg} · ${h}</summary><p>Nakshatra: ${nk} · Motion: ${mot}</p></details>`).join('')}`;
let k5Unavailable = false;
pages.K5 = () => chartTabs() + `<h2>Vimshottari periods</h2>${k5Unavailable ? info('Timeline temporarily unavailable. Your chart remains available. ' + link('K3', 'Open Chart', 'link') + ' ' + act('k5retry', 'Retry', '', 'link')) : [
  ['Moon', '2016–2026', ['Moon–Mars (2023–2024)', 'Moon–Rahu (2024–2025)', 'Moon–Jupiter (2025–2026)']],
  ['Mars (Active)', '2026–2033', ['Mars–Mars (2026–2027)', 'Mars–Rahu (2027–2028)', 'Mars–Jupiter (2028–2029)']],
  ['Rahu', '2033–2051', ['Rahu–Rahu (2033–2036)', 'Rahu–Jupiter (2036–2038)']]
].map(([a, b, subs]) => `<details><summary>${a} · ${b}</summary><p>Antardasha sub-periods:</p><ul>${subs.map(sub => `<li>${sub}</li>`).join('')}</ul></details>`).join('')}${actionsRow(act('k5fail', 'Preview unavailable timeline'), link('K3', 'Return to chart'))}`;
actions.k5fail = () => {
  k5Unavailable = true;
  refresh();
};
actions.k5retry = () => {
  k5Unavailable = false;
  refresh();
};
function saveProfile() {
  const b = {
    ...state.birth
  };
  const i = state.profiles.findIndex(p => p.name === b.name && p.date === b.date && p.place === b.place);
  if (i < 0) state.profiles.push(b);else state.profiles[i] = b;
  state.saveAfter = false;
}
actions.saveBirth = () => {
  if (!state.signed) {
    state.saveAfter = true;
    needAccount('H3', 'K3');
  } else {
    saveProfile();
    go('H3');
  }
};
actions.useProfile = v => {
  state.birth = {
    ...state.profiles[Number(v)]
  };
  go('K2');
};
function partnerPanel(i) {
  const p = state.pairInputs[i] || {};
  const label = i === 0 ? 'Partner A (Boy / Person 1)' : 'Partner B (Girl / Person 2)';
  return `<div class="box">
    <h3 style="margin-top:0">${label}</h3>
    ${field('name' + i, 'Name', p.name || '', 'text', 'required maxlength="60" placeholder="Full name"')}
    ${field('date' + i, 'Date of birth', p.date || '', 'date', `required max="${today()}"`)}
    ${field('time' + i, 'Time of birth', p.time || '', 'time', '')}
    <label>Place of birth<input name="place${i}" list="places" required value="${esc(p.place || '')}" placeholder="City, State, Country"></label>
  </div>`;
}
pages.MT1 = () => {
  const p0 = state.pairInputs[0] || {}, p1 = state.pairInputs[1] || {};
  const incomplete = (p0.date && !p0.time) || (p1.date && !p1.time);
  return `<p>Enter both partners’ birth details. The planned calculation uses the team’s matching guidance together with the Prokerala API. This demo shows a fixed Ashta Kuta score.</p>
  ${form('match', `<div class="pair">${partnerPanel(0)}${partnerPanel(1)}</div>
  <datalist id="places">${Object.keys(places).map(p => `<option value="${p}"></option>`).join('')}</datalist>
  ${info('The proposed service will send the permitted birth details to Prokerala. Confirm permission from both individuals.')}
  ${incomplete ? info(state.mtUnknownMode === 'warn' ? 'Birth time missing: warning variant allows Moon-sign comparison only.' : 'Birth time missing: block variant requires birth time for both partners.') : ''}
  <label class="check"><input type="checkbox" name="consent" required>Confirm pair details, consent, and matching purpose</label>`, 'Submit', act('resetPair', 'Reset'))}
  <details><summary>Unknown-time &amp; API error states</summary>${actionsRow(act('mtUnknown', 'Unknown time: Block', 'block', state.mtUnknownMode === 'block' ? 'btn' : 'smallbtn'), act('mtUnknown', 'Unknown time: Warn', 'warn', state.mtUnknownMode === 'warn' ? 'btn' : 'smallbtn'), act('matchError', 'Preview API timeout', '', 'smallbtn'))}</details>`;
};
pages.MT2 = pages.MT1;
changes.match = (el, f) => {
  const d = Object.fromEntries(new FormData(f));
  [0, 1].forEach(i => {
    Object.assign(state.pairInputs[i], {
      name: d['name' + i] || '',
      date: d['date' + i] || '',
      time: d['time' + i] || '',
      place: d['place' + i] || ''
    });
  });
  save();
};
actions.resetPair = () => {
  state.guestPair = false;
  state.pairInputs = [{ name: '', date: '', time: '', place: '' }, { name: '', date: '', time: '', place: '' }];
  refresh();
};
actions.replacePerson = v => {
  go('MT1');
};
pages.MT3 = () => {
  const incomplete = [person(0), person(1)].some(p => !p?.time);
  return `<div class="pair">${[0, 1].map(i => `<div class="box"><h3>Person ${i ? 'B' : 'A'}</h3><p>${describe(person(i))}</p>${act('replacePerson', 'Change', i, 'smallbtn')}</div>`).join('')}</div><p>Proposed method: Ashta Kuta (or Tamil 10-Porutham, pending client decision). The planned calculation uses the entered birth details, the team’s matching guidance and the Prokerala API.</p>${info('Data-use notice: matching uses sensitive birth details; obtain consent from both individuals before submission.')}${incomplete ? info(state.mtUnknownMode === 'warn' ? 'Birth time missing: warning variant allows Moon-sign comparison only (pending client decision).' : 'Birth time missing: enter the missing time to continue.') : ''}${form('reviewMatch', `<label class="check"><input type="checkbox" required>Confirm sample pair, permission, and matching purpose</label>`, 'Generate demo match')}<details><summary>Unknown-time &amp; error states</summary>${actionsRow(act('mtUnknown', 'Unknown time: Block', 'block', state.mtUnknownMode === 'block' ? 'btn' : 'smallbtn'), act('mtUnknown', 'Unknown time: Warn', 'warn', state.mtUnknownMode === 'warn' ? 'btn' : 'smallbtn'), act('matchError', 'Preview timeout', '', 'smallbtn'))}</details>`;
};
actions.mtUnknown = v => {
  state.mtUnknownMode = v;
  refresh();
};
submitters.reviewMatch = () => {
  if ([person(0), person(1)].some(p => !p?.time) && state.mtUnknownMode !== 'warn') {
    warn('Add both birth times or select the warning variant to continue.');
    return;
  }
  simulate('MT4');
};
submitters.match = d => {
  [0, 1].forEach(i => {
    Object.assign(state.pairInputs[i], {
      name: d['name' + i] || '',
      date: d['date' + i] || '',
      time: d['time' + i] || '',
      place: d['place' + i] || ''
    });
  });
  if (!places[state.pairInputs[0].place] || !places[state.pairInputs[1].place]) {
    warn('Select a listed city with its region and country for both partners.');
    return;
  }
  const hasTimes = state.pairInputs[0].time && state.pairInputs[1].time;
  if (hasTimes || state.mtUnknownMode === 'warn') simulate('MT4');
  else warn('Enter birth time for both partners (or switch to Unknown time: Warn).');
};
actions.matchError = () => warn('Sample provider timeout. Your pair is retained for retry.');
const factors = [['Varna', 1, 1, 'Temperament'], ['Vashya', 2, 2, 'Mutual influence'], ['Tara', 3, 3, 'Birth-star pattern'], ['Yoni', 3, 4, 'Instinctive compatibility'], ['Graha Maitri', 4, 5, 'Planetary affinity'], ['Gana', 5, 6, 'Disposition'], ['Bhakoot', 0, 7, 'Moon-sign relationship'], ['Nadi', 8, 8, 'Constitution']];
pages.MT4 = () => `<h2>${esc(person(0).name)} &amp; ${esc(person(1).name)}</h2><div class="pair"><div class="box"><strong>${esc(person(0).name)}</strong><br><small>Taurus · Rohini · Mangal dosha: none</small></div><div class="box"><strong>${esc(person(1).name)}</strong><br><small>Libra · Swati · Mangal dosha: none</small></div></div><div class="result">Ashta Kuta · Demo result<strong class="big">26 / 36</strong>Open the eight factors to explore this fixed example. The team’s calculation rules are pending approval.</div><div class="tagrow">${tag('Sample Mangal dosha finding · none')}${tag('Tamil 10-Porutham · pending decision', 'pending')}</div>${actionsRow(link('MT5', 'Read eight factors', 'btn'), link('MT3', 'Change pair'))}`;
pages.MT5 = () => `<h2>Demo result · Eight factors (26/36)</h2>${factors.map(([n, v, max, desc]) => `<details><summary>${n} · ${v}/${max}</summary><p>${desc}. This sample contributes ${v} of ${max} available points.</p></details>`).join('')}${actionsRow(link('MT3', 'Change pair'), link('MT4', 'Summary'))}`;
function quickCard(kind) {
  const solar = kind === 'solar';
  const value = state[kind + 'Date'] ?? state.calcDate;
  const result = solar ? sunSign(value) : lifePath(value);
  return `<section class="box"><h2>${solar ? 'Sun sign' : 'Life Path'}</h2><form data-form="inlineCalc"><input type="hidden" name="kind" value="${kind}">${field('date', t('Birth date', 'பிறந்த தேதி'), value, 'date', `required max="${today()}"`)}<button type="submit" class="smallbtn">Calculate</button><small>${solar ? 'Western tropical calendar estimate' : 'Retains master numbers 11, 22 and 33'}</small><output aria-live="polite">${esc(result ?? '—')}</output></form>${act('openCalc', solar ? 'Sun sign details' : 'Life Path details', kind, 'link')}</section>`;
}
pages.C1 = () => `<p>Instant local calculators plus direct shortcuts to Vedic chart, Numerology, and Matching tools.</p><div class="calc-cards">${quickCard('solar')}${quickCard('life')}</div><h3 class="shortcuts">Birth-chart, Numerology &amp; Matching calculators</h3>${pages.C4()}<details><summary>Phase 2 calculators (planned)</summary><p>Shani Sade Sati, Kaal Sarp Dosh, standalone Mangal Dosha, Transit Chart, Moon Phase, Atmakaraka &amp; Darakaraka, Ishta Devata, Ayanamsa, Lo Shu Grid, Lucky Vehicle Number, and Name / FLAMES Compatibility.</p></details>${link('C4', 'Open all calculators', 'smallbtn')}`;
function updateQuickCalculator(f) {
  const kind = f.elements.kind.value;
  const input = f.elements.date;
  const value = input.value;
  state[kind + 'Date'] = value;
  state.calcDate = value;
  f.querySelector('output').textContent = input.validity.valid ? (kind === 'solar' ? sunSign(value) : lifePath(value)) ?? '—' : '—';
  save();
}
changes.inlineCalc = (e, f) => updateQuickCalculator(f);
submitters.inlineCalc = (d, f) => updateQuickCalculator(f);
actions.openCalc = kind => {
  state.calcDate = state[kind + 'Date'] ?? state.calcDate;
  go(kind === 'solar' ? 'C2' : 'C3');
};
function calcPage(sun) {
  const v = sun ? sunSign(state.calcDate) : lifePath(state.calcDate);
  return form('calc', field('date', t('Birth date', 'பிறந்த தேதி'), state.calcDate, 'date', `required max="${today()}"`), 'Calculate') + (v ? `<div class="result">${sun ? 'Western tropical calendar estimate' : 'Life Path · master numbers 11, 22, 33'}<strong class="big">${esc(v)}</strong></div>` : '<p class="empty">Enter a valid birth date for your result.</p>') + `<small>${sun ? 'This date-based estimate can differ from an exact calculation near a sign boundary.' : 'Reduce the birth-date digits, retaining 11, 22 and 33.'}</small>${actionsRow(...(sun ? [link('C3', 'Life Path')] : [act('fromLife', 'Explore full Numerology')]), link('C4', 'Chart shortcuts'))}`;
}
pages.C2 = () => calcPage(true);
pages.C3 = () => calcPage(false);
submitters.calc = d => {
  state.calcDate = d.date;
  refresh();
};
changes.calc = e => {
  state.calcDate = e.value;
  save();
  if (e.validity.valid) refresh();
};
actions.fromLife = () => {
  state.numDate = state.calcDate;
  go('N1');
};
pages.C4 = () => `<p>Continue with tools that use birth time, place, name spelling, or a second profile.</p>${actionsRow(...['Moon sign / Rashi', 'Ascendant (Rising)', 'Nakshatra', 'Dasha', 'Birth / Natal Chart', 'Full Numerology', 'Love match'].map(x => act('shortcut', x, x)))}`;
actions.shortcut = v => {
  if (v === 'Love match') {
    state.guestPair = false;
    go('MT1');
  } else if (v === 'Full Numerology') {
    if (state.calcDate) state.numDate = state.calcDate;
    go('N1');
  } else {
    state.shortcut = v;
    state.k3View = (v === 'Moon sign / Rashi' || v === 'Nakshatra') ? 'basic' : 'chart';
    if (state.calcDate) state.birth.date = state.calcDate;
    go('K1');
  }
};
