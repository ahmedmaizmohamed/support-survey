/**
 * Support Functions Survey – receives answers from the survey page and saves them to this Google Sheet.
 * One row per person per team. Paste this into Extensions → Apps Script in your Sheet. See README.md.
 */

// Set to false to close the survey. The page then tells people it's closed.
const SURVEY_OPEN = true;

const SHEET_NAME = 'Responses';
const TEAMS = [
  'Procurement, Warehouse & Logistics', 'Legal', 'Strategy & PMO', 'Credit Collections', 'Financial Control',
  'Treasury', 'Administration', 'Human Resources', 'IT SOC / Service Desk', 'Digital Growth'
];
const FREQ = ['Daily', 'Weekly', 'Monthly', 'Now and then', 'Rarely'];
const QCOUNT = 12;
const HEADERS = ['Timestamp', 'SubmissionId', 'Team', 'Unit', 'Frequency', 'TeamsSelected']
  .concat(Array.from({ length: QCOUNT }, (_, i) => 'Q' + (i < 9 ? '0' : '') + (i + 1)))
  .concat(['WellDone', 'Improve']);

function doPost(e) {
  try {
    if (!SURVEY_OPEN) return reply({ ok: false, closed: true });
    const d = JSON.parse(e.postData.contents);

    // Check the submission looks like it came from the survey page.
    const sid = String(d.sid || '');
    if (d.v !== 1 || !/^[a-z0-9-]{6,40}$/.test(sid)) throw new Error('bad request');
    if (FREQ.indexOf(d.frequency) < 0) throw new Error('bad frequency');
    if (!Array.isArray(d.teams) || !d.teams.length || d.teams.length > TEAMS.length) throw new Error('bad teams');

    const now = new Date();
    const selected = d.teams.map(t => t.team).join('; ');
    const rows = d.teams.map(t => {
      if (TEAMS.indexOf(t.team) < 0) throw new Error('unknown team');
      if (!Array.isArray(t.ratings) || t.ratings.length !== QCOUNT) throw new Error('bad ratings');
      const r = t.ratings.map(x => (x === '' || x === null ? '' : Number(x)));
      if (r.some(x => x !== '' && !(x >= 1 && x <= 5 && Math.round(x) === x))) throw new Error('bad rating value');
      return [now, sid, t.team, String(t.unit || '').slice(0, 40), d.frequency, selected]
        .concat(r)
        .concat([clean(t.good), clean(t.improve)]);
    });

    const lock = LockService.getScriptLock();
    lock.waitLock(20000);
    try {
      const sh = sheet();
      // Remove earlier rows from the same submission, so "Update my answers" replaces rather than adds.
      const last = sh.getLastRow();
      if (last > 1) {
        const ids = sh.getRange(2, 2, last - 1, 1).getValues();
        for (let i = ids.length - 1; i >= 0; i--) if (ids[i][0] === sid) sh.deleteRow(i + 2);
      }
      sh.getRange(sh.getLastRow() + 1, 1, rows.length, HEADERS.length).setValues(rows);
    } finally {
      lock.releaseLock();
    }
    return reply({ ok: true, rows: rows.length });
  } catch (err) {
    return reply({ ok: false, error: String(err.message || err) });
  }
}

// Lets you check the web app URL in a browser: it should say the survey is ready.
function doGet() {
  return reply({ ok: true, message: SURVEY_OPEN ? 'Survey is ready to receive answers.' : 'Survey is closed.' });
}

function sheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(SHEET_NAME);
  if (!sh) sh = ss.insertSheet(SHEET_NAME);
  if (sh.getLastRow() === 0) {
    sh.appendRow(HEADERS);
    sh.setFrozenRows(1);
    sh.getRange(1, 1, 1, HEADERS.length).setFontWeight('bold');
  }
  return sh;
}

// Plain text only, capped, and safe to open in Sheets/Excel (no formulas).
function clean(s) {
  s = String(s || '').slice(0, 2000).trim();
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}

function reply(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

// Run this once from the editor (select setup → Run) to create the Responses tab and approve access.
function setup() {
  sheet();
}
