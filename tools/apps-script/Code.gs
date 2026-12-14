// ===== 리뷰 추출 북마클릿 Apps Script (연구개발팀 업무도구 연동판) =====
// 북마클릿으로 리뷰를 추출하면 결과 창이 열리면서 '리뷰 수집함'(Supabase)으로 자동 저장돼요. (시트 업로드는 선택)
// 설정: Apps Script 편집기 → 프로젝트 설정(⚙) → 스크립트 속성 → SSBON_TOKEN = (업무도구 사용자 관리에서 발급한 연결 토큰)
const SSBON_URL = 'https://ngvgzfhvjaowwhnmmpex.supabase.co';
const SSBON_ANON = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5ndmd6Zmh2amFvd3dobm1tcGV4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODAwMzgyNjQsImV4cCI6MjA5NTYxNDI2NH0.jO5Ab8trHPyamHhYFXi9UWvQ217pDJW9qplBWph8cgg';

// ★ 추출 결과 창에 끼워 넣는 '수집함 자동 저장' 코드 (한 줄 · 작은따옴표/역슬래시 없이 유지해야 해요)
const SSBON_AUTO = [
  'async function ssbonCollect(){',
  'showToast("📥 리뷰 수집함에 저장 중... ("+data.length+"건)");',
  'try{',
  'const res=await fetch(APPS_SCRIPT_URL,{method:"POST",body:JSON.stringify({target:"ssbon",channel,productName,',
  'rows:data.map(r=>({channel:r.channel||"",date:r.date||"",rating:r.rating||"",author:r.author||"",option:r.option||"",title:r.title||"",content:r.content||"",note:r.note||""}))})});',
  'const result=await res.json();const s=result.ssbon||{};',
  'if(result.success&&!s.error&&!s.skipped){',
  'const msg="수집함 저장 · 새 리뷰 "+(s.added||0)+"건"+(s.duplicates?" · 중복 "+s.duplicates+"건 제외":"");',
  'showToast("✅ "+msg,"success");',
  'const b=document.getElementById("topicBadge");',
  'if(b&&b.parentNode){const n=document.createElement("span");n.id="ssbonBadge";n.className=b.className;n.style.display="inline-block";n.textContent="📥 "+msg;b.parentNode.insertBefore(n,b);}',
  '}else{showToast("❌ 수집함 저장 실패: "+(s.error||s.skipped||result.error||"알 수 없는 오류"),"error");}',
  '}catch(e){showToast("❌ 수집함 저장 실패: "+e.message,"error");}',
  '}ssbonCollect();'
].join('');

// 채널별 추출 코드에 SSBON_AUTO를 끼워 넣어요 (doUpload 정의 바로 앞, 결과 창 스크립트 안)
function injectSsbon(code) {
  const marker = 'async function doUpload(){';
  if (code.indexOf(marker) < 0) return code;
  return code.replace(marker, function () { return SSBON_AUTO + marker; });
}

function doOptions(e) {
  return ContentService.createTextOutput('');
}

