/**
 * Pramoda & Kesara — RSVP + Wishes receiver
 *
 * Spreadsheet:
 * https://docs.google.com/spreadsheets/d/1zjqAxb3fQN5owVXfKpY3HBNqfsxORUDV4Z1bMy0FtcU/edit
 *
 * The "RSVP" and "Wishes" sheets (with formatted headers) are created automatically
 * on the first request, or right away by running setup() once from the editor.
 */

const SPREADSHEET_ID = '1zjqAxb3fQN5owVXfKpY3HBNqfsxORUDV4Z1bMy0FtcU';
const TIME_ZONE = 'Asia/Colombo';

const SHEETS = {
  rsvp: {
    name: 'RSVP',
    headers: ['Timestamp', 'Name', 'Attending', 'Guest Count', 'Invited As'],
    widths: [170, 220, 110, 110, 240],
  },
  wishes: {
    name: 'Wishes',
    headers: ['Timestamp', 'Name', 'Wish', 'Invited As'],
    widths: [170, 220, 420, 240],
    wrapColumn: 3,
  },
};

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);

  try {
    const p = parseParams_(e);
    const action = String(p.action || 'rsvp').trim().toLowerCase();

    if (action === 'rsvp') return json_(saveRsvp_(p));
    if (action === 'wish') return json_(saveWish_(p));
    return json_({ ok: false, error: 'Invalid action' });
  } catch (err) {
    return json_({ ok: false, error: String(err && err.message ? err.message : err) });
  } finally {
    lock.releaseLock();
  }
}

// Opening the web app URL in a browser shows this: handy to confirm the deployment works.
function doGet() {
  setup();
  return json_({ ok: true, message: 'RSVP endpoint is running' });
}

// Run once from the Apps Script editor to authorize and create both sheets.
function setup() {
  getSheet_(SHEETS.rsvp);
  getSheet_(SHEETS.wishes);
}

function saveRsvp_(p) {
  const name = clean_(p.name);
  if (!name) return { ok: false, error: 'Name is required' };

  const guests = Math.max(0, Math.min(50, parseInt(p.guests, 10) || 0));
  const attendingRaw = String(p.attending || '').toLowerCase();
  const attending = attendingRaw ? attendingRaw === 'yes' : guests > 0;
  const invitedAs = clean_(p.invitedAs);
  const timestamp = now_();

  getSheet_(SHEETS.rsvp).appendRow([
    timestamp,
    name,
    attending ? 'Yes' : 'No',
    attending ? Math.max(1, guests) : 0,
    invitedAs,
  ]);

  const wish = clean_(p.message);
  if (wish) {
    getSheet_(SHEETS.wishes).appendRow([timestamp, name, wish, invitedAs]);
  }

  return { ok: true };
}

function saveWish_(p) {
  const name = clean_(p.name);
  const wish = clean_(p.message);
  if (!name || !wish) return { ok: false, error: 'Name and wish are required' };

  getSheet_(SHEETS.wishes).appendRow([now_(), name, wish, clean_(p.invitedAs)]);
  return { ok: true };
}

function getSheet_(config) {
  const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  let sheet = ss.getSheetByName(config.name);
  if (!sheet) sheet = ss.insertSheet(config.name);

  if (sheet.getLastRow() === 0) {
    const cols = config.headers.length;
    sheet.getRange(1, 1, 1, cols)
      .setValues([config.headers])
      .setFontWeight('bold')
      .setBackground('#b98a2f')
      .setFontColor('#ffffff')
      .setHorizontalAlignment('center');
    sheet.setFrozenRows(1);
    config.widths.forEach(function (width, i) {
      sheet.setColumnWidth(i + 1, width);
    });
    if (config.wrapColumn) {
      sheet.getRange(1, config.wrapColumn, sheet.getMaxRows(), 1).setWrap(true);
    }
  }
  return sheet;
}

function parseParams_(e) {
  const params = Object.assign({}, (e && e.parameter) || {});
  const body = e && e.postData && e.postData.contents ? String(e.postData.contents).trim() : '';
  if (body.charAt(0) === '{') {
    try {
      Object.assign(params, JSON.parse(body));
    } catch (ignored) {}
  }
  return params;
}

function now_() {
  return Utilities.formatDate(new Date(), TIME_ZONE, 'yyyy-MM-dd HH:mm:ss');
}

// Trim, cap length, and stop values like "=SUM(...)" from being run as formulas.
function clean_(value) {
  const text = String(value == null ? '' : value).trim().slice(0, 2000);
  return /^[=+\-@]/.test(text) ? "'" + text : text;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
