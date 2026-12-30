const $=id=>document.getElementById(id);
let recipientMode='user', intimateRecipientMode='user', orgMode='registered', selectedOrg=null, currentRequest=null, photoData='';
const STORE='ms83_records', BOUNDARY_STORE='ms83_boundaries';
const PROFILE_STORE='ms74_profile';
const PROFILE_LIST_STORE='ms97_profiles';
const SEXUAL_PREF_STORE='ms97_sexual_preferences';
const PARTNER_STATUSES=['Gift','Registreret partner','Samlevende'];
let receiverDisclosureUnlocked=false;
const demoUsers={
 'MS-1042':{name:'Sofie Nielsen',email:'sofie.demo@example.com',initials:'SN',verified:false,role:'Demo-bruger',photo:'assets/sofie.jpg',preferences:{'Oralsex':'yes','69':'maybe','Missionærstillingen':'yes','Cowgirl':'no','Doggystyle / bagfra':'maybe','Anal':'no','Beskyttelse og prævention':'yes','__category_BDSM':'yes','Dominans':'maybe','Underkastelse':'no','Blindfold':'yes','Håndjern':'no','__category_Rollespil':'yes','Seksuelt rollespil':'maybe'},normal:{safe:'Jeg vil gerne have tydelige aftaler og god tid til at svare.',limits:'Spørg før billeder deles offentligt.',ask:'Fortæl mig formålet og hvem der får adgang.'},intimate:{safe:'Jeg har brug for ro, tydelig kommunikation og mulighed for pauser.',limits:'Jeg ønsker ikke at blive presset til noget.',ask:'Spørg konkret, og accepter et nej med det samme.'}},
 'MS-2088':{name:'Mikkel Hansen',email:'mikkel.demo@example.com',initials:'MH',verified:false,role:'Demo-bruger',photo:'assets/mikkel.jpg',preferences:{'Oralsex':'yes','69':'no','Missionærstillingen':'yes','Cowgirl':'yes','Doggystyle / bagfra':'no','Anal':'unset','Beskyttelse og prævention':'yes','__category_BDSM':'yes','Dominans':'no','Underkastelse':'yes','Blindfold':'maybe','Håndjern':'maybe','__category_Rollespil':'yes','Seksuelt rollespil':'yes'},normal:{safe:'Jeg vil gerne kende tid, sted og rammer på forhånd.',limits:'Ingen deling af billeder uden særskilt aftale.',ask:'Spørg direkte og giv mig tid.'},intimate:{safe:'Tryghed og løbende dialog er vigtigt for mig.',limits:'Et ja gælder kun det, vi konkret har aftalt.',ask:'Stop og spørg, hvis du er i tvivl.'}}
};
const demoOrganizations={'ORG-1001':{name:'Holstebro Spejdergruppe',type:'Spejdergruppe',email:'kontakt.spejder@example.dk',contact:'Demo-gruppeleder'},'ORG-2002':{name:'Søndervang Skole',type:'Skole eller institution',email:'kontor.skole@example.dk',contact:'Demo-kontaktperson'}};
let pageStack=['home'], navigatingFromPopState=false;

function toggleExpiryDate(selectId,wrapId,dateId){
 const select=$(selectId),wrap=$(wrapId),date=$(dateId);
 if(!select||!wrap||!date)return;
 const active=select.value==='Angivet slutdato';
 wrap.classList.toggle('hidden',!active);
 wrap.style.display=active?'block':'none';
 date.disabled=!active;
 date.required=active;
 if(!active)date.value='';
}
function getExpiryValue(selectId,dateId){
 const select=$(selectId);
 if(!select)return '';
 if(select.value!=='Angivet slutdato')return select.value;
 const date=$(dateId);
 if(!date||!date.value){toast('Vælg en slutdato i datofeltet.');date?.focus();return null;}
 const chosen=new Date(date.value+'T23:59:59');
 const today=new Date();today.setHours(0,0,0,0);
 if(chosen<today){toast('Slutdatoen skal være i dag eller senere.');date.focus();return null;}
 return 'Angivet slutdato: '+new Date(date.value+'T12:00:00').toLocaleDateString('da-DK');
}
function clearSensitiveRequest(){
 currentRequest=null;
 receiverDisclosureUnlocked=false;
}
function resetIntimateEntry(){
 const gate=$('ageGate'), form=$('intimateForm'), age=$('ageCheck');
 if(gate)gate.classList.remove('hidden');
 if(form)form.classList.add('hidden');
 if(age)age.checked=false;
 ['intimateRecipient','intimateEmail','intimateLimits','intimateExpiry','intimateExpiryDate'].forEach(id=>{const el=$(id);if(el)el.value='';});
 document.querySelectorAll('#intimateForm input[type="checkbox"]').forEach(el=>{el.checked=false;});
 const card=$('intimateUserCard'); if(card)card.innerHTML='';
 const boundary=$('intimateBoundaryPreview'); if(boundary){boundary.innerHTML='';boundary.classList.add('hidden');}
 toggleExpiryDate('intimateExpiry','intimateExpiryDateWrap','intimateExpiryDate');
 setIntimateRecipientMode('user');
}
function renderPage(id){
 if(id==='workspace')renderDemoTeam();
 document.querySelectorAll('.page').forEach(p=>p.classList.remove('show'));
 const target=$(id); if(!target)return;
 target.classList.add('show');
 document.querySelectorAll('nav button').forEach(b=>b.classList.toggle('active',b.dataset.page===id));
 document.querySelectorAll('.navGroup').forEach(group=>{const active=!!group.querySelector(`button[data-page="${id}"]`);group.open=active;group.classList.toggle('hasActive',active)});
 $('nav').classList.remove('open');
 if(id==='archive')renderArchive();
 window.scrollTo({top:0,behavior:'smooth'});
}
function showPage(id){
 if(!$(id))return;
 if(!['profile','boundaries'].includes(id)&&!getSavedProfiles().length){profileOnboardingGuard();toast('Opret først din profil.');return;}
 if(id==='intimate'){if(getActiveProfile()?.type==='business'){toast('Intimt 18+ er kun tilgængeligt fra en privatprofil. Skift til din privatprofil først.');return;}clearSensitiveRequest();resetIntimateEntry();}
 if(id==='home')clearSensitiveRequest();
 pageStack=[id];
 try{history.pushState({msPage:id},'', '#'+id);}catch(e){}
 renderPage(id);
}
function returnHomeSafely(){
 clearSensitiveRequest();
 pageStack=['home'];
 try{
   history.replaceState({msPage:'home'},'',location.pathname+location.search+'#home');
   history.pushState({msPage:'home'},'',location.pathname+location.search+'#home');
 }catch(e){}
 renderPage('home');
}
function appBack(){
 const current=pageStack[pageStack.length-1]||'home';
 if(current==='approval'||current==='intimate'){returnHomeSafely();return;}
 returnHomeSafely();
}
window.addEventListener('popstate',event=>{
 const target=(event.state&&event.state.msPage)||'home';
 if(target==='approval'||target==='intimate'||pageStack.includes('approval')){
   returnHomeSafely();return;
 }
 clearSensitiveRequest();
 pageStack=['home'];
 renderPage('home');
});
function toggleMenu(){$('nav').classList.toggle('open')}
function toast(s){$('toast').textContent=s;$('toast').classList.add('on');setTimeout(()=>$('toast').classList.remove('on'),2800)}
function setRecipientMode(mode){recipientMode=mode;$('userMode').classList.toggle('hidden',mode!=='user');$('emailMode').classList.toggle('hidden',mode!=='email');$('tabUser').classList.toggle('selected',mode==='user');$('tabEmail').classList.toggle('selected',mode==='email')}
function setIntimateRecipientMode(mode){intimateRecipientMode=mode;$('intimateUserMode').classList.toggle('hidden',mode!=='user');$('intimateEmailMode').classList.toggle('hidden',mode!=='email');$('intimateTabUser').classList.toggle('selected',mode==='user');$('intimateTabEmail').classList.toggle('selected',mode==='email')}
function fillDemo(id){$('recipientId').value=id;lookupUser()}
function fillIntimateDemo(id){$('intimateRecipient').value=id;lookupIntimateUser()}
function getBoundaries(){try{return JSON.parse(localStorage.getItem(BOUNDARY_STORE)||'{}')}catch(e){return {}}}
function boundaryText(obj){if(!obj)return '';return [['Det får mig til at føle mig tryg',obj.safe],['Det er mine grænser',obj.limits],['Sådan kan andre bedst spørge mig',obj.ask]].filter(x=>x[1]&&x[1].trim()).map(x=>'<p><b>'+escapeHtml(x[0])+':</b><br>'+escapeHtml(x[1]).replace(/\n/g,'<br>')+'</p>').join('')}
function renderProfileBoundary(id,kind,target){let u=demoUsers[id];let box=$(target);if(!u){box.classList.add('hidden');box.innerHTML='';return}let b=u[kind];box.innerHTML=`<details class="boundaryDetails"><summary>Se ${kind==='intimate'?'intime':'almindelige'} demo-grænser for ${escapeHtml(u.name)}</summary><div class="boundaryText">${boundaryText(b)||'<p>Ingen grænser er angivet i demoprofilen.</p>'}</div><small>Eksempelindhold – ikke oplysninger fra en rigtig bruger.</small></details>`;box.classList.remove('hidden')}
function renderSharedOverview(id){
 const box=$('intimateSharedOverview');if(!box)return;
 const other=getSavedProfiles().find(p=>p.id===id)||demoUsers[id];const mine=getBoundaries().intimate?.sexual||{};const theirs=other?.preferences||demoUsers[id]?.preferences||{};
 if(!other||!Object.keys(theirs).length){box.classList.add('hidden');box.innerHTML='';return}
 const names=[...new Set([...Object.keys(mine),...Object.keys(theirs)])].filter(k=>!k.startsWith('__category_'));
 const label=v=>({yes:'🟢 Ja',no:'🔴 Nej',maybe:'🟡 Måske',unset:'⚪ Ikke taget stilling'})[v||'unset'];
 const rows=names.map(k=>{const a=mine[k]||'unset',b=theirs[k]||'unset';let state=a==='no'||b==='no'?'🔴 Uenighed':a==='yes'&&b==='yes'?'🟢 Begge ja':a==='maybe'||b==='maybe'?'🟡 Tal sammen':'⚪ Ikke afklaret';return `<tr><td>${escapeHtml(k)}</td><td>${label(a)}</td><td>${label(b)}</td><td>${state}</td></tr>`}).join('');
 box.innerHTML=`<div class="notice"><strong>Jeres grænser – gennemgå før I fortsætter</strong><div class="tableWrap"><table class="sharedPrefs"><thead><tr><th>Aktivitet</th><th>Dine svar</th><th>Modpartens svar</th><th>Overblik</th></tr></thead><tbody>${rows}</tbody></table></div><p class="hint">Dette er personlige præferencer – ikke et samtykke. Et konkret ja skal altid gives frit og kan ændres eller trækkes tilbage.</p></div>`;box.classList.remove('hidden');
}
function lookupIntimateUser(){let id=$('intimateRecipient').value.trim().toUpperCase(),u=demoUsers[id];$('intimateUserCard').innerHTML=u?`${u.photo?`<img class="profileMiniPhoto" src="${u.photo}" alt="Profilbillede">`:`<div class="avatar">${u.initials}</div>`}<div><strong>${escapeHtml(u.name)}</strong><br>${id} · ${u.role}<br>${u.description?`<small>${escapeHtml(u.description)}</small><br>`:''}<span class="unverified">Ikke identitetsverificeret – demoprofil</span></div>`:'<span class="muted">Ingen demoprofil fundet. Prøv MS-1042 eller MS-2088.</span>';renderProfileBoundary(id,'intimate','intimateBoundaryPreview');renderSharedOverview(id)}
function lookupUser(){let id=$('recipientId').value.trim().toUpperCase(),u=demoUsers[id];$('userCard').innerHTML=u?`${u.photo?`<img class="profileMiniPhoto" src="${u.photo}" alt="Profilbillede">`:`<div class="avatar">${u.initials}</div>`}<div><strong>${escapeHtml(u.name)}</strong><br>${id} · ${u.role}<br>${u.description?`<small>${escapeHtml(u.description)}</small><br>`:''}<span class="unverified">Ikke identitetsverificeret – demoprofil</span></div>`:'<span class="muted">Ingen demoprofil fundet. Prøv MS-1042 eller MS-2088.</span>';renderProfileBoundary(id,'normal','userBoundaryPreview')}
function getRecords(){try{const current=JSON.parse(localStorage.getItem(STORE)||'null');if(Array.isArray(current))return current;const legacy=JSON.parse(localStorage.getItem('ms81_records')||localStorage.getItem('ms74_records')||'[]');return Array.isArray(legacy)?legacy:[]}catch(e){return []}}
function saveRecords(r){localStorage.setItem(STORE,JSON.stringify(r))}
function addHistory(record,event,meta={}){
 record.history=record.history||[];
 const at=new Date().toISOString();
 record.history.push({event,at,display:new Date(at).toLocaleString('da-DK'),type:meta.type||'event',status:meta.status||record.status||'Ikke angivet',actor:meta.actor||'Lokal demo',reference:record.id||''});
}
function makeContentSnapshot(record){
 // Frys aftalens oprindelige indhold ved oprettelse. Senere statusændringer ændrer ikke dette snapshot.
 return {version:'10.10',reference:record.id,createdAt:record.createdAt,profile:{id:record.profileId||'',type:record.profileType||'unknown',name:record.profileName||''},recipient:record.recipient||'',recipientId:record.recipientId||'',method:record.method||'',kind:record.kind||'',detail:record.detail||'',limits:record.limits||'',expiry:record.expiry||'Ikke angivet',senderBoundaries:record.senderBoundaries||null,boundaryKind:record.boundaryKind||'',termsVersion:record.termsVersion||'10.10',senderCivilStatus:record.senderCivilStatus||'',senderHasProfilePhoto:!!record.senderHasProfilePhoto};
}
function snapshot(kind,share){if(!share)return null;let b=getBoundaries()[kind]||{};return {kind,sharedAt:new Date().toISOString(),safe:b.safe||'',limits:b.limits||'',ask:b.ask||'',sexual:kind==='intimate'?(b.sexual||{}):undefined}}
function newRecord(data){
 let now=new Date(),active=getActiveProfile();
 let profileSnapshot=active?{id:active.id,type:active.type||'private',name:active.name||'Ukendt navn'}:null;
 let all=getRecords();let id='MS-DEMO-'+now.getTime().toString().slice(-8)+'-'+Math.random().toString(36).slice(2,6).toUpperCase();while(all.some(x=>x.id===id))id='MS-DEMO-'+Date.now().toString().slice(-8)+'-'+Math.random().toString(36).slice(2,6).toUpperCase();let r={...data,createdByProfile:profileSnapshot,profileId:profileSnapshot?.id||'',profileType:profileSnapshot?.type||'unknown',profileName:profileSnapshot?.name||'Profil ikke registreret',senderName:profileSnapshot?.name||data.senderName||'Afsender – demo',id,date:now.toLocaleString('da-DK'),createdAt:now.toISOString(),status:'Afventer svar – demo',history:[]};r.contentSnapshot=makeContentSnapshot(r);addHistory(r,'Anmodning oprettet',{type:'created',status:r.status});all.unshift(r);saveRecords(all);currentRequest=r;receiverDisclosureUnlocked=false;
 pageStack=['home','approval'];
 try{history.pushState({msPage:'approval',requestId:r.id},'', '#approval');}catch(e){}
 renderApproval()}

