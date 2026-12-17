// 리뷰 수집 공통 코드 — 품목 모니터링(review-monitor.html)과 리뷰 수집함(review-sources.html)이 함께 써요.
// <body data-page="monitor"> 이면 자사 품목만, 아니면 자사가 아닌 품목(경쟁·조사)과 품목 미지정만 보여줘요.
  document.body.insertAdjacentHTML('beforeend',`<div class="modal-bg" id="srcset-bg"><div class="modal" style="max-width:520px;"><div class="modal-head"><h3>판매페이지 설정</h3><button class="btn btn-sm" id="srcset-close">닫기</button></div><div class="modal-body">
  <div class="fl"><label>표시 이름</label><input type="text" id="ss-label" maxlength="120" placeholder="비워두면 추출된 상품명"></div>
  <div class="fl mt12"><label>판매페이지 주소</label><input type="url" id="ss-url" placeholder="https://"></div>
  <div class="fl mt12"><label>품목</label><select id="ss-prod" data-none="— 품목 미지정 —"></select></div>
  <div style="display:flex;justify-content:space-between;gap:6px;margin-top:14px;"><button class="btn btn-sm" id="ss-refetch" title="리뷰를 처음부터 다시 훑어 빠진 리뷰만 더해요 (이미 있는 리뷰는 그대로)">처음부터 다시 가져오기</button><button class="btn btn-primary btn-sm" id="ss-save">저장</button></div>
  <p class="hint mt8" id="ss-refetch-hint">중간에 멈춰서 리뷰가 덜 모였을 때 눌러요. 처음부터 다시 훑어 <b>빠진 리뷰만</b> 더해요.</p>
</div></div></div>
<div class="modal-bg" id="kw-bg"><div class="modal"><div class="modal-head"><h3 id="kw-modal-title">리뷰</h3><button class="btn btn-sm" id="kw-close">닫기</button></div><div class="modal-body" id="kw-modal-body"></div></div></div>
<div id="flash"></div>
<div class="modal-bg" id="grp-bg"><div class="modal" style="max-width:480px;"><div class="modal-head"><h3>품목 설정</h3><button class="btn btn-sm" id="grp-close">닫기</button></div>
  <div class="modal-body">
  <div class="fl"><label>품목 이름</label><input type="text" id="gs-name" maxlength="120"></div>
  <p class="hint" style="margin:-4px 0 8px;">리뷰 분석기의 품목과 같은 목록이에요. 이름을 바꾸면 분석기에서도 바뀌어요.</p>
  <div class="fl mt12" id="gs-proj-row"><label>그룹</label><select id="gs-proj"></select></div>
  <div class="fl mt12" id="gs-grp-row"><label>그룹 (품목 모니터링에서 묶어 보기 · 예: 죽, 찜·탕)</label><input type="text" id="gs-grp" maxlength="40" list="grp-dl" autocomplete="off"><datalist id="grp-dl"></datalist></div>
  <div class="fl mt12"><label>키워드 사전 (이 품목의 모든 판매페이지에 적용)</label><select id="gs-set"></select></div>
  <div style="display:flex;justify-content:space-between;gap:6px;margin-top:14px;"><span style="display:flex;gap:6px;flex-wrap:wrap;"><button class="btn btn-sm" id="gs-ungroup">묶음 풀기</button><button class="btn btn-sm" id="gs-move"></button><button class="btn btn-sm" id="gs-ana" title="원하는 채널의 리뷰를 분석기로 보내 한 번만 분석해요 (보고서 보관함에 저장)">일회성 분석</button><button class="btn btn-sm btn-del" id="gs-del">품목 삭제</button></span><button class="btn btn-primary btn-sm" id="gs-save">저장</button></div>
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
      <li>이 페이지로 돌아오면 화면 맨 아래에 <b>“자동 업데이트 켜짐”</b>이 보여요.</li>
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
      <li>이 페이지를 새로고침해요. 화면 맨 아래에 <b>“리뷰 수집기 연결됨”</b>이 보이면 끝이에요.</li>
    </ol>
    <p class="hint" id="ext-upd"><b>업데이트할 때:</b> 새 zip을 내려받아 <b>같은 폴더에 덮어써서</b> 압축을 풀고, <code>chrome://extensions</code>의 리뷰 수집기 카드에서 <b>↻(새로고침)</b> 아이콘을 누른 뒤 이 페이지를 새로고침해요.</p>
  </div></div></div>
<div class="modal-bg" id="chm-bg"><div class="modal" style="max-width:760px;"><div class="modal-head"><h3 id="chm-title">판매페이지</h3><button class="btn btn-sm" id="chm-close">닫기</button></div><div class="modal-body" id="chm-body"></div></div></div>
<div class="modal-bg" id="pd-bg"><div class="modal" style="max-width:480px;"><div class="modal-head"><h3 id="pd-title">품목 삭제</h3><button class="btn btn-sm" id="pd-close">닫기</button></div>
  <div class="modal-body"><p id="pd-msg" style="font-size:13.5px;line-height:1.7;margin:0 0 14px;"></p>
  <div style="display:flex;flex-direction:column;gap:8px;">
    <button class="btn btn-sm" id="pd-keep" style="text-align:left;padding:10px 12px;"><b>품목만 삭제</b><br><span class="hint" id="pd-keep-sub">판매페이지와 리뷰는 남겨서 리뷰 수집함의 '품목 미지정'으로 옮겨요.</span></button>
    <button class="btn btn-sm btn-del" id="pd-all" style="text-align:left;padding:10px 12px;"><b>리뷰까지 모두 삭제</b><br><span class="hint" id="pd-all-sub"></span></button>
  </div>
  <p class="hint mt12">모니터링 보고서도 함께 지워요. 보고서 보관함에 저장해 둔 보고서는 그대로 남아요.</p></div></div></div>
<div class="modal-bg" id="up-bg"><div class="modal" style="max-width:600px;"><div class="modal-head"><h3 id="up-title">분석할 품목 고르기</h3><button class="btn btn-sm" id="up-close">닫기</button></div>
  <div class="modal-body"><p class="hint" style="margin:0 0 8px;">아직 분석하지 않은 리뷰만 분석해 보고서에 더해요. 비용을 확인하고 분석할 품목을 골라 주세요.</p><div id="up-list"></div>
  <div id="up-foot"><div class="up-sum" id="up-sum"></div><p class="hint">예상 비용은 대략이에요(리뷰 길이 기준). 분석 화면이 품목마다 차례로 넘어가고, 끝나면 이 화면으로 돌아와요. 그동안 창을 닫지 마세요.</p>
  <div style="display:flex;justify-content:flex-end;margin-top:12px;"><button class="btn btn-primary btn-sm" id="up-go">분석</button></div></div></div></div></div>
<div class="modal-bg" id="own-bg"><div class="modal" style="max-width:560px;"><div class="modal-head"><h3 id="own-h">모니터링 품목 추가</h3><button class="btn btn-sm" id="own-close">닫기</button></div>
  <div class="modal-body">
  <div class="fl"><label>품목 이름</label><input type="text" id="own-name" maxlength="120" list="own-dl" placeholder="예: 본 뼈없는 갈비찜" autocomplete="off"><datalist id="own-dl"></datalist></div>
  <p class="hint" id="own-hint" style="margin:-4px 0 8px;">리뷰 수집함에 이미 있는 품목 이름을 고르면 리뷰째로 이쪽으로 옮겨와요.</p>
  <div class="fl mt12" id="own-grp-row"><label id="own-grp-l">그룹 (선택 · 예: 죽, 찜·탕)</label><input type="text" id="own-grp" maxlength="120" list="grp-dl" autocomplete="off"></div>
  <div class="fl mt12"><label>판매페이지 주소 (한 줄에 하나 · 컬리 · 쿠팡 · 네이버 · 카카오)</label><textarea id="own-urls" style="min-height:96px;" placeholder="https://www.kurly.com/goods/...&#10;https://www.coupang.com/vp/products/...&#10;https://brand.naver.com/.../products/..."></textarea></div>
  <div class="fl mt12" id="own-lim-row" style="display:none;"><label>가져올 리뷰 (최신순)</label><select id="own-lim"><option value="0">전체</option><option value="1000">최근 1,000개</option><option value="500">최근 500개</option><option value="200">최근 200개</option></select></div>
  <p class="hint" id="own-note">주소는 나중에 품목 카드의 <b>판매페이지</b>에서 더 넣을 수 있어요. 처음에는 리뷰를 <b>전체</b> 가져와요.</p>
  <div style="display:flex;justify-content:flex-end;gap:6px;margin-top:14px;"><button class="btn btn-primary btn-sm" id="own-go">추가하고 리뷰 가져오기</button></div>
  </div></div></div>
<div class="modal-bg" id="pj-bg"><div class="modal" style="max-width:520px;"><div class="modal-head"><h3 id="pj-title">새 그룹</h3><button class="btn btn-sm" id="pj-close">닫기</button></div>
  <div class="modal-body">
  <div class="fl"><label>그룹 이름</label><input type="text" id="pj-name" maxlength="120" placeholder="예: 2027 상반기 갈비탕 신제품 경쟁 조사"></div>
  <div class="fl mt12"><label>메모 (목적 · 기간 등)</label><input type="text" id="pj-note" maxlength="300" placeholder="예: 출시 전 경쟁사 3종 비교, 3월까지"></div>
  <div class="fl mt12"><label>비교 대상 자사 품목</label><select id="pj-own"></select></div>
  <p class="hint" style="margin:-4px 0 8px;">고르면 비교 보고서에서 자사 관점(강점 · 약점 · 기회)으로 비교해요. 출시 전이면 비워 둬도 돼요.</p>
  <div class="fl mt12"><label>키워드 사전 (그룹 품목 전체에 적용)</label><select id="pj-set"></select></div>
  <p class="hint" style="margin:-4px 0 8px;">자사 품목과 같은 사전을 쓰면 비교가 가장 정확해요.</p>
  <div style="display:flex;justify-content:space-between;gap:6px;margin-top:14px;"><span style="display:flex;gap:6px;"><button class="btn btn-sm" id="pj-arc">그룹 닫기</button><button class="btn btn-sm btn-del" id="pj-del">그룹 지우기</button></span><button class="btn btn-primary btn-sm" id="pj-save">저장</button></div>
  </div></div></div>
<div class="modal-bg" id="pi-bg"><div class="modal" style="max-width:520px;"><div class="modal-head"><h3 id="pi-title">품목 넣기</h3><button class="btn btn-sm" id="pi-close">닫기</button></div>
  <div class="modal-body"><div id="pi-list"></div>
  <div class="fl mt12"><label>또는 새 품목 만들기</label><input type="text" id="pi-new" maxlength="120" placeholder="예: 비비고 갈비탕"></div>
  <p class="hint">새 품목은 카드 아래 <b>판매페이지 주소 넣기</b>에서 리뷰를 가져오면 돼요.</p>
  <div style="display:flex;justify-content:flex-end;margin-top:14px;"><button class="btn btn-primary btn-sm" id="pi-go">그룹에 넣기</button></div></div></div></div>
<div class="modal-bg" id="pc-bg"><div class="modal" style="max-width:560px;"><div class="modal-head"><h3 id="pc-title">비교 보고서</h3><button class="btn btn-sm" id="pc-close">닫기</button></div>
  <div class="modal-body"><p class="hint" style="margin-bottom:6px;">비교할 품목을 골라 주세요 (최대 4개). 품목마다 모니터링 보고서를 써서 비교해요.</p><div id="pc-list"></div>
  <div class="fl mt12" id="pc-scope-row"><label>새로 만드는 보고서의 리뷰 기간</label><select id="pc-scope"><option value="1y">최근 1년</option><option value="6m">최근 6개월</option><option value="all">전체</option></select></div>
  <p class="hint mt8" id="pc-msg"></p>
  <div style="display:flex;justify-content:flex-end;margin-top:14px;"><button class="btn btn-primary btn-sm" id="pc-go">비교 보기</button></div></div></div></div>`);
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
  // 카카오(톡딜 · 선물하기) 별점은 4점 만점 → 5점 기준으로 바꿔 보여주고 통계에 써요 (1→1, 2→2.33, 3→3.67, 4→5)
  const isKakaoCh=ch=>/카카오|kakao/i.test(String(ch||''));
  const KAKAO_TT='카카오톡딜 · 카카오 선물하기 별점은 4점 만점이라, 5점 기준으로 바꿔 계산했어요 (1→1, 2→2.33, 3→3.67, 4→5).';
  function starHTML(v,ch){const n=+v;if(!isKakaoCh(ch)||isNaN(n))return `<span class="rv-star">★${esc(v)}</span>`;
    const raw=Number.isInteger(n)&&n<=4?n:Math.round(1+(n-1)*3/4),c=Math.round((1+(raw-1)*4/3)*100)/100;
    return `<span class="rv-star" data-tt="카카오 별점은 4점 만점이에요. ${raw}점(4점 만점) → 5점 기준 ${c}점으로 바꿔 통계에 써요.">★${c} <small>(${raw}/4)</small></span>`;}
  function rvMetaLine(m,e){const p=[];if(e&&e.tag)p.push(`<span class="rv-tag">${esc(e.tag)}</span>`);if(m){if(m.channel)p.push(`<span class="rv-ch">${esc(m.channel)}</span>`);if(m.date)p.push(`<span>${esc(m.date)}</span>`);if(m.rating!=null&&m.rating!=='')p.push(starHTML(m.rating,m.channel));if(m.option)p.push(`<span class="rv-opt">옵션 ${esc(m.option)}</span>`);}return p.join('');}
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
  let GRP_OK=true,ORDER_OK=false,SORT2_OK=false,MGS=[],SRC=[],PRODS=[],SETS=[],LD={},GROUPS=[],MONR={},OWN_OK=true,PROJS=[],PROJ_OK=true,MONFULL={};const selUn=new Set();
  const CH_ORDER=['컬리','네이버','쿠팡','카카오톡딜','카카오선물하기'];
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
  function prodOptions(sel,none,keep){const list=PRODS.filter(p=>(inScope(p)&&(!keep||keep(p)))||p.id===sel);return `<option value="">${esc(none||'— 품목 미지정 —')}</option>`+list.map(p=>`<option value="${esc(p.id)}"${p.id===sel?' selected':''}>${esc(p.name)}</option>`).join('')+'<option value="__new">+ 새 품목 만들기</option>';}
  // 품목 만들기(같은 이름이 있으면 그 품목). 품목 모니터링에서 만들면 자사 품목
  async function makeProduct(name,own,projId){
    let p=PRODS.find(x=>x.name.toLowerCase()===name.toLowerCase());
    if(p){if(own!=null&&OWN_OK&&!!p.is_own!==!!own){const{error}=await sb.from('review_products').update({is_own:!!own}).eq('id',p.id);if(error)throw error;p.is_own=!!own;}return p;}
    const row={name,created_by:me.id};if(OWN_OK)row.is_own=!!own;if(projId&&PROJ_OK)row.project_id=projId;
    const{data,error}=await sb.from('review_products').insert(row).select('*').single();if(error)throw error;
    p=Object.assign({is_own:!!own,project_id:projId||null},data);PRODS.push(p);PRODS.sort((a,b)=>a.name.localeCompare(b.name,'ko'));return p;}
  // 품목 선택칸: '+ 새 품목 만들기'를 고르면 이름을 받아 바로 만들어요
  function bindProdSel(el){el.addEventListener('change',async()=>{if(el.value!=='__new')return;
    const name=(prompt('새 품목 이름을 입력하세요 (예: 비비고 갈비탕)')||'').trim();
    if(!name){el.value='';return;}
    let p;try{p=await makeProduct(name,IS_MON,el.id==='u-prod'&&$('u-proj')?$('u-proj').value||null:null);}catch(e){alert('품목 만들기 실패: '+(e.message||e));el.value='';return;}
    el.innerHTML=el.id==='u-prod'?uProdOptions(p.id):prodOptions(p.id,el.dataset.none);el.value=p.id;el.dispatchEvent(new Event('pick'));});}
  function refreshProdSel(){const u=$('u-prod');if(!u)return;const v=u.value==='__new'?'':u.value;
    const pj=$('u-proj');if(pj){const cur=pj.value;pj.innerHTML='<option value="">그룹 없음</option>'+PROJS.filter(x=>!x.archived||x.id===cur).map(x=>`<option value="${esc(x.id)}"${x.id===cur?' selected':''}>${esc(x.name)}</option>`).join('');pj.style.display=PROJ_OK&&PROJS.length?'':'none';}
    u.innerHTML=uProdOptions(v);}
  // URL 입력칸의 품목 목록: 고른 조사에 든 품목만 (조사 없음이면 조사 미지정 품목)
  function uProdOptions(sel){const pj=$('u-proj')?$('u-proj').value:'';return prodOptions(sel,$('u-prod').dataset.none,p=>PROJ_OK?(p.project_id||'')===pj:true);}
  // 판매페이지를 품목에 넣기 (품목의 키워드 사전이 있으면 비어 있는 판매페이지에 같이 적용)
  async function assignProduct(ids,pid){if(!ids.length)return;
    const{error}=await sb.from('review_sources').update({product_id:pid||null}).in('id',ids);if(error)throw error;
    const g=pid&&GROUPS.find(x=>x.pid===pid);
    if(g&&g.setId){await sb.from('review_sources').update({keyword_set_id:g.setId}).in('id',ids).is('keyword_set_id',null);}}
  function groupsOf(){
    const m=new Map();
    for(const s of SRC){const k=s.product_id&&prodOf(s.product_id)?s.product_id:'';if(!m.has(k))m.set(k,[]);m.get(k).push(s);}
    if(IS_MON)PRODS.filter(p=>p.is_own&&!m.has(p.id)).forEach(p=>m.set(p.id,[]));
    else PRODS.filter(p=>!p.is_own&&p.project_id&&!m.has(p.id)).forEach(p=>m.set(p.id,[])); // 조사에 넣은 품목은 판매페이지가 없어도 보여줘요 // 판매페이지가 아직 없는 자사 품목도 보여줘요
    const out=[...m.entries()].filter(([pid])=>IS_MON?(pid&&isOwn(pid)):(!pid||!isOwn(pid))).map(([pid,list])=>{
      list.sort((a,b)=>chRank(a.channel)-chRank(b.channel)||String(a.channel).localeCompare(String(b.channel),'ko')||(b.review_count||0)-(a.review_count||0));
      const chs={};list.forEach(s=>{chs[s.channel]=(chs[s.channel]||0)+(s.review_count||0);});
      return {pid,name:pid?pName(pid):'',list,total:sum(list),chs,
        latest:list.map(s=>normD(LD[s.id])).filter(Boolean).sort().pop()||'',
        lastIngest:list.map(s=>s.last_ingest_at||'').sort().pop()||'',
        setId:(list.find(s=>s.keyword_set_id)||{}).keyword_set_id||''};});
    if(IS_MON)out.sort((a,b)=>{const x=(prodOf(a.pid)||{}).mon_sort,y=(prodOf(b.pid)||{}).mon_sort;return (x==null)-(y==null)||(x||0)-(y||0)||a.name.localeCompare(b.name,'ko',{numeric:true});});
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
        <div class="src-sub">같은 품목의 판매페이지를 체크하고 품목을 골라 <b>품목으로 묶기</b>를 누르세요.</div></div>
        <div class="un-bar"><span class="hint" id="un-cnt"></span><select id="un-prod" data-none="품목 고르기">${prodOptions('','품목 고르기')}</select><button class="btn btn-sm btn-primary" id="un-go" disabled>품목으로 묶기</button></div></div>
      <div class="grp-rows">${g.list.map(s=>rowHTML(s,true)).join('')}</div></div>`;
    const nFetch=g.list.filter(canFetch).length;
    return `<div class="grp"><div class="grp-head"><div class="grp-info"><div class="grp-title">${esc(g.name)} <span class="grp-total">리뷰 ${nf(g.total)}건</span></div>
        <div class="grp-chs">${chipsHTML(g)}</div>
        <div class="src-sub">최근 리뷰 ${esc(fmtD(g.latest)||'-')} · 마지막 수집 ${g.lastIngest?esc(when(g.lastIngest)):'-'} · ${setTag(g)}</div>
        ${(()=>{const m=MONR[g.pid];if(!m)return '';return `<div class="src-sub mon-line">모니터링 보고서 · 분석 <b>${nf(m.review_count)}건</b> · ${esc(when(m.updated_at||m.created_at))} 업데이트</div>`;})()}</div>
      <div class="src-btns">${nFetch>1?`<button class="btn btn-sm" data-gfetch="${gi}" title="이 품목의 판매페이지를 차례로 돌며 새 리뷰만 가져와요">새 리뷰 모두 가져오기</button>`:''}<button class="btn btn-sm" data-gview="${gi}">리뷰 보기</button><button class="btn btn-sm" data-gset="${gi}">설정</button><button class="btn btn-sm" data-gana="${gi}" title="원하는 채널만 골라 일회성 분석">분석하기</button><a class="btn btn-sm" href="review-analyzer.html?monitor=${esc(g.pid)}" title="단기 모니터링 — 새 리뷰만 더해 가는 보고서">모니터링 보고서</a></div></div>
      <div class="grp-rows">${g.list.map(s=>rowHTML(s,false)).join('')}${addUrlRow(gi,!g.list.length)}</div></div>`;}
  const addUrlRow=(gi,open)=>open?`<div class="src-row mp-add"><input type="url" data-addurl-in="${gi}" placeholder="판매페이지 주소 넣기 (컬리 · 쿠팡 · 네이버 · 카카오)"><button class="btn btn-sm" data-addurl="${gi}">추가하고 리뷰 가져오기</button></div>`:`<details class="add-more"><summary>+ 판매페이지 추가</summary><div class="src-row mp-add"><input type="url" data-addurl-in="${gi}" placeholder="판매페이지 주소 넣기 (컬리 · 쿠팡 · 네이버 · 카카오)"><button class="btn btn-sm" data-addurl="${gi}">추가하고 리뷰 가져오기</button></div></details>`;
  // ── 리뷰 수집함: 조사 단위로 묶기 ──
  function sourcesHTML(){
    const q=MF.q.trim().toLowerCase(),hit=g=>!q||g.name.toLowerCase().includes(q);
    DND=SORT2_OK&&!q; // 검색 중에는 끌기 끔
    const so=g=>{const v=(prodOf(g.pid)||{}).src_sort;return v==null?1e6:v;},bySo=L=>L.map((g,i)=>[g,i]).sort((a,b)=>so(a[0])-so(b[0])||a[1]-b[1]).map(x=>x[0]);
    const gi=g=>GROUPS.indexOf(g),inP=id=>bySo(GROUPS.filter(g=>g.pid&&(prodOf(g.pid)||{}).project_id===id));
    const act=PROJS.filter(p=>!p.archived).map((p,i)=>[p,i]).sort((a,b)=>(a[0].sort==null?1e6:a[0].sort)-(b[0].sort==null?1e6:b[0].sort)||a[1]-b[1]).map(x=>x[0]),arc=PROJS.filter(p=>p.archived);
    const loose=bySo(GROUPS.filter(g=>g.pid&&!PROJS.some(p=>p.id===(prodOf(g.pid)||{}).project_id))),un=GROUPS.find(g=>!g.pid);
    const grid=(L,k,none)=>L.length||(DND&&none)?`<div class="mc-grid" data-gkey="${esc(k||'')}">${L.map(g=>monCardHTML(g,gi(g))).join('')}${L.length?'':`<div class="mc-none" style="grid-column:1/-1;">${none}</div>`}</div>`:'';
    let h=PROJ_OK?'':'<div class="mon-warn">그룹 기능을 쓰려면 관리자가 <b>db/review_projects.sql</b>을 실행해야 해요.</div>';
    // 조사 = 회색 구획. 오른쪽에 비교 보고서 · 품목 넣기 · 설정
    h+=act.map(p=>{const gs=inP(p.id),L=gs.filter(hit);if(q&&!L.length&&!p.name.toLowerCase().includes(q))return '';
      const own=p.own_product_id&&prodOf(p.own_product_id),tot=gs.reduce((a,g)=>a+g.total,0);
      const t=tip(`<div class="tc-h">${esc(p.name)}</div>${p.note?`<div style="margin-bottom:4px;">${esc(p.note)}</div>`:''}${tipRow('비교 대상 자사 품목',own?esc(own.name):'지정 안 함')}${tipRow('키워드 사전',p.keyword_set_id?esc(sName(p.keyword_set_id)):'지정 안 함')}${tipRow('품목 · 리뷰',gs.length+'개 · '+nf(tot)+'건')}`);
      return `<details class="mg" open data-gname="${esc(p.id)}"><summary${DND?' data-dnd="1"':''}>${DND?`<span class="dh" title="그룹 이름 줄을 끌어서 그룹 순서 바꾸기">⠿</span>`:''}<span class="mg-n"${t}>${esc(p.name)}</span><span class="hint">${gs.length}개</span>${own?`<span class="mb blue"${tip('비교 보고서에서 이 자사 품목을 기준으로 비교해요')}>vs ${esc(own.name)}</span>`:''}
        <span class="mg-act"><button class="btn btn-sm btn-primary" data-pjcmp="${esc(p.id)}"${tip('그룹 품목과 자사 품목의 보고서를 비교해요.<br>분석이 필요한 품목은 비용을 먼저 보여줘요.')}>비교 보고서 만들기</button>${p.cmp_id?`<a class="btn btn-sm" href="review-compare.html?cmp=${esc(p.cmp_id)}&proj=${esc(p.id)}">비교 보고서</a>`:''}<button class="btn btn-sm" data-pjadd="${esc(p.id)}">+ 품목</button><button class="btn btn-sm btn-ico" data-pjset="${esc(p.id)}" title="그룹 설정 · 닫기">⚙</button></span></summary>
        ${L.length?grid(L,p.id):DND?grid([],p.id,'아직 품목이 없어요. <b>+ 품목</b>을 누르거나, 다른 그룹의 카드를 끌어다 놓으세요.'):`<div class="mc-none">${gs.length?'검색에 맞는 품목이 없어요.':'아직 품목이 없어요. <b>+ 품목</b>을 눌러 품목과 판매페이지 주소를 넣어 주세요.'}</div>`}</details>`;}).join('');
    const LL=loose.filter(hit);
    if(LL.length||(DND&&act.length))h+=`<details class="mg none" open data-gname=""><summary><span class="mg-n"${tip('품목 ⚙ 설정에서 그룹을 고르거나, 카드를 끌어 그룹으로 옮길 수 있어요')}>${PROJ_OK&&PROJS.length?'그룹 없음':'품목'}</span><span class="hint">${LL.length}개</span></summary>${grid(LL,'','그룹에서 뺄 품목을 여기로 끌어다 놓으세요.')}</details>`;
    if(un&&!q)h+=`<details class="mg none" open><summary><span class="mg-n"${tip('북마클릿 등으로 모은, 아직 품목이 없는 판매페이지예요.<br>같은 품목끼리 체크하고 품목을 골라 묶어 주세요.')}>품목 미지정</span><span class="hint">판매페이지 ${un.list.length}개</span></summary><div class="grp un"><div class="un-bar un-bar2"><span class="hint" id="un-cnt"></span><select id="un-prod" data-none="묶을 품목 고르기">${prodOptions('','묶을 품목 고르기')}</select><button class="btn btn-sm btn-primary" id="un-go" disabled>품목으로 묶기</button></div><div class="grp-rows">${un.list.map(x=>rowHTML(x,true)).join('')}</div></div></details>`;
    if(arc.length&&!q)h+=`<details class="mg none arc"><summary><span class="mg-n">닫은 그룹</span><span class="hint">${arc.length}개</span></summary><div class="arc-list">${arc.map(p=>`<div class="arc-row"><span class="arc-n">${esc(p.name)}</span><span class="hint">품목 ${inP(p.id).length}개</span><span style="flex:1"></span>${p.cmp_id?`<a class="btn btn-sm" href="review-compare.html?cmp=${esc(p.cmp_id)}&proj=${esc(p.id)}">비교 보고서</a>`:''}<button class="btn btn-sm" data-pjarc="${esc(p.id)}">다시 열기</button></div>`).join('')}</div></details>`;
    if(!h)h='<div class="sc-empty">'+(q?'검색에 맞는 그룹 · 품목이 없어요.':'아직 그룹이 없어요. 오른쪽 위 <b>+ 새 그룹</b>로 시작해 보세요.')+'</div>';
    return h;}
  // 리뷰 수집함 그리기 (검색 · 미분석 수 계산 뒤에는 이것만 다시)
  function renderSrc(){const b=$('src-list');TIP={};b.innerHTML=sourcesHTML();
    const on=(sel,fn)=>b.querySelectorAll(sel).forEach(x=>x.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();fn(x);}));
    on('[data-mupd]',x=>{const g=GROUPS[+x.dataset.mupd];openUpd([g],g.name+' — 분석');});
    on('[data-mcol]',x=>{const g=GROUPS[+x.dataset.mcol];startJobs(g.list.filter(canFetch).map(specOf));});
    on('[data-chm]',x=>{const[i,c]=x.dataset.chm.split('|');openChModal(GROUPS[+i],c);});
    on('[data-kwv]',x=>{const v=x.dataset.kwv,i=v.indexOf('|'),j=v.indexOf('|',i+1);openKwReviews(GROUPS[+v.slice(0,i)],v.slice(i+1,j),v.slice(j+1));});
    on('[data-gset]',x=>editGroup(GROUPS[+x.dataset.gset]));
    on('[data-fetch]',x=>{const s=byId(x.dataset.fetch);startJobs([specOf(s)]);});
    on('[data-view1]',x=>{const s=byId(x.dataset.view1);viewGroup([s],srcName(s)+' · '+s.channel,'');});
    on('[data-ana1]',x=>goAnalyze([byId(x.dataset.ana1)]));
    on('[data-set]',x=>editSrc(byId(x.dataset.set)));
    on('[data-del]',x=>delSrc(byId(x.dataset.del)));
    on('[data-pjset]',x=>editProject(PROJS.find(p=>p.id===x.dataset.pjset)));
    on('[data-pjadd]',x=>openOwnAdd((PROJS.find(p=>p.id===x.dataset.pjadd)||{}).name||''));
    on('[data-pjcmp]',x=>openCompare(PROJS.find(p=>p.id===x.dataset.pjcmp)));
    on('[data-pjarc]',x=>archiveProject(PROJS.find(q=>q.id===x.dataset.pjarc)));
    b.querySelectorAll('summary a').forEach(a=>a.addEventListener('click',e=>e.stopPropagation()));
    b.querySelectorAll('[data-un]').forEach(c=>c.addEventListener('change',()=>{c.checked?selUn.add(c.dataset.un):selUn.delete(c.dataset.un);c.closest('.src-row').classList.toggle('on',c.checked);updUn();}));
    if($('un-prod')){bindProdSel($('un-prod'));$('un-prod').addEventListener('change',updUn);$('un-prod').addEventListener('pick',updUn);
      $('un-go').addEventListener('click',async()=>{const pid=$('un-prod').value;if(!pid||pid==='__new'||!selUn.size)return;
        try{await assignProduct([...selUn],pid);selUn.clear();flash('✓ 품목으로 묶었어요');loadAll();}catch(e){alert('묶기 실패: '+(e.message||e));}});
      updUn();}
    bindDnd(b);if(JOB||BATCH)busy(true);}
  async function archiveProject(p,to){if(to==null)to=!p.archived;
    const{error}=await sb.from('review_projects').update({archived:to,updated_at:new Date().toISOString()}).eq('id',p.id);if(error){alert('실패: '+error.message);return false;}
    flash(to?'그룹을 닫았어요 (맨 아래 닫은 그룹에 보관)':'그룹을 다시 열었어요');loadAll();return true;}
  // 조사 만들기 · 설정
  function editProject(p){const isNew=!p;p=p||{};
    $('pj-title').textContent=isNew?'새 그룹':'그룹 설정';
    $('pj-name').value=p.name||'';$('pj-note').value=p.note||'';
    $('pj-own').innerHTML='<option value="">— 고르지 않음 —</option>'+PRODS.filter(x=>x.is_own).map(x=>`<option value="${esc(x.id)}"${x.id===p.own_product_id?' selected':''}>${esc(x.name)}</option>`).join('');
    const setOpts=cur=>'<option value="">— 고르지 않음 —</option>'+SETS.map(x=>`<option value="${esc(x.id)}"${x.id===cur?' selected':''}>${esc(x.name)}</option>`).join('');
    $('pj-set').innerHTML=setOpts(p.keyword_set_id);
    // 자사 품목을 고르면 그 품목의 사전을 기본으로 (같은 사전이어야 비교가 정확해요)
    $('pj-own').onchange=()=>{if($('pj-set').value)return;const so=SRC.find(x=>x.product_id===$('pj-own').value&&x.keyword_set_id);if(so)$('pj-set').value=so.keyword_set_id;};
    $('pj-del').style.display=$('pj-arc').style.display=isNew?'none':'';$('pj-arc').textContent=p.archived?'다시 열기':'그룹 닫기';
    $('pj-arc').onclick=async()=>{if(!p.archived&&!confirm(`"${p.name}" 그룹을 닫을까요?\n품목과 리뷰는 그대로 두고 맨 아래 '닫은 그룹'으로 접어 둬요.`))return;if(await archiveProject(p))$('pj-bg').classList.remove('show');};
    $('pj-bg').classList.add('show');setTimeout(()=>$('pj-name').focus(),50);
    $('pj-save').onclick=async()=>{const name=$('pj-name').value.trim();if(!name){$('pj-name').focus();flash('그룹 이름을 넣어 주세요');return;}
      const row={name,note:$('pj-note').value.trim()||null,own_product_id:$('pj-own').value||null,keyword_set_id:$('pj-set').value||null,updated_at:new Date().toISOString()};
      let id=p.id;
      if(isNew){const{data,error}=await sb.from('review_projects').insert(row).select('*').single();if(error){alert('만들기 실패: '+error.message+(/review_projects/.test(error.message)?' (관리자: db/review_projects.sql 실행 필요)':''));return;}id=data.id;}
      else{const{error}=await sb.from('review_projects').update(row).eq('id',id);if(error){alert('저장 실패: '+error.message);return;}}
      if(row.keyword_set_id&&row.keyword_set_id!==p.keyword_set_id){await applyProjSet(id,row.keyword_set_id);}
      $('pj-bg').classList.remove('show');flash(isNew?'✓ 그룹을 만들었어요':'✓ 저장했어요');
      if(isNew&&$('u-proj')){await loadAll();$('u-proj').value=id;refreshProdSel();return;}
      loadAll();};
    $('pj-del').onclick=async()=>{if(!confirm(`"${p.name}" 그룹을 지울까요?\n품목과 리뷰는 그대로 두고 '그룹 없음'으로 옮겨요.`))return;
      const{error}=await sb.from('review_projects').delete().eq('id',p.id);if(error){alert('삭제 실패: '+error.message);return;}
      $('pj-bg').classList.remove('show');flash('그룹을 지웠어요');loadAll();};}
  // 조사 사전을 조사 품목의 판매페이지에 연결
  async function applyProjSet(projId,setId){const pids=PRODS.filter(x=>x.project_id===projId).map(x=>x.id);if(!pids.length||!setId)return;
    await sb.from('review_sources').update({keyword_set_id:setId}).in('product_id',pids);}
  // 조사에 품목 넣기: 조사에 안 든 품목 고르기 + 새 품목
  function addToProject(p){
    const cand=PRODS.filter(x=>!x.is_own&&x.project_id!==p.id);
    $('pi-title').textContent=p.name+' — 품목 넣기';
    $('pi-list').innerHTML=cand.length?cand.map(x=>{const n=sum(SRC.filter(z=>z.product_id===x.id)),o=x.project_id&&PROJS.find(q=>q.id===x.project_id);return `<label class="ana-row"><input type="checkbox" value="${esc(x.id)}"><span class="ana-nm">${esc(x.name)}</span><span class="hint">${o?'지금: '+esc(o.name)+' · ':''}리뷰 ${nf(n)}건</span></label>`;}).join(''):'<div class="sc-empty">넣을 수 있는 품목이 없어요. 아래에 새 품목 이름을 넣어 주세요.</div>';
    $('pi-new').value='';$('pi-bg').classList.add('show');
    $('pi-go').onclick=async()=>{const ids=[...$('pi-list').querySelectorAll('input:checked')].map(x=>x.value),nm=$('pi-new').value.trim();
      if(!ids.length&&!nm){flash('품목을 고르거나 새 품목 이름을 넣어 주세요');return;}
      try{if(ids.length){const{error}=await sb.from('review_products').update({project_id:p.id}).in('id',ids);if(error)throw error;PRODS.forEach(x=>{if(ids.includes(x.id))x.project_id=p.id;});}
        if(nm){const ex=PRODS.find(x=>x.name.toLowerCase()===nm.toLowerCase());if(ex&&ex.is_own){alert('"'+ex.name+'"은(는) 자사 품목이에요. 자사 품목은 그룹 설정의 비교 대상으로 고르세요.');return;}
          if(ex){const{error}=await sb.from('review_products').update({project_id:p.id}).eq('id',ex.id);if(error)throw error;ex.project_id=p.id;}else await makeProduct(nm,false,p.id);}
        if(p.keyword_set_id)await applyProjSet(p.id,p.keyword_set_id);
        $('pi-bg').classList.remove('show');flash('✓ 그룹에 넣었어요');loadAll();}catch(e){alert('실패: '+(e.message||e));}};}
  // 비교 보고서: 자사 품목 + 조사 품목의 모니터링 보고서를 비교. 보고서가 없거나 새 리뷰가 있으면 먼저 차례로 만들어요
  function openCompare(p){
    const own=p.own_product_id&&prodOf(p.own_product_id);
    const items=(own?[own]:[]).concat(PRODS.filter(x=>x.project_id===p.id&&!x.is_own));
    if(items.length<2){alert(own?'그룹에 경쟁 품목을 하나 이상 넣어 주세요.':'비교할 품목이 2개 이상 있어야 해요. 그룹 설정에서 비교 대상 자사 품목을 고르거나, 품목을 더 넣어 주세요.');return;}
    const info=x=>{const srcs=SRC.filter(z=>z.product_id===x.id),m=MONR[x.id],n=sum(srcs);
      const stale=m&&srcs.some(z=>z.last_added>0&&z.last_ingest_at&&z.last_ingest_at>(m.updated_at||m.created_at||''));
      const setOk=srcs.some(z=>z.keyword_set_id)||(x.id!==(own||{}).id&&!!p.keyword_set_id);
      return {x,srcs,m,n,stale,setOk};};
    const L=items.map(info);
    $('pc-title').textContent=p.name+' — 비교 보고서';
    let nOn=0;const ready=r=>r.srcs.length&&(r.m||r.setOk);L.forEach(r=>{r.on=ready(r)&&nOn<4;if(r.on)nOn++;});
    $('pc-list').innerHTML=L.map((r,i)=>`<label class="ana-row"><input type="checkbox" value="${i}" ${r.on?'checked':''} ${own&&i===0&&r.on?'disabled':''}>
      <span class="ana-nm">${own&&i===0?'<span class="pj-own">자사</span> ':''}${esc(r.x.name)}<div class="hint">${!r.srcs.length?'<span class="warn">판매페이지 없음</span>':r.m?`보고서 있음 · 분석 ${nf(r.m.review_count)}건${r.stale?' · <b>새 리뷰 반영</b>':''}`:`<b>보고서 새로 만들기</b> · 리뷰 ${nf(r.n)}건`}${r.srcs.length&&!r.m&&!r.setOk?' · <span class="warn">사전 없음</span>':''}</div></span></label>`).join('');
    const sel=()=>[...$('pc-list').querySelectorAll('input:checked')].map(x=>L[+x.value]);
    const upd=()=>{const S=sel(),todo=S.filter(r=>!r.m||r.stale),newN=S.filter(r=>!r.m).reduce((a,r)=>a+r.n,0),bad=S.filter(r=>!r.srcs.length||(!r.m&&!r.setOk));
      $('pc-scope-row').style.display=S.some(r=>!r.m)?'':'none';
      const sc=$('pc-scope').value,factor=sc==='all'?1:sc==='1y'?0.6:0.4;
      $('pc-msg').innerHTML=bad.length?`<span class="warn">${bad.map(r=>esc(r.x.name)).join(', ')}: ${bad.some(r=>!r.srcs.length)?'판매페이지를 넣거나 ':''}그룹 설정에서 키워드 사전을 골라 주세요.</span>`:
        S.length<2?'2개 이상 골라 주세요.':S.length>4?'<span class="warn">한 번에 4개까지 비교할 수 있어요.</span>':
        todo.length?`보고서 ${todo.length}개를 먼저 ${todo.some(r=>!r.m)?'만들고':'분석하고'} 비교해요.${newN?` 새로 만드는 보고서 비용은 대략 ${nf(Math.max(1,Math.round(newN*factor*0.5)))}원이에요.`:''} 분석 화면이 차례로 넘어가니 창을 닫지 마세요.`:'모든 품목에 보고서가 있어요. 바로 비교해요.';
      $('pc-go').disabled=!!bad.length||S.length<2||S.length>4;$('pc-go').textContent=todo.length?`보고서 ${todo.length}개 ${todo.some(r=>!r.m)?'만들고':'분석하고'} 비교하기`:'비교 보기';};
    $('pc-list').querySelectorAll('input').forEach(x=>x.addEventListener('change',upd));$('pc-scope').onchange=upd;upd();
    $('pc-bg').classList.add('show');
    $('pc-go').onclick=async()=>{const S=sel();$('pc-go').disabled=true;
      try{if(p.keyword_set_id){const pids=S.filter(r=>r.x.id!==(own||{}).id&&!r.m).map(r=>r.x.id);if(pids.length)await sb.from('review_sources').update({keyword_set_id:p.keyword_set_id}).in('product_id',pids).is('keyword_set_id',null);}}catch(_){}
      const cmpUrl='review-compare.html?mon='+S.map(r=>r.x.id).join(',')+'&proj='+p.id+(own&&S[0].x.id===own.id?'&base=0':'');
      const todo=S.filter(r=>!r.m||r.stale).map(r=>r.x.id);
      if(!todo.length){location.href=cmpUrl;return;}
      location.href='review-analyzer.html?monitor='+todo[0]+'&run=1&scope='+$('pc-scope').value+(todo.length>1?'&queue='+todo.slice(1).join(','):'')+'&done='+encodeURIComponent(cmpUrl);};}
  // ── 품목 모니터링: 품목 20개 이상을 한눈에 — 그룹별 2열 카드, 자세한 내용은 마우스를 올리면 뜨는 카드(TIP)로 ──
  const pct=(a,b)=>b?Math.round(a/b*100):0;
  // 변화 알림: 최근 30일 부정 언급률이 이전 3개월보다 뚜렷이 높거나, 부정 키워드가 늘었을 때
  function trendOf(g){const m=MONR[g.pid],t=m&&m.summary&&m.summary.trend;if(!t||!t.recent||!t.prev)return null;
    const R=t.recent,P=t.prev,rr=R.n?R.neg/R.n:0,pr=P.n?P.neg/P.n:0;
    const kws=R.n>=10&&P.n>=20?Object.keys(R.kw||{}).map(k=>({k,c:R.kw[k],d:R.kw[k]/R.n-((P.kw||{})[k]||0)/P.n})).filter(x=>x.c>=3&&x.d>=0.03).sort((a,b)=>b.d-a.d).slice(0,3):[];
    const up=R.n>=10&&P.n>=20&&rr-pr>=0.05&&rr>=pr*1.3;
    return {rr,pr,R,P,kws,up,alert:up||kws.length>0,asOf:t.asOf};}
  const daysSince=iso=>iso?Math.floor((Date.now()-new Date(iso).getTime())/864e5):null;
  const isOld=g=>g.list.length>0&&(daysSince(g.lastIngest)==null||daysSince(g.lastIngest)>=7);
  const needUpd=g=>{const P=PEND[g.pid];return !!(MONR[g.pid]&&P&&P.ready&&P.n>0);}; // 보고서에 아직 반영 안 된 새 리뷰가 있음
  const isWarn=g=>{const t=trendOf(g);return !!(t&&t.alert);};
  // 마우스를 올리면 뜨는 카드: TIP[id] = html
  let TIP={},tipSeq=0;const tip=html=>{const id='t'+(++tipSeq);TIP[id]=html;return ` data-tip="${id}"`;};
  const tipRow=(l,v)=>`<div class="tc-r"><span>${l}</span><b>${v}</b></div>`;
  (function(){const el=document.createElement('div');el.className='tipcard';document.body.appendChild(el);let cur=null;
    const hide=()=>{el.classList.remove('show');cur=null;};
    document.addEventListener('mouseover',e=>{const t=e.target.closest&&e.target.closest('[data-tip]');if(!t){if(cur)hide();return;}if(t===cur)return;const h=TIP[t.dataset.tip];if(!h){hide();return;}
      cur=t;el.innerHTML=h;el.classList.add('show');const r=t.getBoundingClientRect(),w=el.offsetWidth,hh=el.offsetHeight;
      let x=Math.min(Math.max(8,r.left),window.innerWidth-w-8),y=r.bottom+6;if(y+hh>window.innerHeight-8)y=Math.max(8,r.top-hh-6);
      el.style.left=x+'px';el.style.top=y+'px';});
    window.addEventListener('scroll',hide,true);})();
  const MF={q:'',only:''};// 검색어 · 보기(주의/수집 필요)
  const pctS=x=>Math.round(x*100)+'%';
  function kwChips(g,pol){const m=MONR[g.pid],s=(m&&m.summary)||{},L=(s[pol]||[]).slice(0,3);
    if(!L.length)return '<span class="hint">없음</span>';
    return L.map((k,i)=>`<button class="kw-c ${pol}" data-kwv="${GROUPS.indexOf(g)}|${pol}|${esc(k.keyword)}" title="${esc(k.keyword)} — 눌러서 리뷰 원문 보기"><i>${i+1}</i><span>${esc(k.keyword)}</span><em>${nf(k.count)}</em></button>`).join('');}
  function monCardHTML(g,gi){const m=MONR[g.pid],s=(m&&m.summary)||{},sp=s.sentSplit,tot=sp?(sp.pos+sp.neg+sp.mix+sp.none):0,t=trendOf(g),dn=daysSince(g.lastIngest),nF=g.list.filter(canFetch).length;
    const scope=m&&(m.scope_from||m.scope_to)?`${m.scope_from||'처음'} ~ ${m.scope_to||'지금'}`:'전체 기간';
    const nameTip=tip(`<div class="tc-h">${esc(g.name)}</div>${tipRow('리뷰',nf(g.total)+'건')}${tipRow('최근 리뷰',esc(fmtD(g.latest)||'-'))}${tipRow('마지막 수집',g.lastIngest?esc(when(g.lastIngest)):'-')}${m?tipRow('보고서 업데이트',esc(when(m.updated_at||m.created_at)))+tipRow('보고서 범위',esc(scope))+tipRow('분석한 리뷰',nf(m.review_count)+'건'):tipRow('보고서','없음')}${tipRow('키워드 사전',g.setId?esc(sName(g.setId)):'연결 안 됨')}<div class="tc-f">${m?'눌러서 보고서 보기':'눌러서 보고서 만들기'}</div>`);
    const badges=[t&&t.alert?`<span class="mb red"${tip(`<div class="tc-h">⚠ ${t.up?'부정 언급이 늘었어요':'늘어난 부정 키워드'}</div>${tipRow('최근 30일 부정 언급',pctS(t.rr))}${tipRow('이전 3개월',pctS(t.pr))}${t.kws.map(k=>tipRow(esc(k.k),'+'+Math.round(k.d*100)+'%p · '+nf(k.c)+'건')).join('')}<div class="tc-f">${esc((t.asOf||'').slice(5).replace('-','/'))} 기준 · 최근 30일 리뷰 ${nf(t.R.n)}건</div>`)}>⚠ ${t.up?'부정 증가':'부정 키워드 증가'}</span>`:'',
      isOld(g)?`<span class="mb gray"${tip('7일 넘게 새 리뷰를 가져오지 않았어요.')}>${dn==null?'수집 전':dn+'일째 미수집'}</span>`:''].join('');
    const chs=Object.entries(g.chs).sort((a,b)=>chRank(a[0])-chRank(b[0])).map(([c,n])=>{const ss=g.list.filter(x=>x.channel===c);
      return `<button class="ch-chip btn-ch" data-chm="${gi}|${esc(c)}"${tip(ss.map(x=>`<div class="tc-h">${esc(c)} · ${esc(srcName(x))}</div>${tipRow('리뷰',nf(x.review_count)+'건')}${tipRow('최근 리뷰',esc(fmtD(LD[x.id])||'-'))}${tipRow('마지막 수집',x.last_ingest_at?esc(when(x.last_ingest_at)):'-')}${x.last_added?tipRow('지난 수집','+'+nf(x.last_added)+'건'):''}`).join('')+'<div class="tc-f">눌러서 판매페이지 관리 · 리뷰 보기</div>')}>${esc(c)} <b>${nf(n)}</b></button>`;}).join('');
    const stats=!m?`<div class="mc-none">${g.list.length?'아직 보고서가 없어요. <b>보고서 만들기</b>로 분석할 기간을 고르면 예상 비용을 먼저 보여줘요.':'채널 옆 <b>+</b>를 눌러 판매페이지를 넣고 리뷰부터 가져와 주세요.'}</div>`:
      `<div class="mc-stats"><span class="st"${tip(tipRow('분석한 리뷰',nf(m.review_count)+'건')+tipRow('별점 있는 리뷰',nf(s.ratingN||0)+'건')+Object.entries(s.chanRating||{}).sort((a,b)=>chRank(a[0])-chRank(b[0])).map(([c,v])=>tipRow(esc(c)+(isKakaoCh(c)?' *':''),'★ '+(+v).toFixed(2))).join('')+(g.list.some(x=>isKakaoCh(x.channel))?`<div class="tc-f">* ${KAKAO_TT}</div>`:''))}><b>★ ${s.ratingAvg!=null?(+s.ratingAvg).toFixed(2):'-'}</b></span>${sp?`<span class="st pos"${tip(tipRow('긍정만',nf(sp.pos)+'건')+tipRow('긍정+부정 함께',nf(sp.mix)+'건')+tipRow('분석한 리뷰',nf(tot)+'건')+'<div class="tc-f">긍정 언급 = 긍정 키워드가 하나라도 있는 리뷰</div>')}>긍정 <b>${pct(sp.pos+sp.mix,tot)}%</b></span><span class="st neg"${tip(tipRow('부정만',nf(sp.neg)+'건')+tipRow('긍정+부정 함께',nf(sp.mix)+'건')+tipRow('분석한 리뷰',nf(tot)+'건')+'<div class="tc-f">부정 언급 = 부정 키워드가 하나라도 있는 리뷰</div>')}>부정 <b>${pct(sp.neg+sp.mix,tot)}%</b></span>`:''}${t&&t.P.n>0&&t.R.n>0?(()=>{const cmp=t.P.n>=20&&t.R.n>=10,d=t.rr-t.pr,dp=Math.round(d*100),ar=cmp&&dp!==0?(dp>0?`<i class="ar up">+${dp}%p</i>`:`<i class="ar dn">${dp}%p</i>`):'';
        return `<span class="st${t.alert?' up':''}"${tip(tipRow('최근 30일 부정 언급',pctS(t.rr)+' ('+nf(t.R.neg)+'/'+nf(t.R.n)+'건)')+tipRow('그 전 3개월',pctS(t.pr)+' ('+nf(t.P.neg)+'/'+nf(t.P.n)+'건)')+`<div class="tc-f">${cmp?'최근 30일 리뷰 중 부정 키워드가 있는 리뷰 비율 · +/−%p는 그 전 3개월(31~120일 전) 비율과의 차이':'이전 리뷰가 적어(20건 미만) 비교하지 않았어요'} · ${esc((t.asOf||'').slice(5).replace('-','/'))} 기준</div>`)}>최근 30일 부정 <b>${pctS(t.rr)}</b> ${ar}</span>`;})():''}</div>
      <div class="mc-kw"><span class="kl pos">긍정</span><div class="kws">${kwChips(g,'pos')}</div></div>
      <div class="mc-kw"><span class="kl neg">부정</span><div class="kws">${kwChips(g,'neg')}</div></div>`;
    return `<div class="mc${t&&t.alert?' warn':''}"${DND?' data-dnd="1"':''} data-pid="${esc(g.pid)}" data-name="${esc(g.name.toLowerCase())}">
      <div class="mc-head">${DND?`<span class="dh" title="카드를 끌어서 순서 바꾸기 · 다른 그룹으로 옮기기">⠿</span>`:''}<div class="mc-name"><a class="mc-link" href="review-analyzer.html?monitor=${esc(g.pid)}"${nameTip}>${esc(g.name)}</a>${badges}</div>
        <div class="mc-btns"><button class="btn btn-sm" data-mcol="${gi}" ${nF?'':'disabled data-off="1"'}${tip(nF?'판매페이지 '+nF+'곳에서 새 리뷰만 가져와요 (비용 없음)':'가져올 판매페이지가 없어요')}>수집</button>${updBtnHTML(g,gi)}<button class="btn btn-sm btn-ico" data-gset="${gi}" title="설정">⚙</button></div></div>
      <div class="mc-chs">${chs}<button class="ch-chip ch-add" data-chm="${gi}|"${tip('판매페이지 추가 · 관리')}>+</button></div>
      ${stats}</div>`;}
  // ── 보고서 업데이트 전에 '새 리뷰 몇 건 · 약 얼마'를 보여 주고 직접 결정 ──
  // 새 리뷰 = 보고서에서 마지막으로 분석한 리뷰보다 나중에 들어온 리뷰(보고서 기간 안, 내용 있는 것)
  const PEND={};let pendSeq=0;
  const estKRW=(ch,n)=>{if(!n)return 0;const reqN=Math.ceil(n/20),inTok=ch/1.7+n*8+reqN*(320+200),outTok=n*18;return (inTok/1e6*2+outTok/1e6*10)*1450;}; // 분석기와 같은 계산(사전 길이는 평균값)
  const won=k=>k<10?(k<0.05?'0':k.toFixed(1))+'원':Math.round(k).toLocaleString('ko-KR')+'원';
  async function calcPending(g){const m=MONR[g.pid];if(!m||!g.list.length){PEND[g.pid]={ready:true,n:0,cost:0,noRep:!m};return;}
    try{const{data:mx,error:e1}=await sb.from('review_analysis_items').select('row_no').eq('analysis_id',m.id).order('row_no',{ascending:false}).limit(1);if(e1)throw e1;
      const maxRow=mx&&mx[0]?+mx[0].row_no:0,ids=g.list.map(x=>x.id),rows=[];
      for(let f=0;f<20000;f+=1000){const{data,error}=await sb.from('review_records').select('id,title,content,review_date').in('source_id',ids).gt('id',maxRow).order('id').range(f,f+999);if(error)throw error;rows.push(...(data||[]));if(!data||data.length<1000)break;}
      const seen=new Set();let ch=0,n=0;rows.forEach(r=>{const d=normD(r.review_date);if(m.scope_from&&d&&d<m.scope_from)return;if(m.scope_to&&d&&d>m.scope_to)return;const t=[r.title,r.content].filter(Boolean).join(' ').replace(/\s+/g,' ').trim();if(!t||seen.has(t))return;seen.add(t);ch+=t.length;n++;});
      PEND[g.pid]={ready:true,n,cost:estKRW(ch,n)};}catch(e){PEND[g.pid]={ready:true,err:e.message||String(e),n:0,cost:0};}}
  async function calcAllPending(){const my=++pendSeq;const L=GROUPS.filter(g=>g.pid);L.forEach(g=>{if(!PEND[g.pid])PEND[g.pid]={ready:false};});
    const draw=()=>{if(my!==pendSeq)return;if(document.body.classList.contains('dnd-on'))setTimeout(draw,400);else (IS_MON?renderMon:renderSrc)();}; // 끄는 중에는 다시 그리지 않음
    for(let i=0;i<L.length;i+=5){await Promise.all(L.slice(i,i+5).map(calcPending));if(my!==pendSeq)return;draw();}}
  function updBtnHTML(g,gi){const m=MONR[g.pid],P=PEND[g.pid]||{};
    if(!m)return g.list.length?`<a class="btn btn-sm btn-primary" href="review-analyzer.html?monitor=${esc(g.pid)}"${tip('처음 보고서는 분석할 기간을 고른 뒤 만들어요.<br>만들기 전에 예상 비용을 보여줘요.')}>보고서 만들기</a>`:'';
    if(!P.ready)return '<button class="btn btn-sm" disabled data-off="1">확인 중…</button>';
    if(P.err)return `<a class="btn btn-sm" href="review-analyzer.html?monitor=${esc(g.pid)}"${tip('미분석 리뷰 수를 확인하지 못했어요: '+esc(P.err))}>분석</a>`;
    if(!P.n)return `<button class="btn btn-sm" disabled data-off="1"${tip('수집한 리뷰를 모두 분석해 보고서에 반영했어요')}>분석 완료</button>`;
    return `<button class="btn btn-sm btn-primary" data-mupd="${gi}"${tip('아직 분석하지 않은 리뷰 '+nf(P.n)+'건을 분석해 보고서에 더해요 · 예상 비용 약 '+won(P.cost)+'<br>누르면 한 번 더 확인해요')}>분석 · ${nf(P.n)}건 · 약 ${won(P.cost)}</button>`;}
  // 업데이트 확인 창: 품목별 새 리뷰 · 예상 비용을 보고 골라서 업데이트
  function openUpd(list,title){
    const L=list.filter(g=>MONR[g.pid]&&PEND[g.pid]&&PEND[g.pid].ready&&PEND[g.pid].n>0),noRep=list.filter(g=>!MONR[g.pid]&&g.list.length);
    $('up-title').textContent=title||'분석할 품목 고르기';
    if(!L.length){$('up-list').innerHTML='<div class="sc-empty">분석할 리뷰가 없어요. 모든 품목이 분석 완료예요.</div>'+(noRep.length?`<p class="hint mt8">보고서가 아직 없는 품목: ${noRep.map(g=>esc(g.name)).join(', ')} — 카드의 <b>보고서 만들기</b>에서 기간을 골라 만들어요.</p>`:'');$('up-foot').style.display='none';$('up-bg').classList.add('show');return;}
    $('up-foot').style.display='';
    $('up-list').innerHTML=`<label class="ana-row up-all"${L.length>1?'':' style="display:none"'}><input type="checkbox" id="up-chk-all" checked><span class="ana-nm"><b>전체 선택</b></span></label>`+L.map(g=>{const P=PEND[g.pid];return `<label class="ana-row"><input type="checkbox" value="${esc(g.pid)}" checked><span class="ana-nm">${esc(g.name)}</span><span class="up-n">미분석 <b>${nf(P.n)}</b>건</span><span class="up-c">약 <b>${won(P.cost)}</b></span></label>`;}).join('')
      +(noRep.length?`<p class="hint mt8">보고서가 아직 없어 빠진 품목: ${noRep.map(g=>esc(g.name)).join(', ')}</p>`:'');
    const sel=()=>[...$('up-list').querySelectorAll('input[value]:checked')].map(x=>x.value);
    const upd=()=>{const S=sel(),n=S.reduce((a,p)=>a+PEND[p].n,0),c=S.reduce((a,p)=>a+PEND[p].cost,0);
      $('up-sum').innerHTML=S.length?`${S.length}개 품목 · 미분석 <b>${nf(n)}</b>건 · 예상 비용 <b>약 ${won(c)}</b>`:'분석할 품목을 골라 주세요';
      $('up-go').disabled=!S.length;$('up-go').textContent=S.length?`${S.length}개 분석 · 약 ${won(c)}`:'분석';$('up-chk-all').checked=S.length===L.length;};
    $('up-list').querySelectorAll('input[value]').forEach(x=>x.addEventListener('change',upd));
    $('up-chk-all').addEventListener('change',()=>{$('up-list').querySelectorAll('input[value]').forEach(x=>x.checked=$('up-chk-all').checked);upd();});
    upd();$('up-bg').classList.add('show');
    $('up-go').onclick=()=>{const S=sel();if(!S.length)return;$('up-bg').classList.remove('show');
      const q=new URLSearchParams({monitor:S[0],run:'1'});if(S.length>1)q.set('queue',S.slice(1).join(','));q.set('done',IS_MON?'review-monitor.html':'review-sources.html');location.href='review-analyzer.html?'+q.toString();};}
  // 전체 수집 + 업데이트: 모든 품목의 새 리뷰를 가져온 뒤(비용 없음), 업데이트할 품목을 비용을 보고 골라요
  function collectAll(then){const L=GROUPS.filter(g=>g.pid),specs=L.flatMap(g=>g.list.filter(canFetch).map(specOf));
    if(!specs.length){if(then)then();return;}
    startJobs(specs,async R=>{if(!R.some(r=>r.ok))return;$('job-text').textContent+='\n미분석 리뷰 수를 세는 중...';
      await loadAll(true);if(then)then();});}
  // 그룹별로 묶어 그리기 (그룹은 품목 설정에서 정해요)
  function monitorHTML(){
    const q=MF.q.trim().toLowerCase(),vis=GROUPS.filter(g=>g.pid&&(!q||g.name.toLowerCase().includes(q))&&(MF.only!=='warn'||isWarn(g)||needUpd(g))&&(MF.only!=='old'||isOld(g)));
    const nW=GROUPS.filter(g=>isWarn(g)||needUpd(g)).length,nO=GROUPS.filter(isOld).length;
    $('mf-cnt').innerHTML=[['','전체 '+GROUPS.length],['warn','확인 필요 '+nW],['old','7일+ 미수집 '+nO]].map(([k,l])=>`<button class="ch-f${MF.only===k?' on':''}${k&&(k==='warn'?nW:nO)?' hot':''}" data-mf="${k}">${l}</button>`).join('');
    if(!vis.length)return '<div class="sc-empty">조건에 맞는 품목이 없어요.</div>';
    const by=new Map();vis.forEach(g=>{const k=(prodOf(g.pid)||{}).mon_group||'';if(!by.has(k))by.set(k,[]);by.get(k).push(g);});
    const gi0=k=>{const i=MGS.findIndex(x=>x.name===k);return i<0?1e6:i;};
    const keys=[...by.keys()].sort((a,b)=>(!a)-(!b)||gi0(a)-gi0(b)||a.localeCompare(b,'ko',{numeric:true})),many=keys.length>1||keys[0];
    DND=ORDER_OK&&!q&&!MF.only; // 검색 · 보기 필터 중에는 순서 바꾸기 끔
    return keys.map(k=>{const L=by.get(k),w=L.filter(isWarn).length,body=`<div class="mc-grid" data-gkey="${esc(k)}">${L.map(g=>monCardHTML(g,GROUPS.indexOf(g))).join('')}</div>`;
      if(!many)return body;
      return `<details class="mg${k?'':' none'}" open data-gname="${esc(k)}"><summary${DND&&k?' data-dnd="1"':''}>${DND&&k?`<span class="dh" title="그룹 이름 줄을 끌어서 그룹 순서 바꾸기">⠿</span>`:''}<span class="mg-n">${esc(k||'그룹 없음')}</span><span class="hint">${L.length}개</span>${w?`<span class="mb red">⚠ ${w}</span>`:''}</summary>${body}</details>`;}).join('');}
  // 채널 칩을 누르면: 판매페이지 목록(새 리뷰 가져오기 · 설정 · 삭제) + 주소 추가 + 리뷰 보기
  function openChModal(g,ch){
    const gi=GROUPS.indexOf(g),list=ch?g.list.filter(s=>s.channel===ch):g.list;
    $('chm-title').textContent=g.name+(ch?' · '+ch:' · 판매페이지');
    $('chm-body').innerHTML=`<div class="grp-rows">${list.map(s=>rowHTML(s,false)).join('')||'<div class="sc-empty">아직 판매페이지가 없어요.</div>'}</div>
      <div class="src-row mp-add"><input type="url" id="chm-url" placeholder="판매페이지 주소 추가 (컬리 · 쿠팡 · 네이버 · 카카오)"><button class="btn btn-sm" id="chm-add">추가하고 리뷰 가져오기</button></div>
      ${g.list.length?`<div style="display:flex;gap:6px;justify-content:flex-end;margin-top:12px;">${ch&&g.list.length>list.length?`<button class="btn btn-sm" id="chm-all">모든 채널 보기</button>`:''}<button class="btn btn-sm" id="chm-view">${ch?esc(ch)+' ':''}리뷰 보기</button></div>`:''}`;
    $('chm-bg').classList.add('show');
    const B=$('chm-body'),on=(sel,fn)=>B.querySelectorAll(sel).forEach(x=>x.addEventListener('click',()=>fn(x)));
    on('[data-fetch]',x=>{$('chm-bg').classList.remove('show');startJobs([specOf(byId(x.dataset.fetch))]);});
    on('[data-set]',x=>{$('chm-bg').classList.remove('show');editSrc(byId(x.dataset.set));});
    on('[data-del]',x=>delSrc(byId(x.dataset.del),()=>$('chm-bg').classList.remove('show')));
    const add=()=>{const u=($('chm-url').value||'').trim();if(!u){$('chm-url').focus();flash('판매페이지 주소를 넣어 주세요');return;}if(!SUP_RE.test(u)){flash('컬리 · 쿠팡 · 네이버 · 카카오 상품 페이지 주소만 지원해요');return;}
      $('chm-bg').classList.remove('show');startJobs([{url:u,sort:'recent',limit:0,label:g.name+' · 리뷰 가져오기',productId:g.pid}]);};
    $('chm-add').onclick=add;$('chm-url').onkeydown=e=>{if(e.key==='Enter')add();};
    if($('chm-view'))$('chm-view').onclick=()=>{$('chm-bg').classList.remove('show');viewGroup(g.list,g.name,ch||'');};
    if($('chm-all'))$('chm-all').onclick=()=>openChModal(g,'');
    if(!g.list.length)setTimeout(()=>$('chm-url').focus(),50);}
  // 키워드를 누르면 그 키워드로 분류된 리뷰 원문
  async function openKwReviews(g,pol,kw){const m=MONR[g.pid];if(!m)return;
    $('kw-modal-title').textContent=`${g.name} · ${pol==='neg'?'부정':'긍정'} "${kw}"`;$('kw-modal-body').innerHTML='<div class="sc-empty">불러오는 중...</div>';$('kw-bg').classList.add('show');
    try{const out=[];for(let f=0;f<3000;f+=1000){const{data,error}=await sb.from('review_analysis_items').select('*').eq('analysis_id',m.id).eq('polarity',pol).eq('keyword',kw).order('row_no',{ascending:false}).range(f,f+999);if(error)throw error;out.push(...(data||[]));if(!data||data.length<1000)break;}
      out.sort((a,b)=>String(b.review_date||'').localeCompare(String(a.review_date||''))||b.row_no-a.row_no);
      const terms=((m.summary||{}).termsMap||{})[kw]||[];
      const L=out.map((x,i)=>({row_no:i+1})),rt={},meta={};out.forEach((x,i)=>{rt[i+1]=x.review_text||'';meta[i+1]={channel:x.channel,date:x.review_date,rating:x.rating,option:x.purchase_option};});
      showReviewModal(`${g.name} · ${pol==='neg'?'부정':'긍정'} "${kw}" — 리뷰 ${nf(out.length)}건`,L,rt,terms,meta);
    }catch(e){$('kw-modal-body').innerHTML='<div class="sc-empty">불러오기 실패: '+esc(e.message||e)+'</div>';}}
  async function delSrc(s,before){if(!confirm(`"${srcName(s)}" (${s.channel}) 판매페이지와 리뷰 ${s.review_count}건을 삭제할까요? 되돌릴 수 없어요. (구글 시트·보고서는 그대로)`))return;if(before)before();const{error}=await sb.from('review_sources').delete().eq('id',s.id);if(error){alert('삭제 실패: '+error.message);return;}selUn.delete(s.id);flash('삭제됨');loadAll();}
  // ── 드래그로 순서 바꾸기: 카드(⠿) — 같은 그룹 안 순서 · 다른 그룹으로 옮기기, 그룹(⠿) — 그룹 순서 ──
  let DND=false;
  // 브라우저 기본 드래그(HTML5) 대신 마우스 움직임으로 직접 구현 — 🚫 표시 없이, 트랙패드에서도 똑같이
  function bindDnd(b){if(!DND||b.dataset.dnd)return;b.dataset.dnd='1';
    const INTER='button,a,input,select,textarea,label,.kw-c,.btn-ch,.ch-add';
    const clear=()=>b.querySelectorAll('.drop-b,.drop-a,.drop-in').forEach(x=>x.classList.remove('drop-b','drop-a','drop-in'));
    const side=(el,x,y)=>{const r=el.getBoundingClientRect(),grid=el.parentElement,wide=r.width<grid.getBoundingClientRect().width*0.7;return wide?(x<r.left+r.width/2?'b':'a'):(y<r.top+r.height/2?'b':'a');};
    let P=null; // {t,pid|name,el,x0,y0,on,ghost,dx,dy,tgt}
    b.addEventListener('pointerdown',e=>{if(!DND||e.button!==0)return;
      const sum=e.target.closest('details.mg>summary'),card=e.target.closest('.mc');
      if(sum&&sum.parentElement.dataset.gname&&!e.target.closest('button,a')){P={t:'group',name:sum.parentElement.dataset.gname,el:sum.parentElement,x0:e.clientX,y0:e.clientY};return;}
      if(card&&!e.target.closest(INTER)){P={t:'card',pid:card.dataset.pid,el:card,x0:e.clientX,y0:e.clientY};}});
    const start=e=>{const r=(P.t==='card'?P.el:P.el.querySelector('summary')).getBoundingClientRect(),g=(P.t==='card'?P.el:P.el.querySelector('summary')).cloneNode(true);
      g.classList.add('dnd-ghost');g.style.width=r.width+'px';g.style.left=r.left+'px';g.style.top=r.top+'px';document.body.appendChild(g);
      P.ghost=g;P.dx=e.clientX-r.left;P.dy=e.clientY-r.top;P.on=true;P.el.classList.add('dragging');document.body.classList.add('dnd-on');try{window.getSelection().removeAllRanges();}catch(_){}};
    let scrollV=0,scrollT=null;const autoScroll=()=>{if(!P||!P.on||!scrollV){scrollT=null;return;}window.scrollBy(0,scrollV);scrollT=requestAnimationFrame(autoScroll);};
    const target=(x,y)=>{clear();const el=document.elementFromPoint(x,y);if(!el)return null;
      if(P.t==='card'){const c=el.closest('#src-list .mc');if(c&&c!==P.el){const sd=side(c,x,y);c.classList.add(sd==='b'?'drop-b':'drop-a');return {grid:c.parentElement,card:c,sd};}
        const d=el.closest('#src-list details.mg'),gr=el.closest('#src-list .mc-grid')||(d&&d.querySelector('.mc-grid'));if(gr&&!c){(d||gr).classList.add('drop-in');return {grid:gr};}return null;}
      const d=el.closest('#src-list details.mg');if(!d||!d.dataset.gname||d===P.el)return null;const r=d.getBoundingClientRect(),after=y>=r.top+Math.min(r.height/2,40);d.classList.add(after?'drop-a':'drop-b');return {d,after};};
    window.addEventListener('pointermove',e=>{if(!P)return;
      if(!P.on){if(Math.abs(e.clientX-P.x0)+Math.abs(e.clientY-P.y0)<7)return;start(e);}
      e.preventDefault();P.ghost.style.left=(e.clientX-P.dx)+'px';P.ghost.style.top=(e.clientY-P.dy)+'px';P.tgt=target(e.clientX,e.clientY);
      const edge=70;scrollV=e.clientY<edge?-Math.ceil((edge-e.clientY)/4):e.clientY>innerHeight-edge?Math.ceil((e.clientY-innerHeight+edge)/4):0;if(scrollV&&!scrollT)scrollT=requestAnimationFrame(autoScroll);},{passive:false});
    const end=async(cancel)=>{const D=P;P=null;scrollV=0;if(!D||!D.on)return;D.ghost.remove();D.el.classList.remove('dragging');document.body.classList.remove('dnd-on');clear();
      // 끌고 난 뒤 따라오는 클릭(카드 버튼·이름)은 무시
      const stop=ev=>{ev.stopPropagation();ev.preventDefault();};window.addEventListener('click',stop,{capture:true,once:true});setTimeout(()=>window.removeEventListener('click',stop,{capture:true}),50);
      if(cancel||!D.tgt)return;const T=D.tgt;
      if(D.t==='card'){const key=T.grid.dataset.gkey||'',ids=[...T.grid.querySelectorAll('.mc')].map(x=>x.dataset.pid).filter(x=>x!==D.pid);
        let at=ids.length;if(T.card)at=ids.indexOf(T.card.dataset.pid)+(T.sd==='a'?1:0);ids.splice(at,0,D.pid);await (IS_MON?saveCardOrder:saveSrcCardOrder)(key,ids,D.pid);}
      else{const names=[...b.querySelectorAll('details.mg')].map(x=>x.dataset.gname).filter(x=>x&&x!==D.name);names.splice(names.indexOf(T.d.dataset.gname)+(T.after?1:0),0,D.name);await (IS_MON?saveGroupOrder:saveProjOrder)(names);}};
    window.addEventListener('pointerup',()=>end(false));window.addEventListener('pointercancel',()=>end(true));
    window.addEventListener('keydown',e=>{if(e.key==='Escape'&&P&&P.on)end(true);});}
  async function saveCardOrder(key,ids,moved){const grp=key||null,mp=prodOf(moved),ch=[];
    ids.forEach((pid,i)=>{const p=prodOf(pid);if(!p)return;const row={};if(p.mon_sort!==i){row.mon_sort=i;}if(pid===moved&&(p.mon_group||null)!==grp)row.mon_group=grp;if(Object.keys(row).length){Object.assign(p,row);ch.push([pid,row]);}});
    if(!ch.length)return;GROUPS=groupsOf();renderMon();
    try{const res=await Promise.all(ch.map(([pid,row])=>sb.from('review_products').update(row).eq('id',pid)));const bad=res.find(x=>x.error);if(bad)throw bad.error;
      if(mp&&ch.some(([pid,row])=>pid===moved&&'mon_group' in row))flash('✓ "'+mp.name+'"을(를) '+(grp||'그룹 없음')+'(으)로 옮겼어요');}
    catch(e){alert('순서 저장 실패: '+(e.message||e));loadAll();}}
  async function saveGroupOrder(names){MGS=names.map((name,i)=>({name,sort:i}));renderMon();
    const{error}=await sb.from('review_mon_groups').upsert(MGS.map(x=>Object.assign({updated_at:new Date().toISOString()},x)),{onConflict:'name'});if(error){alert('그룹 순서 저장 실패: '+error.message);loadAll();}}
  // 리뷰 수집함: 품목 카드 순서 · 그룹 옮기기 (key = 그룹 id, '' = 그룹 없음)
  async function saveSrcCardOrder(key,ids,moved){const pj=key||null,mp=prodOf(moved),ch=[];
    ids.forEach((pid,i)=>{const p=prodOf(pid);if(!p)return;const row={};if(p.src_sort!==i)row.src_sort=i;if(pid===moved&&(p.project_id||null)!==pj)row.project_id=pj;if(Object.keys(row).length){Object.assign(p,row);ch.push([pid,row]);}});
    if(!ch.length)return;GROUPS=groupsOf();renderSrc();
    try{const res=await Promise.all(ch.map(([pid,row])=>sb.from('review_products').update(row).eq('id',pid)));const bad=res.find(x=>x.error);if(bad)throw bad.error;
      if(mp&&ch.some(([pid,row])=>pid===moved&&'project_id' in row)){const pn=(PROJS.find(x=>x.id===pj)||{}).name;flash('✓ "'+mp.name+'"을(를) '+(pn||'그룹 없음')+'(으)로 옮겼어요');}}
    catch(e){alert('순서 저장 실패: '+(e.message||e));loadAll();}}
  async function saveProjOrder(ids){const ch=[];ids.forEach((id,i)=>{const p=PROJS.find(x=>x.id===id);if(p&&p.sort!==i){p.sort=i;ch.push([id,i]);}});if(!ch.length)return;renderSrc();
    try{const res=await Promise.all(ch.map(([id,i])=>sb.from('review_projects').update({sort:i}).eq('id',id)));const bad=res.find(x=>x.error);if(bad)throw bad.error;}
    catch(e){alert('그룹 순서 저장 실패: '+(e.message||e));loadAll();}}
  // 품목 모니터링 그리기 (검색 · 보기 바꿀 때는 이것만 다시)
  function renderMon(){const b=$('src-list');TIP={};b.innerHTML=monitorHTML();
    const on=(root,sel,fn)=>root.querySelectorAll(sel).forEach(x=>x.addEventListener('click',e=>{e.preventDefault();fn(x);}));
    on($('mf-cnt'),'[data-mf]',x=>{MF.only=x.dataset.mf;renderMon();});
    on(b,'[data-mupd]',x=>{const g=GROUPS[+x.dataset.mupd];openUpd([g],g.name+' — 분석');});
    on(b,'[data-mcol]',x=>{const g=GROUPS[+x.dataset.mcol];startJobs(g.list.filter(canFetch).map(specOf));});
    on(b,'[data-gset]',x=>editGroup(GROUPS[+x.dataset.gset]));
    on(b,'[data-chm]',x=>{const[i,c]=x.dataset.chm.split('|');openChModal(GROUPS[+i],c);});
    on(b,'[data-kwv]',x=>{const v=x.dataset.kwv,i=v.indexOf('|'),j=v.indexOf('|',i+1);openKwReviews(GROUPS[+v.slice(0,i)],v.slice(i+1,j),v.slice(j+1));});
    bindDnd(b);if(JOB||BATCH)busy(true);}
  if($('mf-q'))$('mf-q').addEventListener('input',()=>{MF.q=$('mf-q').value;(IS_MON?renderMon:renderSrc)();});
  if($('mf-all'))$('mf-all').addEventListener('click',()=>collectAll(()=>openUpd(GROUPS.filter(g=>g.pid),'분석할 품목 고르기')));
  if($('mf-upd'))$('mf-upd').addEventListener('click',()=>openUpd(GROUPS.filter(g=>g.pid),'분석 대기'));
  async function loadAll(waitPend){
    const b=$('src-list');
    let r=await Promise.all([sb.from('review_sources').select('*').order('last_ingest_at',{ascending:false,nullsFirst:false}),sb.from('review_products').select('id,name,is_own,project_id,mon_group,mon_sort').order('name'),sb.from('review_keyword_sets').select('id,name').order('updated_at',{ascending:false}),IS_MON?Promise.resolve({data:[]}):sb.from('review_projects').select('*').order('updated_at',{ascending:false})]);
    ORDER_OK=!r[1].error;if(r[1].error)r[1]=await sb.from('review_products').select('id,name,is_own,project_id,mon_group').order('name');
    GRP_OK=!r[1].error;if(r[1].error)r[1]=await sb.from('review_products').select('id,name,is_own,project_id').order('name');
    MGS=[];if(IS_MON&&ORDER_OK){const{data:mg,error:me2}=await sb.from('review_mon_groups').select('name,sort').order('sort');if(me2)ORDER_OK=false;else MGS=mg||[];}
    PROJ_OK=!r[1].error&&!r[3].error;PROJS=PROJ_OK?(r[3].data||[]):[];
    if(r[1].error){r[1]=await sb.from('review_products').select('id,name,is_own').order('name');}
    OWN_OK=!r[1].error;
    if(!OWN_OK){r[1]=await sb.from('review_products').select('id,name').order('name');}
    if(r[0].error){b.innerHTML='<div class="sc-empty">불러오기 실패: '+esc(r[0].error.message)+' (db/review_sources.sql 실행 필요)</div>';return;}
    // 리뷰 수집함 끌어 옮기기용 순서 칸 (그룹: review_projects.sort, 품목: review_products.src_sort)
    SORT2_OK=false;if(!IS_MON&&PROJ_OK){const{data:ss,error:se}=await sb.from('review_products').select('id,src_sort');if(!se){SORT2_OK=!PROJS.length||('sort' in PROJS[0]);const m={};(ss||[]).forEach(x=>m[x.id]=x.src_sort);(r[1].data||[]).forEach(p=>p.src_sort=m[p.id]);}}
    SRC=(r[0].data||[]).filter(x=>!(x.product_name==='연결 테스트'&&!x.review_count));PRODS=(r[1].data||[]).map(p=>Object.assign({is_own:false},p));SETS=r[2].data||[];
    refreshProdSel();
    if(IS_MON&&!OWN_OK){b.innerHTML='<div class="sc-empty">자사 품목 구분 칸이 아직 없어요. (관리자: db/review_own.sql 실행 필요)</div>';return;}
    MONR={};try{const{data:mr}=await sb.from('review_analyses').select('id,product_id,review_count,updated_at,created_at,summary,scope_from,scope_to').eq('kind','monitor');(mr||[]).forEach(x=>{MONR[x.product_id]=x;});}catch(_){}
    [...selUn].forEach(id=>{const s=byId(id);if(!s||s.product_id)selUn.delete(id);});
    GROUPS=groupsOf();
    const mine=GROUPS.flatMap(g=>g.list);
    if(!GROUPS.length&&!(!IS_MON&&PROJS.length)){if($('sum-cnt'))$('sum-cnt').textContent='';if($('mf-cnt'))$('mf-cnt').innerHTML='';b.innerHTML=IS_MON?'<div class="sc-empty">아직 자사 품목이 없어요. 오른쪽 위 <b>+ 모니터링 품목 추가</b>를 눌러 품목과 판매페이지를 넣어 주세요.<br>리뷰 수집함에 있는 품목이라면 그 품목의 <b>설정 → 자사 품목으로 옮기기</b>를 눌러도 돼요.</div>':'<div class="sc-empty">아직 수집된 리뷰가 없어요. 위에 품목을 고르고 판매페이지 주소를 넣어 리뷰 가져오기를 눌러 보세요.</div>';return;}
    LD=await latestDates(mine);GROUPS=groupsOf();
    const nP=GROUPS.filter(g=>g.pid).length;
    if($('sum-cnt'))$('sum-cnt').textContent=`품목 ${nP}개 · 판매페이지 ${mine.length}개 · 리뷰 ${nf(sum(mine))}건`;
    if(IS_MON){renderMon();const pc=calcAllPending();if(waitPend)await pc;return;}
    renderSrc();const pc2=calcAllPending();if(waitPend)await pc2;
  }
  function updUn(){if(!$('un-go'))return;const n=selUn.size,p=$('un-prod').value;$('un-cnt').textContent=n?n+'개 선택':'';$('un-go').disabled=!n||!p||p==='__new';}
  const specOf=s=>({url:s.url,sort:'recent',limit:0,since:normD(LD[s.id]),source:s.id,channel:s.channel,label:(s.product_id?pName(s.product_id)||srcName(s):srcName(s))+' · '+s.channel});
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
    const grpList=()=>[...new Set(PRODS.map(x=>x.mon_group).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'ko'));
    $('gs-grp-row').style.display=IS_MON&&GRP_OK?'':'none';$('gs-grp').value=(prodOf(g.pid)||{}).mon_group||'';$('grp-dl').innerHTML=grpList().map(x=>`<option value="${esc(x)}">`).join('');
    const gp=$('gs-proj-row');gp.style.display=!IS_MON&&PROJ_OK&&PROJS.length?'':'none';
    $('gs-proj').innerHTML='<option value="">— 그룹 없음 —</option>'+PROJS.filter(x=>!x.archived||x.id===(prodOf(g.pid)||{}).project_id).map(x=>`<option value="${esc(x.id)}"${x.id===(prodOf(g.pid)||{}).project_id?' selected':''}>${esc(x.name)}</option>`).join('');
    const mv=$('gs-move');mv.style.display=OWN_OK?'':'none';
    mv.textContent=IS_MON?'리뷰 수집함으로 옮기기':'자사 품목으로 옮기기';
    mv.title=IS_MON?'자사 품목 모니터링에서 빼고 리뷰 수집함으로 옮겨요':'품목 모니터링(자사 품목)으로 옮겨요 — 출시한 신제품 등';
    $('grp-bg').classList.add('show');
    $('gs-save').onclick=async()=>{const nm=$('gs-name').value.trim();if(!nm){flash('품목 이름을 넣어 주세요');return;}
      if(nm!==g.name){const{error}=await sb.from('review_products').update({name:nm}).eq('id',g.pid);if(error){alert('이름 변경 실패: '+(/duplicate|unique/i.test(error.message)?'같은 이름의 품목이 이미 있어요.':error.message));return;}}
      if(g.list.length){const{error:e2}=await sb.from('review_sources').update({keyword_set_id:$('gs-set').value||null}).eq('product_id',g.pid);if(e2){alert('저장 실패: '+e2.message);return;}}
      if(IS_MON&&GRP_OK){const ng=$('gs-grp').value.trim()||null;if(ng!==((prodOf(g.pid)||{}).mon_group||null)){const{error:e4}=await sb.from('review_products').update({mon_group:ng}).eq('id',g.pid);if(e4){alert('그룹 저장 실패: '+e4.message);return;}}}
      if(!IS_MON&&PROJ_OK&&PROJS.length){const np=$('gs-proj').value||null;if(np!==((prodOf(g.pid)||{}).project_id||null)){const{error:e3}=await sb.from('review_products').update({project_id:np}).eq('id',g.pid);if(e3){alert('그룹 변경 실패: '+e3.message);return;}}}
      $('grp-bg').classList.remove('show');flash('✓ 저장했어요');loadAll();};
    $('gs-ungroup').onclick=async()=>{if(!confirm(`"${g.name}" 품목 묶음을 풀까요?\n판매페이지와 리뷰는 그대로 두고 리뷰 수집함의 '품목 미지정'으로 옮겨요.`))return;
      const{error}=await sb.from('review_sources').update({product_id:null}).eq('product_id',g.pid);if(error){alert('실패: '+error.message);return;}
      $('grp-bg').classList.remove('show');flash('묶음을 풀었어요');loadAll();};
    $('gs-del').onclick=()=>deleteProduct(g);
    $('gs-ana').style.display=!IS_MON&&g.list.length?'':'none';$('gs-ana').onclick=()=>{$('grp-bg').classList.remove('show');analyzeGroup(g);};
    mv.onclick=async()=>{const to=!IS_MON;
      if(!confirm(to?`"${g.name}"을(를) 자사 품목으로 옮길까요?\n리뷰와 보고서는 그대로 두고, 앞으로 '품목 모니터링'에서 보여요.`:`"${g.name}"을(를) 리뷰 수집함으로 옮길까요?\n리뷰와 보고서는 그대로 두고, 앞으로 '리뷰 수집함'에서 보여요.`))return;
      const{error}=await sb.from('review_products').update(Object.assign({is_own:to},to&&PROJ_OK?{project_id:null}:{})).eq('id',g.pid);if(error){alert('옮기기 실패: '+error.message);return;}
      $('grp-bg').classList.remove('show');flash(to?'✓ 품목 모니터링으로 옮겼어요':'✓ 리뷰 수집함으로 옮겼어요');loadAll();};}
  // 품목 삭제: 품목만 지우고 리뷰는 '품목 미지정'으로 남기거나, 관리자는 리뷰까지 모두 삭제
  function deleteProduct(g){const n=g.list.length,tot=sum(g.list);
    $('pd-title').textContent='"'+g.name+'" 품목 삭제';
    $('pd-msg').innerHTML=n?`판매페이지 <b>${n}곳</b> · 리뷰 <b>${nf(tot)}건</b>이 들어 있어요. 어떻게 지울까요?`:'판매페이지가 없는 품목이에요. 삭제할까요?';
    $('pd-keep').querySelector('b').textContent=n?'품목만 삭제':'삭제';$('pd-keep-sub').style.display=n?'':'none';
    const adm=me.role==='admin';$('pd-all').style.display=n?'':'none';$('pd-all').disabled=!adm;
    $('pd-all-sub').textContent=adm?`판매페이지 ${n}곳과 리뷰 ${nf(tot)}건을 지워요. 되돌릴 수 없어요.`:'관리자만 리뷰를 지울 수 있어요.';
    $('grp-bg').classList.remove('show');$('pd-bg').classList.add('show');
    const run=async all=>{
      if(all&&!confirm(`"${g.name}"의 리뷰 ${nf(tot)}건을 정말 모두 지울까요? 되돌릴 수 없어요.`))return;
      $('pd-keep').disabled=$('pd-all').disabled=true;
      try{if(n){const q=sb.from('review_sources');const{error}=all?await q.delete().eq('product_id',g.pid):await q.update({product_id:null}).eq('product_id',g.pid);if(error)throw error;}
        if(MONR[g.pid]){const{error}=await sb.from('review_analyses').delete().eq('id',MONR[g.pid].id);if(error)throw error;}
        const{error}=await sb.from('review_products').delete().eq('id',g.pid);if(error)throw error;
        $('pd-bg').classList.remove('show');flash(all?'품목과 리뷰를 지웠어요':n?"품목을 지웠어요 — 리뷰는 리뷰 수집함의 '품목 미지정'에 있어요":'품목을 지웠어요');loadAll();
      }catch(e){alert('삭제 실패: '+(e.message||e));}finally{$('pd-keep').disabled=false;$('pd-all').disabled=!adm;}};
    $('pd-keep').onclick=()=>run(false);$('pd-all').onclick=()=>run(true);}
  closer('grp-bg','grp-close');closer('pj-bg','pj-close');closer('up-bg','up-close');closer('pd-bg','pd-close');closer('chm-bg','chm-close');closer('pi-bg','pi-close');closer('pc-bg','pc-close');
  // 판매페이지 설정: 표시 이름·주소·품목
  function editSrc(s){$('ss-label').value=s.label||'';$('ss-url').value=s.url||'';
    $('ss-prod').innerHTML=prodOptions(s.product_id||'',$('ss-prod').dataset.none);
    $('ss-refetch').style.display=$('ss-refetch-hint').style.display=canFetch(s)?'':'none';
    $('ss-refetch').onclick=()=>{$('srcset-bg').classList.remove('show');startJobs([Object.assign(specOf(s),{since:''})]);};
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
  // ── 자사 품목 추가 (품목 모니터링) ──
  // 품목 추가 (품목 모니터링: 자사 품목 + 모니터링 그룹 / 리뷰 수집함: 경쟁 품목 등 + 수집함 그룹)
  function openOwnAdd(projName){if(IS_MON&&!OWN_OK){alert('자사 품목 구분 칸이 아직 없어요. (관리자: db/review_own.sql 실행 필요)');return;}
    $('own-h').textContent=IS_MON?'모니터링 품목 추가':'품목 추가';
    $('own-name').value='';$('own-urls').value='';$('own-grp').value=projName||'';$('own-lim').value='0';$('own-lim-row').style.display=IS_MON?'none':'';
    $('own-note').innerHTML=IS_MON?'주소는 나중에 품목 카드의 <b>판매페이지</b>에서 더 넣을 수 있어요. 처음에는 리뷰를 <b>전체</b> 가져와요.':'주소는 나중에 품목 카드의 채널 <b>+</b>에서 더 넣을 수 있어요.';
    $('own-hint').textContent=IS_MON?'리뷰 수집함에 이미 있는 품목 이름을 고르면 리뷰째로 이쪽으로 옮겨와요.':'이미 있는 품목 이름을 고르면 그 품목에 판매페이지와 리뷰를 더해요.';
    if(IS_MON){$('own-grp-l').textContent='그룹 (선택 · 예: 죽, 찜·탕)';$('own-grp-row').style.display=GRP_OK?'':'none';$('grp-dl').innerHTML=[...new Set(PRODS.map(x=>x.mon_group).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'ko')).map(x=>`<option value="${esc(x)}">`).join('');
      $('own-dl').innerHTML=PRODS.filter(p=>!p.is_own).map(p=>`<option value="${esc(p.name)}">`).join('');}
    else{$('own-grp-l').textContent='그룹 (선택 · 없는 이름을 쓰면 새 그룹을 만들어요)';$('own-grp-row').style.display=PROJ_OK?'':'none';$('grp-dl').innerHTML=PROJS.filter(x=>!x.archived).map(x=>`<option value="${esc(x.name)}">`).join('');
      $('own-dl').innerHTML=PRODS.filter(p=>!p.is_own).map(p=>`<option value="${esc(p.name)}">`).join('');}
    $('own-bg').classList.add('show');setTimeout(()=>$('own-name').focus(),50);}
  if($('own-bg')){
    if($('own-open'))$('own-open').addEventListener('click',()=>openOwnAdd(''));
    closer('own-bg','own-close');
    // 수집함: 이미 있는 품목을 고르면 그 품목의 그룹을 채워 줘요
    $('own-name').addEventListener('change',()=>{if(IS_MON)return;const ex=PRODS.find(x=>x.name.toLowerCase()===$('own-name').value.trim().toLowerCase());const pj=ex&&PROJS.find(q=>q.id===ex.project_id);if(pj&&!$('own-grp').value.trim())$('own-grp').value=pj.name;});
    $('own-go').addEventListener('click',async()=>{const name=$('own-name').value.trim();if(!name){$('own-name').focus();flash('품목 이름을 넣어 주세요');return;}
      const urls=[...new Set($('own-urls').value.split(/\s+/).map(x=>x.trim()).filter(Boolean))],bad=urls.filter(u=>!SUP_RE.test(u));
      if(bad.length){alert('지원하지 않는 주소가 있어요 (컬리 · 쿠팡 · 네이버 · 카카오 상품 페이지만):\n'+bad.join('\n'));return;}
      const ex=PRODS.find(x=>x.name.toLowerCase()===name.toLowerCase()),grp=$('own-grp').value.trim();
      if(IS_MON){
        if(ex&&ex.is_own&&!urls.length&&!grp){flash('이미 모니터링 중인 품목이에요');return;}
        if(ex&&!ex.is_own&&!confirm(`리뷰 수집함에 있는 "${ex.name}" 품목을 자사 품목으로 옮길까요? (리뷰는 그대로)`))return;}
      else{
        if(ex&&ex.is_own&&!confirm(`"${ex.name}"은(는) 품목 모니터링의 자사 품목이에요. 리뷰 수집함으로 옮길까요? (리뷰는 그대로)`))return;
        if(ex&&!ex.is_own&&!urls.length&&(!grp||(PROJS.find(q=>q.id===ex.project_id)||{}).name===grp)){flash('이미 있는 품목이에요. 판매페이지 주소를 넣어 주세요');return;}}
      $('own-go').disabled=true;
      try{let p,pj=null;
        if(IS_MON){p=await makeProduct(name,true);if(grp&&GRP_OK){const{error:eg}=await sb.from('review_products').update({mon_group:grp}).eq('id',p.id);if(!eg)p.mon_group=grp;}}
        else{if(grp&&PROJ_OK){pj=PROJS.find(q=>q.name===grp&&!q.archived)||PROJS.find(q=>q.name===grp);
            if(!pj){const{data,error}=await sb.from('review_projects').insert({name:grp,updated_at:new Date().toISOString()}).select('*').single();if(error)throw error;pj=data;PROJS.push(pj);}
            else if(pj.archived){await sb.from('review_projects').update({archived:false}).eq('id',pj.id);pj.archived=false;}}
          p=await makeProduct(name,false,pj?pj.id:null);
          if(pj&&p.project_id!==pj.id){const{error:e2}=await sb.from('review_products').update({project_id:pj.id}).eq('id',p.id);if(e2)throw e2;p.project_id=pj.id;}
          if(pj&&pj.keyword_set_id)await applyProjSet(pj.id,pj.keyword_set_id);}
        $('own-bg').classList.remove('show');
        await loadAll();flash('✓ "'+p.name+'" 품목을 넣었어요'+(pj?' ('+pj.name+')':''));
        if(urls.length)startJobs(urls.map(u=>({url:u,sort:'recent',limit:IS_MON?0:(+$('own-lim').value||0),label:p.name+' · 리뷰 가져오기',productId:p.id})));
      }catch(e){alert('추가 실패: '+(e.message||e));}finally{$('own-go').disabled=false;}});}
  // ===== 판매페이지 주소로 리뷰 가져오기 (리뷰 수집기 확장 프로그램) =====
  let JOB=null,BATCH=null,EXT_LATEST='';
  const SUP_RE=/^https?:\/\/(?:www\.)?kurly\.com\/goods\/\d+|^https?:\/\/(?:www\.|m\.)?coupang\.com\/(?:vp|vm)\/products\/\d+|^https?:\/\/(?:m\.)?(?:smartstore|brand)\.naver\.com\/[^\/?#]+\/products\/\d+|^https?:\/\/(?:m\.)?store\.kakao\.com\/[^\/?#]+\/products\/\d+|^https?:\/\/gift\.kakao\.com\/product\/\d+/i;
  function canFetch(s){return !!(s&&s.url&&SUP_RE.test(s.url));}
  const extVer=()=>document.documentElement.dataset.ssbonExt||'';
  const vcmp=(a,b)=>{const x=String(a).split('.').map(Number),y=String(b).split('.').map(Number);for(let i=0;i<3;i++){if((x[i]||0)!==(y[i]||0))return (x[i]||0)-(y[i]||0);}return 0;};
  function renderExt(){const v=extVer(),e=$('u-ext');if(!e)return;
    if(!v)e.innerHTML='<span class="warn">리뷰 수집기 확장 프로그램이 필요해요</span> · <a data-exthelp>설치 방법</a>';
    else if(EXT_LATEST&&vcmp(v,EXT_LATEST)<0)e.innerHTML='<span class="warn">리뷰 수집기 v'+esc(v)+' → 새 버전 v'+esc(EXT_LATEST)+'</span> · <a data-exthelp="upd">업데이트 방법</a>';
    else{const au=document.documentElement.dataset.ssbonAuto;e.innerHTML=['<span class="ok">✓ 리뷰 수집기 v'+esc(v)+' 연결됨</span>',au==='1'?'<span class="ok">자동 업데이트 켜짐</span>':au==='0'?'<span class="warn">자동 업데이트 꺼짐</span> · <a data-autohelp>켜는 방법</a>':'','컬리 · 쿠팡 · 네이버 · 카카오'].filter(Boolean).join(' · ');}
    e.querySelectorAll('[data-exthelp]').forEach(a=>a.addEventListener('click',()=>openExtHelp(a.dataset.exthelp==='upd')));
    e.querySelectorAll('[data-autohelp]').forEach(a=>a.addEventListener('click',()=>$('auto-bg').classList.add('show')));}
  function openExtHelp(upd){$('ext-title').textContent=upd?'리뷰 수집기 업데이트하기':'리뷰 수집기 설치하기';$('ext-why').style.display=upd?'none':'';$('ext-bg').classList.add('show');}
  closer('ext-bg','ext-close');
  fetch('extension/manifest.json',{cache:'no-store'}).then(r=>r.json()).then(m=>{EXT_LATEST=m.version||'';renderExt();}).catch(()=>{});
  function jobShow(title,text,pct,cls){const j=$('job'),ind=j.classList.contains('indet')&&pct===undefined&&!cls;j.className='job show'+(cls?' '+cls:'')+(ind?' indet':'');if(title!=null)$('job-title').textContent=title;$('job-text').textContent=text||'';if(pct===-1){j.classList.add('indet');}else if(pct!=null){j.classList.remove('indet');$('job-bar').style.width=Math.max(3,Math.min(100,pct))+'%';}$('job-x').textContent=cls?'닫기':'취소';}
  function busy(on){if($('u-go'))$('u-go').disabled=on;document.querySelectorAll('[data-fetch],[data-gfetch],[data-mupd],[data-mcol],[data-addurl],#chm-add,#mf-all,#mf-upd').forEach(b=>b.disabled=on||b.dataset.off==='1');}
  // 여러 판매페이지를 차례로 가져와요. after(결과목록)는 모두 끝난 뒤 한 번 불려요
  function startJobs(specs,after){
    if(!specs.length)return;
    if(!extVer()){openExtHelp(false);return;}
    if(specs.some(x=>/kakao\.com/i.test(x.url||''))&&vcmp(extVer(),'1.2.0')<0){openExtHelp(true);flash('카카오 채널은 리뷰 수집기 v1.2.0부터 돼요 — 업데이트해 주세요');return;}
    if(JOB||BATCH){flash('이미 가져오는 중이에요');return;}
    // 쿠팡은 자주 가져오면 회사 인터넷 주소째 막혀요 → 12시간 안에 가져온 곳 · 막힌 뒤 쉬는 시간에는 건너뛰어요
    const now=Date.now(),bu=cpBlockUntil(),skip=[];
    let keep=specs.filter(sp=>{if(!isCp(sp))return true;if(bu>now){skip.push([sp,'block']);return false;}
      const so=sp.source&&SRC.find(x=>x.id===sp.source),t=so&&so.last_ingest_at?Date.parse(so.last_ingest_at):0;
      if(t&&now-t<CP_MIN_H*3600e3){skip.push([sp,'recent',t]);return false;}return true;});
    if(!keep.length&&skip.length){const blk=skip.some(x=>x[1]==='block'),hrs=Math.max(1,Math.round((now-Math.max(...skip.map(x=>x[2]||0)))/3600e3));
      if(!confirm(blk?`쿠팡이 막아서 ${hm(bu)}까지 쿠팡 수집을 쉬는 중이에요.\n지금 다시 가져오면 차단이 더 길어질 수 있어요. 그래도 가져올까요?`:`쿠팡은 ${hrs}시간 전에 가져왔어요.\n쿠팡은 짧은 간격으로 다시 가져오면 회사 인터넷 전체가 막힐 수 있어서 하루 한 번만 가져오는 걸 권해요. 그래도 지금 가져올까요?`))return;
      keep=specs;skip.length=0;if(blk)try{localStorage.removeItem(CP_KEY);}catch(_){}}
    specs=keep;
    BATCH={skipped:skip,items:specs.slice(),left:specs.map((_,i)=>i),i:0,k:0,res:[],after,cpAt:0};busy(true);runNext();}
  // 쿠팡은 짧은 시간에 여러 판매페이지를 열면 막아요(HTTP 403) → 쿠팡끼리는 15초 간격을 두고, 그동안 다른 채널을 먼저 가져와요.
  // 쿠팡이 막아서 실패하면 1분 넘게 쉬었다가 맨 끝에서 한 번 더 시도해요.
  const CP_RE=/coupang\.com/i,CP_GAP=15000,CP_RETRY_GAP=90000,CP_MIN_H=12,CP_BLOCK_H=6,CP_KEY='ssbon_cp_block_until';
  const cpBlockUntil=()=>{try{return +localStorage.getItem(CP_KEY)||0;}catch(_){return 0;}};
  const hm=t=>{const d=new Date(t);return d.getHours()+':'+String(d.getMinutes()).padStart(2,'0');};
  const isCp=sp=>CP_RE.test(sp.url||'');
  const stepTag=()=>BATCH&&BATCH.items.length>1?`(${Math.min(BATCH.k,BATCH.items.length)}/${BATCH.items.length}) `:'';
  function runNext(){
    if(BATCH.stop){finishBatch();return;}
    const now=Date.now(),pick=BATCH.left.findIndex(j=>!isCp(BATCH.items[j])||now>=BATCH.cpAt);
    if(pick<0){const sec=Math.ceil((BATCH.cpAt-now)/1000);
      jobShow(stepTag()+'쿠팡 차례 기다리는 중',`쿠팡이 막지 않도록 ${sec}초 쉬었다가 이어서 가져와요`+(BATCH.res.length?'\n'+BATCH.res.map(r=>r.ch+' '+(r.ok?'+'+nf(r.added):'실패')).join(' · '):''),-1);
      clearTimeout(BATCH.tm);BATCH.tm=setTimeout(runNext,1000);return;}
    const j=BATCH.left.splice(pick,1)[0],sp=BATCH.items[j];BATCH.i=j;if(!sp.retried)BATCH.k++;
    JOB=Object.assign({reqId:'r'+Date.now()+'_'+j},sp);
    jobShow(stepTag()+(sp.label||'리뷰 가져오기')+(sp.retried?' · 다시 시도':''),'준비 중...',0);
    window.postMessage({__ssbonPage:1,type:'extract',reqId:JOB.reqId,url:sp.url,sort:sp.sort,limit:sp.limit,since:sp.since||''},location.origin);}
  function finishOne(ok,msg,added){const sp=BATCH.items[BATCH.i],cp=isCp(sp);
    if(cp){const blocked=!ok&&/HTTP 403|HTTP 429|탭이 닫혀|불러오지 못했어요|응답하지 않아/.test(msg||'');
      BATCH.cpAt=Date.now()+(blocked?CP_RETRY_GAP:CP_GAP);
      if(blocked&&!sp.retried&&!BATCH.stop){BATCH.items[BATCH.i]=Object.assign({},sp,{retried:true});BATCH.left.push(BATCH.i);JOB=null;setTimeout(runNext,500);return;}
      // 다시 해도 막히면: 남은 쿠팡은 이번에 건너뛰고, 몇 시간 동안 쿠팡 수집을 쉬어요 (계속 두드리면 차단이 길어져요)
      if(blocked){const until=Date.now()+CP_BLOCK_H*3600e3;try{localStorage.setItem(CP_KEY,String(until));}catch(_){}BATCH.cpBlocked=until;
        BATCH.left=BATCH.left.filter(j=>{if(isCp(BATCH.items[j])){BATCH.skipped.push([BATCH.items[j],'block']);return false;}return true;});}}
    else if(cp&&ok)try{localStorage.removeItem(CP_KEY);}catch(_){}
    BATCH.res.push({ch:JOB.channel||(cp?'쿠팡':''),ok,msg,added:added||0});JOB=null;
    if(BATCH.left.length&&!BATCH.stop){setTimeout(runNext,500);return;}
    finishBatch();}
  function finishBatch(){clearTimeout(BATCH.tm);
    const sk=BATCH.skipped||[],nR=sk.filter(x=>x[1]==='recent').length,nB=sk.filter(x=>x[1]==='block').length,bu=BATCH.cpBlocked||cpBlockUntil();
    const skipNote=(nB||BATCH.cpBlocked?`\n쿠팡이 막아서 ${hm(bu)}까지 쿠팡 수집을 쉬어요`+(nB?` (쿠팡 ${nB}곳 건너뜀).`:'.'):'')+(nR?`\n쿠팡 ${nR}곳은 12시간 안에 가져와서 건너뛰었어요 (쿠팡은 하루 한 번).`:'');
    const R=BATCH.res,after=BATCH.stop?null:BATCH.after;BATCH=null;busy(false);loadAll();
    if(!R.length){jobShow(null,(skipNote.trim()||'멈췄어요'),null,skipNote?'ok':'fail');return;}
    if(R.length===1)jobShow(null,R[0].msg+skipNote,R[0].ok?100:null,R[0].ok?'ok':'fail');
    else{const tot=R.reduce((a,r)=>a+r.added,0),bad=R.filter(r=>!r.ok);
      $('job-title').textContent='새 리뷰 '+nf(tot)+'건';
      jobShow(null,R.map(r=>r.ch+' '+(r.ok?'+'+nf(r.added):'실패')).join(' · ')+(bad.length?'\n'+bad.map(r=>r.ch+': '+r.msg).join('\n'):'')+skipNote,100,bad.length===R.length?'fail':'ok');}
    if(after)after(R);}
  $('job-x').addEventListener('click',()=>{if(JOB){if(BATCH)BATCH.stop=true;window.postMessage({__ssbonPage:1,type:'cancel',reqId:JOB.reqId},location.origin);}else if(BATCH){BATCH.stop=true;runNext();}else $('job').className='job';});
  if($('u-go')){
    $('u-go').addEventListener('click',()=>{const u=$('u-url').value.trim();
      if(!u){$('u-url').focus();flash('판매페이지 주소를 넣어 주세요');return;}
      if(!SUP_RE.test(u)){flash('컬리 · 쿠팡 · 네이버 · 카카오 상품 페이지 주소만 지원해요');return;}
      const pid=$('u-prod').value==='__new'?'':$('u-prod').value;
      startJobs([{url:u,sort:$('u-sort').value,limit:+$('u-limit').value||0,label:(pid?pName(pid)+' · ':'')+'리뷰 가져오기',productId:pid||null}]);});
    $('u-url').addEventListener('keydown',e=>{if(e.key==='Enter')$('u-go').click();});
    bindProdSel($('u-prod'));
    if($('u-proj'))$('u-proj').addEventListener('change',()=>{$('u-prod').value='';refreshProdSel();});}
  if($('pj-open'))$('pj-open').addEventListener('click',()=>{if(!PROJ_OK){alert('그룹 기능을 쓰려면 관리자가 db/review_projects.sql을 실행해야 해요.');return;}editProject(null);});
  // DB(jsonb)가 못 받는 글자 지우기: \u0000 같은 제어 문자, 짝 없는 서로게이트(깨진 이모지)
  const cleanStr=v=>typeof v!=='string'?v:v.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g,'').replace(/[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/g,'');
  const cleanRow=r=>{const o={};for(const k in r)o[k]=cleanStr(r[k]);return o;};
  async function saveRows(d){const job=JOB;job.channel=d.channel;d.rows=(d.rows||[]).map(cleanRow);d.productName=cleanStr(d.productName);
    jobShow(stepTag()+(job.source?job.label:(job.productId?pName(job.productId):(d.productName||''))+' · '+d.channel),'저장 중... ('+nf(d.rows.length)+'건)',100);
    try{let src=job.source||null,added=0,dup=0;const N=1000;
      for(let i=0;i===0||i<d.rows.length;i+=N){
        const{data,error}=await sb.rpc('ssbon_collect_reviews',{p_channel:d.channel,p_product:d.productName,p_rows:d.rows.slice(i,i+N),p_source:src,p_url:d.url,p_first:i===0});
        if(error)throw error;src=data.source_id;added+=data.added||0;dup+=data.duplicates||0;}
      if(job.productId){const cur=byId(src);if(!cur||cur.product_id!==job.productId)await assignProduct([src],job.productId);}
      if(!job.source&&$('u-url'))$('u-url').value='';
      finishOne(true,(added?('새 리뷰 '+nf(added)+'건을 저장했어요'+(dup?' · 중복 '+nf(dup)+'건 제외':'')):(d.rows.length?'새 리뷰가 없어요 (모두 이미 저장된 리뷰)':'새 리뷰가 없어요'))+(d.warning?'\n'+(/^쿠팡은 최근 1,500개/.test(d.warning)?'ℹ️ ':'⚠️ ')+d.warning:''),added);
    }catch(e){const m=e.message||String(e);finishOne(false,'저장 실패: '+m+(/ssbon_collect_reviews|function/i.test(m)?' (관리자: db/review_collect.sql 실행 필요)':''),0);}}
  window.addEventListener('message',e=>{if(e.source!==window||!e.data||e.data.__ssbonExt!==1)return;const d=e.data;
    if(d.type==='ready'){if(d.auto!=null)document.documentElement.dataset.ssbonAuto=d.auto?'1':'0';renderExt();return;}
    if(!JOB||d.reqId!==JOB.reqId)return;
    if(d.type==='progress'){jobShow(null,d.text||'',d.pct==null?undefined:d.pct);}
    else if(d.type==='done'){saveRows(d);}
    else if(d.type==='error'){finishOne(false,d.error||'실패했어요',0);}});
  renderExt();
