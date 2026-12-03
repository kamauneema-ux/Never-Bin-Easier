'use strict';
// Scenario outcomes are predefined. There is no hardware integration or real classification.
const $ = id => document.getElementById(id);

const samples = {
  paper:   { name: 'Dry paper',         description: 'Successful disposal',   icon: '📄', result: 'recycling', kind: 'success' },
  wrapper: { name: 'Used wrapper',      description: 'Successful disposal',   icon: '🍬', result: 'general',   kind: 'success' },
  food:    { name: 'Food scraps',       description: 'Successful disposal',   icon: '🍌', result: 'compost',   kind: 'success' },
  cup:     { name: 'Partly filled cup', description: 'Preparation needed',    icon: '🥤', result: 'liquid',    kind: 'recovery' },
  mixed:   { name: 'Mixed items',       description: 'Separate and retry',    icon: '🛍️', result: 'mixed',     kind: 'recovery' },
  box:     { name: 'Oversized box',     description: 'Alternative disposal',  icon: '📦', result: 'large',     kind: 'reject' },
  unknown: { name: 'Unrecognised item', description: 'Retry, then rejection', icon: '❔', result: 'unknown',   kind: 'reject' }
};
const extra = {
  emptyCup:         { name: 'Prepared sample cup', icon: '🥤', result: 'recycling', kind: 'success' },
  separatedPaper:   { name: 'Separated paper',     icon: '📄', result: 'recycling', kind: 'success' },
  separatedWrapper: { name: 'Separated wrapper',   icon: '🍬', result: 'general',   kind: 'success' }
};
const all = { ...samples, ...extra };

const states = {
  ready:       { status: 'READY',         headline: 'Ready for your item',      message: 'Place one item in the opening.', next: 'The station will sort it for you.', tone: 'green', icon: 'down' },
  processing:  { status: 'PROCESSING',    headline: 'Please wait',              message: 'Checking your item. Do not add another item.', next: '', tone: 'blue', icon: 'loading' },
  busy:        { status: 'PLEASE WAIT',   headline: 'Station busy',             message: 'Keep the next item outside the opening. Wait for READY.', next: 'The current item is still being processed.', tone: 'amber', icon: 'loading' },
  general:     { status: 'COMPLETE',      headline: 'Item accepted',            message: 'Placed in the station’s general waste compartment.', next: 'No further action is needed for this item.', tone: 'green', icon: 'check' },
  recycling:   { status: 'COMPLETE',      headline: 'Item accepted',            message: 'Placed in the station’s recycling compartment.', next: 'No further action is needed for this item.', tone: 'green', icon: 'check' },
  compost:     { status: 'COMPLETE',      headline: 'Item accepted',            message: 'Placed in the station’s compost compartment.', next: 'No further action is needed for this item.', tone: 'green', icon: 'check' },
  mixed:       { status: 'ACTION NEEDED', headline: 'Separate your items',      message: 'Remove the items and place them in one at a time.', next: 'Wait for READY before inserting each item.', tone: 'amber', icon: 'alert' },
  liquid:      { status: 'ACTION NEEDED', headline: 'Food or liquid detected',  message: 'Remove your item. Empty its contents into the food and liquid container, then try again.', next: '', tone: 'amber', icon: 'alert' },
  large:       { status: 'ACTION NEEDED', headline: 'Item too large',           message: 'Do not force it in. Remove the item and use the alternative disposal point.', next: '', tone: 'amber', icon: 'alert' },
  unknown:     { status: 'TRY AGAIN',     headline: 'Item not recognised',      message: 'Remove your item and try once more.', next: '', tone: 'amber', icon: 'alert' },
  reject:      { status: 'NOT ACCEPTED',  headline: 'Item cannot be accepted',  message: 'Remove your item and use the alternative disposal point.', next: '', tone: 'red', icon: 'cross' },
  unavailable: { status: 'UNAVAILABLE',   headline: 'Station unavailable',      message: 'Do not insert items. Use the alternative disposal point.', next: '', tone: 'gray', icon: 'cross' }
};

const paths = {
  down: '<circle cx="24" cy="24" r="18"/><path d="M24 13v22m-9-9 9 9 9-9"/>',
  loading: '<circle cx="24" cy="24" r="18" opacity=".28"/><path d="M24 6a18 18 0 0 1 18 18"/>',
  check: '<circle cx="24" cy="24" r="18"/><path d="m14 24 7 7 14-15"/>',
  alert: '<path d="M24 5 44 41H4Z"/><path d="M24 18v10m0 6v1"/>',
  cross: '<circle cx="24" cy="24" r="18"/><path d="m17 17 14 14m0-14L17 31"/>'
};

