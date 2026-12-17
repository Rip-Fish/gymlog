import './styles.css';
import { Capacitor, registerPlugin } from '@capacitor/core';
import { Preferences } from '@capacitor/preferences';
import { LocalNotifications } from '@capacitor/local-notifications';
import { Haptics, ImpactStyle } from '@capacitor/haptics';
import { Filesystem, Directory, Encoding } from '@capacitor/filesystem';
import { Share } from '@capacitor/share';
import { App } from '@capacitor/app';
import { CapacitorUpdater } from '@capgo/capacitor-updater';

/* ================= constants ================= */
export const APP_VERSION = '1.1.1';
const UPDATE_BASE = 'https://raw.githubusercontent.com/Rip-Fish/gymlog/main/updates';
const NATIVE = Capacitor.isNativePlatform();
const RestAlarm = registerPlugin('RestAlarm');
const HAS_ALARM = NATIVE && Capacitor.isPluginAvailable('RestAlarm');
const REST_NOTI_ID = 1001;
const WD = ['일', '월', '화', '수', '목', '금', '토'];
const RESTS = [30, 45, 60, 90, 120, 180];

/* ================= helpers ================= */
const $ = (s, r = document) => r.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pad = (n) => String(n).padStart(2, '0');
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const ymd = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parseYmd = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const restLabel = (s) => (s >= 60 && s % 60 === 0 ? `${s / 60}분` : `${s}초`);
const hm = (t) => { const d = new Date(t); return `${pad(d.getHours())}:${pad(d.getMinutes())}`; };
const num = (v) => { const n = parseFloat(String(v).replace(',', '.')); return isFinite(n) ? n : 0; };
const fmtKg = (n) => (Math.round(n * 10) / 10).toLocaleString('ko-KR');
const cmpVer = (a, b) => { const x = a.split('.').map(Number), y = b.split('.').map(Number); for (let i = 0; i < 3; i++) { if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) - (y[i] || 0); } return 0; };
const ICON = {
  check: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12l5 5 9-10"/></svg>',
  back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg>',
  down: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>',
  chev: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#A0A0A3" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>',
  prev: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg>',
  next: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>',
  close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  plus: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
  minus: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M8 12h8"/></svg>',
  grip: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#8A8A8D" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M5 9h14M5 15h14"/></svg>',
  gear: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 0 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 0 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 0 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 0 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>',
  up: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#A0A0A3" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 15V3M7 8l5-5 5 5M5 15v6h14v-6"/></svg>',
  dl: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#A0A0A3" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12M7 10l5 5 5-5M5 15v6h14v-6"/></svg>',
  tToday: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 8v8M18 8v8M3 10v4M21 10v4M6 12h12"/></svg>',
  tRoutine: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/></svg>',
  tHistory: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="16"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>',
  tGrowth: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 20h18M5 16l5-5 4 3 6-7"/></svg>'
};

/* ================= default routine ================= */
const ex = (name, sets, reps, rest, memo = '') => ({ id: uid(), name, sets, reps, rest, memo });
function defaultSplits() {
  return [
    { id: uid(), name: '가슴 + 삼두', cardio: '인클라인 속보', ex: [
      ex('스미스머신 인클라인 프레스', 4, '8–10', 120), ex('스미스머신 플랫 프레스', 4, '8–10', 120), ex('딥스', 3, '8–12', 90),
      ex('케이블 크로스오버', 3, '12–15', 60), ex('케이블 푸시다운', 3, '12', 60, '가슴 운동 후라 지친 상태. 무게보다 12회를 정확히.'),
      ex('케이블 오버헤드 익스텐션', 3, '12', 60), ex('케이블 크런치', 3, '15', 45)] },
    { id: uid(), name: '등 + 이두', cardio: 'HIIT 12분 + 저강도 18분', ex: [
      ex('컨벤셔널 데드리프트 (바닥)', 4, '5–6', 180, '워밍업 2세트 별도. 마지막 세트도 1–2회 남기기(RIR 1–2).'),
      ex('풀업 / 랫풀다운', 4, '8–10', 90), ex('티바로우 머신 (넓은 그립)', 4, '8–10', 90, '팔꿈치 60–90도로 벌려 등 중앙. 최고점 1초 조이기.'),
      ex('스탠딩 케이블 로우 (좁은 그립)', 3, '12', 60, '팔꿈치를 옆구리에 붙여 광배 하부. 상체 젖히는 반동 금지.'),
      ex('스트레이트암 풀다운', 3, '15', 60), ex('케이블 컬', 3, '12', 60), ex('해머 컬', 3, '12', 60), ex('캡틴스 체어 니 레이즈', 3, '12', 45)] },
    { id: uid(), name: '어깨', cardio: 'HIIT 12분 + 저강도 18분', ex: [
      ex('스미스머신 숄더 프레스', 4, '8–10', 120), ex('사이드 레터럴 레이즈', 4, '15', 60), ex('페이스 풀', 3, '15', 60),
      ex('케이블 리버스 플라이', 3, '12', 60), ex('스미스머신 슈러그', 3, '12', 60), ex('팔로프 프레스 (양쪽)', 3, '30초', 30), ex('행잉 레그 레이즈', 3, '12', 45)] },
    { id: uid(), name: '하체', cardio: '사이클 저강도', ex: [
      ex('핵스쿼트 머신', 4, '8–10', 120, '발판 중간~약간 아래, 어깨너비. 대퇴사두 집중.'), ex('불가리안 스플릿 스쿼트', 3, '10/측', 90),
      ex('스미스머신 힙 쓰러스트', 3, '10–12', 90), ex('레그 컬', 3, '12', 60), ex('머신 힙 어브덕션', 3, '15', 60, '끝 지점 1초 정지, 상체 살짝 숙여 중둔근.'),
      ex('케이블 우드찹 (양쪽)', 3, '12', 30)] }
  ];
}
const freshDb = () => ({ v: 1, splits: defaultSplits(), memo: '중량 정체는 정상, 무게 유지가 곧 성공. 중량이 떨어지기 시작하면 유산소를 20분으로 줄인다.', sessions: [], settings: { alert: 'vibrate' }, lastBackup: null, draft: null });

/* ================= state & storage ================= */
let db = null;
const ui = {
  tab: 'today', stack: [], pick: null, open: null, sheet: null, restOpen: false,
  hm: null, hEdit: null, gName: null, gMode: 'max', gPer: 90, update: '', toast: ''
};
let saveT = 0;
async function load() {
  try { const { value } = await Preferences.get({ key: 'db' }); db = value ? JSON.parse(value) : null; } catch (e) { db = null; }
  if (!db || !db.splits) db = freshDb();
  db.settings ||= { alert: 'vibrate' };
}
function save() { clearTimeout(saveT); saveT = setTimeout(flush, 200); }
async function flush() { clearTimeout(saveT); try { await Preferences.set({ key: 'db', value: JSON.stringify(db) }); } catch (e) {} }

/* ================= queries ================= */
const splitById = (id) => db.splits.find((s) => s.id === id);
function nextSplitId() {
  const last = db.sessions.slice().sort((a, b) => b.start - a.start)[0];
  if (!last) return db.splits[0]?.id;
  const i = db.splits.findIndex((s) => s.id === last.splitId);
  if (i < 0) return db.splits[0]?.id;
  return db.splits[(i + 1) % db.splits.length].id;
}
function prevSets(name) {
  const ss = db.sessions.slice().sort((a, b) => b.start - a.start);
  for (const s of ss) { const e = s.ex.find((x) => x.name === name && x.sets.some((y) => y.kg || y.reps)); if (e) return e.sets; }
  return [];
}
const doneSets = (e) => e.sets.filter((x) => x.done);
function sessVol(s) { return s.ex.reduce((a, e) => a + e.sets.reduce((b, x) => b + (x.done ? num(x.kg) * num(x.reps) : 0), 0), 0); }
function sessSets(s) { return s.ex.reduce((a, e) => a + doneSets(e).length, 0); }
function allNames() {
  const m = new Map();
  for (const sp of db.splits) for (const e of sp.ex) if (!m.has(e.name)) m.set(e.name, sp.name);
  for (const s of db.sessions) for (const e of s.ex) if (!m.has(e.name)) m.set(e.name, s.splitName);
  return m;
}

