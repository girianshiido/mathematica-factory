import { notation, arrayFrame } from './notation';
import { type V, type Kind, make, q, str, source as simSource } from './math';
import {
  type Cell,
  type Mission,
  Factory,
  levels,
  sandbox,
  daily,
  exact,
  catalog,
  domains,
  symbols,
  resources,
  filters,
  layout,
  key,
  dx,
  dy,
} from './game';
import { paint, icon } from './art';
const $ = (id: string) => document.getElementById(id)!;
const world = $('world') as HTMLCanvasElement,
  ctx = world.getContext('2d')!,
  modal = $('modal') as HTMLDialogElement;
const paths: Record<string, string> = {
  campaign: 'M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2z M9 3v16m6-14v16',
  down: 'M6 9l6 6 6-6',
  install: 'M12 3v12M7 10l5 5 5-5M4 15v5h16v-5',
  update: 'M20 10a8 8 0 00-14-4L3 9m0-6v6h6M4 14a8 8 0 0014 4l3-3m0 6v-6h-6',
  help: 'M22 12a10 10 0 11-20 0 10 10 0 1120 0M9 9a3 3 0 116 0c0 3-3 2-3 5m0 3v.2',
  settings: 'M3 7h4m4 0h10M3 17h10m4 0h4M11 7a2 2 0 11-4 0 2 2 0 114 0M17 17a2 2 0 11-4 0 2 2 0 114 0',
  pause: 'M7 5h3v14H7zM14 5h3v14h-3z',
  play: 'M6 4l13 8-13 8z',
  flag: 'M5 22V4q4-3 8-1t7 0v11q-3 2-7 0t-8 1',
  bulb: 'M9 17c0-4-4-4-4-9a7 7 0 0114 0c0 5-4 5-4 9zM10 21h4',
  speed: 'M3 18a10 10 0 1118 0H3zM12 14l5-6M13 14a1 1 0 11-2 0 1 1 0 112 0',
  machine: 'M3 21V10l7-5v6l7-5v5h1l1-8h2v18zM7 16h1m4 0h1m4 0h1',
  pan: 'M8 13V5a1.5 1.5 0 013 0v6-8a1.5 1.5 0 013 0v8-6a1.5 1.5 0 013 0v7-4a1.5 1.5 0 013 0v7q0 7-7 7-4 0-7-5l-3-5q0-3 3-1z',
  more: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 17h7m-3.5-3v7',
  erase: 'M3 6h18M9 6V3h6v3m-10 0 2 15h10l2-15M10 10v7m4-7v7',
  rotate: 'M4 11a8 8 0 118 9q-5 0-7-4M4 4v7h7',
  undo: 'M9 5l-6 6 6 6M3 11h11q7 0 7 8',
  redo: 'M15 5l6 6-6 6m6-6H10q-7 0-7 8',
  plus: 'M4 12h16M12 4v16',
  minus: 'M4 12h16',
  fit: 'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6M9 9h6v6H9z',
  close: 'M5 5l14 14m0-14L5 19',
  box: 'M3 7l9-5 9 5v10l-9 5-9-5zM3 7l9 5 9-5m-9 5v10',
  daily: 'M4 5h16v16H4zM8 3v4m8-4v4M4 10h16M9 15l2 2 4-4',
  edit: 'M3 21l5-1 13-13-4-4L4 16zM14 6l4 4',
};
const svg = (id: string) =>
  '<svg viewBox="0 0 24 24" fill="' +
  (['pause', 'play'].includes(id) ? 'currentColor' : 'none') +
  '" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' +
  paths[id] +
  '"/></svg>';
const esc = (s: string) =>
  s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const btn = (a: string, html: string, t = '', cl = '') =>
  '<button class="' +
  cl +
  '" data-a="' +
  a +
  '" ' +
  (t ? 'title="' + t + '" aria-label="' + t + '"' : '') +
  '>' +
  html +
  '</button>';
const ib = (a: string, t: string) => btn(a, svg(a), t);
const iconCache = new Map<string, string>();
const img = (id: string, res = '2', dir = 0) => {
  const key = [id, res, dir].join(':');
  if (!iconCache.has(key)) iconCache.set(key, icon(id, res, dir));
  return '<img alt="" src="' + iconCache.get(key) + '">';
};
let toastId = 0;
function toast(s: string) {
  $('toast').hidden = false;
  $('toast').textContent = s;
  clearTimeout(toastId);
  toastId = window.setTimeout(() => ($('toast').hidden = true), 2700);
}
function show(title: string, s: string) {
  closeInspect();
  $('toast').hidden = true;
  modal.innerHTML =
    '<div class="sectiontop"><h2>' +
    esc(title) +
    '</h2>' +
    btn('close', svg('close'), 'Close', 'close') +
    '</div>' +
    s;
  if (!modal.open) modal.showModal();
  modal.scrollTop = 0;
}
function hide() {
  modal.close();
}
const version = '1.0.3',
  prefix = 'mf:1:';
type Save = { cells: Cell[]; count: number; best?: number; done: boolean; finishedCost?: number };
let storageOK = true;
function read<T>(id: string, def: T): T {
  try {
    return JSON.parse(localStorage.getItem(prefix + id) || 'null') ?? def;
  } catch {
    return def;
  }
}
function write(id: string, v: unknown) {
  try {
    localStorage.setItem(prefix + id, JSON.stringify(v));
  } catch {
    if (storageOK) toast('Storage unavailable. Progress is temporary.');
    storageOK = false;
  }
}
const fresh = (i: number): Save => ({ cells: layout(i), count: 0, done: false });
let id = 0,
  mission: Mission = levels[0],
  slot = '',
  state: Save,
  sim: Factory,
  tool = 'belt',
  dir = 0,
  res = '2',
  speed = 1,
  lastSpeed = 1,
  phase = 0;
let undo: Cell[][] = [],
  redo: Cell[][] = [],
  labels = read('labels', true),
  hover: Cell | undefined,
  selected: Cell | undefined;
let times: number[] = [],
  lastOutput: V[] = [];
let custom: Mission,
  customCode = '';
