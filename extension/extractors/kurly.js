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
  let after = '';
  for (let loop = 0; loop < maxLoops; loop++) {
    const url =
      'https://api.kurly.com/product-review/v4/contents-products/' + pid +
      '/reviews?sortType=' + sortType + '&size=' + size + '&onlyImage=false' + (after ? '&after=' + after : '');
    let j;
    try {
      const r = await fetch(url);
      if (!r.ok) throw new Error('HTTP ' + r.status);
      j = await r.json();
    } catch (e) {
      if (!all.length) throw new Error('컬리 리뷰를 불러오지 못했어요 (' + e.message + ')');
      break;
    }
    const rv = j && j.data && j.data.reviews;
    if (!rv || !rv.length) break;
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
    U.report((loop + 1) + '페이지 · 누적 ' + all.length + '건', U.pct(all.length, target, loop + 1, target > 0 ? maxLoops : 20), all.length);
    if (reachedOld || (target > 0 && all.length >= target)) break;
    const next = j.data && j.data.nextCursor && j.data.nextCursor.after;
    if (!next) break;
    after = encodeURIComponent(next);
    await U.sleep(150);
  }
  return { productName, rows: all };
};
