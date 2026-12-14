// 네이버 상품 페이지가 스스로 보내는 리뷰 요청(query-pages)의 형식을 기억해 둬요.
// (북마클릿 NaverV2의 요청 후킹과 같은 방식 — 페이지 동작은 바꾸지 않아요)
(() => {
  if (window.__nvHooked) return;
  window.__nvHooked = true;
  window.__nvCap = window.__nvCap || null;
  const hit = (u, b, hd) => {
    if (u && u.includes('query-pages') && b) {
      try {
        const p = JSON.parse(b);
        if (p.originProductNos || p.originProductNo) window.__nvCap = { url: u, payload: p, headers: hd || null };
      } catch (e) {}
    }
  };
  const of = window.fetch;
  window.fetch = function (...a) {
    const u = typeof a[0] === 'string' ? a[0] : (a[0] && a[0].url) || '';
    if (a[1] && a[1].body) {
      let hd = null;
      try {
        const H = a[1].headers;
        if (H) {
          hd = {};
          if (H.forEach && typeof H.get === 'function') H.forEach((v, k) => { hd[k] = v; });
          else Object.assign(hd, H);
        }
      } catch (e) {}
      hit(u, a[1].body, hd);
    }
    return of.apply(this, a);
  };
  const ox = XMLHttpRequest.prototype.open, os = XMLHttpRequest.prototype.send;
  XMLHttpRequest.prototype.open = function (m, u) { this._u = u; return ox.apply(this, arguments); };
  XMLHttpRequest.prototype.send = function (b) { if (b) hit(this._u || '', b); return os.apply(this, arguments); };
})();