const cam = { x: 0, y: 0, s: 80 };
const base = 80;
const machineCount = () => state.cells.filter((c) => c.id !== 'belt' && c.id !== 'hub').length;
function save() {
  write(slot, state);
}
function deliver(ok: boolean, values: V[]) {
  lastOutput = values;
  if (!ok) return;
  times.push(sim.time);
  if (state.done) return;
  if (!state.done || !mission.count) state.count++;
  if (mission.count && state.count >= mission.count && !state.done) {
    state.done = true;
    state.finishedCost = machineCount();
    state.best = Math.min(state.best ?? Infinity, machineCount());
    save();
    win();
  }
  if (!state.done && (mission.count || state.count % 10 === 0)) save();
  progress();
}
function rebuild() {
  sim = new Factory(state.cells, mission, deliver);
  phase = 0;
  times = [];
  lastOutput = [];
  hover = undefined;
  closeInspect();
  stats();
}
function start(i: number) {
  hide();
  id = i;
  if (i !== -3 && location.hash.startsWith('#order='))
    history.replaceState(null, '', location.pathname + location.search);
  if (i === -3) history.replaceState(null, '', '#order=' + encodeURIComponent(customCode));
  const today = new Date().toLocaleDateString('sv-SE');
  mission = i >= 0 ? levels[i] : i === -1 ? sandbox : i === -2 ? daily(today) : custom;
  slot = i === -2 ? 'day' + today : i === -3 ? 'build' + customCode : 'map' + i;
  state = read(slot, fresh(i));
  undo = [];
  redo = [];
  if (i !== -3) write('active', i);
  if (i >= 0) write('level', i);
  tool = i === 0 ? 'belt' : 'pan';
  dir = 0;
  res = '2';
  $('menu').innerHTML =
    svg(i >= 0 ? 'campaign' : i === -1 ? 'box' : i === -2 ? 'daily' : 'edit') +
    '<span>' +
    (i >= 0 ? 'Campaign' : i === -1 ? 'Sandbox' : i === -2 ? 'Daily' : 'Custom') +
    '</span>' +
    svg('down');
  $('menu').title = 'Game modes and missions';
  rebuild();
  order();
  tools();
  setSpeed(1);
  fit();
  if (state.cells.length === 1) toast('Choose Source to start a new line');
  if (i === 0 && !state.count) for (let k = 0; k < 12; k++) sim.step();
}
function goalHTML(m: Mission, expand = false) {
  return m.target ? notation(m.target, expand) : esc(m.goal);
}
function order() {
  const header =
    id >= 0
      ? 'Order ' + String(id + 1).padStart(2, '0')
      : id === -1
        ? 'Sandbox'
        : id === -2
          ? 'Daily'
          : 'Custom';
  $('order').innerHTML =
    '<div class="sectiontop"><div class="tag">' +
    svg('flag') +
    '<b>' +
    header +
    '</b> · ' +
    (id === -1 ? 'All tools' : domains[mission.d]) +
    '</div>' +
    btn('hint', svg('bulb'), 'Show hint') +
    '</div><h1>' +
    esc(mission.name) +
    '</h1><div class="row"><div class="' +
    (mission.target?.k === 'm' ? 'matrix-target' : '') +
    '">' +
    (mission.target ? 'Deliver ' : '') +
    '<span id="goal">' +
    goalHTML(mission, true) +
    '</span></div><span class="count" id="counter"></span></div>' +
    (mission.count ? '<div class="track"><i id="bar"></i></div>' : '') +
    '<div id="done"></div>';
  progress();
}
function progress() {
  $('counter').textContent = String(state.count) + (mission.count ? ' / ' + mission.count : ' sent');
  if ($('bar')) $('bar').style.width = (100 * state.count) / mission.count + '%';
  $('done').innerHTML = state.done ? btn('win', '✓ Order complete · Review', '', 'dark') : '';
}
let oldStats = '';
function stats() {
  times = times.filter((t) => sim.time - t < 30);
  const statKey = times.length + '|' + machineCount();
  if (statKey === oldStats) return;
  oldStats = statKey;
  $('stats').innerHTML =
    '<span id="rate" title="Accepted shipments per simulated minute, last 10.5 seconds">' +
    svg('speed') +
    Math.round((times.length * 60000) / (350 * 30)) +
    '/min</span><span title="Machines including sources, excluding belts and depot">' +
    svg('machine') +
    machineCount() +
    '</span>';
}
function setSpeed(n: number) {
  speed = n;
  if (n) lastSpeed = n;
  $('speed').innerHTML =
    btn('pause', svg(n ? 'pause' : 'play'), n ? 'Pause (Space)' : 'Resume (Space)', !n ? 'active' : '') +
    [1, 2, 4].map((v) => btn('speed' + v, v + '×', '', n === v ? 'active' : '')).join('');
}
const toolIDs = ['pan', 'belt', 'src', 'add', 'mul', 'more', 'rotate', 'erase'];
const names: Record<string, string> = { pan: 'Move', more: 'Machines', rotate: 'Rotate', erase: 'Remove' };
const name = (t: string) => names[t] || catalog[t][0];
function tools() {
  $('tools').innerHTML = toolIDs
    .map((v, i) => {
      const t = v === 'more' && !toolIDs.includes(tool) ? tool : v;
      return (
        ([1, 6].includes(i) ? '<div class="sep"></div>' : '') +
        btn(
          v,
          '<span class="key">' +
            ['V', 'B', 'S', 'A', 'M', 'E', 'R', 'X'][i] +
            '</span>' +
            (catalog[t] ? img(t, res, t === tool ? dir : 0) : svg(t)) +
            '<span>' +
            name(t) +
            '</span>',
          v === 'more' ? 'Machine library' : name(t),
          tool === t ? 'selected' : '',
        )
      );
    })
    .join('');
  $('edits').innerHTML = ib('undo', 'Undo (Ctrl+Z)') + ib('redo', 'Redo (Ctrl+Shift+Z)');
  ($('edits').children[0] as HTMLButtonElement).disabled = !undo.length;
  ($('edits').children[1] as HTMLButtonElement).disabled = !redo.length;
  world.style.cursor = tool === 'pan' ? 'grab' : 'crosshair';
}
function choose(t: string) {
  hide();
  closeInspect();
  tool = t;
  hover = undefined;
  tools();
  if (t === 'pan') toast('Drag to move · Tap a machine to inspect');
  else if (t === 'belt') toast('Drag to lay belts · Tap Rotate to turn');
  else if (t === 'erase') toast('Tap or drag across machines to remove them');
  else toast(name(t) + ' · Output ' + ['right', 'down', 'left', 'up'][dir]);
}
function win() {
  const total = state.finishedCost ?? machineCount(),
    last = id === levels.length - 1;
  show(
    'Order complete',
    '<div class="tag">' +
      svg('flag') +
      esc(mission.name) +
      '</div><p>' +
      mission.count +
      (mission.paired ? ' pairs' : ' items') +
      ' delivered. ' +
      (total <= mission.par ? 'You met the efficiency target.' : 'Can you do it with fewer machines?') +
      '</p><div class="output">Machines  ' +
      total +
      '    Target  ' +
      mission.par +
      '    Best  ' +
      state.best +
      '</div><div class="actions">' +
      btn('close', 'Keep building', '', 'outline') +
      btn('opt', 'Optimize', '', 'outline') +
      btn(id >= 0 && !last ? 'next' : 'menu', id >= 0 && !last ? 'Next order' : 'All orders', '', 'primary') +
      '</div>',
  );
}
function menu() {
  const n = levels.filter((_, i) => read('map' + i, fresh(i)).done).length;
  show(
    'Factory map',
    '<div class="grid">' +
      btn('load-1', svg('box') + 'Sandbox') +
      btn('load-2', svg('daily') + 'Daily challenge') +
      btn('editor', svg('edit') + 'Order editor') +
      btn('scores', svg('speed') + 'Optimization') +
      '</div><h3>Campaign · ' +
      n +
      ' / ' +
      levels.length +
      '</h3>' +
      domains
        .map(
          (d, k) =>
            '<h3>' +
            symbols[k] +
            ' &nbsp; ' +
            d +
            '</h3>' +
            levels
              .map((m, i) => {
                if (m.d !== k) return '';
                const s = read('map' + i, fresh(i));
                return btn(
                  'load' + i,
                  '<b>' +
                    String(i + 1).padStart(2, '0') +
                    '</b><span>' +
                    m.name +
                    '<small>' +
                    goalHTML(m) +
                    '</small></span><em>' +
                    (s.done ? '✓ ' + s.best + ' ⚙' : s.count ? s.count + ' / ' + m.count : '') +
                    '</em>',
                  '',
                  'level ' + (id === i ? 'chosen' : ''),
                );
              })
              .join(''),
        )
        .join(''),
  );
}
function library(replace?: Cell) {
  show(
    replace ? 'Replace machine' : 'Machine library',
    '<p>New tools unlock by domain. Sandbox gives you every machine.</p>' +
      domains
        .map(
          (d, i) =>
            '<h3>' +
            d +
            (mission.d < i ? ' · Locked' : '') +
            '</h3><div class="grid">' +
            Object.entries(catalog)
              .filter(([k, v]) => v[3] === i && !['src', 'hub', 'belt'].includes(k))
              .map(([k, v]) =>
                btn(
                  'pick-' + k,
                  img(k) + '<span>' + v[0] + '<small>' + v[2] + ' in · ' + v[4] + '</small></span>',
                ).replace('<button', '<button ' + (mission.d < i ? 'disabled' : '')),
              )
              .join('') +
            '</div>',
        )
        .join(''),
  );
  replacing = replace;
}
let replacing: Cell | undefined;
function sources(c?: Cell) {
  show(
    c?.id === 'register' ? 'Choose a seed' : 'Choose a source',
    '<p>' +
      (c?.id === 'register'
        ? 'The seed is sent once each time the line starts.'
        : 'Place a source, then drag a belt from its outlet. Tap a placed source to change its value.') +
      '</p><div class="grid sources">' +
      resources(mission.d)
        .map((r) =>
          btn(
            'raw-' + r,
            img('src', r) +
              (r.startsWith('E') || r === 'I'
                ? '<span class="basis-name">' +
                  (r === 'I' ? 'I' : 'E<sub>' + r.slice(1) + '</sub>') +
                  '</span>' +
                  notation(simSource(r))
                : '<span>' + r + '</span>'),
            '',
            (r.startsWith('E') || r === 'I' ? 'basis ' : '') + (r === (c?.res ?? res) ? 'chosen' : ''),
          ),
        )
        .join('') +
      '</div>',
  );
  replacing = c;
}

