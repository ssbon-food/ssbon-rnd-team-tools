// 리뷰 수집 공통 코드 — 제품 모니터링(review-monitor.html)과 리뷰 수집함(review-sources.html)이 함께 써요.
// <body data-page="monitor"> 이면 자사 품목만, 아니면 자사가 아닌 품목(경쟁·조사)과 품목 미지정만 보여줘요.
  document.body.insertAdjacentHTML('beforeend',`<div class="modal-bg" id="srcset-bg"><div class="modal" style="max-width:520px;"><div class="modal-head"><h3>판매페이지 설정</h3><button class="btn btn-sm" id="srcset-close">닫기</button></div><div class="modal-body">
  <div class="fl"><label>표시 이름</label><input type="text" id="ss-label" maxlength="120" placeholder="비워두면 추출된 상품명"></div>
  <div class="fl mt12"><label>판매페이지 주소</label><input type="url" id="ss-url" placeholder="https://"></div>
  <div class="fl mt12"><label>품목</label><select id="ss-prod" data-none="— 품목 미지정 —"></select></div>
  <div style="display:flex;justify-content:flex-end;gap:6px;margin-top:14px;"><button class="btn btn-primary btn-sm" id="ss-save">저장</button></div>
</div></div></div>
<div class="modal-bg" id="kw-bg"><div class="modal"><div class="modal-head"><h3 id="kw-modal-title">리뷰</h3><button class="btn btn-sm" id="kw-close">닫기</button></div><div class="modal-body" id="kw-modal-body"></div></div></div>
<div id="flash"></div>
<div class="modal-bg" id="grp-bg"><div class="modal" style="max-width:480px;"><div class="modal-head"><h3>품목 설정</h3><button class="btn btn-sm" id="grp-close">닫기</button></div>
  <div class="modal-body">
  <div class="fl"><label>품목 이름</label><input type="text" id="gs-name" maxlength="120"></div>
  <p class="hint" style="margin:-4px 0 8px;">리뷰 분석기의 품목과 같은 목록이에요. 이름을 바꾸면 분석기에서도 바뀌어요.</p>
  <div class="fl mt12"><label>키워드 사전 (이 품목의 모든 판매페이지에 적용)</label><select id="gs-set"></select></div>
  <div style="display:flex;justify-content:space-between;gap:6px;margin-top:14px;"><span style="display:flex;gap:6px;flex-wrap:wrap;"><button class="btn btn-sm" id="gs-ungroup">묶음 풀기</button><button class="btn btn-sm" id="gs-move"></button></span><button class="btn btn-primary btn-sm" id="gs-save">저장</button></div>
  </div></div></div>
<div class="modal-bg" id="ana-bg"><div class="modal" style="max-width:520px;"><div class="modal-head"><h3 id="ana-title">분석할 채널</h3><button class="btn btn-sm" id="ana-close">닫기</button></div>
  <div class="modal-body"><div id="ana-list"></div>
  <div style="display:flex;justify-content:flex-end;margin-top:14px;"><button class="btn btn-primary btn-sm" id="ana-go">분석하기</button></div></div></div></div>
<div id="job" class="job"><div class="job-h"><b id="job-title">리뷰 가져오기</b><button class="btn btn-sm" id="job-x">취소</button></div><div class="job-t" id="job-text"></div><div class="job-bar"><i id="job-bar"></i></div></div>
<div class="modal-bg" id="auto-bg"><div class="modal" style="max-width:540px;"><div class="modal-head"><h3>자동 업데이트 켜기 (한 번만)</h3><button class="btn btn-sm" onclick="document.getElementById('auto-bg').classList.remove('show')">닫기</button></div>
  <div class="modal-body ext-help"><p class="hint">켜 두면 리뷰 추출 방식이 바뀌어도 zip을 다시 받을 필요 없이 <b>최신 코드로 자동 실행</b>돼요.</p>
    <ol>
      <li>Chrome 주소창에 <code>chrome://extensions</code>를 입력하고 Enter를 눌러요.</li>
      <li><b>순수본 리뷰 수집기</b> 카드의 <b>[세부정보]</b> 버튼을 눌러요.</li>
      <li>아래로 내려 <b>'사용자 스크립트 허용'</b>(영문: Allow User Scripts) 스위치를 켜요.</li>
      <li>이 페이지로 돌아오면 주소 입력칸 아래에 <b>“자동 업데이트 켜짐”</b>이 보여요.</li>
    </ol>
    <p class="hint">스위치가 안 보이면 Chrome이 오래된 버전이에요. 그때는 오른쪽 위 <b>[개발자 모드]</b>만 켜져 있으면 자동으로 켜져요.</p>
  </div></div></div>
<div class="modal-bg" id="ext-bg"><div class="modal" style="max-width:560px;"><div class="modal-head"><h3 id="ext-title">리뷰 수집기 설치하기</h3><button class="btn btn-sm" id="ext-close">닫기</button></div>
  <div class="modal-body ext-help">
    <p class="hint" id="ext-why">판매페이지 주소로 리뷰를 가져오려면 Chrome에 <b>순수본 리뷰 수집기</b>를 한 번 설치해야 해요. 리뷰를 직접 가져오는 사람만 설치하면 돼요.</p>
    <ol>
      <li><a class="btn btn-primary btn-sm" id="ext-dl" href="downloads/ssbon-review-collector.zip" download>확장 프로그램 내려받기 (zip)</a></li>
      <li>내려받은 <b>ssbon-review-collector.zip</b>을 마우스 오른쪽 버튼으로 눌러 <b>압축 풀기(모두 압축 풀기)</b>를 해요. 압축을 푼 폴더는 지우지 말고 문서 폴더 같은 곳에 계속 둬요.</li>
      <li>Chrome 주소창에 <code>chrome://extensions</code>를 입력하고 Enter를 눌러요.</li>
      <li>화면 <b>오른쪽 위 [개발자 모드]</b> 스위치를 켜요.</li>
      <li>왼쪽 위에 생긴 <b>[압축해제된 확장 프로그램을 로드합니다]</b>를 누르고, 2번에서 푼 폴더(안에 manifest.json이 보이는 폴더)를 골라요.</li>
      <li>이 페이지를 새로고침해요. 주소 입력칸 아래에 <b>“리뷰 수집기 연결됨”</b>이 보이면 끝이에요.</li>
    </ol>
    <p class="hint" id="ext-upd"><b>업데이트할 때:</b> 새 zip을 내려받아 <b>같은 폴더에 덮어써서</b> 압축을 풀고, <code>chrome://extensions</code>의 리뷰 수집기 카드에서 <b>↻(새로고침)</b> 아이콘을 누른 뒤 이 페이지를 새로고침해요.</p>
  </div></div></div>
<div class="modal-bg" id="own-bg"><div class="modal" style="max-width:560px;"><div class="modal-head"><h3>자사 품목 추가</h3><button class="btn btn-sm" id="own-close">닫기</button></div>
  <div class="modal-body">
  <div class="fl"><label>품목 이름</label><input type="text" id="own-name" maxlength="120" list="own-dl" placeholder="예: 본 뼈없는 갈비찜" autocomplete="off"><datalist id="own-dl"></datalist></div>
  <p class="hint" id="own-hint" style="margin:-4px 0 8px;">리뷰 수집함에 이미 있는 품목 이름을 고르면 리뷰째로 이쪽으로 옮겨와요.</p>
  <div class="fl mt12"><label>판매페이지 주소 (한 줄에 하나 · 컬리 · 쿠팡 · 네이버)</label><textarea id="own-urls" style="min-height:96px;" placeholder="https://www.kurly.com/goods/...&#10;https://www.coupang.com/vp/products/...&#10;https://brand.naver.com/.../products/..."></textarea></div>
  <p class="hint">주소는 나중에 품목 카드의 <b>판매페이지</b>에서 더 넣을 수 있어요. 처음에는 리뷰를 <b>전체</b> 가져와요.</p>
  <div style="display:flex;justify-content:flex-end;gap:6px;margin-top:14px;"><button class="btn btn-primary btn-sm" id="own-go">추가하고 리뷰 가져오기</button></div>
  </div></div></div>`);
  const PAGE=document.body.dataset.page||'sources',IS_MON=PAGE==='monitor';
  const SB_URL="https://ngvgzfhvjaowwhnmmpex.supabase.co";
  const SB_KEY="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5ndmd6Zmh2amFvd3dobm1tcGV4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODAwMzgyNjQsImV4cCI6MjA5NTYxNDI2NH0.jO5Ab8trHPyamHhYFXi9UWvQ217pDJW9qplBWph8cgg";
  const sb=window.supabase.createClient(SB_URL,SB_KEY);
  const $=id=>document.getElementById(id);
  const esc=s=>String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
  function flash(t){const f=$('flash');f.textContent=t;f.classList.add('show');setTimeout(()=>f.classList.remove('show'),2200);}
  function when(s){try{return new Date(s).toLocaleString('ko-KR',{year:'numeric',month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'});}catch(e){return '';}}
  function escRe(s){return (s||'').replace(/[.*+?^${}()|[\]\\]/g,'\\$&');}
  function hl(full,terms){const f=esc(full||'');if(!terms||!terms.length)return f;const t=terms.filter(x=>x&&(''+x).length>=2).map(x=>escRe(esc(x))).sort((a,b)=>b.length-a.length);if(!t.length)return f;try{return f.replace(new RegExp('('+t.join('|')+')','g'),'<mark>$1</mark>');}catch(e){return f;}}
  function rvMetaLine(m,e){const p=[];if(e&&e.tag)p.push(`<span class="rv-tag">${esc(e.tag)}</span>`);if(m){if(m.channel)p.push(`<span class="rv-ch">${esc(m.channel)}</span>`);if(m.date)p.push(`<span>${esc(m.date)}</span>`);if(m.rating!=null&&m.rating!=='')p.push(`<span class="rv-star">★${esc(m.rating)}</span>`);if(m.option)p.push(`<span class="rv-opt">옵션 ${esc(m.option)}</span>`);}return p.join('');}
  function showReviewModal(title,list,rt,terms,meta){meta=meta||{};$('kw-modal-title').textContent=title;$('kw-modal-body').innerHTML=list.length?list.map(e=>`<div style="padding:10px 0;border-bottom:1px solid var(--line);"><div class="rv-meta"><b>#${esc(e.row_no)}</b>${rvMetaLine(meta[e.row_no],e)}</div><div style="font-size:13px;margin-top:6px;line-height:1.7;">${hl(rt[e.row_no]||'',e.terms||terms)}</div></div>`).join(''):'<div class="sc-empty">표시할 리뷰가 없어요.</div>';$('kw-bg').classList.add('show');}
  const closer=(bg,btn)=>{$(btn).addEventListener('click',()=>$(bg).classList.remove('show'));$(bg).addEventListener('click',e=>{if(e.target.id===bg)$(bg).classList.remove('show');});};
  closer('kw-bg','kw-close');
  let me=null,canEdit=false;
  function initNav(u){var w=$('nav-who');if(w)w.textContent=(u.name||u.email||'');var r=$('nav-role');if(r){r.textContent=({admin:'관리자',master:'편집자',user:'일반',pending:'승인 대기'})[u.role]||u.role||'';r.style.display='inline';}var ab=$('nav-admin-btn');if(ab)ab.style.display=(u.role==='admin')?'inline-block':'none';var lo=$('nav-logout-btn');if(lo){lo.style.display='inline-block';lo.onclick=async function(){await sb.auth.signOut();location.href='index.html';};}}
  $('gateBtn').addEventListener('click',async()=>{await sb.auth.signOut();location.href='./index.html';});
  (async function(){const r0=await sb.auth.getSession();const session=r0.data.session;if(!session){location.href='./index.html';return;}let p=null;try{const r=await sb.from('users').select('*').eq('id',session.user.id).single();p=r.data;}catch(e){}if(p&&p.is_active&&p.role!=='pending'){me=p;canEdit=(p.role==='master'||p.role==='admin');$('authGate').style.display='none';$('app').style.display='block';initNav(p);loadAll();renderExt();}else{$('gateMsg').textContent='승인 대기 중입니다';$('gateSub').textContent='관리자 승인이 완료되면 이용할 수 있습니다.';$('gateBtn').style.display='inline-block';}})();
  const fmtD=d=>{const m=(''+(d||'')).match(/(\d{2,4})\D+(\d{1,2})\D+(\d{1,2})/);if(!m)return d||'';return (m[1].length===2?'20'+m[1]:m[1])+'.'+m[2].padStart(2,'0')+'.'+m[3].padStart(2,'0');};
  async function fetchRecords(ids,limit){const out=[],P=1000;for(let f=0;;f+=P){let q=sb.from('review_records').select('*').in('source_id',ids).order('review_date',{ascending:false}).order('id',{ascending:false}).range(f,f+P-1);const{data,error}=await q;if(error)throw error;out.push(...(data||[]));if(!data||data.length<P||(limit&&out.length>=limit))break;}return limit?out.slice(0,limit):out;}
  async function latestDates(list){const m={};await Promise.all(list.map(async s=>{try{const{data}=await sb.from('review_records').select('review_date').eq('source_id',s.id).order('review_date',{ascending:false}).limit(1);m[s.id]=data&&data[0]?data[0].review_date:'';}catch(_){}}));return m;}
  // ── 품목(review_products) 단위로 판매페이지(채널)를 묶어서 보여줘요 ──
  // OWN_OK: review_products.is_own 칸이 있는지 (db/review_own.sql 실행 여부)
  let SRC=[],PRODS=[],SETS=[],LD={},GROUPS=[],MONR={},OWN_OK=true;const selUn=new Set();
  const CH_ORDER=['컬리','네이버','쿠팡'];
  const chRank=c=>{const i=CH_ORDER.indexOf(c);return i<0?99:i;};
  const nf=n=>(n||0).toLocaleString('ko-KR');
  const normD=d=>{const m=String(d||'').match(/(\d{4})\D+(\d{1,2})\D+(\d{1,2})/);return m?m[1]+'-'+m[2].padStart(2,'0')+'-'+m[3].padStart(2,'0'):'';};
  const prodOf=id=>PRODS.find(p=>p.id===id);
  const pName=id=>(prodOf(id)||{}).name||'';
  const isOwn=id=>!!(prodOf(id)||{}).is_own;
  const inScope=p=>IS_MON?!!p.is_own:!p.is_own; // 이 페이지에서 다루는 품목인지
  const sName=id=>(SETS.find(s=>s.id===id)||{}).name||'';
  const srcName=s=>s.label||s.product_name;
  const byId=id=>SRC.find(s=>s.id===id);
  const sum=list=>list.reduce((a,s)=>a+(s.review_count||0),0);
  function prodOptions(sel,none){const list=PRODS.filter(p=>inScope(p)||p.id===sel);return `<option value="">${esc(none||'— 품목 미지정 —')}</option>`+list.map(p=>`<option value="${esc(p.id)}"${p.id===sel?' selected':''}>${esc(p.name)}</option>`).join('')+'<option value="__new">+ 새 품목 만들기</option>';}
  // 품목 만들기(같은 이름이 있으면 그 품목). 제품 모니터링에서 만들면 자사 품목
  async function makeProduct(name,own){
    let p=PRODS.find(x=>x.name.toLowerCase()===name.toLowerCase());
    if(p){if(own!=null&&OWN_OK&&!!p.is_own!==!!own){const{error}=await sb.from('review_products').update({is_own:!!own}).eq('id',p.id);if(error)throw error;p.is_own=!!own;}return p;}
    const row={name,created_by:me.id};if(OWN_OK)row.is_own=!!own;
    const{data,error}=await sb.from('review_products').insert(row).select('*').single();if(error)throw error;
    p=Object.assign({is_own:!!own},data);PRODS.push(p);PRODS.sort((a,b)=>a.name.localeCompare(b.name,'ko'));return p;}
  // 품목 선택칸: '+ 새 품목 만들기'를 고르면 이름을 받아 바로 만들어요
  function bindProdSel(el){el.addEventListener('change',async()=>{if(el.value!=='__new')return;
    const name=(prompt('새 품목 이름을 입력하세요 (예: 비비고 갈비탕)')||'').trim();
    if(!name){el.value='';return;}
    let p;try{p=await makeProduct(name,IS_MON);}catch(e){alert('품목 만들기 실패: '+(e.message||e));el.value='';return;}
    el.innerHTML=prodOptions(p.id,el.dataset.none);el.value=p.id;el.dispatchEvent(new Event('pick'));});}
  function refreshProdSel(){const u=$('u-prod');if(!u)return;const v=u.value==='__new'?'':u.value;u.innerHTML=prodOptions(v,u.dataset.none);}
  // 판매페이지를 품목에 넣기 (품목의 키워드 사전이 있으면 비어 있는 판매페이지에 같이 적용)
  async function assignProduct(ids,pid){if(!ids.length)return;
    const{error}=await sb.from('review_sources').update({product_id:pid||null}).in('id',ids);if(error)throw error;
    const g=pid&&GROUPS.find(x=>x.pid===pid);
    if(g&&g.setId){await sb.from('review_sources').update({keyword_set_id:g.setId}).in('id',ids).is('keyword_set_id',null);}}
  function groupsOf(){
    const m=new Map();
    for(const s of SRC){const k=s.product_id&&prodOf(s.product_id)?s.product_id:'';if(!m.has(k))m.set(k,[]);m.get(k).push(s);}
    if(IS_MON)PRODS.filter(p=>p.is_own&&!m.has(p.id)).forEach(p=>m.set(p.id,[])); // 판매페이지가 아직 없는 자사 품목도 보여줘요
    const out=[...m.entries()].filter(([pid])=>IS_MON?(pid&&isOwn(pid)):(!pid||!isOwn(pid))).map(([pid,list])=>{
      list.sort((a,b)=>chRank(a.channel)-chRank(b.channel)||String(a.channel).localeCompare(String(b.channel),'ko')||(b.review_count||0)-(a.review_count||0));
      const chs={};list.forEach(s=>{chs[s.channel]=(chs[s.channel]||0)+(s.review_count||0);});
      return {pid,name:pid?pName(pid):'',list,total:sum(list),chs,
        latest:list.map(s=>normD(LD[s.id])).filter(Boolean).sort().pop()||'',
        lastIngest:list.map(s=>s.last_ingest_at||'').sort().pop()||'',
        setId:(list.find(s=>s.keyword_set_id)||{}).keyword_set_id||''};});
    if(IS_MON)out.sort((a,b)=>a.name.localeCompare(b.name,'ko'));
    else out.sort((a,b)=>(!a.pid)-(!b.pid)||String(b.lastIngest).localeCompare(String(a.lastIngest)));
    return out;}
  function rowHTML(s,un){
    return `<div class="src-row${un&&selUn.has(s.id)?' on':''}">${un?`<label class="src-chk"><input type="checkbox" data-un="${esc(s.id)}" ${selUn.has(s.id)?'checked':''}></label>`:''}
      <span class="src-ch">${esc(s.channel)}</span>
      <div class="src-info"><div class="src-name">${esc(srcName(s))}${s.url?` <a href="${esc(s.url)}" target="_blank" rel="noopener" class="src-url" title="판매페이지 열기">↗</a>`:''}</div>
        <div class="src-sub">리뷰 <b>${nf(s.review_count)}건</b> · 최근 리뷰 ${esc(fmtD(LD[s.id])||'-')} · 마지막 수집 ${s.last_ingest_at?esc(when(s.last_ingest_at)):'-'}${s.last_added?` <span class="src-new">+${nf(s.last_added)}</span>`:''}</div></div>
      <div class="src-btns">${canFetch(s)?`<button class="btn btn-sm" data-fetch="${esc(s.id)}" title="마지막 리뷰 이후 새 리뷰만 가져와요">새 리뷰 가져오기</button>`:''}${un?`<button class="btn btn-sm" data-view1="${esc(s.id)}">리뷰 보기</button><button class="btn btn-sm" data-ana1="${esc(s.id)}">분석하기</button>`:''}<button class="btn btn-sm" data-set="${esc(s.id)}">설정</button>${me.role==='admin'?`<button class="btn btn-sm" data-del="${esc(s.id)}">삭제</button>`:''}</div></div>`;}
  const chipsHTML=g=>Object.entries(g.chs).sort((a,b)=>chRank(a[0])-chRank(b[0])).map(([c,n])=>`<span class="ch-chip">${esc(c)} <b>${nf(n)}</b></span>`).join('');
  const setTag=g=>g.setId?`<span class="src-tag">사전 ${esc(sName(g.setId))}</span>`:'<span class="src-tag off">사전 미연결</span>';
  function groupHTML(g,gi){
    if(!g.pid)return `<div class="grp un"><div class="grp-head"><div class="grp-info"><div class="grp-title">품목 미지정 <span class="grp-total">판매페이지 ${g.list.length}개</span></div>
        <div class="src-sub">같은 제품의 판매페이지를 체크하고 품목을 골라 <b>품목으로 묶기</b>를 누르세요.</div></div>
        <div class="un-bar"><span class="hint" id="un-cnt"></span><select id="un-prod" data-none="품목 고르기">${prodOptions('','품목 고르기')}</select><button class="btn btn-sm btn-primary" id="un-go" disabled>품목으로 묶기</button></div></div>
      <div class="grp-rows">${g.list.map(s=>rowHTML(s,true)).join('')}</div></div>`;
    const nFetch=g.list.filter(canFetch).length;
    return `<div class="grp"><div class="grp-head"><div class="grp-info"><div class="grp-title">${esc(g.name)} <span class="grp-total">리뷰 ${nf(g.total)}건</span></div>
        <div class="grp-chs">${chipsHTML(g)}</div>
        <div class="src-sub">최근 리뷰 ${esc(fmtD(g.latest)||'-')} · 마지막 수집 ${g.lastIngest?esc(when(g.lastIngest)):'-'} · ${setTag(g)}</div>
        ${(()=>{const m=MONR[g.pid];if(!m)return '';return `<div class="src-sub mon-line">모니터링 보고서 · 분석 <b>${nf(m.review_count)}건</b> · ${esc(when(m.updated_at||m.created_at))} 업데이트</div>`;})()}</div>
      <div class="src-btns">${nFetch>1?`<button class="btn btn-sm" data-gfetch="${gi}" title="이 품목의 판매페이지를 차례로 돌며 새 리뷰만 가져와요">새 리뷰 모두 가져오기</button>`:''}<button class="btn btn-sm" data-gview="${gi}">리뷰 보기</button><button class="btn btn-sm" data-gset="${gi}">설정</button><button class="btn btn-sm" data-gana="${gi}" title="원하는 채널만 골라 일회성 분석">분석하기</button><a class="btn btn-sm" href="review-analyzer.html?monitor=${esc(g.pid)}" title="단기 모니터링 — 새 리뷰만 더해 가는 보고서">모니터링 보고서</a></div></div>
      <div class="grp-rows">${g.list.map(s=>rowHTML(s,false)).join('')}</div></div>`;}
  // ── 제품 모니터링: 자사 품목 카드 (핵심 수치 + 수집·업데이트 한 번에) ──
  const pct=(a,b)=>b?Math.round(a/b*100):0;
  function kpiHTML(g){const m=MONR[g.pid];
    if(!g.list.length)return '<div class="mp-empty">아래 <b>판매페이지</b>에 컬리 · 쿠팡 · 네이버 주소를 넣어 리뷰부터 가져와 주세요.</div>';
    if(!m)return `<div class="mp-empty">아직 모니터링 보고서가 없어요. 리뷰를 모은 뒤 <a href="review-analyzer.html?monitor=${esc(g.pid)}">보고서 만들기</a>를 눌러 주세요.</div>`;
    const s=m.summary||{},sp=s.sentSplit||null,tot=sp?(sp.pos+sp.neg+sp.mix+sp.none):0,neg=(s.neg||[]).slice(0,3);
    const box=(n,l,cls)=>`<div class="mp-k${cls?' '+cls:''}"><div class="n">${n}</div><div class="l">${l}</div></div>`;
    return `<div class="mp-kpi">${box(nf(m.review_count),'분석한 리뷰')}${box(s.ratingAvg!=null?'★ '+(+s.ratingAvg).toFixed(2):'-','평균 별점')}${sp?box(pct(sp.pos+sp.mix,tot)+'%','긍정 언급','pos')+box(pct(sp.neg+sp.mix,tot)+'%','부정 언급','neg'):''}
      <div class="mp-k wide"><div class="l">부정 키워드 TOP 3</div><div class="mp-neg">${neg.length?neg.map((k,i)=>`<span><b>${i+1}</b> ${esc(k.keyword)} <em>${nf(k.count)}</em></span>`).join(''):'<span class="hint">없음</span>'}</div></div></div>`;}
  function monCardHTML(g,gi){const m=MONR[g.pid],nF=g.list.filter(canFetch).length;
    // 보고서 업데이트 뒤에 새 리뷰가 들어왔으면 '업데이트 필요'
    const stale=m&&g.list.some(s=>s.last_added>0&&s.last_ingest_at&&s.last_ingest_at>(m.updated_at||m.created_at||''));
    return `<div class="mp"><div class="mp-head"><div class="grp-info"><div class="grp-title">${esc(g.name)} <span class="grp-total">리뷰 ${nf(g.total)}건</span>${stale?'<span class="mp-badge">새 리뷰 반영 필요</span>':''}</div>
        <div class="grp-chs">${chipsHTML(g)||'<span class="hint">판매페이지를 넣어 주세요</span>'}</div></div>
      <div class="src-btns"><button class="btn btn-sm btn-primary" data-mupd="${gi}" ${g.list.length?'':'disabled'} title="${nF?'판매페이지 '+nF+'곳에서 새 리뷰를 가져온 뒤, 보고서에 새 리뷰를 더해요':'보고서에 새 리뷰를 더해요'}">수집 + 업데이트</button>${m?`<a class="btn btn-sm" href="review-analyzer.html?monitor=${esc(g.pid)}">보고서 열기</a>`:''}<button class="btn btn-sm" data-gview="${gi}" ${g.list.length?'':'disabled'}>리뷰 보기</button><button class="btn btn-sm" data-gset="${gi}">설정</button></div></div>
      ${kpiHTML(g)}
      <div class="src-sub mp-foot">마지막 수집 ${g.lastIngest?esc(when(g.lastIngest)):'-'} · 보고서 ${m?esc(when(m.updated_at||m.created_at))+' 업데이트':'없음'} · ${setTag(g)}</div>
      <details class="mp-src"${g.list.length?'':' open'}><summary>판매페이지 ${g.list.length}곳</summary>
        <div class="grp-rows">${g.list.map(s=>rowHTML(s,false)).join('')}
          <div class="src-row mp-add"><input type="url" data-addurl-in="${gi}" placeholder="판매페이지 주소 추가 (컬리 · 쿠팡 · 네이버)"><button class="btn btn-sm" data-addurl="${gi}">추가하고 리뷰 가져오기</button></div></div></details></div>`;}
  async function loadAll(){
    const b=$('src-list');
    let r=await Promise.all([sb.from('review_sources').select('*').order('last_ingest_at',{ascending:false,nullsFirst:false}),sb.from('review_products').select('id,name,is_own').order('name'),sb.from('review_keyword_sets').select('id,name').order('updated_at',{ascending:false})]);
    OWN_OK=!r[1].error;
    if(!OWN_OK){r[1]=await sb.from('review_products').select('id,name').order('name');}
    if(r[0].error){b.innerHTML='<div class="sc-empty">불러오기 실패: '+esc(r[0].error.message)+' (db/review_sources.sql 실행 필요)</div>';return;}
    SRC=(r[0].data||[]).filter(x=>!(x.product_name==='연결 테스트'&&!x.review_count));PRODS=(r[1].data||[]).map(p=>Object.assign({is_own:false},p));SETS=r[2].data||[];
    refreshProdSel();
    if(IS_MON&&!OWN_OK){b.innerHTML='<div class="sc-empty">자사 품목 구분 칸이 아직 없어요. (관리자: db/review_own.sql 실행 필요)</div>';return;}
    MONR={};try{const{data:mr}=await sb.from('review_analyses').select(IS_MON?'id,product_id,review_count,updated_at,created_at,summary':'id,product_id,review_count,updated_at,created_at').eq('kind','monitor');(mr||[]).forEach(x=>{MONR[x.product_id]=x;});}catch(_){}
    [...selUn].forEach(id=>{const s=byId(id);if(!s||s.product_id)selUn.delete(id);});
    GROUPS=groupsOf();
    const mine=GROUPS.flatMap(g=>g.list);
    if(!GROUPS.length){$('sum-cnt').textContent='';b.innerHTML=IS_MON?'<div class="sc-empty">아직 자사 품목이 없어요. 오른쪽 위 <b>+ 자사 품목 추가</b>를 눌러 품목과 판매페이지를 넣어 주세요.<br>리뷰 수집함에 있는 품목이라면 그 품목의 <b>설정 → 자사 제품으로 옮기기</b>를 눌러도 돼요.</div>':'<div class="sc-empty">아직 수집된 리뷰가 없어요. 위에 품목을 고르고 판매페이지 주소를 넣어 리뷰 가져오기를 눌러 보세요.</div>';return;}
    LD=await latestDates(mine);GROUPS=groupsOf();
    const nP=GROUPS.filter(g=>g.pid).length;
    $('sum-cnt').textContent=`${IS_MON?'자사 품목':'품목'} ${nP}개 · 판매페이지 ${mine.length}개 · 리뷰 ${nf(sum(mine))}건`;
    b.innerHTML=GROUPS.map(IS_MON?monCardHTML:groupHTML).join('');
    const on=(sel,fn)=>b.querySelectorAll(sel).forEach(x=>x.addEventListener('click',()=>fn(x)));
    on('[data-fetch]',x=>{const s=byId(x.dataset.fetch);startJobs([specOf(s)]);});
    on('[data-gfetch]',x=>{const g=GROUPS[+x.dataset.gfetch];startJobs(g.list.filter(canFetch).map(specOf));});
    on('[data-gview]',x=>{const g=GROUPS[+x.dataset.gview];viewGroup(g.list,g.name,'');});
    on('[data-view1]',x=>{const s=byId(x.dataset.view1);viewGroup([s],srcName(s)+' · '+s.channel,'');});
    on('[data-gana]',x=>analyzeGroup(GROUPS[+x.dataset.gana]));
    on('[data-ana1]',x=>goAnalyze([byId(x.dataset.ana1)]));
    on('[data-gset]',x=>editGroup(GROUPS[+x.dataset.gset]));
    on('[data-set]',x=>editSrc(byId(x.dataset.set)));
    on('[data-mupd]',x=>collectAndUpdate(GROUPS[+x.dataset.mupd]));
    on('[data-addurl]',x=>{const g=GROUPS[+x.dataset.addurl],inp=b.querySelector(`[data-addurl-in="${x.dataset.addurl}"]`),u=(inp.value||'').trim();
      if(!u){inp.focus();flash('판매페이지 주소를 넣어 주세요');return;}if(!SUP_RE.test(u)){flash('컬리 · 쿠팡 · 네이버 상품 페이지 주소만 지원해요');return;}
      startJobs([{url:u,sort:'recent',limit:0,label:g.name+' · 리뷰 가져오기',productId:g.pid}]);});
    b.querySelectorAll('[data-addurl-in]').forEach(i=>i.addEventListener('keydown',e=>{if(e.key==='Enter')b.querySelector(`[data-addurl="${i.dataset.addurlIn}"]`).click();}));
    on('[data-del]',async x=>{const s=byId(x.dataset.del);if(!confirm(`"${srcName(s)}" (${s.channel}) 판매페이지와 리뷰 ${s.review_count}건을 삭제할까요? 되돌릴 수 없어요. (구글 시트·보고서는 그대로)`))return;const{error}=await sb.from('review_sources').delete().eq('id',s.id);if(error){alert('삭제 실패: '+error.message);return;}selUn.delete(s.id);flash('삭제됨');loadAll();});
    b.querySelectorAll('[data-un]').forEach(c=>c.addEventListener('change',()=>{c.checked?selUn.add(c.dataset.un):selUn.delete(c.dataset.un);c.closest('.src-row').classList.toggle('on',c.checked);updUn();}));
    if($('un-prod')){bindProdSel($('un-prod'));$('un-prod').addEventListener('change',updUn);$('un-prod').addEventListener('pick',updUn);
      $('un-go').addEventListener('click',async()=>{const pid=$('un-prod').value;if(!pid||pid==='__new'||!selUn.size)return;
        try{await assignProduct([...selUn],pid);selUn.clear();flash('✓ 품목으로 묶었어요');loadAll();}catch(e){alert('묶기 실패: '+(e.message||e));}});
      updUn();}
  }
  function updUn(){if(!$('un-go'))return;const n=selUn.size,p=$('un-prod').value;$('un-cnt').textContent=n?n+'개 선택':'';$('un-go').disabled=!n||!p||p==='__new';}
  const specOf=s=>({url:s.url,sort:'recent',limit:0,since:normD(LD[s.id]),source:s.id,channel:s.channel,label:(s.product_id?pName(s.product_id)||srcName(s):srcName(s))+' · '+s.channel});
  // 수집 + 업데이트: 판매페이지마다 새 리뷰를 가져온 뒤 모니터링 보고서로 넘어가 새 리뷰를 분석해요
  function collectAndUpdate(g){
    const go=()=>{location.href='review-analyzer.html?monitor='+encodeURIComponent(g.pid)+'&run=1';};
    const specs=g.list.filter(canFetch).map(specOf);
    if(!specs.length){go();return;}
    startJobs(specs,R=>{if(!R.some(r=>r.ok))return;
      $('job-title').textContent=g.name+' · 새 리뷰 '+nf(R.reduce((a,r)=>a+r.added,0))+'건';
      $('job-text').textContent=$('job-text').textContent+'\n보고서 업데이트로 넘어가요...';setTimeout(go,1200);});}
  // 리뷰 보기: 품목 안에서 채널별로 거르기
  async function viewGroup(list,title,ch){
    const chs=[...new Set(list.map(s=>s.channel))].sort((a,b)=>chRank(a)-chRank(b));
    $('kw-modal-title').textContent=title+' — 최근 리뷰';$('kw-modal-body').innerHTML='<div class="sc-empty">불러오는 중...</div>';$('kw-bg').classList.add('show');
    try{const sel=list.filter(s=>!ch||s.channel===ch),tot=sum(sel);
      const rows=await fetchRecords(sel.map(s=>s.id),300);
      const meta={};rows.forEach((r,i)=>{meta[i+1]={channel:r.channel,date:r.review_date,rating:r.rating,option:r.purchase_option};});
      showReviewModal(`${title}${ch?' · '+ch:''} — 최근 리뷰 ${nf(rows.length)}건${tot>rows.length?' / 전체 '+nf(tot)+'건':''}`,rows.map((r,i)=>({row_no:i+1})),Object.fromEntries(rows.map((r,i)=>[i+1,[r.title,r.content].filter(Boolean).join(' ')])),[],meta);
      if(chs.length>1){
        const chips=[['','전체 '+nf(sum(list))]].concat(chs.map(c=>[c,c+' '+nf(sum(list.filter(s=>s.channel===c)))]));
        $('kw-modal-body').insertAdjacentHTML('afterbegin',`<div class="ch-filter">${chips.map(([c,l])=>`<button class="ch-f${(ch||'')===c?' on':''}" data-chf="${esc(c)}">${esc(l)}</button>`).join('')}</div>`);
        $('kw-modal-body').querySelectorAll('[data-chf]').forEach(x=>x.addEventListener('click',()=>viewGroup(list,title,x.dataset.chf)));}
    }catch(e){$('kw-modal-body').innerHTML='<div class="sc-empty">실패: '+esc(e.message||e)+'</div>';}}
  // 분석하기: 품목 안에서 분석할 판매페이지(채널) 고르기
  function analyzeGroup(g){
    if(g.list.length===1){goAnalyze(g.list);return;}
    $('ana-title').textContent=g.name+' — 분석할 채널';
    $('ana-list').innerHTML=g.list.map(s=>`<label class="ana-row"><input type="checkbox" value="${esc(s.id)}" checked><span class="src-ch">${esc(s.channel)}</span><span class="ana-nm">${esc(srcName(s))}</span><span class="hint">${nf(s.review_count)}건</span></label>`).join('');
    const ids=()=>[...$('ana-list').querySelectorAll('input:checked')].map(x=>x.value);
    const upd=()=>{const n=sum(g.list.filter(s=>ids().includes(s.id)));$('ana-go').textContent=`리뷰 ${nf(n)}건 분석하기`;$('ana-go').disabled=!ids().length;};
    $('ana-list').querySelectorAll('input').forEach(x=>x.addEventListener('change',upd));upd();
    $('ana-bg').classList.add('show');
    $('ana-go').onclick=()=>{const sel=g.list.filter(s=>ids().includes(s.id));$('ana-bg').classList.remove('show');goAnalyze(sel);};}
  closer('ana-bg','ana-close');
  // 품목 설정: 이름·키워드 사전(품목의 모든 판매페이지에 적용)·묶음 풀기·자사/수집함 옮기기
  function editGroup(g){
    $('gs-name').value=g.name;
    $('gs-set').innerHTML='<option value="">— 연결 안 함 —</option>'+SETS.map(p=>`<option value="${esc(p.id)}"${p.id===g.setId?' selected':''}>${esc(p.name)}</option>`).join('');
    $('gs-ungroup').style.display=g.list.length?'':'none';
    const mv=$('gs-move');mv.style.display=OWN_OK?'':'none';
    mv.textContent=IS_MON?'리뷰 수집함으로 옮기기':'자사 제품으로 옮기기';
    mv.title=IS_MON?'자사 제품 모니터링에서 빼고 리뷰 수집함(경쟁·조사)으로 옮겨요':'제품 모니터링(자사 제품)으로 옮겨요 — 출시한 신제품 등';
    $('grp-bg').classList.add('show');
    $('gs-save').onclick=async()=>{const nm=$('gs-name').value.trim();if(!nm){flash('품목 이름을 넣어 주세요');return;}
      if(nm!==g.name){const{error}=await sb.from('review_products').update({name:nm}).eq('id',g.pid);if(error){alert('이름 변경 실패: '+(/duplicate|unique/i.test(error.message)?'같은 이름의 품목이 이미 있어요.':error.message));return;}}
      if(g.list.length){const{error:e2}=await sb.from('review_sources').update({keyword_set_id:$('gs-set').value||null}).eq('product_id',g.pid);if(e2){alert('저장 실패: '+e2.message);return;}}
      $('grp-bg').classList.remove('show');flash('✓ 저장했어요');loadAll();};
    $('gs-ungroup').onclick=async()=>{if(!confirm(`"${g.name}" 품목 묶음을 풀까요?\n판매페이지와 리뷰는 그대로 두고 리뷰 수집함의 '품목 미지정'으로 옮겨요.`))return;
      const{error}=await sb.from('review_sources').update({product_id:null}).eq('product_id',g.pid);if(error){alert('실패: '+error.message);return;}
      $('grp-bg').classList.remove('show');flash('묶음을 풀었어요');loadAll();};
    mv.onclick=async()=>{const to=!IS_MON;
      if(!confirm(to?`"${g.name}"을(를) 자사 제품으로 옮길까요?\n리뷰와 보고서는 그대로 두고, 앞으로 '제품 모니터링'에서 보여요.`:`"${g.name}"을(를) 리뷰 수집함으로 옮길까요?\n리뷰와 보고서는 그대로 두고, 앞으로 '리뷰 수집함'에서 보여요.`))return;
      const{error}=await sb.from('review_products').update({is_own:to}).eq('id',g.pid);if(error){alert('옮기기 실패: '+error.message);return;}
      $('grp-bg').classList.remove('show');flash(to?'✓ 제품 모니터링으로 옮겼어요':'✓ 리뷰 수집함으로 옮겼어요');loadAll();};}
  closer('grp-bg','grp-close');
  // 판매페이지 설정: 표시 이름·주소·품목
  function editSrc(s){$('ss-label').value=s.label||'';$('ss-url').value=s.url||'';
    $('ss-prod').innerHTML=prodOptions(s.product_id||'',$('ss-prod').dataset.none);
    $('srcset-bg').classList.add('show');
    $('ss-save').onclick=async()=>{const u=$('ss-url').value.trim();if(u&&!/^https?:\/\//i.test(u)){flash('주소는 http로 시작해야 해요');return;}
      const pid=$('ss-prod').value==='__new'?'':$('ss-prod').value;
      const{error}=await sb.from('review_sources').update({label:$('ss-label').value.trim()||null,url:u||null}).eq('id',s.id);
      if(error){alert('저장 실패: '+error.message);return;}
      if((pid||null)!==(s.product_id||null)){try{await assignProduct([s.id],pid||null);}catch(e){alert('품목 변경 실패: '+(e.message||e));return;}}
      $('srcset-bg').classList.remove('show');flash('✓ 저장했어요');loadAll();};}
  bindProdSel($('ss-prod'));
  closer('srcset-bg','srcset-close');
  async function goAnalyze(list){if(!list.length)return;
    const btns=document.querySelectorAll('[data-gana],[data-ana1]');btns.forEach(b=>b.disabled=true);flash('리뷰 불러오는 중...');
    try{const rows=await fetchRecords(list.map(s=>s.id));if(!rows.length){flash('수집된 리뷰가 없어요');return;}
      rows.sort((a,b)=>String(b.review_date||'').localeCompare(String(a.review_date||'')));
      const cl=v=>String(v==null?'':v).replace(/[\t\r\n]+/g,' ').trim();
      const head=['상품명','구매채널','리뷰작성일','별점','작성자','구매옵션','리뷰제목','리뷰내용','비고'];
      const srcOf=Object.fromEntries(list.map(s=>[s.id,s]));
      const raw=[head.join('\t')].concat(rows.map(r=>[(srcOf[r.source_id].product_id&&pName(srcOf[r.source_id].product_id))||srcOf[r.source_id].product_name,r.channel||srcOf[r.source_id].channel,r.review_date,r.rating,r.author,r.purchase_option,r.title,r.content,r.note].map(cl).join('\t'))).join('\n');
      const pid=(list.find(s=>s.product_id)||{}).product_id||'',setId=(list.find(s=>s.keyword_set_id)||{}).keyword_set_id||'';
      try{sessionStorage.setItem('ssbon_reanalyze',JSON.stringify({raw,pid,setId}));}catch(_){alert('리뷰가 너무 많아 한 번에 넘길 수 없어요. 채널을 나눠서 분석해 주세요.');return;}
      location.href='review-analyzer.html';
    }catch(e){alert('불러오기 실패: '+(e.message||e));}finally{btns.forEach(b=>b.disabled=false);}}
  // ── 자사 품목 추가 (제품 모니터링) ──
  if($('own-open')){
    $('own-open').addEventListener('click',()=>{if(!OWN_OK){alert('자사 품목 구분 칸이 아직 없어요. (관리자: db/review_own.sql 실행 필요)');return;}
      $('own-name').value='';$('own-urls').value='';
      $('own-dl').innerHTML=PRODS.filter(p=>!p.is_own).map(p=>`<option value="${esc(p.name)}">`).join('');
      $('own-bg').classList.add('show');setTimeout(()=>$('own-name').focus(),50);});
    closer('own-bg','own-close');
    $('own-go').addEventListener('click',async()=>{const name=$('own-name').value.trim();if(!name){$('own-name').focus();flash('품목 이름을 넣어 주세요');return;}
      const urls=[...new Set($('own-urls').value.split(/\s+/).map(x=>x.trim()).filter(Boolean))],bad=urls.filter(u=>!SUP_RE.test(u));
      if(bad.length){alert('지원하지 않는 주소가 있어요 (컬리 · 쿠팡 · 네이버 상품 페이지만):\n'+bad.join('\n'));return;}
      const ex=PRODS.find(x=>x.name.toLowerCase()===name.toLowerCase());
      if(ex&&ex.is_own&&!urls.length){flash('이미 있는 자사 품목이에요');return;}
      if(ex&&!ex.is_own&&!confirm(`리뷰 수집함에 있는 "${ex.name}" 품목을 자사 제품으로 옮길까요? (리뷰는 그대로)`))return;
      $('own-go').disabled=true;
      try{const p=await makeProduct(name,true);$('own-bg').classList.remove('show');
        await loadAll();flash('✓ "'+p.name+'" 품목을 넣었어요');
        if(urls.length)startJobs(urls.map(u=>({url:u,sort:'recent',limit:0,label:p.name+' · 리뷰 가져오기',productId:p.id})));
      }catch(e){alert('추가 실패: '+(e.message||e));}finally{$('own-go').disabled=false;}});}
  // ===== 판매페이지 주소로 리뷰 가져오기 (리뷰 수집기 확장 프로그램) =====
  let JOB=null,BATCH=null,EXT_LATEST='';
  const SUP_RE=/^https?:\/\/(?:www\.)?kurly\.com\/goods\/\d+|^https?:\/\/(?:www\.|m\.)?coupang\.com\/(?:vp|vm)\/products\/\d+|^https?:\/\/(?:m\.)?(?:smartstore|brand)\.naver\.com\/[^\/?#]+\/products\/\d+/i;
  function canFetch(s){return !!(s&&s.url&&SUP_RE.test(s.url));}
  const extVer=()=>document.documentElement.dataset.ssbonExt||'';
  const vcmp=(a,b)=>{const x=String(a).split('.').map(Number),y=String(b).split('.').map(Number);for(let i=0;i<3;i++){if((x[i]||0)!==(y[i]||0))return (x[i]||0)-(y[i]||0);}return 0;};
  function renderExt(){const v=extVer(),e=$('u-ext');if(!e)return;
    if(!v)e.innerHTML='<span class="warn">리뷰 수집기 확장 프로그램이 필요해요</span> · <a data-exthelp>설치 방법</a>';
    else if(EXT_LATEST&&vcmp(v,EXT_LATEST)<0)e.innerHTML='<span class="warn">리뷰 수집기 v'+esc(v)+' → 새 버전 v'+esc(EXT_LATEST)+'</span> · <a data-exthelp="upd">업데이트 방법</a>';
    else{const au=document.documentElement.dataset.ssbonAuto;e.innerHTML=['<span class="ok">✓ 리뷰 수집기 v'+esc(v)+' 연결됨</span>',au==='1'?'<span class="ok">자동 업데이트 켜짐</span>':au==='0'?'<span class="warn">자동 업데이트 꺼짐</span> · <a data-autohelp>켜는 방법</a>':'','컬리 · 쿠팡 · 네이버'].filter(Boolean).join(' · ');}
    e.querySelectorAll('[data-exthelp]').forEach(a=>a.addEventListener('click',()=>openExtHelp(a.dataset.exthelp==='upd')));
    e.querySelectorAll('[data-autohelp]').forEach(a=>a.addEventListener('click',()=>$('auto-bg').classList.add('show')));}
  function openExtHelp(upd){$('ext-title').textContent=upd?'리뷰 수집기 업데이트하기':'리뷰 수집기 설치하기';$('ext-why').style.display=upd?'none':'';$('ext-bg').classList.add('show');}
  closer('ext-bg','ext-close');
  fetch('extension/manifest.json',{cache:'no-store'}).then(r=>r.json()).then(m=>{EXT_LATEST=m.version||'';renderExt();}).catch(()=>{});
  function jobShow(title,text,pct,cls){const j=$('job');j.className='job show'+(cls?' '+cls:'');if(title!=null)$('job-title').textContent=title;$('job-text').textContent=text||'';if(pct!=null)$('job-bar').style.width=Math.max(3,Math.min(100,pct))+'%';$('job-x').textContent=cls?'닫기':'취소';}
  function busy(on){if($('u-go'))$('u-go').disabled=on;document.querySelectorAll('[data-fetch],[data-gfetch],[data-mupd],[data-addurl]').forEach(b=>b.disabled=on);}
  // 여러 판매페이지를 차례로 가져와요. after(결과목록)는 모두 끝난 뒤 한 번 불려요
  function startJobs(specs,after){
    if(!specs.length)return;
    if(!extVer()){openExtHelp(false);return;}
    if(JOB||BATCH){flash('이미 가져오는 중이에요');return;}
    BATCH={items:specs,i:0,res:[],after};busy(true);runNext();}
  const stepTag=()=>BATCH&&BATCH.items.length>1?`(${BATCH.i+1}/${BATCH.items.length}) `:'';
  function runNext(){const sp=BATCH.items[BATCH.i];
    JOB=Object.assign({reqId:'r'+Date.now()+'_'+BATCH.i},sp);
    jobShow(stepTag()+(sp.label||'리뷰 가져오기'),'준비 중...',0);
    window.postMessage({__ssbonPage:1,type:'extract',reqId:JOB.reqId,url:sp.url,sort:sp.sort,limit:sp.limit,since:sp.since||''},location.origin);}
  function finishOne(ok,msg,added){
    BATCH.res.push({ch:JOB.channel||'',ok,msg,added:added||0});JOB=null;BATCH.i++;
    if(BATCH.i<BATCH.items.length&&!BATCH.stop){setTimeout(runNext,500);return;}
    const R=BATCH.res,after=BATCH.stop?null:BATCH.after;BATCH=null;busy(false);loadAll();
    if(R.length===1)jobShow(null,R[0].msg,R[0].ok?100:null,R[0].ok?'ok':'fail');
    else{const tot=R.reduce((a,r)=>a+r.added,0),bad=R.filter(r=>!r.ok);
      $('job-title').textContent='새 리뷰 '+nf(tot)+'건';
      jobShow(null,R.map(r=>r.ch+' '+(r.ok?'+'+nf(r.added):'실패')).join(' · ')+(bad.length?'\n'+bad.map(r=>r.ch+': '+r.msg).join('\n'):''),100,bad.length===R.length?'fail':'ok');}
    if(after)after(R);}
  $('job-x').addEventListener('click',()=>{if(JOB){if(BATCH)BATCH.stop=true;window.postMessage({__ssbonPage:1,type:'cancel',reqId:JOB.reqId},location.origin);}else $('job').className='job';});
  if($('u-go')){
    $('u-go').addEventListener('click',()=>{const u=$('u-url').value.trim();
      if(!u){$('u-url').focus();flash('판매페이지 주소를 넣어 주세요');return;}
      if(!SUP_RE.test(u)){flash('컬리 · 쿠팡 · 네이버 상품 페이지 주소만 지원해요');return;}
      const pid=$('u-prod').value==='__new'?'':$('u-prod').value;
      startJobs([{url:u,sort:$('u-sort').value,limit:+$('u-limit').value||0,label:(pid?pName(pid)+' · ':'')+'리뷰 가져오기',productId:pid||null}]);});
    $('u-url').addEventListener('keydown',e=>{if(e.key==='Enter')$('u-go').click();});
    bindProdSel($('u-prod'));}
  async function saveRows(d){const job=JOB;job.channel=d.channel;
    jobShow(stepTag()+(job.source?job.label:(job.productId?pName(job.productId):(d.productName||''))+' · '+d.channel),'저장 중... ('+nf(d.rows.length)+'건)',100);
    try{let src=job.source||null,added=0,dup=0;const N=1000;
      for(let i=0;i===0||i<d.rows.length;i+=N){
        const{data,error}=await sb.rpc('ssbon_collect_reviews',{p_channel:d.channel,p_product:d.productName,p_rows:d.rows.slice(i,i+N),p_source:src,p_url:d.url,p_first:i===0});
        if(error)throw error;src=data.source_id;added+=data.added||0;dup+=data.duplicates||0;}
      if(job.productId){const cur=byId(src);if(!cur||cur.product_id!==job.productId)await assignProduct([src],job.productId);}
      if(!job.source&&$('u-url'))$('u-url').value='';
      finishOne(true,(added?('새 리뷰 '+nf(added)+'건을 저장했어요'+(dup?' · 중복 '+nf(dup)+'건 제외':'')):(d.rows.length?'새 리뷰가 없어요 (모두 이미 저장된 리뷰)':'새 리뷰가 없어요'))+(d.warning?'\n⚠️ '+d.warning:''),added);
    }catch(e){const m=e.message||String(e);finishOne(false,'저장 실패: '+m+(/ssbon_collect_reviews|function/i.test(m)?' (관리자: db/review_collect.sql 실행 필요)':''),0);}}
  window.addEventListener('message',e=>{if(e.source!==window||!e.data||e.data.__ssbonExt!==1)return;const d=e.data;
    if(d.type==='ready'){if(d.auto!=null)document.documentElement.dataset.ssbonAuto=d.auto?'1':'0';renderExt();return;}
    if(!JOB||d.reqId!==JOB.reqId)return;
    if(d.type==='progress'){jobShow(null,d.text||'',d.pct==null?undefined:d.pct);}
    else if(d.type==='done'){saveRows(d);}
    else if(d.type==='error'){finishOne(false,d.error||'실패했어요',0);}});
  renderExt();
