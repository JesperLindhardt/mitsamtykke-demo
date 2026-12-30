// MitSamtykke 11.2 – afgrænset Supabase Auth-test. Ingen følsomme profildata synkroniseres.
(function(){
 let client=null;
 const el=id=>document.getElementById(id);
 function status(msg,kind){const n=el('sbStatus');if(n){n.textContent=msg;n.dataset.kind=kind||'info';}}
 function showSession(session){
  const forms=el('sbAuthForms'),logged=el('sbLoggedIn');
  if(session?.user){if(forms)forms.classList.add('hidden');if(logged)logged.classList.remove('hidden');if(el('sbUserLabel'))el('sbUserLabel').textContent='Logget ind som '+session.user.email;status('Forbundet og logget ind. Testkontoen er aktiv.','success');}
  else{if(forms)forms.classList.remove('hidden');if(logged)logged.classList.add('hidden');status(client?'Forbundet til Supabase. Opret en testkonto eller log ind.':'Supabase-klienten kunne ikke startes. Kontroller konfiguration og internetforbindelse.','info');}
 }
 function init(){
  const cfg=window.MS_SUPABASE_CONFIG;
  if(!window.supabase?.createClient||!cfg?.url||!cfg?.publishableKey){status('Supabase er ikke konfigureret eller kunne ikke indlæses.','error');return;}
  try{client=window.supabase.createClient(cfg.url,cfg.publishableKey);client.auth.getSession().then(({data,error})=>{if(error)status('Supabase-fejl: '+error.message,'error');showSession(data?.session||null);});client.auth.onAuthStateChange((_event,session)=>showSession(session));}
  catch(e){status('Kunne ikke starte Supabase: '+e.message,'error');}
 }
 window.msSignUp=async function(){
  if(!client)return status('Supabase er ikke forbundet.','error');
  const email=el('sbEmail')?.value.trim(),password=el('sbPassword')?.value||'';
  if(!email||password.length<8)return status('Indtast en gyldig e-mail og en adgangskode på mindst 8 tegn.','error');
  status('Opretter testkonto…');
  const {data,error}=await client.auth.signUp({email,password});
  if(error)return status('Kunne ikke oprette konto: '+error.message,'error');
  if(data.session)status('Testkonto oprettet og logget ind.','success');
  else status('Testkonto oprettet. Tjek testmailen og bekræft e-mailadressen, før du logger ind.','success');
 };
 window.msSignIn=async function(){
  if(!client)return status('Supabase er ikke forbundet.','error');
  const email=el('sbEmail')?.value.trim(),password=el('sbPassword')?.value||'';
  if(!email||!password)return status('Indtast e-mail og adgangskode.','error');
  status('Logger ind…');const {error}=await client.auth.signInWithPassword({email,password});
  if(error)status('Login mislykkedes: '+error.message,'error');
 };
 window.msSignOut=async function(){if(client){const {error}=await client.auth.signOut();if(error)status('Kunne ikke logge ud: '+error.message,'error');else status('Du er logget ud.','info');}};
 window.msSupabaseClient=()=>client;
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