function closeInspect() {
  selected = undefined;
  $('inspect').hidden = true;
}
function live() {
  if (!selected) return;
  const n = sim.at(selected.x, selected.y);
  if (!n) return;
  const a = sim.ports(n),
    l = sim.arity(n);
  const current = $('current');
  const inputs = a.map((d) => sim.near(n, d)?.last);
  const arrayMode = [...inputs, n.last, ...(n.received ?? [])].some((v) => v?.k === 'm' || v?.k === 'row');
  const line = (caption: string, value: string, result = false) =>
    '<div class="reading' +
    (result ? ' result' : '') +
    '"><span>' +
    caption +
    '</span><span class="reading-value">' +
    value +
    '</span></div>';
  const ports = inputs
    .map((v, i) =>
      line(
        String.fromCharCode(65 + i) + ' · ' + ['right', 'bottom', 'left', 'top'][a[i]],
        v ? notation(v, true) : '…',
      ),
    )
    .join('');
  const summary =
    l > a.length
      ? 'Connect ' + (l - a.length) + ' more input(s)'
      : n.id === 'hub'
        ? n.received
            ?.map((v, i) =>
              line('Received' + (l > 1 ? ' ' + String.fromCharCode(65 + i) : ''), notation(v, true), true),
            )
            .join('') || 'Waiting for delivery'
        : line('Output', n.last ? notation(n.last, true) : '—', true);
  const status = n.err || (n.out.size ? 'Output blocked' : '');
  const html =
    (n.id === 'hub' && arrayMode && n.received && l === a.length ? '' : ports) +
    summary +
    (status ? '<div class="reading-status' + (n.err ? ' error' : '') + '">' + esc(status) + '</div>' : '');
  // Do not replace a button under a finger as the next delivery comes in.
  if (current.dataset.last !== html) {
    current.innerHTML = html;
    current.dataset.last = html;
  }
  current.classList.toggle('arrays', arrayMode);
}
function inspect(c: Cell) {
  selected = c;
  const n = sim.at(c.x, c.y)!,
    k = c.id;
  const act = (a: string, t: string) => btn(a, t, '', 'outline');
  $('inspect').innerHTML =
    '<div class="sectiontop"><h2>' +
    name(k) +
    '</h2>' +
    btn('dismiss', svg('close'), 'Close') +
    '</div><p>' +
    catalog[k][4] +
    '</p><div class="output" id="current"></div><div class="row">' +
    (k === 'src'
      ? act('change', 'Change value')
      : k === 'register'
        ? act('change', 'Seed · ' + (c.res || '1'))
        : k === 'program'
          ? act('program', 'Edit · ' + (c.program || ['sq']).map((t) => catalog[t][1]).join(' › '))
          : k === 'filter'
            ? act('mode', filters[c.mode || 0])
            : k === 'sum'
              ? act('mode', c.mode ? 'Product' : 'Sum') + act('resetAcc', 'Reset')
              : k === 'hub'
                ? act('editor', 'Create order')
                : act('replace', 'Replace')) +
    (k !== 'hub' ? act('turn', 'Rotate') + act('remove', 'Remove') : '') +
    (sim.arity(n) === 2 ? act('swap', 'Swap A / B') : '') +
    '</div>';
  $('inspect').hidden = false;
  live();
}
function program(c: Cell) {
  const options = Object.keys(catalog).filter(
    (k) =>
      catalog[k][2] === 1 &&
      catalog[k][3] <= mission.d &&
      !['program', 'belt', 'split', 'sum', 'filter', 'register', 'hub'].includes(k),
  );
  const steps = c.program || ['sq'];
  show(
    'Program machine',
    '<p>Operations run from top to bottom. Empty stages pass the item through.</p>' +
      [0, 1, 2, 3]
        .map(
          (i) =>
            '<label for="stage' +
            i +
            '">Stage ' +
            (i + 1) +
            '</label><select id="stage' +
            i +
            '"><option value="">Pass through</option>' +
            options
              .map(
                (k) =>
                  '<option value="' +
                  k +
                  '" ' +
                  (steps[i] === k ? 'selected' : '') +
                  '>' +
                  catalog[k][0] +
                  '</option>',
              )
              .join('') +
            '</select>',
        )
        .join('') +
      '<div class="actions">' +
      btn('close', 'Cancel', '', 'outline') +
      btn('applyProgram', 'Apply program', '', 'primary') +
      '</div>',
  );
  replacing = c;
}
function snapshot() {
  return state.cells.map((c) => ({ ...c }));
}
function updateMap(before: Cell[]) {
  if (JSON.stringify(before) === JSON.stringify(state.cells)) return;
  undo.push(before);
  if (undo.length > 60) undo.shift();
  redo = [];
  changed();
}
function changed() {
  if (mission.count && !state.done && state.count) {
    state.count = 0;
    progress();
    toast('Line changed · New batch started');
  }
  rebuild();
  save();
  tools();
}
function replay(from: Cell[][], to: Cell[][]) {
  if (!from.length) return;
  to.push(snapshot());
  state.cells = from.pop()!;
  changed();
}
function edit(c: Cell, props?: Partial<Cell>, again = false) {
  const before = snapshot();
  if (props) Object.assign(c, props);
  else state.cells.splice(state.cells.indexOf(c), 1);
  updateMap(before);
  hide();
  if (again) inspect(c);
}
function resize() {
  let r = Math.min(devicePixelRatio, 2.25);
  world.width = Math.round(innerWidth * r);
  world.height = Math.round(innerHeight * r);
  ctx.setTransform(r, 0, 0, r, 0, 0);
  fit();
}
function scaleUI() {
  $('percent').textContent = Math.round((cam.s / base) * 100) + '%';
  const guide = $('guide');
  const x = cam.x + 2 * cam.s,
    y = cam.y - 0.74 * cam.s;
  guide.hidden = !(gap() && x > 70 && x < innerWidth - 70 && y > 110 && y < innerHeight - 60 && !selected);
  guide.style.left = x + 'px';
  guide.style.top = y + 'px';
  guide.textContent = 'Place a belt here';
}
function gap() {
  return id === 0 && !state.count && !sim.at(2, 0) && !!sim.at(1, 0) && !!sim.at(3, 0);
}
function zoom(f: number, x = innerWidth / 2, y = innerHeight / 2) {
  const s = Math.max(Math.min(cam.s, 8), Math.min(220, cam.s * f));
  cam.x = x + ((cam.x - x) * s) / cam.s;
  cam.y = y + ((cam.y - y) * s) / cam.s;
  cam.s = s;
  scaleUI();
}
function fit() {
  let x1 = -5,
    x2 = 5,
    y1 = -2,
    y2 = 2;
  for (const c of state.cells) {
    x1 = Math.min(x1, c.x);
    x2 = Math.max(x2, c.x);
    y1 = Math.min(y1, c.y);
    y2 = Math.max(y2, c.y);
  }
  const top = $('order').getBoundingClientRect().bottom + 10;
  const bottom = $('tools').getBoundingClientRect().top - 10;
  const mid = (top + bottom) / 2;
  cam.s = Math.max(0.1, Math.min(98, innerWidth / (x2 - x1 + 2.9), (bottom - top) / (y2 - y1 + 1.65)));
  cam.x = innerWidth / 2 - ((x2 + x1) / 2) * cam.s;
  cam.y = mid - ((y1 + y2) / 2) * cam.s - 0.09 * cam.s;
  scaleUI();
}
type Point = { x: number; y: number };
const grid = ({ x, y }: Point) => ({
  x: Math.round((x - cam.x) / cam.s),
  y: Math.round((y - cam.y) / cam.s),
});
const points = new Map<number, Point>();
let gesture:
  | { start: Point; prev: Point; last: Point; drag: boolean; pan: boolean; del: boolean; before: Cell[] }
  | undefined;