/* ================= draft (진행 중 운동) ================= */
function makeDraft(splitId) {
  const sp = splitById(splitId);
  db.draft = { id: uid(), date: ymd(), splitId, splitName: sp.name, start: Date.now(), rest: null,
    ex: sp.ex.map((e) => ({ exId: e.id, name: e.name, target: e.sets, reps: e.reps, rest: e.rest, memo: e.memo,
      sets: Array.from({ length: e.sets }, () => ({ kg: '', reps: '', done: false })) })) };
  save();
  return db.draft;
}
const draftHasData = () => !!db.draft && db.draft.ex.some((e) => e.sets.some((x) => x.done || x.kg || x.reps));
function previewEx(splitId) {
  const sp = splitById(splitId);
  return sp ? sp.ex.map((e) => ({ exId: e.id, name: e.name, target: e.sets, reps: e.reps, rest: e.rest, memo: e.memo,
    sets: Array.from({ length: e.sets }, () => ({ kg: '', reps: '', done: false })) })) : [];
}
function saveDraft() {
  const d = db.draft; if (!d) return;
  const exs = d.ex.map((e) => ({ name: e.name, sets: e.sets.filter((x) => x.done).map((x) => ({ kg: x.kg, reps: x.reps, done: true, t: x.t })) })).filter((e) => e.sets.length);
  if (!exs.length) return;
  const times = exs.flatMap((e) => e.sets.map((x) => x.t).filter(Boolean));
  db.sessions.push({ id: d.id, date: d.date, splitId: d.splitId, splitName: d.splitName, start: d.start, end: Math.max(...times, d.start), ex: exs });
  stopRest(true);
  db.draft = null; ui.pick = null; ui.open = null;
  save(); flush();
  toast(`${d.date.slice(5).replace('-', '월 ')}일 기록을 저장했어요`);
}

/* ================= rest timer & notifications ================= */
let restTick = 0;
const curRest = () => db.draft?.rest || ui.testRest || null;
async function ensureNotiSetup() {
  if (!NATIVE) return;
  try {
    const p = await LocalNotifications.checkPermissions();
    if (p.display !== 'granted') await LocalNotifications.requestPermissions();
    await LocalNotifications.createChannel({ id: 'rest-vibrate', name: '휴식 끝 (진동)', importance: 4, vibration: true, sound: 'silent.wav', visibility: 1 });
    await LocalNotifications.createChannel({ id: 'rest-sound', name: '휴식 끝 (소리)', importance: 5, vibration: true, visibility: 1 });
  } catch (e) {}
}
async function scheduleNoti(at, title, body) {
  if (!NATIVE) return;
  if (HAS_ALARM) { try { await RestAlarm.schedule({ at: Math.round(at), title, body, sound: db.settings.alert === 'sound' }); } catch (e) {} return; }
  try {
    await LocalNotifications.cancel({ notifications: [{ id: REST_NOTI_ID }] });
    await LocalNotifications.schedule({ notifications: [{ id: REST_NOTI_ID, title, body, channelId: db.settings.alert === 'sound' ? 'rest-sound' : 'rest-vibrate',
      smallIcon: 'ic_stat_timer', iconColor: '#39FF14', schedule: { at: new Date(at), allowWhileIdle: true } }] });
  } catch (e) {}
}
async function cancelNoti() { if (!NATIVE) return; if (HAS_ALARM) { try { await RestAlarm.cancel(); } catch (e) {} return; } try { await LocalNotifications.cancel({ notifications: [{ id: REST_NOTI_ID }] }); } catch (e) {} }
function nextLabel(d, ei, si) {
  const e = d.ex[ei];
  const k = e.sets.findIndex((x) => !x.done);
  if (k >= 0) return { title: `${e.name} · ${k + 1}세트`, prev: prevSets(e.name)[k] };
  const n = d.ex.find((x) => x.sets.some((y) => !y.done));
  if (n) { const kk = n.sets.findIndex((x) => !x.done); return { title: `${n.name} · ${kk + 1}세트`, prev: prevSets(n.name)[kk] }; }
  return { title: '오늘 무산소 끝 · 유산소', prev: null };
}
function startRest(ei, si) {
  const d = db.draft, e = d.ex[ei];
  const nx = nextLabel(d, ei, si);
  d.rest = { end: Date.now() + e.rest * 1000, len: e.rest, label: `${d.splitName} · ${sessSets(d)}/${d.ex.reduce((a, x) => a + x.sets.length, 0)} 세트`, next: nx.title,
    prev: nx.prev && (nx.prev.kg || nx.prev.reps) ? `지난번 ${nx.prev.kg || '–'}kg × ${nx.prev.reps || '–'}회` : '' };
  save();
  scheduleNoti(d.rest.end, '휴식 끝', `${nx.title} 시작`);
  ui.restOpen = true;
  runTick();
}
function adjustRest(sec) {
  const r = curRest(); if (!r || r.ended) return;
  r.end = Math.max(Date.now() + 1000, r.end + sec * 1000); r.len = Math.max(r.len + sec, 1);
  save(); scheduleNoti(r.end, '휴식 끝', `${r.next} 시작`); paintRest();
}
function stopRest(silent) {
  if (db.draft) db.draft.rest = null;
  ui.testRest = null;
  clearInterval(restTick); restTick = 0; ui.restOpen = false; cancelNoti();
  if (!silent) { save(); render(); }
}
function runTick() { clearInterval(restTick); restTick = setInterval(paintRest, 250); render(); }
function paintRest() {
  const r = curRest();
  if (!r) { clearInterval(restTick); restTick = 0; return; }
  const left = Math.max(0, Math.ceil((r.end - Date.now()) / 1000));
  const txt = `${Math.floor(left / 60)}:${pad(left % 60)}`;
  const t = $('#rt-time'); if (t) t.textContent = txt;
  const m = $('#mini-time'); if (m) m.textContent = txt;
  const ring = $('#rt-ring'); if (ring) ring.setAttribute('stroke-dashoffset', String(791.7 * (1 - left / r.len)));
  if (left <= 0 && !r.ended) {
    r.ended = true; save();
    if (!HAS_ALARM) { try { Haptics.vibrate({ duration: 600 }); } catch (e) {} }
    clearInterval(restTick); restTick = 0;
    ui.restOpen = true; ui.sheet = null; render();
  }
}

/* ================= navigation ================= */
function go(tab) { ui.tab = tab; ui.stack = []; ui.sheet = null; render(); $('.screen')?.scrollTo(0, 0); }
function push(view) { ui.stack.push(view); render(); $('.screen')?.scrollTo(0, 0); }
function pop() { ui.stack.pop(); ui.hEdit = null; render(); }
function back() {
  if (ui.sheet) { ui.sheet = null; render(); return true; }
  if (ui.restOpen) { ui.restOpen = false; render(); return true; }
  if (ui.stack.length) { pop(); return true; }
  if (ui.tab !== 'today') { go('today'); return true; }
  return false;
}
let toastT = 0;
function toast(msg) { ui.toast = msg; render(); clearTimeout(toastT); toastT = setTimeout(() => { ui.toast = ''; render(); }, 2600); }

/* ================= render ================= */
const app = document.getElementById('app');
function render() {
  const view = ui.stack[ui.stack.length - 1];
  let html = '';
  if (view?.t === 'splitEdit') html = vSplitEdit(view);
  else if (view?.t === 'session') html = vSession(view);
  else if (view?.t === 'settings') html = vSettings();
  else html = { today: vToday, routine: vRoutine, history: vHistory, growth: vGrowth }[ui.tab]();
  const keep = $('.screen')?.scrollTop || 0;
  const sameView = render.last === (view ? view.t + (view.id || '') : ui.tab);
  render.last = view ? view.t + (view.id || '') : ui.tab;
  app.innerHTML = html + vNav() + vMiniRest() + (ui.restOpen && curRest() ? vRest() : '') + (ui.sheet ? vSheet() : '') + (ui.toast ? `<div class="toast" role="status">${esc(ui.toast)}</div>` : '');
  if (sameView) { const s = $('.screen'); if (s) s.scrollTop = keep; }
  // 패널·팝업이 떠 있으면 뒤 화면은 스크롤도, 터치도 안 되게 막는다
  const modal = !!ui.sheet || (ui.restOpen && !!curRest());
  app.classList.toggle('modal', modal);
  app.querySelectorAll('.screen, nav.tabs, .minirest').forEach((el) => { if (modal) el.setAttribute('inert', ''); else el.removeAttribute('inert'); });
  if (curRest()) paintRest();
  if (!view && ui.tab === 'growth') drawChart();
}

