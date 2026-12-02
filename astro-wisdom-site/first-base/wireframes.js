'use strict';

let wfFilter = 'all';
let wfItems = [];
let wfIndex = 0;

const reviewJourneys = [
  ['K', 'Kundli', 'Start a guest Kundli → enter birth details → review → explore chart, planets and Dasha. Sign in to save the profile.'],
  ['MT', 'Matching', 'Enter both partners → see the match summary → explore eight factors. Reopen the pair to review or edit.'],
  ['C', 'Calculator', 'Choose Sun sign or Life Path → calculate → view details, or follow a shortcut to another module.'],
  ['S', 'Stores', 'Browse products → product details → cart → delivery → Razorpay demo → payment status → order and tracking.'],
  ['N', 'Numerology', 'Enter reading details → free preview → subscription offer → purchase status → full reading. Manage the plan from your account.'],
  ['V', 'Vasthu', 'Sign in → choose a property → review measurements → confirm → view the sample assessment.']
];

const frameResults = {
  K3: 'Demo result · Fixed birth chart',
  K4: 'Demo result · Sample planet positions',
  K5: 'Demo result · Sample Dasha periods',
  MT4: 'Demo result · Fixed match score',
  MT5: 'Demo result · Sample factor scores',
  C2: 'Working · Sun sign calculated locally',
  C3: 'Working · Life Path calculated locally',
  S6: 'Demo result · Simulated payment status',
  S7: 'Demo result · Sample order and tracking',
  N2: 'Working · Life Path and Mulank calculated locally',
  N4: 'Demo result · Simulated subscription status',
  N5: 'Demo interpretations · Life Path number calculated locally',
  V4: 'Demo result · Illustrative room findings'
};

function getWfDataset() {
  const spec = window.BASE1_SPEC || { screens: [], mobileDeltas: [], handoff: [] };
  const desktop = spec.screens.map(s => ({
    key: `d-${s.id}`,
    id: s.id,
    group: s.module,
    kind: 'desktop',
    title: `${s.id} · ${s.title}`,
    src: `wf/base1/b-${s.id.toLowerCase()}.svg`,
    fields: s.fields || [],
    states: s.states || [],
    callouts: s.callouts || [],
    note: ''
  }));
  const mobile = (spec.mobileDeltas || []).map(m => ({
    key: `m-${m.file}`,
    id: m.id,
    group: 'Mobile',
    kind: 'mobile',
    title: `${m.id} · ${m.title}`,
    src: `wf/base1/${m.file}.svg`,
    fields: [],
    states: [],
    callouts: [],
    note: m.note || ''
  }));
  const handoff = (spec.handoff || []).map(h => ({
    key: `h-${h.file}`,
    id: 'S1',
    group: 'Handoff',
    kind: 'handoff',
    title: h.title,
    src: `wf/base1/${h.file}.svg`,
    fields: [],
    states: ['main-to-shop', 'razorpay-handoff', 'pending-verify', 'paid-return'],
    callouts: [],
    note: h.note || ''
  }));
  return { spec, desktop, mobile, handoff };
}

function filteredWfItems() {
  const { desktop, mobile, handoff } = getWfDataset();
  if (wfFilter === 'all') return desktop;
  if (wfFilter === 'Mobile') return mobile;
  if (wfFilter === 'Handoff') return handoff;
  return desktop.filter(x => x.group === wfFilter);
}

function findSwapTarget(item) {
  const { desktop, mobile } = getWfDataset();
  if (!item) return null;
  if (item.kind === 'desktop') return mobile.find(m => m.id === item.id) || null;
  if (item.kind === 'mobile') return desktop.find(d => d.id === item.id) || null;
  return null;
}

function ensureWfDialog() {
  let dlg = document.getElementById('wfLb');
  if (dlg) return dlg;
  dlg = document.createElement('dialog');
  dlg.id = 'wfLb';
  dlg.className = 'lb';
  dlg.innerHTML = `
    <button type="button" class="x" data-act="wfClose" aria-label="Close">×</button>
    <a id="wfDlgLive" class="lb-live" href="#H1">▶ ${t('Live design', 'நேரடித் திரை')}</a>
    <button type="button" id="wfDlgSwap" class="lb-swap" data-act="wfSwap" hidden></button>
    <button type="button" class="nv prev" data-act="wfPrev" aria-label="Previous">‹</button>
    <img id="wfDlgImg" alt="">
    <button type="button" class="nv next" data-act="wfNext" aria-label="Next">›</button>
    <div id="wfDlgCap" class="cap"></div>
  `;
  dlg.addEventListener('click', e => {
    if (e.target === dlg) dlg.close();
  });
  dlg.querySelector('#wfDlgLive').addEventListener('click', () => dlg.close());
  let x0 = null;
  dlg.addEventListener('pointerdown', e => { x0 = e.clientX; });
  dlg.addEventListener('pointerup', e => {
    if (x0 === null) return;
    const d = e.clientX - x0;
    x0 = null;
    if (Math.abs(d) > 60) (d < 0 ? actions.wfNext : actions.wfPrev)();
  });
  document.body.appendChild(dlg);
  return dlg;
}

function renderWfDialog() {
  const dlg = ensureWfDialog();
  const item = wfItems[wfIndex];
  if (!item) return;
  const img = dlg.querySelector('#wfDlgImg');
  img.src = item.src;
  img.alt = item.title;
  dlg.querySelector('#wfDlgCap').textContent = `${wfIndex + 1} / ${wfItems.length} · ${item.title}`;
  dlg.querySelector('#wfDlgLive').href = `#${item.id}`;
  const swapBtn = dlg.querySelector('#wfDlgSwap');
  const swapTarget = findSwapTarget(item);
  if (swapTarget) {
    swapBtn.hidden = false;
    swapBtn.textContent = item.kind === 'desktop' ? '📱 Mobile view' : '🖥 Web view';
  } else {
    swapBtn.hidden = true;
  }
}

