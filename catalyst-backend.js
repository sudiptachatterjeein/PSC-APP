/* Authenticated client for Catalyst's Netlify backend.
   Load after Firebase authentication has initialized. Never place provider secrets here. */
(function(){
  async function call(action, payload){
    if(!window.firebase || !firebase.auth || !firebase.auth().currentUser) throw new Error('Sign in to use this secure feature.');
    const token=await firebase.auth().currentUser.getIdToken();
    const response=await fetch('/.netlify/functions/catalyst-api',{method:'POST',headers:{'content-type':'application/json','authorization':'Bearer '+token},body:JSON.stringify({...payload,action})});
    const data=await response.json().catch(()=>({}));
    if(!response.ok) throw new Error(data.error||'Secure service request failed.');
    return data;
  }
  window.CatalystBackend={tutor:(question,context='')=>call('tutor',{question,context}),startExam:packId=>call('exam-start',{packId}),submitExam:(attemptId,answers)=>call('exam-submit',{attemptId,answers}),getRevision:()=>call('revision-get',{}),saveRevision:items=>call('revision-save',{items}),adminOverview:()=>call('admin-overview',{})};
})();