function vNav() {
  const it = [['today', '오늘', ICON.tToday], ['routine', '루틴', ICON.tRoutine], ['history', '기록', ICON.tHistory], ['growth', '성장', ICON.tGrowth]];
  return `<nav class="tabs" aria-label="하단 메뉴">${it.map(([k, l, ic]) => `<button data-a="tab" data-v="${k}" ${ui.tab === k ? 'aria-current="page"' : ''}>${ic}${l}</button>`).join('')}</nav>`;
}
function vMiniRest() {
  const r = curRest();
  if (!r || ui.restOpen) return '';
  return `<button class="minirest" data-a="restOpen"><span>휴식 중 · 다음 ${esc(r.next)}</span><b id="mini-time"></b></button>`;
}
function vRest() {
  const r = curRest();
  if (r.ended) return vAlarm(r);
  return `<div class="rest${r.ended ? ' end' : ''}" role="dialog" aria-label="휴식 타이머">
    <div style="display:flex;align-items:center;justify-content:space-between">
      <button class="icbtn" data-a="restClose" aria-label="타이머 접기">${ICON.down}</button>
      <div style="font-size:14px;font-weight:600;color:var(--mute)">${esc(r.label)}</div><div style="width:44px"></div></div>
    <div style="margin-top:32px"><div id="rt-kick" style="font-size:13px;font-weight:600;color:var(--neon)">${r.ended ? '휴식 끝 · 다음 세트' : '휴식 중'}</div>
      <h1 class="big" style="font-size:56px">REST</h1></div>
    <div class="ring"><svg viewBox="0 0 280 280" aria-hidden="true"><circle cx="140" cy="140" r="126" fill="none" stroke="#1F1F1F" stroke-width="14"/>
      <circle id="rt-ring" cx="140" cy="140" r="126" fill="none" stroke="#39FF14" stroke-width="14" stroke-dasharray="791.7" stroke-dashoffset="0" transform="rotate(-90 140 140)"/></svg>
      <div class="c"><div class="time" id="rt-time" role="timer"></div><div style="font-size:14px;color:var(--mute)">${restLabel(r.len)} 중</div></div></div>
    <div class="two" style="margin-top:28px"><button class="pill" data-a="restAdj" data-v="-15">−15초</button><button class="pill" data-a="restAdj" data-v="15">+15초</button></div>
    <button class="cta" style="margin-top:10px" data-a="restEnd">휴식 끝내기</button>
    <div style="margin-top:22px;border-top:1px solid var(--line);padding-top:16px;display:flex;flex-direction:column;gap:4px">
      <div style="font-size:13px;color:var(--mute)">다음</div><div style="font-size:17px;font-weight:700">${esc(r.next)}</div>
      ${r.prev ? `<div style="font-size:14px;color:var(--mute)">${esc(r.prev)}</div>` : ''}</div>
    <div style="margin-top:auto;padding-top:20px;font-size:13px;color:var(--mute)">다른 앱으로 넘어가도 휴식이 끝나면 ${db.settings.alert === 'sound' ? '소리와 진동으로' : '진동으로'} 알려요.</div>
  </div>`;
}

function vAlarm(r) {
  return `<div class="alarm" role="alertdialog" aria-label="휴식 끝 알람">
    <div class="al-kick">${esc(r.label)}</div>
    <h1 class="big al-big">TIME'S<br>UP</h1>
    <div class="al-sub kr">휴식 끝</div>
    <div class="al-next"><span>다음</span><b>${esc(r.next)}</b>${r.prev ? `<small>${esc(r.prev)}</small>` : ''}</div>
    <button class="al-stop" data-a="alarmStop">알람 종료</button>
  </div>`;
}

/* ---------- 오늘 ---------- */
function vToday() {
  const d = db.draft;
  const now = new Date();
  const dateObj = d ? parseYmd(d.date) : now;
  const carry = d && d.date !== ymd();
  const sel = d ? d.splitId : (ui.pick && splitById(ui.pick) ? ui.pick : nextSplitId());
  const nextId = nextSplitId();
  const list = d ? d.ex : previewEx(sel);
  const total = list.reduce((a, e) => a + e.sets.length, 0);
  const done = list.reduce((a, e) => a + doneSets(e).length, 0);
  const mins = d ? Math.max(0, Math.round((Date.now() - d.start) / 60000)) : 0;
  const chips = db.splits.map((s) => `<button class="chip" data-a="pick" data-v="${s.id}" aria-pressed="${s.id === sel}">${esc(s.name)}${s.id === nextId ? '<span class="tag">다음 차례</span>' : ''}</button>`).join('');
  const rows = list.map((e, i) => vExRow(e, i, d)).join('');
  return `<main class="screen">
    <header class="hd"><div><div class="kick">${dateObj.getMonth() + 1}월 ${dateObj.getDate()}일 ${WD[dateObj.getDay()]}요일${carry ? ' · 이어서 하는 중' : ' · 오늘'}</div><h1 class="big">TODAY</h1></div></header>
    <section style="padding:22px 20px 0" aria-label="부위 선택"><div class="lbl">오늘 할 부위</div><div class="chips">${chips}</div></section>
    <section class="prog" aria-label="진행"><div class="row"><div style="display:flex;align-items:baseline;gap:6px"><span class="n">${done}</span><span style="font-size:15px;color:var(--mute)">/ ${total} 세트</span></div>
      <div style="font-size:14px;color:var(--mute);text-align:right">${d ? `진행 중 · ${mins}분 · 자동 보관됨` : '세트를 완료하면 시작돼요'}</div></div>
      <div class="bar"><i style="width:${total ? Math.round(done / total * 100) : 0}%"></i></div></section>
    ${list.length ? `<ol class="exlist">${rows}</ol>` : '<div class="empty">이 부위에 종목이 없어요. 루틴 탭에서 추가해 주세요.</div>'}
    <div class="saveblock"><button class="cta" data-a="saveDraft" ${done ? '' : 'disabled'}>운동 기록 저장</button>
      <div class="note" style="color:var(--mute)">${done ? `저장하면 ${dateObj.getMonth() + 1}월 ${dateObj.getDate()}일 기록으로 남아요` : '완료한 세트가 있어야 저장할 수 있어요'}</div>
      ${d ? '<button class="link-danger" data-a="discard">진행 중인 기록 지우기</button>' : ''}</div>
  </main>`;
}
function vExRow(e, i, d) {
  const dn = doneSets(e).length, all = dn >= e.sets.length;
  const open = ui.open === i;
  const spec = `${e.target}×${esc(e.reps)} · 휴식 ${restLabel(e.rest)}`;
  const right = all ? `<span class="okdot">${ICON.check.replace('fill="none"', 'fill="none" stroke="#0A0A0A"')}</span>` : `<span class="cnt${dn ? ' on' : ''}">${dn}/${e.sets.length}</span>`;
  let body = '';
  if (open) {
    const pv = prevSets(e.name);
    const firstOpen = e.sets.findIndex((x) => !x.done);
    body = `<div class="sets"><div class="sgrid h"><span>세트</span><span>지난번</span><span>KG</span><span>회</span><span style="text-align:center">완료</span></div>
      ${e.sets.map((x, k) => { const p = pv[k] || {}; return `<div class="sgrid${x.done ? ' done-row' : ''}">
        <span class="k" style="${k === firstOpen ? 'color:#fff' : ''}">${k + 1}</span><span class="p">${p.kg || p.reps ? `${esc(p.kg || '–')}×${esc(p.reps || '–')}` : '–'}</span>
        <label><span class="sr">${k + 1}세트 무게</span><input class="inp" inputmode="decimal" data-i="${i}" data-k="${k}" data-f="kg" value="${esc(x.kg)}" placeholder="${esc(p.kg || '')}"></label>
        <label><span class="sr">${k + 1}세트 횟수</span><input class="inp" inputmode="numeric" data-i="${i}" data-k="${k}" data-f="reps" value="${esc(x.reps)}" placeholder="${esc(p.reps || '')}"></label>
        <button class="ck${!x.done && k === firstOpen ? ' next' : ''}" data-a="check" data-i="${i}" data-k="${k}" aria-pressed="${!!x.done}" aria-label="${k + 1}세트 ${x.done ? '완료 취소' : '완료'}">${ICON.check}</button></div>`; }).join('')}
      ${e.memo ? `<div class="tip">${esc(e.memo)}</div>` : ''}
      ${pv.length ? '<div class="tip">빈칸은 지난번 기록이 흐리게 보여요. 그대로 완료를 누르면 그 값으로 기록돼요.</div>' : ''}</div>`;
  }
  return `<li class="${all ? 'done' : ''}${open ? ' open' : ''}"><button class="exhead" data-a="toggle" data-i="${i}" aria-expanded="${open}">
    <span class="num${dn || open ? ' on' : ''}">${pad(i + 1)}</span><span class="t"><b>${esc(e.name)}</b><small>${spec}</small></span>${right}</button>${body}</li>`;
}

