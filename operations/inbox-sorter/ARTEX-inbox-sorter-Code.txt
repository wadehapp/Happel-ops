/**
 * ARTEX inbox sorter: Gmail side (Google Apps Script, runs in Wade's Google account).
 *
 * Install: paste this file into a new Apps Script project, choose setup, click Run, approve.
 * No Script Properties and no manifest edit are needed.
 *
 * Every 5 minutes checkInbox finds new incoming mail, including Spam, skips Wade's own
 * sent mail and drafts, and posts each message once to the artex-inbox-sorter Worker.
 * The Worker recognizes Wade's script by the Google identity token, so no shared secret is needed.
 */

var WORKER_URL = 'https://artex-inbox-sorter.artex-data.workers.dev';
var MAX_PER_RUN = 40;          // stay well inside Apps Script runtime limits
var BATCH_SIZE = 10;           // messages per POST to the Worker
var OVERLAP_MINUTES = 30;      // re-scan window so late-arriving mail is not missed
var DEFAULT_LOOKBACK_HOURS = 24;
var OWNER = 'wadehapp10@gmail.com';

// Processed ids are kept in small chunks so no Script Properties value gets near the 9 KB limit.
// Gmail message ids are 16 hex characters, so 150 ids per chunk is about 2.4 KB.
var PROCESSED_CHUNK_SIZE = 150;
var PROCESSED_MAX_CHUNKS = 3;   // at most 450 recent ids; the Worker also dedupes by message id

function setup() {
  var triggers = ScriptApp.getProjectTriggers();
  for (var i = 0; i < triggers.length; i++) {
    if (triggers[i].getHandlerFunction() === 'checkInbox') ScriptApp.deleteTrigger(triggers[i]);
  }
  ScriptApp.newTrigger('checkInbox').timeBased().everyMinutes(5).create();
  var props = PropertiesService.getScriptProperties();
  if (!props.getProperty('START_AFTER')) props.setProperty('START_AFTER', new Date().toISOString());
  // Referencing the account email makes Google include it in the identity token.
  var who = Session.getEffectiveUser().getEmail();
  var ping = UrlFetchApp.fetch(WORKER_URL + '/ingest', {
    method: 'post',
    contentType: 'application/json',
    headers: authHeaders_(ScriptApp.getIdentityToken()),
    payload: JSON.stringify({ messages: [], dry_run: true }),
    muteHttpExceptions: true
  });
  if (ping.getResponseCode() !== 200) {
    removeTrigger();
    throw new Error('Could not connect the sorter for ' + who + ': ' + ping.getContentText().slice(0, 300));
  }
  console.log('Connected. Trigger installed: checkInbox every 5 minutes.');
  runOnce_();
}

function removeTrigger() {
  var triggers = ScriptApp.getProjectTriggers();
  for (var i = 0; i < triggers.length; i++) {
    if (triggers[i].getHandlerFunction() === 'checkInbox') ScriptApp.deleteTrigger(triggers[i]);
  }
  console.log('Trigger removed.');
}

function status() {
  var props = PropertiesService.getScriptProperties();
  console.log(JSON.stringify({
    start_after: props.getProperty('START_AFTER'),
    last_scan: props.getProperty('LAST_SCAN'),
    processed_count: loadProcessed_().length,
    triggers: ScriptApp.getProjectTriggers().map(function (t) { return t.getHandlerFunction(); })
  }));
}

function checkInbox() {
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(5000)) return; // previous run still going
  try {
    runOnce_();
  } finally {
    lock.releaseLock();
  }
}

function runOnce_() {
  var props = PropertiesService.getScriptProperties();
  var idToken = null;
  try { idToken = ScriptApp.getIdentityToken(); } catch (e) { idToken = null; }
  if (!idToken) {
    console.error('No Google token available. Run setup again and approve permissions.');
    return;
  }

  var now = new Date();
  var lastScan = props.getProperty('LAST_SCAN');
  var startAfter = props.getProperty('START_AFTER');
  var sinceMs;
  if (lastScan) {
    sinceMs = new Date(lastScan).getTime() - OVERLAP_MINUTES * 60000;
  } else if (startAfter) {
    sinceMs = new Date(startAfter).getTime();
  } else {
    sinceMs = now.getTime() - DEFAULT_LOOKBACK_HOURS * 3600000;
  }
  var sinceEpoch = Math.floor(sinceMs / 1000);

  var processedList = loadProcessed_();
  var processed = {};
  processedList.forEach(function (id) { processed[id] = true; });

  var candidates = [];
  var seenThreads = {};

  // 1. Regular mail: inbox, categories, archived. Sent and drafts excluded.
  var query = '-in:sent -in:drafts -in:chats -in:spam after:' + sinceEpoch;
  var start = 0;
  while (candidates.length < MAX_PER_RUN) {
    var threads = GmailApp.search(query, start, 50);
    if (!threads.length) break;
    for (var t = 0; t < threads.length; t++) {
      collectThread_(threads[t], false, sinceMs, processed, candidates, seenThreads);
      if (candidates.length >= MAX_PER_RUN) break;
    }
    if (threads.length < 50) break;
    start += 50;
  }

  // 2. Spam: GmailApp.search does not return Spam, so scan spam threads directly.
  var s = 0;
  while (candidates.length < MAX_PER_RUN) {
    var spamThreads = GmailApp.getSpamThreads(s, 50);
    if (!spamThreads.length) break;
    var olderThanWindow = false;
    for (var u = 0; u < spamThreads.length; u++) {
      var st = spamThreads[u];
      if (st.getLastMessageDate().getTime() < sinceMs) { olderThanWindow = true; continue; }
      collectThread_(st, true, sinceMs, processed, candidates, seenThreads);
      if (candidates.length >= MAX_PER_RUN) break;
    }
    // Spam threads come newest first, so stop once a page reaches mail older than the window.
    if (olderThanWindow || spamThreads.length < 50) break;
    s += 50;
  }

  var allOk = true;
  for (var b = 0; b < candidates.length; b += BATCH_SIZE) {
    var slice = candidates.slice(b, b + BATCH_SIZE);
    var payload = slice.map(function (c) { return toPayload_(c); });
    var resp;
    try {
      resp = UrlFetchApp.fetch(WORKER_URL + '/ingest', {
        method: 'post',
        contentType: 'application/json',
        headers: authHeaders_(idToken),
        payload: JSON.stringify({ messages: payload }),
        muteHttpExceptions: true
      });
    } catch (e) {
      console.error('Worker request failed: ' + e);
      allOk = false;
      break;
    }
    var code = resp.getResponseCode();
    if (code !== 200) {
      console.error('Worker returned HTTP ' + code + ': ' + resp.getContentText().slice(0, 300));
      allOk = false;
      break;
    }
    var data = JSON.parse(resp.getContentText());
    var retry = {};
    (data.retry || []).forEach(function (id) { retry[id] = true; });
    (data.results || []).forEach(function (r) {
      if (r.messageId && !retry[r.messageId] && r.status !== 'error' && r.status !== 'rejected' && !processed[r.messageId]) {
        processed[r.messageId] = true;
        processedList.push(r.messageId);
      }
    });
    if (data.retry && data.retry.length) allOk = false;
  }

  saveProcessed_(processedList);
  // Only advance the scan cursor when every candidate was handled, so failures are retried.
  if (allOk && candidates.length < MAX_PER_RUN) props.setProperty('LAST_SCAN', now.toISOString());
  console.log('Checked ' + candidates.length + ' new message(s). allOk=' + allOk);
}

