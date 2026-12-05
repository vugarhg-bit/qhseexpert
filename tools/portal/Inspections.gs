// ===== QHSE Expert — on-site inspection requests and client portal (added 5 Dec 2026) =====
// Sheets: "Inspections" (one row per request, the owner edits Status/Inspector/Quote/Checklist/Report/Reply)
//         "Clients" (e-mail + SHA-256 hash of the access key). Files go to a private Drive folder.
const INS_SHEET = 'Inspections';
const INS_CLIENTS = 'Clients';
const INS_HEAD = ['Request ID','Created (Baku)','Status','Name','Company','E-mail','Phone','Country','City / site','Site type','Inspection type','Standards / requirements','Preferred date','Urgency','Description','Report language','Files','Inspector','Quote','Checklist link','Report link','Reply to client','Client messages','Updated (Baku)'];
const INS_STATUS = ['Received','Under review','Quote sent','Inspector assigned','Scheduled','Inspection done','Report ready','Closed','Cancelled'];
const INS_OWNER = 'info@qhseexpert.com';
const INS_FOLDER = 'QHSE Expert inspection requests';

function qeNow_() { return Utilities.formatDate(new Date(), 'Asia/Baku', 'yyyy-MM-dd HH:mm'); }
function qeClean_(v, n) { return String(v == null ? '' : v).slice(0, n || 300).replace(/^[=+\-@]/, "'$&").trim(); }
function qeHash_(s) { return Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, String(s)).map(b => ('0' + (b & 255).toString(16)).slice(-2)).join(''); }
function qeJson_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function qeKey_() { const a = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; let k = ''; for (let i = 0; i < 10; i++) k += a[Math.floor(Math.random() * a.length)]; return k.slice(0, 5) + '-' + k.slice(5); }
function qeEmailOk_(e) { return /^[^\s@]{1,64}@[^\s@]{1,190}\.[a-z]{2,}$/i.test(e); }

function qeSheet_(name, head) {
  const ss = SpreadsheetApp.getActive();
  let sh = ss.getSheetByName(name);
  if (!sh) sh = ss.insertSheet(name);
  if (sh.getLastRow() === 0) {
    sh.appendRow(head);
    sh.getRange(1, 1, 1, head.length).setFontWeight('bold').setBackground('#0B0C0E').setFontColor('#FFFFFF');
    sh.setFrozenRows(1);
    if (name === INS_SHEET) {
      const rule = SpreadsheetApp.newDataValidation().requireValueInList(INS_STATUS, true).build();
      sh.getRange(2, 3, 999, 1).setDataValidation(rule);
    }
  }
  return sh;
}

// Called from doPost when the body has "action":"insp_..."
function qeInspectPost(e) {
  let d;
  try { d = JSON.parse(e.postData.contents || '{}'); } catch (err) { return qeJson_({ ok: false, err: 'bad_request' }); }
  if (d.hp) return qeJson_({ ok: false, err: 'bad_request' });           // honeypot field filled by a bot
  const email = qeClean_(d.email, 200).toLowerCase();
  if (!qeEmailOk_(email)) return qeJson_({ ok: false, err: 'email' });
  const cache = CacheService.getScriptCache();
  const rk = 'rl_' + qeHash_(email).slice(0, 20);
  const hits = Number(cache.get(rk) || 0);
  if (hits > 30) return qeJson_({ ok: false, err: 'rate' });
  cache.put(rk, String(hits + 1), 3600);
  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    if (d.action === 'insp_new') return qeNew_(d, email);
    if (d.action === 'insp_list') return qeList_(d, email);
    if (d.action === 'insp_msg') return qeMsg_(d, email);
    return qeJson_({ ok: false, err: 'bad_request' });
  } finally { lock.releaseLock(); }
}

function qeAuth_(email, key) {
  const sh = qeSheet_(INS_CLIENTS, ['E-mail', 'Key hash', 'Created (Baku)']);
  const rows = sh.getDataRange().getValues();
  for (let i = 1; i < rows.length; i++) if (String(rows[i][0]).toLowerCase() === email) return { exists: true, ok: !!key && rows[i][1] === qeHash_(String(key).toUpperCase().trim()) };
  return { exists: false, ok: false };
}