/* ---------- 루틴 ---------- */
function vRoutine() {
  const nextId = nextSplitId();
  const lastOf = (id) => db.sessions.filter((s) => s.splitId === id).sort((a, b) => b.start - a.start)[0];
  return `<main class="screen">
    <header class="hd"><div><div class="kick">${db.splits.length}분할 · 순서대로 돌아가요</div><h1 class="big">ROUTINE</h1></div>
      <button class="icbtn" data-a="settings" aria-label="설정" style="margin-bottom:6px">${ICON.gear}</button></header>
    <ol class="cards">${db.splits.map((s, i) => { const l = lastOf(s.id); const sets = s.ex.reduce((a, e) => a + e.sets, 0); const dt = l && parseYmd(l.date);
      return `<li><button class="card" data-a="editSplit" data-v="${s.id}"><span class="bn${s.id === nextId ? ' on' : ''}">${pad(i + 1)}</span>
      <span><span style="display:flex;align-items:center;gap:8px;flex-wrap:wrap"><span class="nm kr">${esc(s.name)}</span>${s.id === nextId ? '<span class="tag">다음 차례</span>' : ''}</span>
      <small>${s.ex.length}종목 · ${sets}세트${s.cardio ? ' · ' + esc(s.cardio) : ''}</small><small style="font-size:13px">${dt ? `마지막 ${dt.getMonth() + 1}.${pad(dt.getDate())} ${WD[dt.getDay()]}` : '아직 기록 없음'}</small></span>${ICON.chev}</button></li>`; }).join('')}</ol>
    <div style="padding:14px 20px 0"><button class="ghost" data-a="addSplit">${ICON.plus}부위 추가</button></div>
    <div class="memo"><div class="lbl">운영 메모</div><p>${esc(db.memo || '메모가 없어요')}</p><button class="pill" data-a="editMemo">메모 수정</button></div>
  </main>`;
}
function vSplitEdit(view) {
  const s = splitById(view.id); if (!s) { ui.stack.pop(); return vRoutine(); }
  const idx = db.splits.indexOf(s);
  return `<main class="screen sub">
    <div class="topbar"><button class="icbtn" data-a="pop" aria-label="루틴으로">${ICON.back}</button><button class="pill white" data-a="pop">완료</button></div>
    <div style="padding:18px 20px 0;display:flex;flex-direction:column;gap:4px"><div class="lbl">${pad(idx + 1)} · 편집 중</div>
      <h1 class="kr" style="margin:0;font-size:40px;line-height:1.05">${esc(s.name)}</h1><div style="font-size:14px;color:var(--mute)">${s.cardio ? '유산소 · ' + esc(s.cardio) : '유산소 없음'}</div>
      <button class="pill" data-a="renameSplit" style="align-self:flex-start;margin-top:8px">이름·유산소 수정</button></div>
    <ol class="edlist" id="edlist">${s.ex.map((e, i) => `<li data-i="${i}"><button class="handle" data-drag="${i}" aria-label="${esc(e.name)} 순서 바꾸기">${ICON.grip}</button>
      <button class="t" data-a="editEx" data-i="${i}"><b>${esc(e.name)}</b><small>${e.sets}×${esc(e.reps)} · 휴식 ${restLabel(e.rest)}</small></button>
      <button class="del" data-a="delEx" data-i="${i}" aria-label="${esc(e.name)} 삭제">${ICON.minus}</button></li>`).join('')}</ol>
    <div style="padding:14px 20px 0"><button class="ghost" data-a="addEx">${ICON.plus}종목 추가</button></div>
    <div style="padding:24px 20px 0"><button class="link-danger" data-a="delSplit">이 부위 삭제</button></div>
  </main>`;
}

/* ---------- 기록 ---------- */
function vHistory() {
  const now = new Date();
  ui.hm ||= { y: now.getFullYear(), m: now.getMonth() };
  const { y, m } = ui.hm;
  const first = new Date(y, m, 1), days = new Date(y, m + 1, 0).getDate();
  const inMonth = db.sessions.filter((s) => { const d = parseYmd(s.date); return d.getFullYear() === y && d.getMonth() === m; }).sort((a, b) => b.start - a.start);
  const has = new Set(inMonth.map((s) => parseYmd(s.date).getDate()));
  const todayS = ymd();
  let cells = WD.map((w) => `<div class="w">${w}</div>`).join('');
  for (let i = 0; i < first.getDay(); i++) cells += '<div class="d"><span></span><i></i></div>';
  for (let d = 1; d <= days; d++) {
    const ds = `${y}-${pad(m + 1)}-${pad(d)}`;
    cells += `<div class="d${has.has(d) ? ' has' : ''}${ds === todayS ? ' today' : ''}${ds > todayS ? ' fut' : ''}"><span>${d}</span><i></i></div>`;
  }
  const prevMonth = new Date(y, m - 1, 1), prevCnt = db.sessions.filter((s) => { const d = parseYmd(s.date); return d.getFullYear() === prevMonth.getFullYear() && d.getMonth() === prevMonth.getMonth(); }).length;
  const diff = inMonth.length - prevCnt;
  return `<main class="screen">
    <header class="hd"><div><div class="kick">${m + 1}월 ${inMonth.length}회${prevCnt || inMonth.length ? ` · 지난달보다 ${diff >= 0 ? diff + '회 더' : -diff + '회 덜'}` : ''}</div><h1 class="big">HISTORY</h1></div></header>
    <section class="cal" aria-label="달력"><div class="calnav"><button class="icbtn" data-a="month" data-v="-1" aria-label="이전 달">${ICON.prev}</button><span>${y}년 ${m + 1}월</span><button class="icbtn" data-a="month" data-v="1" aria-label="다음 달">${ICON.next}</button></div>
      <div class="calg">${cells}</div>
      <div class="legend"><span><span style="width:8px;height:8px;border-radius:50%;background:var(--neon)"></span>운동한 날</span><span><span style="width:12px;height:10px;border-radius:6px;border:1.5px solid #fff"></span>오늘</span></div></section>
    ${inMonth.length ? `<ol class="slist">${inMonth.map((s) => { const d = parseYmd(s.date); const mins = Math.max(1, Math.round((s.end - s.start) / 60000));
      return `<li><button data-a="openSession" data-v="${s.id}"><span><span class="dd">${pad(d.getDate())}</span><small>${d.getMonth() + 1}월 ${WD[d.getDay()]}</small></span>
      <span><b>${esc(s.splitName)}</b><div class="m">${sessSets(s)}세트 · ${mins}분 · 볼륨 ${fmtKg(sessVol(s))}kg</div></span>${ICON.chev}</button></li>`; }).join('')}</ol>`
      : '<div class="empty">이 달에는 저장된 운동이 없어요</div>'}
  </main>`;
}
function vSession(view) {
  const s = db.sessions.find((x) => x.id === view.id); if (!s) { ui.stack.pop(); return vHistory(); }
  const d = parseYmd(s.date), mins = Math.max(1, Math.round((s.end - s.start) / 60000));
  const ed = ui.hEdit === s.id;
  const exs = s.ex.map((e, i) => { const top = Math.max(0, ...e.sets.map((x) => num(x.kg)));
    const body = ed ? `<div class="edsets">${e.sets.map((x, k) => `<div class="sgrid"><span class="k">${k + 1}</span>
        <label><span class="sr">${k + 1}세트 무게</span><input class="inp" inputmode="decimal" data-he="${i}" data-k="${k}" data-f="kg" value="${esc(x.kg)}"></label>
        <label><span class="sr">${k + 1}세트 횟수</span><input class="inp" inputmode="numeric" data-he="${i}" data-k="${k}" data-f="reps" value="${esc(x.reps)}"></label></div>`).join('')}</div>`
      : `<span class="r2">${e.sets.map((x) => `${esc(x.kg || '맨몸')}×${esc(x.reps || '–')}`).join(' · ')}</span>`;
    return `<li><span class="num">${pad(i + 1)}</span><span class="r1"><b>${esc(e.name)}</b><em>${top ? '최고 ' + fmtKg(top) + 'kg' : '맨몸'}</em></span>${body}</li>`; }).join('');
  return `<main class="screen sub">
    <div class="topbar"><button class="icbtn" data-a="pop" aria-label="기록으로">${ICON.back}</button><button class="pill${ed ? ' white' : ''}" data-a="${ed ? 'hEditDone' : 'hEdit'}">${ed ? '수정 완료' : '수정'}</button></div>
    <header style="padding:18px 20px 0;display:flex;flex-direction:column;gap:6px"><div style="font-size:14px;font-weight:500;color:var(--mute)">${d.getMonth() + 1}월 ${d.getDate()}일 ${WD[d.getDay()]}요일 · ${hm(s.start)}–${hm(s.end)}</div>
      <h1 class="kr" style="margin:0;font-size:40px;line-height:1.05">${esc(s.splitName)}</h1></header>
    <div class="stats"><div><span>시간</span><b>${mins}<small>분</small></b></div><div><span>세트</span><b>${sessSets(s)}</b></div><div><span>볼륨</span><b style="color:var(--neon)">${fmtKg(sessVol(s))}<small>kg</small></b></div></div>
    <ol class="dex">${exs}</ol>
    <div style="padding:18px 20px 0"><button class="link-danger" data-a="delSession">이 기록 삭제</button></div>
  </main>`;
}