function reviewThenCreate(data,afterCreate){
 const label=v=>escapeHtml(v||'Ikke angivet');
 const expiry=label(data.expiry||'Ikke angivet');
 const detail=label(data.detail);
 const limits=label(data.limits||'Ingen særlige betingelser angivet');
 const kind=label(data.kind), recipient=label(data.recipient), method=label(data.method);
 const html=`<div class="reviewBackdrop" id="reviewBackdrop"><section class="reviewDialog" role="dialog" aria-modal="true" aria-labelledby="reviewTitle"><div class="notice">SIDSTE TJEK · DEMO</div><h2 id="reviewTitle">Gennemgå aftalen før oprettelse</h2><p class="reviewIntro">Kontrollér oplysningerne. Hvis noget er forkert, kan du gå tilbage og rette formularen.</p><dl class="reviewSummary"><dt>Modtager</dt><dd>${recipient}</dd><dt>Aftaletype</dt><dd>${kind}</dd><dt>Oprettes via</dt><dd>${method}</dd><dt>Hvad gives der samtykke til?</dt><dd>${detail}</dd><dt>Betingelser / grænser</dt><dd>${limits}</dd><dt>Gyldighed</dt><dd>${expiry}</dd></dl><div class="notice reviewNotice">Et ja er frivilligt. Et manglende svar er ikke et ja. Dette er en lokal testprototype – ingen rigtig anmodning sendes.</div><div class="actions"><button class="outline" type="button" onclick="closeReview()">Tilbage og ret</button><button class="primary" type="button" onclick="confirmReview()">Bekræft og opret demo-aftale</button></div></section></div>`;
 document.getElementById('reviewBackdrop')?.remove();
 document.body.insertAdjacentHTML('beforeend',html);
 window.pendingReviewData=data;window.pendingReviewCallback=afterCreate||null;
}
function closeReview(){document.getElementById('reviewBackdrop')?.remove();window.pendingReviewData=null;window.pendingReviewCallback=null}
function confirmReview(){const data=window.pendingReviewData,cb=window.pendingReviewCallback;if(!data)return;closeReview();newRecord(data);if(cb)cb();}

function createRequest(){let recipient='',recipientId='';if(recipientMode==='user'){recipientId=$('recipientId').value.trim().toUpperCase();if(!demoUsers[recipientId]){toast('Vælg en af demo-profilerne eller indtast et gyldigt demo-ID.');return}recipient=demoUsers[recipientId].name+' ('+recipientId+')'}else{recipient=$('recipientEmail').value.trim();if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(recipient)){toast('Indtast en gyldig e-mailadresse.');return}}
 let detail=$('details').value.trim();if(!detail||!$('voluntary').checked){toast('Beskriv aftalen og bekræft frivillighed.');return}let expiry=getExpiryValue('expiry','expiryDate');if(expiry===null)return;let share=$('shareNormalBoundaries').checked;reviewThenCreate({recipient,recipientId,method:recipientMode==='email'?'E-mail':'Bruger-ID',kind:$('kind').value,detail,limits:$('limits').value,expiry,senderBoundaries:snapshot('normal',share),boundaryKind:'normal',termsVersion:'10.6'});}