const context = {
  ready: 'Choose a sample, then place it in the shared opening. The destination is assigned by the simulation, not chosen by the user.',
  processing: 'The display explicitly distinguishes processing from completion. The item is assumed to remain retrievable until it is accepted.',
  busy: 'The first item remains the active item. The second item is held outside and can be inserted when the station is ready.',
  general: 'The confirmation identifies the internal compartment, not the environmental impact of disposal.',
  recycling: 'The message confirms placement in a recycling compartment. It does not claim that the item has already been recycled.',
  compost: 'The destination refers to the station’s compost compartment, not completed composting.',
  mixed: 'Separating the items avoids asking the user to classify the waste. This sample contains two predefined items.',
  liquid: 'The user prepares the item before retrying; the food and liquid container is highlighted. This sample cup has a predefined destination after preparation.',
  large: 'The instruction discourages forcing an item into the opening. A real alternative disposal point must be provided on site.',
  unknown: 'The user is offered one retry. A failed retry gives a clear alternative rather than an unexplained delay.',
  reject: 'The item is assumed to remain accessible for retrieval. The simulation does not establish a safe mechanical retrieval design.',
  unavailable: 'The user is directed to an alternative disposal point while the station remains out of service.'
};

const journeys = {
  success:     { sample: 'paper',   note: 'Successful disposal: place the dry paper, read the COMPLETE confirmation, then finish to return to READY.' },
  liquid:      { sample: 'cup',     note: 'Food or liquid: place the partly filled cup, follow the preparation instruction, then retry with the emptied cup.' },
  mixed:       { sample: 'mixed',   note: 'Mixed items: place the bag, separate the paper and wrapper, then dispose of each one individually.' },
  oversized:   { sample: 'box',     note: 'Oversized item: place the box, then follow the instruction to use the alternative disposal point.' },
  unknown:     { sample: 'unknown', note: 'Unrecognised item: place the item, retry once when asked, then follow the rejection instruction.' },
  busy:        { sample: 'paper',   note: 'Station busy: automatic processing is paused. Place the paper, choose “Try a second item during processing”, then continue.', manual: true },
  unavailable: { event: 'unavailable', note: 'Station unavailable: use the alternative disposal point, then restore service to return to READY.' }
};

let state = 'ready', selected = null, current = null, queue = [], pending = null, second = null;
let retryCount = 0, timer = null, auto = true, active = null, history = [], trail = [], audio = null, serial = 0, trailStart = Date.now(), chipTimer = null;

const accepted = key => ['general', 'recycling', 'compost'].includes(key);
const seconds = ms => `${(ms / 1000).toFixed(1)} s`;

function clearTimer() { clearTimeout(timer); timer = null; }

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

/* Journey trace */
function addTrace(label, detail, tone = 'action') {
  const now = Date.now();
  const entry = { label, detail, tone, time: new Date(now).toISOString(), elapsed: +((now - trailStart) / 1000).toFixed(1) };
  trail.push(entry);
  if (active) active.events.push({ ...entry });
  renderTrail();
}

function renderTrail() {
  const node = $('trail');
  node.replaceChildren();
  if (!trail.length) {
    node.append(el('li', 'empty', 'Choose an item to begin. Each state and action will appear here with its timing.'));
    return;
  }
  for (const event of trail) {
    const li = el('li');
    li.dataset.tone = event.tone;
    const time = el('time', '', `+${event.elapsed.toFixed(1)} s`);
    li.append(el('strong', '', event.label), el('span', '', event.detail), time);
    node.append(li);
  }
}

function begin(name) {
  trail = [];
  trailStart = Date.now();
  active = { id: ++serial, name, outcome: 'In progress', started: new Date(trailStart).toISOString(), events: [] };
  if (name !== 'Station unavailable') addTrace('READY', 'Station available for one item', 'green');
}

function closeJourney(outcome) {
  if (!active) return;
  active.outcome = outcome;
  active.ended = new Date().toISOString();
  active.durationSeconds = +((Date.now() - Date.parse(active.started)) / 1000).toFixed(1);
  history.push(active);
  active = null;
  renderHistory();
}