function doGet(e) {
  // ?action=script&channel=쿠팡 → 채널별 V2 코드 반환
  if (e.parameter && e.parameter.action === 'script') {
    const channel = e.parameter.channel || '';
    let templateName = '';

    if (channel === 'coupang' || channel === '쿠팡') templateName = 'CoupangV2';
    else if (channel === 'kurly' || channel === '컬리') templateName = 'KurlyV2';
    else if (channel === 'kakao' || channel === '카카오' || channel === 'kakao_talkdeal') templateName = 'KakaotalkdealV2';
    // ⚠️ navercatalog 판정을 naver보다 먼저 (문자열 'naver'가 앞부분에 포함되므로)
    else if (channel === 'navercatalog' || channel === '네이버카탈로그' || channel === 'naver_catalog') templateName = 'NaverCatalogV2';
    else if (channel === 'naver' || channel === '네이버') templateName = 'NaverV2';
    else if (channel === 'gmarket' || channel === '지마켓' || channel === 'G마켓') templateName = 'GmarketV2';
    else if (channel === 'auction' || channel === '옥션') templateName = 'AuctionV2';
    else if (channel === '11st' || channel === '11번가') templateName = '11StV2';
    else if (channel === 'kakaogift' || channel === '카카오선물' || channel === '선물하기') templateName = 'KakaogiftV2';
    else if (channel === 'gsshop' || channel === 'GS샵' || channel === '지에스샵') templateName = 'GSShopV2';
    else {
      return ContentService
        .createTextOutput('alert("지원하지 않는 채널: ' + channel + '");')
        .setMimeType(ContentService.MimeType.JAVASCRIPT);
    }

    try {
      const html = HtmlService.createHtmlOutputFromFile(templateName).getContent();
      const match = html.match(/<script>([\s\S]*)<\/script>/);
      const code = match ? match[1] : 'alert("코드 추출 실패");';

      return ContentService
        .createTextOutput(injectSsbon(code))
        .setMimeType(ContentService.MimeType.JAVASCRIPT);
    } catch (err) {
      return ContentService
        .createTextOutput('alert("' + templateName + ' 파일을 찾을 수 없습니다");')
        .setMimeType(ContentService.MimeType.JAVASCRIPT);
    }
  }

  // 기본: 시트 목록 반환
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sheets = ss.getSheets();
    const topics = sheets.map(s => ({
      name: s.getName(),
      rowCount: Math.max(0, s.getLastRow() - 1)
    }));
    return jsonResponse({
      success: true,
      topics: topics,
      sheetUrl: ss.getUrl()
    });
  } catch (err) {
    return jsonResponse({ success: false, error: err.toString() });
  }
}

// POST 요청 — 리뷰 데이터 업로드
function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents);

    // ★ 수집함 자동 저장(시트에는 쓰지 않음)
    if (data.target === 'ssbon') {
      const r = sendToSsbon(data);
      return jsonResponse({ success: !r.error && !r.skipped, ssbon: r, error: r.error || r.skipped || '' });
    }

    const ss = SpreadsheetApp.getActiveSpreadsheet();

    let topicName = (data.topic || '미분류').toString().trim();
    if (topicName.length > 95) topicName = topicName.substring(0, 95);
    if (!topicName) topicName = '미분류';

    let sheet = ss.getSheetByName(topicName);
    const isNewSheet = !sheet;

    if (isNewSheet) {
      sheet = ss.insertSheet(topicName);
      const headers = ['상품명', '구매채널', '리뷰작성일', '별점', '작성자', '구매옵션', '리뷰제목', '리뷰내용', '비고', '리뷰추출일시'];
      sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
      sheet.getRange(1, 1, 1, headers.length)
        .setFontWeight('bold')
        .setBackground('#1e293b')
        .setFontColor('#ffffff')
        .setHorizontalAlignment('center');
      sheet.setFrozenRows(1);
    }

    if (data.rows && data.rows.length > 0) {
      const now = Utilities.formatDate(new Date(), 'Asia/Seoul', 'yyyy-MM-dd HH:mm');
      const rows = data.rows.map(r => [
        data.productName || '',
        // ⚠️ 행별 구매채널 우선 (네이버 카탈로그는 리뷰마다 실제 판매처가 다름)
        r.channel || data.channel || '',
        r.date || '',
        r.rating || '',
        r.author || '',
        r.option || '',
        r.title || '',
        r.content || '',
        r.note || '',
        now
      ]);

      const startRow = sheet.getLastRow() + 1;
      sheet.getRange(startRow, 1, rows.length, 10).setValues(rows);

      if (isNewSheet) {
        sheet.autoResizeColumns(1, 10);
        // 컬럼별 너비 조정
        sheet.setColumnWidth(1, 280);  // 상품명: 넓게
        sheet.setColumnWidth(2, 80);   // 구매채널
        sheet.setColumnWidth(3, 100);  // 리뷰작성일
        sheet.setColumnWidth(4, 80);   // 별점: 넓게
        sheet.setColumnWidth(5, 100);  // 작성자
        sheet.setColumnWidth(6, 200);  // 구매옵션
        sheet.setColumnWidth(7, 200);  // 리뷰제목
        sheet.setColumnWidth(8, 500);  // 리뷰내용
        sheet.setColumnWidth(9, 200);  // 비고: 넓게
        sheet.setColumnWidth(10, 130); // 리뷰추출일시
      }
    }

    const sheetUrl = `${ss.getUrl()}#gid=${sheet.getSheetId()}`;
    const ssbon = sendToSsbon(data);   // ★ 업무도구 리뷰 수집함으로 전송

    return jsonResponse({
      success: true,
      topic: topicName,
      isNewSheet: isNewSheet,
      sheetUrl: sheetUrl,
      addedRows: data.rows ? data.rows.length : 0,
      totalRows: Math.max(0, sheet.getLastRow() - 1),
      ssbon: ssbon
    });

  } catch (err) {
    return jsonResponse({ success: false, error: err.toString(), stack: err.stack });
  }
}