/* ---------- 성장 ---------- */
function series(name) {
  const pts = [];
  for (const s of db.sessions) for (const e of s.ex) {
    if (e.name !== name) continue;
    const sets = e.sets.filter((x) => num(x.kg) > 0);
    if (!sets.length) continue;
    const ts = sets.map((x) => x.t).filter(Boolean);
    pts.push({ x: ts.length ? Math.min(...ts) : s.start, date: s.date, t: ts.length ? Math.min(...ts) : s.start, max: Math.max(...sets.map((x) => num(x.kg))), vol: sets.reduce((a, x) => a + num(x.kg) * num(x.reps), 0), sets });
  }
  return pts.sort((a, b) => a.x - b.x);
}
function vGrowth() {
  const names = allNames();
  const known = new Set();
  let opts = '';
  for (const s of db.splits) { opts += `<optgroup label="${esc(s.name)}">${s.ex.map((e) => { known.add(e.name); return `<option value="${esc(e.name)}">${esc(e.name)}</option>`; }).join('')}</optgroup>`; }
  const old = [...names.keys()].filter((n) => !known.has(n));
  if (old.length) opts += `<optgroup label="이전 종목">${old.map((n) => `<option value="${esc(n)}">${esc(n)}</option>`).join('')}</optgroup>`;
  if (!ui.gName || !names.has(ui.gName)) {
    const withData = [...names.keys()].find((n) => series(n).length);
    ui.gName = withData || [...names.keys()][0] || '';
  }
  const all = series(ui.gName);
  const cut = ui.gPer ? Date.now() - ui.gPer * 864e5 : 0;
  const pts = all.filter((p) => p.x >= cut);
  ui.gPts = pts;
  const val = (p) => (ui.gMode === 'max' ? p.max : p.vol);
  let kpi = '';
  if (pts.length) {
    const last = val(pts[pts.length - 1]), best = Math.max(...pts.map(val)), diff = last - val(pts[0]);
    const lb = ui.gPer === 30 ? '1개월 전 대비' : ui.gPer === 90 ? '3개월 전 대비' : '처음 대비';
    kpi = `<div class="kpis"><div><span>최근</span><b>${fmtKg(last)}</b></div><div><span>최고</span><b>${fmtKg(best)}</b></div><div><span>${lb}</span><b class="${diff > 0 ? 'up' : ''}">${diff > 0 ? '+' : ''}${fmtKg(diff)}</b></div></div>`;
  }
  const per = [[30, '1개월'], [90, '3개월'], [0, '전체']].map(([v, l]) => `<button data-a="gPer" data-v="${v}" aria-pressed="${ui.gPer === v}">${l}</button>`).join('');
  return `<main class="screen">
    <header class="hd"><div><div class="kick">종목별 ${ui.gMode === 'max' ? '무게' : '볼륨'} 변화 · 단위 kg</div><h1 class="big">PROGRESS</h1></div></header>
    <div class="gsel"><div class="selwrap"><label class="sr" for="gsel">종목</label><select id="gsel" data-a="gName">${opts.replace(`value="${esc(ui.gName)}"`, `value="${esc(ui.gName)}" selected`)}</select>${ICON.down.replace('viewBox', 'width="18" height="18" viewBox')}</div>
      <div class="seg"><button data-a="gMode" data-v="max" aria-pressed="${ui.gMode === 'max'}">최고 무게</button><button data-a="gMode" data-v="vol" aria-pressed="${ui.gMode === 'vol'}">볼륨</button></div></div>
    ${kpi}<div class="per">${per}</div>
    ${pts.length ? `<figure class="chart" id="chart" style="margin-bottom:0"><svg id="csvg" role="img" aria-label="${esc(ui.gName)} ${ui.gMode === 'max' ? '최고 무게' : '볼륨'} 선 그래프"></svg><div class="ctip" id="ctip"></div></figure>
      <section class="glog"><h2>날짜·시간별 기록</h2>${pts.slice().reverse().map((p) => { const d = parseYmd(p.date); return `<div class="r"><span><b>${d.getMonth() + 1}/${d.getDate()} ${WD[d.getDay()]}</b><small>${hm(p.t)}</small></span>
        <span class="s">${p.sets.map((x) => `${esc(x.kg)}×${esc(x.reps || '–')}`).join(' · ')}</span><span class="v">${fmtKg(val(p))}</span></div>`; }).join('')}</section>`
      : `<div class="empty">${all.length ? '이 기간에는 기록이 없어요' : '이 종목은 아직 무게 기록이 없어요'}</div>`}
  </main>`;
}
function drawChart() {
  const svg = $('#csvg'); if (!svg) return;
  const pts = ui.gPts || [], val = (p) => (ui.gMode === 'max' ? p.max : p.vol);
  const w = svg.clientWidth || 350, h = 240, L = 44, R = 14, T = 18, B = 30;
  svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
  const vs = pts.map(val);
  let lo = Math.min(...vs), hi = Math.max(...vs);
  if (lo === hi) { lo -= Math.max(5, lo * 0.1); hi += Math.max(5, hi * 0.1); }
  const raw = (hi - lo) / 4, mag = 10 ** Math.floor(Math.log10(raw)), step = [1, 2, 2.5, 5, 10].map((s) => s * mag).find((s) => s >= raw);
  lo = Math.max(0, Math.floor(lo / step) * step); hi = Math.ceil(hi / step) * step;
  let x0 = pts[0].x, x1 = pts[pts.length - 1].x; if (x0 === x1) { x0 -= 3 * 864e5; x1 += 3 * 864e5; }
  const X = (t) => L + (t - x0) / (x1 - x0) * (w - L - R), Y = (v) => T + (1 - (v - lo) / (hi - lo)) * (h - T - B);
  let s = '';
  for (let v = lo; v <= hi + 1e-9; v += step) s += `<line x1="${L}" x2="${w - R}" y1="${Y(v)}" y2="${Y(v)}" stroke="#2A2A2A"/><text x="${L - 8}" y="${Y(v) + 4}" text-anchor="end">${fmtKg(v)}</text>`;
  const n = Math.max(2, Math.min(4, Math.floor((w - L - R) / 80)));
  for (let j = 0; j < n; j++) { const t = x0 + (x1 - x0) * j / (n - 1), d = new Date(t); s += `<text x="${X(t)}" y="${h - 10}" text-anchor="${j === 0 ? 'start' : j === n - 1 ? 'end' : 'middle'}">${d.getMonth() + 1}/${d.getDate()}</text>`; }
  const P = pts.map((p) => [X(p.x), Y(val(p))]);
  s += `<line id="cx" y1="${T}" y2="${h - B}" stroke="#8A8A8D" stroke-dasharray="3 3" style="display:none"/>`;
  s += `<polyline points="${P.map((p) => p.join(',')).join(' ')}" fill="none" stroke="#39FF14" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>`;
  s += P.map((p, i) => `<circle data-ci="${i}" cx="${p[0]}" cy="${p[1]}" r="4.5" fill="#39FF14" stroke="#141414" stroke-width="2"/>`).join('');
  svg.innerHTML = s;
  const tip = $('#ctip');
  const pick = (ev) => {
    const r = svg.getBoundingClientRect(), mx = (ev.clientX - r.left) * w / r.width;
    let bi = 0; P.forEach((p, i) => { if (Math.abs(p[0] - mx) < Math.abs(P[bi][0] - mx)) bi = i; });
    const p = pts[bi], d = parseYmd(p.date);
    svg.querySelectorAll('circle').forEach((c, i) => c.setAttribute('r', i === bi ? '7' : '4.5'));
    const cx = $('#cx'); cx.setAttribute('x1', P[bi][0]); cx.setAttribute('x2', P[bi][0]); cx.style.display = '';
    tip.innerHTML = `<b>${fmtKg(val(p))}kg</b> · ${p.sets.length}세트<br>${d.getMonth() + 1}/${d.getDate()} ${WD[d.getDay()]} ${hm(p.t)}`;
    tip.style.display = 'block';
    tip.style.left = `${Math.min(Math.max(P[bi][0] * r.width / w, 70), r.width - 70)}px`;
    tip.style.top = `${P[bi][1] * r.height / h}px`;
  };
  svg.addEventListener('pointerdown', pick);
  svg.addEventListener('pointermove', (e) => { if (e.buttons || e.pointerType === 'mouse') pick(e); });
}