function renderApproval(){
 if(currentRequest?.kind==='Intimt 18+'&&!receiverDisclosureUnlocked){
  const s=currentRequest.senderCivilStatus||'';
  const info=PARTNER_STATUSES.includes(s)?`Afsenderen har selvoplyst civilstanden: <strong>${escapeHtml(s)}</strong>. Oplysningen er ikke verificeret.`:(s==='Ugift / Single'?'Afsenderen har selvoplyst civilstanden: <strong>Ugift / Single</strong>. Oplysningen er ikke verificeret.':'Afsenderen har ikke oplyst sin civilstand.');
  const photoInfo=currentRequest.senderHasProfilePhoto?'<p>Afsenderen har tilføjet et profilbillede. Det er ikke identitetsverificeret og er ikke bevis for troværdighed.</p>':'<p><strong>Afsenderen har ikke tilføjet et profilbillede.</strong> Identiteten er ikke verificeret.</p>';
  $('approvalContent').innerHTML=`<div class="notice">FØR DU ÅBNER ANMODNINGEN</div><h2>Oplysninger om afsenderen</h2><p>${info}</p>${photoInfo}<p>Profilbillede og civilstand er selvoplyste oplysninger og verificerer ikke identitet eller hensigter. Vil du se selve den intime samtykkeanmodning?</p><div class="actions"><button class="primary" onclick="revealIntimateRequest()">Ja, vis samtykket</button><button class="outline" onclick="showPage('home')">Nej tak</button></div><p class="hint">Dette er en lokal testprototype. Du kan altid afslå en anmodning.</p>`;
  showPage('approval');return;
 }
 let b=currentRequest.senderBoundaries;let boundaryLabel=currentRequest.boundaryKind==='intimate'?'Afsenderens intime grænser · 18+':'Afsenderens almindelige grænser';let boundarySection=b?`<details class="boundaryDetails" open><summary>${boundaryLabel}</summary><div class="boundaryText">${boundaryText(b)||'<p>Afsenderen har ikke udfyldt tekst i sine grænser.</p>'}</div></details>`:'<div class="notice">Afsenderen har ikke vedlagt sine almindelige grænser i denne demo-anmodning.</div>';
 $('approvalContent').innerHTML=`<div class="notice">DEMO-FORLØB · Ikke en juridisk eller verificeret godkendelse</div><h2>Gennemgå anmodningen</h2><p><b>Modtager:</b> ${escapeHtml(currentRequest.recipient)}</p><p><b>Sendes via:</b> ${escapeHtml(currentRequest.method)}</p><p><b>Type:</b> ${escapeHtml(currentRequest.kind)}</p>${currentRequest.kind==='Intimt 18+'?`<p><b>Civilstand (selvoplyst):</b> ${escapeHtml(currentRequest.senderCivilStatus||'Ikke oplyst')}</p><p><b>Profilbillede:</b> ${currentRequest.senderHasProfilePhoto?'Tilføjet (ikke verificeret)':'Ikke tilføjet'}</p><p><b>Afsender bekræftede advarslen:</b> ${currentRequest.senderWarningConfirmed?'Ja':'Ikke relevant / ikke vist'}</p>`:''}<p><b>Beskrivelse:</b><br>${escapeHtml(currentRequest.detail)}</p><p><b>Betingelser:</b><br>${escapeHtml(currentRequest.limits||'Ingen angivet')}</p><p><b>Gyldighed:</b> ${escapeHtml(currentRequest.expiry||'Ikke angivet')}</p><p><b>Oprettet:</b> ${escapeHtml(currentRequest.date)}</p><p><b>Reference:</b> ${escapeHtml(currentRequest.id)}</p>${boundarySection}<label class="check receiverCheck"><input type="checkbox" id="receiverConfirm"> Jeg har læst anmodningen og de grænser, der er delt. Jeg ved, at jeg frit kan afslå uden at forklare hvorfor.</label><div class="actions"><button class="primary" onclick="setStatus('Accepteret – demo')">Accepter demo</button><button class="outline danger" onclick="setStatus('Afvist – demo')">Afvis demo</button></div><div class="notice">Du skal markere læst-bekræftelsen, før du kan acceptere eller afvise. Et manglende svar betyder ikke accept. Status gemmes kun lokalt i denne prototype.</div>${currentRequest.method==='E-mail'?'<button class="outline" onclick="makeEmailDraft()">Åbn e-mailkladde</button>':''}`;showPage('approval')}
