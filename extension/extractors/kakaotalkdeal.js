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
  const pageUrl = (i, sz) => 'https://store.kakao.com/a/f-m/' + store + '/products/' + pid + '/reviews?page=' + i + '&productDetailReviewFilter=ALL&productDetailReviewSort=' + sort + '&size=' + sz + '&mask=false';
  // 한 페이지 결과를 순서대로 담기. 기준일(since)보다 오래된 리뷰가 나오면 true
  const take = (rv) => {
    for (const it of rv) {
      if (target > 0 && all.length >= target) return true;
      const date = ymd(it.createdAt);
      if (since && date && date < since) return true;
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
    return target > 0 && all.length >= target;
  };
  // ① 한 번에 100개를 먼저 시도 — 카카오가 받아 주면 100개씩, 10개로 잘라 주면 10개씩
  let size = 100;
  let first = await getPage(pageUrl(0, size));
  if (!first.j && /HTTP 4/.test(first.err || '')) { size = 10; first = await getPage(pageUrl(0, size)); } // 100개를 거절하면 10개로
  if (!first.j) throw new Error('카카오톡딜 리뷰를 불러오지 못했어요 (' + first.err + ')');
  const d0 = first.j.data || {};
  total = +(d0.totalElements || d0.totalCount || d0.total || 0) || 0;
  const rv0 = d0.contents || [];
  if (rv0.length < size && d0.last !== true && rv0.length > 0) size = rv0.length; // 서버가 정한 크기(보통 10)
  let stop = take(rv0) || d0.last === true || !rv0.length;
  let pages = total ? Math.ceil(total / size) : 0;
  if (target > 0) pages = Math.min(pages || 1e9, Math.ceil(target / size));
  const maxPage = pages || 3000, CONC = 4;
  U.report('1페이지 · 누적 ' + all.length + '건' + (total ? ' / 전체 ' + total.toLocaleString('ko-KR') + '건' : '') + ' (' + size + '개씩 · ' + CONC + '개 동시)', U.pct(all.length, target || total, 1, 50), all.length);
  // ② 나머지 페이지를 4개씩 동시에 받고, 순서대로 담기
  for (let i = 1; !stop && i < maxPage; i += CONC) {
    const idx = []; for (let k = i; k < Math.min(maxPage, i + CONC); k++) idx.push(k);
    const res = await Promise.all(idx.map((k) => getPage(pageUrl(k, size))));
    for (let x = 0; x < res.length; x++) {
      const r = res[x];
      if (!r.j) { warning = (idx[x] + 1) + '페이지에서 카카오가 응답하지 않아 멈췄어요 (' + r.err + '). '; stop = true; break; }
      const d = r.j.data || {}, rv = d.contents || [];
      if (!rv.length) { stop = true; break; }
      if (take(rv) || d.last === true) { stop = true; break; }
    }
    U.report(Math.min(maxPage, i + CONC) + (pages ? '/' + pages : '') + '페이지 · 누적 ' + all.length + '건' + (total ? ' / 전체 ' + total.toLocaleString('ko-KR') + '건' : '') + ' (' + size + '개씩 · ' + CONC + '개 동시' + (U.eta ? U.eta(all.length, target || total) : '') + ')', U.pct(all.length, target || total, i + CONC, pages || 50), all.length);
    if (!stop) await U.sleep(80);
  }
  if (warning) warning += (total ? '전체 ' + total.toLocaleString('ko-KR') + '건 중 ' : '') + all.length.toLocaleString('ko-KR') + '건까지 가져왔어요. 잠시 뒤 판매페이지 설정의 [처음부터 다시 가져오기]를 누르면 빠진 리뷰만 더해요.';
  return { productName, rows: all, warning };
};