/* Sound */
async function unlock() {
  if (!$('sound').checked) return;

  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();

    if (audio.state !== 'running') {
      await audio.resume();
    }
  } catch (e) {
    console.warn('Audio unavailable:', e);
  }
}

async function beep() {
  if (!$('sound').checked) return;

  try {
    await unlock();

    if (!audio || audio.state !== 'running') return;

    const t = audio.currentTime + 0.05;

    for (const [i, f] of [880, 660].entries()) {
      const o = audio.createOscillator();
      const g = audio.createGain();
      const start = t + i * 0.3;

      o.type = 'sine';
      o.frequency.value = f;

      g.gain.setValueAtTime(0.0001, start);
      g.gain.exponentialRampToValueAtTime(0.35, start + 0.03);
      g.gain.exponentialRampToValueAtTime(0.0001, start + 0.24);

      o.connect(g);
      g.connect(audio.destination);

      o.start(start);
      o.stop(start + 0.25);
    }

    $('soundChip').hidden = false;
    clearTimeout(chipTimer);
    chipTimer = setTimeout(() => {
      $('soundChip').hidden = true;
    }, 1400);

  } catch (e) {
    console.warn('Sound playback failed:', e);
  }
}


/* Station display */
function show(key, record = true) {
  state = key;
  const s = states[key];
  $('screen').dataset.tone = s.tone;
  $('stage').dataset.tone = s.tone;
  $('status').textContent = s.status;
  $('headline').textContent = s.headline;
  $('message').textContent = s.message;
  $('next').textContent = s.next;
  $('next').hidden = !s.next;
  $('symbol').innerHTML = `<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">${paths[s.icon]}</svg>`;
  $('symbol').classList.toggle('spinning', s.icon === 'loading');
  $('progress').hidden = !['processing', 'busy'].includes(key);
  const main = $('screenMain');
  main.classList.remove('swap'); void main.offsetWidth; main.classList.add('swap');
  document.querySelectorAll('.bay').forEach(bay => bay.classList.toggle('lit', bay.dataset.bay === key));
  $('sideBin').classList.toggle('hint', key === 'liquid');
  $('contextNote').textContent = context[key];
  if (record) addTrace(s.status, accepted(key) ? s.message : s.headline, s.tone);
  if (['large', 'reject'].includes(key)) beep();
  $('restore').hidden = key !== 'unavailable';
  $('unavailable').hidden = key === 'unavailable';
  renderActions();
  renderSteps();
}

function schedule() {
  clearTimer();
  if (auto && ['processing', 'busy'].includes(state)) timer = setTimeout(advance, state === 'busy' ? 2200 : 1800);
}

function advance() {
  clearTimer();
  if (state === 'busy') { show('processing'); schedule(); return; }
  if (state !== 'processing' || !pending) return;
  const outcome = pending;
  pending = null;
  show(outcome);
}

/* Simulated physical actions */
function insert(id, override) {
  if (state !== 'ready' && state !== 'unknown') return;
  unlock();
  current = id;
  selected = null;
  if (!active) begin(all[id].name);
  addTrace('ACTION', `Place the ${all[id].name.toLowerCase()} in the shared opening`);
  const visual = $('itemVisual');
  visual.textContent = all[id].icon;
  visual.classList.remove('moving'); void visual.offsetWidth; visual.classList.add('moving');
  pending = override || all[id].result;
  show('processing');
  schedule();
}

function ready() {
  clearTimer();
  pending = null;
  current = null;
  $('itemVisual').textContent = '';
  $('itemVisual').classList.remove('moving');
  show('ready');
}

function finish() {
  if (!accepted(state)) return;
  addTrace('ACTION', 'User has read the destination confirmation');
  if (queue.length) {
    const id = queue.shift();
    ready();
    selected = id;
    addTrace('ACTION', `Next separated item: ${all[id].name.toLowerCase()}`);
    renderActions();
    return;
  }
  if (second) {
    const id = second;
    second = null;
    ready();
    selected = id;
    addTrace('ACTION', `Held item now ready to insert: ${all[id].name.toLowerCase()}`);
    renderActions();
    return;
  }
  ready();
  closeJourney('Completed disposal');
  renderActions();
}

function prepare() {
  if (state !== 'liquid') return;
  addTrace('ACTION', 'Remove the cup and empty its contents into the food and liquid container');
  ready();
  selected = 'emptyCup';
  renderActions();
}

