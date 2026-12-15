// 순수본 리뷰 수집기 — 백그라운드
// 업무도구(리뷰 수집함)에서 판매페이지 주소를 받으면: 뒤쪽 탭으로 열기 → 추출 코드 실행 → 결과를 업무도구로 돌려보냄
// 지원하는 판매페이지 목록 — 업무도구 사이트의 extension/channels.json을 받아 써요(새 채널을 다시 설치 없이 추가).
// 받지 못하면 아래 내장 목록. host·path는 정규식, url의 $h1·$1은 host·path 괄호 부분.
const BUNDLED_CHANNELS = [
  { key: 'kurly', channel: '컬리', host: '^(?:www\\.)?kurly\\.com$', path: '^/goods/(\\d+)', url: 'https://www.kurly.com/goods/$1', file: 'extractors/kurly.js', wait: 1000 },
  { key: 'coupang', channel: '쿠팡', host: '^(?:www\\.|m\\.)?coupang\\.com$', path: '^/(?:vp|vm)/products/(\\d+)', url: 'https://www.coupang.com/vp/products/$1', file: 'extractors/coupang.js', wait: 1000 },
  { key: 'naver', channel: '네이버', host: '^(?:m\\.)?(smartstore|brand)\\.naver\\.com$', path: '^/([^/]+)/products/(\\d+)', url: 'https://$h1.naver.com/$1/products/$2', file: 'extractors/naver.js', wait: 2500 },
  { key: 'kakaotalkdeal', channel: '카카오톡딜', host: '^(?:m\\.)?store\\.kakao\\.com$', path: '^/([^/]+)/products/(\\d+)', url: 'https://store.kakao.com/$1/products/$2', file: 'extractors/kakaotalkdeal.js', wait: 1500 },
  { key: 'kakaogift', channel: '카카오선물하기', host: '^gift\\.kakao\\.com$', path: '^/product/(\\d+)', url: 'https://gift.kakao.com/product/$1', file: 'extractors/kakaogift.js', wait: 1500 },
];
let CHANNELS = BUNDLED_CHANNELS, chAt = 0;
async function loadChannels() {
  if (Date.now() - chAt < 10 * 60 * 1000) return CHANNELS;
  chAt = Date.now();
  try {
    const j = JSON.parse(await fetchCode('channels.json'));
    if (j && Array.isArray(j.channels) && j.channels.length) CHANNELS = j.channels;
  } catch (e) { console.warn('채널 목록을 받지 못했어요 — 내장 목록 사용', e); }
  return CHANNELS;
}
const chNames = () => CHANNELS.map((c) => c.channel).filter((v, i, a) => a.indexOf(v) === i).join('·');

// 지원하는 판매페이지 주소만 열어요 (그 밖의 주소는 거절)
function parseUrl(raw) {
  let u;
  try { u = new URL(String(raw || '').trim()); } catch (e) { return null; }
  if (!/^https?:$/.test(u.protocol)) return null;
  for (const c of CHANNELS) {
    try {
      const hm = u.hostname.match(new RegExp(c.host, 'i'));
      if (!hm) continue;
      const pm = u.pathname.match(new RegExp(c.path));
      if (!pm) continue;
      const url = c.url.replace(/\$h(\d)/g, (_, i) => hm[+i] || '').replace(/\$(\d)/g, (_, i) => pm[+i] || '');
      return { key: c.key, channel: c.channel, file: c.file, wait: c.wait || 1000, id: pm[pm.length - 1], url };
    } catch (e) {}
  }
  return null;
}

// ===== 추출 코드 자동 업데이트 =====
// '사용자 스크립트 허용'이 켜져 있으면 업무도구 사이트에서 최신 추출 코드를 받아 실행해요.
// (꺼져 있거나 받지 못하면 확장 프로그램에 들어 있는 코드로 실행)
const CODE_BASE = 'https://ssbon-food.github.io/ssbon-rnd-team-tools/extension/';
function userScriptsOn() {
  try { return !!(chrome.userScripts && typeof chrome.userScripts.execute === 'function'); } catch (e) { return false; }
}
async function fetchCode(path) {
  const r = await fetch(CODE_BASE + path + '?t=' + Date.now(), { cache: 'no-store' });
  if (!r.ok) throw new Error('HTTP ' + r.status);
  return r.text();
}
async function injectExtractor(tabId, info) {
  if (userScriptsOn()) {
    try {
      const [c1, c2] = await Promise.all([fetchCode('extractors/common.js'), fetchCode(info.file)]);
      await chrome.userScripts.execute({ target: { tabId }, world: 'MAIN', js: [{ code: c1 }, { code: c2 }] });
      return 'remote';
    } catch (e) { console.warn('최신 추출 코드 실행 실패 — 내장 코드 사용', e); }
  }
  try {
    await chrome.scripting.executeScript({ target: { tabId }, world: 'MAIN', files: ['extractors/common.js', info.file] });
  } catch (e) {
    if (/Could not load file|not found/i.test(String(e && e.message))) throw new Error(info.channel + ' 추출 코드가 이 버전의 리뷰 수집기에 없어요. 리뷰 수집기의 자동 업데이트를 켜거나 새 버전으로 업데이트해 주세요.');
    if (/Cannot access|permission/i.test(String(e && e.message))) throw new Error(info.channel + ' 사이트 권한이 없어요. 리뷰 수집기를 새 버전으로 업데이트해 주세요.');
    throw e;
  }
  return 'bundled';
}