let pinching = false;
const find = (p: Point) => state.cells.find((a) => a.x === p.x && a.y === p.y);
function place(p: Point, t: string, d = dir) {
  const old = find(p);
  if (t === 'erase') {
    if (old && old.id !== 'hub') state.cells.splice(state.cells.indexOf(old), 1);
    return;
  }
  if (old) {
    if (old.id === 'belt' && t === 'belt') old.dir = d;
    return;
  }
  if (state.cells.length >= 2500) {
    toast('Construction limit reached');
    return;
  }
  state.cells.push({ ...p, id: t, dir: d, res: t === 'src' ? res : undefined });
}
function tap(p: Point) {
  const c = find(p);
  if (c && tool !== 'erase') {
    inspect(c);
    scaleUI();
    return;
  }
  closeInspect();
  if (tool === 'pan') return;
  const before = snapshot();
  place(p, tool);
  updateMap(before);
  scaleUI();
}
function stroke(from: Point, to: Point, del: boolean, start: Point) {
  let { x, y } = from;
  while (x !== to.x || y !== to.y) {
    const d = Math.abs(to.x - x) >= Math.abs(to.y - y) ? (to.x > x ? 0 : 2) : to.y > y ? 1 : 3;
    const p = { x, y },
      old = find(p);
    if (old && old.id !== 'hub' && old.id !== 'belt' && !del && p.x === start.x && p.y === start.y)
      old.dir = d;
    place(p, del ? 'erase' : 'belt', d);
    x += dx[d];
    y += dy[d];
    place({ x, y }, del ? 'erase' : 'belt', d);
  }
}
world.oncontextmenu = (e) => e.preventDefault();
world.onpointerdown = (e) => {
  e.preventDefault();
  world.setPointerCapture(e.pointerId);
  const p = { x: e.clientX, y: e.clientY };
  points.set(e.pointerId, p);
  hover = undefined;
  if (points.size > 1) {
    if (gesture?.drag && !gesture.pan) {
      state.cells = gesture.before;
      rebuild();
    }
    gesture = undefined;
    pinching = true;
    return;
  }
  const del = e.button === 2 || tool === 'erase';
  gesture = {
    start: p,
    prev: p,
    last: grid(p),
    pan: !del && (tool === 'pan' || e.button === 1 || e.shiftKey),
    del,
    drag: false,
    before: snapshot(),
  };
};
world.onpointermove = (e) => {
  const p = { x: e.clientX, y: e.clientY },
    g = gesture,
    cell = grid(p);
  if (!points.has(e.pointerId)) {
    if (e.pointerType === 'mouse') hover = { ...cell, id: tool, dir, res };
    return;
  }
  const old = [...points.values()];
  points.set(e.pointerId, p);
  if (pinching) {
    if (points.size === 2) {
      const [a, b] = old,
        [l, r] = [...points.values()],
        dist = (u: Point, v: Point) => Math.hypot(u.x - v.x, u.y - v.y);
      const x = (a.x + b.x) / 2,
        y = (a.y + b.y) / 2;
      zoom(dist(l, r) / Math.max(1, dist(a, b)), x, y);
      cam.x += (l.x + r.x) / 2 - x;
      cam.y += (l.y + r.y) / 2 - y;
      scaleUI();
    }
    return;
  }
  if (!g) return;
  if (Math.hypot(p.x - g.start.x, p.y - g.start.y) > 6) g.drag = true;
  if (g.drag) {
    closeInspect();
    if (g.pan || (!g.del && tool !== 'belt')) {
      cam.x += p.x - g.prev.x;
      cam.y += p.y - g.prev.y;
      scaleUI();
    } else if (g.last.x !== cell.x || g.last.y !== cell.y) {
      stroke(g.last, cell, g.del, grid(g.start));
      g.last = cell;
      rebuild();
    }
  }
  g.prev = p;
};
world.onpointerleave = () => (hover = undefined);
world.onpointerup = (e) => {
  const g = gesture;
  points.delete(e.pointerId);
  if (!points.size) pinching = false;
  gesture = undefined;
  if (!g) return;
  if (g.drag) {
    updateMap(g.before);
    return;
  }
  if (e.button === 2) {
    place(g.last, 'erase');
    updateMap(g.before);
  } else tap(g.last);
};
world.onpointercancel = (e) => {
  points.delete(e.pointerId);
  if (!points.size) pinching = false;
  if (gesture?.drag) updateMap(gesture.before);
  gesture = undefined;
};
world.addEventListener(
  'wheel',
  (e) => {
    e.preventDefault();
    zoom(Math.exp(-e.deltaY * (e.ctrlKey ? 0.009 : e.deltaMode ? 0.08 : 0.0015)), e.clientX, e.clientY);
  },
  { passive: false },
);
let macScale = 1;
for (const type of ['gesturestart', 'gesturechange', 'gestureend'])
  world.addEventListener(
    type,
    (e) => {
      e.preventDefault();
      const ev = e as Event & { scale: number; clientX: number; clientY: number };
      if (type === 'gesturestart') macScale = 1;
      if (type === 'gesturechange' && !pinching && ev.scale > 0) {
        zoom(ev.scale / macScale, ev.clientX || innerWidth / 2, ev.clientY || innerHeight / 2);
        macScale = ev.scale;
      }
    },
    { passive: false },
  );