function separate() {
  if (state !== 'mixed') return;
  addTrace('ACTION', 'Remove the mixed items and separate the paper from the wrapper');
  queue = ['separatedWrapper'];
  ready();
  selected = 'separatedPaper';
  renderActions();
}

function retry() {
  if (state !== 'unknown' || retryCount !== 0) return;
  retryCount = 1;
  addTrace('ACTION', 'Retrieve the unrecognised item and present it once more');
  insert(current, 'reject');
}

function alternative() {
  if (!['large', 'reject', 'unavailable'].includes(state)) return;
  const unavailableState = state === 'unavailable';
  addTrace('ACTION', unavailableState ? 'Keep the item outside the station and use the alternative disposal point' : 'Retrieve the item and use the alternative disposal point');
  queue = []; second = null; selected = null; retryCount = 0;
  if (unavailableState) {
    closeJourney('Alternative disposal; station unavailable');
    renderActions();
    return;
  }
  ready();
  closeJourney('Alternative disposal');
  renderActions();
}

function busy() {
  if (state !== 'processing' || second || queue.length || !accepted(pending)) return;
  unlock();
  second = 'wrapper';
  addTrace('ACTION', 'Second sample held outside the opening');
  clearTimer();
  show('busy');
  schedule();
}

function unavailable() {
  if (state === 'unavailable') return;
  clearTimer();
  if (active) { addTrace('EVENT', 'Station interrupted', 'event'); closeJourney('Interrupted by unavailable station'); }
  queue = []; second = null; pending = null; current = null; selected = null; retryCount = 0;
  $('itemVisual').textContent = '';
  begin('Station unavailable');
  show('unavailable');
}

function restore() {
  if (state !== 'unavailable') return;
  if (active) {
    addTrace('EVENT', 'Service restored', 'event');
    ready();
    closeJourney('Service restored');
  } else {
    ready();
  }
  renderActions();
}

function reset() {
  clearTimer();
  if (active) { addTrace('EVENT', 'Demonstration reset', 'event'); closeJourney('Reset before completion'); }
  selected = current = pending = second = null;
  queue = []; retryCount = 0; trail = [];
  $('itemVisual').textContent = '';
  show('ready', false);
  renderTrail();
}

/* Controls rendering */
function makeButton(label, action, style = 'primary', disabled = false) {
  const b = el('button', style, label);
  b.type = 'button';
  b.disabled = disabled;
  b.addEventListener('click', action);
  return b;
}

function renderSteps() {
  const position = state === 'ready' ? (selected ? 1 : 0) : ['processing', 'busy'].includes(state) ? 2 : 3;
  const container = $('steps');
  container.replaceChildren();
  ['Choose', 'Place', 'Process', 'Outcome'].forEach((label, i) => {
    const li = el('li', 'step' + (i === position ? ' active' : i < position ? ' done' : ''));
    const dot = el('span', 'dot', i < position ? '✓' : String(i + 1));
    dot.setAttribute('aria-hidden', 'true');
    li.append(dot, el('span', '', label));
    if (i === position) li.setAttribute('aria-current', 'step');
    container.append(li);
  });
}

