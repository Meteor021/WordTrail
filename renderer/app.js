'use strict';

/* ============================================================
   词迹 WordTrail — renderer
   ============================================================ */

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

const INTERVALS = [1, 2, 4, 7, 15, 30, 60];
const VIEW_META = {
  search: '查词',
  review: '复习',
  library: '词库',
  weekly: '汇总',
};
const WEEKDAYS = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
const SHORT_WEEKDAYS = ['日', '一', '二', '三', '四', '五', '六'];
const EXCHANGE_LABELS = {
  p: '过去式', d: '过去分词', i: '现在分词', 3: '第三人称单数',
  r: '比较级', t: '最高级', s: '复数', 0: '原形', 1: '原形',
};
const IRREGULAR_LEMMAS = {
  went: 'go', gone: 'go', better: 'good', best: 'good', worse: 'bad', worst: 'bad',
  children: 'child', men: 'man', women: 'woman', feet: 'foot', teeth: 'tooth',
  mice: 'mouse', geese: 'goose', was: 'be', were: 'be', been: 'be', am: 'be',
  is: 'be', are: 'be', had: 'have', has: 'have', did: 'do', done: 'do',
  made: 'make', took: 'take', taken: 'take', came: 'come', saw: 'see',
  seen: 'see', got: 'get', gotten: 'get', gave: 'give', given: 'give',
  found: 'find', thought: 'think', told: 'tell', said: 'say', left: 'leave',
  felt: 'feel', kept: 'keep', brought: 'bring', began: 'begin', begun: 'begin',
  wrote: 'write', written: 'write', spoke: 'speak', spoken: 'speak',
  ran: 'run', swam: 'swim', swum: 'swim', ate: 'eat', eaten: 'eat',
  drank: 'drink', drunk: 'drink', sang: 'sing', sung: 'sing',
  flew: 'fly', flown: 'fly', grew: 'grow', grown: 'grow',
  knew: 'know', known: 'know', threw: 'throw', thrown: 'throw',
  drew: 'draw', drawn: 'draw', drove: 'drive', driven: 'drive',
  broke: 'break', broken: 'break', chose: 'choose', chosen: 'choose',
  forgot: 'forget', forgotten: 'forget', hid: 'hide', hidden: 'hide',
  led: 'lead', met: 'meet', paid: 'pay', sold: 'sell', sent: 'send',
  spent: 'spend', stood: 'stand', taught: 'teach', understood: 'understand',
  won: 'win', wore: 'wear', worn: 'wear', built: 'build', caught: 'catch',
  dealt: 'deal', heard: 'hear', held: 'hold', lost: 'lose', meant: 'mean',
  read: 'read', rose: 'rise', risen: 'rise', slept: 'sleep', spoke: 'speak',
  struck: 'strike', swept: 'sweep', woke: 'wake', woken: 'wake',
};

const els = {
  searchHero: $('#searchHero'),
  searchWrap: $('#searchWrap'),
  searchInput: $('#searchInput'),
  searchBtn: $('#searchBtn'),
  clearSearchBtn: $('#clearSearchBtn'),
  suggestPanel: $('#suggestPanel'),
  quickChips: $('#quickChips'),
  searchHome: $('#searchHome'),
  wordDetail: $('#wordDetail'),
  searchEmpty: $('#searchEmpty'),
  emptyTitle: $('#emptyTitle'),
  emptyText: $('#emptyText'),
  emptyActions: $('#emptyActions'),
  recentList: $('#recentList'),
  statNewToday: $('#statNewToday'),
  statNewFoot: $('#statNewFoot'),
  statDue: $('#statDue'),
  statDueFoot: $('#statDueFoot'),
  statTotal: $('#statTotal'),
  statTotalFoot: $('#statTotalFoot'),
  statStreak: $('#statStreak'),
  statStreakFoot: $('#statStreakFoot'),
  ringDue: $('#ringDue'),
  reviewRing: $('#reviewRing'),
  reviewPanelTitle: $('#reviewPanelTitle'),
  reviewPanelHint: $('#reviewPanelHint'),
  startReviewBtn: $('#startReviewBtn'),
  nextReviewLine: $('#nextReviewLine'),
  weekStripText: $('#weekStripText'),
  navDueBadge: $('#navDueBadge'),
  navWordCount: $('#navWordCount'),
  quickDueBadge: $('#quickDueBadge'),
  quickReviewBtn: $('#quickReviewBtn'),
  sideStreak: $('#sideStreak'),
  sideWeekDots: $('#sideWeekDots'),
  dictCountLabel: $('#dictCountLabel'),
  todayLabel: $('#todayLabel'),
  crumb: $('#crumb'),
  scrollArea: $('#scrollArea'),

  reviewView: $('#view-review'),
  reviewEmpty: $('#reviewEmpty'),
  reviewSession: $('#reviewSession'),
  reviewDone: $('#reviewDone'),
  reviewSubtitle: $('#reviewSubtitle'),
  reviewHeadStat: $('#reviewHeadStat'),
  reviewProgressText: $('#reviewProgressText'),
  reviewProgressFill: $('#reviewProgressFill'),
  reviewCounter: $('#reviewCounter'),
  reviewMode: $('#reviewMode'),
  flashSource: $('#flashSource'),
  flashWord: $('#flashWord'),
  flashPhonetic: $('#flashPhonetic'),
  flashSpeakBtn: $('#flashSpeakBtn'),
  flashHint: $('#flashHint'),
  exampleHintBtn: $('#exampleHintBtn'),
  exampleHintLabel: $('#exampleHintLabel'),
  exampleHintText: $('#exampleHintText'),
  flashAnswer: $('#flashAnswer'),
  flashTranslations: $('#flashTranslations'),
  flashDefinition: $('#flashDefinition'),
  flashWikiSource: $('#flashWikiSource'),
  flashExample: $('#flashExample'),
  revealBtn: $('#revealBtn'),
  gradeRow: $('#gradeRow'),
  sessionDone: $('#sessionDone'),
  sessionGood: $('#sessionGood'),
  sessionForgot: $('#sessionForgot'),
  exitReviewBtn: $('#exitReviewBtn'),
  reviewDoneText: $('#reviewDoneText'),
  doneGood: $('#doneGood'),
  doneHard: $('#doneHard'),
  doneForgot: $('#doneForgot'),
  reviewAgainBtn: $('#reviewAgainBtn'),

  librarySearch: $('#librarySearch'),
  libraryTabs: $('#libraryTabs'),
  librarySort: $('#librarySort'),
  libraryList: $('#libraryList'),
  libraryEmpty: $('#libraryEmpty'),
  tabAllCount: $('#tabAllCount'),
  tabDueCount: $('#tabDueCount'),
  tabStarCount: $('#tabStarCount'),
  tabMasteredCount: $('#tabMasteredCount'),
  exportLibraryBtn: $('#exportLibraryBtn'),

  weekRangeLabel: $('#weekRangeLabel'),
  weekSubLabel: $('#weekSubLabel'),
  prevWeekBtn: $('#prevWeekBtn'),
  nextWeekBtn: $('#nextWeekBtn'),
  weekSearches: $('#weekSearches'),
  weekNew: $('#weekNew'),
  weekReviews: $('#weekReviews'),
  weekActiveDays: $('#weekActiveDays'),
  weekChart: $('#weekChart'),
  digestSentence: $('#digestSentence'),
  digestTags: $('#digestTags'),
  reviewWeekBtn: $('#reviewWeekBtn'),
  exportWeekBtn: $('#exportWeekBtn'),
  copyWeekBtn: $('#copyWeekBtn'),
  digestDays: $('#digestDays'),
  digestRange: $('#digestRange'),
  weeklyEmpty: $('#weeklyEmpty'),

  settingsBtn: $('#settingsBtn'),
  settingsModal: $('#settingsModal'),
  closeSettingsBtn: $('#closeSettingsBtn'),
  dailyLimitSelect: $('#dailyLimitSelect'),
  notifyToggle: $('#notifyToggle'),
  autoSpeakToggle: $('#autoSpeakToggle'),
  reviewAutoSpeakToggle: $('#reviewAutoSpeakToggle'),
  settingsExportBtn: $('#settingsExportBtn'),
  backupBtn: $('#backupBtn'),
  importBtn: $('#importBtn'),
  openFolderBtn: $('#openFolderBtn'),
  clearDataBtn: $('#clearDataBtn'),
  dataPathLabel: $('#dataPathLabel'),
  versionLine: $('#versionLine'),
  ecdictLink: $('#ecdictLink'),
  toast: $('#toast'),
};

const state = {
  dict: {},
  keys: [],
  data: null,
  currentView: 'search',
  currentWord: null,
  lemma: null,
  searchRequest: 0,
  wikiStatus: new WeakMap(),
  exampleRequests: new WeakMap(),
  suggestions: [],
  activeSuggestion: -1,
  suggestQuery: '',
  review: freshReviewState(),
  weekOffset: 0,
  libraryFilter: 'all',
  libraryQuery: '',
  librarySort: 'recent',
  saveChain: Promise.resolve(),
  saveErrorShown: false,
  toastTimer: null,
  speechVoice: null,
  appInfo: null,
};

/* ============================ boot ============================ */

document.addEventListener('DOMContentLoaded', init);

async function init() {
  bindEvents();
  updateTodayLabel();
  setTodayDefaults();

  await loadDictionary();
  await loadData();

  renderAll();
  window.setTimeout(() => els.searchInput.focus(), 120);

  window.api.appInfo().then((info) => {
    state.appInfo = info;
    els.dataPathLabel.textContent = info.dataPath;
    els.dataPathLabel.title = info.dataPath;
    els.versionLine.textContent = `版本 ${info.version}`;
  }).catch(() => {});

  maybeNotify();
}

function setTodayDefaults() {
  if (!els.dailyLimitSelect.value) els.dailyLimitSelect.value = '30';
}

async function loadDictionary() {
  try {
    const payload = await window.api.loadDictionary();
    state.dict = (payload && payload.words) || {};
    state.keys = Object.keys(state.dict).sort();
    els.dictCountLabel.textContent = formatNumber(state.keys.length);
  } catch (err) {
    console.error(err);
    state.dict = {};
    state.keys = [];
    toast('离线词典加载失败，仍可使用在线翻译');
  }
}

async function loadData() {
  let raw = null;
  try {
    raw = await window.api.loadData();
  } catch (err) {
    console.error(err);
    toast('读取本地数据失败，本次将使用临时数据');
  }
  if (raw && raw.__error) {
    toast('数据文件损坏，已使用空词库');
    raw = null;
  }
  state.data = normalizeData(raw);
}

function defaultData() {
  return {
    version: 1,
    createdAt: new Date().toISOString(),
    words: Object.create(null),
    activity: {},
    reviews: [],
    settings: {
      dailyLimit: 30,
      notify: true,
      autoSpeak: false,
      reviewAutoSpeak: true,
    },
    lastNotifyDate: null,
  };
}

function normalizeData(raw) {
  const base = defaultData();
  if (!raw || typeof raw !== 'object') return base;
  const data = {
    ...base,
    ...raw,
    words: raw.words && typeof raw.words === 'object' ? raw.words : {},
    activity: raw.activity && typeof raw.activity === 'object' ? raw.activity : {},
    reviews: Array.isArray(raw.reviews) ? raw.reviews : [],
    settings: { ...base.settings, ...(raw.settings || {}) },
  };
  data.settings.dailyLimit = Number(data.settings.dailyLimit) || 30;
  data.settings.notify = data.settings.notify !== false;
  data.settings.autoSpeak = data.settings.autoSpeak === true;
  data.settings.reviewAutoSpeak = data.settings.reviewAutoSpeak !== false;
  Object.setPrototypeOf(data.words, null);

  for (const [key, rec] of Object.entries(data.words)) {
    if (!rec || typeof rec !== 'object') {
      delete data.words[key];
      continue;
    }
    rec.key = key;
    rec.word = rec.word || rec.w || key;
    rec.phonetic = rec.phonetic || '';
    rec.translation = rec.translation || rec.t || '';
    rec.definition = rec.definition || rec.d || '';
    rec.exchange = rec.exchange || rec.e || '';
    rec.tags = Array.isArray(rec.tags) ? rec.tags : [];
    rec.source = rec.source || 'offline';
    rec.provider = rec.provider || (rec.source === 'offline' ? 'ECDICT' : '在线');
    rec.examples = Array.isArray(rec.examples)
      ? rec.examples.filter((item) => item && item.en)
      : [];
    migrateExamples(rec, 'personalExample', 'personalExamples');
    migrateExamples(rec, 'fixedExample', 'corpusExamples');
    if (rec.wiktionary && (!Number.isSafeInteger(rec.wiktionary.revision) || rec.wiktionary.revision < 1
        || typeof rec.wiktionary.translation !== 'string' || !rec.wiktionary.translation)) delete rec.wiktionary;
    rec.b = Number(rec.b) || 0;
    rec.f = Number(rec.f) || 0;
    rec.c = Number(rec.c) || 0;
    rec.o = Number(rec.o) || 0;
    rec.addedAt = rec.addedAt || new Date().toISOString();
    rec.addedDate = rec.addedDate || localDateFromISO(rec.addedAt);
    rec.lastSearchedAt = rec.lastSearchedAt || rec.addedAt;
    rec.lastSearchedDate = rec.lastSearchedDate || localDateFromISO(rec.lastSearchedAt);
    rec.searchCount = Number(rec.searchCount) || 1;
    rec.starred = rec.starred === true;
    rec.mastered = rec.mastered === true;
    rec.stage = Number.isFinite(Number(rec.stage)) ? Math.max(0, Math.min(INTERVALS.length - 1, Number(rec.stage))) : 0;
    rec.dueAt = rec.mastered ? null : (rec.dueAt || addDays(rec.addedDate, 1));
    rec.lastReviewedAt = rec.lastReviewedAt || null;
    rec.reviewCount = Number(rec.reviewCount) || 0;
    rec.lapses = Number(rec.lapses) || 0;
  }
  return data;
}