function editor() {
  const v = lastOutput[0];
  show(
    'Order editor',
    '<p>Capture a depot delivery as an exact target or enter coefficients below. Share the resulting link with another builder.</p><label for="type">Target type</label><select id="type">' +
      [
        'Integer',
        'Rational',
        'Complex · real, imaginary',
        'Polynomial · constant first',
        'Matrix · row by row',
      ]
        .map((s, i) => '<option value="' + i + '">' + s + '</option>')
        .join('') +
      (v && v.k !== 'row'
        ? '<option selected value="5">Capture · ' +
          (v.k === 'm' ? 'Delivered matrix' : esc(str(v))) +
          '</option>'
        : '') +
      '</select><div id="plain-values"><label for="values">Values separated by commas · fractions allowed</label><input id="values" value="11" maxlength="160"></div><div id="matrix-fields" hidden></div><div id="matrix-preview" hidden></div><label for="copies">Batch size · 1 to 99</label><input id="copies" type="number" min="1" max="99" value="8"><label for="par">Machine target · 1 to 99</label><input id="par" type="number" value="5" min="1" max="99"><p id="validation" class="error"></p><div class="actions">' +
      btn('share', 'Create link', '', 'outline') +
      btn('build', 'Play order', '', 'primary') +
      '</div><div id="link"></div>',
  );
  const select = $('type') as HTMLSelectElement,
    box = $('values') as HTMLInputElement;
  const fields = $('matrix-fields'),
    preview = $('matrix-preview');
  fields.innerHTML =
    '<label>Matrix entries · fractions allowed</label>' +
    arrayFrame(
      ['1', '2', '0', '1']
        .map(
          (value, i) =>
            '<input aria-label="Row ' +
            (1 + (i >> 1)) +
            ', column ' +
            (1 + (i % 2)) +
            '" maxlength="98" value="' +
            value +
            '" autocomplete="off" spellcheck="false">',
        )
        .join(''),
    );
  const updateEntries = () => {
    const raw = Array.from(fields.querySelectorAll('input'), (el) => el.value.trim().replaceAll('−', '-'));
    box.value = raw.join(',');
    $('link').innerHTML = '';
    try {
      const coeffs = raw.map((text) => {
        if (!/^[-+]?\d{1,48}(\/\d{1,48})?$/.test(text)) throw Error();
        const [n, d = '1'] = text.split('/');
        return q(BigInt(n), BigInt(d));
      });
      preview.innerHTML = notation(make('m', ...coeffs));
    } catch {
      preview.textContent = 'Enter four integers or fractions with nonzero denominators.';
    }
  };
  fields.oninput = updateEntries;
  const refresh = () => {
    const manual = select.value === '4',
      captured = select.value === '5' && v?.k === 'm';
    $('plain-values').hidden = manual || captured;
    fields.hidden = !manual;
    preview.hidden = !manual && !captured;
    $('link').innerHTML = '';
    $('validation').textContent = '';
    box.disabled = select.value === '5';
    box.value = ['11', '7/5', '3, -2', '4, 10, 6', '1, 2, 0, 1', v ? str(v) : ''][+select.value];
    if (manual) updateEntries();
    if (captured) preview.innerHTML = notation(v);
  };
  select.onchange = refresh;
  refresh();
}
function parseCode(data: string) {
  if (data.length > 1800) throw Error();
  const [d, k, raw, count, par] = JSON.parse(data);
  if (
    !Number.isInteger(d) ||
    d < 0 ||
    d > 4 ||
    !Array.isArray(raw) ||
    !['n', 'c', 'p', 'm', 'sqrt', 'rad', 'angle'].includes(k) ||
    ![count, par].every((x) => Number.isInteger(x) && x >= 1 && x <= 99)
  )
    throw Error();
  if (
    k === 'p'
      ? raw.length < 2 || raw.length > 17
      : raw.length !== ({ n: 1, c: 2, m: 4, sqrt: 1, rad: 3, angle: 2 } as Record<string, number>)[k]
  )
    throw Error();
  const v = make(
    k,
    ...raw.map((x) => {
      if (typeof x !== 'string' || !/^[-+]?\d{1,48}(\/\d{1,48})?$/.test(x.trim())) throw Error();
      const [a, b = '1'] = x.trim().split('/');
      return q(BigInt(a), BigInt(b));
    }),
  );
  if (!d && v.v[0][1] !== 1n) throw Error();
  if (d < ({ n: 0, c: 2, p: 3, m: 4, sqrt: 2, rad: 2, angle: 2 } as Record<string, number>)[k]) throw Error();
  custom = exact(
    'Custom order',
    d,
    v,
    'Combine raw sources to match the exact target. The machine target is optional.',
    par,
    count,
  );
  customCode = data;
}
function createShare(play: boolean) {
  try {
    const val = (id: string) => ($(id) as HTMLInputElement).value;
    let d = +val('type'),
      k = ['n', 'n', 'c', 'p', 'm'][d],
      raw = val('values').split(',');
    if (d === 5) {
      const v = lastOutput[0];
      k = v.k;
      d = mission.d;
      raw = v.v.map(([x, y]) => x + '/' + y);
    }
    parseCode(JSON.stringify([d, k, raw, +val('copies'), +val('par')]));
    if (play) {
      start(-3);
      return;
    }
    $('validation').textContent = '';
    $('link').innerHTML =
      '<label for="url">Share this order</label><input readonly id="url"><div class="actions">' +
      btn('copy', 'Copy link', '', 'dark') +
      '</div>';
    ($('url') as HTMLInputElement).value =
      location.href.split('#')[0] + '#order=' + encodeURIComponent(customCode);
  } catch {
    $('validation').textContent = 'Check the number of coefficients, denominators, batch size and target.';
  }
}
function help() {
  show(
    'How to play',
    '<p>Build a line that repeatedly delivers the target to the yellow depot. A change to the layout restarts the current batch.</p><h3>1 · Supply</h3><p>Choose Source, select a raw item and tap a free tile. The small triangle marks the outlet. Tap any machine to inspect it, rotate it or change its settings.</p><h3>2 · Connect</h3><p>Select Belt. Drag from a source to a machine, then from the machine to the depot. Belts turn as you drag. Leave at least one tile for each machine. Tap a belt to replace it with a processor.</p><h3>3 · Process</h3><p>Feed different sides for A and B. Facing right, the input order is top, left, bottom. Inspect to swap. Each belt accepts one stream. Splitters copy the rear input to connected outputs.</p><h3>4 · Optimize</h3><p>Sources produce one item every three ticks. An idle line may be waiting for input or backed up. Inspect a red warning to find the cause. The rate measures accepted deliveries over 30 ticks.</p><h3>Feedback loops</h3><p>Connect a Register to Add and feed 1 into its other side. Send the sum to a Splitter. Loop one output back to the Register and send the other to the depot. The register supplies the starting value. Any layout change restarts the simulation.</p><h3>Controls</h3><p>Pinch or scroll to zoom the floor. Use Move or Shift-drag to pan. Right-click removes a tile. R turns the build direction, V selects Move, B selects Belt and Space pauses. Undo with Ctrl or ⌘ + Z.</p><p>Each order has its own local save. In Sandbox all tools are available. The editor can capture an item from the depot.</p>',
  );
}
function settings() {
  show(
    'Workshop settings',
    '<p>Version ' +
      version +
      ' · ' +
      (storageOK ? 'Autosave on this device' : 'Storage unavailable') +
      '</p><div class="actions">' +
      btn('labels', 'Labels · ' + (labels ? 'On' : 'Off'), '', 'outline') +
      btn('manual', 'Save now', '', 'outline') +
      '</div><h3>Current floor</h3><p>Reset returns to the starting layout. Clear removes all machines except the depot. Both keep your best score.</p><div class="actions">' +
      btn('reset', 'Reset layout', '', 'outline') +
      btn('clear', 'Clear floor', '', 'outline') +
      '</div><div class="actions">' +
      btn('menu', 'Game modes', '', 'dark') +
      btn('help', 'How to play', '', 'outline') +
      '</div>',
  );
}
function dispatch(a: string) {
  const c = selected!;
  if (a.startsWith('load')) {
    start(+a.slice(4));
    return;
  }
  if (a.startsWith('speed')) {
    setSpeed(+a.slice(5));
    return;
  }
  if (a.startsWith('pick-') || a.startsWith('raw-')) {
    const raw = a.startsWith('raw-'),
      v = a.split('-')[1];
    if (replacing)
      edit(replacing, raw ? { res: v } : { id: v, mode: 0, flip: false, program: undefined, res: undefined });
    else {
      if (raw) res = v;
      choose(raw ? 'src' : v);
    }
    replacing = undefined;
    return;
  }
  switch (a) {
    case 'menu':
      menu();
      break;
    case 'help':
      help();
      break;
    case 'settings':
      settings();
      break;
    case 'labels':
      labels = !labels;
      write('labels', labels);
      settings();
      break;
    case 'manual':
      save();
      hide();
      toast(storageOK ? 'Workshop saved' : 'Local storage unavailable');
      break;
    case 'reset':
    case 'clear':
      show(
        a === 'clear' ? 'Clear this floor?' : 'Reset this floor?',
        '<p>This starts a new batch. Your best score will be kept.</p><div class="actions">' +
          btn('close', 'Cancel', '', 'outline') +
          btn(a === 'clear' ? 'clearYes' : 'resetYes', 'Confirm', '', 'primary') +
          '</div>',
      );
      break;
    case 'resetYes':
    case 'clearYes': {
      const before = snapshot();
      state.cells = layout(a === 'clearYes' ? -1 : id);
      state.done = false;
      state.count = 0;
      updateMap(before);
      hide();
      rebuild();
      order();
      tools();
      fit();
      save();
      break;
    }
    case 'win':
      win();
      break;
    case 'opt':
      state.done = false;
      state.count = 0;
      hide();
      rebuild();
      order();
      save();
      break;
    case 'next':
      start(id + 1);
      break;
    case 'scores':
      show(
        'Optimization',
        '<p>Finish a batch at or below the machine target. Belts and the depot are free. Choose an order to improve your record.</p>' +
          levels
            .map((m, i) => {
              const best = read('map' + i, fresh(i)).best;
              return btn(
                'load' + i,
                '<span>' +
                  m.name +
                  '</span><em>' +
                  (best && best <= m.par ? '★ ' : '') +
                  (best || '—') +
                  ' / ' +
                  m.par +
                  '</em>',
                '',
                'level',
              );
            })
            .join(''),
      );
      break;
    case 'editor':
      editor();
      break;
    case 'share':
    case 'build':
      createShare(a === 'build');
      break;
    case 'copy': {
      const input = $('url') as HTMLInputElement;
      input.select();
      navigator.clipboard
        ?.writeText(input.value)
        .then(() => {
          $('link').querySelector('button')!.textContent = 'Copied';
        })
        .catch(() => input.select());
      break;
    }
    case 'pause':
      setSpeed(speed ? 0 : lastSpeed);
      break;
    case 'plus':
      zoom(1.2);
      break;
    case 'minus':
      zoom(1 / 1.2);
      break;
    case 'fit':
      fit();
      break;
    case 'undo':
      replay(undo, redo);
      break;
    case 'redo':
      replay(redo, undo);
      break;
    case 'close':
      hide();
      break;
    case 'dismiss':
      closeInspect();
      break;
    case 'hint':
      show(
        mission.name,
        '<div class="output">' +
          goalHTML(mission) +
          '</div><p>' +
          mission.hint +
          '</p>' +
          (mission.par ? '<p>Efficiency target · ' + mission.par + ' machines, including sources.</p>' : '') +
          '<div class="actions">' +
          btn('help', 'How to play', '', 'outline') +
          btn('close', 'Back to work', '', 'primary') +
          '</div>',
      );
      break;
    case 'guide':
      tool = 'belt';
      dir = 0;
      tap({ x: 2, y: 0 });
      break;
    case 'more':
      library();
      break;
    case 'program':
      program(c);
      break;
    case 'applyProgram':
      if (replacing)
        edit(
          replacing,
          { program: [0, 1, 2, 3].map((i) => ($('stage' + i) as HTMLSelectElement).value).filter(Boolean) },
          true,
        );
      replacing = undefined;
      break;
    case 'replace':
      library(c);
      break;
    case 'src':
      sources();
      break;
    case 'change':
      sources(c);
      break;
    case 'remove':
      edit(c);
      break;
    case 'swap':
      edit(c, { flip: !c.flip }, true);
      break;
    case 'mode':
      edit(c, { mode: ((c.mode || 0) + 1) % (c.id === 'sum' ? 2 : filters.length) }, true);
      break;
    case 'resetAcc': {
      const n = sim.at(c.x, c.y)!;
      n.acc = undefined;
      toast('Accumulator reset');
      break;
    }
    case 'turn':
      edit(c, { dir: (c.dir + 1) % 4 }, true);
      break;
    case 'rotate':
      if (c && c.id !== 'hub') dispatch('turn');
      else {
        dir = (dir + 1) % 4;
        if (!catalog[tool]) tool = 'belt';
        choose(tool);
      }
      break;
    case 'install':
      installApp();
      break;
    case 'update':
      updateApp();
      break;
    default:
      if (toolIDs.includes(a)) choose(a);
  }
  scaleUI();
}
document.addEventListener('click', (e) => {
  const b = (e.target as HTMLElement).closest('button');
  if (b?.dataset.a === 'magnify') {
    const value = b.querySelector('.math-array')!;
    const title = value.querySelector('.array-body')!.childElementCount === 4 ? 'Matrix' : 'Row vector';
    $('toast').hidden = true;
    modal.innerHTML =
      '<div class="sectiontop"><h2>' +
      title +
      '</h2>' +
      btn('close', svg('close'), 'Close', 'close') +
      '</div><div class="magnified">' +
      value.outerHTML +
      '</div>';
    modal.showModal();
    return;
  }
  if (b) dispatch(b.dataset.a || b.id);
  if (e.target === modal) {
    const r = modal.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) hide();
  }
});
window.addEventListener('keydown', (e) => {
  if (modal.open) return;
  const k = e.key.toLowerCase();
  if (e.metaKey || e.ctrlKey) {
    if (k === 'z') {
      e.preventDefault();
      dispatch(e.shiftKey ? 'redo' : 'undo');
    }
    return;
  }
  const a = (
    {
      v: 'pan',
      s: 'src',
      b: 'belt',
      m: 'mul',
      a: 'add',
      e: 'more',
      r: 'rotate',
      x: 'erase',
      ' ': 'pause',
      '+': 'plus',
      '=': 'plus',
      '-': 'minus',
      '0': 'fit',
      escape: 'pan',
      '?': 'help',
    } as Record<string, string>
  )[k];
  if (a) {
    e.preventDefault();
    dispatch(a);
  }
});

