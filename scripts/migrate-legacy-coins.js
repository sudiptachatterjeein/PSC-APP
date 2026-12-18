#!/usr/bin/env node
/**
 * One-time migration of legacy client-synced coin balances and attempts.
 * Dry-run by default. Add --apply to write to Firestore.
 * Uses GOOGLE_APPLICATION_CREDENTIALS or FIREBASE_SERVICE_ACCOUNT_JSON.
 */
const fs = require('node:fs');
const crypto = require('node:crypto');
const admin = require('firebase-admin');
const APPLY = process.argv.includes('--apply');
if (!admin.apps.length) {
  const raw = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
  admin.initializeApp({ credential: raw ? admin.credential.cert(JSON.parse(raw)) : admin.credential.applicationDefault() });
}
const db = admin.firestore();
const hash = value => crypto.createHash('sha256').update(String(value)).digest('hex');
async function commitOps(ops) {
  for (let i=0;i<ops.length;i+=400) {
    const batch=db.batch();
    for(const op of ops.slice(i,i+400)) batch.set(op.ref,op.data,{merge:true});
    await batch.commit();
  }
}
async function main() {
  let cursor=null, users=0, attempts=0, transactions=0, skipped=0, legacyCoins=0;
  while(true) {
    let query=db.collection('users').orderBy(admin.firestore.FieldPath.documentId()).limit(100);
    if(cursor) query=query.startAfter(cursor);
    const snap=await query.get();
    if(snap.empty) break;
    for(const doc of snap.docs) {
      users++;
      let state={};try{state=JSON.parse(doc.data().json||'{}')}catch{}
      const accountRef=doc.ref.collection('private').doc('coinAccount');
      const existing=await accountRef.get();
      if(existing.exists){skipped++;continue}
      const ids=[...new Set(Array.isArray(state.attemptedIds)?state.attemptedIds.map(String):[])];
      const logs=Array.isArray(state.coinLog)?state.coinLog:[];
      const balance=Math.max(0,Number(state.coins)||0);
      const ops=[];
      const earnedTotal=logs.reduce((n,x)=>n+Math.max(0,Number(x&&x.delta)||0),0);
      const spentTotal=logs.reduce((n,x)=>n+Math.max(0,-(Number(x&&x.delta)||0)),0);
      for(const questionId of ids) {
        ops.push({ref:doc.ref.collection('questionAttempts').doc(hash(questionId)),data:{questionId,selectedAnswer:-1,correct:false,legacy:true,createdAtMs:0}});
      }
      logs.forEach((entry,index)=>{
        const delta=Number(entry&&entry.delta)||0;
        const t=Number(entry&&entry.t)||0;
        if(!delta)return;
        const qid=String(entry.questionId||'');
        const id='legacy_'+hash(doc.id+'|'+index+'|'+t+'|'+delta+'|'+qid);
        ops.push({ref:doc.ref.collection('coinLedger').doc(id),data:{questionId:qid,delta,kind:'legacy-import',legacy:true,createdAtMs:t}});
      });
      if(APPLY) {
        await commitOps(ops);
        await accountRef.create({balance,legacyOpeningBalance:balance,earnedTotal,spentTotal,transactionCount:logs.filter(x=>Number(x&&x.delta)).length,legacyImported:true,updatedAt:admin.firestore.FieldValue.serverTimestamp(),updatedAtMs:Date.now()});
      }
      attempts+=ids.length;transactions+=logs.length;legacyCoins+=balance;
    }
    cursor=snap.docs[snap.docs.length-1];
    console.log(JSON.stringify({users,attempts,transactions,legacyCoins,apply:APPLY}));
    if(snap.size<100)break;
  }
  console.log(JSON.stringify({complete:true,users,attempts,transactions,legacyCoins,skippedExistingAccounts:skipped,apply:APPLY},null,2));
  await admin.app().delete();
}
main().catch(error=>{console.error(error);process.exitCode=1});
