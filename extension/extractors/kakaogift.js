// 카카오 선물하기(gift.kakao.com) 리뷰 추출 (북마클릿 KakaogiftV2와 같은 API)
window.__ssbonExtract = async (opts) => {
  const U = window.__ssbonUtil;
  const m = location.pathname.match(/\/product\/(\d+)/);
  if (!m) throw new Error('카카오 선물하기 상품 페이지가 아니에요. (gift.kakao.com/product/...)');
  const pid = m[1];
  const productName = document.title.replace(/\s*[-|:]\s*(카카오|선물하기|Kakao).*$/i, '').trim();
  const sort = opts.sort === 'best' ? 'SCORE' : 'LATEST';
  const target = opts.limit > 0 ? opts.limit : 0;
  const since = opts.sort === 'best' ? '' : (opts.since || '');
  const size = 20, maxLoops = target > 0 ? Math.ceil(target / size) + 5 : 3000;
  const ymd = (raw) => { raw = String(raw || ''); return /^\d{8}/.test(raw) ? raw.slice(0, 4) + '-' + raw.slice(4, 6) + '-' + raw.slice(6, 8) : U.ymd(raw); };
  const all = [], seen = new Set();
  let last = '', total = 0, warning = '';
  const getPage = async (url) => {
    let e1 = '';
    for (let t = 0; t < 5; t++) {
      try {
        const r = await fetch(url, { credentials: 'include' });
        if (r.ok) return { j: await r.json() };
        e1 = 'HTTP ' + r.status;
        if (r.status !== 429 && r.status < 500) return { err: e1 };
      } catch (e) { e1 = e.message || '네트워크 오류'; }
      U.report('카카오가 잠시 막았어요 · ' + (t + 1) + '번째 다시 시도 (' + e1 + ')', undefined, all.length);
      await U.sleep(1500 * Math.pow(2, t));
    }
    return { err: e1 };
  };
  for (let i = 0; i < maxLoops; i++) {
    const url = '/a/product-detail/v3/review/products/' + pid + '?size=' + size + '&sortProperty=' + sort + (last ? '&lastReviewId=' + encodeURIComponent(last) : '') + '&uncache=' + Date.now();
    const res = await getPage(url);
    if (!res.j) {
      if (!all.length) throw new Error('카카오 선물하기 리뷰를 불러오지 못했어요 (' + res.err + ')' + (/HTTP 40[13]/.test(res.err) ? ' — 카카오 계정에 로그인했는지 확인해 주세요.' : ''));
      warning = (i + 1) + '페이지에서 카카오가 응답하지 않아 멈췄어요 (' + res.err + '). ';
      break;
    }
    const L = (res.j && res.j.reviewList) || {};
    if (!total) total = +(L.totalCount || 0) || 0;
    const rv = L.contents || [];
    if (!rv.length) break;
    let added = 0, old = false;
    for (const it of rv) {
      if (target > 0 && all.length >= target) break;
      const date = ymd(it.displayStateInfo && it.displayStateInfo.displayedAt);
      if (since && date && date < since) { old = true; break; }
      const rid = String(it.id != null ? it.id : '');
      const k = rid || [date, it.writer && it.writer.nickname, String(it.content || '').slice(0, 40)].join('|');
      if (seen.has(k)) continue;
      seen.add(k);
      added++;
      all.push({
        date,
        rating: it.product && it.product.rating != null ? it.product.rating : '',
        rid,
        author: (it.writer && it.writer.nickname) || '익명',
        option: (it.product && it.product.option) || '',
        title: '',
        content: U.oneLine(it.content).replace(/[<>]/g, ''),
        note: it.isTrial ? '체험단' : '',
      });
    }
    U.report((i + 1) + '페이지 · 누적 ' + all.length + '건' + (total ? ' / 전체 ' + total.toLocaleString('ko-KR') + '건' : '') + ((s) => (s ? ' (' + s.slice(3) + ')' : ''))((U.eta ? U.eta(all.length, target || total) : '')), U.pct(all.length, target || total, i + 1, target > 0 ? maxLoops : 50), all.length);
    if (old || (target > 0 && all.length >= target) || !added) break;
    last = rv[rv.length - 1].id || '';
    if (!last) break;
    await U.sleep(150);
  }
  if (!warning && total && !since && !(target > 0) && all.length < total * 0.97) warning = '카카오 표시 ' + total.toLocaleString('ko-KR') + '건 중 ' + all.length.toLocaleString('ko-KR') + '건만 받았어요. ';
  if (warning) warning += '잠시 뒤 판매페이지 설정의 [처음부터 다시 가져오기]를 누르면 빠진 리뷰만 더해요.';
  return { productName, rows: all, warning };
};