function migrateExamples(rec, single, list) {
  if (!Object.hasOwn(rec, single) && !Object.hasOwn(rec, list)) return;
  const items = Array.isArray(rec[list]) ? rec[list] : [];
  rec[list] = uniqueExamples([...items, rec[single]]);
  delete rec[single];
}

/* ============================ persistence ============================ */

function persist() {
  const syncButton = $('#syncBtn');
  if (syncButton && !syncButton.disabled) {
    syncButton.textContent = '检查同步';
    syncButton.title = '检查当前 GitHub 账号的私有词库，有更新时同步';
  }
  if (!state.data) return state.saveChain;
  let snapshot;
  try {
    snapshot = JSON.parse(JSON.stringify(state.data));
  } catch (err) {
    console.error(err);
    return state.saveChain;
  }
  state.saveChain = window.api.saveData(snapshot).catch((err) => {
    console.error(err);
    if (!state.saveErrorShown) {
      state.saveErrorShown = true;
      toast('本地保存失败，请检查磁盘权限');
      window.setTimeout(() => { state.saveErrorShown = false; }, 8000);
    }
  });
  return state.saveChain;
}

/* ============================ date helpers ============================ */

function pad2(n) { return String(n).padStart(2, '0'); }

function localDate(date = new Date()) {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

function localDateFromISO(iso) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return localDate();
  return localDate(d);
}

function parseLocalDate(str) {
  const [y, m, d] = String(str).split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

function addDays(dateStr, days) {
  const d = parseLocalDate(dateStr);
  d.setDate(d.getDate() + days);
  return localDate(d);
}

function daysBetween(fromStr, toStr) {
  const a = parseLocalDate(fromStr);
  const b = parseLocalDate(toStr);
  return Math.round((Date.UTC(b.getFullYear(), b.getMonth(), b.getDate())
    - Date.UTC(a.getFullYear(), a.getMonth(), a.getDate())) / 86400000);
}

function startOfWeek(dateStr, offset = 0) {
  const d = parseLocalDate(dateStr);
  const day = d.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  d.setDate(d.getDate() + diff + offset * 7);
  return localDate(d);
}

function fmtShort(dateStr) {
  const d = parseLocalDate(dateStr);
  return `${d.getMonth() + 1}月${d.getDate()}日`;
}

function fmtLong(dateStr) {
  const d = parseLocalDate(dateStr);
  return `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日`;
}

function weekdayOf(dateStr) {
  return WEEKDAYS[parseLocalDate(dateStr).getDay()];
}

function todayLabel() {
  const d = new Date();
  return `${d.getMonth() + 1}月${d.getDate()}日 ${WEEKDAYS[d.getDay()]}`;
}

function updateTodayLabel() {
  els.todayLabel.textContent = todayLabel();
}

function timeAgo(iso) {
  const then = new Date(iso).getTime();
  if (!Number.isFinite(then)) return '';
  const diff = Math.max(0, Date.now() - then);
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return '刚刚';
  if (mins < 60) return `${mins} 分钟前`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours} 小时前`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days} 天前`;
  return fmtShort(localDateFromISO(iso));
}

/* ============================ generic helpers ============================ */

