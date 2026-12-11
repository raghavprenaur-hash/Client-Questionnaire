/**
 * Client Questionnaire backend
 * Lives inside the Google Sheet (Extensions > Apps Script) and lets the builder
 * page read and save questionnaires. The public form never touches this; it reads
 * the Sheet directly.
 *
 * Deploy: Deploy > New deployment > Web app
 *   Execute as: Me    Who has access: Anyone
 */

const HEADERS = ["type", "text", "help", "required", "options", "placeholder"];
const PASSWORD_KEY = "ADMIN_PASSWORD_HASH";

function doGet(e) {
  const action = (e.parameter.action || "list").toLowerCase();
  const book = SpreadsheetApp.getActiveSpreadsheet();

  if (action === "list") {
    return json({
      ok: true,
      tabs: book.getSheets().map((s) => s.getName()),
      hasPassword: !!props().getProperty(PASSWORD_KEY),
    });
  }

  if (action === "get") {
    const sheet = book.getSheetByName(e.parameter.tab || "");
    if (!sheet) return json({ ok: false, error: "That questionnaire doesn’t exist" });
    return json({ ok: true, rows: sheet.getDataRange().getDisplayValues() });
  }

  return json({ ok: false, error: "Unknown action" });
}

function doPost(e) {
  let body;
  try { body = JSON.parse(e.postData.contents); } catch (err) { return json({ ok: false, error: "Bad request" }); }

  const stored = props().getProperty(PASSWORD_KEY);

  // First run: pick the admin password
  if (body.action === "setPassword") {
    if (stored) return json({ ok: false, error: "A password is already set" });
    if (!body.newPassword || String(body.newPassword).length < 6) return json({ ok: false, error: "Use at least 6 characters" });
    props().setProperty(PASSWORD_KEY, hash(body.newPassword));
    return json({ ok: true });
  }

  if (!stored) return json({ ok: false, error: "Set a password first", needsPassword: true });
  if (hash(body.password || "") !== stored) return json({ ok: false, error: "Wrong password", badPassword: true });

  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    const book = SpreadsheetApp.getActiveSpreadsheet();
    const find = (name) => book.getSheetByName(name);

    switch (body.action) {
      case "check":
        return json({ ok: true });

      case "save": {
        const sheet = find(body.tab);
        if (!sheet) return json({ ok: false, error: "That questionnaire doesn’t exist" });
        writeRows(sheet, body.rows || []);
        return json({ ok: true, savedAt: new Date().toISOString() });
      }

      case "create": {
        const name = clean(body.tab);
        if (!name) return json({ ok: false, error: "Give it a name" });
        if (find(name)) return json({ ok: false, error: "That name is taken" });
        let sheet;
        if (body.from && find(body.from)) {
          sheet = find(body.from).copyTo(book).setName(name);
        } else {
          sheet = book.insertSheet(name, book.getSheets().length);
          writeRows(sheet, body.rows || []);
          sheet.getRange(1, 1, 1, HEADERS.length).setFontWeight("bold").setBackground("#f3f3f3");
        }
        return json({ ok: true, tab: sheet.getName() });
      }

      case "rename": {
        const sheet = find(body.tab);
        const name = clean(body.newName);
        if (!sheet) return json({ ok: false, error: "That questionnaire doesn’t exist" });
        if (!name) return json({ ok: false, error: "Give it a name" });
        if (find(name) && name !== body.tab) return json({ ok: false, error: "That name is taken" });
        sheet.setName(name);
        return json({ ok: true, tab: name });
      }

      case "delete": {
        const sheet = find(body.tab);
        if (!sheet) return json({ ok: false, error: "That questionnaire doesn’t exist" });
        if (book.getSheets().length < 2) return json({ ok: false, error: "You need at least one questionnaire" });
        if (book.getSheets()[0].getName() === body.tab) return json({ ok: false, error: "Make another one the default before deleting this" });
        book.deleteSheet(sheet);
        return json({ ok: true });
      }

      case "makedefault": {
        const sheet = find(body.tab);
        if (!sheet) return json({ ok: false, error: "That questionnaire doesn’t exist" });
        book.setActiveSheet(sheet);
        book.moveActiveSheet(1);
        return json({ ok: true });
      }

      case "changepassword": {
        if (!body.newPassword || String(body.newPassword).length < 6) return json({ ok: false, error: "Use at least 6 characters" });
        props().setProperty(PASSWORD_KEY, hash(body.newPassword));
        return json({ ok: true });
      }
    }
    return json({ ok: false, error: "Unknown action" });
  } finally {
    lock.releaseLock();
  }
}

function writeRows(sheet, rows) {
  const width = HEADERS.length;
  const data = [HEADERS].concat(rows.map((r) => HEADERS.map((h) => (r[h] == null ? "" : String(r[h])))));
  const height = Math.max(sheet.getLastRow(), data.length, 1);
  const area = sheet.getRange(1, 1, height, width);
  // The builder decides what's valid now, so old dropdown rules in these columns would only get in the way
  area.clearDataValidations();
  area.clearContent();
  // Plain text, so things like "1-10" never turn into dates
  sheet.getRange(1, 1, data.length, width).setNumberFormat("@").setValues(data);
  sheet.setFrozenRows(1);
}

function clean(name) {
  return String(name || "").toLowerCase().trim().replace(/[^a-z0-9-]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40);
}

function hash(s) {
  const bytes = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, "cq::" + s, Utilities.Charset.UTF_8);
  return Utilities.base64Encode(bytes);
}

function props() { return PropertiesService.getScriptProperties(); }

function json(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

/* Forgot the password? Run this once from the Apps Script editor, then set a new one in the builder. */
function resetPassword() { props().deleteProperty(PASSWORD_KEY); }
