// 업무도구 페이지 ↔ 확장 백그라운드 연결 (업무도구 사이트에서만 실행)
(() => {
  const VERSION = chrome.runtime.getManifest().version;
  const mark = () => { try { document.documentElement.dataset.ssbonExt = VERSION; } catch (e) {} };
  mark();
  document.addEventListener('DOMContentLoaded', mark);
  const toPage = (msg) => window.postMessage(Object.assign({ __ssbonExt: 1 }, msg), location.origin);

  // 페이지 → 확장
  window.addEventListener('message', (e) => {
    if (e.source !== window || e.origin !== location.origin) return;
    const d = e.data;
    if (!d || d.__ssbonPage !== 1) return;
    if (d.type === 'ping') { toPage({ type: 'pong', version: VERSION, reqId: d.reqId }); return; }
    if (d.type === 'extract') {
      chrome.runtime.sendMessage(
        { type: 'extract', reqId: d.reqId, url: d.url, sort: d.sort, limit: d.limit, since: d.since },
        (res) => {
          if (chrome.runtime.lastError) toPage({ type: 'error', reqId: d.reqId, error: '확장 프로그램과 연결하지 못했어요: ' + chrome.runtime.lastError.message });
          else if (res && res.error) toPage({ type: 'error', reqId: d.reqId, error: res.error });
        }
      );
    }
    if (d.type === 'cancel') chrome.runtime.sendMessage({ type: 'cancel', reqId: d.reqId });
  });

  // 확장 → 페이지 (진행률·결과)
  chrome.runtime.onMessage.addListener((msg) => {
    if (msg && msg.__toPage) toPage(msg.payload);
  });
  toPage({ type: 'ready', version: VERSION });
})();