function revealIntimateRequest(){
 if(!currentRequest||currentRequest.kind!=='Intimt 18+')return;
 receiverDisclosureUnlocked=true;
 let all=getRecords(),i=all.findIndex(x=>x.id===currentRequest.id);
 if(i>=0){all[i].receiverDisclosureViewedAt=new Date().toISOString();addHistory(all[i],'Modtager valgte at se civilstandsoplysningen og åbne anmodningen');saveRecords(all);currentRequest=all[i]}
 renderApproval();
}
function makeEmailDraft(){let subject=encodeURIComponent('MitSamtykke – du har modtaget en demo-anmodning');let b=currentRequest.senderBoundaries;let boundaryCopy='';if(b&&b.kind==='normal'){boundaryCopy='\n\nAfsenderens delte almindelige grænser:\n'+[['Det får mig til at føle mig tryg',b.safe],['Det er mine grænser',b.limits],['Sådan kan andre bedst spørge mig',b.ask]].filter(x=>x[1]).map(x=>x[0]+': '+x[1]).join('\n')}else if(b){boundaryCopy='\n\nAfsenderen har delt intime grænser. Af hensyn til privatlivet skal de i en rigtig løsning læses via et sikkert, adgangsbeskyttet link og ikke sendes i almindelig e-mail.'}let body=encodeURIComponent('Du har modtaget en anmodning i MitSamtykke-testprototypen.\n\nReference: '+currentRequest.id+boundaryCopy+'\n\nDette er kun en prototype; e-mailen kan ikke bruges til en reel godkendelse.');location.href='mailto:'+encodeURIComponent(currentRequest.recipient)+'?subject='+subject+'&body='+body}
function setStatus(status){
 if(!$('receiverConfirm')?.checked){toast('Læs anmodningen og markér bekræftelsen, før du accepterer eller afviser.');return}
 let r=getRecords(),i=r.findIndex(x=>x.id===currentRequest.id);
 if(i<0){toast('Anmodningen blev ikke fundet i demoarkivet.');return}
 if(r[i].status!=='Afventer svar – demo'){toast('Anmodningen har allerede fået et svar og kan ikke ændres. Opret en ny anmodning i stedet.');return}
 r[i].lockedAt=r[i].lockedAt||new Date().toISOString();
 r[i].contentSnapshot=r[i].contentSnapshot||makeContentSnapshot(r[i]);
 r[i].status=status;r[i].respondedAt=new Date().toISOString();addHistory(r[i],status,{type:'response',status,actor:'Modtager – demo'});
 saveRecords(r);currentRequest=r[i];
 toast('Svaret er registreret. Anmodningens indhold er låst i denne demo.');
 renderArchive();showPage('archive');
}
function withdrawRequest(id){let r=getRecords(),i=r.findIndex(x=>x.id===id);if(i<0)return;if(!['Afventer svar – demo','Accepteret – demo','Accepteret','Afventer begge parters accept – demo'].includes(r[i].status)){toast('Denne aftale kan ikke tilbagekaldes fra sin nuværende status.');return}if(!confirm('Vil du tilbagekalde samtykket? Det markeres straks som tilbagekaldt i denne demo. I en rigtig løsning underrettes den anden part. Historikken bevares.'))return;r[i].status='Tilbagekaldt – demo';r[i].withdrawnAt=new Date().toISOString();delete r[i].pendingExpiry;addHistory(r[i],'Samtykke tilbagekaldt af en part',{type:'withdrawal',status:r[i].status,actor:'En part – demo'});addHistory(r[i],'Demo-notifikation registreret til begge parter: Samtykket er tilbagekaldt');saveRecords(r);renderArchive();toast('Samtykket er markeret som tilbagekaldt. Historikken er bevaret.')}
function escapeHtml(s){return String(s||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function fmtDate(s){if(!s)return 'Ikke registreret';let d=new Date(s);return isNaN(d)?s:d.toLocaleString('da-DK')}
function parseExpiryDate(value){let m=String(value||'').match(/Angivet slutdato:\s*(\d{1,2})[./-]\s*(\d{1,2})[./-]\s*(\d{4})/);if(!m)return null;let d=new Date(Number(m[3]),Number(m[2])-1,Number(m[1]),23,59,59);return isNaN(d)?null:d}
function isExpired(x){if(x.status==='Udløbet – demo')return true;if(['Tilbagekaldt – demo','Trukket tilbage – demo','Afvist – demo'].includes(x.status))return false;let d=parseExpiryDate(x.expiry);return !!d&&d<new Date()}
function daysToExpiry(x){let d=parseExpiryDate(x.expiry);if(!d)return null;return Math.ceil((d-new Date())/86400000)}
function proposeExtension(id){let all=getRecords(),i=all.findIndex(x=>x.id===id);if(i<0)return;if(!['Accepteret – demo','Accepteret'].includes(all[i].status)){toast('Kun aktive, accepterede aftaler kan foreslås forlænget.');return}let choice=prompt('Indtast ny slutdato som DD-MM-ÅÅÅÅ, eller skriv INGEN for ingen slutdato:');if(choice===null)return;choice=choice.trim();let newExpiry='';if(choice.toUpperCase()==='INGEN')newExpiry='Ingen slutdato';else{let m=choice.match(/^(\d{1,2})[-./](\d{1,2})[-./](\d{4})$/);if(!m){toast('Datoformatet skal være DD-MM-ÅÅÅÅ.');return}let d=new Date(+m[3],+m[2]-1,+m[1],23,59,59);if(isNaN(d)||d<new Date()){toast('Vælg en gyldig dato i dag eller senere.');return}newExpiry='Angivet slutdato: '+String(+m[1]).padStart(2,'0')+'.'+String(+m[2]).padStart(2,'0')+'.'+m[3]}
all[i].pendingExpiry=newExpiry;all[i].status='Afventer begge parters accept – demo';all[i].pendingExpiryAt=new Date().toISOString();addHistory(all[i],'Forslag til ændring af gyldighed oprettet: '+newExpiry,{type:'change_proposal',status:all[i].status});addHistory(all[i],'Demo-notifikation registreret til begge parter: Der er foreslået en ændring af gyldigheden');saveRecords(all);renderArchive();toast('Ændringsforslaget afventer begge parters accept.')}
function acceptExtension(id){let all=getRecords(),i=all.findIndex(x=>x.id===id);if(i<0||!all[i].pendingExpiry)return;if(!confirm('DEMO: Denne knap simulerer, at begge parter har accepteret. Den registrerer ikke en reel accept fra en anden bruger. Fortsæt?'))return;all[i].expiry=all[i].pendingExpiry;all[i].expiryUpdatedAt=new Date().toISOString();delete all[i].pendingExpiry;delete all[i].pendingExpiryAt;all[i].status='Accepteret – demo';addHistory(all[i],'Begge parters accept af ændret gyldighed simuleret i demoen',{type:'change_accepted',status:all[i].status,actor:'Simuleret begge parter'});addHistory(all[i],'Demo-notifikation registreret til begge parter: Gyldigheden er ændret');saveRecords(all);renderArchive();toast('Demoændringen er registreret.')}
function recordCard(x,role){let status=x.status||'Afventer svar – demo';let days=daysToExpiry(x);let reminder=days!==null&&days>=0&&days<=7&&['Accepteret – demo','Accepteret'].includes(status)?'<div class="notice expiryReminder">Påmindelse: Aftalen udløber om '+days+' dag(e). I en rigtig løsning skal begge parter have besked.</div>':'';let actions='';if(['Afventer svar – demo','Accepteret – demo','Accepteret','Afventer begge parters accept – demo'].includes(status))actions+='<button class="outline danger" onclick="withdrawRequest(\''+x.id+'\')">Tilbagekald samtykke</button>';if(['Accepteret – demo','Accepteret'].includes(status)&&parseExpiryDate(x.expiry))actions+='<button class="outline" onclick="proposeExtension(\''+x.id+'\')">Foreslå forlængelse / ingen slutdato</button>';if(x.pendingExpiry)actions+='<div class="notice">Afventer begge parters accept af: '+escapeHtml(x.pendingExpiry)+'</div><button class="outline" onclick="acceptExtension(\''+x.id+'\')">Simulér accept fra begge parter</button>';return '<article class="record"><span class="statusTag '+(status.includes('Afvist')||status.includes('Tilbagekaldt')?'rejected':'')+'">'+escapeHtml(status)+'</span><strong>'+escapeHtml(x.kind)+' · '+escapeHtml(role==='sender'?x.recipient:(x.senderName||'Afsender – demo'))+'</strong>'+(x.lockedAt?'<span class="lockedBadge">Indhold låst efter afsendelse</span>':'')+'<small class="recordProfile">Profil: '+escapeHtml(x.profileName||x.senderName||'Profil ikke registreret')+' · '+escapeHtml(x.profileType==='business'?'Virksomhed/organisation':x.profileType==='private'?'Privatperson':'Ældre post / ukendt profil')+(x.profileId?' · '+escapeHtml(x.profileId):'')+'</small><small>Oprettet: '+escapeHtml(x.date||fmtDate(x.createdAt))+' · '+escapeHtml(x.id)+'</small><p>'+escapeHtml(x.detail)+'</p><small>Metode: '+escapeHtml(x.method)+' · Gyldighed: '+escapeHtml(x.expiry||'Ikke angivet')+'</small>'+reminder+(x.pendingExpiry?'<p><b>Foreslået gyldighed:</b> '+escapeHtml(x.pendingExpiry)+'</p>':'')+(x.respondedAt?'<p><b>Besvaret:</b> '+escapeHtml(fmtDate(x.respondedAt))+'</p>':'')+(status.includes('Afvist')?'<div class="notice rejectionNote">Afslaget er bevaret i denne lokale demooversigt.</div>':'')+'<details class="history"><summary>Se oprindeligt aftaleindhold</summary><p><b>Reference:</b> '+escapeHtml(x.contentSnapshot?.reference||x.id)+'</p><p><b>Oprettet:</b> '+escapeHtml(fmtDate(x.contentSnapshot?.createdAt||x.createdAt))+'</p><p><b>Modtager:</b> '+escapeHtml(x.contentSnapshot?.recipient||x.recipient)+'</p><p><b>Type:</b> '+escapeHtml(x.contentSnapshot?.kind||x.kind)+'</p><p><b>Beskrivelse:</b><br>'+escapeHtml(x.contentSnapshot?.detail||x.detail)+'</p><p><b>Betingelser:</b><br>'+escapeHtml(x.contentSnapshot?.limits||x.limits||'Ingen angivet')+'</p><p><b>Gyldighed ved oprettelse:</b> '+escapeHtml(x.contentSnapshot?.expiry||x.expiry||'Ikke angivet')+'</p><small>Snapshot fra oprettelsen. Senere statusændringer ændrer ikke dette indhold.</small></details><details class="history"><summary>Se hændelseslog</summary><ol>'+((x.history||[]).map(h=>'<li>'+escapeHtml(h.event||h.status||'Status opdateret')+' <small>· '+escapeHtml(h.display||fmtDate(h.at))+' · '+escapeHtml(h.status||'')+'</small></li>').join('')||'<li>Ingen historik registreret endnu.</li>')+'</ol></details>'+(x.attachedImage?'<div class="recordImage"><img src="'+x.attachedImage+'" alt="Billede knyttet til samtykket"><small>'+escapeHtml(x.attachedImageName||'Vedhæftet billede')+'</small></div>':'')+'<div class="recordActions"><button class="outline" onclick="exportRecord(\''+x.id+'\')">Udskriv / gem PDF</button><button class="outline" onclick="document.getElementById(\'recordImage_'+x.id+'\').click()">Knyt billede til samtykke</button><input id="recordImage_'+x.id+'" type="file" accept="image/*" hidden onchange="attachRecordImage(this,\''+x.id+'\')">'+(x.attachedImage?'<button class="outline danger" onclick="removeRecordImage(\''+x.id+'\')">Fjern billede</button>':'')+actions+'</div></article>'}

async function attachRecordImage(input,id){
 const file=input.files&&input.files[0];if(!file)return;
 if(!file.type.startsWith('image/')){toast('Vælg en billedfil.');input.value='';return}
 if(file.size>12*1024*1024){toast('Billedet må højst være 12 MB.');input.value='';return}
 try{
  const data=await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=reject;reader.readAsDataURL(file)});
  const img=await new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>resolve(im);im.onerror=reject;im.src=data});
  const max=1400,scale=Math.min(1,max/Math.max(img.width,img.height)),canvas=document.createElement('canvas');
  canvas.width=Math.max(1,Math.round(img.width*scale));canvas.height=Math.max(1,Math.round(img.height*scale));
  canvas.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height);
  const compressed=canvas.toDataURL('image/jpeg',0.78);
  const records=getRecords(),i=records.findIndex(x=>x.id===id);if(i<0)return;
  records[i].attachedImage=compressed;records[i].attachedImageName=file.name;
  addHistory(records[i],'Billede knyttet til samtykket: '+file.name);
  try{saveRecords(records)}catch(e){delete records[i].attachedImage;delete records[i].attachedImageName;toast('Der er ikke plads til billedet i browserens lokale lager. Prøv et mindre billede.');return}
  renderArchive();toast('Billedet er knyttet til samtykket i denne browser.');
 }catch(e){toast('Billedet kunne ikke behandles.')}
 input.value='';
}
function removeRecordImage(id){
 const records=getRecords(),i=records.findIndex(x=>x.id===id);if(i<0||!records[i].attachedImage)return;
 if(!confirm('Vil du fjerne billedet fra dette samtykke?'))return;
 delete records[i].attachedImage;delete records[i].attachedImageName;
 addHistory(records[i],'Billede fjernet fra samtykket');saveRecords(records);renderArchive();
}

