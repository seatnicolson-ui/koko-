'use strict';

/* ============================================================
   心屿 · app.js
   纯前端、纯本地：所有数据存于 localStorage，不联网。
   ============================================================ */

/* ---------- 基础工具 ---------- */
const STORE_KEY = 'xinyu.v1';
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => (
  { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
));
const uid = () => (window.crypto && crypto.randomUUID
  ? crypto.randomUUID()
  : 'id-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8));
const pad2 = (n) => String(n).padStart(2, '0');
const isoOf = (d) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
const parseISO = (s) => {
  const parts = String(s || '').split('-').map(Number);
  return new Date(parts[0] || 1970, (parts[1] || 1) - 1, parts[2] || 1);
};
const today = () => { const n = new Date(); return new Date(n.getFullYear(), n.getMonth(), n.getDate()); };
const nowISO = () => isoOf(today());
const diffDays = (a, b) => Math.round((b - a) / 86400000);
const clamp = (n, a, b) => Math.min(b, Math.max(a, n));

const WEEK = ['日', '一', '二', '三', '四', '五', '六'];

function fmtDate(s, full) {
  if (!s) return '';
  const d = parseISO(s);
  if (isNaN(d.getTime())) return '';
  const y = d.getFullYear(), m = d.getMonth() + 1, day = d.getDate();
  if (full || y !== today().getFullYear()) return `${y} 年 ${m} 月 ${day} 日`;
  return `${m} 月 ${day} 日`;
}
function fmtDateWeek(s) {
  if (!s) return '';
  const d = parseISO(s);
  return `${fmtDate(s, true)} · 周${WEEK[d.getDay()]}`;
}
const WEEK_DAYS = ['日', '一', '二', '三', '四', '五', '六'];

/* ---------- 常量 ---------- */
const HOBBY_CATS = ['音乐', '电影', '书籍', '美食', '运动', '游戏', '旅行', '手作', '其他'];
const DATE_TYPES = ['在一起', '初见', '生日', '约定', '节日', '其他'];
const MOODS = ['开心', '心动', '平静', '感动', '想她', '小别扭'];
const GIFT_STATUS = ['想送', '已送'];

const VIEWS = [
  { key: 'overview', label: '总览', icon: 'home', sub: '把关于她的一切，放在伸手可及的地方。' },
  { key: 'profile', label: '她的档案', icon: 'user', sub: '基本信息、喜欢的与避开的，都在这里。' },
  { key: 'hobbies', label: '爱好', icon: 'music', sub: '她喜欢的东西，值得被记住。' },
  { key: 'traits', label: '性格', icon: 'spark', sub: '她如何感受世界，以及怎样和她相处。' },
  { key: 'dates', label: '纪念日', icon: 'calendar', sub: '重要的日子，提前准备。' },
  { key: 'memories', label: '回忆', icon: 'book', sub: '一起走过的时间，慢慢长成故事。' },
  { key: 'gifts', label: '礼物', icon: 'gift', sub: '想送的和送过的，都留个底。' }
];

const COLLECTIONS = { hobby: 'hobbies', trait: 'traits', date: 'dates', memory: 'memories', gift: 'gifts' };

/* ---------- 图标 ---------- */
const ICONS = {
  home: '<path d="M3 10.5 12 3l9 7.5V21a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/>',
  user: '<circle cx="12" cy="8" r="3.4"/><path d="M4.8 20c.6-3.6 3.4-5.6 7.2-5.6s6.6 2 7.2 5.6"/>',
  music: '<path d="M9 18V5l11-2v13"/><circle cx="6.5" cy="18" r="2.6"/><circle cx="17.5" cy="16" r="2.6"/>',
  spark: '<path d="m12 3 2.2 5.9L20 11l-5.8 2.1L12 19l-2.2-5.9L4 11l5.8-2.1z"/>',
  calendar: '<rect x="3.5" y="5" width="17" height="16" rx="2.5"/><path d="M8 3v4M16 3v4M3.5 10h17"/>',
  book: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15.5H6.5A2.5 2.5 0 0 0 4 21z"/><path d="M4 18.5V5.5"/>',
  gift: '<rect x="3.5" y="9" width="17" height="12" rx="2"/><path d="M3.5 13.5h17M12 9v12"/><path d="M12 9C10 9 8.6 7.9 8.6 6.4 8.6 5.3 9.4 4.5 10.4 4.5c1.5 0 2.6 2 2.6 4.5 0-2.5 1.1-4.5 2.6-4.5 1 0 1.8.8 1.8 1.9C17.4 7.9 15 9 12 9z"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  settings: '<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2.2"/><circle cx="8" cy="17" r="2.2"/>',
  edit: '<path d="M4 20h4l10.5-10.5a2.1 2.1 0 0 0-3-3L5 17z"/><path d="m13.5 6.5 3 3"/>',
  trash: '<path d="M4 7h16M9 7V4.5h6V7M6 7l1 13h10l1-13"/>',
  heart: '<path d="M12 20s-7.5-4.4-7.5-9.4A4.1 4.1 0 0 1 12 8a4.1 4.1 0 0 1 7.5 2.6C19.5 15.6 12 20 12 20z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M4.6 4.6l1.4 1.4M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4 6 18M18 6l1.4-1.4"/>',
  moon: '<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/>',
  close: '<path d="M6 6l12 12M18 6 6 18"/>'
};
function icon(name, size = 18) {
  return `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor"
    stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ''}</svg>`;
}

/* ---------- 状态 ---------- */
function defaultProfile() {
  return {
    nickname: '', name: '', birthday: '', mbti: '', together: '',
    city: '', occupation: '', likes: '', dislikes: '', taboos: '', notes: ''
  };
}
function blankState() {
  return {
    version: 1,
    profile: defaultProfile(),
    hobbies: [], traits: [], dates: [], memories: [], gifts: [],
    settings: { theme: 'dusk', bg: null, onboarded: false },
    meta: { createdAt: Date.now() }
  };
}
function normalize(raw) {
  const s = Object.assign(blankState(), raw || {});
  s.profile = Object.assign(defaultProfile(), s.profile || {});
  s.settings = Object.assign({ theme: 'dusk', bg: null, onboarded: false }, s.settings || {});
  if (s.settings.theme !== 'dawn') s.settings.theme = 'dusk';
  ['hobbies', 'traits', 'dates', 'memories', 'gifts'].forEach((k) => {
    if (!Array.isArray(s[k])) s[k] = [];
    s[k] = s[k].filter((x) => x && typeof x === 'object').map((x) => Object.assign({ id: uid() }, x));
  });
  if (!s.meta || typeof s.meta !== 'object') s.meta = { createdAt: Date.now() };
  return s;
}

let state = load();
function load() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    return raw ? normalize(JSON.parse(raw)) : blankState();
  } catch (e) {
    console.warn('[心屿] 读取本地数据失败', e);
    return blankState();
  }
}
function persist() {
  try {
    state.meta = state.meta || {};
    state.meta.savedAt = Date.now();
    localStorage.setItem(STORE_KEY, JSON.stringify(state));
    return true;
  } catch (e) {
    toast('保存失败：本地存储空间可能已满，先移除背景图或导出备份');
    return false;
  }
}
function storageProbe() {
  try {
    const k = '__xinyu_probe__';
    localStorage.setItem(k, '1');
    const ok = localStorage.getItem(k) === '1';
    localStorage.removeItem(k);
    return ok;
  } catch (e) { return false; }
}
function savedAtText() {
  const t = state.meta && state.meta.savedAt;
  if (!t) return '还没有成功保存过';
  const d = new Date(t);
  return `${d.getFullYear()} 年 ${d.getMonth() + 1} 月 ${d.getDate()} 日 ${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
}
function showStorageWarning() {
  if (document.getElementById('storageWarn')) return;
  const bar = document.createElement('div');
  bar.id = 'storageWarn';
  bar.className = 'storage-warn';
  bar.setAttribute('role', 'alert');
  bar.innerHTML = '⚠ 当前打开方式无法保存数据（浏览器禁用了本地存储）。请改用 Chrome 浏览器打开网址，或先导出备份；本次填写的内容关闭后可能会丢失。';
  document.body.appendChild(bar);
  document.body.classList.add('has-storage-warn');
}
let saveTimer = null;
function save() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(persist, 120);
}
function flush() {
  clearTimeout(saveTimer);
  persist();
}
window.addEventListener('beforeunload', flush);
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') flush(); });

/* ---------- 视图状态 ---------- */
let CURRENT = 'overview';
let snippet = null;
let hobbyFilter = '全部';
let pendingOk = null;
let deferredPrompt = null;

window.addEventListener('beforeinstallprompt', (ev) => { ev.preventDefault(); deferredPrompt = ev; });
window.addEventListener('appinstalled', () => { deferredPrompt = null; toast('已添加到桌面'); });

/* ---------- 小工具 ---------- */
function chip(text) { return `<span class="chip">${esc(text)}</span>`; }
function hearts(n) {
  n = clamp(parseInt(n, 10) || 0, 0, 5);
  return `<span class="hearts" aria-label="喜欢程度 ${n}/5">${'♥'.repeat(n)}<span class="dim">${'♥'.repeat(5 - n)}</span></span>`;
}
function editBtn(type, id, label) {
  return `<button class="icon-btn sm edit-float" data-action="edit" data-type="${type}" data-id="${esc(id)}" title="${esc(label || '编辑')}" aria-label="编辑">${icon('edit', 15)}</button>`;
}
function anyData() {
  const p = state.profile;
  const hasProfile = Object.keys(p).some((k) => String(p[k] || '').trim());
  return hasProfile || state.hobbies.length + state.traits.length + state.dates.length + state.memories.length + state.gifts.length > 0;
}

function zodiacOf(isoStr) {
  if (!isoStr) return '';
  const d = parseISO(isoStr);
  const list = [
    ['水瓶', 1, 20], ['双鱼', 2, 19], ['白羊', 3, 21], ['金牛', 4, 20], ['双子', 5, 21],
    ['巨蟹', 6, 22], ['狮子', 7, 23], ['处女', 8, 23], ['天秤', 9, 23], ['天蝎', 10, 24],
    ['射手', 11, 23], ['摩羯', 12, 22]
  ];
  const m = d.getMonth() + 1, day = d.getDate();
  let name = '摩羯';
  for (let i = 0; i < list.length; i++) {
    const it = list[i];
    if (m > it[1] || (m === it[1] && day >= it[2])) name = it[0];
  }
  return name + '座';
}
function ageOf(isoStr) {
  if (!isoStr) return null;
  const d = parseISO(isoStr), t = today();
  let age = t.getFullYear() - d.getFullYear();
  const before = (t.getMonth() < d.getMonth()) || (t.getMonth() === d.getMonth() && t.getDate() < d.getDate());
  if (before) age--;
  return age > 0 && age < 130 ? age : null;
}
function daysUntil(isoStr, repeat) {
  const t = today();
  const d = parseISO(isoStr);
  if (!repeat) return diffDays(t, new Date(d.getFullYear(), d.getMonth(), d.getDate()));
  let next = new Date(t.getFullYear(), d.getMonth(), d.getDate());
  if (next < t) next = new Date(t.getFullYear() + 1, d.getMonth(), d.getDate());
  return diffDays(t, next);
}
function nextDate() {
  const items = state.dates.map((d) => Object.assign({}, d, {
    days: daysUntil(d.date, !!d.repeat),
    repeat: !!d.repeat
  }));
  return items.filter((x) => x.days >= 0).sort((a, b) => a.days - b.days)[0] || null;
}

/* ---------- toast / 弹层 ---------- */
let toastTimer = null;
function toast(msg) {
  const el = $('#toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2400);
}
function showLayer(inner) {
  const root = $('#modalRoot');
  root.innerHTML = `<div class="backdrop">${inner}</div>`;
  root.hidden = false;
  document.body.classList.add('locked');
  const focusable = root.querySelector('input, textarea, select, button');
  if (focusable) setTimeout(() => { try { focusable.focus(); } catch (e) {} }, 40);
}
function hideLayer() {
  const root = $('#modalRoot');
  if (!root) return;
  root.hidden = true;
  root.innerHTML = '';
  document.body.classList.remove('locked');
}
function askConfirm(title, desc, okLabel, onOk) {
  pendingOk = onOk;
  showLayer(`<div class="modal small">
    <div class="modal-head"><h3>${esc(title)}</h3></div>
    <p class="muted" style="font-size:13px">${desc}</p>
    <div class="modal-actions"><span class="spacer"></span>
      <button class="ghost-btn" type="button" data-action="close-layer">取消</button>
      <button class="danger-btn" type="button" data-action="confirm-ok">${esc(okLabel || '确定')}</button>
    </div></div>`);
}

/* ---------- 主题 / 背景 ---------- */
function applyTheme() {
  document.documentElement.dataset.theme = state.settings.theme === 'dawn' ? 'dawn' : 'dusk';
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', state.settings.theme === 'dawn' ? '#f6f0ea' : '#171215');
}
function applyBackground() {
  const bg = $('#bg');
  if (!bg) return;
  if (state.settings.bg) {
    bg.classList.add('has-photo');
    bg.style.backgroundImage = `url("${state.settings.bg}")`;
  } else {
    bg.classList.remove('has-photo');
    bg.style.backgroundImage = '';
  }
}

/* ---------- 渲染入口 ---------- */
function render() {
  const meta = VIEWS.find((v) => v.key === CURRENT) || VIEWS[0];
  const title = $('#viewTitle'), sub = $('#viewSub');
  if (title) title.textContent = meta.label;
  if (sub) sub.textContent = meta.sub;
  document.title = `心屿 · ${meta.label}`;
  renderNav();
  const host = $('#view');
  if (!host) return;
  const html = RENDER[CURRENT] ? RENDER[CURRENT]() : '';
  host.innerHTML = `<div class="fade-up">${html}</div>`;
}
function renderNav() {
  const nav = $('#nav');
  if (!nav) return;
  const counts = {
    hobbies: state.hobbies.length, traits: state.traits.length,
    dates: state.dates.length, memories: state.memories.length, gifts: state.gifts.length
  };
  nav.innerHTML = VIEWS.map((v) => {
    const n = counts[v.key];
    return `<button data-action="nav" data-view="${v.key}" class="${v.key === CURRENT ? 'active' : ''}">
      ${icon(v.icon)}<span>${v.label}</span>${n ? `<span class="count">${n}</span>` : ''}
    </button>`;
  }).join('');
}
function navTo(view) {
  closeAddMenu();
  if (CURRENT === view) { window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
  CURRENT = view;
  render();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

/* ---------- 各视图 ---------- */
const RENDER = {};

RENDER.overview = function () {
  const p = state.profile;
  if (!anyData() && !state.settings.onboarded) return welcomeHTML();
  const name = p.nickname || p.name || '她';
  const togetherDays = p.together ? diffDays(parseISO(p.together), today()) + 1 : null;
  const nd = nextDate();
  if (!snippet) snippet = pickSnippet();
  const recent = state.memories.slice()
    .sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')))
    .slice(0, 3);

  const countBlock = nd
    ? `<p class="eyebrow">下一个纪念日</p>
       <p class="count-num">${nd.days === 0 ? '今' : nd.days}</p>
       <p class="count-unit">${nd.days === 0 ? '就是今天 · ' + esc(nd.title) : '天后 · ' + esc(nd.title)}</p>
       <p class="count-date">${fmtDate(nd.date, true)}${nd.repeat ? ' · 每年' : ''}</p>`
    : `<p class="eyebrow">下一个纪念日</p>
       <p class="count-none">还没有记录纪念日。<br>生日、在一起的日子，都值得提前记住。</p>
       <button class="ghost-btn" style="margin-top:12px" data-action="add-type" data-type="date">${icon('calendar', 15)} 添加纪念日</button>`;

  return `
  <section class="hero card">
    <div>
      <p class="eyebrow">HER · 私人档案</p>
      <h2 class="hero-name">${esc(name)}</h2>
      <p class="hero-sub">${togetherDays && togetherDays > 0 ? `在一起的第 <strong>${togetherDays}</strong> 天` : '还没有填写在一起的日子'}
        ${p.city ? ` · ${esc(p.city)}` : ''}</p>
      <div class="chips">
        ${p.birthday ? chip('生日 ' + fmtDate(p.birthday, true)) : ''}
        ${p.birthday ? chip(zodiacOf(p.birthday)) : ''}
        ${p.mbti ? chip(p.mbti) : ''}
        ${p.occupation ? chip(p.occupation) : ''}
      </div>
      <div class="hero-actions">
        <button class="primary-btn" data-action="edit-profile">${icon('edit', 16)} 完善她的档案</button>
        <button class="ghost-btn" data-action="add-type" data-type="memory">${icon('book', 16)} 记一条回忆</button>
      </div>
    </div>
    <div class="hero-count">${countBlock}</div>
  </section>

  <div class="stats">
    ${stat('hobbies', state.hobbies.length, '爱好')}
    ${stat('traits', state.traits.length, '性格')}
    ${stat('dates', state.dates.length, '纪念日')}
    ${stat('memories', state.memories.length, '回忆')}
  </div>

  <div class="ov-grid">
    <section class="card random-card">
      <p class="snippet-kind">${esc(snippet ? snippet.kind : '随记')}</p>
      <h3>${esc(snippet ? snippet.title : '还没有可以抽取的细节')}</h3>
      <p class="note">${esc(snippet ? snippet.text : '先记下她的一个爱好，或她的一个小习惯。')}</p>
      <button class="ghost-btn" data-action="shuffle">${icon('spark', 15)} 换一个</button>
    </section>

    <section class="card">
      <div class="card-head"><h3>最近的回忆</h3>
        <button class="link-btn" data-action="nav" data-view="memories">全部 →</button></div>
      ${recent.length ? recent.map((m) => `
        <div class="mini-row" data-action="goto" data-view="memories" data-id="${esc(m.id)}">
          <span class="mini-date">${esc(fmtDate(m.date))}</span>
          <span>${esc(m.title)}</span>
        </div>`).join('') : `<p class="muted" style="font-size:13px;padding:8px 0">还没有回忆。第一次见面、第一次牵手，都可以记下来。</p>`}
      <button class="ghost-btn" style="margin-top:14px" data-action="add-type" data-type="memory">${icon('plus', 15)} 写一条</button>
    </section>
  </div>`;
};

function stat(view, n, label) {
  return `<button class="stat" data-action="nav" data-view="${view}">
    <strong>${n}</strong><span>${label}</span></button>`;
}

function welcomeHTML() {
  return `<section class="card welcome">
    <p class="eyebrow">A LITTLE ARCHIVE FOR HER</p>
    <h2>给「她」建一座小小的档案馆</h2>
    <p>她的爱好、性格、纪念日和你们之间的回忆。所有细节只保存在这台设备的浏览器里，不上传任何地方。</p>
    <div class="welcome-actions">
      <button class="primary-btn" data-action="edit-profile">${icon('heart', 16)} 创建她的档案</button>
      <button class="ghost-btn" data-action="demo">看看示例</button>
    </div>
    <p class="tiny">示例数据可在「设置」里一键清空。</p>
  </section>`;
}

RENDER.profile = function () {
  const p = state.profile;
  const name = p.nickname || p.name || '她';
  const initial = String(name).trim().slice(0, 1) || '她';
  const age = ageOf(p.birthday);
  const togetherDays = p.together ? diffDays(parseISO(p.together), today()) + 1 : null;
  const dl = [
    ['昵称', p.nickname], ['姓名', p.name], ['生日', p.birthday ? fmtDate(p.birthday, true) + (age ? ` · ${age} 岁` : '') : ''],
    ['星座', p.birthday ? zodiacOf(p.birthday) : ''], ['MBTI', p.mbti], ['在一起', p.together ? fmtDate(p.together, true) : ''],
    ['城市', p.city], ['职业 / 学校', p.occupation]
  ];
  const blocks = [
    ['她喜欢什么', p.likes], ['她不太喜欢', p.dislikes], ['雷区 / 要注意的', p.taboos], ['其他备注', p.notes]
  ];
  return `
  <section class="card profile-card">
    <div class="avatar">${esc(initial)}</div>
    <div>
      <h3>${esc(name)}</h3>
      <p class="muted" style="font-size:12.5px">${togetherDays && togetherDays > 0 ? `在一起 ${togetherDays} 天` : '把她的档案补全，之后每一次记录都会更顺手。'}</p>
      <div class="meta-line">
        ${p.birthday ? chip(zodiacOf(p.birthday)) : ''}
        ${p.mbti ? chip(p.mbti) : ''}
        ${p.city ? chip(p.city) : ''}
        ${p.occupation ? chip(p.occupation) : ''}
      </div>
    </div>
    <div class="edit-wrap"><button class="ghost-btn" data-action="edit-profile">${icon('edit', 15)} 编辑档案</button></div>
  </section>

  <div class="grid-2" style="margin-top:18px">
    <section class="card">
      <div class="card-head"><h3>基本信息</h3></div>
      <dl class="dl">${dl.map(([k, v]) => `
        <div class="dl-cell"><dt>${esc(k)}</dt>
        <dd class="${v ? '' : 'empty'}">${v ? esc(v) : '未填写'}</dd></div>`).join('')}</dl>
    </section>
    <section class="card">
      <div class="card-head"><h3>在一起的坐标</h3>
        <button class="link-btn" data-action="nav" data-view="dates">纪念日 →</button></div>
      ${togetherDays && togetherDays > 0 ? `
        <p class="count-num" style="font-size:48px">${togetherDays}</p>
        <p class="count-unit">天 · 从 ${fmtDate(p.together, true)} 开始</p>` : `<p class="muted" style="font-size:13px">还没有填写在一起的日子。</p>`}
      <div class="row" style="margin-top:16px">
        <button class="ghost-btn" data-action="add-type" data-type="date">${icon('plus', 15)} 添加纪念日</button>
      </div>
    </section>
  </div>

  <section class="card" style="margin-top:18px">
    <div class="card-head"><h3>关于她</h3></div>
    ${blocks.map(([k, v]) => `
      <div class="long-block"><h4>${esc(k)}</h4>
        <p class="${v ? '' : 'empty'}">${v ? esc(v) : '未填写'}</p></div>`).join('')}
  </section>`;
};

RENDER.hobbies = function () {
  const cats = ['全部'].concat(Array.from(new Set(state.hobbies.map((h) => h.category || '其他'))));
  const list = state.hobbies.filter((h) => hobbyFilter === '全部' || (h.category || '其他') === hobbyFilter);
  return `
  <div class="toolbar">
    ${cats.map((c) => `<button class="chip ${c === hobbyFilter ? 'on' : ''}" data-action="filter" data-cat="${esc(c)}">${esc(c)}</button>`).join('')}
    <button class="primary-btn" data-action="add-type" data-type="hobby">${icon('plus', 16)} 记一个爱好</button>
  </div>
  ${list.length ? `<div class="grid-3">${list.map(hobbyCard).join('')}</div>` : emptyBlock(
    'music', hobbyFilter === '全部' ? '还没有记下她的爱好' : '这个分类还是空的',
    hobbyFilter === '全部' ? '从她最近常提的一件事开始，比如一部电影、一杯咖啡。' : '换个分类看看，或者新增一条。',
    'hobby')}`;
};
function hobbyCard(h) {
  return `<article class="card item-card" data-id="${esc(h.id)}">
    ${editBtn('hobby', h.id)}
    <div class="item-top"><h3>${esc(h.title)}</h3><span class="chip">${esc(h.category || '其他')}</span></div>
    ${hearts(h.level)}
    <p class="note">${esc(h.note) || '<span class="muted">还没有备注</span>'}</p>
  </article>`;
}

RENDER.traits = function () {
  return `<div class="toolbar"><span class="muted" style="font-size:12.5px">她如何感受、如何回应，往往比「她是什么人」更有用。</span>
    <button class="primary-btn" data-action="add-type" data-type="trait">${icon('plus', 16)} 记一条性格</button></div>
  ${state.traits.length ? `<div class="grid-2">${state.traits.map(traitCard).join('')}</div>` : emptyBlock(
    'spark', '还没有记录她的性格', '可以从一个具体瞬间开始：她在什么情况下会沉默？被怎样对待时会放松？', 'trait')}`;
};
function traitCard(t) {
  return `<article class="card trait-card" data-id="${esc(t.id)}">
    ${editBtn('trait', t.id)}
    <h3>${esc(t.title)}</h3>
    ${t.detail ? `<p class="detail">${esc(t.detail)}</p>` : ''}
    ${t.example ? `<div class="quote-block"><span>一个具体的例子</span>${esc(t.example)}</div>` : ''}
    ${t.care ? `<div class="care"><span>和我相处时</span>${esc(t.care)}</div>` : ''}
  </article>`;
}

RENDER.dates = function () {
  const items = state.dates.map((d) => Object.assign({}, d, {
    days: daysUntil(d.date, !!d.repeat), repeat: !!d.repeat
  }));
  const upcoming = items.filter((x) => x.days >= 0).sort((a, b) => a.days - b.days);
  const past = items.filter((x) => x.days < 0).sort((a, b) => b.days - a.days);
  const row = (x, isPast) => `
    <div class="card date-row ${isPast ? 'past' : ''}" data-id="${esc(x.id)}">
      ${editBtn('date', x.id)}
      <div class="date-badge ${isPast ? 'past' : ''}">
        <strong>${isPast ? Math.abs(x.days) : x.days === 0 ? '今' : x.days}</strong>
        <span>${isPast ? '天前' : x.days === 0 ? '就是今天' : '天后'}</span>
      </div>
      <div class="date-main">
        <h3>${esc(x.title)}</h3>
        <p class="meta">${fmtDate(x.date, true)}${x.repeat ? ' · 每年' : ''}${x.type ? ' · ' + esc(x.type) : ''}</p>
        ${x.note ? `<p class="note">${esc(x.note)}</p>` : ''}
      </div>
    </div>`;
  return `<div class="toolbar"><span class="muted" style="font-size:12.5px">生日、在一起的日子、约定……提前知道，才不会错过。</span>
    <button class="primary-btn" data-action="add-type" data-type="date">${icon('plus', 16)} 添加纪念日</button></div>
    ${items.length ? `
      ${upcoming.map((x) => row(x, false)).join('')}
      ${past.length ? `<div class="group-label"><span>已经过去</span><span class="rule"></span></div>${past.map((x) => row(x, true)).join('')}` : ''}
    ` : emptyBlock('calendar', '还没有纪念日', '先记下她的生日，和你们在一起的那一天。', 'date')}`;
};

RENDER.memories = function () {
  const items = state.memories.slice().sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')));
  if (!items.length) {
    return emptyBlock('book', '还没有回忆', '第一次见面、第一次牵手、哪句话让你记了很久。写下来，它就有了形状。', 'memory');
  }
  const groups = new Map();
  items.forEach((m) => {
    const key = String(m.date || '').slice(0, 7) || '未标日期';
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(m);
  });
  let html = `<div class="toolbar"><span class="muted" style="font-size:12.5px">共 ${items.length} 条，按时间倒序。</span>
    <button class="primary-btn" data-action="add-type" data-type="memory">${icon('plus', 16)} 写一条回忆</button></div>`;
  groups.forEach((list, key) => {
    const label = key === '未标日期' ? key : `${key.slice(0, 4)} 年 ${Number(key.slice(5, 7))} 月`;
    html += `<div class="group-label"><span>${label}</span><span class="rule"></span></div>`;
    html += `<div class="timeline">${list.map(memoryItem).join('')}</div>`;
  });
  return html;
};
function memoryItem(m) {
  return `<div class="tl-item" data-id="${esc(m.id)}">
    ${editBtn('memory', m.id)}
    <div class="tl-date">${esc(fmtDateWeek(m.date))}</div>
    <div class="tl-title">${esc(m.title)}</div>
    ${m.detail ? `<p class="tl-detail">${esc(m.detail)}</p>` : ''}
    ${m.mood ? `<span class="tl-mood">${esc(m.mood)}</span>` : ''}
  </div>`;
}

RENDER.gifts = function () {
  return `<div class="toolbar"><span class="muted" style="font-size:12.5px">想送的东西先记下来，等到日子就不用临时想。</span>
    <button class="primary-btn" data-action="add-type" data-type="gift">${icon('plus', 16)} 记一件礼物</button></div>
  ${state.gifts.length ? `<div class="grid-2">${state.gifts.map(giftCard).join('')}</div>` : emptyBlock(
    'gift', '礼物清单还是空的', '她随口说过喜欢的东西、你看中的小物，都可以先存着。', 'gift')}`;
};
function giftCard(g) {
  const done = g.status === '已送';
  return `<article class="card item-card gift-card" data-id="${esc(g.id)}">
    ${editBtn('gift', g.id)}
    <div class="item-top"><h3>${esc(g.title)}</h3></div>
    <div class="meta-line">
      <button class="status ${done ? 'done' : ''}" data-action="toggle-gift" data-id="${esc(g.id)}" title="点击切换状态">${esc(g.status || '想送')}</button>
      ${g.occasion ? `<span>${esc(g.occasion)}</span>` : ''}
      ${g.price ? `<span>预算 ${esc(g.price)}</span>` : ''}
    </div>
    ${g.note ? `<p class="note">${esc(g.note)}</p>` : ''}
  </article>`;
}

function emptyBlock(iconName, title, desc, type) {
  return `<section class="card empty">
    ${icon(iconName, 30)}
    <h3>${esc(title)}</h3>
    <p>${esc(desc)}</p>
    <button class="primary-btn" data-action="add-type" data-type="${type}">${icon('plus', 16)} 记一笔</button>
  </section>`;
}

/* ---------- 随机细节 ---------- */
function pickSnippet() {
  const pool = [];
  state.hobbies.forEach((h) => pool.push({
    kind: '爱好 · ' + (h.category || '其他'),
    title: h.title,
    text: h.note || (parseInt(h.level, 10) >= 4 ? '她真的很喜欢这件事。' : '记下来，找机会一起做一次。')
  }));
  state.traits.forEach((t) => pool.push({
    kind: '性格', title: t.title, text: t.detail || t.care || '相处时多留意这一点。'
  }));
  state.memories.forEach((m) => pool.push({
    kind: '回忆 · ' + (m.mood || '记得'), title: m.title, text: m.detail || fmtDateWeek(m.date)
  }));
  state.gifts.forEach((g) => pool.push({
    kind: '礼物 · ' + (g.status || '想送'), title: g.title, text: g.note || g.occasion || ''
  }));
  if (!pool.length) return null;
  return pool[Math.floor(Math.random() * pool.length)];
}

/* ---------- 编辑器配置 ---------- */
const EDIT = {
  hobby: {
    label: '爱好',
    fields: [
      { key: 'title', label: '她喜欢什么', type: 'text', required: true, placeholder: '例如：手冲咖啡 / 爵士黑胶 / 拼图' },
      { key: 'category', label: '分类', type: 'select', options: HOBBY_CATS.map((c) => ({ value: c, label: c })), def: '其他' },
      { key: 'level', label: '喜欢程度', type: 'select', def: '3', options: [1, 2, 3, 4, 5].map((n) => ({ value: String(n), label: '♥'.repeat(n) + '　' + n + ' / 5' })) },
      { key: 'note', label: '备注', type: 'textarea', full: true, placeholder: '细节、出处、送过的东西、想和她一起做的事……' }
    ]
  },
  trait: {
    label: '性格',
    fields: [
      { key: 'title', label: '一句话描述', type: 'text', required: true, placeholder: '例如：慢热，但认定之后很稳' },
      { key: 'detail', label: '她是什么样的', type: 'textarea', full: true, placeholder: '她在什么情况下会开心、沉默、不安？' },
      { key: 'example', label: '一个具体的例子', type: 'textarea', full: true, placeholder: '某一天她做了什么，让你意识到这一点' },
      { key: 'care', label: '和我相处时要注意', type: 'textarea', full: true, placeholder: '她需要什么、受不了什么' }
    ]
  },
  date: {
    label: '纪念日',
    fields: [
      { key: 'title', label: '名称', type: 'text', required: true, placeholder: '例如：她的生日 / 我们在一起' },
      { key: 'date', label: '日期', type: 'date', required: true, def: nowISO() },
      { key: 'type', label: '类型', type: 'select', def: '在一起', options: DATE_TYPES.map((t) => ({ value: t, label: t })) },
      { key: 'repeat', label: '每年重复', type: 'check', full: true, checkLabel: '是，每年都提醒我', def: true },
      { key: 'note', label: '备注', type: 'textarea', full: true, placeholder: '想怎么过、准备什么……' }
    ]
  },
  memory: {
    label: '回忆',
    fields: [
      { key: 'date', label: '日期', type: 'date', required: true, def: nowISO() },
      { key: 'title', label: '标题', type: 'text', required: true, placeholder: '例如：第一次一起看海' },
      { key: 'mood', label: '当时的心情', type: 'select', def: '心动', options: MOODS.map((m) => ({ value: m, label: m })) },
      { key: 'detail', label: '细节', type: 'textarea', full: true, rows: 5, placeholder: '那天的风、说过的话、后来想起时的感觉……' }
    ]
  },
  gift: {
    label: '礼物',
    fields: [
      { key: 'title', label: '礼物', type: 'text', required: true, placeholder: '例如：木质调香水 / 她提过的那本书' },
      { key: 'status', label: '状态', type: 'select', def: '想送', options: GIFT_STATUS.map((s) => ({ value: s, label: s })) },
      { key: 'occasion', label: '场合', type: 'text', placeholder: '生日 / 纪念日 / 随手' },
      { key: 'price', label: '预算 / 价格', type: 'text', placeholder: '例如：300' },
      { key: 'note', label: '备注', type: 'textarea', full: true, placeholder: '为什么想送、在哪里看到的……' }
    ]
  }
};

const PROFILE_FIELDS = [
  { key: 'nickname', label: '昵称 / 你怎么叫她', type: 'text', placeholder: '例如：晚晚' },
  { key: 'name', label: '姓名', type: 'text' },
  { key: 'birthday', label: '生日', type: 'date' },
  { key: 'mbti', label: 'MBTI', type: 'text', placeholder: '例如：INFP' },
  { key: 'together', label: '在一起的日子', type: 'date' },
  { key: 'city', label: '城市', type: 'text' },
  { key: 'occupation', label: '职业 / 学校', type: 'text' },
  { key: 'likes', label: '她喜欢什么', type: 'textarea', full: true },
  { key: 'dislikes', label: '她不太喜欢', type: 'textarea', full: true },
  { key: 'taboos', label: '雷区 / 要注意的事', type: 'textarea', full: true },
  { key: 'notes', label: '其他备注', type: 'textarea', full: true }
];

/* ---------- 表单 ---------- */
function fieldHTML(f, value) {
  const v = value == null || value === '' ? (f.def == null ? '' : f.def) : value;
  const id = 'field-' + f.key;
  let control = '';
  if (f.type === 'textarea') {
    control = `<textarea id="${id}" name="${f.key}" rows="${f.rows || 4}" placeholder="${esc(f.placeholder || '')}">${esc(v)}</textarea>`;
  } else if (f.type === 'select') {
    const opts = (f.options || []).map((o) => (typeof o === 'object' ? o : { value: o, label: o }));
    control = `<select id="${id}" name="${f.key}">${opts.map((o) => `<option value="${esc(o.value)}" ${String(o.value) === String(v) ? 'selected' : ''}>${esc(o.label)}</option>`).join('')}</select>`;
  } else if (f.type === 'check') {
    control = `<label class="switch"><input type="checkbox" id="${id}" name="${f.key}" ${v ? 'checked' : ''}><span>${esc(f.checkLabel || '是')}</span></label>`;
  } else {
    control = `<input type="${f.type === 'date' ? 'date' : 'text'}" id="${id}" name="${f.key}" value="${esc(v)}" placeholder="${esc(f.placeholder || '')}">`;
  }
  const tag = f.type === 'check' ? 'div' : 'label';
  return `<${tag} class="field ${f.full ? 'full' : ''}">
    <span>${esc(f.label)}${f.hint ? `<em>${esc(f.hint)}</em>` : ''}</span>${control}</${tag}>`;
}
function fieldsHTML(fields, values) {
  return `<div class="form-grid">${fields.map((f) => fieldHTML(f, values ? values[f.key] : undefined)).join('')}</div>`;
}

/* ---------- 实体编辑 ---------- */
function openEntityEditor(type, id) {
  const cfg = EDIT[type];
  const coll = state[COLLECTIONS[type]];
  const item = id ? coll.find((x) => x.id === id) : null;
  showLayer(`<div class="modal">
    <div class="modal-head"><h3>${item ? '编辑' : '新增'}${esc(cfg.label)}</h3>
      <button class="icon-btn" type="button" data-action="close-layer" aria-label="关闭">${icon('close', 16)}</button></div>
    <form id="editorForm" novalidate>
      ${fieldsHTML(cfg.fields, item || {})}
      <div class="modal-actions">
        ${item ? `<button class="danger-text" type="button" data-action="del-entity" data-type="${type}" data-id="${esc(item.id)}">删除这条</button>` : ''}
        <span class="spacer"></span>
        <button class="ghost-btn" type="button" data-action="close-layer">取消</button>
        <button class="primary-btn" type="submit">保存</button>
      </div>
    </form></div>`);
  const form = $('#editorForm');
  form.addEventListener('submit', (ev) => {
    ev.preventDefault();
    saveEntity(type, id, form);
  });
}
function saveEntity(type, id, form) {
  const cfg = EDIT[type];
  const coll = state[COLLECTIONS[type]];
  const values = {};
  for (const f of cfg.fields) {
    const el = form.elements[f.key];
    if (!el) continue;
    const v = f.type === 'check' ? !!el.checked : String(el.value == null ? '' : el.value).trim();
    if (f.required && !v) {
      toast('请先填写「' + f.label + '」');
      try { el.focus(); } catch (e) {}
      return;
    }
    values[f.key] = v;
  }
  if (id) {
    const item = coll.find((x) => x.id === id);
    if (item) Object.assign(item, values);
    toast('已更新');
  } else {
    coll.unshift(Object.assign({ id: uid(), createdAt: Date.now() }, values));
    toast('已记下');
  }
  save();
  render();
  hideLayer();
}

function openProfileEditor() {
  showLayer(`<div class="modal"><div class="modal-head"><h3>她的档案</h3>
      <button class="icon-btn" type="button" data-action="close-layer" aria-label="关闭">${icon('close', 16)}</button></div>
    <form id="profileForm" novalidate>
      ${fieldsHTML(PROFILE_FIELDS, state.profile)}
      <div class="modal-actions"><span class="spacer"></span>
        <button class="ghost-btn" type="button" data-action="close-layer">取消</button>
        <button class="primary-btn" type="submit">保存档案</button></div>
    </form></div>`);
  const form = $('#profileForm');
  form.addEventListener('submit', (ev) => {
    ev.preventDefault();
    PROFILE_FIELDS.forEach((f) => {
      const el = form.elements[f.key];
      if (!el) return;
      state.profile[f.key] = f.type === 'check' ? !!el.checked : String(el.value == null ? '' : el.value).trim();
    });
    state.settings.onboarded = true;
    save();
    render();
    hideLayer();
    toast('档案已保存');
  });
}

/* ---------- 添加菜单 ---------- */
const ADD_ITEMS = [
  ['hobby', '爱好', 'music'],
  ['trait', '性格', 'spark'],
  ['date', '纪念日', 'calendar'],
  ['memory', '回忆', 'book'],
  ['gift', '礼物', 'gift']
];
function openAddMenu(anchor) {
  closeAddMenu();
  const wrap = document.createElement('div');
  wrap.className = 'dropdown';
  wrap.id = 'addMenu';
  wrap.innerHTML = ADD_ITEMS.map(([type, label, ic]) =>
    `<button data-action="add-type" data-type="${type}">${icon(ic, 15)}<span>${label}</span></button>`).join('')
    + `<div class="dd-sep"></div><button data-action="edit-profile">${icon('user', 15)}<span>编辑她的档案</span></button>`;
  document.body.appendChild(wrap);
  const r = anchor.getBoundingClientRect();
  const w = wrap.getBoundingClientRect().width || 180;
  wrap.style.top = (r.bottom + 8) + 'px';
  wrap.style.left = Math.max(10, Math.min(r.right - w, window.innerWidth - w - 10)) + 'px';
  setTimeout(() => document.addEventListener('click', onDocClick), 0);
  function onDocClick(ev) {
    if (!wrap.contains(ev.target)) closeAddMenu();
    document.removeEventListener('click', onDocClick);
  }
}
function closeAddMenu() {
  const m = document.getElementById('addMenu');
  if (m) m.remove();
}

/* ---------- 搜索 ---------- */
function searchIndex() {
  const p = state.profile;
  const out = [];
  const push = (view, id, kind, title, text) => {
    const t = String(text || '');
    out.push({
      view, id, kind, title,
      text: t,
      hay: (title + ' ' + t).toLowerCase(),
      group: (VIEWS.find((v) => v.key === view) || {}).label || ''
    });
  };
  push('profile', 'profile', '档案', '她的档案',
    [p.nickname, p.name, p.city, p.occupation, p.likes, p.dislikes, p.taboos, p.notes, p.mbti, p.birthday, p.together].join(' '));
  state.hobbies.forEach((h) => push('hobbies', h.id, '爱好', h.title, [h.category, h.note, '喜欢程度 ' + h.level].join(' ')));
  state.traits.forEach((t) => push('traits', t.id, '性格', t.title, [t.detail, t.example, t.care].join(' ')));
  state.dates.forEach((d) => push('dates', d.id, '纪念日', d.title, [d.date, d.type, d.note].join(' ')));
  state.memories.forEach((m) => push('memories', m.id, '回忆', m.title, [m.date, m.detail, m.mood].join(' ')));
  state.gifts.forEach((g) => push('gifts', g.id, '礼物', g.title, [g.occasion, g.price, g.status, g.note].join(' ')));
  return out;
}
function snippetOf(text, term) {
  const t = String(text || '');
  const i = t.toLowerCase().indexOf(term);
  if (i < 0) return t.length > 90 ? t.slice(0, 90) + '…' : t;
  const s = Math.max(0, i - 22);
  const e = Math.min(t.length, i + term.length + 52);
  return (s > 0 ? '…' : '') + t.slice(s, e) + (e < t.length ? '…' : '');
}
function markText(text, term) {
  const safe = esc(text);
  if (!term) return safe;
  try {
    const re = new RegExp('(' + term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'gi');
    return safe.replace(re, '<mark>$1</mark>');
  } catch (e) {
    return safe;
  }
}
const SEARCH_HINT = `<div class="search-hint">输入关键词，搜索她的一切：<br>
  <b>爱好</b>「咖啡」<b>性格</b>「慢热」<b>纪念日</b>「生日」<b>回忆</b>「海边」<br>
  也可以搜 MBTI、城市、礼物。</div>`;

function openSearch() {
  closeAddMenu();
  const ov = $('#searchOverlay');
  if (!ov) return;
  ov.hidden = false;
  document.body.classList.add('locked');
  const input = $('#searchInput');
  input.value = '';
  renderSearch('');
  setTimeout(() => { try { input.focus(); } catch (e) {} }, 30);
}
function closeSearch() {
  const ov = $('#searchOverlay');
  if (!ov) return;
  ov.hidden = true;
  document.body.classList.remove('locked');
}
function renderSearch(q) {
  const box = $('#searchResults');
  if (!box) return;
  const term = String(q || '').trim().toLowerCase();
  if (!term) { box.innerHTML = SEARCH_HINT; return; }
  const hits = searchIndex().filter((it) => it.hay.indexOf(term) > -1).slice(0, 40);
  if (!hits.length) {
    box.innerHTML = `<div class="search-hint">没有找到「${esc(q.trim())}」。<br>换个更短的词试试，例如 <b>生日</b>、<b>电影</b>、<b>纪念日</b>。</div>`;
    return;
  }
  const groups = new Map();
  hits.forEach((h) => {
    if (!groups.has(h.group)) groups.set(h.group, []);
    groups.get(h.group).push(h);
  });
  let html = '';
  groups.forEach((list, group) => {
    html += `<div class="search-group-label">${esc(group)}</div>`;
    list.forEach((h) => {
      html += `<button class="search-item" data-action="goto" data-view="${h.view}" data-id="${esc(h.id)}">
        <span class="si-kind">${esc(h.kind)}</span>
        <span class="si-main"><strong>${esc(h.title)}</strong>
        <small>${markText(snippetOf(h.text, term), term)}</small></span></button>`;
    });
  });
  box.innerHTML = html;
}
function gotoItem(view, id) {
  closeSearch();
  if (CURRENT !== view) { CURRENT = view; render(); }
  requestAnimationFrame(() => {
    const el = document.querySelector('[data-id="' + id + '"]');
    if (!el) return;
    el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    el.classList.add('flash');
    setTimeout(() => el.classList.remove('flash'), 1600);
  });
}

/* ---------- 设置 / 数据 ---------- */
function storageKB() {
  try {
    const raw = localStorage.getItem(STORE_KEY) || '';
    return (new Blob([raw]).size / 1024).toFixed(1);
  } catch (e) { return '0'; }
}
function isStandalone() {
  return (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true;
}
function mobileHint() {
  if (isStandalone()) return '你正在以「已安装」的方式打开心屿，数据同样只保存在这台设备上。';
  const ua = navigator.userAgent || '';
  if (/iPhone|iPad|iPod/i.test(ua)) return 'iPhone / iPad：请通过网址打开本页，在 Safari 里点底部「分享」→「添加到主屏幕」，就能像 App 一样全屏使用。数据只在本机。';
  if (/Android/i.test(ua)) return '安卓：在 Chrome 里点右上角菜单 →「添加到主屏幕」，之后可以从桌面直接打开。数据只在本机。';
  return '手机使用：把整个 her-archive 文件夹放进手机后用浏览器打开 index.html（安卓）；或部署到任意静态网站，在浏览器菜单里「添加到主屏幕」。';
}

function openSettings() {
  const s = state.settings;
  showLayer(`<div class="modal wide">
    <div class="modal-head"><h3>设置</h3>
      <button class="icon-btn" type="button" data-action="close-layer" aria-label="关闭">${icon('close', 16)}</button></div>
    <div class="settings">
      <section><h4>外观</h4>
        <div class="seg">
          <button class="${s.theme !== 'dawn' ? 'on' : ''}" data-action="theme" data-theme="dusk">暖夜</button>
          <button class="${s.theme === 'dawn' ? 'on' : ''}" data-action="theme" data-theme="dawn">晨雾</button>
        </div>
      </section>
      <section><h4>背景图</h4>
        <p class="hint">选一张你们的照片作为背景。图片会在本机压缩后保存，不会上传。也可以直接把图片拖进下面的框。</p>
        <div class="bg-drop" id="bgDrop">${s.bg ? `<img src="${esc(s.bg)}" alt="背景预览">` : '点击选择图片，或拖拽到这里'}</div>
        <div class="row">
          <label class="ghost-btn">选择图片<input type="file" id="bgFile" accept="image/*" hidden></label>
          ${s.bg ? `<button class="ghost-btn" data-action="bg-remove">移除背景</button>` : ''}
        </div>
      </section>
      <section><h4>数据</h4>
        <p class="hint">所有内容只保存在这个浏览器里（约 ${storageKB()} KB）。最近保存：${savedAtText()}。<br>
        ${storageProbe() ? '当前浏览器可以正常保存数据。' : '<b style="color:var(--danger)">⚠ 当前浏览器禁止本地存储，数据无法保存！请改用 Chrome 打开网址。</b>'}
        换设备或清理浏览器数据前，请先导出备份。</p>
        <div class="row">
          <button class="ghost-btn" data-action="export-json">导出备份</button>
          <button class="ghost-btn" data-action="export-md">导出 Markdown</button>
          <button class="ghost-btn" data-action="import-json">导入备份</button>
          <button class="ghost-btn" data-action="demo">载入示例</button>
          <button class="danger-text" data-action="clear-data">清空全部</button>
        </div>
      </section>
      <section><h4>在手机上使用</h4>
        <p class="hint">${mobileHint()}</p>
        ${deferredPrompt ? '<div class="row"><button class="ghost-btn" data-action="install-app">安装到桌面</button></div>' : ''}
      </section>
      <section><h4>关于</h4>
        <p class="hint">心屿是一个纯本地的小应用：没有账号、没有服务器，也不会上传任何内容。<br>
        快捷键：Ctrl / ⌘ + K 搜索，Esc 关闭弹层。建议用 Edge / Chrome 打开。</p>
      </section>
    </div></div>`);
  const drop = document.getElementById('bgDrop');
  if (drop) {
    drop.addEventListener('click', () => {
      const f = document.getElementById('bgFile');
      if (f) f.click();
    });
    drop.addEventListener('dragover', (ev) => { ev.preventDefault(); drop.classList.add('drag'); });
    drop.addEventListener('dragleave', () => drop.classList.remove('drag'));
    drop.addEventListener('drop', async (ev) => {
      ev.preventDefault();
      drop.classList.remove('drag');
      const f = ev.dataTransfer && ev.dataTransfer.files && ev.dataTransfer.files[0];
      if (f) await setBgFromFile(f);
    });
  }
  const fileInput = document.getElementById('bgFile');
  if (fileInput) {
    fileInput.addEventListener('change', async (ev) => {
      const f = ev.target.files && ev.target.files[0];
      if (f) await setBgFromFile(f);
    });
  }
}

function compressImage(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('read error'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('decode error'));
      img.onload = () => {
        const maxDim = 1600;
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        const ctx = canvas.getContext('2d');
        try {
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          resolve(canvas.toDataURL('image/jpeg', 0.82));
        } catch (e) { reject(e); }
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}
async function setBgFromFile(file) {
  if (!file.type || file.type.indexOf('image/') !== 0) { toast('请选择一张图片'); return; }
  try {
    let data = await compressImage(file);
    if (data.length > 3.4 * 1024 * 1024) {
      toast('图片偏大，换一张小一点的会更稳');
      return;
    }
    state.settings.bg = data;
    if (!persist()) { state.settings.bg = null; return; }
    applyBackground();
    openSettings();
    toast('背景已更新');
  } catch (e) {
    toast('这张图片读取失败，换一张试试');
  }
}

function download(filename, content, mime) {
  try {
    const blob = new Blob([content], { type: mime || 'text/plain;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 800);
  } catch (e) {
    toast('导出失败，请换个浏览器试试');
  }
}
function stamp() {
  const d = new Date();
  return `${d.getFullYear()}${pad2(d.getMonth() + 1)}${pad2(d.getDate())}`;
}
function exportJSON() {
  download(`心屿备份-${stamp()}.json`, JSON.stringify(state, null, 2), 'application/json;charset=utf-8');
  toast('备份已导出');
}
function exportMarkdown() {
  const p = state.profile;
  const L = [];
  L.push('# 心屿 · 关于她的档案');
  L.push('');
  L.push(`> 导出时间：${fmtDateWeek(nowISO())}`);
  L.push('');
  L.push('## 她的档案');
  const fields = [
    ['昵称', p.nickname], ['姓名', p.name], ['生日', p.birthday], ['MBTI', p.mbti],
    ['在一起', p.together], ['城市', p.city], ['职业 / 学校', p.occupation],
    ['她喜欢什么', p.likes], ['她不太喜欢', p.dislikes], ['雷区', p.taboos], ['备注', p.notes]
  ];
  fields.forEach(([k, v]) => { if (v) L.push(`- **${k}**：${v}`); });
  const sec = (title, items, fmt) => {
    if (!items.length) return;
    L.push('', `## ${title}`);
    items.forEach((it) => { L.push('', fmt(it)); });
  };
  sec('爱好', state.hobbies, (h) => `- **${h.title}**（${h.category || '其他'}，喜欢程度 ${h.level || 3}/5）${h.note ? '\n  ' + h.note : ''}`);
  sec('性格', state.traits, (t) => `- **${t.title}**${t.detail ? '\n  ' + t.detail : ''}${t.example ? '\n  例：' + t.example : ''}${t.care ? '\n  相处提醒：' + t.care : ''}`);
  sec('纪念日', state.dates, (d) => `- **${d.title}**：${d.date}${d.repeat ? '（每年）' : ''}${d.type ? ' · ' + d.type : ''}${d.note ? '\n  ' + d.note : ''}`);
  sec('回忆', state.memories, (m) => `- **${m.date}｜${m.title}**${m.mood ? '（' + m.mood + '）' : ''}${m.detail ? '\n  ' + m.detail : ''}`);
  sec('礼物', state.gifts, (g) => `- **${g.title}**（${g.status || '想送'}）${g.occasion ? ' · ' + g.occasion : ''}${g.price ? ' · ' + g.price : ''}${g.note ? '\n  ' + g.note : ''}`);
  download(`心屿-${stamp()}.md`, L.join('\n'), 'text/markdown;charset=utf-8');
  toast('Markdown 已导出');
}
function pickFile(accept, cb) {
  const inp = document.createElement('input');
  inp.type = 'file';
  inp.accept = accept;
  inp.onchange = () => {
    const f = inp.files && inp.files[0];
    if (f) cb(f);
  };
  inp.click();
}
function importJSON() {
  pickFile('.json,application/json', (file) => {
    const reader = new FileReader();
    reader.onerror = () => toast('文件读取失败');
    reader.onload = () => {
      let data = null;
      try { data = JSON.parse(String(reader.result)); } catch (e) { toast('这个文件不是有效的 JSON'); return; }
      if (!data || typeof data !== 'object' || !('profile' in data)) { toast('这不是「心屿」的备份文件'); return; }
      askConfirm('导入会覆盖当前数据', '当前所有记录会被替换，建议先导出备份。确定导入吗？', '导入', () => {
        state = normalize(data);
        applyTheme();
        applyBackground();
        CURRENT = 'overview';
        persist();
        render();
        hideLayer();
        toast('已导入备份');
      });
    };
    reader.readAsText(file);
  });
}
function loadDemo() {
  const demo = {
    version: 1,
    profile: {
      nickname: '小满', name: '林小满', birthday: '2001-09-23', mbti: 'INFP',
      together: '2026-11-16', city: '杭州', occupation: '视觉设计师',
      likes: '手冲咖啡（偏浅烘）、老电影、下雨天宅家、猫、拼图',
      dislikes: '被人临时放鸽子、太吵的场合', taboos: '情绪低落时不要讲大道理；不要拿她和别人比较',
      notes: '对气味敏感，喜欢木质调。例假前后容易累，那几天多问一句。'
    },
    hobbies: [
      { id: uid(), title: '手冲咖啡', category: '美食', level: '5', note: '偏爱浅烘的果酸，最喜欢埃塞俄比亚的豆子。周末去的那家店叫「野径」。' },
      { id: uid(), title: '老电影', category: '电影', level: '4', note: '反复看《爱在黎明破晓前》，喜欢长镜头里那种慢慢说话的感觉。' },
      { id: uid(), title: '拼图', category: '手作', level: '3', note: '1000 片的风景拼图，拼的时候不爱被打断。' }
    ],
    traits: [
      { id: uid(), title: '慢热，但认定之后很稳', detail: '前几次见面话不多，熟了以后会突然讲很多小时候的事。', example: '第三次约会她主动说起她妈妈做的糖醋排骨。', care: '别急着要她表态，把节奏放慢，她反而更放松。' },
      { id: uid(), title: '怕被敷衍', detail: '对"随便""都行"很敏感，会觉得没被认真对待。', example: '有次问吃什么，对方回"看你"，她沉默了一路。', care: '给具体选项，哪怕说错也比"都行"好。' }
    ],
    dates: [
      { id: uid(), title: '她的生日', date: '2001-09-23', type: '生日', repeat: true, note: '想订那家她提过的靠窗位置。' },
      { id: uid(), title: '我们在一起', date: '2026-11-16', type: '在一起', repeat: true, note: '第一束花是洋桔梗。' }
    ],
    memories: [
      { id: uid(), date: '2026-12-05', title: '第一次一起做饭', mood: '心动', detail: '她切菜的时候很认真，我在旁边洗菜，谁都没说话，但很安心。' },
      { id: uid(), date: '2026-11-16', title: '在一起的那天', mood: '开心', detail: '散场后在便利店门口站了很久，她把手塞进我外套口袋。' }
    ],
    gifts: [
      { id: uid(), title: '木质调香水', occasion: '生日', price: '400 左右', status: '想送', note: '她说过喜欢雨后的木头味。' },
      { id: uid(), title: '拼图收纳板', occasion: '随手', price: '60', status: '已送', note: '拼到一半的图可以直接收起来。' }
    ],
    settings: { theme: 'dusk', bg: null, onboarded: true },
    meta: { createdAt: Date.now() }
  };
  state = normalize(demo);
  persist();
  CURRENT = 'overview';
  applyTheme();
  applyBackground();
  render();
  hideLayer();
  toast('已载入示例数据');
}
function clearAll() {
  askConfirm('清空全部数据？', '她的档案、爱好、纪念日、回忆都会删除，且无法恢复。建议先导出备份。', '确定清空', () => {
    try { localStorage.removeItem(STORE_KEY); } catch (e) {}
    state = blankState();
    snippet = null;
    CURRENT = 'overview';
    applyTheme();
    applyBackground();
    render();
    hideLayer();
    toast('已清空');
  });
}