const queue = [];
let running = null;

function toPage(job, payload) {
  if (!job || job.pageTab == null) return;
  chrome.tabs.sendMessage(job.pageTab, { __toPage: true, payload: Object.assign({ reqId: job.reqId }, payload) }).catch(() => {});
}

function waitLoaded(tabId, ms) {
  return new Promise((resolve) => {
    let done = false;
    const finish = () => { if (done) return; done = true; chrome.tabs.onUpdated.removeListener(onUpd); clearTimeout(t); resolve(); };
    const onUpd = (id, info) => { if (id === tabId && info.status === 'complete') finish(); };
    const t = setTimeout(finish, ms);
    chrome.tabs.onUpdated.addListener(onUpd);
    chrome.tabs.get(tabId).then((tab) => { if (tab && tab.status === 'complete') finish(); }).catch(finish);
  });
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function runJob(job) {
  const { info } = job;
  toPage(job, { type: 'progress', text: info.channel + ' 판매페이지 여는 중...', pct: 0, count: 0 });
  let tab;
  try {
    tab = await chrome.tabs.create({ url: info.url, active: false });
    job.shopTab = tab.id;
    await waitLoaded(tab.id, 60000);
    if (job.cancelled) throw new Error('취소했어요.');
    await sleep(info.wait || 1000);
    const target = { tabId: tab.id };
    await chrome.scripting.executeScript({ target, files: ['relay.js'] });
    job.codeFrom = await injectExtractor(tab.id, info);
    toPage(job, { type: 'progress', text: info.channel + ' 리뷰 가져오는 중...', pct: 0, count: 0 });
    const [res] = await chrome.scripting.executeScript({
      target,
      world: 'MAIN',
      func: async (o) => {
        try {
          if (typeof window.__ssbonExtract !== 'function') return { ok: false, error: '추출 코드를 불러오지 못했어요.' };
          const x = await window.__ssbonExtract(o);
          return { ok: true, productName: x.productName, rows: x.rows, warning: x.warning || '' };
        } catch (e) {
          return { ok: false, error: String((e && e.message) || e) };
        }
      },
      args: [{ sort: job.sort, limit: job.limit, since: job.since }],
    });
    const r = res && res.result;
    if (!r) throw new Error(job.cancelled ? '취소했어요.' : '판매페이지 탭이 닫혀서 멈췄어요.');
    if (!r.ok) throw new Error(r.error || '알 수 없는 오류');
    toPage(job, { type: 'done', channel: info.channel, url: info.url, productName: r.productName || '', rows: r.rows || [], warning: r.warning || '' });
  } catch (e) {
    toPage(job, { type: 'error', error: job.cancelled ? '취소했어요.' : String((e && e.message) || e) });
  } finally {
    if (tab) chrome.tabs.remove(tab.id).catch(() => {});
    if (job.focused) chrome.tabs.update(job.pageTab, { active: true }).catch(() => {});
  }
}

async function pump() {
  if (running) return;
  while (queue.length) {
    running = queue.shift();
    await runJob(running);
    running = null;
  }
}

function startExtract(msg, sender, sendResponse) {
    const info = parseUrl(msg.url);
    if (!info) { sendResponse({ error: '지원하지 않는 주소예요. ' + chNames() + ' 상품 페이지 주소를 넣어 주세요.' }); return; }
    if (!sender.tab) { sendResponse({ error: '업무도구 페이지에서만 쓸 수 있어요.' }); return; }
    const limit = Math.max(0, parseInt(msg.limit, 10) || 0);
    const since = /^\d{4}-\d{2}-\d{2}$/.test(msg.since || '') ? msg.since : '';
    queue.push({ reqId: msg.reqId, info, sort: msg.sort === 'best' ? 'best' : 'recent', limit, since, pageTab: sender.tab.id });
    if (running || queue.length > 1) toPage(queue[queue.length - 1], { type: 'progress', text: '앞의 추출이 끝나면 시작해요...', pct: 0, count: 0 });
    sendResponse({ ok: true, channel: info.channel, url: info.url });
    pump();
}

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (!msg || !msg.type) return;
  if (msg.type === 'status') { sendResponse({ version: chrome.runtime.getManifest().version, auto: userScriptsOn() }); loadChannels(); return; }
  if (msg.type === 'extract') {
    loadChannels().then(() => startExtract(msg, sender, sendResponse));
    return true;
  }
  if (msg.type === 'progress') {
    if (running && sender.tab && sender.tab.id === running.shopTab) {
      if (msg.focus) {
        running.focused = true;
        chrome.tabs.update(running.shopTab, { active: true }).catch(() => {});
        toPage(running, { type: 'progress', text: '네이버 리뷰 영역을 여는 중이에요 — 탭이 잠깐 앞으로 나와요', pct: 0, count: 0 });
      } else {
        toPage(running, { type: 'progress', text: msg.text, pct: msg.pct, count: msg.count });
      }
    }
    return;
  }
  if (msg.type === 'cancel') {
    if (running && running.reqId === msg.reqId) {
      running.cancelled = true;
      if (running.shopTab != null) chrome.tabs.remove(running.shopTab).catch(() => {});
    } else {
      const i = queue.findIndex((j) => j.reqId === msg.reqId);
      if (i >= 0) { const [j] = queue.splice(i, 1); toPage(j, { type: 'error', error: '취소했어요.' }); }
    }
  }
});