let activeDemoInvite=null;
function encodeInvitePayload(obj){const bytes=new TextEncoder().encode(JSON.stringify(obj));let bin='';bytes.forEach(b=>bin+=String.fromCharCode(b));return btoa(bin).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')}
function decodeInvitePayload(token){try{let b=token.replace(/-/g,'+').replace(/_/g,'/');while(b.length%4)b+='=';const bin=atob(b),bytes=Uint8Array.from(bin,c=>c.charCodeAt(0));return JSON.parse(new TextDecoder().decode(bytes))}catch(e){return null}}
function createDemoInvite(){
 const purpose=($('invitePurpose')?.value||'').trim();
 if(!purpose){toast('Skriv, hvad invitationen handler om.');return}
 if(!$('inviteNoPressure')?.checked){toast('Bekræft, at modtageren frit kan afslå invitationen.');return}
 const profile=getActiveProfile()||{};
 const payload={version:1,id:'INV-'+Date.now().toString(36).toUpperCase(),sender:profile.name||'En MitSamtykke-bruger',recipient:($('inviteRecipient')?.value||'').trim(),purpose,createdAt:new Date().toISOString()};
 const token=encodeInvitePayload(payload);const url=location.origin+location.pathname+'#invite='+token;
 activeDemoInvite={...payload,url};
 $('inviteResult').classList.remove('hidden');
 $('inviteResult').innerHTML='<b>Invitation oprettet</b><br>Fra: '+escapeHtml(payload.sender)+'<br>'+(payload.recipient?'Til: '+escapeHtml(payload.recipient)+'<br>':'')+'Formål: '+escapeHtml(payload.purpose)+'<br><code>'+escapeHtml(url)+'</code><br><small>Del linket eller QR-koden. Det er en demo-invitation – den opretter ikke en delt aftale eller sender modtagerens svar tilbage.</small>';
 $('inviteQr').classList.remove('hidden');
 $('inviteQrImage').src='https://api.qrserver.com/v1/create-qr-code/?size=220x220&data='+encodeURIComponent(url);
 toast('Demoinvitation oprettet.');
}
async function copyDemoInvite(){
 if(!activeDemoInvite){toast('Opret først en invitation.');return}
 try{await navigator.clipboard.writeText(activeDemoInvite.url);toast('Invitationslink kopieret.')}
 catch(e){prompt('Kopiér invitationslinket:',activeDemoInvite.url)}
}
function openInviteFromHash(){
 const match=location.hash.match(/^#invite=(.+)$/);if(!match)return false;
 const data=decodeInvitePayload(decodeURIComponent(match[1]));
 const box=$('inviteLandingContent');
 if(!data||data.version!==1||!data.purpose){box.innerHTML='<h2>Invitationen kunne ikke læses</h2><p>Linket er ugyldigt eller beskadiget. Bed afsenderen om et nyt link.</p>';}
 else {activeDemoInvite=data;box.innerHTML='<h2>Invitation fra '+escapeHtml(data.sender||'MitSamtykke-bruger')+'</h2>'+(data.recipient?'<p><b>Invitationen er tiltænkt:</b> '+escapeHtml(data.recipient)+'</p>':'')+'<p><b>Formål:</b><br>'+escapeHtml(data.purpose)+'</p><p><b>Reference:</b> '+escapeHtml(data.id||'Demo')+'</p><small>Oprettet: '+escapeHtml(fmtDate(data.createdAt))+'</small><p>Du kan læse invitationen uden at acceptere den. Afsenderen får ikke besked om, at du har åbnet linket.</p>';}
 renderPage('invite');pageStack=['invite'];return true;
}
function declineInviteLocally(){if($('inviteLandingContent'))$('inviteLandingContent').innerHTML+='<div class="notice">Du har valgt nej tak i denne visning. Der sendes ingen besked til afsenderen i prototypen.</div>';toast('Invitationen er afvist i denne lokale visning.');}
function continueFromInvite(){if(!getSavedProfiles().length){showPage('profile');toast('Opret din profil for at fortsætte.');return}showPage('home');toast('Du kan nu bruge MitSamtykke. Invitationen er ikke accepteret.');}
function getDemoTeam(){try{return JSON.parse(localStorage.getItem('ms103_team')||'[]')}catch(e){return []}}
function addDemoTeamMember(){
 const name=($('teamName')?.value||'').trim(),role=$('teamRole')?.value||'Medarbejder';
 if(!name){toast('Skriv et navn.');return}
 const list=getDemoTeam();list.push({name,role,createdAt:new Date().toISOString()});
 localStorage.setItem('ms103_team',JSON.stringify(list));$('teamName').value='';renderDemoTeam();
}
function renderDemoTeam(){
 const el=$('teamList');if(!el)return;const list=getDemoTeam();
 el.innerHTML=list.length?list.map((m,i)=>'<div class="teamMember"><span><b>'+escapeHtml(m.name)+'</b><small>'+escapeHtml(m.role)+'</small></span><button class="outline danger" onclick="removeDemoTeamMember('+i+')">Fjern</button></div>').join(''):'<p class="muted">Ingen demomedarbejdere endnu.</p>';
}
function removeDemoTeamMember(i){const list=getDemoTeam();list.splice(i,1);localStorage.setItem('ms103_team',JSON.stringify(list));renderDemoTeam()}
function exportAuditLog(){
 const records=getRecords(),rows=[];
 records.forEach(r=>(r.history||[]).forEach(h=>rows.push({recordId:r.id,profileId:r.profileId||'',profileName:r.profileName||'',event:h.event,at:h.at||'',display:h.display||''})));
 const blob=new Blob([JSON.stringify({exportedAt:new Date().toISOString(),appVersion:'10.10',demo:true,notice:'Lokal prototypehistorik; ikke verificeret eller juridisk dokumentation.',records:records.map(r=>({reference:r.id,status:r.status,createdAt:r.createdAt,respondedAt:r.respondedAt,withdrawnAt:r.withdrawnAt,contentSnapshot:r.contentSnapshot||makeContentSnapshot(r),history:r.history||[]})),events:rows},null,2)],{type:'application/json'});
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='MitSamtykke_historik_10.10_demo.json';a.click();URL.revokeObjectURL(a.href);
}
function renderArchive(){
 let all=getRecords();
 all.forEach(x=>{
  if(!x.profileType&&x.orgProfile){x.profileType='business';x.profileId=x.orgProfile.id||'';x.profileName=x.orgProfile.name||x.recipient||'Virksomhed / organisation';}
  if(isExpired(x)&&x.status!=='Udløbet – demo'){
   x.status='Udløbet – demo';
   x.expiredAt=new Date().toISOString();addHistory(x,'Aftalen er udløbet og flyttet til Udløbne samtykker',{type:'expiry',status:x.status});
   addHistory(x,'Demo-notifikation registreret til begge parter: Aftalen er udløbet');
  }
 });
 saveRecords(all);
 let q=($('archiveSearch')?.value||'').trim().toLowerCase();
 let status=$('archiveStatus')?.value||'';
 let profileType=$('archiveProfileType')?.value||'all';
 let kindFilter=$('archiveKind')?.value||'';
 let match=x=>{
  let hay=[x.recipient,x.recipientId,x.senderName,x.profileName,x.profileId,x.profileType,x.kind,x.id,x.detail,x.limits,x.status,x.date,x.createdAt,x.method,x.expiry,x.respondedAt,x.attachedImageName].join(' ').toLowerCase();
  let type=x.profileType||'unknown';
  return (!q||hay.includes(q))&&(!status||(x.status||'Afventer svar – demo')===status)&&
   (profileType==='all'||(profileType==='private'&&type==='private')||(profileType==='business'&&type==='business')||(profileType==='unknown'&&type==='unknown'))&&(!kindFilter||(kindFilter==='intimate'?String(x.kind||'').toLowerCase().includes('intimt')||String(x.kind||'').toLowerCase().includes('18+'):!String(x.kind||'').toLowerCase().includes('intimt')&&!String(x.kind||'').toLowerCase().includes('18+')));
 };
 let active=all.filter(x=>x.status!=='Udløbet – demo'&&match(x));
 let expired=all.filter(x=>x.status==='Udløbet – demo'&&match(x));
 let empty='<div class="panel muted">Ingen samtykker matcher søgningen eller filtrene.</div>';
 if($('senderRecords'))$('senderRecords').innerHTML=active.length?active.map(x=>recordCard(x,'sender')).join(''):empty;
 if($('receiverRecords'))$('receiverRecords').innerHTML=active.length?active.map(x=>recordCard(x,'receiver')).join(''):empty;
 if($('expiredRecords'))$('expiredRecords').innerHTML=expired.length?expired.map(x=>recordCard(x,'sender')).join():'<div class="muted">Ingen udløbne samtykker.</div>';
 let counts={all:all.length,private:all.filter(x=>x.profileType==='private').length,business:all.filter(x=>x.profileType==='business').length};
 if($('archiveProfileCounts'))$('archiveProfileCounts').textContent=`Alle: ${counts.all} · Privat: ${counts.private} · Virksomhed: ${counts.business}`;
}
function exportRecord(id){let x=getRecords().find(a=>a.id===id);if(!x)return;let history=(x.history||[]).map(h=>`<li>${escapeHtml(h.event)} – ${escapeHtml(h.display||fmtDate(h.at))}</li>`).join('');let b=x.senderBoundaries?boundaryText(x.senderBoundaries):'<p>Ingen grænser vedlagt.</p>';let w=window.open('','_blank');if(!w){toast('Tillad pop op-vinduer for at udskrive PDF.');return}w.document.write(`<!doctype html><html lang="da"><meta charset="utf-8"><title>MitSamtykke – ${escapeHtml(x.id)}</title><style>body{font:15px Arial,sans-serif;max-width:760px;margin:40px auto;color:#29232d;line-height:1.55}h1{color:#50394d}.tag{padding:10px;background:#f5eef0;border-left:4px solid #b77d8d}small{color:#666}</style><h1>MitSamtykke 10.6</h1><p class="tag">TESTDOKUMENT – lokal prototype. Ikke juridisk dokumentation eller verificeret identitet/godkendelse.</p><h2>${escapeHtml(x.kind)}</h2><p><b>Profil:</b> ${escapeHtml(x.profileName||x.senderName||"Profil ikke registreret")} (${escapeHtml(x.profileId||"ældre post")})</p><p><b>Modtager:</b> ${escapeHtml(x.recipient)}</p><p><b>Metode:</b> ${escapeHtml(x.method)}</p><p><b>Beskrivelse:</b><br>${escapeHtml(x.detail)}</p><p><b>Betingelser og begrænsninger:</b><br>${escapeHtml(x.limits||'Ingen angivet')}</p><p><b>Gyldighed:</b> ${escapeHtml(x.expiry||'Ikke angivet')}</p><p><b>Oprettet:</b> ${escapeHtml(x.date||fmtDate(x.createdAt))}</p><p><b>Status:</b> ${escapeHtml(x.status||'Afventer svar – demo')}</p><p><b>Reference:</b> ${escapeHtml(x.id)}</p><h3>Afsenderens delte grænser</h3>${b}<h3>Hændelseslog</h3><ol>${history||'<li>Ingen historik registreret.</li>'}</ol><p><small>Et samtykke kan trækkes tilbage. Et manglende svar er ikke et ja. Denne udskrift er kun en testoversigt.</small></p><script>window.onload=()=>window.print()<\/script></html>`);w.document.close()}
function clearArchive(){if(confirm('Vil du slette demoarkivet på denne enhed?')){localStorage.removeItem(STORE);localStorage.removeItem('ms81_records');localStorage.removeItem('ms74_records');renderArchive()}}
const SEXUAL_MAIN_ITEMS=['Oralsex','69','Missionærstillingen','Cowgirl','Doggystyle / bagfra','Anal','Beskyttelse og prævention'];
const SEXUAL_SUBGROUPS=[
 {key:'BDSM',title:'BDSM',items:['Dominans','Underkastelse','Blindfold','Håndjern','Fastspænding','Binding med reb','Begrænsning af bevægelsesfrihed','Lettere spanking','At modtage spanking','At give spanking','Lettere bid','At blive bidt','At give eller modtage klaps','Brug af piske','Brug af kæder','Brug af halsbånd','Temperaturleg','Sensation play']},
 {key:'Rollespil',title:'Rollespil',items:['Seksuelt rollespil','Udklædning','At udleve fantasier','At tale om seksuelle fantasier','Dirty talk','At bruge bestemte betegnelser under intimitet','At se erotik sammen','At læse erotik sammen']}
];
const SEXUAL_OPTIONS=[['yes','🟢 Ja'],['no','🔴 Nej'],['maybe','🟡 Måske'],['unset','⚪ Ikke taget stilling']];
function getSexualPreferences(){
 const o={};
 document.querySelectorAll('[data-sexual-item]:checked').forEach(s=>o[s.dataset.sexualItem]=s.value);
 document.querySelectorAll('[data-sexual-category]').forEach(s=>o['__category_'+s.dataset.sexualCategory]=s.checked?'yes':'unset');
 return o;
}
function sexualStatusControl(item,saved,groupIndex,itemIndex){
 return `<fieldset class="sexualChoice"><legend>${escapeHtml(item)}</legend><div class="sexualOptions">${SEXUAL_OPTIONS.map(([v,t])=>`<label><input type="radio" name="sexual_${groupIndex}_${itemIndex}" data-sexual-item="${escapeHtml(item)}" value="${v}" ${((saved[item]||'unset')===v)?'checked':''}><span>${t}</span></label>`).join('')}</div></fieldset>`;
}
function renderSexualPreferences(){
 const box=$('sexualPreferences');if(!box)return;let saved={};
 try{saved=getBoundaries().intimate?.sexual||JSON.parse(localStorage.getItem(SEXUAL_PREF_STORE)||'{}')}catch(e){}
 let html=SEXUAL_MAIN_ITEMS.map((item,n)=>sexualStatusControl(item,saved,0,n)).join('');
 html+=SEXUAL_SUBGROUPS.map((g,i)=>{
  const checked=saved['__category_'+g.key]==='yes';
  return `<section class="sexualCategory"><label class="sexualCategoryToggle"><input type="checkbox" data-sexual-category="${g.key}" ${checked?'checked':''}><strong>${g.title}</strong></label><div class="sexualSubgroup ${checked?'':'hidden'}" data-sexual-subgroup="${g.key}">${g.items.map((item,n)=>sexualStatusControl(item,saved,i+1,n)).join('')}</div></section>`;
 }).join('');
 box.innerHTML=html;
 box.querySelectorAll('[data-sexual-category]').forEach(toggle=>toggle.addEventListener('change',()=>{
  const subgroup=box.querySelector(`[data-sexual-subgroup="${toggle.dataset.sexualCategory}"]`);
  if(subgroup)subgroup.classList.toggle('hidden',!toggle.checked);
 }));
}
function sexualSummary(){
 const b=getBoundaries().intimate?.sexual||{};let counts={yes:0,maybe:0,no:0,unset:0};Object.values(b).forEach(v=>counts[v]=(counts[v]||0)+1);
 return `<div class="notice"><strong>Dine registrerede præferencer</strong><br>🟢 Åben for: ${counts.yes} · 🟡 Måske: ${counts.maybe} · 🔴 Nej: ${counts.no} · ⚪ Ikke taget stilling: ${counts.unset}<p class="hint">Dette er dine egne præferencer – ikke et samtykke til en konkret handling.</p></div>`;
}
function saveBoundaries(kind){let b=getBoundaries();if(kind==='normal')b.normal={safe:$('normalSafe').value,limits:$('normalLimits').value,ask:$('normalHowAsk').value};else b.intimate={safe:$('intimateSafe').value,limits:$('intimateMyLimits').value,ask:$('intimateHowAsk').value,sexual:getSexualPreferences()};localStorage.setItem(BOUNDARY_STORE,JSON.stringify(b));if(kind==='normal'){let list=getSavedProfiles(),active=getActiveProfile();if(active?.type==='private'){list=list.map(p=>p.id===active.id?{...p,normalBoundaries:b.normal}:p);localStorage.setItem(PROFILE_LIST_STORE,JSON.stringify(list));localStorage.setItem(PROFILE_STORE,JSON.stringify({...active,normalBoundaries:b.normal}));}}if(kind==='intimate')localStorage.setItem(SEXUAL_PREF_STORE,JSON.stringify(b.intimate.sexual||{}));toast('Dine '+(kind==='normal'?'almindelige':'intime')+' grænser er gemt lokalt.')}
function loadBoundaries(){let b=getBoundaries();let old={};try{old=JSON.parse(localStorage.getItem('ms71_boundaries')||'{}')}catch(e){}let n=b.normal||old,i=b.intimate||{};if(n){$('normalSafe').value=n.safe||'';$('normalLimits').value=n.limits||'';$('normalHowAsk').value=n.ask||''}if(i){$('intimateSafe').value=i.safe||'';$('intimateMyLimits').value=i.limits||'';$('intimateHowAsk').value=i.ask||'';if(i.sexual)localStorage.setItem(SEXUAL_PREF_STORE,JSON.stringify(i.sexual))}renderSexualPreferences()}
function intimateBoundariesComplete(){const b=getBoundaries().intimate;return !!(b&&b.sexual&&Object.keys(b.sexual).length&&b.safe?.trim()&&b.limits?.trim()&&b.ask?.trim())}
function enterIntimate(){if(!$('ageCheck').checked){toast('Bekræft, at du er fyldt 18 år.');return}if(!intimateBoundariesComplete()){toast('Opret og gem dine egne intime 18+-grænser under Mine grænser, før du bruger funktionen.');return}$('ageGate').classList.add('hidden');$('intimateForm').classList.remove('hidden')}
function saveIntimate(){
 if(!intimateBoundariesComplete()){toast('Du skal først oprette og gemme dine egne intime 18+-grænser.');return}
 let checks=[...document.querySelectorAll('#intimateForm .checks input:checked')].map(x=>x.value);
 let id=intimateRecipientMode==='user'?$('intimateRecipient').value.trim().toUpperCase():'';
 let recipient=intimateRecipientMode==='email' ? $('intimateEmail').value.trim() : id;
 if(intimateRecipientMode==='user'&&!demoUsers[id]){toast('Vælg en af demo-profilerne eller brug e-mail.');return}
 if(intimateRecipientMode==='user')recipient=demoUsers[id].name+' ('+id+')';
 if(!recipient||(intimateRecipientMode==='email'&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(recipient))||!checks.length||!$('intimateVoluntary').checked){toast('Udfyld en gyldig modtager, vælg mindst ét punkt og bekræft frivillighed.');return}
 let profile=getActiveProfile()||{};if(profile.type==='business'){toast('Intimt 18+ kan kun bruges fra en privatprofil.');return}
 const civilStatus=profile.civilStatus||'';
 const hasProfilePhoto=Boolean(profile.photo||photoData);
 const senderWarnings=[];
 if(!hasProfilePhoto)senderWarnings.push('Du har ikke tilføjet et profilbillede. Modtageren kan derfor ikke se et profilbillede i denne demo-anmodning.');
 if(!civilStatus)senderWarnings.push('Du har ikke oplyst din civilstand. Modtageren vil få vist, at den ikke er oplyst.');
 if(PARTNER_STATUSES.includes(civilStatus))senderWarnings.push('Du har selvoplyst civilstand som '+civilStatus.toLowerCase()+'. MitSamtykke vurderer eller dømmer ikke dine relationer, men viser oplysningen åbent for modtageren.');
 let senderWarningConfirmed=false;
 if(senderWarnings.length){
   senderWarningConfirmed=window.confirm(`FØR DU OPRETTER EN INTIM ANMODNING\n\n${senderWarnings.join('\n\n')}\n\nProfilbillede og civilstand er ikke identitetsverificeret og siger ikke i sig selv noget om, hvorvidt en person er troværdig. Vil du fortsætte?`);
   if(!senderWarningConfirmed){toast('Anmodningen blev ikke oprettet.');return}
 }
 let expiry=getExpiryValue('intimateExpiry','intimateExpiryDate');if(expiry===null)return;reviewThenCreate({senderProfileId:profile.id||'',senderProfileName:profile.name||'',senderProfileType:'private',kind:'Intimt 18+',recipient,recipientId:id,method:intimateRecipientMode==='email'?'E-mail':'Bruger-ID',detail:checks.join(', '),limits:$('intimateLimits').value,expiry,senderBoundaries:snapshot('intimate',$('shareIntimateBoundaries').checked),boundaryKind:'intimate',termsVersion:'10.6',senderCivilStatus:civilStatus||'Ikke oplyst',senderCivilStatusType:civilStatus?'Selvoplyst':'Ikke oplyst',senderHasProfilePhoto:hasProfilePhoto,senderWarningConfirmed,receiverDisclosureViewedAt:null});
}
function setOrgMode(mode){orgMode=mode;selectedOrg=null;$('orgRegisteredMode').classList.toggle('hidden',mode!=='registered');$('orgManualMode').classList.toggle('hidden',mode!=='manual');$('orgTabRegistered').classList.toggle('selected',mode==='registered');$('orgTabManual').classList.toggle('selected',mode==='manual');if(mode==='registered')lookupOrg()}
function fillOrgDemo(id){$('orgLookup').value=id;lookupOrg()}
function lookupOrg(){let q=$('orgLookup').value.trim().toLowerCase();let found=Object.entries(demoOrganizations).find(([id,o])=>q&&(id.toLowerCase()===q||o.name.toLowerCase().includes(q)));selectedOrg=found?{id:found[0],...found[1]}:null;$('orgCard').innerHTML=selectedOrg?`<div class="avatar">⌂</div><div><strong>${escapeHtml(selectedOrg.name)}</strong><br>${selectedOrg.id} · ${escapeHtml(selectedOrg.type)}<br>Kontakt: ${escapeHtml(selectedOrg.contact)}<br><span class="unverified">Demoprofil – ikke verificeret</span></div>`:'<span class="muted">Ingen registreret demoprofil fundet. Prøv ORG-1001 eller ORG-2002 – eller vælg “Tilføj manuelt”.</span>'}
function saveOrg(){let name='',contact='',email='',method='';if(orgMode==='registered'){if(!selectedOrg){toast('Find og vælg en demoorganisation, eller tilføj den manuelt.');return}name=selectedOrg.name;contact=selectedOrg.contact;email=selectedOrg.email;method='Registreret demoorganisation · '+selectedOrg.id}else{name=$('orgManualName').value.trim();contact=$('orgContact').value.trim();email=$('orgEmail').value.trim();method='Manuelt indtastet organisation';if(!name||!contact||!email||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){toast('Udfyld organisationsnavn, kontaktperson og en gyldig e-mail.');return}}let detail=$('orgDetails').value.trim();if(!detail||!$('orgVoluntary').checked){toast('Beskriv tilladelsen og bekræft frivillighed.');return}let expiry=getExpiryValue('orgExpiry','orgExpiryDate');if(expiry===null)return;reviewThenCreate({kind:'Organisation · '+$('orgPermissionType').value,recipient:name,contact,contactEmail:email,method,orgType:$('orgType').value,detail,limits:$('orgLimits').value,expiry,orgProfile:JSON.parse(localStorage.getItem('ms75_org_profile')||'null'),termsVersion:'10.6'},()=>toast('Demo-anmodning gemt i arkivet. Ingen e-mail er sendt.'))}

const ACTIVE_PROFILE_STORE='ms100_active_profile';
function getActiveProfileId(){return localStorage.getItem(ACTIVE_PROFILE_STORE)||''}
function getActiveProfile(){return getSavedProfiles().find(p=>p.id===getActiveProfileId())||null}
function setActiveProfile(id){const p=getSavedProfiles().find(x=>x.id===id);if(!p)return;localStorage.setItem(ACTIVE_PROFILE_STORE,id);if(p.type==='private')localStorage.setItem(PROFILE_STORE,JSON.stringify(p));renderSavedProfiles();toast('Aktiv profil: '+p.name)}
function renderProfileSwitcher(){
 const box=$('profileSwitcher');if(!box)return;
 const list=getSavedProfiles(),active=getActiveProfileId();
 box.innerHTML=`<div class="switcherTitle"><strong>Aktiv profil</strong><span class="hint">Skift mellem privat og organisation</span></div>`+
 (list.length?list.map(p=>`<button type="button" class="profileSwitch ${p.id===active?'selected':''}" onclick="setActiveProfile('${escapeHtml(p.id)}')">${p.photo?`<img src="${p.photo}" alt="">`:`<span class="avatar">${escapeHtml((p.name||'?').slice(0,1))}</span>`}<span><b>${escapeHtml(p.name)}</b><small>${p.type==='business'?'Virksomhed / organisation':'Privatperson'} · ${escapeHtml(p.id)}</small></span>${p.id===active?'<em>Aktiv</em>':''}</button>`).join(''):'<p class="hint">Ingen profil oprettet endnu.</p>');
}
function profileOnboardingGuard(){
 const list=getSavedProfiles();
 if(!list.length){if($('profile')){document.querySelectorAll('.page').forEach(p=>p.classList.remove('show'));$('profile').classList.add('show');document.querySelectorAll('nav button').forEach(b=>b.classList.toggle('active',b.dataset.page==='profile'));}return true}
 return false;
}
function getSavedProfiles(){try{return JSON.parse(localStorage.getItem(PROFILE_LIST_STORE)||'[]')}catch(e){return []}}
function renderSavedProfiles(){
 const box=$('savedProfiles');if(!box)return;const list=getSavedProfiles();
 box.innerHTML=list.length?list.map((p,i)=>`<div class="savedProfile">${p.photo?`<img src="${p.photo}" alt="">`:`<div class="avatar">${escapeHtml((p.name||'?').split(' ').map(x=>x[0]).join('').slice(0,2))}</div>`}<div><strong>${escapeHtml(p.name||p.id)}</strong><small>${escapeHtml(p.id)} · ${p.type==='business'?'Organisationsprofil':'Demoprofil'} · Ikke verificeret</small><small>${escapeHtml(p.description||'')}</small></div><button class="outline" onclick="loadSavedProfile('${escapeHtml(p.id)}')">Redigér</button><button class="outline" onclick="chooseSavedProfile('${escapeHtml(p.id)}','normal')">Brug i almindeligt samtykke</button>${p.type==='business'?'':`<button class="outline" onclick="chooseSavedProfile('${escapeHtml(p.id)}','intimate')">Brug i 18+</button>`}<button class="outline danger" onclick="deleteSavedProfile('${escapeHtml(p.id)}')">Slet</button></div>`).join(''):'<p class="hint">Du har endnu ikke gemt nogen profiler.</p>';renderProfileSwitcher();
}
function chooseSavedProfile(id,kind){const p=getSavedProfiles().find(x=>x.id===id);if(!p)return;if(kind==='intimate'){if(!intimateBoundariesComplete()){toast('Opret og gem dine egne intime 18+-grænser under Mine grænser først.');return}showPage('intimate');$('ageGate').classList.add('hidden');$('intimateForm').classList.remove('hidden');$('intimateRecipient').value=id;lookupIntimateUser()}else{showPage('create');$('recipientId').value=id;lookupUser()}toast('Profilen er valgt som demo-modtager. Kontrollér altid identiteten i en rigtig løsning.')}
function loadSavedProfile(id){const p=getSavedProfiles().find(x=>x.id===id);if(!p)return;$('profileType').value=p.type||'private';toggleProfileType();if(p.type==='business'){$('businessName').value=p.name||'';$('businessEmail').value=p.email||'';$('businessCvr').value=p.cvr||'';}else $('profileName').value=p.name;$('profileId').value=p.id;$('profileEmail').value=p.email||'';$('profileCivilStatus').value=p.civilStatus||'';$('profileDescription').value=p.description||'';photoData=p.photo||'';$('profilePreview').innerHTML=photoData?`<img alt="Profilbillede" src="${photoData}">`:'Intet billede valgt';}
function deleteSavedProfile(id){if(!confirm('Slet denne lokale demoprofil?'))return;localStorage.setItem(PROFILE_LIST_STORE,JSON.stringify(getSavedProfiles().filter(p=>p.id!==id)));delete demoUsers[id];renderSavedProfiles();toast('Demoprofilen er slettet fra denne enhed.')}
function toggleProfileType(){
 const type=$('profileType')?.value||'private';
 $('privateProfileFields')?.classList.toggle('hidden',type!=='private');
 $('businessProfileFields')?.classList.toggle('hidden',type!=='business');
}
function newProfileId(){return 'MS-'+Math.random().toString(36).slice(2,8).toUpperCase()}
function resizeProfileImage(file){
 return new Promise((resolve,reject)=>{
  const reader=new FileReader();reader.onerror=reject;reader.onload=()=>{
   const img=new Image();img.onerror=reject;img.onload=()=>{
    const max=640,scale=Math.min(1,max/Math.max(img.width,img.height));
    const canvas=document.createElement('canvas');canvas.width=Math.round(img.width*scale);canvas.height=Math.round(img.height*scale);
    const ctx=canvas.getContext('2d');ctx.drawImage(img,0,0,canvas.width,canvas.height);
    resolve(canvas.toDataURL('image/jpeg',.78));
   };img.src=reader.result;
  };reader.readAsDataURL(file);
 });
}
async function handleProfilePhoto(e){
 const f=e.target.files?.[0];if(!f)return;
 if(!f.type.startsWith('image/')){toast('Vælg en billedfil.');return}
 try{photoData=await resizeProfileImage(f);$('profilePreview').innerHTML='<img alt="Forhåndsvisning af profilbillede" src="'+photoData+'">';}
 catch(err){toast('Billedet kunne ikke læses. Prøv et andet billede.')}
}
function saveProfile(){
 const type=$('profileType')?.value||'private';
 if(type==='business'){
  const name=$('businessName').value.trim(),email=$('businessEmail').value.trim();
  if(!name){toast('Udfyld virksomhedens eller organisationens navn.');return}
  const p={type:'business',name,id:'ORG-'+Math.random().toString(36).slice(2,7).toUpperCase(),email,cvr:$('businessCvr').value.trim(),photo:photoData,description:'',savedAt:new Date().toISOString()};
  let list=getSavedProfiles();const existing=list.find(x=>x.type==='business');if(existing&&existing.id!==p.id){p.id=existing.id;list=list.filter(x=>x.id!==existing.id)}else if(existing){p.id=existing.id;list=list.filter(x=>x.id!==existing.id)}list.push(p);localStorage.setItem(PROFILE_LIST_STORE,JSON.stringify(list));localStorage.setItem('ms100_business_profile',JSON.stringify(p));localStorage.setItem(ACTIVE_PROFILE_STORE,p.id);renderSavedProfiles();toast('Virksomheds-/organisationsprofil gemt.');return;
 }
 const name=$('profileName').value.trim(),email=$('profileEmail').value.trim();
 if(!name){toast('Udfyld dit navn.');return}
 const storedNormal=getBoundaries().normal||{};
 const b={safe:$('profileNormalSafe').value.trim()||$('normalSafe').value.trim()||String(storedNormal.safe||'').trim(),limits:$('profileNormalLimits').value.trim()||$('normalLimits').value.trim()||String(storedNormal.limits||'').trim(),ask:$('profileNormalAsk').value.trim()||$('normalHowAsk').value.trim()||String(storedNormal.ask||'').trim()};
 if(!b.safe||!b.limits||!b.ask){toast('Udfyld alle tre almindelige grænser: tryghed, egne grænser og hvordan andre bedst spørger dig.');return}
 $('profileNormalSafe').value=b.safe;$('profileNormalLimits').value=b.limits;$('profileNormalAsk').value=b.ask;
 const allBoundaries=getBoundaries();allBoundaries.normal=b;localStorage.setItem(BOUNDARY_STORE,JSON.stringify(allBoundaries));
 let list=getSavedProfiles();const existing=list.find(x=>x.type==='private');let p={type:'private',name,id:existing?.id||$('profileId').value.trim().toUpperCase()||newProfileId(),email,civilStatus:$('profileCivilStatus').value,description:$('profileDescription').value.trim(),photo:photoData,preferences:getBoundaries().intimate?.sexual||{},normalBoundaries:b,identityVerification:'Ikke verificeret',ageVerification:'Ikke verificeret'};
 $('profileId').value=p.id;
 list=list.filter(x=>x.id!==p.id);list.push(p);localStorage.setItem(PROFILE_LIST_STORE,JSON.stringify(list));localStorage.setItem(PROFILE_STORE,JSON.stringify(p));localStorage.setItem(ACTIVE_PROFILE_STORE,p.id);
 demoUsers[p.id]={name:p.name,email:p.email,initials:p.name.split(' ').map(x=>x[0]).join('').slice(0,2).toUpperCase(),verified:false,role:'Gemte lokalprofil',photo:p.photo,description:p.description,preferences:p.preferences||{},normal:b,intimate:getBoundaries().intimate||{}};
 renderSavedProfiles();toast('Din profil er gemt lokalt på denne enhed.');
}
$('profilePhoto').addEventListener('change',handleProfilePhoto);
$('profileCamera').addEventListener('change',handleProfilePhoto);
try{let p=JSON.parse(localStorage.getItem(PROFILE_STORE)||'{}');$('profileName').value=p.name||'';$('profileId').value=p.id||'';$('profileEmail').value=p.email||'';$('profileCivilStatus').value=p.civilStatus||'';$('profileDescription').value=p.description||'';if(p.photo){photoData=p.photo;$('profilePreview').innerHTML='<img alt="Profilbillede" src="'+photoData+'">'}}catch(e){}
try{getSavedProfiles().forEach(p=>{demoUsers[p.id]={name:p.name,email:p.email,initials:(p.name||'?').split(' ').map(x=>x[0]).join('').slice(0,2).toUpperCase(),verified:false,role:p.type==='business'?'Demo-organisation':'Gemte lokalprofil',photo:p.photo,description:p.description,preferences:p.preferences||{},normal:p.normalBoundaries||{},intimate:{}}})}catch(e){}
renderSavedProfiles();toggleProfileType();
try{const nb=getBoundaries().normal||JSON.parse(localStorage.getItem(PROFILE_STORE)||'{}').normalBoundaries||{};$('profileNormalSafe').value=nb.safe||'';$('profileNormalLimits').value=nb.limits||'';$('profileNormalAsk').value=nb.ask||'';}catch(e){}
function saveOrgProfile(){const p={legalName:$('orgLegalName').value.trim(),cvr:$('orgCvr').value.trim(),address:$('orgAddress').value.trim(),email:$('orgOfficialEmail').value.trim(),phone:$('orgPhone').value.trim(),responsible:$('orgResponsible').value.trim(),savedAt:new Date().toISOString()};if(!p.legalName){toast('Udfyld organisationens juridiske navn.');return}localStorage.setItem('ms75_org_profile',JSON.stringify(p));toast('Demoprofilen er gemt lokalt.')}
try{const op=JSON.parse(localStorage.getItem('ms75_org_profile')||'null');if(op){$('orgLegalName').value=op.legalName||'';$('orgCvr').value=op.cvr||'';$('orgAddress').value=op.address||'';$('orgOfficialEmail').value=op.email||'';$('orgPhone').value=op.phone||'';$('orgResponsible').value=op.responsible||''}}catch(e){}
// Migrate legacy private profile and normalize to max one profile per type.
try{
 let list=getSavedProfiles();
 const legacy=JSON.parse(localStorage.getItem(PROFILE_STORE)||'null');
 if(legacy&&legacy.id&&!list.some(p=>p.id===legacy.id))list.push({...legacy,type:'private'});
 const seen={};list=list.filter(p=>{const t=p.type==='business'?'business':'private';if(seen[t])return false;seen[t]=true;return true});
 localStorage.setItem(PROFILE_LIST_STORE,JSON.stringify(list));
 if(!getActiveProfileId()&&list[0])localStorage.setItem(ACTIVE_PROFILE_STORE,list[0].id);
 renderSavedProfiles();
}catch(e){}
loadBoundaries();
if(!getSavedProfiles().length){profileOnboardingGuard();toast('Velkommen! Opret din første profil for at komme i gang.');}


['expiry','intimateExpiry','orgExpiry'].forEach((id)=>{
 const select=$(id);
 if(select){
  const suffix=id==='expiry'?'':id==='intimateExpiry'?'intimate':'org';
  const wrap=suffix? suffix+'ExpiryDateWrap':'expiryDateWrap';
  const date=suffix? suffix+'ExpiryDate':'expiryDate';
  select.addEventListener('change',()=>toggleExpiryDate(id,wrap,date));
  toggleExpiryDate(id,wrap,date);
 }
});

// Vis modtagerens invitationsside, hvis appen åbnes via et invitationslink.
if(location.hash.startsWith('#invite=')){openInviteFromHash();}


// 10.9 – lokal dataeksport og sletning. Omfatter kun MitSamtykkes egne ms*-nøgler.
function getMitSamtykkeStorageSnapshot(){
 const data={};
 for(let i=0;i<localStorage.length;i++){
  const key=localStorage.key(i);
  if(key && key.startsWith('ms')){
   try{data[key]=JSON.parse(localStorage.getItem(key));}
   catch(e){data[key]=localStorage.getItem(key);}
  }
 }
 return data;
}
function exportAllLocalData(){
 const payload={app:'MitSamtykke',version:'10.10',exportedAt:new Date().toISOString(),scope:'Lokale browserdata med nøgler, der begynder med ms',demo:true,notice:'Eksport fra lokal prototype. Ikke verificeret eller juridisk dokumentation.',data:getMitSamtykkeStorageSnapshot()};
 const blob=new Blob([JSON.stringify(payload,null,2)],{type:'application/json'});
 const url=URL.createObjectURL(blob),a=document.createElement('a');
 a.href=url;a.download='MitSamtykke_mine_data_10.10.json';document.body.appendChild(a);a.click();a.remove();
 setTimeout(()=>URL.revokeObjectURL(url),1000);
 toast('Din dataeksport er hentet. Opbevar filen forsvarligt.');
}
function deleteAllLocalData(){
 const ok=confirm('Er du sikker? Alle MitSamtykke-data i denne browser på denne enhed bliver slettet. Handlingen kan ikke fortrydes.');
 if(!ok)return;
 const keys=[];for(let i=0;i<localStorage.length;i++){const key=localStorage.key(i);if(key&&key.startsWith('ms'))keys.push(key)}
 keys.forEach(key=>localStorage.removeItem(key));
 alert('De lokale MitSamtykke-data er slettet fra denne enhed. Appen genindlæses nu.');
 location.reload();
}
