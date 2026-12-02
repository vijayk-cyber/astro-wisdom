'use strict';

const subscriptionPlans = {
  monthly: { title: 'Plus Monthly', price: 349, months: 1, renewal: 'Monthly' },
  annual: { title: 'Plus Annual', price: 3490, months: 12, renewal: 'Yearly' }
};

function selectedSubscriptionPlan() {
  return subscriptionPlans[state.selectedPlan] || subscriptionPlans.monthly;
}

function planAmount(plan) {
  return cash(plan.price) + (plan.months === 1 ? ' / month' : ' / year');
}

function activateSubscription(id) {
  const plan = subscriptionPlans[id];
  const start = new Date();
  const lastDay = new Date(Date.UTC(start.getUTCFullYear(), start.getUTCMonth() + plan.months + 1, 0));
  lastDay.setUTCDate(Math.min(start.getUTCDate(), lastDay.getUTCDate()));
  state.accessUntil = lastDay.toLocaleDateString('en-IN', {
    day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC'
  });
  state.sub = 'active';
  state.activePlan = id;
}

function paidPlanCard(id) {
  const plan = subscriptionPlans[id];
  const active = state.signed && isActive();
  const current = active && (state.activePlan || 'monthly') === id;
  const term = plan.months === 1 ? t('month', 'மாதம்') : t('year', 'ஆண்டு');
  const button = active
    ? link('N6', t('Manage subscription', 'சந்தாவை நிர்வகிக்க'), 'btn2')
    : primary('choosePlan', plan.months === 1 ? t('Choose monthly', 'மாதத் திட்டம்') : t('Choose annual', 'ஆண்டுத் திட்டம்'), id);
  return `<article class="plan-card${id === 'monthly' ? ' featured-plan' : ''}">
    <h2>${esc(plan.title)}</h2>
    <p class="plan-price">${cash(plan.price)} <small>/ ${term}</small></p>
    <p>${plan.months === 1 ? t('One month of full Numerology readings.', 'ஒரு மாதத்திற்கு முழு எண் கணித விளக்கங்கள்.') : t('The same four reading sections for one year.', 'ஒரு ஆண்டிற்கு அதே நான்கு விளக்கப் பகுதிகள்.')}</p>
    <ul><li>Life Path interpretation</li><li>Expression, Soul Urge and Personality</li>
      <li>${id === 'annual' ? '₹698 less than twelve monthly payments' : 'Manage monthly renewal from your account'}</li></ul>
    ${current ? tag(t('Current plan','தற்போதைய திட்டம்'),'local') : ''}<div class="plan-action">${button}</div></article>`;
}

pages.pricing = () => `
  <div class="crumb">${link('H1', t('Explore', 'ஆராய்க'), '')} / ${t('Pricing', 'கட்டணத் திட்டங்கள்')}</div>
  <section class="price-intro">${tag(t('Proposed pricing','முன்மொழியப்பட்ட கட்டணம்'),'pending')}
    <h1 class="title">${t('Subscription plans','சந்தா திட்டங்கள்')}</h1>
    <p>${t('Explore the free tools or unlock all four Numerology reading sections with Plus.', 'இலவசக் கருவிகளைப் பயன்படுத்துங்கள் அல்லது Plus மூலம் நான்கு எண் கணிதப் பகுதிகளையும் திறக்கலாம்.')}</p>
  </section>
  <div class="plans-grid">
    <article class="plan-card"><h2>${t('Free', 'இலவசம்')}</h2>
      <p class="plan-price">₹0</p><p>Start with the date-based tools and sample chart.</p>
      <ul><li>Guest Kundli walkthrough</li><li>Sun sign and Life Path calculators</li><li>Free Numerology preview</li></ul>
      <div class="plan-action">${link('N1', t('Explore free preview', 'இலவச முன்னோட்டம்'), 'btn2')}</div></article>
    ${paidPlanCard('monthly')}${paidPlanCard('annual')}
  </div>
  ${info(t('Demo checkout. Prices, billing terms and the subscription gateway are pending client approval. No charge is made.', 'மாதிரி கட்டணம். விலை, புதுப்பித்தல் விதிகள் மற்றும் கட்டணச் சேவைக்கு வாடிக்கையாளரின் ஒப்புதல் தேவை. பணம் வசூலிக்கப்படாது.'))}`;