/* ---------- 全局事件 ---------- */
document.addEventListener('click', (ev) => {
  const t = ev.target.closest('[data-action]');
  if (!t) {
    if (ev.target.classList && ev.target.classList.contains('backdrop')) hideLayer();
    return;
  }
  const action = t.dataset.action;
  switch (action) {
    case 'nav':
      navTo(t.dataset.view);
      break;
    case 'add-menu':
      openAddMenu(t);
      break;
    case 'add-type':
      closeAddMenu();
      openEntityEditor(t.dataset.type, null);
      break;
    case 'edit':
      openEntityEditor(t.dataset.type, t.dataset.id);
      break;
    case 'edit-profile':
      closeAddMenu();
      openProfileEditor();
      break;
    case 'del-entity': {
      const type = t.dataset.type, id = t.dataset.id;
      askConfirm('删除这条记录？', '删除后无法恢复。', '删除', () => {
        const coll = state[COLLECTIONS[type]];
        const i = coll.findIndex((x) => x.id === id);
        if (i > -1) coll.splice(i, 1);
        persist();
        render();
        hideLayer();
        toast('已删除');
      });
      break;
    }
    case 'close-layer':
      hideLayer();
      break;
    case 'confirm-ok': {
      const fn = pendingOk;
      pendingOk = null;
      hideLayer();
      if (fn) fn();
      break;
    }
    case 'search-open':
      openSearch();
      break;
    case 'settings':
      openSettings();
      break;
    case 'theme': {
      state.settings.theme = t.dataset.theme === 'dawn' ? 'dawn' : 'dusk';
      applyTheme();
      persist();
      openSettings();
      break;
    }
    case 'theme-toggle': {
      state.settings.theme = state.settings.theme === 'dawn' ? 'dusk' : 'dawn';
      applyTheme();
      persist();
      const btn = $('#themeBtn');
      if (btn) btn.innerHTML = icon(state.settings.theme === 'dawn' ? 'sun' : 'moon', 17);
      break;
    }
    case 'filter':
      hobbyFilter = t.dataset.cat;
      render();
      break;
    case 'shuffle':
      snippet = pickSnippet();
      render();
      break;
    case 'goto':
      gotoItem(t.dataset.view, t.dataset.id);
      break;
    case 'toggle-gift': {
      const g = state.gifts.find((x) => x.id === t.dataset.id);
      if (!g) break;
      g.status = g.status === '已送' ? '想送' : '已送';
      save();
      render();
      toast(g.status === '已送' ? '标记为已送' : '改回想送');
      break;
    }
    case 'export-json':
      exportJSON();
      break;
    case 'export-md':
      exportMarkdown();
      break;
    case 'import-json':
      importJSON();
      break;
    case 'demo':
      loadDemo();
      break;
    case 'clear-data':
      clearAll();
      break;
    case 'bg-remove':
      state.settings.bg = null;
      persist();
      applyBackground();
      openSettings();
      toast('背景已移除');
      break;
    case 'install-app':
      if (deferredPrompt) {
        deferredPrompt.prompt();
        deferredPrompt.userChoice.then(() => { deferredPrompt = null; }).catch(() => {});
      }
      break;
    default:
      break;
  }
});

