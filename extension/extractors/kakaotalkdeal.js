// 카카오톡딜(카카오 쇼핑 store.kakao.com) 리뷰 추출 (북마클릿 KakaotalkdealV2와 같은 API)
window.__ssbonExtract = async (opts) => {
  const U = window.__ssbonUtil;
  const m = location.href.match(/store\.kakao\.com\/([^\/?#]+)\/products\/(\d+)/) || location.href.match(/\/a\/f-m\/([^\/]+)\/products\/(\d+)/);
  if (!m) throw new Error('카카오톡딜 상품 페이지가 아니에요. (store.kakao.com/.../products/...)');
  const store = m[1], pid = m[2];
  const productName = document.title.replace(/\s*[-|:]\s*(카카오|톡딜|톡스토어|Kakao).*$/i, '').trim();
  const sort = opts.sort === 'best' ? 'RECOMMENDATION_SCORE' : 'CREATED_AT_LATEST';
  const target = opts.limit > 0 ? opts.limit : 0;
  const since = opts.sort === 'best' ? '' : (opts.since || '');
  const size = 10, maxPage = target > 0 ? Math.ceil(target / size) + 2 : 3000;
  const ymd = (raw) => { raw = String(raw || ''); return /^\d{8}/.test(raw) ? raw.slice(0, 4) + '-' + raw.slice(4, 6) + '-' + raw.slice(6, 8) : U.ymd(raw); };
  const all = [], seen = new Set();
  let total = 0, warning = '';
  const getPage = async (url) => {
    let last = '';
    for (let t = 0; t < 5; t++) {
      try {
        const r = await fetch(url, { credentials: 'include' });
        if (r.ok) return { j: await r.json() };
        last = 'HTTP ' + r.status;
        if (r.status !== 429 && r.status < 500) return { err: last };
      } catch (e) { last = e.message || '네트워크 오류'; }
      U.report('카카오가 잠시 막았어요 · ' + (t + 1) + '번째 다시 시도 (' + last + ')', undefined, all.length);
      await U.sleep(1500 * Math.pow(2, t));
    }
    return { err: last };
  };
  for (let i = 0; i < maxPage; i++) {
    const url = 'https://store.kakao.com/a/f-m/' + store + '/products/' + pid + '/reviews?page=' + i + '&productDetailReviewFilter=ALL&productDetailReviewSort=' + sort + '&size=' + size + '&mask=false';
    const res = await getPage(url);
    if (!res.j) {
      if (!all.length) throw new Error('카카오톡딜 리뷰를 불러오지 못했어요 (' + res.err + ')');
      warning = (i + 1) + '페이지에서 카카오가 응답하지 않아 멈췄어요 (' + res.err + '). ';
      break;
    }
    const d = (res.j && res.j.data) || {};
    if (!total) total = +(d.totalElements || d.totalCount || d.total || 0) || 0;
    const rv = d.contents || [];
    if (!rv.length) break;
    let old = false;
    for (const it of rv) {
      if (target > 0 && all.length >= target) break;
      const date = ymd(it.createdAt);
      if (since && date && date < since) { old = true; break; }
      const rid = String(it.id != null ? it.id : it.reviewId != null ? it.reviewId : '');
      const k = rid || [date, it.writer && it.writer.displayName, String(it.content || '').slice(0, 40)].join('|');
      if (seen.has(k)) continue;
      seen.add(k);
      all.push({
        date,
        rating: it.ratingView && it.ratingView.productStarRating != null ? it.ratingView.productStarRating : '',
        rid,
        author: (it.writer && it.writer.displayName) || '익명',
        option: it.optionText || '',
        title: '',
        content: U.oneLine(it.content),
        note: /체험단/.test(String(it.content || '')) ? '체험단' : '',
      });
    }
    U.report((i + 1) + '페이지 · 누적 ' + all.length + '건' + (total ? ' / 전체 ' + total.toLocaleString('ko-KR') + '건' : ''), U.pct(all.length, target || total, i + 1, target > 0 ? maxPage : 50), all.length);
    if (old || (target > 0 && all.length >= target) || d.last === true) break;
    await U.sleep(120);
  }
  if (warning) warning += (total ? '전체 ' + total.toLocaleString('ko-KR') + '건 중 ' : '') + all.length.toLocaleString('ko-KR') + '건까지 가져왔어요. 잠시 뒤 판매페이지 설정의 [처음부터 다시 가져오기]를 누르면 빠진 리뷰만 더해요.';
  return { productName, rows: all, warning };
};