function renderActions() {
  const area = $('actionArea');
  area.replaceChildren();
  const heading = (title, desc) => area.append(el('h3', 'action-title', title), el('p', 'action-desc', desc));
  const chosen = id => {
    if (!id) return;
    const box = el('div', 'chosen');
    box.dataset.kind = all[id].kind;
    const icon = el('span', 'glyph', all[id].icon);
    icon.setAttribute('aria-hidden', 'true');
    const txt = el('div');
    txt.append(el('strong', '', all[id].name), el('small', '', 'Sample waste item'));
    box.append(icon, txt);
    area.append(box);
  };
  const actions = el('div', 'actions');
  const button = (label, fn, style = 'primary', disabled = false) => actions.append(makeButton(label, fn, style, disabled));

  if (state === 'ready') {
    if (active && selected) {
      heading('Continue this journey', 'The station is ready. Place the prepared or next item in the opening.');
      chosen(selected);
      button('Place the item in the opening', () => insert(selected));
    } else {
      heading('Select an example item', 'Select an item, then simulate placing it in the shared opening.');
      const list = el('div', 'samples');
      for (const [id, s] of Object.entries(samples)) {
        const b = el('button', 'sample' + (selected === id ? ' selected' : ''));
        b.type = 'button';
        b.dataset.sample = id;
        b.dataset.kind = s.kind;
        b.setAttribute('aria-pressed', String(selected === id));
        const glyph = el('span', 'glyph', s.icon);
        glyph.setAttribute('aria-hidden', 'true');
        const label = el('span');
        label.append(el('strong', '', s.name), el('small', '', s.description));
        b.append(glyph, label);
        b.addEventListener('click', () => {
          selected = id;
          renderActions();
          renderSteps();
          area.querySelector(`[data-sample="${id}"]`).focus();
        });
        list.append(b);
      }
      area.append(list);
      button('Place the item in the opening', () => { retryCount = 0; insert(selected); }, 'primary', !selected);
    }
  } else if (state === 'processing') {
    heading('The station is processing', 'Observe the display. You can advance manually or let the demonstration continue automatically.');
    chosen(current);
    button('Finish processing', advance);
    button('Try a second item during processing', busy, 'secondary', !!second || queue.length > 0 || !accepted(pending));
  } else if (state === 'busy') {
    heading('Wait for the current item', 'Keep the second item outside. The original disposal will continue.');
    chosen(current);
    button('Continue processing', advance);
  } else if (accepted(state)) {
    heading('Disposal confirmed', 'Read the destination and finish this item. The next item must wait until READY.');
    chosen(current);
    button(queue.length || second ? 'Finish and prepare the next item' : 'Finish disposal', finish);
  } else if (state === 'liquid') {
    heading('Prepare the item', 'Simulate removing the cup and emptying it before trying again.');
    chosen(current);
    button('Empty the contents and prepare to retry', prepare);
  } else if (state === 'mixed') {
    heading('Separate the items', 'This sample contains paper and a wrapper. Dispose of each one individually.');
    chosen(current);
    button('Separate the items', separate);
  } else if (state === 'unknown') {
    heading('Try once more', 'Try inserting the item again. This sample will remain unrecognised.');
    chosen(current);
    button('Retrieve and retry the same item', retry);
  } else if (['large', 'reject'].includes(state)) {
    heading('Use alternative disposal', 'Do not force the item into the opening. Retrieve it safely.');
    chosen(current);
    button('Retrieve the item and use the alternative disposal point', alternative);
  } else if (state === 'unavailable') {
    heading('Station out of service', 'The user should not insert anything until service is restored.');
    if (active) button('Use the alternative disposal point', alternative);
    else area.append(el('p', 'action-desc', 'Alternative disposal selected. The station remains unavailable.'));
    button('Restore station service', restore, 'secondary');
  }
  area.append(actions);
}

/* History */
function outcomeTone(outcome) {
  if (outcome === 'Completed disposal') return 'green';
  if (outcome.startsWith('Alternative')) return 'amber';
  if (outcome === 'Service restored') return 'blue';
  return 'gray';
}

function renderHistory() {
  const count = history.length;
  $('historyCount').textContent = count;
  $('historyCount').hidden = !count;

  const stats = [
    [count, 'Journeys recorded'],
    [history.filter(h => h.outcome === 'Completed disposal').length, 'Completed disposals'],
    [history.filter(h => h.outcome.startsWith('Alternative')).length, 'Alternative disposals'],
    [history.filter(h => /Interrupted|Reset/.test(h.outcome)).length, 'Interrupted or reset']
  ];
  $('stats').replaceChildren(...stats.map(([n, label]) => {
    const tile = el('div', 'card stat');
    tile.append(el('b', '', String(n)), el('span', '', label));
    return tile;
  }));

  const list = $('historyList');
  list.replaceChildren();
  if (!count) {
    list.append(el('p', 'empty-state', 'No completed interactions yet.'));
    return;
  }
  [...history].reverse().forEach((item, index) => {
    const entry = el('details', 'history-entry');
    if (index === 0) entry.open = true;
    const summary = el('summary');
    const badge = el('span', 'outcome', item.outcome);
    badge.dataset.tone = outcomeTone(item.outcome);
    summary.append(el('h3', '', `Journey ${item.id} · ${item.name}`), badge, el('span', 'duration', seconds(item.durationSeconds * 1000)));
    const events = el('ol');
    for (const event of item.events) {
      const li = el('li');
      li.dataset.tone = event.tone;
      li.append(el('b', '', event.label), document.createTextNode(` ${event.detail}`), el('time', '', `+${event.elapsed.toFixed(1)} s`));
      events.append(li);
    }
    entry.append(summary, events);
    list.append(entry);
  });
}

