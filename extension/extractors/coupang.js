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
  // '전체'는 마지막 페이지까지 (예전에는 50페이지 = 1,500개에서 멈췄어요)
  const maxPage = target > 0 ? Math.ceil(target / pageSize) + 2 : 5000;
  const seen = new Set();
  let all = [], total = 0, warning = '', wait = 500; // 페이지 사이 0.5~0.7초 (너무 빠르면 쿠팡이 막아요)
  // 한 페이지 받기: 막히면(403·429·5xx·네트워크) 쉬었다가 최대 5번 다시
  const getPage = async (i) => {
    let last = '';
    for (let t = 0; t < 5; t++) {
      try {
        const r = await fetch('https://www.coupang.com/next-api/review?productId=' + pid + '&page=' + i + '&size=' + pageSize + '&sortBy=' + sortBy + '&ratingSummary=true', { credentials: 'include' });
        if (r.ok) return { d: await r.json() };
        last = 'HTTP ' + r.status;
        if (![403, 429].includes(r.status) && r.status < 500) return { err: last };
      } catch (e) { last = e.message || '네트워크 오류'; }
      wait = Math.min(1500, wait * 2);
      U.report('쿠팡이 잠시 막았어요 · ' + (t + 1) + '번째 다시 시도 (' + last + ')', undefined, all.length);
      await U.sleep(2000 * Math.pow(2, t));
    }
    return { err: last };
  };
  let i = 1, ended = false;
  for (; i <= maxPage; i++) {
    const res = await getPage(i);
    if (!res.d) {
      if (!all.length) throw new Error('쿠팡 리뷰를 불러오지 못했어요 (' + res.err + ')');
      warning = i + '페이지에서 쿠팡이 응답하지 않아 멈췄어요 (' + res.err + '). ';
      break;
    }
    const d = res.d, pg = d && d.rData && d.rData.paging;
    if (!total) total = +((pg && (pg.totalCount || pg.totalElements || pg.total)) || (d.rData && d.rData.ratingSummaryTotal && d.rData.ratingSummaryTotal.ratingCount) || 0) || 0;
    const rv = pg && pg.contents;
    if (!rv || !rv.length) { ended = true; break; }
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
    U.report(i + '페이지 · 누적 ' + all.length.toLocaleString('ko-KR') + '건' + (total ? ' / 전체 ' + total.toLocaleString('ko-KR') + '건' : '') + ((s) => (s ? ' (' + s.slice(3) + ')' : ''))((U.eta ? U.eta(all.length, Math.min(target || total, 1500)) : '')), U.pct(all.length, target || total, i, target > 0 ? maxPage : 300), all.length);
    if (reachedOld || (target > 0 && all.length >= target)) { ended = true; break; }
    if (added === 0 || (pg && pg.isNext === false)) { ended = true; break; }
    await U.sleep(wait + Math.random() * 200);
  }
  if (!ended && !warning && !(target > 0)) warning = '최대 페이지 수에 닿아 멈췄어요. ';
  // 쿠팡은 최신순으로 50페이지(1,500개)까지만 줘요 — 그 기간의 리뷰는 빠짐없이 모인 것이라 통계에는 문제없어요
  let note = '';
  if (!warning && !(target > 0) && !since && total > all.length && all.length >= 1400) {
    const oldest = all.reduce((m, r) => (r.date && (!m || r.date < m) ? r.date : m), '');
    note = '쿠팡은 최근 1,500개까지만 보여줘서 ' + (oldest ? oldest.replace(/-/g, '.') + ' 이후 ' : '') + '리뷰 ' + all.length.toLocaleString('ko-KR') + '건을 모았어요 (쿠팡 표시 ' + total.toLocaleString('ko-KR') + '건). 이 기간 리뷰는 빠짐없이 모았고, 앞으로 새 리뷰는 계속 쌓여요.';
  }
  if (warning) warning += (total ? '전체 ' + total.toLocaleString('ko-KR') + '건 중 ' : '') + all.length.toLocaleString('ko-KR') + '건까지 가져왔어요. 잠시 뒤 판매페이지 설정의 [처음부터 다시 가져오기]를 누르면 빠진 리뷰만 더해요.';
  return { productName, rows: all, warning: warning || note };
};
