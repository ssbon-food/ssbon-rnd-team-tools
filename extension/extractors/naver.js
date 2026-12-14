// 네이버 스마트스토어·브랜드스토어 리뷰 추출 (북마클릿 NaverV2와 같은 방식)
// 1순위: 페이지 HTML에서 상품 번호를 찾아 바로 요청 / 2순위: 리뷰 탭을 열어 페이지가 보내는 요청 형식을 캡처
// ※ 페이지가 처음 열릴 때 보내는 '리뷰 요약'용 요청(1페이지뿐)을 잡지 않도록, 후킹은 2순위에서만 설치해요.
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
  const isBrandStore = location.hostname.includes('brand.naver.com');
  const diag = []; // 실패할 때 원인을 보여주기 위한 기록
  let lastErr = '';

  // 후보 요청 형식으로 한 페이지를 불러와요
  const makeCaller = (c, quick) => {
    const url = c.url.startsWith('http') ? c.url : location.origin + c.url;
    const capHeaders = c.headers || {};
    let clientVer = capHeaders['x-client-version'] || capHeaders['X-Client-Version'] || null;
    if (!clientVer) { const vm = document.documentElement.innerHTML.match(/20[2-9]\d{11}/); if (vm) clientVer = vm[0]; }
    return async (page) => {
      const body = Object.assign({}, c.payload, { page, pageSize: 20, reviewSearchSortType: sortType });
      const hd = Object.assign({ accept: 'application/json, text/plain, */*', 'content-type': 'application/json' }, capHeaders);
      if (clientVer) hd['x-client-version'] = clientVer;
      for (let retries = 0; retries < 5; retries++) {
        let r;
        const ac = new AbortController(); const to = setTimeout(() => ac.abort(), quick ? 10000 : 20000);
        try { r = await fetch(url, { method: 'POST', headers: hd, credentials: 'include', body: JSON.stringify(body), signal: ac.signal }); }
        catch (e) { clearTimeout(to); lastErr = e && e.name === 'AbortError' ? '응답 없음' : '연결 실패'; if (!quick && retries < 2) { await sleep(3000); continue; } diag.push(url.replace(location.origin, '') + ' ' + lastErr); return null; }
        clearTimeout(to);
        if (r.status === 429) {
          if (quick && retries >= 1) { diag.push(url.replace(location.origin, '') + ' 요청 제한(429)'); return null; }
          const w = quick ? 3 : 5 + retries * 5;
          U.report('요청 제한 — ' + w + '초 기다리는 중 (' + (retries + 1) + '/5)', null, null);
          await sleep(w * 1000);
          continue;
        }
        if (!r.ok || r.status === 204) { lastErr = 'HTTP ' + r.status; if (page === 1) diag.push(url.replace(location.origin, '') + ' HTTP ' + r.status); return null; }
        const txt = await r.text();
        if (!txt) return null;
        try { return JSON.parse(txt); } catch (e) { return null; }
      }
      return null;
    };
  };
  // 후보를 차례로 시험해 첫 페이지가 정상으로 오는 것을 써요
  let callPage = null, first = null, weak = null;
  const LIST_PATHS = isBrandStore ? ['/n/v1/contents/reviews/query-pages', '/i/v1/contents/reviews/query-pages'] : ['/i/v1/contents/reviews/query-pages', '/n/v1/contents/reviews/query-pages'];
  // '리뷰 전체보기'와 같은 형식의 목록 요청 후보 만들기
  const listCands = (mNo, pNo) => LIST_PATHS.map((b) => ({ url: location.origin + b, payload: { checkoutMerchantNo: Number(mNo), originProductNo: Number(pNo), page: 1, pageSize: 20, reviewSearchSortType: 'REVIEW_RANKING' }, headers: null }));
  const tryCands = async (cands) => {
    for (const c of cands) {
      const call = makeCaller(c);
      U.report('리뷰 목록 확인 중... (' + c.url.replace(location.origin, '').replace('/contents/reviews/query-pages', '') + ')', 0, 0);
      const j = await makeCaller(c, true)(1);
      const isList = j && Array.isArray(j.contents) && (j.totalPages != null || j.totalElements != null);
      if (isList) { callPage = call; first = j; return true; }
      if (j && Array.isArray(j.contents)) { if (!weak) weak = { call, j }; diag.push(c.url.replace(location.origin, '') + ' 미리보기만 옴'); }
      else if (j) diag.push(c.url.replace(location.origin, '') + ' 응답 형식 다름');
    }
    return false;
  };

  const htmlRoute = async () => {
  U.report('상품 정보 확인 중...', 0, 0);
  {
    const H = document.documentElement.innerHTML;
    const tries = [];
    const pick = (re) => { const m = H.match(re); return m ? m[1] : null; };
    // 페이지가 들고 있는 상품 정보(window.__PRELOADED_STATE__ 등)에서 직접 찾기
    const deep = (root, keys) => {
      const out = {}; const seen = new Set(); const q = [root]; let n = 0;
      while (q.length && n < 200000) {
        const o = q.shift(); n++;
        if (!o || typeof o !== 'object' || seen.has(o)) continue; seen.add(o);
        for (const k of Object.keys(o)) {
          const v = o[k];
          if (keys.includes(k) && out[k] == null && (typeof v === 'number' || (typeof v === 'string' && /^\d+$/.test(v)))) out[k] = String(v);
          else if (v && typeof v === 'object') q.push(v);
        }
        if (keys.every((k) => out[k] != null)) break;
      }
      return out;
    };
    try {
      const st = window.__PRELOADED_STATE__ || window.__APOLLO_STATE__ || null;
      if (st) {
        const f = deep(st, ['originProductNo', 'checkoutMerchantNo', 'payReferenceKey']);
        const m0 = f.checkoutMerchantNo || f.payReferenceKey;
        if (f.originProductNo && m0) tries.push([m0, f.originProductNo]);
      }
    } catch (e) {}
    const oNo = pick(/\\?"originProductNo\\?"\s*:\s*\\?"?(\d+)/), cNo = pick(/\\?"checkoutMerchantNo\\?"\s*:\s*\\?"?(\d+)/);
    if (oNo && cNo && !tries.some((t) => t[0] === cNo && t[1] === oNo)) tries.push([cNo, oNo]);
    const mNo = pick(/\\?"payReferenceKey\\?"\s*:\s*\\?"?(\d+)/) || cNo;
    const pNo = pick(/"storeKeepExclusiveProduct"\s*:\s*(?:true|false)\s*,\s*"productNo"\s*:\s*"?(\d+)"?/) || pick(/"sellerImmediateDiscountPolicyNo"\s*:\s*"SE_(\d+)"/);
    if (mNo && pNo && !(mNo === cNo && pNo === oNo)) tries.push([mNo, pNo]);
    for (const [m1, p1] of tries) { if (await tryCands(listCands(m1, p1))) break; }
    if (!tries.length) {
      diag.push('HTML에서 상품 번호를 못 찾음');
    }
  }
  };

  const captureRoute = async () => {
    window.__nvCaps = [];
    if (!window.__nvHooked) {
      window.__nvHooked = true;
      const hit = (u, b, hd) => {
        if (u && u.includes('query-pages') && b) {
          try {
            const p = JSON.parse(b);
            if (p.originProductNos || p.originProductNo) { const c = { url: u, payload: p, headers: hd || null }; window.__nvCap = c; (window.__nvCaps = window.__nvCaps || []).push(c); }
          } catch (e) {}
        }
      };
      const of = window.fetch;
      window.fetch = function (...a) {
        const u = typeof a[0] === 'string' ? a[0] : (a[0] && a[0].url) || '';
        if (a[1] && a[1].body) {
          let hd = null;
          try { const Hh = a[1].headers; if (Hh) { hd = {}; if (Hh.forEach && typeof Hh.get === 'function') Hh.forEach((v, k) => { hd[k] = v; }); else Object.assign(hd, Hh); } } catch (e) {}
          hit(u, a[1].body, hd);
        }
        return of.apply(this, a);
      };
      const ox = XMLHttpRequest.prototype.open, os = XMLHttpRequest.prototype.send, oh = XMLHttpRequest.prototype.setRequestHeader;
      XMLHttpRequest.prototype.open = function (m, u) { this._u = u; this._h = {}; return ox.apply(this, arguments); };
      XMLHttpRequest.prototype.setRequestHeader = function (k, v) { try { (this._h = this._h || {})[k] = v; } catch (e) {} return oh.apply(this, arguments); };
      XMLHttpRequest.prototype.send = function (b) { if (b) hit(this._u || '', b, this._h || null); return os.apply(this, arguments); };
    }
    U.needFocus(); // 리뷰 영역이 실제로 그려지도록 탭을 잠깐 앞으로
    await sleep(800);
    const clickable = () => [...document.querySelectorAll('a,button,[role="tab"],li[class*="tab"],div[class*="tab"] a,div[class*="tab"] button')];
    const isSafeTab = (e) => { const h = e.getAttribute('href') || ''; return !h || h.startsWith('#') || h.startsWith('javascript:'); };
    const findReviewTab = () => {
      const els = clickable().filter(isSafeTab);
      let hit = els.find((e) => (e.getAttribute('href') || '').toUpperCase().includes('#REVIEW'));
      if (hit) return hit;
      hit = els.find((e) => { const t = (e.textContent || '').trim(); return /^리뷰\s*[\(\d]?[\d,\.)만천]*\)?$/.test(t) && t.length < 20; });
      return hit || null;
    };
    U.report('리뷰 탭 여는 중...', 0, 0);
    const findAllView = () => [...document.querySelectorAll('a,button')].find((e) => /^리뷰\s*전체\s*보기/.test((e.textContent || '').trim())) || null;
    let allClicked = false;
    const clickAllView = () => { if (allClicked) return; const b = findAllView(); if (b) { allClicked = true; try { b.scrollIntoView({ block: 'center' }); } catch (e) {} b.click(); U.report('리뷰 전체보기 여는 중...', 0, 0); } };
    const rTab = findReviewTab();
    if (rTab) rTab.click(); else location.hash = '#REVIEW';
    await sleep(1500);
    clickAllView();
    let waited = 0, dir = 1, pos = 0, tested = 0;
    while (!callPage && waited < 20000) {
      const caps = window.__nvCaps || [];
      if (caps.length > tested) {
        // 목록용 요청(.../reviews/query-pages)을 먼저 시험
        const fresh = caps.slice(tested); tested = caps.length;
        fresh.sort((a, b) => (/\/reviews\/query-pages(\?|$)/.test(b.url) ? 1 : 0) - (/\/reviews\/query-pages(\?|$)/.test(a.url) ? 1 : 0));
        const conv = [];
        for (const c of fresh) {
          const p = c.payload || {};
          const m2 = p.checkoutMerchantNo || p.merchantNo, o2 = p.originProductNo || (Array.isArray(p.originProductNos) ? p.originProductNos[0] : null);
          if (m2 && o2) conv.push(...listCands(m2, o2).map((x) => Object.assign(x, { headers: c.headers })));
        }
        if (await tryCands(conv.concat(fresh))) break;
      }
      const h = document.body.scrollHeight;
      pos += dir * Math.round(h / 10);
      if (pos >= h - window.innerHeight) { pos = h - window.innerHeight; dir = -1; }
      if (pos <= Math.round(h * 0.3)) { pos = Math.round(h * 0.3); dir = 1; }
      window.scrollTo(0, pos);
      clickAllView();
      if (!allClicked && waited % 3000 < 600) { const rt = findReviewTab(); if (rt) rt.click(); }
      U.report((allClicked ? '리뷰 전체보기 요청 기다리는 중... (' : '리뷰 영역 찾는 중... (') + Math.round(waited / 1000) + '초)', 0, 0);
      await sleep(600);
      waited += 600;
    }
    if (!callPage && !(window.__nvCaps || []).length) diag.push('리뷰 탭에서 요청을 못 잡음');
  
  };

  // 브랜드스토어: '리뷰 전체보기'를 눌러 그 화면의 요청을 먼저 쓰고, 안 되면 페이지 안 번호로
  // 스마트스토어: 페이지 안 번호 먼저, 안 되면 리뷰 탭 요청 캡처
  if (isBrandStore) { await captureRoute(); if (!callPage) await htmlRoute(); }
  else { await htmlRoute(); if (!callPage) await captureRoute(); }
  if (!callPage && weak) { callPage = weak.call; first = weak.j; }
  if (!callPage) throw new Error('네이버 리뷰를 불러오지 못했어요.' + (diag.length ? ' [' + diag.slice(0, 4).join(' / ') + ']' : ''));

  const buildNote = (it) => {
    const tags = [];
    if (it.reviewType === 'AFTER_USE') tags.push('한달사용');
    if (it.repurchase) tags.push('재구매');
    if (it.freeTrial) tags.push('무료체험');
    const ui = (it.reviewUserInfoValues || []).map((v) => v.itemValue).filter(Boolean);
    return [...tags, ...ui].join(', ');
  };

  const all = [];
  let reachedOld = false, stopAt = 0;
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
  push(first.contents);
  const totalPages = first.totalPages || 0; // 없으면 빈 페이지·마지막 페이지가 나올 때까지
  const maxPage = target > 0 ? Math.ceil(target / 20) : totalPages || 2000;
  const tp = totalPages || 100;
  U.report('1페이지 · 누적 ' + all.length + '건', U.pct(all.length, target, 1, tp), all.length);
  if (!reachedOld && !(target > 0 && all.length >= target) && first.last !== true) {
    for (let i = 2; i <= maxPage; i++) {
      await sleep(600 + Math.random() * 500);
      let d = await callPage(i);
      // 중간에 빈 응답·오류가 오면 쉬었다가 다시 (전체 페이지 수를 알 때만)
      for (let t = 0; t < 4 && (!d || !d.contents || !d.contents.length) && totalPages && i <= totalPages; t++) {
        const w = 3 + t * 4;
        U.report(i + '페이지에서 잠시 막혔어요 — ' + w + '초 뒤 다시 시도 (' + (t + 1) + '/4)', null, null);
        await sleep(w * 1000);
        d = await callPage(i);
      }
      if (!d || !d.contents || !d.contents.length) { if (totalPages && i <= totalPages) stopAt = i; break; }
      push(d.contents);
      U.report(i + '페이지 · 누적 ' + all.length + '건' + (totalPages ? ' / ' + totalPages + '페이지' : ''), U.pct(all.length, target, i, tp), all.length);
      if (reachedOld || (target > 0 && all.length >= target) || d.last === true) break;
    }
  }
  let warning = '';
  if (stopAt) warning = stopAt + '페이지에서 멈췄어요 (' + (lastErr || '빈 응답') + '). 전체 ' + (first.totalElements ? first.totalElements.toLocaleString('ko-KR') + '건 중 ' : '') + all.length + '건만 가져왔어요. 잠시 뒤 다시 가져오면 빠진 리뷰가 채워져요.';
  return { productName, rows: all, warning };
};