function escapeHtml(value) {
  return String(value == null ? '' : value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function escapeRegExp(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function formatNumber(n) {
  return Number(n || 0).toLocaleString('zh-CN');
}

function normalizeKey(value) {
  return String(value || '').trim().toLowerCase().replace(/\s+/g, ' ');
}

function hasCJK(value) {
  return /[\u3400-\u9fff]/.test(String(value || ''));
}

function prettyPhonetic(value) {
  if (!value) return '';
  return String(value)
    .replace(/ә/g, 'ə')
    .replace(/:/g, 'ː')
    .replace(/'/g, 'ˈ')
    .replace(/,/g, 'ˌ')
    .replace(/ɡ/g, 'g')
    .trim();
}

function frequencyOf(entry) {
  const values = [Number(entry.b) || 0, Number(entry.f) || 0].filter((v) => v > 0);
  return values.length ? Math.min(...values) : 999999;
}

function briefTranslation(translation, max = 88) {
  const lines = String(translation || '').split('\n').map((l) => l.trim()).filter(Boolean);
  let line = lines.find((l) => !l.startsWith('[网络]')) || lines[0] || '';
  line = line.replace(/^\[[^\]]+\]\s*/, '');
  if (line.length > max) line = `${line.slice(0, max - 1)}…`;
  return line;
}

function stripDomain(translation) {
  return String(translation || '')
    .split('\n')
    .map((line) => line.replace(/^\[[^\]]+\]\s*/, '').trim())
    .filter(Boolean)
    .join('；');
}

function parseTranslations(translation) {
  const lines = String(translation || '').split('\n').map((l) => l.trim()).filter(Boolean);
  const rows = [];
  for (const line of lines) {
    if (line.startsWith('[网络]') && lines.length > 1) continue;
    const posMatch = line.match(/^([a-z]{1,7}\.)\s*(.+)$/i);
    if (posMatch) {
      rows.push({ pos: posMatch[1].toLowerCase(), text: posMatch[2], domain: false });
      continue;
    }
    const domainMatch = line.match(/^\[([^\]]+)\]\s*(.*)$/);
    if (domainMatch) {
      rows.push({ pos: domainMatch[1], text: domainMatch[2] || '', domain: true });
      continue;
    }
    const note = /的(过去式|过去分词|现在分词|复数|比较级|最高级)/.test(line)
      || /^(同|亦作|等于|缩写)/.test(line);
    rows.push({ pos: '', text: line, domain: false, note });
  }
  if (!rows.length && translation) rows.push({ pos: '', text: String(translation), domain: false });
  return rows;
}

function parseForms(exchange) {
  if (!exchange) return [];
  const seen = new Set();
  const out = [];
  for (const chunk of String(exchange).split('/')) {
    const idx = chunk.indexOf(':');
    if (idx < 1) continue;
    const key = chunk.slice(0, idx).trim();
    const value = chunk.slice(idx + 1).trim();
    if (!value || !EXCHANGE_LABELS[key]) continue;
    const sig = `${key}:${value}`;
    if (seen.has(sig)) continue;
    seen.add(sig);
    out.push({ label: EXCHANGE_LABELS[key], value });
  }
  return out;
}

function tagList(entry) {
  const tags = [];
  const seen = new Set();
  const add = (text, cls) => {
    if (!text || seen.has(text)) return;
    seen.add(text);
    tags.push({ text, cls });
  };
  for (const tag of (entry.tags || [])) {
    add(tag, tag === '常用短语' || tag === '在线翻译' || tag === '在线词典' ? 'gray' : '');
  }
  if (entry.o) add('Oxford 核心', 'green');
  if (entry.c) add(`Collins ${'★'.repeat(Math.min(5, Number(entry.c)))}`, 'gray');
  const freq = frequencyOf(entry);
  if (freq <= 3000) add('高频', 'gold');
  else if (freq <= 8000) add('常用', 'gray');
  return tags.slice(0, 7);
}

function dueWords() {
  const today = localDate();
  return allWords()
    .filter((rec) => !rec.mastered && rec.dueAt && rec.dueAt <= today)
    .sort((a, b) => {
      if (a.dueAt !== b.dueAt) return a.dueAt < b.dueAt ? -1 : 1;
      return (a.lastSearchedAt || '') < (b.lastSearchedAt || '') ? 1 : -1;
    });
}

function allWords() {
  return Object.values(state.data.words || {}).filter(Boolean);
}

function activityOn(date) {
  const a = state.data.activity[date];
  return {
    searches: Number(a && a.searches) || 0,
    reviews: Number(a && a.reviews) || 0,
    newWords: Number(a && a.newWords) || 0,
  };
}

function touchActivity(date, field, delta = 1) {
  if (!state.data.activity[date]) state.data.activity[date] = { searches: 0, reviews: 0, newWords: 0 };
  state.data.activity[date][field] = (Number(state.data.activity[date][field]) || 0) + delta;
}

function streakDays() {
  let cursor = localDate();
  if (activityOn(cursor).searches + activityOn(cursor).reviews === 0) {
    cursor = addDays(cursor, -1);
  }
  let count = 0;
  for (let i = 0; i < 3660; i += 1) {
    const a = activityOn(cursor);
    if (a.searches + a.reviews <= 0) break;
    count += 1;
    cursor = addDays(cursor, -1);
  }
  return count;
}

function weekWordEntries(start, end) {
  const list = [];
  for (const rec of allWords()) {
    let date = null;
    if (rec.lastSearchedDate >= start && rec.lastSearchedDate <= end) date = rec.lastSearchedDate;
    else if (rec.addedDate >= start && rec.addedDate <= end) date = rec.addedDate;
    if (!date) continue;
    list.push({
      rec,
      date,
      isNew: rec.addedDate === date,
    });
  }
  list.sort((a, b) => {
    if (a.date !== b.date) return a.date < b.date ? 1 : -1;
    return (a.rec.lastSearchedAt || '') < (b.rec.lastSearchedAt || '') ? 1 : -1;
  });
  return list;
}

/* ============================ rendering: shell ============================ */

function renderAll() {
  renderHome();
  renderNav();
  if (state.currentView === 'library') renderLibrary();
  if (state.currentView === 'weekly') renderWeekly();
  if (state.currentView === 'review' && !state.review.active && state.review.finished) renderReview();
}

function renderNav() {
  const due = dueWords().length;
  const total = allWords().length;
  const dueText = due > 99 ? '99+' : String(due);
  els.navDueBadge.textContent = dueText;
  els.navDueBadge.hidden = due === 0;
  els.quickDueBadge.textContent = dueText;
  els.quickDueBadge.hidden = due === 0;
  els.navWordCount.textContent = total > 999 ? '999+' : String(total);
  els.sideStreak.textContent = String(streakDays());
  renderWeekDots();
}

function renderWeekDots() {
  const days = [];
  for (let i = 6; i >= 0; i -= 1) {
    const date = addDays(localDate(), -i);
    const a = activityOn(date);
    days.push({
      date,
      on: a.searches + a.reviews > 0,
      today: i === 0,
    });
  }
  els.sideWeekDots.innerHTML = days.map((d) =>
    `<span class="week-dot${d.on ? ' on' : ''}${d.today ? ' today' : ''}" title="${fmtShort(d.date)}${d.on ? ' · 已学习' : ''}"></span>`
  ).join('');
}

function renderHome() {
  const words = allWords();
  const due = dueWords();
  const today = localDate();
  const newToday = words
    .filter((rec) => rec.addedDate === today)
    .sort((a, b) => (a.addedAt || '') < (b.addedAt || '') ? 1 : -1);
  const streak = streakDays();

  els.statNewToday.textContent = formatNumber(newToday.length);
  els.statDue.textContent = formatNumber(due.length);
  els.statTotal.textContent = formatNumber(words.length);
  els.statStreak.textContent = formatNumber(streak);

  els.statNewFoot.textContent = newToday.length
    ? `最近一个：${newToday[newToday.length - 1].word}`
    : '从今天的一次查词开始';
  els.statDueFoot.textContent = due.length
    ? `最早到期：${fmtShort(due[0].dueAt)}`
    : '今天没有到期的词';
  els.statTotalFoot.textContent = words.length
    ? `已掌握 ${words.filter((w) => w.mastered).length} 个 · 星标 ${words.filter((w) => w.starred).length} 个`
    : '词库会自动去重';
  els.statStreakFoot.textContent = streak > 0
    ? '保持每天碰一次英语'
    : '今天查一个词就开始了';

  const p = due.length === 0 ? 100 : Math.min(92, 18 + due.length * 4);
  els.reviewRing.style.setProperty('--p', String(p));
  els.reviewRing.classList.toggle('clear', due.length === 0);
  els.ringDue.textContent = String(due.length);

  if (due.length > 0) {
    els.reviewPanelTitle.textContent = '该复习了';
    els.reviewPanelHint.textContent = `有 ${due.length} 个词到了记忆节点，花几分钟捞回来。`;
    els.startReviewBtn.disabled = false;
    els.startReviewBtn.innerHTML = '<span>开始复习</span><svg><use href="#i-arrow-right"/></svg>';
  } else if (words.length > 0) {
    els.reviewPanelTitle.textContent = '今天完成了';
    els.reviewPanelHint.textContent = '没有到期的词，明天再来看看。';
    els.startReviewBtn.disabled = true;
    els.startReviewBtn.innerHTML = '<span>今天已完成</span><svg><use href="#i-check"/></svg>';
  } else {
    els.reviewPanelTitle.textContent = '今天的复习';
    els.reviewPanelHint.textContent = '查几个词，明天开始第一次回顾。';
    els.startReviewBtn.disabled = false;
    els.startReviewBtn.innerHTML = '<span>去查一个词</span><svg><use href="#i-arrow-right"/></svg>';
  }

  const future = words
    .filter((rec) => !rec.mastered && rec.dueAt && rec.dueAt > today)
    .sort((a, b) => a.dueAt < b.dueAt ? -1 : 1);
  if (due.length > 0) {
    els.nextReviewLine.textContent = `今天到期 ${due.length} 个 · 完成后按记忆曲线安排下一次`;
  } else if (future.length) {
    els.nextReviewLine.textContent = `下一次复习：${fmtShort(future[0].dueAt)} · ${future.filter((w) => w.dueAt === future[0].dueAt).length} 个词`;
  } else {
    els.nextReviewLine.textContent = '下一次复习：查词后自动安排';
  }

  renderRecent();
  renderWeekStrip();
}

function renderRecent() {
  const recent = allWords()
    .filter((rec) => rec.lastSearchedAt)
    .sort((a, b) => (a.lastSearchedAt < b.lastSearchedAt ? 1 : -1))
    .slice(0, 5);

  if (!recent.length) {
    els.recentList.innerHTML = `
      <div class="recent-empty">
        <strong>还没有查过词。</strong><br>
        在上面的搜索框输入一个英文单词，或点一个示例词开始。
      </div>`;
    return;
  }

  els.recentList.innerHTML = recent.map((rec) => `
    <button class="recent-row" data-key="${escapeHtml(rec.key)}">
      <span class="recent-word">${escapeHtml(rec.word)}</span>
      <span class="recent-meaning">${escapeHtml(briefTranslation(translationFor(rec)))}</span>
      <span class="recent-time">${escapeHtml(timeAgo(rec.lastSearchedAt))}</span>
    </button>
  `).join('');
}

function renderWeekStrip() {
  const start = startOfWeek(localDate(), 0);
  const end = addDays(start, 6);
  const entries = weekWordEntries(start, end);
  let searches = 0;
  let reviews = 0;
  for (let i = 0; i < 7; i += 1) {
    const a = activityOn(addDays(start, i));
    searches += a.searches;
    reviews += a.reviews;
  }
  if (!entries.length && !searches) {
    els.weekStripText.textContent = '这周还没有查词记录，查一个词就会自动汇总。';
  } else {
    els.weekStripText.textContent = `这周查了 ${entries.length} 个词，复习 ${reviews} 次 · 每周自动汇总`;
  }
}

/* ============================ search ============================ */

function bindEvents() {
  $$('.nav-item').forEach((btn) => {
    btn.addEventListener('click', () => switchView(btn.dataset.view));
  });

  document.addEventListener('click', (event) => {
    const viewLink = event.target.closest('[data-view-link]');
    if (viewLink) {
      event.preventDefault();
      switchView(viewLink.dataset.viewLink);
    }
  });

  els.searchInput.addEventListener('input', onSearchInput);
  els.searchInput.addEventListener('keydown', onSearchKeydown);
  els.searchInput.addEventListener('focus', () => {
    if (els.searchInput.value.trim()) onSearchInput();
  });
  els.searchBtn.addEventListener('click', () => submitSearch(els.searchInput.value));
  els.clearSearchBtn.addEventListener('click', resetSearchView);
  els.quickChips.addEventListener('click', (event) => {
    const chip = event.target.closest('[data-word]');
    if (!chip) return;
    els.searchInput.value = chip.dataset.word;
    submitSearch(chip.dataset.word);
  });
  els.suggestPanel.addEventListener('mousedown', (event) => {
    const item = event.target.closest('[data-suggest-index]');
    if (!item) return;
    event.preventDefault();
    chooseSuggestion(Number(item.dataset.suggestIndex));
  });
  document.addEventListener('mousedown', (event) => {
    if (!els.searchWrap.contains(event.target)) closeSuggestions();
  });

  els.wordDetail.addEventListener('click', onDetailClick);
  els.wordDetail.addEventListener('submit', savePersonalExample);
  els.flashWikiSource.addEventListener('click', openSourceLink);
  els.flashExample.addEventListener('click', openSourceLink);
  els.exampleHintText.addEventListener('click', openSourceLink);
  els.searchEmpty.addEventListener('click', onEmptyClick);
  els.recentList.addEventListener('click', (event) => {
    const row = event.target.closest('[data-key]');
    if (row) openRecord(row.dataset.key);
  });

  els.startReviewBtn.addEventListener('click', () => {
    if (!dueWords().length) {
      switchView('search');
      els.searchInput.focus();
      return;
    }
    startReview('daily');
  });
  els.quickReviewBtn.addEventListener('click', () => {
    if (dueWords().length) startReview('daily');
    else {
      switchView('review');
      toast('今天没有到期的词，去查一个新词吧');
    }
  });

  els.revealBtn.addEventListener('click', revealAnswer);
  els.exampleHintBtn.addEventListener('click', revealExampleHint);
  els.gradeRow.addEventListener('click', (event) => {
    const btn = event.target.closest('[data-grade]');
    if (btn) gradeReview(btn.dataset.grade);
  });
  els.flashSpeakBtn.addEventListener('click', () => {
    const rec = currentReviewWord();
    if (rec) speakReviewWord(rec);
  });
  els.exitReviewBtn.addEventListener('click', exitReview);
  els.reviewAgainBtn.addEventListener('click', () => {
    if (dueWords().length) {
      startReview('daily');
      return;
    }
    const start = startOfWeek(localDate(), 0);
    const entries = weekWordEntries(start, addDays(start, 6));
    if (entries.length) startReview('week', entries.map((x) => x.rec.key));
    else switchView('search');
  });
  els.reviewEmpty.addEventListener('click', (event) => {
    const action = event.target.closest('[data-action]');
    if (!action) return;
    if (action.dataset.action === 'start-review') startReview('daily');
  });

  els.librarySearch.addEventListener('input', () => {
    state.libraryQuery = els.librarySearch.value;
    renderLibrary();
  });
  els.libraryTabs.addEventListener('click', (event) => {
    const tab = event.target.closest('[data-filter]');
    if (!tab) return;
    state.libraryFilter = tab.dataset.filter;
    $$('.tab', els.libraryTabs).forEach((t) => t.classList.toggle('active', t === tab));
    renderLibrary();
  });
  els.librarySort.addEventListener('change', () => {
    state.librarySort = els.librarySort.value;
    renderLibrary();
  });
  els.libraryList.addEventListener('click', (event) => {
    const row = event.target.closest('[data-key]');
    if (row) openRecord(row.dataset.key);
  });
  els.exportLibraryBtn.addEventListener('click', exportLibrary);

  els.prevWeekBtn.addEventListener('click', () => {
    state.weekOffset -= 1;
    renderWeekly();
  });
  els.nextWeekBtn.addEventListener('click', () => {
    if (state.weekOffset >= 0) return;
    state.weekOffset += 1;
    renderWeekly();
  });
  els.reviewWeekBtn.addEventListener('click', () => {
    const start = startOfWeek(localDate(), state.weekOffset);
    const entries = weekWordEntries(start, addDays(start, 6));
    if (!entries.length) {
      toast('这一周还没有可复习的词');
      return;
    }
    startReview('week', entries.map((x) => x.rec.key));
  });
  els.exportWeekBtn.addEventListener('click', exportWeek);
  els.copyWeekBtn.addEventListener('click', copyWeek);
  els.digestDays.addEventListener('click', (event) => {
    const row = event.target.closest('[data-key]');
    if (row) openRecord(row.dataset.key);
  });

  els.settingsBtn.addEventListener('click', openSettings);
  els.closeSettingsBtn.addEventListener('click', closeSettings);
  els.settingsModal.addEventListener('mousedown', (event) => {
    if (event.target === els.settingsModal) closeSettings();
  });
  els.dailyLimitSelect.addEventListener('change', () => {
    state.data.settings.dailyLimit = Number(els.dailyLimitSelect.value) || 30;
    persist();
    toast('每日复习上限已更新');
  });
  els.notifyToggle.addEventListener('change', () => {
    state.data.settings.notify = els.notifyToggle.checked;
    persist();
  });
  els.autoSpeakToggle.addEventListener('change', () => {
    state.data.settings.autoSpeak = els.autoSpeakToggle.checked;
    persist();
  });
  els.reviewAutoSpeakToggle.addEventListener('change', () => {
    const enabled = els.reviewAutoSpeakToggle.checked;
    state.data.settings.reviewAutoSpeak = enabled;
    if (!enabled && state.currentView === 'review') stopSpeech();
    persist();
  });
  els.settingsExportBtn.addEventListener('click', exportLibrary);
  $('#syncBtn').addEventListener('click', syncWordTrail);
  $('#githubAuthBtn').addEventListener('click', authorizeGitHub);
  $('#githubAuthCancelBtn').addEventListener('click', () => {
    window.api.cancelGitHubAuthorization().catch(() => toast('取消授权失败，请重试。'));
  });
  $('#githubCopyCodeBtn').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText($('#githubDeviceCode').textContent);
      toast('验证码已复制');
    } catch {
      toast('请选中验证码后手动复制。');
    }
  });
  $('#githubOpenDeviceBtn').addEventListener('click', () => {
    window.api.openExternal('https://github.com/login/device')
      .catch(() => toast('请在浏览器里打开 github.com/login/device。'));
  });
  window.api.onGitHubAuthCode((code) => {
    if (!$('#githubAuthBtn').disabled) return;
    $('#githubDeviceCode').textContent = code;
    $('#githubDevice').hidden = false;
    $('#githubAuthStatus').textContent = '请在 GitHub 输入验证码，确认账号并完成授权。';
  });
  els.backupBtn.addEventListener('click', backupData);
  els.importBtn.addEventListener('click', importBackup);
  els.openFolderBtn.addEventListener('click', () => {
    window.api.openDataFolder().catch(() => toast('无法打开数据文件夹'));
  });
  els.clearDataBtn.addEventListener('click', clearAllData);
  els.ecdictLink.addEventListener('click', (event) => {
    event.preventDefault();
    window.api.openExternal('https://github.com/skywind3000/ECDICT').catch(() => {});
  });

  document.addEventListener('keydown', onGlobalKeydown);
  window.addEventListener('resize', closeSuggestions);
}

function switchView(view) {
  if (!VIEW_META[view]) return;
  if (view !== 'search' && state.currentView === 'search') state.searchRequest += 1;
  if (view !== 'review' && state.currentView === 'review') stopSpeech();
  state.currentView = view;
  $$('.nav-item').forEach((btn) => btn.classList.toggle('active', btn.dataset.view === view));
  $$('.view').forEach((panel) => panel.classList.toggle('active', panel.dataset.viewPanel === view));
  els.crumb.textContent = VIEW_META[view];
  els.scrollArea.scrollTop = 0;
  closeSuggestions();

  if (view === 'review') renderReview();
  if (view === 'library') renderLibrary();
  if (view === 'weekly') renderWeekly();
}

function onSearchInput() {
  const query = els.searchInput.value.trim();
  els.clearSearchBtn.hidden = !query;
  if (!query) {
    closeSuggestions();
    return;
  }
  const items = getSuggestions(query, 8);
  state.suggestQuery = query;
  renderSuggestions(items, query);
}

function onSearchKeydown(event) {
  if (event.isComposing) return;
  if (event.key === 'ArrowDown') {
    if (els.suggestPanel.hidden || !state.suggestions.length) return;
    event.preventDefault();
    state.activeSuggestion = (state.activeSuggestion + 1) % state.suggestions.length;
    updateActiveSuggestion();
    return;
  }
  if (event.key === 'ArrowUp') {
    if (els.suggestPanel.hidden || !state.suggestions.length) return;
    event.preventDefault();
    state.activeSuggestion = state.activeSuggestion < 0
      ? state.suggestions.length - 1
      : (state.activeSuggestion - 1 + state.suggestions.length) % state.suggestions.length;
    updateActiveSuggestion();
    return;
  }
  if (event.key === 'Escape') {
    if (!els.suggestPanel.hidden) {
      event.preventDefault();
      event.stopPropagation();
      closeSuggestions();
    }
    return;
  }
  if (event.key === 'Enter') {
    event.preventDefault();
    if (!els.suggestPanel.hidden && state.activeSuggestion >= 0) {
      chooseSuggestion(state.activeSuggestion);
      return;
    }
    submitSearch(els.searchInput.value);
  }
}

function getSuggestions(query, limit = 8) {
  if (hasCJK(query)) return getChineseSuggestions(query, limit);
  const q = normalizeKey(query);
  if (!q) return [];

  const start = lowerBound(state.keys, q);
  const candidates = [];
  const maxScan = q.length <= 1 ? 5000 : 2500;
  for (let i = start; i < state.keys.length && i < start + maxScan; i += 1) {
    const key = state.keys[i];
    if (!key.startsWith(q)) break;
    const entry = state.dict[key];
    if (!entry) continue;
    candidates.push({ key, entry });
  }

  candidates.sort((a, b) => {
    const aExact = a.key === q ? 0 : 1;
    const bExact = b.key === q ? 0 : 1;
    if (aExact !== bExact) return aExact - bExact;
    const aLen = a.entry.w.length - q.length;
    const bLen = b.entry.w.length - q.length;
    if (aLen !== bLen) return aLen - bLen;
    return frequencyOf(a.entry) - frequencyOf(b.entry);
  });

  return candidates.slice(0, limit);
}