let installPrompt: any,
  reg: ServiceWorkerRegistration | undefined,
  reloading = false;
const installed = () => matchMedia('(display-mode: standalone)').matches || (navigator as any).standalone;
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  installPrompt = e;
});
window.addEventListener('appinstalled', () => {
  installPrompt = null;
  $('install').hidden = true;
  toast('Installed');
});
async function installApp() {
  if (installPrompt) {
    await installPrompt.prompt();
    installPrompt = null;
  } else
    show(
      'Install Mathematica Factory',
      '<h3>iPhone & iPad</h3><p>Open in Safari, tap Share, then Add to Home Screen. Enable Open as Web App if offered.</p><h3>Mac</h3><p>In Safari choose File, then Add to Dock. Chrome users can choose Install from the address bar or browser menu.</p><h3>Android & desktop</h3><p>Open the browser menu and choose Install app or Add to Home screen. If unavailable, open this page in Chrome or Edge.</p>',
    );
}
function ready() {
  $('update').classList.add('new');
  $('update').title = 'Update available';
}
function watch() {
  const worker = reg?.installing;
  if (reg?.waiting && navigator.serviceWorker.controller) ready();
  worker?.addEventListener('statechange', () => {
    if (worker.state === 'installed' && navigator.serviceWorker.controller) ready();
  });
}
async function updateApp() {
  save();
  try {
    if (!reg) throw Error();
    if (!reg.waiting) await reg.update();
    const w = reg.installing;
    if (w)
      await new Promise<void>((ok, err) =>
        w.addEventListener('statechange', () => {
          if (w.state === 'installed' || w.state === 'activated') ok();
          if (w.state === 'redundant') err();
        }),
      );
    if (reg.waiting) {
      save();
      reloading = true;
      reg.waiting.postMessage('activate');
      toast('Applying update…');
    } else toast('Up to date · v' + version);
  } catch {
    toast('Could not check for updates. Check your connection.');
  }
}
if ('serviceWorker' in navigator) {
  navigator.serviceWorker
    .register('./sw.js', { updateViaCache: 'none' })
    .then((r) => {
      reg = r;
      watch();
      reg.addEventListener('updatefound', watch);
    })
    .catch(() => toast('Offline mode unavailable'));
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (reloading) location.reload();
    else if (reg?.active && $('update').classList.contains('new')) {
      save();
      location.reload();
    }
  });
}
for (const a of ['install', 'update', 'settings', 'help'])
  $(a).innerHTML =
    svg(a) +
    (['install', 'update'].includes(a)
      ? '<span>' + (a === 'install' ? 'Install' : 'Update') + '</span>'
      : '');
