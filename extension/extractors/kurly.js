// 컬리 리뷰 추출 (북마클릿 KurlyV2와 같은 API)
// opts: { sort: 'recent'|'best', limit: 0(전체)|N, since: 'YYYY-MM-DD'(최신순일 때 이 날짜 이전에서 멈춤) }
window.__ssbonExtract = async (opts) => {
  const U = window.__ssbonUtil;
  const m = location.href.match(/\/goods\/(\d+)/);
  if (!m) throw new Error('컬리 상품 페이지(/goods/숫자)가 아니에요.');
  const pid = m[1];
  const productName = document.title
    .replace(/\s*[-|:]\s*컬리.*$/i, '')
    .replace(/\s*[-|:]\s*마켓컬리.*$/i, '')
    .replace(/\s*[-|:]\s*Kurly.*$/i, '')
    .trim();
  const target = +opts.limit || 0;
  const sortType = opts.sort === 'best' ? 'RECOMMEND' : 'RECENTLY';
  const since = sortType === 'RECENTLY' ? opts.since || '' : '';
  const all = [];
  let after = '', warning = '', total = 0, ended = false, wait = 80;
  // 전체 후기 수: 응답 → 페이지 데이터(__NEXT_DATA__) → 화면 글자 순으로 찾아요 (진행바용)
  const pageTotal = () => {
    let best = 0;
    try {
      const nd = window.__NEXT_DATA__ || JSON.parse((document.getElementById('__NEXT_DATA__') || {}).textContent || 'null');
      const walk = (o, d) => { if (!o || typeof o !== 'object' || d > 12) return; for (const k in o) { const v = o[k]; if (/^(reviewCount|totalReviewCount|reviewsCount|reviewTotalCount)$/i.test(k) && +v > best) best = +v; else if (v && typeof v === 'object') walk(v, d + 1); } };
      walk(nd, 0);
    } catch (e) {}
    if (!best) { const t = (document.body && document.body.innerText) || ''; const mm = t.match(/후기\s*\(?\s*([\d,]{1,9})\s*\)?/); if (mm) best = +mm[1].replace(/,/g, ''); }
    return best || 0;
  };
  // 응답 한 번 받기: 막히거나(429)·서버 오류·네트워크 오류면 잠시 쉬고 다시 (최대 5번)
  const getPage = async (url) => {
    let last = '';
    for (let t = 0; t < 5; t++) {
      try {
        const r = await fetch(url);
        if (r.ok) return { j: await r.json() };
        last = 'HTTP ' + r.status;
        if (r.status !== 429 && r.status < 500) return { err: last };
      } catch (e) { last = e.message || '네트워크 오류'; }
      wait = Math.min(1000, wait * 2);
      U.report('컬리가 잠시 막았어요 · ' + (t + 1) + '번째 다시 시도 (' + last + ')', undefined, all.length);
      await U.sleep(1500 * Math.pow(2, t));
    }
    return { err: last };
  };
  const pageUrl = (sz) => 'https://api.kurly.com/product-review/v4/contents-products/' + pid + '/reviews?sortType=' + sortType + '&size=' + sz + '&onlyImage=false' + (after ? '&after=' + after : '');
  // 한 번에 200개를 먼저 시도 — 컬리가 받아 주면 200개씩, 아니면 컬리가 정한 크기(보통 50)로
  let size = 200;
  const t0 = Date.now();
  const show = (pages) => {
    const n = all.length, den = target || total, sec = (Date.now() - t0) / 1000;
    const eta = den > n && n > 0 && sec > 3 ? Math.round((den - n) / (n / sec)) : 0;
    U.report(pages + '페이지 · 누적 ' + n.toLocaleString('ko-KR') + '건' + (total ? ' / 전체 ' + total.toLocaleString('ko-KR') + '건' : '') + ' (' + size + '개씩' + (eta ? ' · 약 ' + (eta >= 60 ? Math.round(eta / 60) + '분' : eta + '초') + ' 남음' : '') + ')', den ? Math.min(99, Math.round(n / den * 100)) : -1, n);
  };
  for (let loop = 0; loop < 3000; loop++) {
    let res = await getPage(pageUrl(size));
    if (loop === 0 && !res.j && /HTTP 4/.test(res.err || '') && size !== 50) { size = 50; res = await getPage(pageUrl(size)); }
    if (!res.j) {
      if (!all.length) throw new Error('컬리 리뷰를 불러오지 못했어요 (' + res.err + ')');
      warning = (loop + 1) + '페이지에서 컬리가 응답하지 않아 멈췄어요 (' + res.err + '). ';
      break;
    }
    const j = res.j;
    if (!total) { const d = j.data || {}, mt = j.meta || {}; total = +(d.totalCount || d.total || d.count || (mt.pagination && mt.pagination.total) || mt.totalCount || 0) || 0; if (!total) total = pageTotal(); }
    const rv = j && j.data && j.data.reviews;
    if (!rv || !rv.length) { ended = true; break; }
    if (loop === 0 && rv.length < size && rv.length > 0 && j.data.nextCursor && j.data.nextCursor.after) size = rv.length; // 컬리가 정한 크기
    let reachedOld = false;
    for (const it of rv) {
      if (target > 0 && all.length >= target) break;
      const date = (it.registeredAt || '').split('T')[0];
      if (since && date && date < since) { reachedOld = true; break; }
      all.push({
        date,
        rating: '',
        rid: String(it.id != null ? it.id : it.reviewId != null ? it.reviewId : it.contentsReviewId != null ? it.contentsReviewId : ''), // 채널의 리뷰 고유 번호(같은 리뷰 판별용)
        author: it.ownerName || '익명',
        option: it.dealProductName || it.contentsProductName || '',
        title: it.title || '',
        content: U.oneLine(it.contents),
        note: '',
      });
    }
    show(loop + 1);
    if (reachedOld || (target > 0 && all.length >= target)) { ended = true; break; }
    const next = j.data && j.data.nextCursor && j.data.nextCursor.after;
    if (!next) {
      // 꽉 찬 페이지인데 다음 페이지 주소가 없으면 컬리가 끊은 것일 수 있어요
      if (rv.length >= size && !since && !(target > 0) && total && all.length < total * 0.97) warning = (loop + 1) + '페이지 뒤로 컬리가 다음 페이지를 주지 않았어요. ';
      else ended = true;
      break;
    }
    after = encodeURIComponent(next);
    await U.sleep(wait);
  }
  if (!ended && !warning && !(target > 0)) warning = '최대 페이지 수에 닿아 멈췄어요. ';
  if (total && !since && !(target > 0) && all.length < total * 0.97 && !warning) warning = '컬리 표시 ' + total.toLocaleString('ko-KR') + '건 중 ' + all.length.toLocaleString('ko-KR') + '건만 받았어요. ';
  if (warning) warning += (total ? '전체 ' + total.toLocaleString('ko-KR') + '건 중 ' : '') + all.length.toLocaleString('ko-KR') + '건까지 가져왔어요. 잠시 뒤 판매페이지 설정의 [처음부터 다시 가져오기]를 누르면 빠진 리뷰만 더해요.';
  return { productName, rows: all, warning };
};
