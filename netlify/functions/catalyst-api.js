const admin = require('firebase-admin');
const { randomUUID } = require('node:crypto');

let app;
function services() {
  if (!app) {
    const raw = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
    if (!raw) throw new Error('FIREBASE_SERVICE_ACCOUNT_JSON is not configured');
    const serviceAccount = JSON.parse(raw);
    app = admin.apps.length ? admin.app() : admin.initializeApp({ credential: admin.credential.cert(serviceAccount) });
  }
  return { auth: admin.auth(), db: admin.firestore(), FieldValue: admin.firestore.FieldValue };
}
const json = (statusCode, body) => ({ statusCode, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' }, body: JSON.stringify(body) });
function bodyOf(event) { try { return JSON.parse(event.body || '{}'); } catch { return {}; } }
async function requireUser(event, auth) {
  const h = event.headers || {};
  const header = h.authorization || h.Authorization || '';
  const token = header.match(/^Bearer\s+(.+)$/i)?.[1];
  if (!token) throw Object.assign(new Error('Sign in is required.'), { status: 401 });
  try { return await auth.verifyIdToken(token, true); }
  catch { throw Object.assign(new Error('Your session is invalid or expired. Sign in again.'), { status: 401 }); }
}
async function rateLimit(db, uid, key, limit, windowMs) {
  const ref = db.collection('_rateLimits').doc(uid + '_' + key);
  await db.runTransaction(async tx => {
    const snap = await tx.get(ref), now = Date.now();
    const d = snap.exists ? snap.data() : {};
    const start = Number(d.start || 0), count = start && now - start < windowMs ? Number(d.count || 0) : 0;
    if (count >= limit) throw Object.assign(new Error('Usage limit reached. Please try again later.'), { status: 429 });
    tx.set(ref, { start: count ? start : now, count: count + 1, updatedAt: new Date(now) });
  });
}
exports.handler = async event => {
  if (event.httpMethod !== 'POST') return json(405, { error: 'Method not allowed.' });
  let db, uid;
  try {
    const s = services(); db = s.db;
    const decoded = await requireUser(event, s.auth); uid = decoded.uid;
    const b = bodyOf(event), action = String(b.action || '');
    if (action === 'admin-overview') {
      if (String(decoded.email || '').toLowerCase() !== 'sudiptachatterjee.work@gmail.com' || decoded.email_verified !== true) throw Object.assign(new Error('Verified administrator account required.'), { status: 403 });
      await rateLimit(db, uid, 'admin-overview', 30, 60 * 60 * 1000);
      // Keep the dashboard request bounded: count aggregations plus a capped profile sample.
      // Never scan every exam attempt document during a page load.
      const usersRef=db.collection('users');
      const [countSnap,userSnap]=await Promise.all([
        usersRef.count().get(),
        usersRef.orderBy('updatedAt','desc').limit(300).get().catch(()=>usersRef.limit(300).get())
      ]);
      let totalCoins=0,totalQuestionAttempts=0,totalMockTests=0;
      const users=userSnap.docs.map(doc=>{
        const d=doc.data()||{};let p={};try{p=JSON.parse(d.json||'{}')}catch{}
        const coins=Math.max(0,Number(p.coins)||0);
        const history=Array.isArray(p.history)?p.history:[];
        const mockTests=history.filter(x=>x&&x.mode==='exam').length;
        const questions=Array.isArray(p.answerLog)?p.answerLog.length:0;
        totalCoins+=coins;totalQuestionAttempts+=questions;totalMockTests+=mockTests;
        return{uid:doc.id,email:String(d.email||p.email||''),name:String(p.name||d.displayName||''),coins,mockTests,questionAttempts:questions};
      }).sort((x,y)=>y.coins-x.coins);
      return json(200,{totalUsers:countSnap.data().count,totalMockTests,totalQuestionAttempts,totalCoins,users,profileSampleSize:userSnap.size,generatedAt:Date.now(),bandwidth:{status:'not_configured',uploadBytes:null,downloadBytes:null}});
    }
    if (action === 'answer-submit') {
      await rateLimit(db, uid, 'answer-submit', 240, 60 * 60 * 1000);
      const questionId = String(b.questionId || '').slice(0, 500);
      const selected = Number(b.selectedAnswer);
      if (!questionId || !Number.isInteger(selected) || selected < 0 || selected > 5) return json(400, { error: 'Invalid answer submission.' });
      const keyId = require('node:crypto').createHash('sha256').update(questionId).digest('hex');
      const keyRef = db.collection('questionKeys').doc(keyId);
      const accountRef = db.collection('users').doc(uid).collection('private').doc('coinAccount');
      const attemptRef = db.collection('users').doc(uid).collection('questionAttempts').doc(keyId);
      const ledgerRef = db.collection('users').doc(uid).collection('coinLedger').doc(keyId);
      const result = await db.runTransaction(async tx => {
        const keySnap = await tx.get(keyRef);
        const accountSnap = await tx.get(accountRef);
        const attemptSnap = await tx.get(attemptRef);
        const balance = Math.max(0, Number(accountSnap.exists ? accountSnap.data().balance : 0) || 0);
        if (attemptSnap.exists) return { balance, alreadyAttempted: true, awarded: 0, correct: !!attemptSnap.data().correct };
        if (!keySnap.exists) throw Object.assign(new Error('This question is not yet registered for secure rewards. Please sync later.'), { status: 409 });
        const key = keySnap.data();
        if (key.questionId !== questionId) throw Object.assign(new Error('Question key mismatch.'), { status: 409 });
        const correct = selected === Number(key.answer), now = Date.now();
        tx.create(attemptRef, { questionId, selectedAnswer: selected, correct, createdAt: s.FieldValue.serverTimestamp(), createdAtMs: now });
        if (!correct) return { balance, alreadyAttempted: false, awarded: 0, correct: false };
        const next = balance + 10;
        tx.create(ledgerRef, { questionId, delta: 10, kind: 'correct-first-attempt', createdAt: s.FieldValue.serverTimestamp(), createdAtMs: now });
        tx.set(accountRef, { balance: next, earnedTotal: Math.max(0, Number(accountSnap.exists ? accountSnap.data().earnedTotal : 0) || 0) + 10, spentTotal: Math.max(0, Number(accountSnap.exists ? accountSnap.data().spentTotal : 0) || 0), transactionCount: Math.max(0, Number(accountSnap.exists ? accountSnap.data().transactionCount : 0) || 0) + 1, updatedAt: s.FieldValue.serverTimestamp(), updatedAtMs: now }, { merge: true });
        return { balance: next, alreadyAttempted: false, awarded: 10, correct: true };
      });
      return json(200, result);
    }
    if (action === 'coin-balance') {
      const accountRef = db.collection('users').doc(uid).collection('private').doc('coinAccount');
      const [accountSnap, ledgerSnap] = await Promise.all([
        accountRef.get(),
        db.collection('users').doc(uid).collection('coinLedger').orderBy('createdAtMs', 'desc').limit(100).get()
      ]);
      const transactions = ledgerSnap.docs.map(d => { const x=d.data(); return { t:Number(x.createdAtMs)||0, delta:Number(x.delta)||0, kind:String(x.kind||''), questionId:String(x.questionId||'') }; });
      const account = accountSnap.exists ? accountSnap.data() : {};
      return json(200, { balance: Math.max(0, Number(account.balance) || 0), earnedTotal: Math.max(0, Number(account.earnedTotal) || 0), spentTotal: Math.max(0, Number(account.spentTotal) || 0), transactionCount: Math.max(0, Number(account.transactionCount) || 0), transactions });
    }
    if (action === 'tutor') {
      await rateLimit(db, uid, 'tutor', 20, 60 * 60 * 1000);
      const apiKey = process.env.OPENAI_API_KEY;
      if (!apiKey) return json(503, { error: 'AI Tutor is not configured yet. Ask the administrator to add the server AI key.' });
      const question = String(b.question || '').trim().slice(0, 3500);
      const context = String(b.context || '').trim().slice(0, 5000);
      if (question.length < 3) return json(400, { error: 'Enter a study question first.' });
      const prompt = 'You are Catalyst Study Tutor for SSC MTS/CHSL/CGL and WBPSC learners. Explain accurately in clear, exam-focused language. Show the key concept, step-by-step reasoning where useful, a short memory trick, and one caution about common traps. If uncertain, say so. Do not invent exam citations.\n\nStudent question: ' + question + '\n\nOptional question-bank context: ' + context;
      const response = await fetch('https://api.openai.com/v1/responses', {
        method: 'POST',
        headers: { authorization: 'Bearer ' + apiKey, 'content-type': 'application/json' },
        body: JSON.stringify({ model: process.env.OPENAI_MODEL || 'gpt-4.1-mini', input: prompt, max_output_tokens: 900 })
      });
      const data = await response.json();
      if (!response.ok) return json(502, { error: 'The AI Tutor provider could not complete the request. Please retry.' });
      const answer = data.output_text || (data.output || []).flatMap(x => x.content || []).filter(x => x.type === 'output_text').map(x => x.text).join('\n');
      if (!answer) return json(502, { error: 'The tutor returned an empty answer. Please retry.' });
      return json(200, { answer });
    }
    if (action === 'exam-start') {
      await rateLimit(db, uid, 'exam-start', 10, 60 * 60 * 1000);
      const packId = String(b.packId || '').trim();
      if (!/^[a-zA-Z0-9_-]{1,80}$/.test(packId)) return json(400, { error: 'Invalid exam pack.' });
      const packSnap = await db.collection('examPacks').doc(packId).get();
      if (!packSnap.exists || packSnap.data().published !== true) return json(404, { error: 'This official exam pack is not published yet.' });
      const pack = packSnap.data(), questions = Array.isArray(pack.questions) ? pack.questions : [];
      if (!questions.length || questions.length > 300) return json(400, { error: 'Exam pack must contain 1–300 questions.' });
      const durationSeconds = Math.max(60, Math.min(4 * 60 * 60, Number(pack.durationSeconds) || 3600));
      const attemptId = randomUUID(), now = Date.now();
      const order = questions.map((q, i) => i).sort(() => Math.random() - 0.5);
      const selected = order.map(i => questions[i]);
      const safeQuestions = selected.map((q, i) => ({ id: String(q.id || i), question: String(q.question || q.q || ''), options: Array.isArray(q.options || q.o) ? (q.options || q.o).map(String) : [] }));
      if (safeQuestions.some(q => !q.question || q.options.length < 2 || q.options.length > 6)) return json(500, { error: 'The published exam pack contains an invalid question.' });
      await db.collection('examAttempts').doc(attemptId).create({ uid, packId, questionIds: order.map(i => String(questions[i].id || i)), startedAt: s.FieldValue.serverTimestamp(), startedAtMs: now, expiresAtMs: now + durationSeconds * 1000, durationSeconds, status: 'in_progress' });
      return json(200, { attemptId, title: String(pack.title || 'Mock Examination'), durationSeconds, questions: safeQuestions });
    }
    if (action === 'exam-submit') {
      const attemptId = String(b.attemptId || '');
      const answers = b.answers && typeof b.answers === 'object' ? b.answers : {};
      if (!/^[a-f0-9-]{30,40}$/i.test(attemptId)) return json(400, { error: 'Invalid exam attempt.' });
      const ref = db.collection('examAttempts').doc(attemptId);
      const result = await db.runTransaction(async tx => {
        const snap = await tx.get(ref);
        if (!snap.exists || snap.data().uid !== uid) throw Object.assign(new Error('Exam attempt not found.'), { status: 404 });
        const a = snap.data();
        if (a.status !== 'in_progress') return a.result || { alreadySubmitted: true };
        const packSnap = await tx.get(db.collection('examPacks').doc(a.packId));
        if (!packSnap.exists) throw Object.assign(new Error('Exam pack is no longer available.'), { status: 409 });
        const leaderboardRef = db.collection('leaderboard').doc(uid);
        const leaderboardSnap = await tx.get(leaderboardRef);
        const all = packSnap.data().questions || [], byId = new Map(all.map((q, i) => [String(q.id || i), q]));
        let correct = 0, attempted = 0;
        const review = a.questionIds.map((id, i) => {
          const q = byId.get(id); if (!q) return null;
          const chosen = Number.isInteger(answers[i]) ? answers[i] : -1;
          const answer = Number(q.answer ?? q.a);
          const valid = chosen >= 0 && chosen < (q.options || q.o || []).length;
          if (valid) attempted++;
          const isCorrect = valid && chosen === answer; if (isCorrect) correct++;
          return { id, chosen: valid ? chosen : -1, correct: isCorrect, answer, explanation: String(q.explanation || q.exp || '').slice(0, 3000) };
        }).filter(Boolean);
        const total = a.questionIds.length, now = Date.now();
        const result = { total, attempted, correct, wrong: attempted - correct, skipped: total - attempted, accuracy: total ? Math.round(correct / total * 100) : 0, submittedAtMs: now, timeExpired: now > a.expiresAtMs, review };
        tx.update(ref, { status: 'submitted', submittedAt: s.FieldValue.serverTimestamp(), result });
        tx.set(db.collection('users').doc(uid).collection('examResults').doc(attemptId), { packId: a.packId, ...result, review: review.map(x => ({ id: x.id, chosen: x.chosen, correct: x.correct, answer: x.answer, explanation: x.explanation })) });
        const previous = leaderboardSnap.exists ? leaderboardSnap.data() : {};
        const accuracy = total ? Math.round(correct / total * 100) : 0;
        const previousAccuracy = Number(previous.accuracy ?? previous.score ?? 0);
        const better = !leaderboardSnap.exists || accuracy > previousAccuracy ||
          (accuracy === previousAccuracy && correct > Number(previous.correct || 0));
        if (better) tx.set(leaderboardRef, {
          uid, displayName: String(decoded.name || 'Learner').slice(0, 60),
          score: accuracy, correct, total, accuracy,
          packId: a.packId, updatedAtMs: now, updatedAt: s.FieldValue.serverTimestamp()
        }, { merge: true });
        return result;
      });
      return json(200, result);
    }
    if (action === 'revision-get') {
      const snap = await db.collection('users').doc(uid).collection('private').doc('revision').get();
      return json(200, { revision: snap.exists ? snap.data() : { items: {}, updatedAt: null } });
    }
    if (action === 'revision-save') {
      const items = b.items;
      if (!items || typeof items !== 'object' || Array.isArray(items) || Object.keys(items).length > 10000) return json(400, { error: 'Invalid revision payload.' });
      const clean = {};
      for (const [id, v] of Object.entries(items)) {
        if (!/^[a-zA-Z0-9_-]{1,100}$/.test(id) || !v || typeof v !== 'object') continue;
        clean[id] = { n: Math.max(0, Math.min(1000, Number(v.n) || 0)), stage: Math.max(0, Math.min(4, Number(v.stage) || 0)), dueAt: Math.max(0, Number(v.dueAt) || 0), ts: Math.max(0, Number(v.ts) || 0), updatedAt: Date.now() };
      }
      await db.collection('users').doc(uid).collection('private').doc('revision').set({ items: clean, updatedAt: s.FieldValue.serverTimestamp() }, { merge: false });
      return json(200, { saved: Object.keys(clean).length });
    }
    return json(400, { error: 'Unknown action.' });
  } catch (e) {
    const status = e.status || 500;
    if (status >= 500) console.error('Catalyst API error', e);
    return json(status, { error: status === 500 ? 'The secure service is temporarily unavailable.' : e.message });
  }
};
