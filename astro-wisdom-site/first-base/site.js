'use strict';

const translatedTitles = {
  H1: 'ஆராய்க',
  H2: 'இணையக் கணக்கு',
  H3: 'என் சுயவிவரம்',
  H5: 'பிறப்பு விவரங்கள்',
  K1: 'ஜாதகம் அமைக்க',
  K2: 'பிறப்பு விவரங்களைச் சரிபார்க்க',
  K3: 'ஜாதகக் கட்டம்',
  K4: 'கிரகங்கள்',
  K5: 'தசா காலம்',
  MT1: 'முதல் நபரைத் தேர்வு செய்க',
  MT2: 'இரண்டாம் நபரைத் தேர்வு செய்க',
  MT3: 'இருவர் விவரங்கள்',
  MT4: 'பொருத்த முடிவு',
  MT5: 'எட்டு பொருத்தக் காரணிகள்',
  C1: 'கணிப்பான்கள்',
  C2: 'சூரிய ராசி',
  C3: 'வாழ்க்கைப் பாதை எண்',
  C4: 'ஜாதகக் கருவிகள்',
  S1: 'கடை',
  S2: 'பொருள் விவரங்கள்',
  S3: 'கூடை',
  S4: 'விநியோக விவரங்கள்',
  S5: 'மாதிரி கட்டணம்',
  S6: 'கட்டண நிலை',
  S7: 'ஆர்டர் விவரங்கள்',
  N1: 'எண் கணித விவரங்கள்',
  N2: 'இலவச முன்னோட்டம்',
  N3: 'சந்தா',
  N4: 'சந்தா நிலை',
  N5: 'முழு விளக்கம்',
  N6: 'சந்தா நிர்வாகம்',
  V1: 'சொத்தைத் தேர்வு செய்க',
  V2: 'அளவுகள்',
  V3: 'மதிப்பீட்டை உறுதிசெய்க',
  V4: 'மாதிரி மதிப்பீடு',
  wireframes: 'வயர்ஃப்ரேம்கள்'
};
pages.H1 = () => `<section class="hero"><img class="planet" src="assets/photos/nasa-saturn.jpg" alt=""><div class="hero-copy"><div class="eyebrow">Astro Wisdom / Base 1</div><h1>${t('Explore your sky.', 'உங்கள் வானத்தை ஆராயுங்கள்.')}</h1><p>${t('Start with a birth chart, compare two profiles, or explore the tools below.', 'ஜாதகம், பொருத்தம் மற்றும் கணிப்பான்களை இங்கே ஆராயுங்கள்.')}</p>${link('K1', t('Create a Kundli', 'ஜாதகம் அமைக்க'), 'btn herocta')}<small style="display:block;margin-top:10px;opacity:.88">Parashari · Lahiri · Free Guest Kundli — no sign-up required</small></div></section><div class="sectionhead"><h2>${t('Explore the tools', 'கருவிகளை ஆராய்க')}</h2><small>Six walkthroughs</small></div><div class="grid">${Object.entries(modules).map(([key, m]) => `<a class="module" href="#${m.start}"><span class="glyph" aria-hidden="true">${m.icon}</span><h3>${esc(t(m.title, m.ta))}</h3><p>${m.desc}</p><small>${key === 'C' ? 'Working · local tools' : key === 'V' ? 'Illustrative assessment' : 'Demo walkthrough'}</small></a>`).join('')}</div><div class="sectionhead"><h2>From the store</h2>${link('S1', 'Visit store', 'smallbtn')}</div><div class="products">${productCard(0)}${productCard(1)}</div><div class="actions">${act('shopCategory', 'Stationery', 'Stationery', 'smallbtn')}${act('shopCategory', 'Art prints', 'Art prints', 'smallbtn')}</div>`;
actions.shopCategory = v => {
  state.category = v;
  go('S1');
};
pages.H2 = () => `<h2>${esc(state.authStage === 2 ? 'Verify mobile OTP' : 'Sign in')}</h2>
  ${info('Demo account · Simulated in this browser tab. No message or OAuth request is sent.')}
  ${state.authStage === 1
    ? `${form('authStart', `<div class="fields">${choices('countryCode', 'Country', ['IN +91', 'US +1', 'SG +65', 'AE +971', 'UK +44'], state.profile.countryCode || 'IN +91')}${field('phone', 'Mobile number (10-digit)', state.profile.phone || '9876543210', 'tel', 'required pattern="[0-9]{10}" maxlength="10"')}</div>`, t('Send OTP', 'OTP அனுப்புக'), act('cancelAuth', 'Close'))}
       <div style="text-align:center;margin:10px 0;color:var(--muted);font-size:.85rem">OR</div>
       ${actionsRow(act('authGoogle', 'G · Continue with Google', '', 'smallbtn'))}
       <p><small>By continuing, you confirm you are 18+ and agree to the Terms of Service and Privacy Policy. First-time sign-in creates your account automatically.</small></p>`
    : form('authVerify', field('code', t('Demo verification code', 'மாதிரி சரிபார்ப்புக் குறியீடு'), '', 'text', 'required inputmode="numeric" maxlength="6" autocomplete="off"') + '<small>Enter the demo code <b>123456</b>.</small>', t('Verify and continue', 'சரிபார்த்து தொடர்க'), act('authResend', 'Send sample code again'))}
  `;