// ★ 업무도구(Supabase) 리뷰 수집함으로 전송 — 실패해도 시트 저장은 그대로 성공
function sendToSsbon(data) {
  try {
    const token = PropertiesService.getScriptProperties().getProperty('SSBON_TOKEN');
    if (!token) { console.log('[수집함 전송] 건너뜀: SSBON_TOKEN 스크립트 속성이 없어요'); return { skipped: 'no token' }; }
    if (!data.rows || !data.rows.length) return { skipped: 'no rows' };
    const res = UrlFetchApp.fetch(SSBON_URL + '/rest/v1/rpc/ssbon_ingest_reviews', {
      method: 'post',
      contentType: 'application/json',
      headers: { apikey: SSBON_ANON, Authorization: 'Bearer ' + SSBON_ANON },
      payload: JSON.stringify({
        p_token: token,
        p_channel: data.channel || '',
        p_product: data.productName || data.topic || '',
        p_rows: data.rows
      }),
      muteHttpExceptions: true
    });
    const code = res.getResponseCode();
    const out = (code >= 200 && code < 300) ? JSON.parse(res.getContentText()) : { error: code + ' ' + res.getContentText().slice(0, 300) };
    console.log('[수집함 전송] ' + (data.channel || '') + ' / ' + (data.productName || '') + ' / ' + data.rows.length + '건 → ' + JSON.stringify(out));
    return out;
  } catch (err) {
    console.log('[수집함 전송] 오류: ' + err);
    return { error: err.toString() };
  }
}

function jsonResponse(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

// ★ 연결 테스트: 편집기 함수 목록에서 testSsbon 선택 → ▷ 실행 → 아래 실행 로그 확인
//   (리뷰 수집함에 '연결 테스트' 항목이 0건으로 생길 수 있어요 — 관리자가 삭제하면 돼요)
function testSsbon() {
  const token = PropertiesService.getScriptProperties().getProperty('SSBON_TOKEN');
  if (!token) { Logger.log('❌ SSBON_TOKEN 스크립트 속성이 없어요 (프로젝트 설정 → 스크립트 속성)'); return; }
  const res = UrlFetchApp.fetch(SSBON_URL + '/rest/v1/rpc/ssbon_ingest_reviews', {
    method: 'post', contentType: 'application/json',
    headers: { apikey: SSBON_ANON, Authorization: 'Bearer ' + SSBON_ANON },
    payload: JSON.stringify({ p_token: token, p_channel: '테스트', p_product: '연결 테스트', p_rows: [] }),
    muteHttpExceptions: true
  });
  const code = res.getResponseCode(), body = res.getContentText();
  if (code >= 200 && code < 300) Logger.log('✅ 연결 성공 — 리뷰 수집함으로 보낼 수 있어요. ' + body);
  else if (body.indexOf('invalid ingest token') >= 0) Logger.log('❌ 토큰이 달라요 — 사용자 관리의 연결 토큰을 다시 복사해 SSBON_TOKEN에 넣으세요.');
  else Logger.log('❌ 실패 HTTP ' + code + ' — ' + body.slice(0, 300));
}
