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
  const size = 50;
  const maxLoops = target > 0 ? Math.ceil(target / size) : 1000;
  const all = [];
  let after = '', warning = '', total = 0, ended = false;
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
      U.report('컬리가 잠시 막았어요 · ' + (t + 1) + '번째 다시 시도 (' + last + ')', undefined, all.length);
      await U.sleep(1500 * Math.pow(2, t));
    }
    return { err: last };
  };
  for (let loop = 0; loop < maxLoops; loop++) {
    const url =
      'https://api.kurly.com/product-review/v4/contents-products/' + pid +
      '/reviews?sortType=' + sortType + '&size=' + size + '&onlyImage=false' + (after ? '&after=' + after : '');
    const res = await getPage(url);
    if (!res.j) {
      if (!all.length) throw new Error('컬리 리뷰를 불러오지 못했어요 (' + res.err + ')');
      warning = (loop + 1) + '페이지에서 컬리가 응답하지 않아 멈췄어요 (' + res.err + '). ';
      break;
    }
    const j = res.j;
    if (!total) { const d = j.data || {}, m = j.meta || {}; total = +(d.totalCount || d.total || d.count || (m.pagination && m.pagination.total) || 0) || 0; }
    const rv = j && j.data && j.data.reviews;
    if (!rv || !rv.length) { ended = true; break; }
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
    U.report((loop + 1) + '페이지 · 누적 ' + all.length + '건' + (total ? ' / 전체 ' + total.toLocaleString('ko-KR') + '건' : ''), U.pct(all.length, target || total, loop + 1, target > 0 ? maxLoops : 20), all.length);
    if (reachedOld || (target > 0 && all.length >= target)) { ended = true; break; }
    const next = j.data && j.data.nextCursor && j.data.nextCursor.after;
    if (!next) {
      // 꽉 찬 페이지인데 다음 페이지 주소가 없으면 컬리가 끊은 것일 수 있어요
      if (rv.length >= size && !since && !(target > 0) && (!total || all.length < total * 0.97)) warning = (loop + 1) + '페이지 뒤로 컬리가 다음 페이지를 주지 않았어요. ';
      else ended = true;
      break;
    }
    after = encodeURIComponent(next);
    await U.sleep(200);
  }
  if (!ended && !warning && !(target > 0)) warning = '최대 페이지 수에 닿아 멈췄어요. ';
  if (total && !since && !(target > 0) && all.length < total * 0.97 && !warning) warning = '컬리 표시 ' + total.toLocaleString('ko-KR') + '건 중 ' + all.length.toLocaleString('ko-KR') + '건만 받았어요. ';
  if (warning) warning += (total ? '전체 ' + total.toLocaleString('ko-KR') + '건 중 ' : '') + all.length.toLocaleString('ko-KR') + '건까지 가져왔어요. 잠시 뒤 판매페이지 설정의 [처음부터 다시 가져오기]를 누르면 빠진 리뷰만 더해요.';
  return { productName, rows: all, warning };
};
