// 판매페이지 탭(확장 영역): 추출 코드가 보낸 진행률을 확장 백그라운드로 전달
(() => {
  if (window.__ssbonRelay) return;
  window.__ssbonRelay = true;
  window.addEventListener('message', (e) => {
    if (e.source !== window || !e.data || e.data.__ssbonProg !== 1) return;
    const d = e.data;
    try {
      chrome.runtime.sendMessage({ type: 'progress', text: d.text, pct: d.pct, count: d.count, focus: !!d.focus });
    } catch (err) {}
  });
})();