pages.wireframes = () => {
  const { desktop, mobile, handoff } = getWfDataset();
  wfItems = filteredWfItems();
  const groups = ['Shared', ...reviewJourneys.map(([, groupName]) => groupName)];
  const counts = Object.fromEntries(groups.map(m => [m, desktop.filter(x => x.group === m).length]));
  // MT2 opens the same two-partner form as MT1. Pricing has a live page only.
  const distinctFrames = desktop.filter(item => item.id !== 'MT2');
  const sharedCount = distinctFrames.filter(item => item.group === 'Shared').length + 1;
  const cards = reviewJourneys.map(([key, groupName, flow]) => {
    const module = modules[key];
    const title = t(module.title, module.ta);
    const count = distinctFrames.filter(item => item.group === groupName).length;
    return `<article class="journey-card">
      <div class="journey-heading"><h2>${esc(title)}</h2><small>${count} screens</small></div>
      <p>${esc(flow)}</p>
      <a class="btn" href="#${module.start}" aria-label="Walk through ${esc(title)}">Walk through <span aria-hidden="true">→</span></a>
    </article>`;
  }).join('');

  const filterChips = [
    ['all', `All desktop frames (${desktop.length})`],
    ...groups.map(m => [m, `${m} (${counts[m]})`]),
    ['Mobile', `Mobile deltas (${mobile.length})`],
    ['Handoff', `Store handoff (${handoff.length})`]
  ].map(([k, label]) => act('wfFilter', label, k, wfFilter === k ? 'btn' : 'smallbtn')).join('');

  return `
    <div class="crumb">${link('H1', t('Explore', 'ஆராய்க'), '')} / ${t('Wireframes', 'வயர்ஃப்ரேம்கள்')}</div>
    <div class="sectionhead" style="margin-top:8px">
      <div>
        <h1 class="title">${t('Base 1 walkthroughs', 'அடிப்படை 1 வழிகாட்டிகள்')}</h1>
        <p>Review ${reviewJourneys.length} modules across ${distinctFrames.length + 1} distinct screens, including ${sharedCount} shared screens. Phone and desktop use the same flows.</p>
      </div>
    </div>
    <section class="journeys" aria-label="Module walkthroughs">${cards}</section>
    <p class="shared-screens"><strong>Shared screens</strong> · Home, Sign in, My profile, Birth details and ${link('pricing', 'Pricing', 'link')}.</p>
    <h2>Screen reference</h2>
    <p>Inspect individual frames and mobile layouts below. MT1 and MT2 show the same partner form.</p>
    <div class="wf-filters" role="group" aria-label="Wireframe filter">${filterChips}</div>
    <div class="wf-grid ${wfFilter === 'Mobile' ? 'is-mobile' : ''}">
      ${wfItems.map((item, idx) => `
        <article class="wf-card">
          <button type="button" class="wf-thumb" data-act="wfOpen" data-value="${idx}" aria-label="Enlarge ${esc(item.title)}">
            <img src="${esc(item.src)}" alt="${esc(item.title)}" loading="lazy">
          </button>
          <div class="wf-meta">
            <div class="line" style="border:0;padding:0">
              <strong>${esc(item.title)}</strong>
              <a class="link" href="#${esc(item.id)}">Live screen →</a>
            </div>
            ${item.fields.length ? `<small>${item.fields.length} field(s): ${item.fields.map(f => esc(f.name)).join(', ')}</small>` : ''}
            ${item.states.length ? `<div class="wf-states">${item.states.map(s => `<span class="wf-state">${esc(s)}</span>`).join('')}</div>` : ''}
            ${frameResults[item.id] ? `<div>${tag(frameResults[item.id])}</div>` : ''}
            ${item.kind !== 'handoff' ? decisionNote(item.id) : ''}
            ${item.callouts.length
              ? `<ol class="wf-callouts">${item.callouts.map(c => `<li value="${c.n}">${esc(c.text)}</li>`).join('')}</ol>`
              : (item.note ? `<p class="muted" style="margin:6px 0 0;font-size:13.5px">${esc(item.note)}</p>` : '')}
          </div>
        </article>
      `).join('')}
    </div>
  `;
};

actions.wfFilter = v => {
  wfFilter = v || 'all';
  refresh();
};

actions.wfOpen = v => {
  wfItems = filteredWfItems();
  wfIndex = Math.max(0, Math.min(wfItems.length - 1, Number(v) || 0));
  const dlg = ensureWfDialog();
  renderWfDialog();
  if (!dlg.open) dlg.showModal();
};

actions.wfSwap = () => {
  const target = findSwapTarget(wfItems[wfIndex]);
  if (!target) return;
  wfFilter = target.kind === 'mobile' ? 'Mobile' : 'all';
  refresh();
  wfItems = filteredWfItems();
  wfIndex = Math.max(0, wfItems.findIndex(x => x.key === target.key));
  renderWfDialog();
};

actions.wfClose = () => {
  document.getElementById('wfLb')?.close();
};

actions.wfPrev = () => {
  if (!wfItems.length) return;
  wfIndex = (wfIndex - 1 + wfItems.length) % wfItems.length;
  renderWfDialog();
};

actions.wfNext = () => {
  if (!wfItems.length) return;
  wfIndex = (wfIndex + 1) % wfItems.length;
  renderWfDialog();
};

document.addEventListener('keydown', e => {
  const dlg = document.getElementById('wfLb');
  if (!dlg || !dlg.open) return;
  if (e.key === 'ArrowLeft') actions.wfPrev();
  if (e.key === 'ArrowRight') actions.wfNext();
});
