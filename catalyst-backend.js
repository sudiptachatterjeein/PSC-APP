/* Authenticated client for Catalyst's Netlify backend.
   Load after Firebase authentication has initialized. Never place provider secrets here. */
(function(){
  async function call(action, payload){
    if(!window.firebase || !firebase.auth || !firebase.auth().currentUser) throw new Error('Sign in to use this secure feature.');
    const controller=new AbortController();
    let timeoutId;
    const timeout=new Promise((_,reject)=>{
      timeoutId=setTimeout(()=>{
        controller.abort();
        reject(new Error('Secure dashboard request timed out after 25 seconds. Please retry; if it continues, check the Netlify function logs.'));
      },25000);
    });
    const request=(async()=>{
      try {
        // The timeout covers token retrieval, network transfer, and response parsing.
        const token=await firebase.auth().currentUser.getIdToken();
        const response=await fetch('/.netlify/functions/catalyst-api',{
          method:'POST',
          headers:{'content-type':'application/json','authorization':'Bearer '+token},
          body:JSON.stringify({...payload,action}),
          signal:controller.signal
        });
        const data=await response.json().catch(()=>({}));
        if(!response.ok) throw new Error(data.error||('Secure service request failed (HTTP '+response.status+').'));
        return data;
      } catch(error) {
        if(error&&error.name==='AbortError') throw new Error('Secure dashboard request timed out. Please retry; if it continues, check the Netlify function logs.');
        if(error instanceof TypeError) throw new Error('Could not reach the secure backend. Check your connection and retry.');
        throw error;
      }
    })();
    try { return await Promise.race([request,timeout]); }
    finally { clearTimeout(timeoutId); }
  }
  window.CatalystBackend={tutor:(question,context='')=>call('tutor',{question,context}),startExam:packId=>call('exam-start',{packId}),submitExam:(attemptId,answers)=>call('exam-submit',{attemptId,answers}),getRevision:()=>call('revision-get',{}),saveRevision:items=>call('revision-save',{items}),adminOverview:()=>call('admin-overview',{}),submitAnswer:(questionId,selectedAnswer)=>call('answer-submit',{questionId,selectedAnswer}),coinBalance:()=>call('coin-balance',{})};
})();
