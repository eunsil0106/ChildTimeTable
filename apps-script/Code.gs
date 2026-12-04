// 우리집 시간표 - 체크 기록 저장용 (구글 스프레드시트 > 확장 프로그램 > Apps Script 에 붙여 넣기)
// 'docs' 시트: 페이지가 쓰는 저장 칸 (고치지 마세요)
// '체크기록' 시트: 아이들이 체크할 때마다 한 줄씩 쌓여요 (엄마가 보는 표)
function sheet_(name, header) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(name);
  if (!sh) { sh = ss.insertSheet(name); sh.appendRow(header); sh.setFrozenRows(1); }
  return sh;
}
function out_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
function doGet(e) {
  // prefix: 이 글자로 시작하는 것만 / exclude: 이 글자로 시작하는 것은 빼고 (학습안내 원본 사진처럼 큰 자료)
  const p = (e && e.parameter) || {};
  const pre = String(p.prefix || '');
  const ex = String(p.exclude || '').split(',').filter(String);
  const v = sheet_('docs', ['path', 'json', 'updated']).getDataRange().getValues();
  const docs = {};
  for (let i = 1; i < v.length; i++) {
    const key = String(v[i][0] || '');
    if (!key || !key.startsWith(pre) || ex.some(x => key.startsWith(x))) continue;
    try { docs[key] = JSON.parse(v[i][1]); } catch (err) {}
  }
  return out_({ ok: true, docs: docs });
}
function doPost(e) {
  const b = JSON.parse(e.postData.contents || '{}');
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    if (b.op === 'set' && typeof b.path === 'string' && /^[A-Za-z0-9_\-\/.]{1,120}$/.test(b.path)) {
      const sh = sheet_('docs', ['path', 'json', 'updated']);
      const paths = sh.getRange(1, 1, sh.getLastRow(), 1).getValues().map(r => r[0]);
      const row = paths.indexOf(b.path) + 1;
      if (b.data === null) { if (row > 1) sh.deleteRow(row); }
      else {
        const vals = [[b.path, JSON.stringify(b.data), new Date()]];
        if (row > 1) sh.getRange(row, 1, 1, 3).setValues(vals); else sh.appendRow(vals[0]);
      }
      return out_({ ok: true });
    }
    if (b.op === 'log' && b.row) {
      const r = b.row;
      sheet_('체크기록', ['시간', '아이', '날짜', '항목', '상태'])
        .appendRow([new Date(), String(r.kid || ''), String(r.date || ''), String(r.item || ''), r.done ? '완료' : '취소']);
      return out_({ ok: true });
    }
    return out_({ ok: false, error: 'bad request' });
  } finally { lock.releaseLock(); }
}