function authHeaders_(idToken) {
  var h = {};
  if (idToken) h['Authorization'] = 'Bearer ' + idToken;
  return h;
}

function collectThread_(thread, isSpam, sinceMs, processed, candidates, seenThreads) {
  var tid = thread.getId();
  if (seenThreads[tid]) return;
  seenThreads[tid] = true;
  var msgs = thread.getMessages();
  var threadSubjects = [];
  var threadHasOwner = false;
  for (var k = 0; k < msgs.length; k++) {
    threadSubjects.push(msgs[k].getSubject() || '');
    if (msgs[k].isDraft() || isOwner_(msgs[k].getFrom())) threadHasOwner = true;
  }
  for (var j = 0; j < msgs.length; j++) {
    var m = msgs[j];
    var id = m.getId();
    if (processed[id]) continue;
    if (m.isDraft()) { processed[id] = true; continue; }
    if (isOwner_(m.getFrom())) { processed[id] = true; continue; }
    if (m.getDate().getTime() < sinceMs) continue; // old message inside a recently bumped thread
    candidates.push({ msg: m, thread: thread, threadSubjects: threadSubjects, threadHasOwner: threadHasOwner, isSpam: isSpam });
    if (candidates.length >= MAX_PER_RUN) break;
  }
}

function toPayload_(c) {
  var m = c.msg;
  var body = '';
  try { body = m.getPlainBody() || ''; } catch (e) { body = ''; }
  var labels = [];
  try { if (m.isInInbox()) labels.push('INBOX'); } catch (e) {}
  var spam = c.isSpam;
  try { if (c.thread.isInSpam && c.thread.isInSpam()) spam = true; } catch (e) {}
  if (spam) labels.push('SPAM');
  return {
    messageId: m.getId(),
    threadId: c.thread.getId(),
    from: m.getFrom() || '',
    to: m.getTo() || '',
    cc: m.getCc() || '',
    replyTo: m.getReplyTo() || '',
    subject: m.getSubject() || '',
    date: m.getDate().toISOString(),
    labels: labels,
    threadSubjects: c.threadSubjects,
    threadHasOwnerMessage: c.threadHasOwner,
    body: body.slice(0, 6000)
  };
}

function isOwner_(from) {
  return String(from || '').toLowerCase().indexOf(OWNER) !== -1;
}

function loadProcessed_() {
  var props = PropertiesService.getScriptProperties();
  var n = parseInt(props.getProperty('PROCESSED_CHUNKS') || '0', 10) || 0;
  var list = [];
  for (var i = 0; i < n; i++) {
    var v = props.getProperty('PROCESSED_' + i);
    if (v) list = list.concat(v.split(',').filter(function (x) { return !!x; }));
  }
  // Migrate from the older single-value format if present.
  var legacy = props.getProperty('PROCESSED_IDS');
  if (legacy) {
    try { list = list.concat(Object.keys(JSON.parse(legacy))); } catch (e) {}
  }
  return list;
}

function saveProcessed_(list) {
  var props = PropertiesService.getScriptProperties();
  var max = PROCESSED_CHUNK_SIZE * PROCESSED_MAX_CHUNKS;
  var keep = list.slice(Math.max(0, list.length - max)); // newest at the end
  var chunks = [];
  for (var i = 0; i < keep.length; i += PROCESSED_CHUNK_SIZE) {
    chunks.push(keep.slice(i, i + PROCESSED_CHUNK_SIZE).join(','));
  }
  var oldN = parseInt(props.getProperty('PROCESSED_CHUNKS') || '0', 10) || 0;
  for (var c = 0; c < chunks.length; c++) props.setProperty('PROCESSED_' + c, chunks[c]);
  for (var d = chunks.length; d < oldN; d++) props.deleteProperty('PROCESSED_' + d);
  props.setProperty('PROCESSED_CHUNKS', String(chunks.length));
  if (props.getProperty('PROCESSED_IDS')) props.deleteProperty('PROCESSED_IDS');
}
