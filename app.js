const $=id=>document.getElementById(id);
let recipientMode='user', intimateRecipientMode='user', orgMode='registered', selectedOrg=null, currentRequest=null, photoData='';
const STORE='ms83_records', BOUNDARY_STORE='ms83_boundaries';
const PROFILE_STORE='ms74_profile';
const PARTNER_STATUSES=['Gift','Registreret partner','Samlevende'];
let receiverDisclosureUnlocked=false;
const demoUsers={
 'MS-1042':{name:'Sofie Nielsen',email:'sofie.demo@example.com',initials:'SN',verified:false,role:'Demo-bruger',normal:{safe:'Jeg vil gerne have tydelige aftaler og god tid til at svare.',limits:'Spørg før billeder deles offentligt.',ask:'Fortæl mig formålet og hvem der får adgang.'},intimate:{safe:'Jeg har brug for ro, tydelig kommunikation og mulighed for pauser.',limits:'Jeg ønsker ikke at blive presset til noget.',ask:'Spørg konkret, og accepter et nej med det samme.'}},
 'MS-2088':{name:'Mikkel Hansen',email:'mikkel.demo@example.com',initials:'MH',verified:false,role:'Demo-bruger',normal:{safe:'Jeg vil gerne kende tid, sted og rammer på forhånd.',limits:'Ingen deling af billeder uden særskilt aftale.',ask:'Spørg direkte og giv mig tid.'},intimate:{safe:'Tryghed og løbende dialog er vigtigt for mig.',limits:'Et ja gælder kun det, vi konkret har aftalt.',ask:'Stop og spørg, hvis du er i tvivl.'}}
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
 document.querySelectorAll('.page').forEach(p=>p.classList.remove('show'));
 const target=$(id); if(!target)return;
 target.classList.add('show');
 document.querySelectorAll('nav button').forEach(b=>b.classList.toggle('active',b.dataset.page===id));
 $('nav').classList.remove('open');
 if(id==='archive')renderArchive();
 window.scrollTo({top:0,behavior:'smooth'});
}
function showPage(id){
 if(!$(id))return;
 if(id==='intimate'){clearSensitiveRequest();resetIntimateEntry();}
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
function lookupIntimateUser(){let id=$('intimateRecipient').value.trim().toUpperCase(),u=demoUsers[id];$('intimateUserCard').innerHTML=u?`<div class="avatar">${u.initials}</div><div><strong>${escapeHtml(u.name)}</strong><br>${id} · ${u.role}<br><span class="unverified">Ikke identitetsverificeret – demoprofil</span></div>`:'<span class="muted">Ingen demoprofil fundet. Prøv MS-1042 eller MS-2088.</span>';renderProfileBoundary(id,'intimate','intimateBoundaryPreview')}
function lookupUser(){let id=$('recipientId').value.trim().toUpperCase(),u=demoUsers[id];$('userCard').innerHTML=u?`<div class="avatar">${u.initials}</div><div><strong>${escapeHtml(u.name)}</strong><br>${id} · ${u.role}<br><span class="unverified">Ikke identitetsverificeret – demoprofil</span></div>`:'<span class="muted">Ingen demoprofil fundet. Prøv MS-1042 eller MS-2088.</span>';renderProfileBoundary(id,'normal','userBoundaryPreview')}
function getRecords(){try{const current=JSON.parse(localStorage.getItem(STORE)||'null');if(Array.isArray(current))return current;const legacy=JSON.parse(localStorage.getItem('ms81_records')||localStorage.getItem('ms74_records')||'[]');return Array.isArray(legacy)?legacy:[]}catch(e){return []}}
function saveRecords(r){localStorage.setItem(STORE,JSON.stringify(r))}
function addHistory(record,event){record.history=record.history||[];record.history.push({event,at:new Date().toISOString(),display:new Date().toLocaleString('da-DK')})}
function snapshot(kind,share){if(!share)return null;let b=getBoundaries()[kind]||{};return {kind,sharedAt:new Date().toISOString(),safe:b.safe||'',limits:b.limits||'',ask:b.ask||''}}
function newRecord(data){let now=new Date();let r={...data,id:'MS-DEMO-'+now.getTime().toString().slice(-8),date:now.toLocaleString('da-DK'),createdAt:now.toISOString(),status:'Afventer svar – demo',history:[]};addHistory(r,'Anmodning oprettet');let all=getRecords();all.unshift(r);saveRecords(all);currentRequest=r;receiverDisclosureUnlocked=false;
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
 let detail=$('details').value.trim();if(!detail||!$('voluntary').checked){toast('Beskriv aftalen og bekræft frivillighed.');return}let expiry=getExpiryValue('expiry','expiryDate');if(expiry===null)return;let share=$('shareNormalBoundaries').checked;reviewThenCreate({recipient,recipientId,method:recipientMode==='email'?'E-mail':'Bruger-ID',kind:$('kind').value,detail,limits:$('limits').value,expiry,senderBoundaries:snapshot('normal',share),boundaryKind:'normal',termsVersion:'9.6'});}
function renderApproval(){
 if(currentRequest?.kind==='Intimt 18+'&&!receiverDisclosureUnlocked){
  const s=currentRequest.senderCivilStatus||'';
  const info=PARTNER_STATUSES.includes(s)?`Afsenderen har selvoplyst civilstanden: <strong>${escapeHtml(s)}</strong>. Oplysningen er ikke verificeret.`:(s==='Ugift / Single'?'Afsenderen har selvoplyst civilstanden: <strong>Ugift / Single</strong>. Oplysningen er ikke verificeret.':'Denne bruger har ikke oplyst sin civilstand.');
  $('approvalContent').innerHTML=`<div class="notice">FØR DU ÅBNER ANMODNINGEN</div><h2>Oplysning om afsenderens civilstand</h2><p>${info}</p><p>Vil du se selve den intime samtykkeanmodning?</p><div class="actions"><button class="primary" onclick="revealIntimateRequest()">Ja, vis samtykket</button><button class="outline" onclick="showPage('home')">Nej tak</button></div><p class="hint">Civilstand er selvoplyst og ikke verificeret. Dette er en lokal testprototype.</p>`;
  showPage('approval');return;
 }
 let b=currentRequest.senderBoundaries;let boundaryLabel=currentRequest.boundaryKind==='intimate'?'Afsenderens intime grænser · 18+':'Afsenderens almindelige grænser';let boundarySection=b?`<details class="boundaryDetails" open><summary>${boundaryLabel}</summary><div class="boundaryText">${boundaryText(b)||'<p>Afsenderen har ikke udfyldt tekst i sine grænser.</p>'}</div></details>`:'<div class="notice">Afsenderen har ikke vedlagt sine almindelige grænser i denne demo-anmodning.</div>';
 $('approvalContent').innerHTML=`<div class="notice">DEMO-FORLØB · Ikke en juridisk eller verificeret godkendelse</div><h2>Gennemgå anmodningen</h2><p><b>Modtager:</b> ${escapeHtml(currentRequest.recipient)}</p><p><b>Sendes via:</b> ${escapeHtml(currentRequest.method)}</p><p><b>Type:</b> ${escapeHtml(currentRequest.kind)}</p>${currentRequest.kind==='Intimt 18+'?`<p><b>Civilstand (selvoplyst):</b> ${escapeHtml(currentRequest.senderCivilStatus||'Ikke oplyst')}</p><p><b>Afsender bekræftede advarslen:</b> ${currentRequest.senderWarningConfirmed?'Ja':'Ikke relevant / ikke vist'}</p>`:''}<p><b>Beskrivelse:</b><br>${escapeHtml(currentRequest.detail)}</p><p><b>Betingelser:</b><br>${escapeHtml(currentRequest.limits||'Ingen angivet')}</p><p><b>Gyldighed:</b> ${escapeHtml(currentRequest.expiry||'Ikke angivet')}</p><p><b>Oprettet:</b> ${escapeHtml(currentRequest.date)}</p><p><b>Reference:</b> ${escapeHtml(currentRequest.id)}</p>${boundarySection}<label class="check receiverCheck"><input type="checkbox" id="receiverConfirm"> Jeg har læst anmodningen og de grænser, der er delt. Jeg ved, at jeg frit kan afslå uden at forklare hvorfor.</label><div class="actions"><button class="primary" onclick="setStatus('Accepteret – demo')">Accepter demo</button><button class="outline danger" onclick="setStatus('Afvist – demo')">Afvis demo</button></div><div class="notice">Du skal markere læst-bekræftelsen, før du kan acceptere eller afvise. Et manglende svar betyder ikke accept. Status gemmes kun lokalt i denne prototype.</div>${currentRequest.method==='E-mail'?'<button class="outline" onclick="makeEmailDraft()">Åbn e-mailkladde</button>':''}`;showPage('approval')}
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
 r[i].contentSnapshot=r[i].contentSnapshot||JSON.stringify({
  recipient:r[i].recipient,recipientId:r[i].recipientId,method:r[i].method,kind:r[i].kind,
  detail:r[i].detail,limits:r[i].limits,expiry:r[i].expiry,senderBoundaries:r[i].senderBoundaries,
  boundaryKind:r[i].boundaryKind,termsVersion:r[i].termsVersion
 });
 r[i].status=status;r[i].respondedAt=new Date().toISOString();addHistory(r[i],status);
 saveRecords(r);currentRequest=r[i];
 toast('Svaret er registreret. Anmodningens indhold er låst i denne demo.');
 renderArchive();showPage('archive');
}
function withdrawRequest(id){let r=getRecords(),i=r.findIndex(x=>x.id===id);if(i<0)return;if(!['Afventer svar – demo','Accepteret – demo','Accepteret','Afventer begge parters accept – demo'].includes(r[i].status)){toast('Denne aftale kan ikke tilbagekaldes fra sin nuværende status.');return}if(!confirm('Vil du tilbagekalde samtykket? Det markeres straks som tilbagekaldt i denne demo. I en rigtig løsning underrettes den anden part. Historikken bevares.'))return;r[i].status='Tilbagekaldt – demo';delete r[i].pendingExpiry;addHistory(r[i],'Samtykke tilbagekaldt af en part');addHistory(r[i],'Demo-notifikation registreret til begge parter: Samtykket er tilbagekaldt');saveRecords(r);renderArchive();toast('Samtykket er markeret som tilbagekaldt. Historikken er bevaret.')}
function escapeHtml(s){return String(s||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function fmtDate(s){if(!s)return 'Ikke registreret';let d=new Date(s);return isNaN(d)?s:d.toLocaleString('da-DK')}
function parseExpiryDate(value){let m=String(value||'').match(/Angivet slutdato:\s*(\d{1,2})[./-]\s*(\d{1,2})[./-]\s*(\d{4})/);if(!m)return null;let d=new Date(Number(m[3]),Number(m[2])-1,Number(m[1]),23,59,59);return isNaN(d)?null:d}
function isExpired(x){if(x.status==='Udløbet – demo')return true;if(['Tilbagekaldt – demo','Trukket tilbage – demo','Afvist – demo'].includes(x.status))return false;let d=parseExpiryDate(x.expiry);return !!d&&d<new Date()}
function daysToExpiry(x){let d=parseExpiryDate(x.expiry);if(!d)return null;return Math.ceil((d-new Date())/86400000)}
function proposeExtension(id){let all=getRecords(),i=all.findIndex(x=>x.id===id);if(i<0)return;if(!['Accepteret – demo','Accepteret'].includes(all[i].status)){toast('Kun aktive, accepterede aftaler kan foreslås forlænget.');return}let choice=prompt('Indtast ny slutdato som DD-MM-ÅÅÅÅ, eller skriv INGEN for ingen slutdato:');if(choice===null)return;choice=choice.trim();let newExpiry='';if(choice.toUpperCase()==='INGEN')newExpiry='Ingen slutdato';else{let m=choice.match(/^(\d{1,2})[-./](\d{1,2})[-./](\d{4})$/);if(!m){toast('Datoformatet skal være DD-MM-ÅÅÅÅ.');return}let d=new Date(+m[3],+m[2]-1,+m[1],23,59,59);if(isNaN(d)||d<new Date()){toast('Vælg en gyldig dato i dag eller senere.');return}newExpiry='Angivet slutdato: '+String(+m[1]).padStart(2,'0')+'.'+String(+m[2]).padStart(2,'0')+'.'+m[3]}
all[i].pendingExpiry=newExpiry;all[i].status='Afventer begge parters accept – demo';addHistory(all[i],'Forslag til ændring af gyldighed oprettet: '+newExpiry);addHistory(all[i],'Demo-notifikation registreret til begge parter: Der er foreslået en ændring af gyldigheden');saveRecords(all);renderArchive();toast('Ændringsforslaget afventer begge parters accept.')}
function acceptExtension(id){let all=getRecords(),i=all.findIndex(x=>x.id===id);if(i<0||!all[i].pendingExpiry)return;if(!confirm('DEMO: Denne knap simulerer, at begge parter har accepteret. Den registrerer ikke en reel accept fra en anden bruger. Fortsæt?'))return;all[i].expiry=all[i].pendingExpiry;delete all[i].pendingExpiry;all[i].status='Accepteret – demo';addHistory(all[i],'Begge parters accept af ændret gyldighed simuleret i demoen');addHistory(all[i],'Demo-notifikation registreret til begge parter: Gyldigheden er ændret');saveRecords(all);renderArchive();toast('Demoændringen er registreret.')}
function recordCard(x,role){let status=x.status||'Afventer svar – demo';let days=daysToExpiry(x);let reminder=days!==null&&days>=0&&days<=7&&['Accepteret – demo','Accepteret'].includes(status)?'<div class="notice expiryReminder">Påmindelse: Aftalen udløber om '+days+' dag(e). I en rigtig løsning skal begge parter have besked.</div>':'';let actions='';if(['Afventer svar – demo','Accepteret – demo','Accepteret','Afventer begge parters accept – demo'].includes(status))actions+='<button class="outline danger" onclick="withdrawRequest(\''+x.id+'\')">Tilbagekald samtykke</button>';if(['Accepteret – demo','Accepteret'].includes(status)&&parseExpiryDate(x.expiry))actions+='<button class="outline" onclick="proposeExtension(\''+x.id+'\')">Foreslå forlængelse / ingen slutdato</button>';if(x.pendingExpiry)actions+='<div class="notice">Afventer begge parters accept af: '+escapeHtml(x.pendingExpiry)+'</div><button class="outline" onclick="acceptExtension(\''+x.id+'\')">Simulér accept fra begge parter</button>';return '<article class="record"><span class="statusTag '+(status.includes('Afvist')||status.includes('Tilbagekaldt')?'rejected':'')+'">'+escapeHtml(status)+'</span><strong>'+escapeHtml(x.kind)+' · '+escapeHtml(role==='sender'?x.recipient:(x.senderName||'Afsender – demo'))+'</strong>'+(x.lockedAt?'<span class="lockedBadge">Indhold låst efter afsendelse</span>':'')+'<small>Oprettet: '+escapeHtml(x.date||fmtDate(x.createdAt))+' · '+escapeHtml(x.id)+'</small><p>'+escapeHtml(x.detail)+'</p><small>Metode: '+escapeHtml(x.method)+' · Gyldighed: '+escapeHtml(x.expiry||'Ikke angivet')+'</small>'+reminder+(x.pendingExpiry?'<p><b>Foreslået gyldighed:</b> '+escapeHtml(x.pendingExpiry)+'</p>':'')+(x.respondedAt?'<p><b>Besvaret:</b> '+escapeHtml(fmtDate(x.respondedAt))+'</p>':'')+(status.includes('Afvist')?'<div class="notice rejectionNote">Afslaget er bevaret i denne lokale demooversigt.</div>':'')+'<details class="history"><summary>Se hændelseslog</summary><ol>'+((x.history||[]).map(h=>'<li>'+escapeHtml(h.event||h.status||'Status opdateret')+' <small>· '+escapeHtml(h.display||fmtDate(h.at))+'</small></li>').join('')||'<li>Ingen historik registreret endnu.</li>')+'</ol></details><div class="recordActions"><button class="outline" onclick="exportRecord(\''+x.id+'\')">Udskriv / gem PDF</button>'+actions+'</div></article>'}
function renderArchive(){let all=getRecords();all.forEach(x=>{if(isExpired(x)&&x.status!=='Udløbet – demo'){x.status='Udløbet – demo';addHistory(x,'Aftalen er udløbet og flyttet til Udløbne samtykker');addHistory(x,'Demo-notifikation registreret til begge parter: Aftalen er udløbet')}});saveRecords(all);let q=($('archiveSearch')?.value||'').trim().toLowerCase(),status=$('archiveStatus')?.value||'';let match=x=>{let hay=[x.recipient,x.senderName,x.kind,x.id,x.detail,x.limits,x.status].join(' ').toLowerCase();return(!q||hay.includes(q))&&(!status||(x.status||'Afventer svar – demo')===status)};let active=all.filter(x=>x.status!=='Udløbet – demo'&&match(x)),expired=all.filter(x=>x.status==='Udløbet – demo'&&match(x));let empty='<div class="panel muted">Ingen demo-aftaler matcher søgningen. Prøv et andet ord eller vælg Alle statusser.</div>';$('senderRecords').innerHTML=active.length?active.map(x=>recordCard(x,'sender')).join(''):empty;$('receiverRecords').innerHTML=active.length?active.map(x=>recordCard(x,'receiver')).join(''):empty;if($('expiredRecords'))$('expiredRecords').innerHTML=expired.length?expired.map(x=>recordCard(x,'sender')).join(''):'<div class="muted">Ingen udløbne samtykker.</div>'}
function exportRecord(id){let x=getRecords().find(a=>a.id===id);if(!x)return;let history=(x.history||[]).map(h=>`<li>${escapeHtml(h.event)} – ${escapeHtml(h.display||fmtDate(h.at))}</li>`).join('');let b=x.senderBoundaries?boundaryText(x.senderBoundaries):'<p>Ingen grænser vedlagt.</p>';let w=window.open('','_blank');if(!w){toast('Tillad pop op-vinduer for at udskrive PDF.');return}w.document.write(`<!doctype html><html lang="da"><meta charset="utf-8"><title>MitSamtykke – ${escapeHtml(x.id)}</title><style>body{font:15px Arial,sans-serif;max-width:760px;margin:40px auto;color:#29232d;line-height:1.55}h1{color:#50394d}.tag{padding:10px;background:#f5eef0;border-left:4px solid #b77d8d}small{color:#666}</style><h1>MitSamtykke 9.6</h1><p class="tag">TESTDOKUMENT – lokal prototype. Ikke juridisk dokumentation eller verificeret identitet/godkendelse.</p><h2>${escapeHtml(x.kind)}</h2><p><b>Modtager:</b> ${escapeHtml(x.recipient)}</p><p><b>Metode:</b> ${escapeHtml(x.method)}</p><p><b>Beskrivelse:</b><br>${escapeHtml(x.detail)}</p><p><b>Betingelser og begrænsninger:</b><br>${escapeHtml(x.limits||'Ingen angivet')}</p><p><b>Gyldighed:</b> ${escapeHtml(x.expiry||'Ikke angivet')}</p><p><b>Oprettet:</b> ${escapeHtml(x.date||fmtDate(x.createdAt))}</p><p><b>Status:</b> ${escapeHtml(x.status||'Afventer svar – demo')}</p><p><b>Reference:</b> ${escapeHtml(x.id)}</p><h3>Afsenderens delte grænser</h3>${b}<h3>Hændelseslog</h3><ol>${history||'<li>Ingen historik registreret.</li>'}</ol><p><small>Et samtykke kan trækkes tilbage. Et manglende svar er ikke et ja. Denne udskrift er kun en testoversigt.</small></p><script>window.onload=()=>window.print()<\/script></html>`);w.document.close()}
function clearArchive(){if(confirm('Vil du slette demoarkivet på denne enhed?')){localStorage.removeItem(STORE);localStorage.removeItem('ms81_records');localStorage.removeItem('ms74_records');renderArchive()}}
function saveBoundaries(kind){let b=getBoundaries();if(kind==='normal')b.normal={safe:$('normalSafe').value,limits:$('normalLimits').value,ask:$('normalHowAsk').value};else b.intimate={safe:$('intimateSafe').value,limits:$('intimateMyLimits').value,ask:$('intimateHowAsk').value};localStorage.setItem(BOUNDARY_STORE,JSON.stringify(b));toast('Dine '+(kind==='normal'?'almindelige':'intime')+' grænser er gemt lokalt.')}
function loadBoundaries(){let b=getBoundaries();let old={};try{old=JSON.parse(localStorage.getItem('ms71_boundaries')||'{}')}catch(e){}let n=b.normal||old,i=b.intimate||{};if(n){$('normalSafe').value=n.safe||'';$('normalLimits').value=n.limits||'';$('normalHowAsk').value=n.ask||''}if(i){$('intimateSafe').value=i.safe||'';$('intimateMyLimits').value=i.limits||'';$('intimateHowAsk').value=i.ask||''}}
function enterIntimate(){if(!$('ageCheck').checked){toast('Bekræft, at du er fyldt 18 år.');return}$('ageGate').classList.add('hidden');$('intimateForm').classList.remove('hidden')}
function saveIntimate(){
 let checks=[...document.querySelectorAll('#intimateForm .checks input:checked')].map(x=>x.value);
 let id=intimateRecipientMode==='user'?$('intimateRecipient').value.trim().toUpperCase():'';
 let recipient=intimateRecipientMode==='email' ? $('intimateEmail').value.trim() : id;
 if(intimateRecipientMode==='user'&&!demoUsers[id]){toast('Vælg en af demo-profilerne eller brug e-mail.');return}
 if(intimateRecipientMode==='user')recipient=demoUsers[id].name+' ('+id+')';
 if(!recipient||(intimateRecipientMode==='email'&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(recipient))||!checks.length||!$('intimateVoluntary').checked){toast('Udfyld en gyldig modtager, vælg mindst ét punkt og bekræft frivillighed.');return}
 let profile={};try{profile=JSON.parse(localStorage.getItem(PROFILE_STORE)||'{}')}catch(e){}
 const civilStatus=profile.civilStatus||'';
 let senderWarningConfirmed=false;
 if(PARTNER_STATUSES.includes(civilStatus)){
   senderWarningConfirmed=window.confirm('Du er ved at indgå et intimt samtykke, selvom du har registreret dig som '+civilStatus.toLowerCase()+'. Ønsker du at fortsætte?');
   if(!senderWarningConfirmed){toast('Anmodningen blev ikke oprettet.');return}
 }
 let expiry=getExpiryValue('intimateExpiry','intimateExpiryDate');if(expiry===null)return;reviewThenCreate({kind:'Intimt 18+',recipient,recipientId:id,method:intimateRecipientMode==='email'?'E-mail':'Bruger-ID',detail:checks.join(', '),limits:$('intimateLimits').value,expiry,senderBoundaries:snapshot('intimate',$('shareIntimateBoundaries').checked),boundaryKind:'intimate',termsVersion:'9.6',senderCivilStatus:civilStatus||'Ikke oplyst',senderCivilStatusType:civilStatus?'Selvoplyst':'Ikke oplyst',senderWarningConfirmed,receiverDisclosureViewedAt:null});
}
function setOrgMode(mode){orgMode=mode;selectedOrg=null;$('orgRegisteredMode').classList.toggle('hidden',mode!=='registered');$('orgManualMode').classList.toggle('hidden',mode!=='manual');$('orgTabRegistered').classList.toggle('selected',mode==='registered');$('orgTabManual').classList.toggle('selected',mode==='manual');if(mode==='registered')lookupOrg()}
function fillOrgDemo(id){$('orgLookup').value=id;lookupOrg()}
function lookupOrg(){let q=$('orgLookup').value.trim().toLowerCase();let found=Object.entries(demoOrganizations).find(([id,o])=>q&&(id.toLowerCase()===q||o.name.toLowerCase().includes(q)));selectedOrg=found?{id:found[0],...found[1]}:null;$('orgCard').innerHTML=selectedOrg?`<div class="avatar">⌂</div><div><strong>${escapeHtml(selectedOrg.name)}</strong><br>${selectedOrg.id} · ${escapeHtml(selectedOrg.type)}<br>Kontakt: ${escapeHtml(selectedOrg.contact)}<br><span class="unverified">Demoprofil – ikke verificeret</span></div>`:'<span class="muted">Ingen registreret demoprofil fundet. Prøv ORG-1001 eller ORG-2002 – eller vælg “Tilføj manuelt”.</span>'}
function saveOrg(){let name='',contact='',email='',method='';if(orgMode==='registered'){if(!selectedOrg){toast('Find og vælg en demoorganisation, eller tilføj den manuelt.');return}name=selectedOrg.name;contact=selectedOrg.contact;email=selectedOrg.email;method='Registreret demoorganisation · '+selectedOrg.id}else{name=$('orgManualName').value.trim();contact=$('orgContact').value.trim();email=$('orgEmail').value.trim();method='Manuelt indtastet organisation';if(!name||!contact||!email||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){toast('Udfyld organisationsnavn, kontaktperson og en gyldig e-mail.');return}}let detail=$('orgDetails').value.trim();if(!detail||!$('orgVoluntary').checked){toast('Beskriv tilladelsen og bekræft frivillighed.');return}let expiry=getExpiryValue('orgExpiry','orgExpiryDate');if(expiry===null)return;reviewThenCreate({kind:'Organisation · '+$('orgPermissionType').value,recipient:name,contact,contactEmail:email,method,orgType:$('orgType').value,detail,limits:$('orgLimits').value,expiry,orgProfile:JSON.parse(localStorage.getItem('ms75_org_profile')||'null'),termsVersion:'9.6'},()=>toast('Demo-anmodning gemt i arkivet. Ingen e-mail er sendt.'))}
function saveProfile(){let p={name:$('profileName').value.trim(),id:$('profileId').value.trim().toUpperCase(),email:$('profileEmail').value.trim(),civilStatus:$('profileCivilStatus').value,photo:photoData,identityVerification:'Ikke verificeret',ageVerification:'Ikke verificeret'};if(!p.name||!p.id){toast('Udfyld navn og bruger-ID.');return}localStorage.setItem(PROFILE_STORE,JSON.stringify(p));toast('Demoprofil gemt lokalt. Civilstand er selvoplyst.')}
$('profilePhoto').addEventListener('change',e=>{let f=e.target.files[0];if(!f)return;let reader=new FileReader();reader.onload=()=>{photoData=reader.result;$('profilePreview').innerHTML='<img alt="Valgt profilbillede" src="'+photoData+'">'};reader.readAsDataURL(f)});
try{let p=JSON.parse(localStorage.getItem('ms74_profile')||'{}');$('profileName').value=p.name||'';$('profileId').value=p.id||'';$('profileEmail').value=p.email||'';$('profileCivilStatus').value=p.civilStatus||'';if(p.photo){photoData=p.photo;$('profilePreview').innerHTML='<img alt="Profilbillede" src="'+photoData+'">'}}catch(e){}
function saveOrgProfile(){const p={legalName:$('orgLegalName').value.trim(),cvr:$('orgCvr').value.trim(),address:$('orgAddress').value.trim(),email:$('orgOfficialEmail').value.trim(),phone:$('orgPhone').value.trim(),responsible:$('orgResponsible').value.trim(),savedAt:new Date().toISOString()};if(!p.legalName){toast('Udfyld organisationens juridiske navn.');return}localStorage.setItem('ms75_org_profile',JSON.stringify(p));toast('Demoprofilen er gemt lokalt.')}
try{const op=JSON.parse(localStorage.getItem('ms75_org_profile')||'null');if(op){$('orgLegalName').value=op.legalName||'';$('orgCvr').value=op.cvr||'';$('orgAddress').value=op.address||'';$('orgOfficialEmail').value=op.email||'';$('orgPhone').value=op.phone||'';$('orgResponsible').value=op.responsible||''}}catch(e){}
loadBoundaries();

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
