// 쿠팡 리뷰 추출 (북마클릿 CoupangV2와 같은 API·체험단 감지)
window.__ssbonExtract = async (opts) => {
  const U = window.__ssbonUtil;
  const m = location.href.match(/products\/(\d+)/);
  if (!m) throw new Error('쿠팡 상품 페이지가 아니에요.');
  const pid = m[1];
  if (/access denied|접근이 거부|robot/i.test(document.title))
    throw new Error('쿠팡이 접근을 막았어요. 쿠팡 상품 페이지를 직접 한 번 열어 확인한 뒤 다시 시도해 주세요.');
  let productName = document.title.replace(/\s*[-|]\s*쿠팡.*$/, '').replace(/\s*\|\s*Coupang.*$/i, '').trim();
  const dm = productName.match(/^(.+?)\s+[-–—]\s+([^-–—,]+)$/);
  if (dm) {
    const after = dm[2].trim();
    if (after.length >= 2 && after.length <= 15 && !after.includes(',')) productName = dm[1].trim();
  }
  const detectTrial = (it) => {
    let meta = '';
    try {
      const c = Object.assign({}, it);
      delete c.content;
      delete c.title;
      meta = JSON.stringify(c) || '';
    } catch (e) {}
    if (/체험단/.test(meta)) return true;
    if (/"[^"]*(trial|experience|sponsor)[^"]*"\s*:\s*(true|"Y"|"true")/i.test(meta)) return true;
    const body = String(it.content || '') + ' ' + String(it.title || '');
    return /(체험단|서포터즈|무상.{0,6}제공|제공\s*받아\s*(작성|솔직)|소정의\s*(수수료|원고료|대가|포인트))/.test(body);
  };
  const target = +opts.limit || 0;
  const sortBy = opts.sort === 'best' ? 'ORDER_SCORE_ASC' : 'DATE_DESC';
  const since = sortBy === 'DATE_DESC' ? opts.since || '' : '';
  const pageSize = 30;
  const maxPage = target > 0 ? Math.ceil(target / pageSize) : 50;
  const seen = new Set();
  let all = [];
  for (let i = 1; i <= maxPage; i++) {
    let d;
    try {
      const r = await fetch('https://www.coupang.com/next-api/review?productId=' + pid + '&page=' + i + '&size=' + pageSize + '&sortBy=' + sortBy + '&ratingSummary=true');
      if (!r.ok) throw new Error('HTTP ' + r.status);
      d = await r.json();
    } catch (e) {
      if (!all.length) throw new Error('쿠팡 리뷰를 불러오지 못했어요 (' + e.message + ')');
      break;
    }
    const rv = d && d.rData && d.rData.paging && d.rData.paging.contents;
    if (!rv || !rv.length) break;
    let added = 0, reachedOld = false;
    for (const it of rv) {
      if (target > 0 && all.length >= target) break;
      const date = U.ymd(it.createdAt);
      if (since && date && date < since) { reachedOld = true; break; }
      const key = (it.reviewId != null ? 'id:' + it.reviewId : it.id != null ? 'id:' + it.id : '') || [date, it.displayName || '익명', String(it.content || '').slice(0, 60)].join('|');
      if (seen.has(key)) continue;
      seen.add(key);
      all.push({
        date,
        rating: it.rating == null ? '' : String(it.rating),
        rid: String(it.id != null ? it.id : it.reviewId != null ? it.reviewId : it.contentsReviewId != null ? it.contentsReviewId : ''), // 채널의 리뷰 고유 번호(같은 리뷰 판별용)
        author: it.displayName || '익명',
        option: it.itemName || '',
        title: String(it.title || '').replace(/[<>]/g, ''),
        content: U.oneLine(it.content).replace(/[<>]/g, ''),
        note: detectTrial(it) ? '체험단리뷰' : '',
      });
      added++;
    }
    U.report(i + '페이지 · 누적 ' + all.length + '건', U.pct(all.length, target, i, maxPage), all.length);
    if (reachedOld || added === 0 || (target > 0 && all.length >= target)) break;
    await U.sleep(400 + Math.random() * 300);
  }
  return { productName, rows: all };
};
