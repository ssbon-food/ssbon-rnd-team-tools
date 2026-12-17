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
      const hd = Object.assign({}, capHeaders);
      if (!Object.keys(hd).some((k) => /^content-type$/i.test(k))) hd['Content-Type'] = 'application/json';
      if (!Object.keys(hd).some((k) => /^accept$/i.test(k))) hd.Accept = 'application/json, text/plain, */*';
      if (clientVer && !Object.keys(hd).some((k) => /^x-client-version$/i.test(k))) hd['x-client-version'] = clientVer;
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
  // 리뷰 목록 요청 주소 — 옵션을 묶은 '그룹 상품'은 .../reviews/group-products/query-pages 로 와요 (…/count, 사진·영상 목록은 제외)
  const isListUrl = (u) => /\/reviews\/(?:group-products\/)?query-pages(?:\?|$)/.test(String(u || '')) && !/photo|video|gallery/i.test(String(u || ''));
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
        if (u && /query-pages(?:\?|$)/.test(u) && b) {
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
        fresh.sort((a, b) => (isListUrl(b.url) ? 1 : 0) - (isListUrl(a.url) ? 1 : 0));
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


  // ===== 화면 방식: '리뷰 전체보기' 창을 실제로 스크롤하며 페이지가 받아오는 응답을 모아요 =====
  // (요청을 직접 흉내 내지 않아 네이버가 막지 않아요. 사람이 보는 속도로 천천히 진행)
  const hasAuth = (h) => !!h && Object.keys(h).some((k) => /^x-client-rtk$/i.test(k));
  // 진단용: 페이지가 보낸 리뷰 관련 요청 주소 (실패했을 때 무엇이 바뀌었는지 알려고)
  const seenReq = (k, m, u) => { const L = (window.__nvSeen = window.__nvSeen || []); const v = k + ':' + String(m || 'GET').toUpperCase() + ' ' + String(u).replace(location.origin, '').replace(/^https?:\/\//, '').slice(0, 80); if (!L.includes(v) && L.length < 8) L.push(v); };
  const pageDiag = () => { const t = (document.body && document.body.innerText) || ''; const sig = /(자동입력\s*방지|보안\s*문자|일시적으로\s*(제한|차단)|비정상적인\s*접근|접속이\s*(제한|차단))/.exec(t);
    return '화면: ' + (document.title || '').slice(0, 30) + (sig ? ' · 차단 문구 "' + sig[0] + '"' : '') + ' · 리뷰 요청: ' + ((window.__nvSeen || []).join(', ') || '없음'); };
  const keepReq = (r) => { const o = window.__nvLastReq; if (!o || hasAuth(r.headers) || !hasAuth(o.headers)) window.__nvLastReq = r; };
  const uiCollect = async () => {
    const bySort = {}; let useSort = sortType, curSort = '';
    const st = (k) => (bySort[k] = bySort[k] || { pages: new Map(), isLast: false, totalPg: 0, totalEl: 0 });
    const onResp = (pl, j) => {
      if (!pl || !j || !Array.isArray(j.contents) || !(pl.originProductNo || pl.originProductNos)) return;
      if (j.totalPages == null && j.totalElements == null) return; // 미리보기는 제외
      curSort = pl.reviewSearchSortType || '';
      const S = st(curSort);
      S.pages.set(pl.page || 1, j.contents);
      if (j.last === true) S.isLast = true; S.totalPg = j.totalPages || S.totalPg; S.totalEl = j.totalElements || S.totalEl;
    };
    const P = () => st(useSort);
    if (!window.__nvRespHooked) {
      window.__nvRespHooked = true;
      const of2 = window.fetch;
      window.fetch = function (...a) {
        const p = of2.apply(this, a);
        try {
          const u = typeof a[0] === 'string' ? a[0] : (a[0] && a[0].url) || '';
          if (/review/i.test(u)) seenReq('F', (a[1] && a[1].method) || 'GET', u);
          if (isListUrl(u)) {
            const hdrs = {};
            const take = (H) => { try { if (!H) return; if (typeof H.forEach === 'function') H.forEach((v, k) => { hdrs[k] = v; }); else Object.assign(hdrs, H); } catch (e) {} };
            if (a[0] && typeof a[0] === 'object' && a[0].headers) take(a[0].headers);
            if (a[1] && a[1].headers) take(a[1].headers);
            const bodyP = a[1] && a[1].body ? Promise.resolve(a[1].body) : (a[0] && typeof a[0].clone === 'function' ? a[0].clone().text() : Promise.resolve(''));
            bodyP.then((b) => {
              if (!b) return;
              const pl = JSON.parse(b);
              if ((pl.originProductNo || pl.originProductNos) && !/photo|video/i.test(u)) keepReq({ url: u, payload: pl, headers: hdrs });
              return p.then((r) => r.clone().json()).then((j) => window.__nvOnResp && window.__nvOnResp(pl, j));
            }).catch(() => {});
          }
        } catch (e) {}
        return p;
      };
      const ox2 = XMLHttpRequest.prototype.open, os2 = XMLHttpRequest.prototype.send;
      const oh2 = XMLHttpRequest.prototype.setRequestHeader;
      XMLHttpRequest.prototype.open = function (m, u) { this._u2 = u; this._h2 = {}; try { if (/review/i.test(String(u))) seenReq('X', m, u); } catch (e) {} return ox2.apply(this, arguments); };
      XMLHttpRequest.prototype.setRequestHeader = function (k, v) { try { (this._h2 = this._h2 || {})[k] = v; } catch (e) {} return oh2.apply(this, arguments); };
      XMLHttpRequest.prototype.send = function (b) {
        try {
          if (isListUrl(this._u2) && b) {
            const pl = JSON.parse(b), x = this;
            if ((pl.originProductNo || pl.originProductNos) && !/photo|video/i.test(String(x._u2))) keepReq({ url: String(x._u2), payload: pl, headers: x._h2 || {} });
            x.addEventListener('load', () => { try { window.__nvOnResp && window.__nvOnResp(pl, JSON.parse(x.responseText)); } catch (e) {} });
          }
        } catch (e) {}
        return os2.apply(this, arguments);
      };
    }
    window.__nvOnResp = onResp;
    const visible = (e) => !!(e && (e.offsetParent || e.getClientRects().length));
    const byText = (re) => [...document.querySelectorAll('a,button,[role="button"],[role="tab"],li,span')].filter((e) => visible(e) && re.test((e.textContent || '').trim()) && (e.textContent || '').trim().length < 20);
    // 뒤쪽 탭 그대로 먼저 해 보고, 리뷰 요청이 안 잡히면 그때 탭을 잠깐 앞으로 꺼내요
    let focused = false;
    // 리뷰 탭 → 리뷰 전체보기
    const openAll = async () => {
      for (let t = 0; t < 16; t++) {
        if (!focused && t === 5) { focused = true; U.needFocus(); await sleep(800); }
        const btn = byText(/^리뷰\s*전체\s*보기/)[0];
        if (btn) { try { btn.scrollIntoView({ block: 'center' }); } catch (e) {} window.__nvLastReq = null; btn.click(); return true; } // 판매페이지 미리보기 요청은 버리고 전체보기 요청만
        // 전체보기 버튼이 없는 페이지(스마트스토어)는 리뷰 목록 요청의 인증 값이 잡히면 바로 진행
        if (t >= 3 && window.__nvLastReq && hasAuth(window.__nvLastReq.headers)) return false;
        const tab = byText(/^리뷰\s*[\(\d]?[\d,\.)만천]*\)?$/)[0];
        if (tab && t % 3 === 0) tab.click();
        window.scrollBy(0, Math.round(window.innerHeight * 0.8));
        await sleep(700);
      }
      return false;
    };
    U.report('리뷰 전체보기 여는 중...', 0, 0);
    const opened = await openAll();
    // 스마트스토어처럼 '리뷰 전체보기'가 없으면, 리뷰 탭이 보낸 요청의 인증 값으로 빠른 수집
    if (!opened) {
      const t0 = Date.now(); while (!window.__nvLastReq && Date.now() - t0 < 6000) await sleep(250);
      if (!window.__nvLastReq) { diag.push('리뷰 전체보기 버튼·리뷰 목록 요청을 못 찾음'); return null; }
    }
    const waitResp = async (ms, cond) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (cond()) return true; await sleep(250); } return cond(); };
    await sleep(1500);
    // 1) 빠른 수집 먼저: 전체보기 요청의 인증 값만 받으면 정렬은 요청에 직접 넣어요 (정렬 버튼 안 눌러도 됨)
    await waitResp(8000, () => !!window.__nvLastReq);
    useSort = sortType;
    // ===== 빠른 수집: 페이지가 보낸 인증 헤더(X-Client-Rtk 등)를 붙여 한 번에 100개씩 =====
    const fastCollect = async () => {
      const req = window.__nvLastReq;
      if (!req || !req.payload) return null;
      const H = {};
      for (const [k, v] of Object.entries(req.headers || {})) {
        if (/^(content-length|cookie|host|origin|referer|user-agent|sec-|accept-encoding|connection|priority)/i.test(k)) continue;
        H[k] = v;
      }
      // 화면이 보낸 헤더를 그대로 (이름 대소문자가 달라 같은 헤더가 두 번 붙으면 네이버가 거절해요)
      if (!Object.keys(H).some((k) => /^content-type$/i.test(k))) H['Content-Type'] = 'application/json';
      if (!Object.keys(H).some((k) => /^accept$/i.test(k))) H.Accept = 'application/json, text/plain, */*';
      const url = /^https?:/.test(req.url) ? req.url : location.origin + req.url;
      const call = async (page, size) => {
        let err = '';
        for (let t = 0; t < 4; t++) {
          const ac = new AbortController(); const to = setTimeout(() => ac.abort(), 10000);
          try {
            const r = await fetch(url, { method: 'POST', headers: H, credentials: 'include', signal: ac.signal, body: JSON.stringify(Object.assign({}, req.payload, { page, pageSize: size, reviewSearchSortType: useSort })) });
            clearTimeout(to);
            if (r.status === 429) { err = 'HTTP 429'; U.report('요청 제한 — 잠시 기다리는 중...', null, null); await sleep(3000 + t * 3000); if (t >= 1) return { err }; continue; }
            if (!r.ok) return { err: 'HTTP ' + r.status };
            const j = await r.json();
            if (j && Array.isArray(j.contents)) return { j };
            return { err: '응답 형식 다름' };
          } catch (e) { clearTimeout(to); err = '응답 없음'; await sleep(2000 + t * 2000); }
        }
        return { err };
      };
      U.report('빠른 수집 확인 중...', 0, 0);
      // 화면과 같은 크기(20개)로 요청해요 — 100개짜리 요청에는 네이버가 응답하지 않아요
      const size = 20;
      const r1 = await call(1, size);
      if (!r1.j) { diag.push('빠른 수집 안 됨(' + r1.err + ') — 스크롤로 진행'); return null; }
      const tot = r1.j.totalElements || 0;
      const totalPages = r1.j.totalPages || Math.ceil((tot || 0) / size) || 1;
      // 여러 페이지를 동시에 요청해요 (429가 나면 잠시 쉬고 동시 요청 수를 줄여요)
      const got = new Map([[1, r1.j.contents]]);
      let conc = 4, running = 0, next = 2, stop = !!r1.j.last, warning = '', pauseUntil = 0, failAt = 0;
      const contiguous = () => { const out = []; for (let k = 1; got.has(k); k++) out.push(...got.get(k)); return out; };
      const doneNow = () => { const it = contiguous(); return (target > 0 && it.length >= target) || (since && it.length && U.ymd(it[it.length - 1].createDate) < since); };
      const show = () => { const n = contiguous().length; U.report(got.size + '/' + totalPages + '페이지 · 누적 ' + n + '건 (' + size + '개씩 · ' + conc + '개 동시' + (U.eta ? U.eta((target > 0 ? n : got.size), (target > 0 ? target : totalPages)) : '') + ')', Math.round(got.size / totalPages * 100), n); };
      show();
      const worker = async () => {
        while (!stop) {
          if (running >= conc) { await sleep(200); continue; }
          const pg = next;
          if (pg > totalPages) return;
          next++; running++;
          const wait = pauseUntil - Date.now(); if (wait > 0) await sleep(wait);
          let r = await call(pg, size);
          if (!r.j && r.err === 'HTTP 429') { conc = Math.max(1, conc - 1); pauseUntil = Date.now() + 5000; }
          if (!r.j) { await sleep(6000); r = await call(pg, size); }
          running--;
          if (!r.j) { stop = true; failAt = pg; warning = pg + '페이지에서 멈췄어요 (' + r.err + ').'; return; }
          got.set(pg, r.j.contents);
          show();
          if (r.j.last === true || !r.j.contents.length || doneNow()) { stop = true; return; }
          await sleep(150 + Math.random() * 250);
        }
      };
      await Promise.all([worker(), worker(), worker(), worker()]);
      const items = contiguous();
      if (failAt) warning += ' 전체 ' + (tot ? tot.toLocaleString('ko-KR') + '건 중 ' : '') + items.length + '건만 가져왔어요. 잠시 뒤 다시 가져오면 빠진 리뷰가 채워져요.';
      return { items, warning };
    };
    const fastRes = await fastCollect();
    if (fastRes) { return fastRes; }
    // 2) 안 되면 화면에서 정렬을 바꾸고 스크롤
    // 정렬 맞추기 (최신순/랭킹순) — 드롭다운이면 먼저 열고, 실제 마우스처럼 눌러요
    const press = (el) => {
      const t = el.closest('button,a,li,label,[role="option"],[role="button"],[role="tab"],[role="radio"]') || el;
      try { t.scrollIntoView({ block: 'center' }); } catch (e) {}
      for (const tp of ['pointerdown', 'mousedown', 'pointerup', 'mouseup', 'click']) t.dispatchEvent(new MouseEvent(tp, { bubbles: true, cancelable: true, view: window }));
    };
    const SORT_ANY = /(랭킹순|추천순|최신순|평점\s*높은\s*순|평점\s*낮은\s*순)/;
    const want = sortType === 'REVIEW_CREATE_DATE_DESC' ? /최신순/ : /(랭킹순|추천순)/;
    // 정렬 글자가 들어 있는 가장 작은(안쪽) 요소들 — 화면 낭독기용 숨은 글자가 붙어 있어도 찾아요
    const sortEls = (re) => [...document.querySelectorAll('a,button,li,span,label,[role="button"],[role="tab"],[role="option"],[role="radio"]')]
      .filter((e) => visible(e) && re.test(e.textContent || '') && (e.textContent || '').trim().length <= 16 && ![...e.children].some((c) => re.test(c.textContent || '') && (c.textContent || '').trim().length <= 16));
    await waitResp(8000, () => curSort !== '');
    for (let t = 0; t < 3 && !st(sortType).pages.size; t++) {
      if (curSort === sortType && st(sortType).pages.size) break;
      let el = sortEls(want).pop();
      if (!el || t > 0) { const cur = sortEls(SORT_ANY).pop(); if (cur) { press(cur); await sleep(600); } el = sortEls(want).pop(); }
      if (el) { press(el); U.report((sortType === 'REVIEW_CREATE_DATE_DESC' ? '최신순' : '랭킹순') + '으로 바꾸는 중...', 0, 0); }
      await waitResp(5000, () => st(sortType).pages.size > 0);
    }
    if (!st(sortType).pages.size) {
      // 정렬을 못 바꿨어도 '전체' 가져오기라면 지금 정렬로 끝까지 모으면 돼요
      if (curSort && st(curSort).pages.size) { useSort = curSort; diag.push('정렬 변경 실패 — ' + curSort + ' 순서로 전체 수집'); }
      else { diag.push('정렬을 바꾸지 못함 (지금 ' + (curSort || '없음') + ', 정렬 버튼 후보: ' + sortEls(SORT_ANY).map((e) => e.tagName + ':' + e.textContent.trim()).slice(0, 4).join(', ') + ')'); return null; }
    }

    // 스크롤할 영역 찾기 (리뷰 목록이 들어 있는, 스크롤되는 가장 큰 영역)
    const scroller = () => {
      const c = [...document.querySelectorAll('div,section,ul')].filter((e) => visible(e) && e.scrollHeight > e.clientHeight + 80 && /(auto|scroll)/.test(getComputedStyle(e).overflowY));
      c.sort((a, b) => b.clientHeight * b.scrollHeight - a.clientHeight * a.scrollHeight);
      return c[0] || document.scrollingElement;
    };
    const count = () => [...P().pages.values()].reduce((a, c) => a + c.length, 0);
    const oldest = () => { const ks = [...P().pages.keys()].sort((a, b) => b - a); const c = P().pages.get(ks[0]) || []; return c.length ? U.ymd(c[c.length - 1].createDate) : ''; };
    let stall = 0, warning = '';
    while (!P().isLast && stall < 5) {
      if (target > 0 && count() >= target) break;
      if (since && useSort === 'REVIEW_CREATE_DATE_DESC' && oldest() && oldest() < since) break;
      const before = P().pages.size;
      const sc = scroller();
      sc.scrollTop = sc.scrollHeight; sc.dispatchEvent(new Event('scroll'));
      if (sc === document.scrollingElement) window.scrollTo(0, document.body.scrollHeight);
      const got = await waitResp(6000, () => P().pages.size > before);
      if (got) {
        stall = 0;
        U.report(P().pages.size + '페이지 · 누적 ' + count() + '건' + (P().totalPg ? ' / ' + P().totalPg + '페이지' : '') + ((s) => (s ? ' (' + s.slice(3) + ')' : ''))((U.eta ? U.eta((target > 0 ? count() : P().pages.size), (target > 0 ? target : P().totalPg)) : '')), P().totalPg ? Math.round(P().pages.size / P().totalPg * 100) : null, count());
        await sleep(250 + Math.random() * 300); // 리뷰가 뜨면 바로 다음으로
      } else {
        stall++;
        sc.scrollTop = Math.max(0, sc.scrollHeight - sc.clientHeight - 600); await sleep(600); // 살짝 올렸다가 다시 내리기
        U.report('다음 리뷰 기다리는 중... (' + stall + '/5)', null, null);
      }
    }
    if (!P().isLast && stall >= 5 && !(target > 0 && count() >= target)) warning = P().pages.size + '페이지에서 더 불러오지 못했어요. 전체 ' + (P().totalEl ? P().totalEl.toLocaleString('ko-KR') + '건 중 ' : '') + count() + '건만 가져왔어요. 잠시 뒤 다시 가져오면 빠진 리뷰가 채워져요.';
    const items = [...P().pages.keys()].sort((a, b) => a - b).flatMap((k) => P().pages.get(k));
    if (useSort !== sortType && warning === '') warning = '정렬을 바꾸지 못해 기본 정렬로 모았어요 (리뷰는 전부 같아요).';
    if (diag.some((d) => /빠른 수집/.test(d))) warning = (warning ? warning + ' ' : '') + '(' + diag.filter((d) => /빠른 수집/.test(d)).join(', ') + ')';
    return { items, warning };
  };

  // 브랜드스토어: '리뷰 전체보기' 창을 스크롤하는 화면 방식 (직접 요청은 몇 페이지 뒤 막힘)
  // 스마트스토어: 리뷰 탭 요청의 인증 값으로 빠른 수집 → 안 되면 페이지 안 번호로 직접 → 예전 캡처
  let uiRes = null;
  if (isBrandStore) uiRes = await uiCollect();
  else { uiRes = await uiCollect(); if (!uiRes) await htmlRoute(); if (!uiRes && !callPage) await captureRoute(); } // 직접 요청은 2~3페이지 뒤 막혀서 화면 인증 값 방식을 먼저
  if (!uiRes && !callPage && weak) { callPage = weak.call; first = weak.j; }
  if (!uiRes && !callPage) throw new Error('네이버 리뷰를 불러오지 못했어요.' + ' [' + diag.slice(0, 3).concat(pageDiag()).join(' / ') + ']');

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
        rid: String(it.id != null ? it.id : it.reviewId != null ? it.reviewId : it.contentsReviewId != null ? it.contentsReviewId : ''), // 채널의 리뷰 고유 번호(같은 리뷰 판별용)
        author: it.maskedWriterId || it.writerId || '익명',
        option: it.productOptionContent || '',
        title: '',
        content: U.oneLine(it.reviewContent),
        note: buildNote(it),
      });
    }
  };
  if (uiRes) { push(uiRes.items); return { productName, rows: all, warning: uiRes.warning }; }
  push(first.contents);
  const totalPages = first.totalPages || 0; // 없으면 빈 페이지·마지막 페이지가 나올 때까지
  const maxPage = target > 0 ? Math.ceil(target / 20) : totalPages || 2000;
  const tp = totalPages || 100;
  U.report('1페이지 · 누적 ' + all.length + '건', (target > 0 ? U.pct(all.length, target) : tp ? Math.round(100 / tp) : -1), all.length);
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
      U.report(i + '페이지 · 누적 ' + all.length + '건' + (totalPages ? ' / ' + totalPages + '페이지' : '') + ((s) => (s ? ' (' + s.slice(3) + ')' : ''))((U.eta ? U.eta((target > 0 ? all.length : i), (target > 0 ? target : totalPages)) : '')), (target > 0 ? U.pct(all.length, target) : tp ? Math.min(99, Math.round(i / tp * 100)) : -1), all.length);
      if (reachedOld || (target > 0 && all.length >= target) || d.last === true) break;
    }
  }
  let warning = '';
  if (stopAt) warning = stopAt + '페이지에서 멈췄어요 (' + (lastErr || '빈 응답') + '). 전체 ' + (first.totalElements ? first.totalElements.toLocaleString('ko-KR') + '건 중 ' : '') + all.length + '건만 가져왔어요. 잠시 뒤 다시 가져오면 빠진 리뷰가 채워져요.';
  return { productName, rows: all, warning };
};