function getChineseSuggestions(query, limit = 8) {
  const q = String(query).trim();
  const out = [];
  for (const key of state.keys) {
    const entry = state.dict[key];
    if (!entry || !entry.t || !entry.t.includes(q)) continue;
    out.push({ key, entry });
  }
  out.sort((a, b) => {
    const aLen = (a.entry.t || '').length;
    const bLen = (b.entry.t || '').length;
    if (aLen !== bLen) return aLen - bLen;
    return frequencyOf(a.entry) - frequencyOf(b.entry);
  });
  return out.slice(0, limit);
}

function lowerBound(arr, value) {
  let lo = 0;
  let hi = arr.length;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (arr[mid] < value) lo = mid + 1;
    else hi = mid;
  }
  return lo;
}

function renderSuggestions(items, query) {
  state.suggestions = items;
  state.activeSuggestion = -1;
  const q = String(query || '');
  const isChinese = hasCJK(q);

  if (!items.length) {
    els.suggestPanel.innerHTML = `
      <div class="suggest-empty">
        ${isChinese ? `没有找到包含「${escapeHtml(q)}」的词条` : `本地词典没有匹配，按 Enter 尝试在线翻译`}
      </div>
      <div class="suggest-hint"><span>离线词典 ${formatNumber(state.keys.length)} 词</span><span>Enter 查询</span></div>`;
    els.suggestPanel.hidden = false;
    return;
  }

  const rows = items.map((item, index) => {
    const word = item.entry.w;
    let wordHtml;
    let meaningHtml;
    if (isChinese) {
      wordHtml = escapeHtml(word);
      meaningHtml = highlightText(briefTranslation(item.entry.translation, 120), q);
    } else {
      const prefix = word.slice(0, q.length);
      wordHtml = `<mark>${escapeHtml(prefix)}</mark>${escapeHtml(word.slice(q.length))}`;
      meaningHtml = escapeHtml(briefTranslation(item.entry.translation, 72));
    }
    const phonetic = prettyPhonetic(item.entry.p);
    return `
      <button class="suggest-item" data-suggest-index="${index}">
        <span class="suggest-word">${wordHtml}</span>
        ${phonetic ? `<span class="suggest-phonetic">/${escapeHtml(phonetic)}/</span>` : ''}
        <span class="suggest-meaning">${meaningHtml}</span>
      </button>`;
  }).join('');

  els.suggestPanel.innerHTML = rows + `
    <div class="suggest-hint"><span>↑↓ 选择 · Enter 查询 · Esc 关闭</span><span>${formatNumber(state.keys.length)} 词离线可用</span></div>`;
  els.suggestPanel.hidden = false;
}

function highlightText(text, query) {
  const escaped = escapeHtml(text);
  if (!query) return escaped;
  return escaped.replace(new RegExp(`(${escapeRegExp(escapeHtml(query))})`, 'gi'), '<mark>$1</mark>');
}

function updateActiveSuggestion() {
  const items = $$('.suggest-item', els.suggestPanel);
  items.forEach((item, index) => item.classList.toggle('active', index === state.activeSuggestion));
  const active = items[state.activeSuggestion];
  if (active) active.scrollIntoView({ block: 'nearest' });
}

function chooseSuggestion(index) {
  const item = state.suggestions[index];
  if (!item) return;
  submitSearch(item.entry.w);
}

function closeSuggestions() {
  els.suggestPanel.hidden = true;
  els.suggestPanel.innerHTML = '';
  state.suggestions = [];
  state.activeSuggestion = -1;
}

function lookupLocal(query) {
  const q = normalizeKey(query);
  if (!q) return { entry: null, key: null, lemma: null };
  if (Object.hasOwn(state.dict, q)) return { entry: state.dict[q], key: q, lemma: null };

  for (const candidate of lemmaCandidates(q)) {
    if (Object.hasOwn(state.dict, candidate)) {
      return { entry: state.dict[candidate], key: candidate, lemma: q };
    }
  }
  return { entry: null, key: null, lemma: null };
}

function lemmaCandidates(q) {
  const out = [];
  const add = (value) => {
    if (value && value !== q && value.length >= 2 && !out.includes(value)) out.push(value);
  };
  if (IRREGULAR_LEMMAS[q]) add(IRREGULAR_LEMMAS[q]);

  if (q.endsWith('ies') && q.length > 4) add(`${q.slice(0, -3)}y`);
  if (q.endsWith('ves') && q.length > 4) {
    add(`${q.slice(0, -3)}f`);
    add(`${q.slice(0, -3)}fe`);
  }
  if (q.endsWith('es') && q.length > 3) {
    add(q.slice(0, -2));
    add(q.slice(0, -1));
  }
  if (q.endsWith('s') && q.length > 3) add(q.slice(0, -1));
  if (q.endsWith('ied') && q.length > 4) add(`${q.slice(0, -3)}y`);
  if (q.endsWith('ed') && q.length > 3) {
    add(q.slice(0, -2));
    add(q.slice(0, -1));
    add(`${q.slice(0, -1)}e`);
  }
  if (q.endsWith('ing') && q.length > 4) {
    const stem = q.slice(0, -3);
    add(stem);
    add(`${stem}e`);
    if (stem.length > 2 && stem[stem.length - 1] === stem[stem.length - 2]) add(stem.slice(0, -1));
  }
  if (q.endsWith('er') && q.length > 4) {
    add(q.slice(0, -2));
    add(q.slice(0, -1));
  }
  if (q.endsWith('est') && q.length > 5) {
    add(q.slice(0, -3));
    add(q.slice(0, -2));
  }
  if (q.endsWith('ly') && q.length > 4) {
    add(q.slice(0, -2));
    add(`${q.slice(0, -2)}le`);
  }
  return out;
}

async function submitSearch(raw) {
  const query = String(raw || '').trim();
  if (!query) {
    els.searchInput.focus();
    return;
  }
  const request = ++state.searchRequest;
  closeSuggestions();
  els.searchInput.value = query;
  els.clearSearchBtn.hidden = false;

  if (hasCJK(query)) {
    const matches = getChineseSuggestions(query, 1);
    if (matches.length) {
      showWord(matches[0].entry, { source: 'offline', key: matches[0].key, query: matches[0].entry.w });
    } else {
      showNotFound(query, '目前支持英文查中文。中文反查没有找到匹配，换个说法试试。', []);
    }
    return;
  }

  const local = lookupLocal(query);
  if (local.entry) {
    showWord(local.entry, { source: 'offline', key: local.key, query, lemma: local.lemma });
    return;
  }

  const saved = state.data.words[normalizeKey(query)];
  if (saved) {
    trackSearch(saved, localDate(), new Date().toISOString());
    showRecordDetail(saved, { query });
    if (state.data.settings.autoSpeak) speak(saved.word);
    return;
  }

  showSearchLoading(query);
  let wikiUnavailable = false;
  try {
    const wiki = isDictionaryQuery(query) ? await lookupWiki(query) : null;
    if (request !== state.searchRequest) return;
    if (wiki) {
      showWord({ w: query, g: ['在线词典'], provider: 'Wiktionary', wiktionary: wiki }, { source: 'online', query });
      return;
    }
  } catch {
    wikiUnavailable = true;
  }
  if (request !== state.searchRequest) return;

  try {
    const text = await window.api.translateOnline(query);
    if (request !== state.searchRequest) return;
    if (text) {
      showWord({ w: query, t: text, g: ['在线翻译'], provider: 'MyMemory' }, {
        source: 'online', query, wikiChecked: true, wikiUnavailable,
      });
    } else {
      showNotFound(query, '没有查到释义，可以检查拼写或换个说法。', getSuggestions(query, 5));
    }
  } catch {
    if (request !== state.searchRequest) return;
    showNotFound(query, '在线查词暂不可用，请稍后重试。', getSuggestions(query, 5));
  }
}

