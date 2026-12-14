// 네이버 스마트스토어·브랜드스토어 리뷰 추출 (북마클릿 NaverV2와 같은 방식)
// 1순위: 페이지 HTML에서 상품 번호를 찾아 바로 요청 / 2순위: 리뷰 탭을 열어 페이지가 보내는 요청 형식을 캡처
window.__ssbonExtract = async (opts) => {
  const U = window.__ssbonUtil;
  if (!/naver\.com/.test(location.hostname) || !/\/products\//.test(location.pathname))
    throw new Error('네이버 상품 페이지가 아니에요.');
  const productName = document.title.split(' : ')[0]
    .replace(/\s*[-|]\s*네이버.*$/i, '')
    .replace(/\s*[-|]\s*스마트스토어.*$/i, '')
    .trim();
  const target = +opts.limit || 0;
  const sortType = opts.sort === 'best' ? 'REVIEW_RANKING' : 'REVIEW_CREATE_DATE_DESC';
  const since = sortType === 'REVIEW_CREATE_DATE_DESC' ? opts.since || '' : '';
  const sleep = U.sleep;

  // naver-hook.js가 없을 때를 대비해 여기서도 후킹
  if (!window.__nvHooked) {
    window.__nvHooked = true;
    const hit = (u, b, hd) => {
      if (u && u.includes('query-pages') && b) {
        try { const p = JSON.parse(b); if (p.originProductNos || p.originProductNo) window.__nvCap = { url: u, payload: p, headers: hd || null }; } catch (e) {}
      }
    };
    const of = window.fetch;
    window.fetch = function (...a) {
      const u = typeof a[0] === 'string' ? a[0] : (a[0] && a[0].url) || '';
      if (a[1] && a[1].body) {
        let hd = null;
        try { const H = a[1].headers; if (H) { hd = {}; if (H.forEach && typeof H.get === 'function') H.forEach((v, k) => { hd[k] = v; }); else Object.assign(hd, H); } } catch (e) {}
        hit(u, a[1].body, hd);
      }
      return of.apply(this, a);
    };
    const ox = XMLHttpRequest.prototype.open, os = XMLHttpRequest.prototype.send;
    XMLHttpRequest.prototype.open = function (m, u) { this._u = u; return ox.apply(this, arguments); };
    XMLHttpRequest.prototype.send = function (b) { if (b) hit(this._u || '', b); return os.apply(this, arguments); };
  }

  const isBrandStore = location.hostname.includes('brand.naver.com');
  const CACHE_KEY = '__nvCap_' + location.pathname;
  if (!window.__nvCap) {
    try { const c = sessionStorage.getItem(CACHE_KEY); if (c) window.__nvCap = JSON.parse(c); } catch (e) {}
  }

  // ===== 1순위: HTML에서 상품 번호 찾기 =====
  if (!window.__nvCap && !isBrandStore) {
    U.report('상품 정보 확인 중...', 0, 0);
    const H = document.documentElement.innerHTML;
    let mNo = null, pNo = null;
    const mk = H.match(/"payReferenceKey"\s*:\s*"?(\d+)"?/);
    if (mk) mNo = mk[1];
    let pm = H.match(/"storeKeepExclusiveProduct"\s*:\s*(?:true|false)\s*,\s*"productNo"\s*:\s*"?(\d+)"?/);
    if (!pm) pm = H.match(/"sellerImmediateDiscountPolicyNo"\s*:\s*"SE_(\d+)"/);
    if (pm) pNo = pm[1];
    if (mNo && pNo) {
      const base = '/i/v1/contents/reviews/query-pages';
      const payload = { checkoutMerchantNo: Number(mNo), originProductNo: Number(pNo), page: 1, pageSize: 20, reviewSearchSortType: 'REVIEW_RANKING' };
      try {
        const vr = await fetch(location.origin + base, {
          method: 'POST',
          headers: { accept: 'application/json, text/plain, */*', 'content-type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify(payload),
        });
        if (vr.ok) {
          const vt = await vr.text();
          const vj = vt ? JSON.parse(vt) : null;
          if (vj && vj.contents && vj.contents.length) window.__nvCap = { url: location.origin + base, payload, headers: null };
        }
      } catch (e) {}
    }
  }

  // ===== 2순위: 리뷰 탭을 열어 요청 캡처 =====
  if (!window.__nvCap) {
    U.needFocus(); // 리뷰 영역이 실제로 그려지도록 탭을 잠깐 앞으로
    await sleep(800);
    const clickable = () => [...document.querySelectorAll('a,button,[role="tab"],li[class*="tab"],div[class*="tab"] a,div[class*="tab"] button')];
    const isSafeTab = (e) => {
      const h = e.getAttribute('href') || '';
      return !h || h.startsWith('#') || h.startsWith('javascript:');
    };
    const findReviewTab = () => {
      const els = clickable().filter(isSafeTab);
      let hit = els.find((e) => (e.getAttribute('href') || '').toUpperCase().includes('#REVIEW'));
      if (hit) return hit;
      hit = els.find((e) => { const t = (e.textContent || '').trim(); return /^리뷰\s*[\(\d]?[\d,\.)만천]*\)?$/.test(t) && t.length < 20; });
      return hit || null;
    };
    U.report('리뷰 탭 여는 중...', 0, 0);
    const rTab = findReviewTab();
    if (rTab) rTab.click(); else location.hash = '#REVIEW';
    await sleep(1500);
    let waited = 0, dir = 1, pos = 0;
    while (!window.__nvCap && waited < 25000) {
      const h = document.body.scrollHeight;
      pos += dir * Math.round(h / 10);
      if (pos >= h - window.innerHeight) { pos = h - window.innerHeight; dir = -1; }
      if (pos <= Math.round(h * 0.3)) { pos = Math.round(h * 0.3); dir = 1; }
      window.scrollTo(0, pos);
      if (waited % 3000 < 600) { const rt = findReviewTab(); if (rt) rt.click(); }
      U.report('리뷰 영역 찾는 중... (' + Math.round(waited / 1000) + '초)', 0, 0);
      await sleep(600);
      waited += 600;
    }
  }
  if (!window.__nvCap) throw new Error('네이버 리뷰 요청을 찾지 못했어요. 판매페이지를 직접 열어 리뷰가 보이는지 확인한 뒤 다시 시도해 주세요.');
  try { sessionStorage.setItem(CACHE_KEY, JSON.stringify(window.__nvCap)); } catch (e) {}

  const capUrl = window.__nvCap.url.startsWith('http') ? window.__nvCap.url : location.origin + window.__nvCap.url;
  const capPayload = window.__nvCap.payload;
  const capHeaders = window.__nvCap.headers || {};
  let clientVer = capHeaders['x-client-version'] || capHeaders['X-Client-Version'] || null;
  if (!clientVer) { const vm = document.documentElement.innerHTML.match(/20[2-9]\d{11}/); if (vm) clientVer = vm[0]; }

  const callPage = async (page) => {
    const body = Object.assign({}, capPayload, { page, pageSize: 20, reviewSearchSortType: sortType });
    const hd = Object.assign({ accept: 'application/json, text/plain, */*', 'content-type': 'application/json' }, capHeaders);
    if (clientVer) hd['x-client-version'] = clientVer;
    for (let retries = 0; retries < 5; retries++) {
      const r = await fetch(capUrl, { method: 'POST', headers: hd, credentials: 'include', body: JSON.stringify(body) });
      if (r.status === 429) {
        const w = 5 + retries * 5;
        U.report('요청 제한 — ' + w + '초 기다리는 중 (' + (retries + 1) + '/5)', null, null);
        await sleep(w * 1000);
        continue;
      }
      if (!r.ok || r.status === 204) return null;
      const txt = await r.text();
      if (!txt) return null;
      try { return JSON.parse(txt); } catch (e) { return null; }
    }
    return null;
  };
  const buildNote = (it) => {
    const tags = [];
    if (it.reviewType === 'AFTER_USE') tags.push('한달사용');
    if (it.repurchase) tags.push('재구매');
    if (it.freeTrial) tags.push('무료체험');
    const ui = (it.reviewUserInfoValues || []).map((v) => v.itemValue).filter(Boolean);
    return [...tags, ...ui].join(', ');
  };

  const all = [];
  let reachedOld = false;
  const push = (items) => {
    for (const it of items) {
      if (target > 0 && all.length >= target) break;
      const date = U.ymd(it.createDate);
      if (since && date && date < since) { reachedOld = true; break; }
      all.push({
        date,
        rating: it.reviewScore == null ? '' : String(it.reviewScore),
        author: it.maskedWriterId || it.writerId || '익명',
        option: it.productOptionContent || '',
        title: '',
        content: U.oneLine(it.reviewContent),
        note: buildNote(it),
      });
    }
  };
  const first = await callPage(1);
  if (!first || !first.contents) throw new Error('네이버 리뷰를 불러오지 못했어요.');
  push(first.contents);
  const totalPages = first.totalPages || 1;
  const maxPage = target > 0 ? Math.min(totalPages, Math.ceil(target / 20)) : totalPages;
  U.report('1페이지 · 누적 ' + all.length + '건', U.pct(all.length, target, 1, totalPages), all.length);
  if (!reachedOld && !(target > 0 && all.length >= target) && first.last !== true) {
    for (let i = 2; i <= maxPage; i++) {
      await sleep(500);
      const d = await callPage(i);
      if (!d || !d.contents || !d.contents.length) break;
      push(d.contents);
      U.report(i + '페이지 · 누적 ' + all.length + '건', U.pct(all.length, target, i, totalPages), all.length);
      if (reachedOld || (target > 0 && all.length >= target) || d.last === true) break;
    }
  }
  return { productName, rows: all };
};