/* Navigation */
// Hashes differ from element IDs so the browser does not jump to the hidden section on load.
const tabHashes = { experience: 'experience', guide: 'how-it-works', history: 'session-history' };
const tabFromHash = () => Object.keys(tabHashes).find(id => tabHashes[id] === location.hash.slice(1));

function tab(id, focusTab = false) {
  document.querySelectorAll('.view').forEach(v => { v.hidden = v.id !== id; });
  document.querySelectorAll('.nav').forEach(b => {
    const on = b.dataset.tab === id;
    b.classList.toggle('active', on);
    b.setAttribute('aria-selected', String(on));
    b.tabIndex = on ? 0 : -1;
  });
  if (id === 'history') renderHistory();
  if (focusTab) $(`tab-${id}`).focus();
  window.history.replaceState(null, '', id === 'experience' ? location.pathname : `#${tabHashes[id]}`);
  window.scrollTo({ top: 0, behavior: 'instant' });
}

function launchJourney(key) {
  const journey = journeys[key];
  tab('experience');
  reset();
  if (journey.manual) { auto = false; $('auto').checked = false; }
  if (journey.event === 'unavailable') {
    unavailable();
  } else {
    selected = journey.sample;
    renderActions();
    renderSteps();
  }
  $('contextNote').textContent = journey.note;
  const target = $('actionArea').querySelector('.primary:not(:disabled)') || $('actionArea').querySelector('button');
  $('actionArea').scrollIntoView({ behavior: 'smooth', block: 'center' });
  if (target) target.focus({ preventScroll: true });
}

function filterRequirements(theme) {
  document.querySelectorAll('.chip').forEach(c => c.setAttribute('aria-pressed', String(c.dataset.filter === theme)));
  document.querySelectorAll('#reqGrid .req').forEach(card => {
    card.hidden = theme !== 'all' && !card.dataset.themes.split(' ').includes(theme);
  });
}

function exportHistory() {
  const data = {
    type: 'Simulated interaction trace',
    note: 'Not participant measurements or evidence of real classification. Timings reflect demonstration pacing.',
    exported: new Date().toISOString(),
    journeys: history,
    current: active
  };
  const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = 'never-bin-easier-session.json';
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 500);
}

/* Wiring */
document.querySelectorAll('[data-tab]').forEach(b => b.addEventListener('click', () => tab(b.dataset.tab)));
document.querySelector('.tabs').addEventListener('keydown', e => {
  const tabs = [...document.querySelectorAll('.nav')];
  const i = tabs.indexOf(document.activeElement);
  if (i < 0) return;
  let next = null;
  if (e.key === 'ArrowRight') next = tabs[(i + 1) % tabs.length];
  else if (e.key === 'ArrowLeft') next = tabs[(i - 1 + tabs.length) % tabs.length];
  else if (e.key === 'Home') next = tabs[0];
  else if (e.key === 'End') next = tabs[tabs.length - 1];
  if (next) { e.preventDefault(); tab(next.dataset.tab, true); }
});
document.querySelectorAll('[data-journey]').forEach(b => b.addEventListener('click', () => launchJourney(b.dataset.journey)));
document.querySelectorAll('.chip').forEach(c => c.addEventListener('click', () => filterRequirements(c.dataset.filter)));

$('reset').addEventListener('click', reset);
$('sound').addEventListener('change', unlock);
$('auto').addEventListener('change', () => { auto = $('auto').checked; if (auto) schedule(); else clearTimer(); });
$('unavailable').addEventListener('click', unavailable);
$('restore').addEventListener('click', restore);
$('expand').addEventListener('click', () => {
  document.body.classList.add('display-only');
  $('exitWrap').hidden = false;
  $('exitDisplay').focus();
});
$('exitDisplay').addEventListener('click', () => {
  document.body.classList.remove('display-only');
  $('exitWrap').hidden = true;
  $('expand').focus();
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && document.body.classList.contains('display-only')) $('exitDisplay').click();
});
$('clearHistory').addEventListener('click', () => { history = []; renderHistory(); });
$('downloadHistory').addEventListener('click', exportHistory);

show('ready', false);
renderTrail();
renderHistory();
if (tabFromHash()) tab(tabFromHash());
window.addEventListener('hashchange', () => { if (tabFromHash()) tab(tabFromHash()); });