function isDictionaryQuery(query) {
  return /^[\p{Script=Latin}\p{M}\d'’\- ]{1,110}$/u.test(query) && query.trim().split(/\s+/).length <= 8;
}

async function lookupWiki(word) {
  return wiktionaryMeaning(await window.api.lookupWiktionary(word));
}

function showSearchLoading(query) {
  state.currentWord = null;
  els.searchHero.classList.add('compact');
  els.searchHome.hidden = true;
  els.searchEmpty.hidden = true;
  els.wordDetail.hidden = false;
  els.wordDetail.innerHTML = `
    <div class="detail-loading">
      <div class="loading-spinner"></div>
      <h2>正在联网查询「${escapeHtml(query)}」</h2>
      <p>离线词典没有收录，正在查询在线来源…</p>
    </div>`;
}

function showNotFound(query, message, suggestions, externalSuggestions = []) {
  state.currentWord = null;
  els.searchHero.classList.add('compact');
  els.searchHome.hidden = true;
  els.wordDetail.hidden = true;
  els.searchEmpty.hidden = false;
  els.emptyTitle.textContent = `没有找到「${query}」`;
  els.emptyText.textContent = message;

  const localButtons = (suggestions || []).map((item) => `
    <button class="chip" data-word="${escapeHtml(item.entry.w)}">${escapeHtml(item.entry.w)} · ${escapeHtml(briefTranslation(item.entry.translation, 26))}</button>
  `).join('');
  const externalButtons = (externalSuggestions || []).map((word) => `
    <button class="chip" data-word="${escapeHtml(word)}">${escapeHtml(word)}</button>
  `).join('');
  const suggestionButtons = localButtons + externalButtons;

  els.emptyActions.innerHTML = `
    ${suggestionButtons ? `<div class="notfound-suggestions"><span>你是不是想查</span>${suggestionButtons}</div>` : ''}
    <div class="notfound-buttons">
      <button class="primary-btn" data-retry-online="${escapeHtml(query)}">重试联网查词</button>
      <button class="secondary-btn" data-action="clear-search">换个词</button>
    </div>`;
  els.scrollArea.scrollTop = 0;
}

function onEmptyClick(event) {
  const retry = event.target.closest('[data-retry-online]');
  if (retry) {
    submitSearch(retry.dataset.retryOnline);
    return;
  }
  const word = event.target.closest('[data-word]');
  if (word) {
    els.searchInput.value = word.dataset.word;
    submitSearch(word.dataset.word);
    return;
  }
  const action = event.target.closest('[data-action="clear-search"]');
  if (action) resetSearchView();
}

function resetSearchView() {
  state.searchRequest += 1;
  state.currentWord = null;
  state.lemma = null;
  els.searchInput.value = '';
  els.clearSearchBtn.hidden = true;
  els.searchHero.classList.remove('compact');
  els.searchHome.hidden = false;
  els.wordDetail.hidden = true;
  els.searchEmpty.hidden = true;
  closeSuggestions();
  if (state.currentView !== 'search') switchView('search');
  els.scrollArea.scrollTop = 0;
  window.setTimeout(() => els.searchInput.focus(), 60);
}

function recordWord(entry, key, source) {
  const recKey = key || normalizeKey(entry.w);
  const now = new Date();
  const nowISO = now.toISOString();
  const today = localDate(now);
  let rec = state.data.words[recKey];
  const isNew = !rec;

  if (!rec) {
    rec = {
      key: recKey,
      word: entry.w,
      phonetic: entry.p || '',
      translation: entry.t || '',
      definition: entry.d || '',
      exchange: entry.e || '',
      tags: Array.isArray(entry.g) ? entry.g : [],
      source,
      provider: entry.provider || (source === 'offline' ? 'ECDICT' : '在线'),
      examples: Array.isArray(entry.examples) ? entry.examples.filter((item) => item && item.en) : [],
      b: Number(entry.b) || 0,
      f: Number(entry.f) || 0,
      c: Number(entry.c) || 0,
      o: Number(entry.o) || 0,
      addedAt: nowISO,
      addedDate: today,
      lastSearchedAt: nowISO,
      lastSearchedDate: today,
      searchCount: 0,
      starred: false,
      mastered: false,
      stage: 0,
      dueAt: addDays(today, 1),
      lastReviewedAt: null,
      reviewCount: 0,
      lapses: 0,
    };
    state.data.words[recKey] = rec;
    touchActivity(today, 'newWords');
  }

  rec.word = entry.w || rec.word;
  if (source === 'offline' || !rec.translation) {
    rec.phonetic = entry.p || '';
    rec.translation = entry.t || rec.translation;
    rec.definition = entry.d || '';
    rec.exchange = entry.e || '';
    rec.tags = Array.isArray(entry.g) ? entry.g : rec.tags;
    rec.source = source;
    rec.provider = source === 'offline' ? 'ECDICT' : (entry.provider || rec.provider || '在线');
    if (Array.isArray(entry.examples) && entry.examples.length) {
      rec.examples = entry.examples.filter((item) => item && item.en);
    } else if (!Array.isArray(rec.examples)) {
      rec.examples = [];
    }
    rec.b = Number(entry.b) || 0;
    rec.f = Number(entry.f) || 0;
    rec.c = Number(entry.c) || 0;
    rec.o = Number(entry.o) || 0;
  } else if (source === 'online') {
    rec.provider = entry.provider || rec.provider || '在线';
    if (Array.isArray(entry.examples) && entry.examples.length) {
      rec.examples = entry.examples.filter((item) => item && item.en);
    }
  }
  if (entry.wiktionary) rec.wiktionary = entry.wiktionary;
  trackSearch(rec, today, nowISO);
  return { rec, isNew };
}

function trackSearch(rec, today, nowISO) {
  rec.lastSearchedAt = nowISO;
  rec.lastSearchedDate = today;
  rec.searchCount = (Number(rec.searchCount) || 0) + 1;
  if (!rec.mastered && !rec.dueAt) rec.dueAt = addDays(today, 1);
  touchActivity(today, 'searches');
  persist();
}

function showWord(entry, options = {}) {
  const source = options.source || 'offline';
  const key = options.key || normalizeKey(entry.w);
  const { rec } = recordWord(entry, key, source);
  showRecordDetail(rec, options);
  if (state.data.settings.autoSpeak) {
    window.setTimeout(() => speak(rec.word), 220);
  }
}

function openRecord(key) {
  const rec = state.data.words[key];
  if (!rec) return;
  state.searchRequest += 1;
  showRecordDetail(rec);
}

function showRecordDetail(rec, options = {}) {
  state.currentWord = rec.key;
  state.lemma = options.lemma || null;
  els.searchInput.value = options.query || rec.word;
  els.clearSearchBtn.hidden = false;
  els.searchHero.classList.add('compact');
  els.searchHome.hidden = true;
  els.searchEmpty.hidden = true;
  els.wordDetail.hidden = false;
  if (options.wikiChecked) state.wikiStatus.set(rec, options.wikiUnavailable ? 'unavailable' : 'missing');
  renderWordDetail(rec, options);
  if (state.currentView !== 'search') switchView('search');
  renderAll();
  els.scrollArea.scrollTop = 0;
  if (isDictionaryQuery(rec.word)) {
    if (!options.wikiChecked) refreshWikiMeaning(rec);
    if (!rec.corpusExamples && !reviewExamples(rec).length) requestExamples(rec).catch(() => {});
  }
}

function translationRows(translation) {
  return parseTranslations(translation).map((row) => {
    if (row.note) {
      return `<div class="translation-row"><span class="pos-badge domain">注</span><span class="translation-text translation-note">${escapeHtml(row.text)}</span></div>`;
    }
    return `
      <div class="translation-row">
        <span class="pos-badge${row.domain ? ' domain' : ''}">${escapeHtml(row.pos || '释')}</span>
        <span class="translation-text${row.domain ? ' domain-text' : ''}">${escapeHtml(row.text)}</span>
      </div>`;
  }).join('');
}

function renderWordDetail(rec, options = {}) {
  const phonetic = prettyPhonetic(rec.phonetic);
  const tags = tagList(rec);
  const translationHtml = translationRows(rec.translation);
  const definitions = String(rec.definition || '').split('\n').map((l) => l.trim()).filter(Boolean).slice(0, 6);
  const forms = parseForms(rec.exchange);
  const sourceText = sourceLabel(rec);
  const status = reviewStatus(rec);

  const definitionsHtml = definitions.length ? `
    <div class="detail-card">
      <div class="detail-label">英文释义</div>
      <ul class="definition-list">${definitions.map((d) => `<li class="en">${escapeHtml(d)}</li>`).join('')}</ul>
    </div>` : '';

  const formsHtml = forms.length ? `
    <div class="detail-card">
      <div class="detail-label">词形变化</div>
      <div class="forms-grid">${forms.map((f) => `
        <span class="form-chip"><span class="form-label">${escapeHtml(f.label)}</span><span class="form-value">${escapeHtml(f.value)}</span></span>
      `).join('')}</div>
    </div>` : '';

  const lemmaNote = options.lemma && options.lemma !== rec.key ? `
    <div class="lemma-note">
      <svg><use href="#i-info"/></svg>
      <span>你查的是 <strong>${escapeHtml(options.lemma)}</strong>，词典收录的是 <strong>${escapeHtml(rec.word)}</strong>，已为你定位。</span>
    </div>` : '';

  const statusDetail = rec.mastered
    ? `已标记掌握 · 共复习 ${rec.reviewCount} 次`
    : `记忆阶段 ${rec.stage + 1}/${INTERVALS.length} · 共复习 ${rec.reviewCount} 次${rec.lapses ? ` · 忘记 ${rec.lapses} 次` : ''}`;

  els.wordDetail.innerHTML = `
    <button class="detail-back" data-action="back"><svg><use href="#i-chevron-left"/></svg> 返回查词</button>
    <div class="detail-top">
      <div class="detail-main">
        <div class="detail-eyebrow"><span>WORD</span><span class="badge-source">${sourceText}</span></div>
        <div class="detail-word-row">
          <h2 class="detail-word">${escapeHtml(rec.word)}</h2>
          <button class="speak-btn" data-action="speak" title="朗读发音"><svg><use href="#i-volume"/></svg></button>
        </div>
        ${phonetic ? `<div class="detail-phonetics"><span class="phonetic"><span class="label">音标</span>/${escapeHtml(phonetic)}/</span></div>` : ''}
        <div class="detail-tags">${tags.map((t) => `<span class="tag ${t.cls || ''}">${escapeHtml(t.text)}</span>`).join('')}</div>
      </div>
      <div class="detail-actions">
        <button class="icon-action${rec.starred ? ' on' : ''}" data-action="star" title="${rec.starred ? '取消星标' : '加星标'}"><svg><use href="#i-star"/></svg></button>
        <button class="icon-action mastered${rec.mastered ? ' on' : ''}" data-action="master" title="${rec.mastered ? '取消已掌握' : '标记已掌握'}"><svg><use href="#i-check"/></svg></button>
        <button class="icon-action" data-action="delete" title="从词库删除"><svg><use href="#i-trash"/></svg></button>
      </div>
    </div>
    ${lemmaNote}
    ${isDictionaryQuery(rec.word) ? `<div class="detail-card" id="wikiMeaningPanel" aria-live="polite">${wikiMeaningHtml(rec)}</div>` : ''}
    ${translationHtml ? `<div class="detail-card">
      <div class="detail-label">${rec.source === 'offline' ? '离线释义' : rec.provider === 'MyMemory' ? '机器翻译' : '中文释义'}</div>
      <div class="translation-list">${translationHtml}</div>
    </div>` : ''}
    <div class="detail-card">
      <div class="detail-label">复习例句</div>
      <form class="example-editor" id="personalExampleForm" hidden>
        <label for="originalSentence">英文原句</label>
        <textarea id="originalSentence" name="english" maxlength="1500" rows="3" placeholder="粘贴你遇到这个词时的那句话" required></textarea>
        <label for="originalTranslation">中文译文（可选）</label>
        <textarea id="originalTranslation" name="chinese" maxlength="1000" rows="2"></textarea>
        <div class="example-actions">
          <button class="primary-btn" type="submit">保存原句</button>
          <button class="secondary-btn small" type="button" data-action="cancel-example">取消</button>
        </div>
      </form>
      <div id="savedExamplePanel" aria-live="polite">${examplePanelHtml(rec)}</div>
    </div>
    ${definitionsHtml}
    ${formsHtml}
    <div class="detail-card review-status-card">
      <div class="review-status-main">
        <div class="status-orb"><svg><use href="#i-${rec.mastered ? 'check' : 'clock'}"/></svg></div>
        <div>
          <h3>${escapeHtml(status.title)}</h3>
          <p>${escapeHtml(statusDetail)}</p>
        </div>
      </div>
      <div class="review-status-actions">
        <button class="status-btn" data-action="review-now">立即复习</button>
        <button class="status-btn accent" data-action="master">${rec.mastered ? '取消掌握' : '标记掌握'}</button>
      </div>
    </div>`;
}

function sourceLabel(rec) {
  if (rec.provider === 'Wiktionary') return '在线词典 · 中文维基词典';
  if (rec.provider === 'Youdao') return '在线词典 · Youdao';
  if (rec.provider === 'MyMemory') return '在线翻译 · MyMemory';
  if (rec.source === 'online') return '在线翻译';
  return '离线词典 · ECDICT';
}

function sourceShortLabel(rec) {
  if (rec.wiktionary) return '中文维基词典';
  if (rec.provider === 'Youdao') return '在线词典';
  if (rec.provider === 'MyMemory') return '在线翻译';
  if (rec.source === 'online') return '在线翻译';
  return '离线词典';
}

function translationFor(rec) {
  return rec.wiktionary?.translation || rec.translation;
}

function wikiCredit(meaning) {
  return `<a data-source-link href="${wiktionaryUrl(meaning)}">中文维基词典原词条</a> · 释义节选 · <a data-source-link href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>`;
}

function wikiMeaningHtml(rec) {
  const stateLabel = {
    loading: '正在查中文维基词典…',
    missing: '中文维基词典暂无可用释义。',
    unavailable: '中文维基词典暂时无法连接。',
  }[state.wikiStatus.get(rec)];
  return `<div class="detail-label">在线释义 · 中文维基词典</div>${rec.wiktionary
    ? `<div class="translation-list">${translationRows(rec.wiktionary.translation)}</div><p class="dictionary-credit">${wikiCredit(rec.wiktionary)}</p>`
    : `<p class="translation-note">${stateLabel || '等待查询…'}</p>${state.wikiStatus.get(rec) === 'unavailable'
      ? '<button class="secondary-btn small" data-action="retry-wiki">重试</button>' : ''}`}`;
}

function updateDetailPanel(rec, id, content) {
  if (state.data.words[rec.key] !== rec || state.currentWord !== rec.key || state.currentView !== 'search') return;
  const panel = $(`#${id}`, els.wordDetail);
  if (panel) panel.innerHTML = content(rec);
}

async function refreshWikiMeaning(rec) {
  if (rec.wiktionary || state.wikiStatus.get(rec) === 'loading') return;
  state.wikiStatus.set(rec, 'loading');
  updateDetailPanel(rec, 'wikiMeaningPanel', wikiMeaningHtml);
  try {
    const meaning = await lookupWiki(rec.word);
    if (state.data.words[rec.key] !== rec) return;
    if (meaning) {
      rec.wiktionary = meaning;
      persist();
    }
    state.wikiStatus.set(rec, meaning ? 'found' : 'missing');
  } catch {
    state.wikiStatus.set(rec, 'unavailable');
  }
  updateDetailPanel(rec, 'wikiMeaningPanel', wikiMeaningHtml);
}

function exampleKey(example) {
  return typeof example?.en === 'string' ? normalizeKey(example.en) : '';
}

function uniqueExamples(items) {
  const seen = new Set();
  return items.filter((item) => {
    const key = exampleKey(item);
    if (!key || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function exampleGroups(rec) {
  return [
    ['personalExamples', '我的原句', rec.personalExamples || []],
    ['corpusExamples', '自动例句', rec.corpusExamples || []],
    ['examples', '已有例句', rec.examples || []],
  ];
}

function reviewExamples(rec) {
  return uniqueExamples(exampleGroups(rec).flatMap(([, , items]) => items));
}

function sentenceCredit(sentence) {
  if (!Number.isSafeInteger(sentence?.id) || sentence.id <= 0) return '';
  const licenseUrl = {
    'CC BY 2.0 FR': 'https://creativecommons.org/licenses/by/2.0/fr/',
    'CC0 1.0': 'https://creativecommons.org/publicdomain/zero/1.0/',
  }[sentence.license];
  if (!licenseUrl) return '';
  return `<a data-source-link href="https://tatoeba.org/en/sentences/show/${sentence.id}">Tatoeba${sentence.owner ? ` · ${escapeHtml(sentence.owner)}` : ''}</a> <a data-source-link href="${licenseUrl}">${escapeHtml(sentence.license)}</a>`;
}

function exampleTextHtml(example, showChinese = true) {
  const credits = [sentenceCredit(example.tatoeba?.english)];
  if (showChinese && example.zh) credits.push(sentenceCredit(example.tatoeba?.chinese));
  return `<span class="example-en">${escapeHtml(example.en)}</span>
    ${showChinese && example.zh ? `<span class="example-zh">${escapeHtml(example.zh)}</span>` : ''}
    ${credits.some(Boolean) ? `<span class="dictionary-credit">${credits.filter(Boolean).join(' / ')}</span>` : ''}`;
}

function examplePanelHtml(rec) {
  const loading = state.exampleRequests.has(rec);
  const groups = exampleGroups(rec).filter(([, , list]) => list.length).map(([field, label, list]) => `
    <div class="example-group">
      <div class="example-caption">${label}</div>
      <div class="example-list">${list.map((example, index) => `
        <div class="example-item example-entry">
          <div class="example-copy">${exampleTextHtml(example)}</div>
          <div class="example-row-actions">
            ${field === 'personalExamples' ? `<button type="button" data-action="edit-example" data-example-index="${index}" aria-label="编辑原句 ${index + 1}">编辑</button>` : ''}
            <button type="button" data-action="remove-example" data-example-field="${field}" data-example-index="${index}" aria-label="移除${label} ${index + 1}">移除</button>
          </div>
        </div>`).join('')}</div>
    </div>`).join('');
  return `<div class="example-actions example-controls">
      <button class="secondary-btn small" data-action="add-example">添加我的原句</button>
      ${isDictionaryQuery(rec.word) ? `<button class="secondary-btn small" data-action="find-example"${loading ? ' disabled' : ''}>${loading ? '正在查找…' : '添加自动例句'}</button>` : ''}
    </div>
    ${groups || `<p class="translation-note">${loading ? '正在查找例句…' : '暂无例句。'}</p>`}`;
}

function requestExamples(rec) {
  const pending = state.exampleRequests.get(rec);
  if (pending) return pending;
  const excludeIds = (rec.corpusExamples || []).map((example) => example.tatoeba?.english?.id).filter(Number.isSafeInteger);
  const request = window.api.findExamples(rec.word, excludeIds).then((result) => {
    if (state.data.words[rec.key] !== rec) return [];
    const savedKeys = new Set(reviewExamples(rec).map(exampleKey));
    const added = uniqueExamples(result).filter((example) => !savedKeys.has(exampleKey(example)));
    if (added.length) {
      rec.corpusExamples = [...(rec.corpusExamples || []), ...added];
      persist();
    }
    return added;
  }).finally(() => {
    state.exampleRequests.delete(rec);
    updateDetailPanel(rec, 'savedExamplePanel', examplePanelHtml);
  });
  state.exampleRequests.set(rec, request);
  updateDetailPanel(rec, 'savedExamplePanel', examplePanelHtml);
  return request;
}

function openSourceLink(event) {
  const link = event.target.closest('a[data-source-link]');
  if (!link) return false;
  event.preventDefault();
  window.api.openExternal(link.href).catch(() => toast('无法打开来源链接'));
  return true;
}

function savePersonalExample(event) {
  if (event.target.id !== 'personalExampleForm') return;
  event.preventDefault();
  const rec = state.data.words[state.currentWord];
  if (!rec) return;
  const form = event.target;
  const en = form.elements.english.value.trim();
  if (!en) {
    toast('请输入英文原句');
    form.elements.english.focus();
    return;
  }
  const items = rec.personalExamples || (rec.personalExamples = []);
  const index = form.dataset.exampleIndex ? Number(form.dataset.exampleIndex) : items.length;
  const updated = { en, zh: form.elements.chinese.value.trim() };
  if (items.some((item, i) => i !== index && exampleKey(item) === exampleKey(updated))) {
    toast('这条原句已保存');
    return;
  }
  items[index] = updated;
  persist();
  form.hidden = true;
  updateDetailPanel(rec, 'savedExamplePanel', examplePanelHtml);
}

function reviewStatus(rec) {
  if (rec.mastered) return { title: '已掌握', tone: 'mastered' };
  const today = localDate();
  if (!rec.dueAt) return { title: '尚未安排复习', tone: 'new' };
  if (rec.dueAt <= today) return { title: '今天该复习了', tone: 'due' };
  const diff = daysBetween(today, rec.dueAt);
  if (diff === 1) return { title: '明天复习', tone: 'scheduled' };
  return { title: `${fmtShort(rec.dueAt)}复习`, tone: 'scheduled' };
}

function onDetailClick(event) {
  if (openSourceLink(event)) return;
  const btn = event.target.closest('[data-action]');
  if (!btn) return;
  const rec = state.data.words[state.currentWord];
  if (!rec) return;
  const action = btn.dataset.action;

  if (action === 'add-example' || action === 'edit-example') {
    const form = $('#personalExampleForm');
    form.dataset.exampleIndex = btn.dataset.exampleIndex ?? '';
    const example = rec.personalExamples?.[btn.dataset.exampleIndex];
    form.elements.english.value = example?.en || '';
    form.elements.chinese.value = example?.zh || '';
    form.hidden = false;
    form.elements.english.focus();
    return;
  }
  if (action === 'cancel-example') {
    $('#personalExampleForm').hidden = true;
    return;
  }
  if (action === 'remove-example') {
    const group = exampleGroups(rec).find(([field]) => field === btn.dataset.exampleField);
    const index = Number(btn.dataset.exampleIndex);
    if (!group || !group[2][index]) return;
    group[2].splice(index, 1);
    $('#personalExampleForm').hidden = true;
    persist();
    updateDetailPanel(rec, 'savedExamplePanel', examplePanelHtml);
    return;
  }
  if (action === 'find-example') {
    requestExamples(rec).then((added) => {
      if (state.currentWord === rec.key) toast(added.length ? `已添加 ${added.length} 条自动例句` : '没有找到更多例句，可以添加自己的原句');
    }).catch(() => {
      if (state.currentWord === rec.key) toast('例句服务暂不可用');
    });
    return;
  }
  if (action === 'retry-wiki') {
    refreshWikiMeaning(rec);
    return;
  }

  if (action === 'back') {
    resetSearchView();
    return;
  }
  if (action === 'speak') {
    speak(rec.word);
    return;
  }
  if (action === 'star') {
    rec.starred = !rec.starred;
    persist();
    renderWordDetail(rec, { source: rec.source, lemma: state.lemma });
    renderAll();
    toast(rec.starred ? '已加星标' : '已取消星标');
    return;
  }
  if (action === 'master') {
    rec.mastered = !rec.mastered;
    if (rec.mastered) {
      rec.dueAt = null;
    } else {
      rec.dueAt = addDays(localDate(), 1);
      rec.stage = 0;
    }
    persist();
    renderWordDetail(rec, { source: rec.source, lemma: state.lemma });
    renderAll();
    toast(rec.mastered ? '已标记为掌握' : '已重新加入复习');
    return;
  }
  if (action === 'delete') {
    if (!window.confirm(`从词库删除「${rec.word}」？复习记录也会一起删除。`)) return;
    delete state.data.words[rec.key];
    persist();
    resetSearchView();
    renderAll();
    toast('已从词库删除');
    return;
  }
  if (action === 'review-now') {
    rec.mastered = false;
    rec.dueAt = localDate();
    persist();
    startReview('custom', [rec.key]);
  }
}

/* ============================ speech ============================ */

let speechRequest = 0;
let releaseReviewAudio = null;

function stopSpeech() {
  speechRequest += 1;
  releaseReviewAudio?.();
  window.speechSynthesis?.cancel();
}

async function speakReviewWord(rec, { quiet = false } = {}) {
  stopSpeech();
  const request = speechRequest;
  try {
    const wave = await window.api.reviewPronunciation(rec.word, rec.phonetic);
    if (request !== speechRequest) return;
    if (wave?.byteLength) {
      const url = URL.createObjectURL(new Blob([wave], { type: 'audio/wav' }));
      const audio = new Audio(url);
      let released = false;
      const release = () => {
        if (released) return;
        released = true;
        if (releaseReviewAudio === release) releaseReviewAudio = null;
        audio.pause();
        audio.removeAttribute('src');
        URL.revokeObjectURL(url);
      };
      releaseReviewAudio = release;
      audio.addEventListener('ended', release, { once: true });
      audio.addEventListener('error', release, { once: true });
      await audio.play();
      return;
    }
  } catch {
    if (request !== speechRequest) return;
  }
  speak(rec.word, { quiet });
}

function speak(text, { quiet = false } = {}) {
  stopSpeech();
  if (!('speechSynthesis' in window)) {
    if (!quiet) toast('当前系统不支持语音朗读');
    return;
  }
  try {
    const utterance = new SpeechSynthesisUtterance(String(text));
    utterance.lang = 'en-US';
    utterance.rate = 0.9;
    utterance.pitch = 1;
    if (!state.speechVoice) {
      const voices = window.speechSynthesis.getVoices();
      state.speechVoice = voices.find((v) => /^en[-_](US|GB)/i.test(v.lang))
        || voices.find((v) => /^en/i.test(v.lang))
        || null;
    }
    if (state.speechVoice) utterance.voice = state.speechVoice;
    window.speechSynthesis.speak(utterance);
  } catch {
    if (!quiet) toast('朗读失败');
  }
}

/* ============================ review ============================ */

function freshReviewState() {
  return {
    active: false,
    finished: false,
    queue: [],
    index: 0,
    spokenIndex: -1,
    revealed: false,
    exampleHintIndex: -1,
    done: 0,
    good: 0,
    hard: 0,
    forgot: 0,
    mode: 'daily',
  };
}

function currentReviewWord() {
  const key = state.review.queue[state.review.index];
  return key ? state.data.words[key] : null;
}

function startReview(mode = 'daily', keys = null) {
  let list;
  if (Array.isArray(keys) && keys.length) {
    list = keys.map((key) => state.data.words[key]).filter(Boolean);
  } else {
    list = dueWords().slice(0, Math.max(1, Number(state.data.settings.dailyLimit) || 30));
  }
  if (!list.length) {
    toast('今天没有到期的词');
    renderReview();
    return;
  }
  if (mode === 'week') shuffle(list);

  state.review = {
    ...freshReviewState(),
    active: true,
    queue: list.map((rec) => rec.key),
    mode,
  };
  switchView('review');
}

function shuffle(list) {
  for (let i = list.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}

function renderReview() {
  const due = dueWords();
  const session = state.review;

  if (session.active && session.index < session.queue.length) {
    els.reviewView.classList.add('session-live');
    els.reviewEmpty.hidden = true;
    els.reviewDone.hidden = true;
    els.reviewSession.hidden = false;
    renderReviewCard();
    return;
  }

  els.reviewView.classList.remove('session-live');
  els.reviewSession.hidden = true;

  if (session.finished) {
    els.reviewEmpty.hidden = true;
    els.reviewDone.hidden = false;
    els.reviewSubtitle.textContent = '这一轮的回顾已经完成。';
    els.reviewHeadStat.querySelector('strong').textContent = `${session.done} / ${session.done}`;
    return;
  }

  els.reviewDone.hidden = true;
  els.reviewEmpty.hidden = false;
  els.reviewSubtitle.textContent = '按记忆曲线，把见过的词再捞回来。';
  els.reviewHeadStat.querySelector('strong').textContent = `0 / ${due.length}`;

  const title = els.reviewEmpty.querySelector('h2');
  const text = els.reviewEmpty.querySelector('p');
  const actions = els.reviewEmpty.querySelector('.empty-actions');
  const emptyIcon = els.reviewEmpty.querySelector('.empty-orb use');
  if (emptyIcon) emptyIcon.setAttribute('href', due.length > 0 ? '#i-cards' : '#i-check');
  if (due.length > 0) {
    title.textContent = `今天有 ${due.length} 个词待复习`;
    text.textContent = '它们已经到了记忆节点。翻开答案，诚实地判断记得还是忘记。';
    actions.innerHTML = `
      <button class="primary-btn" data-action="start-review">开始复习</button>
      <button class="secondary-btn" data-view-link="weekly">看本周汇总</button>`;
  } else {
    title.textContent = '今天的复习完成了';
    text.textContent = allWords().length
      ? '没有到期的单词。去查几个新词，或回顾本周汇总。'
      : '还没有收录任何单词。先查一个词，明天开始第一次复习。';
    actions.innerHTML = `
      <button class="primary-btn" data-view-link="search">去查词</button>
      <button class="secondary-btn" data-view-link="weekly">看本周汇总</button>`;
  }
}

function renderReviewCard() {
  const session = state.review;
  const rec = currentReviewWord();
  if (!rec) {
    finishReview();
    return;
  }
  const total = session.queue.length;
  const index = session.index;
  session.revealed = false;
  session.exampleHintIndex = -1;

  els.reviewSubtitle.textContent = session.mode === 'week' ? '把这一周查过的词集中过一遍。' : '按记忆曲线，把见过的词再捞回来。';
  els.reviewHeadStat.querySelector('strong').textContent = `${session.done} / ${total}`;
  els.reviewProgressText.textContent = `${session.done} / ${total}`;
  els.reviewProgressFill.style.width = `${total ? (session.done / total) * 100 : 0}%`;
  els.reviewCounter.textContent = `${index + 1} / ${total}`;
  els.reviewMode.textContent = session.mode === 'week' ? '本周回顾' : session.mode === 'custom' ? '即刻复习' : '今日复习';
  els.flashSource.textContent = sourceShortLabel(rec);
  els.flashWord.textContent = rec.word;
  els.flashPhonetic.textContent = rec.phonetic ? `/${prettyPhonetic(rec.phonetic)}/` : '';
  els.flashHint.textContent = '先在心里回想它的意思，再翻开答案';
  els.flashHint.hidden = false;
  els.flashAnswer.hidden = true;
  const hasExamples = reviewExamples(rec).length > 0;
  els.exampleHintBtn.hidden = !isDictionaryQuery(rec.word) && !hasExamples;
  els.exampleHintBtn.disabled = false;
  els.exampleHintLabel.textContent = hasExamples ? '看例句提示' : '查找例句';
  els.exampleHintText.hidden = true;
  els.exampleHintText.replaceChildren();
  els.revealBtn.hidden = false;
  els.gradeRow.hidden = true;

  els.sessionDone.textContent = String(session.done);
  els.sessionGood.textContent = String(session.good);
  els.sessionForgot.textContent = String(session.forgot + session.hard);

  if (state.currentView === 'review' && state.data.settings.reviewAutoSpeak && session.spokenIndex !== index) {
    session.spokenIndex = index;
    speakReviewWord(rec, { quiet: true });
  }
}

function renderReviewAnswer(rec) {
  const rows = parseTranslations(translationFor(rec)).slice(0, 4);
  els.flashTranslations.innerHTML = rows.map((row) => {
    if (row.note) return `<div class="answer-line">${escapeHtml(row.text)}</div>`;
    return `<div class="answer-line">${row.pos ? `<span class="pos">${escapeHtml(row.pos)}</span>` : ''}${escapeHtml(row.text)}</div>`;
  }).join('') || '<div class="answer-line">暂无释义</div>';

  const def = String(rec.definition || '').split('\n').map((l) => l.trim()).filter(Boolean)[0] || '';
  els.flashDefinition.textContent = def;
  els.flashDefinition.hidden = !def;

  els.flashWikiSource.innerHTML = rec.wiktionary ? wikiCredit(rec.wiktionary) : '';
  els.flashWikiSource.hidden = !rec.wiktionary;
  renderReviewExample(rec);
}

function renderReviewExample(rec) {
  const examples = reviewExamples(rec);
  const active = Math.max(0, state.review.exampleHintIndex);
  const example = examples[active] || examples[0];
  const otherExamples = examples.filter((item) => item !== example);
  els.flashExample.innerHTML = example ? `${exampleTextHtml(example)}${otherExamples.length ? `
    <details class="review-more-examples">
      <summary>其他例句（${otherExamples.length}）</summary>
      <div class="example-list">${otherExamples.map((item) => `<div class="example-copy">${exampleTextHtml(item)}</div>`).join('')}</div>
    </details>` : ''}` : '';
  els.flashExample.hidden = !example;
}

async function revealExampleHint() {
  const session = state.review;
  const rec = currentReviewWord();
  const index = session.index;
  if (!rec || !session.active || session.revealed) return;
  const stillCurrent = () => state.review === session && session.index === index
    && state.currentView === 'review' && currentReviewWord() === rec;

  let examples = reviewExamples(rec);
  if (!examples.length) {
    els.exampleHintBtn.disabled = true;
    els.exampleHintLabel.textContent = '正在查找例句…';
    let unavailable = false;
    try {
      await requestExamples(rec);
    } catch {
      unavailable = true;
    }
    if (!stillCurrent()) return;
    examples = reviewExamples(rec);
    els.exampleHintBtn.disabled = false;
    els.exampleHintLabel.textContent = '查找例句';
    if (session.revealed) {
      renderReviewExample(rec);
      return;
    }
    if (!examples.length) {
      els.exampleHintText.textContent = unavailable ? '例句服务暂不可用。' : '暂无匹配例句，可在词条页添加原句。';
      els.exampleHintText.hidden = false;
      return;
    }
  }
  const next = session.exampleHintIndex + 1;
  const example = examples[next];
  if (!example) return;
  session.exampleHintIndex = next;
  els.exampleHintText.innerHTML = exampleTextHtml(example, false);
  els.exampleHintText.hidden = false;
  els.exampleHintBtn.hidden = next + 1 >= examples.length;
  els.exampleHintLabel.textContent = '看下一条例句';
  els.flashHint.hidden = true;
}

function revealAnswer() {
  const session = state.review;
  if (!session.active || session.revealed) return;
  const rec = currentReviewWord();
  if (!rec) return;
  session.revealed = true;
  renderReviewAnswer(rec);
  els.flashHint.hidden = true;
  els.exampleHintText.hidden = true;
  els.exampleHintBtn.hidden = true;
  els.flashAnswer.hidden = false;
  els.revealBtn.hidden = true;
  els.gradeRow.hidden = false;
}

function gradeReview(grade) {
  const session = state.review;
  if (!session.active || !session.revealed) return;
  const rec = currentReviewWord();
  if (!rec) return;

  const today = localDate();
  const now = new Date().toISOString();

  if (grade === 'good') {
    session.good += 1;
    rec.stage = Math.min(INTERVALS.length - 1, (Number(rec.stage) || 0) + 1);
    rec.dueAt = addDays(today, INTERVALS[rec.stage]);
  } else if (grade === 'hard') {
    session.hard += 1;
    rec.stage = Math.max(0, (Number(rec.stage) || 0) - 1);
    rec.dueAt = addDays(today, 1);
  } else {
    session.forgot += 1;
    rec.lapses = (Number(rec.lapses) || 0) + 1;
    rec.stage = 0;
    rec.dueAt = addDays(today, 1);
  }

  rec.lastReviewedAt = now;
  rec.reviewCount = (Number(rec.reviewCount) || 0) + 1;
  state.data.reviews.push({ at: now, key: rec.key, grade });
  if (state.data.reviews.length > 5000) state.data.reviews.splice(0, state.data.reviews.length - 5000);
  touchActivity(today, 'reviews');

  session.done += 1;
  session.index += 1;
  session.revealed = false;
  persist();
  renderAll();

  if (session.index >= session.queue.length) {
    finishReview();
  } else {
    renderReviewCard();
  }
}

function finishReview() {
  stopSpeech();
  const session = state.review;
  session.active = false;
  session.finished = true;
  els.reviewSession.hidden = true;
  els.reviewEmpty.hidden = true;
  els.reviewDone.hidden = false;
  els.reviewDoneText.textContent = `你回顾了 ${session.done} 个单词，其中 ${session.good} 个记得。`;
  els.doneGood.textContent = String(session.good);
  els.doneHard.textContent = String(session.hard);
  els.doneForgot.textContent = String(session.forgot);
  els.reviewHeadStat.querySelector('strong').textContent = `${session.done} / ${session.done}`;

  const remaining = dueWords().length;
  if (remaining > 0) {
    els.reviewAgainBtn.textContent = `继续复习（还有 ${remaining} 个）`;
  } else {
    const start = startOfWeek(localDate(), 0);
    const entries = weekWordEntries(start, addDays(start, 6));
    els.reviewAgainBtn.textContent = entries.length ? '复习本周词汇' : '去查词';
  }
  renderAll();
  persist();
}

function exitReview() {
  stopSpeech();
  if (state.review.done > 0) {
    finishReview();
  } else {
    state.review = freshReviewState();
    switchView('search');
  }
}

/* ============================ library ============================ */

function renderLibrary() {
  const words = allWords();
  const today = localDate();
  const counts = {
    all: words.length,
    due: words.filter((w) => !w.mastered && w.dueAt && w.dueAt <= today).length,
    starred: words.filter((w) => w.starred).length,
    mastered: words.filter((w) => w.mastered).length,
  };
  els.tabAllCount.textContent = String(counts.all);
  els.tabDueCount.textContent = String(counts.due);
  els.tabStarCount.textContent = String(counts.starred);
  els.tabMasteredCount.textContent = String(counts.mastered);

  const q = state.libraryQuery.trim().toLowerCase();
  let filtered = words.filter((rec) => {
    if (state.libraryFilter === 'due' && !(!rec.mastered && rec.dueAt && rec.dueAt <= today)) return false;
    if (state.libraryFilter === 'starred' && !rec.starred) return false;
    if (state.libraryFilter === 'mastered' && !rec.mastered) return false;
    if (q) {
      const haystack = `${rec.word} ${rec.translation} ${rec.wiktionary?.translation || ''} ${(rec.tags || []).join(' ')}`.toLowerCase();
      if (!haystack.includes(q)) return false;
    }
    return true;
  });

  filtered.sort((a, b) => {
    switch (state.librarySort) {
      case 'added': return (a.addedAt || '') < (b.addedAt || '') ? -1 : 1;
      case 'due': {
        const ad = a.mastered ? '9999-99-99' : (a.dueAt || '9999-99-99');
        const bd = b.mastered ? '9999-99-99' : (b.dueAt || '9999-99-99');
        return ad < bd ? -1 : ad > bd ? 1 : 0;
      }
      case 'alpha': return a.word.localeCompare(b.word, 'en');
      default: return (a.lastSearchedAt || '') < (b.lastSearchedAt || '') ? 1 : -1;
    }
  });

  if (!filtered.length) {
    els.libraryList.hidden = true;
    els.libraryEmpty.hidden = false;
    const h2 = els.libraryEmpty.querySelector('h2');
    const p = els.libraryEmpty.querySelector('p');
    if (!words.length) {
      h2.textContent = '词库还是空的';
      p.textContent = '查过的单词会自动出现在这里。';
    } else {
      h2.textContent = '没有符合条件的词';
      p.textContent = '换个筛选条件，或清除搜索关键词。';
    }
    return;
  }

  els.libraryList.hidden = false;
  els.libraryEmpty.hidden = true;
  els.libraryList.innerHTML = filtered.map((rec) => {
    const phonetic = prettyPhonetic(rec.phonetic);
    const status = libraryStatus(rec);
    return `
      <button class="library-row" data-key="${escapeHtml(rec.key)}">
        <span class="library-word-cell">
          <span class="library-word">${rec.starred ? '<span class="star-mark">★</span> ' : ''}${escapeHtml(rec.word)}</span>
          ${phonetic ? `<span class="library-phonetic">/${escapeHtml(phonetic)}/</span>` : ''}
        </span>
        <span class="library-meaning">${escapeHtml(briefTranslation(translationFor(rec), 110))}</span>
        <span class="library-count">${rec.searchCount} 次</span>
        <span class="status-pill ${status.cls}">${escapeHtml(status.text)}</span>
        <span class="row-arrow"><svg><use href="#i-chevron-right"/></svg></span>
      </button>`;
  }).join('');
}

function libraryStatus(rec) {
  if (rec.mastered) return { text: '已掌握', cls: 'mastered' };
  const today = localDate();
  if (rec.dueAt && rec.dueAt <= today) return { text: '待复习', cls: 'due' };
  if (rec.reviewCount > 0 && rec.dueAt) return { text: fmtShort(rec.dueAt), cls: 'scheduled' };
  if (rec.addedDate === today) return { text: '今日新词', cls: 'new' };
  if (rec.dueAt === addDays(today, 1)) return { text: '明天复习', cls: 'scheduled' };
  return { text: rec.dueAt ? `${fmtShort(rec.dueAt)}` : '未排期', cls: 'scheduled' };
}

/* ============================ weekly ============================ */

function renderWeekly() {
  const start = startOfWeek(localDate(), state.weekOffset);
  const end = addDays(start, 6);
  const entries = weekWordEntries(start, end);
  const isCurrent = state.weekOffset === 0;

  els.weekRangeLabel.textContent = isCurrent ? '本周' : state.weekOffset === -1 ? '上周' : `${fmtShort(start)} – ${fmtShort(end)}`;
  els.weekSubLabel.textContent = `${start.slice(0, 4)}年 · ${Number(start.slice(5, 7))}月`;
  els.nextWeekBtn.disabled = state.weekOffset >= 0;

  let searches = 0;
  let reviews = 0;
  let activeDays = 0;
  for (let i = 0; i < 7; i += 1) {
    const a = activityOn(addDays(start, i));
    searches += a.searches;
    reviews += a.reviews;
    if (a.searches + a.reviews > 0) activeDays += 1;
  }
  const newCount = allWords().filter((w) => w.addedDate >= start && w.addedDate <= end).length;

  els.weekSearches.textContent = String(searches);
  els.weekNew.textContent = String(newCount);
  els.weekReviews.textContent = String(reviews);
  els.weekActiveDays.textContent = String(activeDays);
  els.digestRange.textContent = `${fmtShort(start)} – ${fmtShort(end)} · 共 ${entries.length} 个词`;

  renderWeekChart(start);
  renderDigestSentence(searches, newCount, reviews, activeDays, entries.length);
  renderDigestTags(entries, newCount, reviews);
  renderDigestDays(entries, start, end);

  els.weeklyEmpty.hidden = entries.length > 0;
  els.digestDays.hidden = entries.length === 0;
  els.reviewWeekBtn.disabled = entries.length === 0;
  els.exportWeekBtn.disabled = entries.length === 0;
  els.copyWeekBtn.disabled = entries.length === 0;
}

function renderWeekChart(start) {
  const values = [];
  let max = 1;
  for (let i = 0; i < 7; i += 1) {
    const date = addDays(start, i);
    const a = activityOn(date);
    values.push({ date, searches: a.searches, reviews: a.reviews, total: a.searches + a.reviews });
    max = Math.max(max, a.searches, a.reviews);
  }
  const today = localDate();
  els.weekChart.innerHTML = values.map((v) => {
    const d = parseLocalDate(v.date);
    const sHeight = v.searches ? Math.max(3, (v.searches / max) * 100) : 0;
    const rHeight = v.reviews ? Math.max(3, (v.reviews / max) * 100) : 0;
    return `
      <div class="bar-col${v.date === today ? ' today' : ''}">
        <div class="bar-total">${v.total || ''}</div>
        <div class="bar-area">
          <div class="bar bar-search" style="height:${sHeight}%" title="${v.date} · 查词 ${v.searches} 次"></div>
          <div class="bar bar-review" style="height:${rHeight}%" title="${v.date} · 复习 ${v.reviews} 次"></div>
        </div>
        <div class="bar-label">${SHORT_WEEKDAYS[d.getDay()]}</div>
      </div>`;
  }).join('');
}

function renderDigestSentence(searches, newCount, reviews, activeDays, wordCount) {
  if (!searches && !wordCount) {
    els.digestSentence.textContent = '这周还没有开始查词。';
    return;
  }
  let sentence = `这周你查了 <strong>${searches}</strong> 次词，收录了 <strong>${newCount}</strong> 个新词，完成 <strong>${reviews}</strong> 次复习。`;
  if (activeDays >= 5) sentence += ' 几乎每天都在碰英语，节奏很稳。';
  else if (activeDays >= 3) sentence += ' 保持这个节奏，记忆会慢慢连成线。';
  else sentence += ' 下周试着多来几次，哪怕只查一个词。';
  els.digestSentence.innerHTML = sentence;
}

function renderDigestTags(entries, newCount, reviews) {
  const counts = new Map();
  for (const item of entries) {
    for (const tag of (item.rec.tags || [])) {
      if (tag === '在线翻译' || tag === '在线词典' || tag === '常用短语') continue;
      counts.set(tag, (counts.get(tag) || 0) + 1);
    }
  }
  const tags = [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 4)
    .map(([tag, count]) => `<span class="digest-tag">${escapeHtml(tag)} · ${count}</span>`);
  if (newCount) tags.unshift(`<span class="digest-tag">新词 · ${newCount}</span>`);
  if (reviews) tags.push(`<span class="digest-tag">复习 · ${reviews}</span>`);
  els.digestTags.innerHTML = tags.join('');
}

function renderDigestDays(entries, start, end) {
  if (!entries.length) {
    els.digestDays.innerHTML = '';
    return;
  }
  const groups = new Map();
  for (const item of entries) {
    if (!groups.has(item.date)) groups.set(item.date, []);
    groups.get(item.date).push(item);
  }
  const dates = [...groups.keys()].sort((a, b) => a < b ? 1 : -1);
  els.digestDays.innerHTML = dates.map((date) => {
    const list = groups.get(date);
    return `
      <div class="digest-day">
        <div class="digest-day-head">
          <span class="digest-date">${fmtShort(date)}</span>
          <span class="digest-weekday">${weekdayOf(date)}</span>
          <span class="digest-day-count">${list.length} 个词</span>
        </div>
        <div class="digest-word-list">
          ${list.map((item) => `
            <button class="digest-word-row" data-key="${escapeHtml(item.rec.key)}">
              <span class="w">${item.isNew ? '<span class="digest-new">新</span> ' : ''}${escapeHtml(item.rec.word)}</span>
              <span class="m">${escapeHtml(briefTranslation(translationFor(item.rec), 80))}</span>
            </button>`).join('')}
        </div>
      </div>`;
  }).join('');
}

/* ============================ exports ============================ */

function buildLibraryMarkdown() {
  const words = allWords().sort((a, b) => a.word.localeCompare(b.word, 'en'));
  const lines = [
    '# 词迹 · 我的词库',
    '',
    `导出时间：${fmtLong(localDate())}`,
    `共 ${words.length} 个词`,
    '',
  ];
  for (const rec of words) {
    const phonetic = prettyPhonetic(rec.phonetic);
    lines.push(`## ${rec.word}`);
    if (phonetic) lines.push(`- 音标：/${phonetic}/`);
    lines.push(`- 释义：${stripDomain(rec.translation || translationFor(rec)) || '暂无'}${!rec.translation && rec.wiktionary ? wikiMarkdownCredit(rec.wiktionary) : ''}`);
    if (rec.definition) lines.push(`- 英文释义：${rec.definition.split('\n')[0]}`);
    if (rec.tags && rec.tags.length) lines.push(`- 标签：${rec.tags.join('、')}`);
    lines.push(`- 查询 ${rec.searchCount} 次 · 收录于 ${rec.addedDate}${rec.mastered ? ' · 已掌握' : rec.dueAt ? ` · 下次复习 ${rec.dueAt}` : ''}`);
    lines.push('');
  }
  return lines.join('\n');
}

function buildWeekMarkdown() {
  const start = startOfWeek(localDate(), state.weekOffset);
  const end = addDays(start, 6);
  const entries = weekWordEntries(start, end);
  let searches = 0;
  let reviews = 0;
  for (let i = 0; i < 7; i += 1) {
    const a = activityOn(addDays(start, i));
    searches += a.searches;
    reviews += a.reviews;
  }
  const newCount = allWords().filter((w) => w.addedDate >= start && w.addedDate <= end).length;
  const lines = [
    `# 词迹 · 词汇汇总（${fmtShort(start)} – ${fmtShort(end)}）`,
    '',
    `- 查词：${searches} 次`,
    `- 新收录：${newCount} 个`,
    `- 复习：${reviews} 次`,
    `- 本周词数：${entries.length} 个`,
    '',
  ];
  const groups = new Map();
  for (const item of entries) {
    if (!groups.has(item.date)) groups.set(item.date, []);
    groups.get(item.date).push(item);
  }
  for (const date of [...groups.keys()].sort((a, b) => a < b ? 1 : -1)) {
    lines.push(`## ${fmtShort(date)} ${weekdayOf(date)}`);
    for (const item of groups.get(date)) {
      const phonetic = prettyPhonetic(item.rec.phonetic);
      const rec = item.rec;
      lines.push(`- **${rec.word}**${phonetic ? ` /${phonetic}/` : ''} — ${stripDomain(rec.translation || translationFor(rec)) || '暂无释义'}${!rec.translation && rec.wiktionary ? wikiMarkdownCredit(rec.wiktionary) : ''}`);
    }
    lines.push('');
  }
  return lines.join('\n');
}

function wikiMarkdownCredit(meaning) {
  return `（节选自[中文维基词典](${wiktionaryUrl(meaning)})，[CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)）`;
}

async function exportLibrary() {
  if (!allWords().length) {
    toast('词库还是空的，先查几个词吧');
    return;
  }
  try {
    const result = await window.api.exportText({
      defaultName: `词迹-词库-${localDate()}.md`,
      content: buildLibraryMarkdown(),
    });
    if (!result.canceled) toast('词库已导出');
  } catch {
    toast('导出失败');
  }
}

async function exportWeek() {
  const start = startOfWeek(localDate(), state.weekOffset);
  const entries = weekWordEntries(start, addDays(start, 6));
  if (!entries.length) {
    toast('这一周还没有可导出的词');
    return;
  }
  try {
    const result = await window.api.exportText({
      defaultName: `词迹-汇总-${start}.md`,
      content: buildWeekMarkdown(),
    });
    if (!result.canceled) toast('本周汇总已导出');
  } catch {
    toast('导出失败');
  }
}

async function copyWeek() {
  const start = startOfWeek(localDate(), state.weekOffset);
  const entries = weekWordEntries(start, addDays(start, 6));
  if (!entries.length) {
    toast('这一周还没有可复制的词');
    return;
  }
  const text = buildWeekMarkdown();
  try {
    await navigator.clipboard.writeText(text);
    toast('汇总已复制到剪贴板');
  } catch {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
      toast('汇总已复制到剪贴板');
    } catch {
      toast('复制失败');
    }
    ta.remove();
  }
}

/* ============================ settings / data ============================ */

async function authorizeGitHub() {
  const button = $('#githubAuthBtn');
  if (button.disabled) return;
  const status = $('#githubAuthStatus');
  const cancel = $('#githubAuthCancelBtn');
  button.disabled = true;
  cancel.hidden = false;
  status.textContent = '正在向 GitHub 请求验证码…';
  try {
    const result = await window.api.authorizeGitHub();
    if (result.cancelled) {
      status.textContent = '已取消等待授权。';
      return;
    }
    status.textContent = `已授权 @${result.login}。关闭设置后可点「检查同步」。`;
    toast('GitHub 授权成功');
  } catch (error) {
    status.textContent = String(error.message || error).replace(/^Error invoking remote method .*?: Error: /, '');
  } finally {
    $('#githubDevice').hidden = true;
    $('#githubDeviceCode').textContent = '';
    cancel.hidden = true;
    button.disabled = false;
  }
}

async function syncWordTrail() {
  const button = $('#syncBtn');
  if (button.disabled) return;
  button.disabled = true;
  button.textContent = '检查中…';
  button.title = '正在检查当前账号的 GitHub 私有仓库';
  const previous = state.data;
  const snapshot = JSON.stringify(previous);
  try {
    await state.saveChain;
    const result = await window.api.syncWords(JSON.parse(snapshot));
    if (result.reauthorize) {
      button.textContent = '检查同步';
      button.title = result.message;
      openSettings();
      $('#githubAuthStatus').textContent = result.message;
      $('#githubAuthBtn').focus();
      return;
    }
    if (result.base) {
      if (JSON.stringify(state.data) !== snapshot) throw new Error('同步期间本机数据有变化，请再点一次同步。');
      const incoming = result.data && normalizeData({ ...previous, ...result.data });
      const updated = incoming || { ...previous };
      updated.wordTrailGitHubSync = result.base;
      state.data = updated;
      try {
        const saving = window.api.saveData(updated, true);
        state.saveChain = saving.catch(() => {});
        updated.wordTrailGitHubSync = await saving;
      } catch (err) {
        if (state.data === updated) state.data = previous;
        throw err;
      }
      if (incoming) {
        stopSpeech();
        state.review = freshReviewState();
        state.currentWord = null;
        resetSearchView();
        renderAll();
      }
    }
    const summary = [result.message, result.notice].filter(Boolean).join('\n');
    button.textContent = result.verified ? '√ 已同步' : '检查同步';
    button.title = summary;
    toast(summary);
  } catch (err) {
    const reason = String(err.message || err).replace(/^Error invoking remote method .*?: Error: /, '');
    button.textContent = '重试同步';
    button.title = reason;
    toast(reason);
  } finally { button.disabled = false; }
}

function openSettings() {
  closeSuggestions();
  els.dailyLimitSelect.value = String(state.data.settings.dailyLimit || 30);
  els.notifyToggle.checked = state.data.settings.notify !== false;
  els.autoSpeakToggle.checked = state.data.settings.autoSpeak === true;
  els.reviewAutoSpeakToggle.checked = state.data.settings.reviewAutoSpeak;
  els.settingsModal.hidden = false;
}

function closeSettings() {
  els.settingsModal.hidden = true;
}

async function backupData() {
  try {
    const payload = {
      app: 'WordTrail',
      version: 1,
      exportedAt: new Date().toISOString(),
      data: state.data,
    };
    const result = await window.api.exportText({
      defaultName: `词迹-备份-${localDate()}.json`,
      content: JSON.stringify(payload, null, 2),
    });
    if (!result.canceled) toast('备份已保存');
  } catch {
    toast('备份失败');
  }
}

async function importBackup() {
  try {
    const result = await window.api.importBackup();
    if (result.canceled) return;
    const incoming = result.data && result.data.data ? result.data.data : result.data;
    if (!incoming || typeof incoming !== 'object' || !incoming.words) {
      toast('备份内容不完整');
      return;
    }
    const count = Object.keys(incoming.words).length;
    if (!window.confirm(`导入备份将覆盖当前词库（${allWords().length} 个词），恢复为 ${count} 个词。确定继续？`)) return;
    const { wordTrailSync, wordTrailGitHubSync } = state.data;
    state.data = normalizeData(incoming);
    Object.assign(state.data, { wordTrailSync, wordTrailGitHubSync });
    persist();
    closeSettings();
    resetSearchView();
    renderAll();
    toast('备份已恢复');
  } catch (err) {
    toast(err && err.message ? err.message : '导入失败');
  }
}

function clearAllData() {
  if (!allWords().length && !state.data.reviews.length) {
    toast('当前没有可清空的数据');
    return;
  }
  if (!window.confirm('确定清空所有词库、复习记录和设置吗？此操作无法恢复。')) return;
  const { wordTrailSync, wordTrailGitHubSync } = state.data;
  state.data = defaultData();
  Object.assign(state.data, { wordTrailSync, wordTrailGitHubSync });
  state.review = freshReviewState();
  state.currentWord = null;
  persist();
  closeSettings();
  resetSearchView();
  renderAll();
  toast('所有数据已清空');
}

/* ============================ notifications ============================ */

async function maybeNotify() {
  if (!state.data.settings.notify) return;
  const today = localDate();
  if (state.data.lastNotifyDate === today) return;

  const due = dueWords().length;
  if (due > 0) {
    state.data.lastNotifyDate = today;
    persist();
    try {
      await window.api.notify({
        title: '词迹 · 今日复习',
        body: `有 ${due} 个词等待复习，花几分钟回顾一下。`,
      });
    } catch {}
    return;
  }

  if (new Date().getDay() === 1) {
    const start = startOfWeek(today, -1);
    const entries = weekWordEntries(start, addDays(start, 6));
    if (entries.length) {
      state.data.lastNotifyDate = today;
      persist();
      try {
        await window.api.notify({
          title: '词迹 · 上周词汇汇总',
          body: `上周你查了 ${entries.length} 个词，花几分钟回顾一下。`,
        });
      } catch {}
    }
  }
}

/* ============================ global keys / toast ============================ */

function onGlobalKeydown(event) {
  if (event.defaultPrevented) return;
  const tag = document.activeElement && document.activeElement.tagName;
  const typing = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';

  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
    event.preventDefault();
    switchView('search');
    els.searchInput.focus();
    els.searchInput.select();
    return;
  }

  if (event.key === 'Escape') {
    if (!els.settingsModal.hidden) {
      closeSettings();
      return;
    }
    if (!els.suggestPanel.hidden) {
      closeSuggestions();
      return;
    }
    if (state.currentView === 'search' && state.currentWord) {
      resetSearchView();
      return;
    }
  }

  if (state.currentView === 'review' && state.review.active && els.settingsModal.hidden && !typing && !event.isComposing) {
    if (event.key.toLowerCase() === 'e' && !event.ctrlKey && !event.metaKey && !event.altKey
        && !els.exampleHintBtn.hidden && !els.exampleHintBtn.disabled) {
      event.preventDefault();
      if (!event.repeat) revealExampleHint();
      return;
    }
    if (event.code === 'Space' && !state.review.revealed && document.activeElement !== els.exampleHintBtn) {
      event.preventDefault();
      revealAnswer();
      return;
    }
    if (state.review.revealed && ['1', '2', '3'].includes(event.key)) {
      event.preventDefault();
      gradeReview(event.key === '1' ? 'forgot' : event.key === '2' ? 'hard' : 'good');
    }
  }
}

function toast(message) {
  if (!message) return;
  window.clearTimeout(state.toastTimer);
  els.toast.textContent = message;
  els.toast.hidden = false;
  requestAnimationFrame(() => els.toast.classList.add('show'));
  state.toastTimer = window.setTimeout(() => {
    els.toast.classList.remove('show');
    window.setTimeout(() => { els.toast.hidden = true; }, 220);
  }, 2200);
}
