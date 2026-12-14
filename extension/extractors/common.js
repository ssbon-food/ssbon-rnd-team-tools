// 순수본 리뷰 수집기 — 판매페이지(MAIN world)에서 쓰는 공용 도구
(() => {
  const U = (window.__ssbonUtil = {});
  // 진행률 → relay.js(확장) → 업무도구 화면
  U.report = (text, pct, count) => {
    try { window.postMessage({ __ssbonProg: 1, text, pct, count }, '*'); } catch (e) {}
  };
  // 탭을 앞으로 꺼내 달라는 요청(네이버 리뷰 영역이 화면에 보여야 할 때)
  U.needFocus = () => {
    try { window.postMessage({ __ssbonProg: 1, focus: true }, '*'); } catch (e) {}
  };
  U.sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  U.ymd = (v) => {
    if (!v) return '';
    const d = new Date(v);
    if (isNaN(d)) return String(v).slice(0, 10);
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  };
  U.oneLine = (s) => String(s || '').replace(/\n/g, ' ');
  // 같은 리뷰(날짜·작성자·본문 앞부분) 중복 제거
  U.dedupe = (all) => {
    const seen = new Set();
    return all.filter((r) => {
      const k = [r.date, r.author, String(r.content || '').slice(0, 60)].join('|');
      if (seen.has(k)) return false;
      seen.add(k);
      return true;
    });
  };
  U.pct = (n, target, page, maxPage) =>
    target > 0 ? Math.min(100, Math.round((n / target) * 100)) : Math.min(95, Math.round((page / Math.max(1, maxPage)) * 100));
})();
