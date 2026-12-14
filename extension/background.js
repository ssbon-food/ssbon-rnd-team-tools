// 순수본 리뷰 수집기 — 백그라운드
// 업무도구(리뷰 수집함)에서 판매페이지 주소를 받으면: 뒤쪽 탭으로 열기 → 추출 코드 실행 → 결과를 업무도구로 돌려보냄
const EXTRACTORS = {
  kurly: 'extractors/kurly.js',
  coupang: 'extractors/coupang.js',
  naver: 'extractors/naver.js',
};

// 지원하는 판매페이지 주소만 열어요 (그 밖의 주소는 거절)
function parseUrl(raw) {
  let u;
  try { u = new URL(String(raw || '').trim()); } catch (e) { return null; }
  if (!/^https?:$/.test(u.protocol)) return null;
  const host = u.hostname.replace(/^www\./, '');
  let m;
  if (host === 'kurly.com' && (m = u.pathname.match(/^\/goods\/(\d+)/)))
    return { key: 'kurly', channel: '컬리', id: m[1], url: 'https://www.kurly.com/goods/' + m[1] };
  if ((host === 'coupang.com' || host === 'm.coupang.com') && (m = u.pathname.match(/^\/(?:vp|vm)\/products\/(\d+)/)))
    return { key: 'coupang', channel: '쿠팡', id: m[1], url: 'https://www.coupang.com/vp/products/' + m[1] };
  if ((m = host.match(/^(?:m\.)?(smartstore|brand)\.naver\.com$/))) {
    const p = u.pathname.match(/^\/([^/]+)\/products\/(\d+)/);
    if (p) return { key: 'naver', channel: '네이버', id: p[2], url: 'https://' + m[1] + '.naver.com/' + p[1] + '/products/' + p[2] };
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
async function injectExtractor(tabId, key) {
  if (userScriptsOn()) {
    try {
      const [c1, c2] = await Promise.all([fetchCode('extractors/common.js'), fetchCode(EXTRACTORS[key])]);
      await chrome.userScripts.execute({ target: { tabId }, world: 'MAIN', js: [{ code: c1 }, { code: c2 }] });
      return 'remote';
    } catch (e) { console.warn('최신 추출 코드 실행 실패 — 내장 코드 사용', e); }
  }
  await chrome.scripting.executeScript({ target: { tabId }, world: 'MAIN', files: ['extractors/common.js', EXTRACTORS[key]] });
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
    await sleep(info.key === 'naver' ? 2500 : 1000);
    const target = { tabId: tab.id };
    await chrome.scripting.executeScript({ target, files: ['relay.js'] });
    job.codeFrom = await injectExtractor(tab.id, info.key);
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

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (!msg || !msg.type) return;
  if (msg.type === 'status') { sendResponse({ version: chrome.runtime.getManifest().version, auto: userScriptsOn() }); return; }
  if (msg.type === 'extract') {
    const info = parseUrl(msg.url);
    if (!info) { sendResponse({ error: '지원하지 않는 주소예요. 컬리·쿠팡·네이버(스마트스토어·브랜드스토어) 상품 페이지 주소를 넣어 주세요.' }); return; }
    if (!sender.tab) { sendResponse({ error: '업무도구 페이지에서만 쓸 수 있어요.' }); return; }
    const limit = Math.max(0, parseInt(msg.limit, 10) || 0);
    const since = /^\d{4}-\d{2}-\d{2}$/.test(msg.since || '') ? msg.since : '';
    queue.push({ reqId: msg.reqId, info, sort: msg.sort === 'best' ? 'best' : 'recent', limit, since, pageTab: sender.tab.id });
    if (running || queue.length > 1) toPage(queue[queue.length - 1], { type: 'progress', text: '앞의 추출이 끝나면 시작해요...', pct: 0, count: 0 });
    sendResponse({ ok: true, channel: info.channel, url: info.url });
    pump();
    return;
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