function qeNew_(d, email) {
  const auth = qeAuth_(email, d.key);
  if (auth.exists && !auth.ok) return qeJson_({ ok: false, err: 'key_needed' });
  const need = ['name', 'country', 'city', 'type', 'desc'];
  for (const f of need) if (!qeClean_(d[f])) return qeJson_({ ok: false, err: 'missing', field: f });
  if (!d.consent) return qeJson_({ ok: false, err: 'consent' });
  let key = null;
  if (!auth.exists) {
    key = qeKey_();
    qeSheet_(INS_CLIENTS, ['E-mail', 'Key hash', 'Created (Baku)']).appendRow([email, qeHash_(key), qeNow_()]);
  }
  const id = 'QE-' + Utilities.formatDate(new Date(), 'Asia/Baku', 'yyMMdd') + '-' + Math.floor(1000 + Math.random() * 9000);
  // files: up to 3, 5 MB each, saved privately
  const links = [];
  const files = Array.isArray(d.files) ? d.files.slice(0, 3) : [];
  if (files.length) {
    const it = DriveApp.getFoldersByName(INS_FOLDER);
    const root = it.hasNext() ? it.next() : DriveApp.createFolder(INS_FOLDER);
    const folder = root.createFolder(id);
    for (const f of files) {
      try {
        const bytes = Utilities.base64Decode(String(f.data || ''));
        if (!bytes.length || bytes.length > 5 * 1024 * 1024) continue;
        const name = qeClean_(f.name, 120).replace(/[\\/:*?"<>|]/g, ' ') || 'file';
        const type = /^(image\/(jpeg|png|webp)|application\/pdf)$/.test(f.type) ? f.type : 'application/octet-stream';
        links.push(folder.createFile(Utilities.newBlob(bytes, type, name)).getUrl());
      } catch (err) {}
    }
  }
  const sh = qeSheet_(INS_SHEET, INS_HEAD);
  sh.appendRow([id, qeNow_(), 'Received', qeClean_(d.name, 120), qeClean_(d.company, 160), email, qeClean_(d.phone, 40),
    qeClean_(d.country, 60), qeClean_(d.city, 200), qeClean_(d.site, 80), qeClean_(d.type, 120), qeClean_(d.std, 300),
    qeClean_(d.date, 40), qeClean_(d.urgency, 40), qeClean_(d.desc, 3000), qeClean_(d.lang, 20), links.join('\n'),
    '', '', '', '', '', '', qeNow_()]);
  try {
    MailApp.sendEmail(INS_OWNER, 'New inspection request ' + id + ' — ' + qeClean_(d.type, 80),
      'New on-site inspection request on qhseexpert.com\n\nID: ' + id + '\nName: ' + d.name + '\nCompany: ' + (d.company || '-') +
      '\nE-mail: ' + email + '\nPhone: ' + (d.phone || '-') + '\nLocation: ' + d.city + ', ' + d.country + '\nType: ' + d.type +
      '\nStandards: ' + (d.std || '-') + '\nPreferred date: ' + (d.date || '-') + ' (' + (d.urgency || '-') + ')\n\n' + qeClean_(d.desc, 3000) +
      (links.length ? '\n\nFiles:\n' + links.join('\n') : '') + '\n\nUpdate the status in the "Inspections" sheet:\n' + SpreadsheetApp.getActive().getUrl());
  } catch (err) {}
  return qeJson_({ ok: true, id: id, key: key });
}

function qeRows_(email) {
  const sh = qeSheet_(INS_SHEET, INS_HEAD);
  const v = sh.getDataRange().getValues();
  const out = [];
  for (let i = 1; i < v.length; i++) if (String(v[i][5]).toLowerCase() === email) out.push({ row: i + 1, r: v[i] });
  return out;
}
function qeFmt_(x) { return x instanceof Date ? Utilities.formatDate(x, 'Asia/Baku', 'yyyy-MM-dd HH:mm') : String(x || ''); }
function qeSafeUrl_(u) { u = String(u || '').trim(); return /^https:\/\//.test(u) ? u : ''; }

function qeList_(d, email) {
  const auth = qeAuth_(email, d.key);
  if (!auth.ok) return qeJson_({ ok: false, err: 'login' });
  const items = qeRows_(email).map(o => {
    const r = o.r;
    return { id: r[0], created: qeFmt_(r[1]), status: r[2] || 'Received', type: r[10], city: r[8], country: r[7], date: qeFmt_(r[12]),
      desc: String(r[14]).slice(0, 600), inspector: r[17], quote: String(r[18] || ''), checklist: qeSafeUrl_(r[19]), report: qeSafeUrl_(r[20]),
      reply: String(r[21] || ''), messages: String(r[22] || ''), updated: qeFmt_(r[23]) };
  }).reverse();
  return qeJson_({ ok: true, items: items });
}

function qeMsg_(d, email) {
  const auth = qeAuth_(email, d.key);
  if (!auth.ok) return qeJson_({ ok: false, err: 'login' });
  const text = qeClean_(d.text, 1000);
  if (!text) return qeJson_({ ok: false, err: 'missing' });
  const hit = qeRows_(email).find(o => o.r[0] === d.id);
  if (!hit) return qeJson_({ ok: false, err: 'not_found' });
  const sh = qeSheet_(INS_SHEET, INS_HEAD);
  const prev = String(hit.r[22] || '');
  sh.getRange(hit.row, 23).setValue((prev ? prev + '\n' : '') + '[' + qeNow_() + '] ' + text);
  sh.getRange(hit.row, 24).setValue(qeNow_());
  try { MailApp.sendEmail(INS_OWNER, 'Client message on ' + d.id, email + ' wrote:\n\n' + text + '\n\n' + SpreadsheetApp.getActive().getUrl()); } catch (err) {}
  return qeJson_({ ok: true });
}