$('install').hidden = !!installed();
$('zoom').innerHTML =
  ib('minus', 'Zoom out') +
  '<span id="percent"></span>' +
  ib('plus', 'Zoom in') +
  ib('fit', 'Fit factory (0)');
const init = () => {
  if (location.hash.startsWith('#order=')) {
    try {
      parseCode(decodeURIComponent(location.hash.slice(7)));
      start(-3);
      return;
    } catch {
      toast('Invalid order link');
    }
  }
  start(read('active', 0));
};
init();
resize();
document.fonts.ready.then(() => {
  iconCache.clear();
  tools();
  fit();
});
window.onresize = resize;
window.onhashchange = init;
window.onpagehide = save;
document.onvisibilitychange = () => {
  if (document.hidden) save();
  else reg?.update().catch(() => {});
};
let then = performance.now(),
  lastGap = false;
function render(now: number) {
  const elapsed = Math.min(250, now - then);
  then = now;
  if (speed && !modal.open && !gesture?.drag && !pinching && !document.hidden) {
    phase += (speed * elapsed) / 350;
    while (phase >= 1 && !modal.open) {
      phase--;
      sim.step();
      stats();
      live();
    }
  }
  if (gap() !== lastGap) {
    scaleUI();
    lastGap = gap();
  }
  paint(ctx, innerWidth, innerHeight, cam, sim, phase, hover, gap(), labels);
  requestAnimationFrame(render);
}
requestAnimationFrame(render);