/* ---------- 설정 ---------- */
function vSettings() {
  const a = db.settings.alert;
  const lb = db.lastBackup ? (() => { const d = new Date(db.lastBackup); return `${d.getMonth() + 1}월 ${d.getDate()}일`; })() : '없음';
  return `<main class="screen sub">
    <div class="topbar"><button class="icbtn" data-a="pop" aria-label="루틴으로">${ICON.back}</button></div>
    <header style="padding:18px 20px 0"><h1 class="big">SETTINGS</h1></header>
    <section class="sec"><h2>휴식 끝 알림</h2><div class="rows">
      <label class="rowi" style="justify-content:flex-start"><input type="radio" name="alert" data-a="alert" value="vibrate" ${a === 'vibrate' ? 'checked' : ''}><span class="tt"><b>진동만</b><small>음악을 듣는 중에도 끊기지 않아요</small></span></label>
      <label class="rowi" style="justify-content:flex-start"><input type="radio" name="alert" data-a="alert" value="sound" ${a === 'sound' ? 'checked' : ''}><span class="tt"><b>소리 + 진동</b><small>음악이 잠깐 작아졌다 돌아와요</small></span></label></div>
      <button class="pill" style="margin-top:14px;height:48px" data-a="testNoti">5초 뒤 알림 테스트</button></section>
    ${HAS_ALARM ? vPerms() : ''}
    <section class="sec"><h2>백업</h2><div class="rows">
      <button class="rowi" data-a="export"><span class="tt"><b>백업 파일 내보내기</b><small>루틴과 기록 전체 · 마지막 백업 ${lb}</small></span>${ICON.up}</button>
      <button class="rowi" data-a="import"><span class="tt"><b>백업 파일에서 복원</b><small>지금 기록을 덮어써요. 복원 전에 한 번 더 물어봐요</small></span>${ICON.dl}</button></div>
      <input type="file" id="importFile" accept="application/json,.json" class="sr"></section>
    <section class="sec"><h2>앱 정보</h2><div class="rows"><div class="rowi"><span class="tt"><b>버전 ${esc(ui.ver || APP_VERSION)}</b><small>${esc(ui.update || '새 버전은 앱을 켤 때 자동으로 받아요')}</small></span>${ui.update ? '' : '<span class="badge">최신</span>'}</div></div></section>
  </main>`;
}

function vPerms() {
  const p = ui.perm || {};
  const row = (k, ok, t, d) => `<button class="rowi" data-a="perm" data-v="${k}"><span class="tt"><b>${t}</b><small>${d}</small></span>${ok ? '<span class="badge">허용됨</span>' : '<span class="badge" style="color:#0A0A0A;background:var(--neon)">허용하기</span>'}</button>`;
  return `<section class="sec"><h2>알람이 화면 맨 앞에 뜨게 하기</h2><div class="rows">
    ${row('overlay', p.overlay, '다른 앱 위에 표시', '책 앱 등을 보고 있어도 휴식이 끝나면 이 앱이 맨 앞으로 나와요')}
    ${row('full', p.fullScreen, '전체 화면 알림', '화면이 꺼져 있거나 잠겨 있을 때 알람 화면을 띄워요')}</div>
    ${p.notifications === false ? '<div class="note" style="color:var(--danger);margin-top:8px">알림이 꺼져 있어요. 휴대폰 설정 › 앱 › 운동 기록 › 알림을 켜 주세요.</div>' : ''}</section>`;
}
async function refreshPerm() {
  if (!HAS_ALARM) return;
  try { ui.perm = await RestAlarm.status(); if (ui.stack.at(-1)?.t === 'settings') render(); } catch (e) {}
}

/* ---------- 시트 ---------- */
function vSheet() {
  const sh = ui.sheet;
  if (sh.t === 'ex') {
    const names = allNames(), q = sh.name.trim();
    const sug = q ? [...names.entries()].filter(([n]) => n.includes(q) && n !== q).slice(0, 4) : [];
    return `<div class="scrim" data-a="sheetBg"><section class="sheet" role="dialog" aria-label="${sh.i == null ? '종목 추가' : '종목 수정'}">
      <div class="grab"></div><div class="sh"><h2 class="kr">${sh.i == null ? '종목 추가' : '종목 수정'}</h2><button class="icbtn" data-a="sheetClose" aria-label="닫기">${ICON.close}</button></div>
      <div class="field"><label class="lbl" for="exname">이름</label><input class="tin" id="exname" data-sf="name" value="${esc(sh.name)}" placeholder="예: 케이블 컬" autocomplete="off">
        ${sug.length ? `<div class="sugg" id="sugg"><div class="cap">전에 했던 운동</div>${sug.map(([n, f]) => `<button data-a="sugg" data-v="${esc(n)}"><span>${esc(n)}</span><small>${esc(f)}</small></button>`).join('')}</div>` : '<div id="sugg"></div>'}</div>
      <div class="two"><div class="field"><span class="lbl">세트</span><div class="stepper"><button data-a="setStep" data-v="-1" aria-label="세트 줄이기">−</button><span>${sh.sets}</span><button data-a="setStep" data-v="1" aria-label="세트 늘리기">+</button></div></div>
        <div class="field"><label class="lbl" for="exreps">횟수</label><input class="tin" id="exreps" data-sf="reps" value="${esc(sh.reps)}" placeholder="예: 8–10"></div></div>
      <div class="field"><span class="lbl">휴식</span><div class="rchips">${RESTS.map((r) => `<button class="rchip" data-a="restPick" data-v="${r}" aria-pressed="${sh.rest === r}">${restLabel(r)}</button>`).join('')}</div></div>
      <div class="field"><label class="lbl" for="exmemo">메모 (선택)</label><textarea class="tin" id="exmemo" data-sf="memo" rows="2" placeholder="자세 포인트, 기구 세팅 등">${esc(sh.memo)}</textarea></div>
      <button class="cta" data-a="exSave">${sh.i == null ? '추가하기' : '저장'}</button>
      ${sh.i != null ? '<button class="link-danger" data-a="exDel" style="align-self:center">이 종목 삭제</button>' : ''}</section></div>`;
  }
  if (sh.t === 'split') {
    return `<div class="scrim" data-a="sheetBg"><section class="sheet" role="dialog" aria-label="부위">
      <div class="grab"></div><div class="sh"><h2 class="kr">${sh.id ? '이름·유산소 수정' : '부위 추가'}</h2><button class="icbtn" data-a="sheetClose" aria-label="닫기">${ICON.close}</button></div>
      <div class="field"><label class="lbl" for="spname">부위 이름</label><input class="tin" id="spname" data-sf="name" value="${esc(sh.name)}" placeholder="예: 팔 + 복근"></div>
      <div class="field"><label class="lbl" for="spcardio">유산소 (선택)</label><input class="tin" id="spcardio" data-sf="cardio" value="${esc(sh.cardio)}" placeholder="예: 사이클 저강도 30분"></div>
      <button class="cta" data-a="splitSave">${sh.id ? '저장' : '추가하고 종목 넣기'}</button></section></div>`;
  }
  if (sh.t === 'memo') {
    return `<div class="scrim" data-a="sheetBg"><section class="sheet" role="dialog" aria-label="운영 메모">
      <div class="grab"></div><div class="sh"><h2 class="kr">운영 메모</h2><button class="icbtn" data-a="sheetClose" aria-label="닫기">${ICON.close}</button></div>
      <div class="field"><label class="sr" for="memo">메모</label><textarea class="tin" id="memo" data-sf="text" rows="6">${esc(sh.text)}</textarea></div>
      <button class="cta" data-a="memoSave">저장</button></section></div>`;
  }
  return '';
}

