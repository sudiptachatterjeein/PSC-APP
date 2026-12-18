#!/usr/bin/env node
/**
 * One-time secure reward-key import.
 * Run from the repository root after configuring GOOGLE_APPLICATION_CREDENTIALS
 * or FIREBASE_SERVICE_ACCOUNT_JSON. Never deploy service-account credentials.
 */
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const admin = require('firebase-admin');

function init() {
  if (admin.apps.length) return;
  const raw = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
  if (raw) admin.initializeApp({ credential: admin.credential.cert(JSON.parse(raw)) });
  else admin.initializeApp({ credential: admin.credential.applicationDefault() });
}
async function main() {
  init();
  const db = admin.firestore();
  const packs = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'packs.json'), 'utf8'));
  const keys = new Map(), seenContent = new Set();
  let invalid = 0, duplicates = 0;
  for (const packName of packs) {
    const file = path.join(process.cwd(), packName + '.json');
    if (!fs.existsSync(file)) continue;
    let pack;
    try { pack = JSON.parse(fs.readFileSync(file, 'utf8')); } catch { console.warn('Skip invalid JSON:', packName); continue; }
    for (const q of (Array.isArray(pack.qs) ? pack.qs : [])) {
      if (!q || typeof q.q !== 'string' || !Array.isArray(q.o) || !Number.isInteger(q.a) || q.a < 0 || q.a >= q.o.length) { invalid++; continue; }
      const questionId = String(q.id || q.q.slice(0, 80)).slice(0, 500);
      if (!questionId) { invalid++; continue; }
      const dedupe = String(q.c || '') + '|' + q.q + '|' + String(q.o[q.a]);
      if (seenContent.has(dedupe)) { duplicates++; continue; }
      const docId = crypto.createHash('sha256').update(questionId).digest('hex');
      if (keys.has(docId)) { duplicates++; continue; }
      keys.set(docId, { questionId, answer: q.a, category: String(q.c || '').slice(0, 100), sourcePack: packName, dedupe });
      seenContent.add(dedupe);
    }
  }
  const all = [...keys.entries()];
  for (let i = 0; i < all.length; i += 400) {
    const batch = db.batch();
    for (const [id, value] of all.slice(i, i + 400)) {
      const { dedupe, ...record } = value;
      batch.set(db.collection('questionKeys').doc(id), { ...record, importedAt: admin.firestore.FieldValue.serverTimestamp() }, { merge: true });
    }
    await batch.commit();
    console.log('Imported', Math.min(i + 400, all.length), 'of', all.length);
  }
  console.log(JSON.stringify({ imported: all.length, invalid, duplicates, note: 'Existing Firestore coin balances are not migrated by this script.' }, null, 2));
  await admin.app().delete();
}
main().catch(error => { console.error(error); process.exitCode = 1; });