actions.choosePlan = id => {
  if (!Object.hasOwn(subscriptionPlans, id)) return;
  if (state.signed && isActive()) { go('N6'); return; }
  state.selectedPlan = id;
  if (state.signed) go('N3');
  else needAccount('N3', 'pricing');
};

function productCard(i) {
  const p = products[i];
  return `<button class="product" type="button" data-act="product" data-value="${i}"><img src="${p.img}" alt=""><span><small>${p.category}</small><h3>${p.name}</h3><p>${cash(p.price)} · Sample product</p></span></button>`;
}
function cartCount() {
  return state.cart.reduce((n, x) => n + x.qty, 0);
}
function cartTotal() {
  return state.cart.reduce((n, x) => n + (products[x.i].price + (x.extra || 0)) * x.qty, 0);
}
function cartTools() {
  return actionsRow(link('H1', 'Main site'), link('S3', `Cart (${cartCount()})`), link('H3', 'Track order'));
}
pages.S1 = () => `<h2>The Astro Wisdom collection</h2><p>Preview of the proposed shop subdomain. All products and prices are examples.</p>${cartTools()}<div class="tabs">${['All', 'Stationery', 'Art prints', 'Accessories'].map(c => act('category', c, c, state.category === c ? 'btn' : 'smallbtn')).join('')}</div><div class="products">${products.map((p, i) => state.category === 'All' || state.category === p.category ? productCard(i) : '').join('')}</div>${state.category === 'Accessories' ? info('No products in this category. Choose another category.') : ''}`;
actions.category = v => {
  state.category = v;
  refresh();
};
pages.S2 = () => {
  const p = products[state.product];
  const pinValid = /^(60|62)\d{4}$/.test(state.pinCheck || '');
  return `<img class="detailimg" src="${p.img}" alt="Illustration for ${p.name}"><h2>${p.name}</h2><p>${p.desc}</p>${row('Sample unit price', cash(p.price))}${form('addCart', choices('variant', 'Variant', p.options, state.variant || p.options[0]) + field('qty', 'Quantity', state.s2Qty || 1, 'number', 'required min="1" max="5"') + `<p>${state.variant === p.options[1] ? 'Sold out · Choose the other variant.' : 'In stock · Ships in 24–48 hrs · Sample delivery in 3–5 days.'}</p>`, 'Add to cart', link('S1', 'Collection'))}<details><summary>Check delivery &amp; COD by PIN code</summary>${form('pinCheck', field('pin', '6-digit PIN code (demo 60xxxx/62xxxx rule)', state.pinCheck || '', 'text', 'required pattern="[0-9]{6}" maxlength="6"'), 'Check PIN')}${state.pinCheck ? info(pinValid ? 'Serviceable (demo): Standard 3–5 days · Express 1–2 days · COD pending merchant policy.' : 'Outside illustrative demo area (60xxxx / 62xxxx).', pinValid) : ''}</details>`;
};
changes.addCart = (e, f) => {
  if (e.name === 'qty') {
    state.s2Qty = Math.min(5, Math.max(1, Number(e.value) || 1));
    save();
  }
  if (e.name === 'variant') {
    state.s2Qty = Math.min(5, Math.max(1, Number(f.qty.value) || 1));
    state.variant = e.value;
    refresh();
  }
};
submitters.pinCheck = d => {
  state.pinCheck = d.pin.trim();
  refresh();
};
submitters.addCart = d => {
  const i = state.product;
  if (d.variant === products[i].options[1]) {
    warn('This variant is sold out. Select an available variant.');
    return;
  }
  const l = state.cart.find(x => x.i === i && x.variant === d.variant);
  if (l && l.qty + Number(d.qty) > 5) {
    warn('Only five sample units are available per variant.');
    return;
  }
  if (l) l.qty += Number(d.qty);else state.cart.push({
    i,
    variant: d.variant,
    qty: Number(d.qty)
  });
  state.s2Qty = 1;
  state.retryOrder = false;
  state.cartChange = false;
  go('S3');
};
pages.S3 = () => state.cart.length ? `<h2>${cartCount()} item${cartCount() === 1 ? '' : 's'}</h2>${state.cart.map((x, j) => `<div class="box"><h3>${products[x.i].name}</h3><p>${esc(x.variant)} · ${cash(products[x.i].price + (x.extra || 0))} each</p>${actionsRow(act('qty', '−', j + ':-1', 'smallbtn', x.qty === 1), `<b>${x.qty}</b>`, act('qty', '+', j + ':1', 'smallbtn', x.qty >= 5), act('remove', 'Remove', j, 'smallbtn'))}</div>`).join('')}${row('Subtotal', cash(cartTotal()))}${state.cartChange ? info('Demo price or stock changed. Check the updated basket. ' + act('acceptCart', 'Accept changes', '', 'smallbtn')) : ''}${actionsRow(act('ship', 'Continue to delivery', '', 'btn', state.cartChange), link('S1', 'Continue shopping'))}<details><summary>Preview stock and price change</summary>${act('cartChange', 'Apply sample update')}</details>` : `<div class="empty">Your cart is empty.</div>${actionsRow(link('S1', 'Browse collection', 'btn'))}`;
actions.qty = v => {
  const [i, n] = v.split(':').map(Number);
  state.cart[i].qty = Math.min(5, Math.max(1, state.cart[i].qty + n));
  refresh();
};
actions.remove = v => {
  state.cart.splice(Number(v), 1);
  refresh();
};
actions.cartChange = () => {
  state.cart[0].extra = 20;
  state.cart[0].qty = 1;
  state.cartChange = true;
  refresh();
};
actions.acceptCart = () => {
  state.cartChange = false;
  refresh();
};
actions.ship = () => {
  if (!state.cartChange) go('S4');
};
pages.S4 = () => form('delivery', `<h2>Delivery details</h2><p>Use the fictional address below. Illustrative demo serviceability rule: PIN codes starting with 60 or 62 (not the final merchant zone).</p><div class="fields">${field('name', 'Contact name', state.ship.name ?? 'Demo Customer', 'text', 'required')}${field('phone', 'Mobile number', state.ship.phone ?? '9876543210', 'tel', 'required pattern="[0-9]{10}" maxlength="10"')}${field('email', 'Order email', state.ship.email ?? 'guest@example.test', 'email', 'required')}${field('address', 'Address line 1', state.ship.address ?? '12 Sample Lane', 'text', 'required')}${field('address2', 'Landmark / Line 2 (optional)', state.ship.address2 ?? '', 'text')}${field('city', 'City', state.ship.city ?? 'Chennai', 'text', 'required')}${field('state', 'State', state.ship.state ?? 'Tamil Nadu', 'text', 'required')}${field('pin', 'Postcode', state.ship.pin ?? '600001', 'text', 'required pattern="[0-9]{6}" maxlength="6"')}</div>${choices('service', 'Delivery option', ['Standard delivery', 'Express delivery'], state.ship.service || 'Standard delivery')}${field('invoice', 'Invoice name (optional)', state.ship.invoice || '')}${row('Items', cash(cartTotal()))}${row('Delivery', cash(freight()))}${row('Order total', cash(cartTotal() + freight()))}<small>COD and GST invoice fields await merchant policy.</small>`, t('Review checkout', 'கட்டணத்தைப் பார்க்க'), backLink('S3'));
function freight() {
  return state.ship.service === 'Express delivery' ? 75 : 40;
}
changes.delivery = (e, f) => {
  state.ship = Object.fromEntries(new FormData(f));
  save();
  if (e.name === 'service') refresh();
};
submitters.delivery = d => {
  state.ship = d;
  if (!/^(60|62)\d{4}$/.test(d.pin)) {
    warn('Outside the illustrative demo delivery area (60xxxx / 62xxxx). Edit the postcode to continue.');
    return;
  }
  go('S5');
};
function currentOrder() {
  return state.orders.find(o => o.id === state.orderId);
}
pages.S5 = () => `<h2>Razorpay handoff</h2>${info('Demo checkout · No payment details or money are collected.')} ${row('Deliver to', state.ship.address || 'Demo address')}${row('Total', cash(cartTotal() + freight()))}<p>Choose a payment outcome to review the return to the shop.</p>${actionsRow(primary('pay', 'Simulate payment', 'paid'), act('pay', 'Pending verification', 'pending'), act('pay', 'Failure', 'failed'), act('pay', 'Cancel', 'cancelled'), backLink('S4'))}`;
actions.pay = v => {
  if (!state.cart.length) return;
  let o = currentOrder();
  if (!state.retryOrder || !o || o.status === 'paid') {
    o = {
      id: 'AW-' + (1001 + state.orders.length),
      items: structuredClone(state.cart),
      total: cartTotal() + freight(),
      ship: {
        ...state.ship
      },
      after: '',
      delivery: 'Processing'
    };
    state.orders.push(o);
    state.orderId = o.id;
  } else {
    Object.assign(o, {
      items: structuredClone(state.cart),
      total: cartTotal() + freight(),
      ship: {
        ...state.ship
      }
    });
  }
  state.retryOrder = false;
  o.status = v;
  if (v === 'paid' || v === 'pending') state.cart = [];
  go('S6');
};
const paymentText = {
  paid: ['Paid', 'செலுத்தப்பட்டது'],
  pending: ['Verifying payment', 'கட்டணம் சரிபார்க்கப்படுகிறது'],
  failed: ['Payment failed', 'கட்டணம் தோல்வியடைந்தது'],
  cancelled: ['Payment cancelled', 'கட்டணம் ரத்து செய்யப்பட்டது']
};
pages.S6 = () => {
  const o = currentOrder();
  return `<h2>${t(...paymentText[o.status])}</h2>${info(t('Demo payment result', 'மாதிரி கட்டண முடிவு'), o.status === 'paid')}${row('Order reference', o.id)}${row('Amount', cash(o.total))}${actionsRow(o.status === 'pending' ? primary('checkPayment', 'Check status') : o.status === 'paid' ? link('S7', 'View order', 'btn') : primary('retryPayment', 'Retry checkout'), link('S1', 'Store home'))}`;
};
actions.checkPayment = () => {
  const o = currentOrder();
  if (o.status === 'pending') {
    o.status = 'paid';
  }
  refresh();
};
actions.retryPayment = () => {
  state.retryOrder = true;
  go('S4');
};
actions.openOrder = id => {
  state.orderId = id;
  go(currentOrder().status === 'paid' ? 'S7' : 'S6');
};
pages.S7 = () => {
  const o = currentOrder();
  if (o.status !== 'paid') return link('S6', 'Check payment');
  const reasons = o.delivery === 'Processing'
    ? ['Ordered by mistake', 'Delivery taking too long', 'Change delivery address']
    : ['Damaged item', 'Wrong item received', 'Quality not as expected'];
  const addr = [o.ship.address, o.ship.address2, o.ship.city, o.ship.state, o.ship.pin].filter(Boolean).join(', ');
  return `<h2>${esc(o.id)}</h2>${tag('Demo order · guest secure link')}<p>Guest order lookup is simulated in this browser tab.</p>${o.items.map(x => row(`${products[x.i].name} · ${x.variant}`, x.qty + ' units')).join('')}${row('Total', cash(o.total))}${row('Contact', o.ship.phone || o.ship.email || 'Demo Customer')}${row('Deliver to', addr)}${row('Fulfilment', o.delivery)}${row('Tracking', o.delivery === 'Delivered' ? 'DEMO · Delivered' : 'Tracking appears after dispatch')}${row('Invoice', o.ship.invoice || 'Sample receipt')}${o.after ? info(esc(o.after), true) : ''}${!o.after ? form('afterSales', `<h3>${o.delivery === 'Processing' ? 'Request cancellation' : 'Request return'}</h3>${choices('reason', 'Cancel / return reason', reasons, reasons[0])}${o.items.map((x, idx) => `<label class="check"><input type="checkbox" name="item${idx}" checked>${esc(products[x.i].name)} · ${esc(x.variant)} (${x.qty})</label>`).join('')}<label>Additional note (optional)<textarea name="note" maxlength="500" placeholder="Condition or refund preference…"></textarea></label>`, o.delivery === 'Processing' ? 'Submit cancellation' : 'Submit return', act('after', 'Preview ineligible request', 'Outside the sample policy window. Contact shop support.')) : ''}${['Cancellation requested', 'Return requested'].some(p => (o.after || '').startsWith(p)) ? act('after', 'Review refund status', 'Refund pending · original payment route') : (o.after || '').startsWith('Refund pending') ? act('after', 'Check refund', 'Refund completed') : ''}<details><summary>Order scenarios and support</summary><p>Demo support · Reference ${o.id} when contacting the merchant.</p>${actionsRow(act('delivered', 'Preview delivered order'), act('lookup', 'Copy demo order link'))}</details>${actionsRow(link('H1', 'Return to Astro Wisdom'))}`;
};
submitters.afterSales = (d, f) => {
  const o = currentOrder();
  const anyItem = o.items.some((_, idx) => f.querySelector(`input[name="item${idx}"]`)?.checked);
  if (!anyItem) {
    warn('Select at least one item for your cancellation or return request.');
    return;
  }
  const kind = o.delivery === 'Processing' ? 'Cancellation requested' : 'Return requested';
  o.after = `${kind} (${d.reason})`;
  refresh();
};
actions.after = v => {
  currentOrder().after = v;
  refresh();
};
actions.delivered = () => {
  const o = currentOrder();
  o.delivery = 'Delivered';
  o.after = '';
  refresh();
};
actions.lookup = async () => {
  const url = new URL(location.href);
  url.hash = 'order/' + state.orderId;
  try {
    await navigator.clipboard.writeText(url.href);
    toast('Demo order link copied · valid in this tab session');
  } catch {
    warn('Demo order link: ' + url.href);
  }
};
pages.N1 = () => form('numbers', `<h2>Pythagorean reading</h2><div class="tagrow">${tag('Method: Pythagorean', 'local')}${tag('Chaldean · Phase 2 decision', 'pending')}</div>${field('name', t('Name as written', 'பெயர்'), state.numName, 'text', 'required')}${field('spelling', t('Confirmed spelling for calculation', 'கணக்கீட்டிற்கான பெயர்'), state.numSpelling, 'text', 'required')}<small>For Tamil or Hindi names, review the spelling used for the example reading.</small>${field('date', t('Birth date', 'பிறந்த தேதி'), state.numDate || state.calcDate, 'date', `required max="${today()}"`)}`, t('See free preview', 'இலவச முன்னோட்டம்'));
changes.numbers = (e, f) => {
  const d = Object.fromEntries(new FormData(f));
  Object.assign(state, {
    numName: d.name,
    numSpelling: d.spelling,
    numDate: d.date
  });
  save();
};
submitters.numbers = d => {
  Object.assign(state, {
    numName: d.name,
    numSpelling: d.spelling,
    numDate: d.date
  });
  go('N2');
};
pages.N2 = () => `<h2>${esc(state.numName)} · Numerology preview</h2><div class="result">${tag(t('Working · computed locally', 'உலாவியில் கணக்கிடப்பட்டது'), 'local')}<strong class="big">Life Path ${lifePath(state.numDate)} · Mulank ${mulank(state.numDate)}</strong>Life Path reduces your full birth date (keeping 11, 22, 33). Mulank reduces your birth day.</div><h3>${isActive() ? 'Subscriber sections' : 'Subscriber preview'}</h3>${readings.map((r, i) => `<div class="line"><span>${r}</span>${act('unlock', isActive() ? 'Read section' : 'Locked · view options', i, 'smallbtn')}</div>`).join('')}${actionsRow(link('N1', 'Edit details'))}`;
actions.unlock = v => {
  state.reading = Number(v);
  if (!state.signed) needAccount('N3', 'N2');else go(isActive() ? 'N5' : 'N3');
};
pages.N3 = () => {
  const plan = selectedSubscriptionPlan();
  return `<h2>${plan.title}</h2><p>Includes Life Path interpretation, Expression, Soul Urge and Personality.</p>
    ${row('Proposed price', planAmount(plan))}
    ${row('Renewal', plan.renewal)}
    ${info('Demo checkout. Pricing, renewal terms and the web gateway await client approval.')}
    ${actionsRow(primary('subscribe', 'Subscribe · demo', 'pending'), link('pricing', 'Compare plans'), act('restore', 'Already subscribed?'), state.numDate ? link('N2', 'Back to preview') : '')}`;
};
actions.subscribe = v => {
  state.subPayment = v;
  go('N4');
};
actions.restore = () => {
  if (!isActive()) activateSubscription(state.activePlan || 'monthly');
  state.subPayment = 'active';
  go(state.numDate ? 'N5' : 'N1');
  toast('Demo returning-subscriber access restored');
};
pages.N4 = () => `<h2>${t(...({
  active: ['Access active', 'அணுகல் செயலில் உள்ளது'],
  pending: ['Verification pending', 'சரிபார்ப்பு நிலுவையில் உள்ளது'],
  failed: ['Purchase failed', 'கட்டணம் தோல்வியடைந்தது'],
  cancelled: ['Purchase cancelled', 'கட்டணம் ரத்து செய்யப்பட்டது']
}[state.subPayment] || ['Purchase status', 'கட்டண நிலை']))}</h2>${info('Demo web purchase · No charge is made.')}${actionsRow(state.subPayment === 'active' ? link(state.numDate ? 'N5' : 'N1', state.numDate ? 'Open selected section' : 'Start your reading', 'btn') : state.subPayment === 'pending' ? primary('subStatus', 'Check purchase status', 'active') : link('N3', 'Try again', 'btn'), link(state.numDate ? 'N2' : 'pricing', state.numDate ? 'Preview' : 'View pricing'))}${state.subPayment === 'pending' ? `<details><summary>Preview other outcomes</summary>${act('subStatus', 'Failure', 'failed')} ${act('subStatus', 'Cancel', 'cancelled')}</details>` : ''}`;
actions.subStatus = v => {
  state.subPayment = v;
  if (v === 'active' && !isActive()) activateSubscription(state.selectedPlan || 'monthly');
  refresh();
};
pages.N5 = () => {
  const i = state.reading,
    result = [lifePath(state.numDate), 5, 2, 7][i];
  return `<small>${esc(state.numSpelling)} · Pythagorean</small><h2>Full reading</h2><div class="tabs">${readings.map((r, j) => act('section', r, j, i === j ? 'btn' : 'smallbtn')).join('')}</div><div class="result">${i ? 'Demo value and interpretation' : 'Local number · demo interpretation'}<strong class="big">${result}</strong>${readings[i]}</div><p>${['Use this number as a prompt to reflect on your choices.', 'This example explores flexibility in expression.', 'This example reflects on cooperation and connection.', 'This example reflects on a reserved first impression.'][i]}</p>${actionsRow(link('N6', 'Manage subscription'), link('N2', 'Overview'))}`;
};
actions.section = v => {
  state.reading = Number(v);
  refresh();
};
pages.N6 = () => `<h2>Web subscription</h2>${row('Status', state.sub)}${row('Plan', isActive() ? subscriptionPlans[state.activePlan || 'monthly'].title : 'Free')}${row('Sample access period', isActive() ? state.accessUntil || 'Current demo period' : 'No current access')}${link('pricing','View pricing','smallbtn')}${state.n6Confirm === 'cancel' ? info(`Confirm cancellation? Auto-renewal stops, and paid access continues until ${esc(state.accessUntil || 'period end')}. ` + actionsRow(primary('subManage', 'Confirm cancel renewal', 'ending'), act('n6CancelPrompt', 'Keep renewal', ''))) : state.n6Confirm === 'resume' ? info('Confirm restoring automatic renewal for your current plan? ' + actionsRow(primary('subManage', 'Confirm resume renewal', 'active'), act('n6CancelPrompt', 'Cancel', ''))) : actionsRow(state.sub === 'active' ? act('n6CancelPrompt', 'Cancel renewal', 'cancel') : isActive() ? act('n6CancelPrompt', 'Resume renewal', 'resume') : act('renew', 'Renew / choose reading'), isActive() && state.numDate ? link('N5', 'Return to reading') : '')}${isActive() ? `<details><summary>Preview expiry</summary>${act('subManage', 'End sample paid period', 'expired')}</details>` : ''}`;
actions.n6CancelPrompt = v => {
  state.n6Confirm = v || '';
  refresh();
};
actions.subManage = v => {
  state.sub = v;
  state.n6Confirm = '';
  refresh();
};
actions.renew = () => go('pricing');