/* ================= events ================= */
app.addEventListener('input', (e) => {
  const t = e.target;
  if (t.dataset.f && t.dataset.i != null && t.dataset.he == null) {
    const i = +t.dataset.i, k = +t.dataset.k;
    if (!db.draft) { makeDraft(ui.pick && splitById(ui.pick) ? ui.pick : nextSplitId()); }
    db.draft.ex[i].sets[k][t.dataset.f] = t.value.trim(); save();
    return;
  }
  if (t.dataset.he != null) {
    const s = db.sessions.find((x) => x.id === ui.hEdit); if (!s) return;
    s.ex[+t.dataset.he].sets[+t.dataset.k][t.dataset.f] = t.value.trim(); save();
    return;
  }
  if (t.dataset.sf && ui.sheet) {
    ui.sheet[t.dataset.sf] = t.value;
    if (ui.sheet.t === 'ex' && t.dataset.sf === 'name') {
      const box = $('#sugg'); const q = t.value.trim(); const names = allNames();
      const sug = q ? [...names.entries()].filter(([n]) => n.includes(q) && n !== q).slice(0, 4) : [];
      if (box) { box.className = sug.length ? 'sugg' : ''; box.innerHTML = sug.length ? `<div class="cap">전에 했던 운동</div>${sug.map(([n, f]) => `<button data-a="sugg" data-v="${esc(n)}"><span>${esc(n)}</span><small>${esc(f)}</small></button>`).join('')}` : ''; }
    }
  }
});
app.addEventListener('change', (e) => {
  const t = e.target;
  if (t.dataset.a === 'gName') { ui.gName = t.value; render(); }
  else if (t.dataset.a === 'alert') { db.settings.alert = t.value; save(); }
  else if (t.id === 'importFile' && t.files[0]) importFile(t.files[0]);
});
app.addEventListener('click', async (e) => {
  const b = e.target.closest('[data-a]'); if (!b) return;
  const a = b.dataset.a, v = b.dataset.v;
  if (a === 'sheetBg') { if (e.target === b) { ui.sheet = null; render(); } return; }
  switch (a) {
    case 'tab': go(v); break;
    case 'pop': pop(); break;
    case 'pick': {
      if (db.draft && db.draft.splitId !== v) {
        if (draftHasData() && !confirm('진행 중인 기록이 있어요. 부위를 바꾸면 지금까지 입력한 내용이 사라져요. 바꿀까요?')) return;
        stopRest(true); db.draft = null; save();
      }
      ui.pick = v; ui.open = null; render(); break;
    }
    case 'toggle': ui.open = ui.open === +b.dataset.i ? null : +b.dataset.i; render(); break;
    case 'check': {
      const i = +b.dataset.i, k = +b.dataset.k;
      if (!db.draft) makeDraft(ui.pick && splitById(ui.pick) ? ui.pick : nextSplitId());
      const ex = db.draft.ex[i], x = ex.sets[k];
      if (!x.done) {
        const p = prevSets(ex.name)[k] || {};
        if (!x.kg && p.kg) x.kg = p.kg; if (!x.reps && p.reps) x.reps = p.reps;
        x.done = true; x.t = Date.now();
        try { Haptics.impact({ style: ImpactStyle.Light }); } catch (er) {}
        ensureNotiSetup();
        save(); startRest(i, k);
      } else { x.done = false; delete x.t; save(); render(); }
      break;
    }
    case 'saveDraft': saveDraft(); break;
    case 'discard': if (confirm('진행 중인 기록을 지울까요? 되돌릴 수 없어요.')) { stopRest(true); db.draft = null; ui.open = null; save(); render(); } break;
    case 'restOpen': ui.restOpen = true; render(); break;
    case 'restClose': ui.restOpen = false; render(); break;
    case 'restAdj': adjustRest(+v); break;
    case 'restEnd': stopRest(); break;
    case 'alarmStop': stopRest(); break;
    case 'perm': if (v === 'overlay') RestAlarm.openOverlaySettings().catch(() => {}); else RestAlarm.openFullScreenSettings().catch(() => {}); break;
    case 'settings': push({ t: 'settings' }); refreshPerm(); break;
    case 'editSplit': push({ t: 'splitEdit', id: v }); break;
    case 'addSplit': ui.sheet = { t: 'split', id: null, name: '', cardio: '' }; render(); setTimeout(() => $('#spname')?.focus(), 50); break;
    case 'renameSplit': { const s = splitById(ui.stack.at(-1).id); ui.sheet = { t: 'split', id: s.id, name: s.name, cardio: s.cardio || '' }; render(); break; }
    case 'splitSave': {
      const sh = ui.sheet; if (!sh.name.trim()) { $('#spname')?.focus(); return; }
      if (sh.id) { const s = splitById(sh.id); s.name = sh.name.trim(); s.cardio = sh.cardio.trim(); ui.sheet = null; }
      else { const s = { id: uid(), name: sh.name.trim(), cardio: sh.cardio.trim(), ex: [] }; db.splits.push(s); ui.sheet = null; ui.stack.push({ t: 'splitEdit', id: s.id }); }
      save(); render(); break;
    }
    case 'delSplit': {
      const s = splitById(ui.stack.at(-1).id);
      if (db.splits.length <= 1) { toast('부위는 하나 이상 있어야 해요'); return; }
      if (!confirm(`'${s.name}' 부위를 삭제할까요? 지난 기록은 그대로 남아요.`)) return;
      db.splits = db.splits.filter((x) => x !== s); save(); pop(); break;
    }
    case 'editMemo': ui.sheet = { t: 'memo', text: db.memo || '' }; render(); break;
    case 'memoSave': db.memo = ui.sheet.text.trim(); ui.sheet = null; save(); render(); break;
    case 'addEx': ui.sheet = { t: 'ex', i: null, name: '', sets: 3, reps: '12', rest: 60, memo: '' }; render(); setTimeout(() => $('#exname')?.focus(), 50); break;
    case 'editEx': { const s = splitById(ui.stack.at(-1).id), x = s.ex[+b.dataset.i]; ui.sheet = { t: 'ex', i: +b.dataset.i, name: x.name, sets: x.sets, reps: x.reps, rest: x.rest, memo: x.memo || '' }; render(); break; }
    case 'sugg': ui.sheet.name = v; render(); break;
    case 'setStep': ui.sheet.sets = Math.min(10, Math.max(1, ui.sheet.sets + +v)); render(); break;
    case 'restPick': ui.sheet.rest = +v; render(); break;
    case 'exSave': {
      const sh = ui.sheet, s = splitById(ui.stack.at(-1).id);
      if (!sh.name.trim()) { $('#exname')?.focus(); return; }
      const data = { name: sh.name.trim(), sets: sh.sets, reps: sh.reps.trim() || '–', rest: sh.rest, memo: sh.memo.trim() };
      if (sh.i == null) s.ex.push({ id: uid(), ...data }); else Object.assign(s.ex[sh.i], data);
      ui.sheet = null; save(); render(); break;
    }
    case 'exDel': case 'delEx': {
      const s = splitById(ui.stack.at(-1).id), i = a === 'exDel' ? ui.sheet.i : +b.dataset.i;
      if (!confirm(`'${s.ex[i].name}'을(를) 이 부위에서 뺄까요? 지난 기록은 그대로 남아요.`)) return;
      s.ex.splice(i, 1); ui.sheet = null; save(); render(); break;
    }
    case 'sheetClose': ui.sheet = null; render(); break;
    case 'month': { const d = new Date(ui.hm.y, ui.hm.m + +v, 1); ui.hm = { y: d.getFullYear(), m: d.getMonth() }; render(); break; }
    case 'openSession': push({ t: 'session', id: v }); break;
    case 'hEdit': ui.hEdit = ui.stack.at(-1).id; render(); break;
    case 'hEditDone': ui.hEdit = null; save(); render(); break;
    case 'delSession': if (confirm('이 운동 기록을 삭제할까요? 되돌릴 수 없어요.')) { db.sessions = db.sessions.filter((x) => x.id !== ui.stack.at(-1).id); save(); pop(); } break;
    case 'gMode': ui.gMode = v; render(); break;
    case 'gPer': ui.gPer = +v; render(); break;
    case 'testNoti': {
      if (db.draft?.rest) { toast('휴식 타이머가 도는 중에는 테스트할 수 없어요'); return; }
      await ensureNotiSetup();
      ui.testRest = { end: Date.now() + 5000, len: 5, label: '알람 테스트', next: '휴식이 끝나면 이렇게 알려요', prev: '' };
      await scheduleNoti(ui.testRest.end, '휴식 끝 · 알람 테스트', '휴식이 끝나면 이렇게 알려요');
      runTick(); ui.restOpen = false; render();
      toast(NATIVE ? '5초 뒤에 알람이 울려요. 다른 앱으로 나가 봐도 돼요' : '폰 앱에서만 알람이 울려요');
      break;
    }
    case 'export': exportBackup(); break;
    case 'import': $('#importFile')?.click(); break;
  }
});