document.addEventListener('keydown', (ev) => {
  const key = ev.key;
  if ((ev.ctrlKey || ev.metaKey) && String(key).toLowerCase() === 'k') {
    ev.preventDefault();
    openSearch();
    return;
  }
  if (key === 'Escape') {
    const ov = $('#searchOverlay');
    if (ov && !ov.hidden) { closeSearch(); return; }
    const root = $('#modalRoot');
    if (root && !root.hidden) { hideLayer(); return; }
    closeAddMenu();
    return;
  }
  if (key === 'Enter') {
    const active = document.activeElement;
    if (active && active.id === 'searchInput') {
      const first = $('#searchResults [data-action="goto"]');
      if (first) { ev.preventDefault(); first.click(); }
    }
  }
});

/* ---------- 启动 ---------- */
function init() {
  applyTheme();
  applyBackground();
  render();
  if (!storageProbe()) showStorageWarning();
  const themeBtn = $('#themeBtn');
  if (themeBtn) themeBtn.innerHTML = icon(state.settings.theme === 'dawn' ? 'sun' : 'moon', 17);
  const searchInput = $('#searchInput');
  if (searchInput) {
    searchInput.addEventListener('input', (ev) => renderSearch(ev.target.value));
  }
  const overlay = $('#searchOverlay');
  if (overlay) {
    overlay.addEventListener('click', (ev) => {
      if (ev.target === overlay) closeSearch();
    });
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