actions.authResend = () => toast('Demo OTP code: 123456');
function completeAuth() {
  state.signed = true;
  state.authStage = 1;
  if (state.saveAfter) saveProfile();
  const dest = state.authDest || 'H3';
  if (dest === 'N3' && isActive()) go('N5');else go(dest);
}
actions.authGoogle = () => {
  state.profile.email = state.profile.email || 'client@gmail.com';
  toast('Signed in with Google (demo)');
  completeAuth();
};
submitters.authStart = d => {
  state.profile.countryCode = d.countryCode || 'IN +91';
  state.profile.phone = d.phone;
  state.authStage = 2;
  refresh();
};
submitters.authVerify = d => {
  if (d.code !== '123456') {
    warn(t('Incorrect sample code. Enter 123456 to retry.', 'மாதிரி குறியீடு தவறு. 123456 ஐ உள்ளிடவும்.'));
    return;
  }
  completeAuth();
};
pages.H3 = () => `<h2>My profile</h2><p>${esc(state.profile.email || state.profile.phone || 'client@example.test')}</p>
  <h3>Profile details</h3>
  ${form('profileDetails', `<div class="fields">${field('fullName', 'Full name', state.profile.fullName || 'Demo Customer', 'text', 'required maxlength="60"')}${field('email', 'Email', state.profile.email || 'client@example.test', 'email', 'required')}${field('phone', 'Mobile number', state.profile.phone || '9876543210', 'tel', 'required pattern="[0-9]{10}" maxlength="10"')}${choices('gender', 'Gender (optional)', ['Prefer not to say', 'Female', 'Male', 'Other'], state.profile.gender || 'Prefer not to say')}${field('city', 'City', state.profile.city || '', 'text', 'placeholder="e.g. Chennai"')}</div>`, 'Save profile details')}
  <h3>Saved birth profiles</h3>${state.profiles.length ? state.profiles.map((p, i) => `<div class="line"><span>${esc(p.name)} · ${esc(p.date)}</span>${act('useProfile', 'Regenerate chart', i, 'smallbtn')}</div>`).join('') : `<p class="empty">No saved profiles yet. ${link('K1', 'Create a Kundli', 'link')}</p>`}<h3>Numerology subscription</h3>${row('Access', state.sub)}${link('N6', 'Manage subscription', 'smallbtn')}<h3>Store orders</h3>${state.orders.length ? state.orders.map(o => `<div class="line"><span>${esc(o.id)} · ${cash(o.total)}</span>${act('openOrder', o.status, o.id, 'smallbtn')}</div>`).join('') : `<p class="empty">No demo orders yet. ${link('S1', 'Visit store', 'link')}</p>`}${actionsRow(act('signOut', 'Sign out'))}`;
submitters.profileDetails = d => {
  Object.assign(state.profile, d);
  save();
  toast('Profile details saved');
  refresh();
};
actions.signOut = () => {
  state.signed = false;
  state.guestPair = false;
  state.saveAfter = false;
  go('H1');
};
function route() {
  const h = location.hash.slice(1);
  if (h.startsWith('order/')) {
    const id = h.slice(6);
    const order = state.orders.find(o => o.id === id);
    if (order) {
      state.orderId = id;
      go(order.status === 'paid' ? 'S7' : 'S6');
    } else {
      go('S1');
      toast('This demo order is unavailable in this session');
    }
    return;
  }
  render();
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-act]');
  if (b && !b.disabled) {
    e.preventDefault();
    actions[b.dataset.act]?.(b.dataset.value, b);
  }
});
document.addEventListener('submit', e => {
  const f = e.target.closest('form[data-form]');
  if (!f) return;
  e.preventDefault();
  submitters[f.dataset.form]?.(Object.fromEntries(new FormData(f)), f);
});
document.addEventListener('input', e => {
  const f = e.target.closest('form[data-form]');
  if (f) changes[f.dataset.form]?.(e.target, f);
});
document.querySelector('.skip').addEventListener('click', e => {
  e.preventDefault();
  main.focus();
  main.scrollIntoView();
});
window.addEventListener('hashchange', route);
route();