/* drag reorder in split edit */
app.addEventListener('pointerdown', (e) => {
  const h = e.target.closest('[data-drag]'); if (!h) return;
  e.preventDefault();
  const list = $('#edlist'), li = h.closest('li'), s = splitById(ui.stack.at(-1).id);
  let from = +h.dataset.drag, startY = e.clientY, rowH = li.offsetHeight;
  li.classList.add('drag'); h.setPointerCapture(e.pointerId);
  const move = (ev) => {
    const dy = ev.clientY - startY; li.style.transform = `translateY(${dy}px)`;
    const to = Math.max(0, Math.min(s.ex.length - 1, from + Math.round(dy / rowH)));
    [...list.children].forEach((c, j) => { if (c === li) return; let sh = 0; if (from < to && j > from && j <= to) sh = -rowH; if (from > to && j < from && j >= to) sh = rowH; c.style.transform = sh ? `translateY(${sh}px)` : ''; });
    li.dataset.to = to;
  };
  const up = () => {
    h.removeEventListener('pointermove', move); h.removeEventListener('pointerup', up); h.removeEventListener('pointercancel', up);
    const to = li.dataset.to != null ? +li.dataset.to : from;
    if (to !== from) { const [m] = s.ex.splice(from, 1); s.ex.splice(to, 0, m); save(); }
    render();
  };
  h.addEventListener('pointermove', move); h.addEventListener('pointerup', up); h.addEventListener('pointercancel', up);
});

/* ================= backup ================= */
async function exportBackup() {
  const data = JSON.stringify({ app: 'gymlog', v: 1, exportedAt: new Date().toISOString(), db: { ...db, draft: null } }, null, 1);
  const name = `gymlog-backup-${ymd().replace(/-/g, '')}.json`;
  try {
    if (NATIVE) {
      const r = await Filesystem.writeFile({ path: name, data, directory: Directory.Cache, encoding: Encoding.UTF8 });
      await Share.share({ title: '운동 기록 백업', text: name, files: [r.uri], dialogTitle: '백업 파일 저장할 곳 고르기' });
    } else {
      const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([data], { type: 'application/json' })); a.download = name; a.click();
    }
    db.lastBackup = Date.now(); save(); render();
  } catch (e) { if (!String(e).includes('cancel')) toast('백업 파일을 만들지 못했어요'); }
}
function importFile(file) {
  const fr = new FileReader();
  fr.onload = () => {
    try {
      const j = JSON.parse(fr.result);
      if (j.app !== 'gymlog' || !j.db?.splits || !Array.isArray(j.db.sessions)) throw new Error('bad');
      const d = new Date(j.exportedAt);
      if (!confirm(`${d.getMonth() + 1}월 ${d.getDate()}일 백업(기록 ${j.db.sessions.length}개)으로 복원할까요? 지금 앱의 루틴과 기록은 이 백업으로 바뀌어요.`)) return;
      stopRest(true);
      db = { ...freshDb(), ...j.db, draft: null }; save(); flush(); ui.stack = []; ui.tab = 'today'; toast('복원했어요');
    } catch (e) { toast('이 앱의 백업 파일이 아니에요'); }
  };
  fr.readAsText(file);
}

/* ================= live update ================= */
async function checkUpdate() {
  if (!NATIVE) return;
  try {
    const cur = await CapacitorUpdater.current();
    const running = cur.bundle?.id === 'builtin' ? APP_VERSION : (cur.bundle?.version || APP_VERSION);
    ui.ver = running;
    const res = await fetch(`${UPDATE_BASE}/manifest.json?ts=${Date.now()}`, { cache: 'no-store' });
    if (!res.ok) return;
    const m = await res.json();
    if (!m.version || !m.url || cmpVer(m.version, running) <= 0) { ui.update = ''; return; }
    const { bundles } = await CapacitorUpdater.list();
    let b = bundles.find((x) => x.version === m.version && x.status !== 'error');
    if (!b) { ui.update = `새 버전 ${m.version} 받는 중`; b = await CapacitorUpdater.download({ url: m.url, version: m.version }); }
    await CapacitorUpdater.next({ id: b.id });
    ui.update = `새 버전 ${m.version} 준비됨 · 앱을 다시 켜면 적용돼요`;
    if (ui.stack.at(-1)?.t === 'settings') render();
  } catch (e) {}
}

/* 알림의 '알람 종료' 버튼으로 끈 경우 앱 안의 알람 화면도 같이 닫는다 */
async function syncStopped() {
  if (!HAS_ALARM) return;
  try {
    const { at } = await RestAlarm.stoppedAt(); const r = curRest();
    if (r && at && at >= r.end - 1000) { if (db.draft) db.draft.rest = null; ui.testRest = null; ui.restOpen = false; clearInterval(restTick); restTick = 0; save(); }
  } catch (e) {}
}

/* ================= boot ================= */
async function boot() {
  await load();
  if (NATIVE) {
    try { await CapacitorUpdater.notifyAppReady(); } catch (e) {}
    App.addListener('backButton', () => { if (!back()) App.minimizeApp(); });
    App.addListener('pause', () => flush());
    App.addListener('resume', async () => { await syncStopped(); if (curRest()) { paintRest(); if (curRest()?.ended) ui.restOpen = true; } render(); refreshPerm(); checkUpdate(); });
  }
  await syncStopped();
  const r0 = db.draft?.rest;
  if (r0) { if (r0.end < Date.now() - 30 * 60000) { db.draft.rest = null; cancelNoti(); } else if (r0.end <= Date.now()) { r0.ended = true; ui.restOpen = true; } else runTick(); }
  render();
  setInterval(() => { if (ui.tab === 'today' && !ui.stack.length && db.draft && !app.contains(document.activeElement) ) render(); }, 30000);
  checkUpdate();
}
boot();
