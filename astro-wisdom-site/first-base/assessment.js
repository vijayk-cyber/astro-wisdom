'use strict';

const directions = ['Unknown', 'North', 'Northeast', 'East', 'Southeast', 'South', 'Southwest', 'West', 'Northwest'];
const propertyName = () => {
  if (state.prop === 'house2') return 'Courtyard home';
  if (state.prop === 'house1') return 'Garden residence';
  const custom = (state.userProps || []).find(p => p.id === state.prop);
  return custom ? custom.name : (state.customPropName || 'My Property');
};
pages.V1 = () => {
  const userProps = state.userProps || [];
  return `<h2>Add or choose a property</h2>
  ${form('addProperty', `<div class="fields">${field('propName', 'Property name', state.customPropName || '', 'text', 'required maxlength="60" placeholder="e.g. My Home / Office"')}${field('propCity', 'City / Location (optional)', state.customPropCity || '', 'text', 'maxlength="60" placeholder="e.g. Chennai"')}</div>`, 'Add property & continue')}
  <h3>Sample &amp; saved properties</h3>
  ${actionsRow(
    ...userProps.map(p => act('selectProperty', p.name + (p.city ? ' · ' + p.city : ''), p.id, state.prop === p.id ? 'btn' : 'smallbtn')),
    act('selectProperty', 'Garden residence · Chennai', 'house1', state.prop === 'house1' ? 'btn' : 'smallbtn'),
    act('selectProperty', 'Courtyard home · Salem', 'house2', state.prop === 'house2' ? 'btn' : 'smallbtn')
  )}
  ${state.prop ? info(esc(propertyName()) + ' · selected', true) + actionsRow(link('V2', 'Review measurements', 'btn')) : ''}`;
};
submitters.addProperty = d => {
  const name = (d.propName || '').trim();
  const city = (d.propCity || '').trim();
  if (!name) return;
  const id = 'prop_' + Date.now();
  state.userProps = state.userProps || [];
  state.userProps.push({ id, name, city });
  state.customPropName = name;
  state.customPropCity = city;
  state.prop = id;
  state.measure = {};
  state.roomRows = [];
  go('V2');
};
actions.selectProperty = id => {
  if (state.prop !== id) {
    state.measure = {};
    state.roomRows = [];
  }
  state.prop = id;
  refresh();
};
function initMeasure() {
  if (!state.roomRows.length) {
    state.roomRows = [{
      type: 'Kitchen',
      direction: 'Unknown',
      source: 'Prefilled room · direction missing'
    }];
    state.measure = {
      propertyType: 'Residential',
      width: '30',
      depth: '40',
      unit: 'feet',
      facing: 'East',
      entrance: 'East',
      changed: false
    };
  }
}
const directionElements = {
  Northeast: 'Water / Space',
  East: 'Air / Light',
  Southeast: 'Fire',
  South: 'Fire / Earth',
  Southwest: 'Earth',
  West: 'Space / Air',
  Northwest: 'Air',
  North: 'Water'
};
function roomFields(room, i) {
  return `<div class="box"><small>${esc(room.source)}</small><div class="fields">${choices('room' + i, 'Room type', ['Kitchen', 'Master Bedroom', 'Bedroom', 'Pooja Room', 'Bathroom / Toilet', 'Living', 'Study', 'Dining', 'Entrance', 'Office Cabin', 'Reception'], room.type)}${choices('dir' + i, 'Room direction', directions, room.direction)}</div>${state.roomRows.length > 1 ? act('removeRoom', 'Remove room', i, 'smallbtn') : ''}</div>`;
}
pages.V2 = () => {
  initMeasure();
  const m = state.measure;
  return form('measure', `<h2>${esc(propertyName())}</h2><small>${m.changed ? 'Entered or edited in this session' : 'Prefilled · fictional rectangular plot'}</small><div class="fields">${choices('propertyType', 'Property type', ['Residential', 'Commercial', 'Office'], m.propertyType || 'Residential')}${choices('unit', 'Units', ['feet', 'metres'], m.unit)}${field('width', 'Plot width', m.width, 'number', 'min="0.01" step="any" required')}${field('depth', 'Plot depth', m.depth, 'number', 'min="0.01" step="any" required')}${choices('facing', 'Building facing', directions, m.facing)}${choices('entrance', 'Main entrance', directions, m.entrance || 'East')}</div><h3>Rooms</h3>${state.roomRows.map(roomFields).join('')}${act('addRoom', 'Add room', '', 'smallbtn')}<p><small>Irregular outlines are pending client decision.</small></p>`, t('Review assessment', 'மதிப்பீட்டைச் சரிபார்க்க'), backLink('V1'));
};
changes.measure = (e, f) => {
  const d = Object.fromEntries(new FormData(f));
  Object.assign(state.measure, {
    propertyType: d.propertyType,
    width: d.width,
    depth: d.depth,
    unit: d.unit,
    facing: d.facing,
    entrance: d.entrance
  });
  if (/^(propertyType|width|depth|unit|facing|entrance)$/.test(e.name)) state.measure.changed = true;
  state.roomRows.forEach((r, i) => {
    r.type = d['room' + i];
    r.direction = d['dir' + i];
    if (e.name === 'room' + i || e.name === 'dir' + i) r.source = 'Entered in this session';
  });
  save();
};
actions.addRoom = () => {
  state.roomRows.push({
    type: 'Bedroom',
    direction: 'Unknown',
    source: 'Entered in this session'
  });
  refresh();
};
actions.removeRoom = v => {
  state.roomRows.splice(Number(v), 1);
  refresh();
};
const validMeasure = () => Number(state.measure.width) > 0 && Number(state.measure.depth) > 0 && state.measure.facing && state.measure.facing !== 'Unknown' && state.measure.entrance && state.measure.entrance !== 'Unknown' && state.roomRows.length && state.roomRows.every(r => r.direction !== 'Unknown');
submitters.measure = () => {
  if (!validMeasure()) warn(t('Enter the missing facing, main entrance, or room direction before submitting.', 'சமர்ப்பிக்கும் முன் அறையின் திசையைத் தேர்ந்தெடுக்கவும்.'));else go('V3');
};
pages.V3 = () => `<h2>${propertyName()}</h2>${row('Property type', state.measure.propertyType || 'Residential')}${row('Plot', `${state.measure.width} × ${state.measure.depth} ${state.measure.unit}`)}${row('Facing', state.measure.facing)}${row('Main entrance', state.measure.entrance || state.measure.facing)}${state.roomRows.map(r => row(r.type, r.direction)).join('')}<p>Purpose: review the selected property's room layout. The proposed server checks the grant before sending only approved measurements to the selected provider.</p>${actionsRow(primary('assess', 'Request demo assessment'), link('V2', 'Edit measurements'))}${act('vError', 'Preview provider unavailable', '', 'smallbtn')}`;
actions.assess = () => validMeasure() ? simulate('V4') : go('V2');
actions.vError = () => warn('Demo provider unavailable. Your measurements are retained. Select Request demo assessment to retry.');
pages.V4 = () => `<h2>${propertyName()} (${esc(state.measure.propertyType || 'Residential')})</h2>${info('Demo result · The room findings illustrate how an assessment could read.')} ${row('Main entrance · Facing', `${state.measure.entrance || state.measure.facing} · ${state.measure.facing}`)} ${state.roomRows.map(r => `<details open><summary>${esc(r.type)} · ${esc(r.direction)} (${esc(directionElements[r.direction] || 'Balanced')})</summary>${row('Measured input', r.direction)}${row('Five-element zone', directionElements[r.direction] || 'Balanced')}<p>Sample finding: review how this ${esc(r.type.toLowerCase())} in the ${esc(r.direction.toLowerCase())} (${esc(directionElements[r.direction] || 'balanced')} zone) relates to the building’s ${esc(state.measure.facing.toLowerCase())} facing and ${esc((state.measure.entrance || state.measure.facing).toLowerCase())} entrance.</p><small>Source type: example practice convention. The client will review actual source text with the provider sample.</small></details>`).join('')}${actionsRow(link('V2', 'Review inputs'), link('V1', 'Change property'))}`;
