const $=id=>document.getElementById(id);
let recipientMode='user', intimateRecipientMode='user', orgMode='registered', selectedOrg=null, currentRequest=null, photoData='';
const demoUsers={
 'MS-1042':{name:'Sofie Nielsen',email:'sofie.demo@example.com',initials:'SN',verified:false,role:'Demo-bruger'},
 'MS-2088':{name:'Mikkel Hansen',email:'mikkel.demo@example.com',initials:'MH',verified:false,role:'Demo-bruger'}
};
const demoOrganizations={
 'ORG-1001':{name:'Holstebro Spejdergruppe',type:'Spejdergruppe',email:'kontakt.spejder@example.dk',contact:'Demo-gruppeleder'},
 'ORG-2002':{name:'Søndervang Skole',type:'Skole eller institution',email:'kontor.skole@example.dk',contact:'Demo-kontaktperson'}
};
function showPage(id){document.querySelectorAll('.page').forEach(p=>p.classList.remove('show'));$(id).classList.add('show');document.querySelectorAll('nav button').forEach(b=>b.classList.toggle('active',b.dataset.page===id));$('nav').classList.remove('open');if(id==='archive')renderArchive();window.scrollTo({top:0,behavior:'smooth'})}
function toggleMenu(){$('nav').classList.toggle('open')}
function toast(s){$('toast').textContent=s;$('toast').classList.add('on');setTimeout(()=>$('toast').classList.remove('on'),2600)}
function setRecipientMode(mode){recipientMode=mode;$('userMode').classList.toggle('hidden',mode!=='user');$('emailMode').classList.toggle('hidden',mode!=='email');$('tabUser').classList.toggle('selected',mode==='user');$('tabEmail').classList.toggle('selected',mode==='email')}
function setIntimateRecipientMode(mode){intimateRecipientMode=mode;$('intimateUserMode').classList.toggle('hidden',mode!=='user');$('intimateEmailMode').classList.toggle('hidden',mode!=='email');$('intimateTabUser').classList.toggle('selected',mode==='user');$('intimateTabEmail').classList.toggle('selected',mode==='email')}
function fillDemo(id){$('recipientId').value=id;lookupUser()}
function fillIntimateDemo(id){$('intimateRecipient').value=id;lookupIntimateUser()}
function lookupIntimateUser(){let id=$('intimateRecipient').value.trim().toUpperCase(),u=demoUsers[id];$('intimateUserCard').innerHTML=u?`<div class="avatar">${u.initials}</div><div><strong>${escapeHtml(u.name)}</strong><br>${id} · ${u.role}<br><span style="color:#a46b46">Ikke identitetsverificeret – demoprofil</span></div>`:'<span class="muted">Ingen demoprofil fundet. Prøv MS-1042 eller MS-2088.</span>'}
function lookupUser(){let id=$('recipientId').value.trim().toUpperCase(),u=demoUsers[id];$('userCard').innerHTML=u?`<div class="avatar">${u.initials}</div><div><strong>${u.name}</strong><br>${id} · ${u.role}<br><span style="color:#a46b46">Ikke identitetsverificeret – demoprofil</span></div>`:'<span class="muted">Ingen demoprofil fundet. Prøv MS-1042 eller MS-2088.</span>'}
function getRecords(){try{return JSON.parse(localStorage.getItem('ms74_records')||'[]')}catch(e){return []}}
function saveRecords(r){localStorage.setItem('ms74_records',JSON.stringify(r))}
function createRequest(){
 let recipient='';
 if(recipientMode==='user'){let id=$('recipientId').value.trim().toUpperCase();if(!demoUsers[id]){toast('Vælg en af demo-profilerne eller indtast et gyldigt demo-ID.');return}recipient=demoUsers[id].name+' ('+id+')'}
 else{recipient=$('recipientEmail').value.trim();if(!/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(recipient)){toast('Indtast en gyldig e-mailadresse.');return}}
 let detail=$('details').value.trim();if(!detail||!$('voluntary').checked){toast('Beskriv aftalen og bekræft frivillighed.');return}
 currentRequest={id:'MS-DEMO-'+Date.now().toString().slice(-7),recipient,method:recipientMode==='email'?'E-mail':'Bruger-ID',kind:$('kind').value,detail,limits:$('limits').value,date:new Date().toLocaleString('da-DK'),createdAt:new Date().toISOString(),status:'Afventer – demo'};
 let r=getRecords();r.unshift(currentRequest);saveRecords(r);renderApproval();
}
function renderApproval(){
 $('approvalContent').innerHTML=`<div class="notice">DEMO-FORLØB · Ikke en juridisk eller verificeret godkendelse</div><h2>Gennemgå anmodningen</h2><p><b>Modtager:</b> ${escapeHtml(currentRequest.recipient)}</p><p><b>Sendes via:</b> ${currentRequest.method}</p><p><b>Type:</b> ${escapeHtml(currentRequest.kind)}</p><p><b>Beskrivelse:</b><br>${escapeHtml(currentRequest.detail)}</p><p><b>Betingelser:</b><br>${escapeHtml(currentRequest.limits||'Ingen angivet')}</p><p><b>Reference:</b> ${currentRequest.id}</p><div class="actions"><button class="primary" onclick="setStatus('Accepteret – demo')">Accepter demo</button><button class="outline danger" onclick="setStatus('Afvist – demo')">Afvis demo</button></div><div class="notice">I den færdige løsning skal modtageren få et unikt, tidsbegrænset link via en sikker server. Her ændrer knapperne kun status lokalt i denne browser.</div>${currentRequest.method==='E-mail'?'<button class="outline" onclick="makeEmailDraft()">Åbn e-mailkladde</button>':''}`;
 showPage('approval');
}
function makeEmailDraft(){
 let subject=encodeURIComponent('MitSamtykke – du har modtaget en demo-anmodning');
 let body=encodeURIComponent('Du har modtaget en anmodning i MitSamtykke-prototypen.\\n\\nReference: '+currentRequest.id+'\\nModtager: '+currentRequest.recipient+'\\n\\nBemærk: Dette er kun en prototype. Linket kan ikke bruges til en reel godkendelse.');
 location.href='mailto:'+encodeURIComponent(currentRequest.recipient)+'?subject='+subject+'&body='+body;
}
function setStatus(status){let r=getRecords();let i=r.findIndex(x=>x.id===currentRequest.id);if(i>=0){r[i].status=status;saveRecords(r)}currentRequest.status=status;toast('Demo-status opdateret.');renderArchive();showPage('archive')}
function escapeHtml(s){return String(s||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function renderArchive(){let r=getRecords();$('records').innerHTML=r.length?r.map(x=>`<article class="record"><strong>${escapeHtml(x.kind)} · ${escapeHtml(x.recipient)}</strong><small>${escapeHtml(x.date)} · ${escapeHtml(x.id)}</small><p>${escapeHtml(x.detail)}</p><small>Metode: ${escapeHtml(x.method)} · Status: <b>${escapeHtml(x.status)}</b></small></article>`).join(''):'<div class="panel muted">Dit demoarkiv er tomt. Opret en anmodning for at se den her.</div>'}
function clearArchive(){if(confirm('Vil du slette demoarkivet på denne enhed?')){localStorage.removeItem('ms74_records');renderArchive()}}
function saveBoundaries(){localStorage.setItem('ms71_boundaries',JSON.stringify({safe:$('safe').value,limits:$('myLimits').value,ask:$('howAsk').value}));toast('Dine grænser er gemt lokalt.')}
function enterIntimate(){if(!$('ageCheck').checked){toast('Bekræft, at du er fyldt 18 år.');return}$('ageGate').classList.add('hidden');$('intimateForm').classList.remove('hidden')}
function saveIntimate(){
 let checks=[...document.querySelectorAll('#intimateForm .checks input:checked')].map(x=>x.value);
 let recipient=intimateRecipientMode==='email' ? $('intimateEmail').value.trim() : $('intimateRecipient').value.trim().toUpperCase();
 if(intimateRecipientMode==='user'&&!demoUsers[recipient]){toast('Vælg en af demo-profilerne eller brug e-mail.');return}
 if(intimateRecipientMode==='user')recipient=demoUsers[recipient].name+' ('+recipient+')';
 if(!recipient||(intimateRecipientMode==='email'&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(recipient))||!checks.length||!$('intimateVoluntary').checked){toast('Udfyld en gyldig modtager, vælg mindst ét punkt og bekræft frivillighed.');return}
 let now=new Date();
 currentRequest={id:'MS-DEMO-'+Date.now().toString().slice(-7),kind:'Intimt 18+',recipient,method:intimateRecipientMode==='email'?'E-mail':'Bruger-ID',detail:checks.join(', '),limits:$('intimateLimits').value,date:now.toLocaleString('da-DK'),createdAt:now.toISOString(),status:'Afventer – demo'};
 let r=getRecords();r.unshift(currentRequest);saveRecords(r);renderApproval();
}
function setOrgMode(mode){orgMode=mode;selectedOrg=null;$('orgRegisteredMode').classList.toggle('hidden',mode!=='registered');$('orgManualMode').classList.toggle('hidden',mode!=='manual');$('orgTabRegistered').classList.toggle('selected',mode==='registered');$('orgTabManual').classList.toggle('selected',mode==='manual');if(mode==='registered')lookupOrg()}
function fillOrgDemo(id){$('orgLookup').value=id;lookupOrg()}
function lookupOrg(){
 let q=$('orgLookup').value.trim().toLowerCase();
 let found=Object.entries(demoOrganizations).find(([id,o])=>q&&(id.toLowerCase()===q||o.name.toLowerCase().includes(q)));
 selectedOrg=found?{id:found[0],...found[1]}:null;
 $('orgCard').innerHTML=selectedOrg?`<div class="avatar">⌂</div><div><strong>${escapeHtml(selectedOrg.name)}</strong><br>${selectedOrg.id} · ${escapeHtml(selectedOrg.type)}<br>Kontakt: ${escapeHtml(selectedOrg.contact)}<br><span style="color:#a46b46">Demoprofil – ikke verificeret</span></div>`:'<span class="muted">Ingen registreret demoprofil fundet. Prøv ORG-1001 eller ORG-2002 – eller vælg “Tilføj manuelt”.</span>';
}
function saveOrg(){
 let name='',contact='',email='',method='';
 if(orgMode==='registered'){
  if(!selectedOrg){toast('Find og vælg en demoorganisation, eller tilføj den manuelt.');return}
  name=selectedOrg.name;contact=selectedOrg.contact;email=selectedOrg.email;method='Registreret demoorganisation · '+selectedOrg.id;
 }else{
  name=$('orgManualName').value.trim();contact=$('orgContact').value.trim();email=$('orgEmail').value.trim();method='Manuelt indtastet organisation';
  if(!name||!contact||!email||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){toast('Udfyld organisationsnavn, kontaktperson og en gyldig e-mail.');return}
 }
 let detail=$('orgDetails').value.trim();
 if(!detail||!$('orgVoluntary').checked){toast('Beskriv tilladelsen og bekræft frivillighed.');return}
 let now=new Date(),record={id:'MS-DEMO-'+Date.now().toString().slice(-7),kind:'Organisation · '+$('orgPermissionType').value,recipient:name,contact,contactEmail:email,method,orgType:$('orgType').value,detail,limits:$('orgLimits').value,date:now.toLocaleString('da-DK'),createdAt:now.toISOString(),status:'Afventer – demo'};
 let r=getRecords();r.unshift(record);saveRecords(r);toast('Demo-anmodning gemt i arkivet. Ingen e-mail er sendt.');showPage('archive');
}
function saveProfile(){let p={name:$('profileName').value.trim(),id:$('profileId').value.trim().toUpperCase(),email:$('profileEmail').value.trim(),photo:photoData};if(!p.name||!p.id){toast('Udfyld navn og bruger-ID.');return}localStorage.setItem('ms74_profile',JSON.stringify(p));toast('Demoprofil gemt på denne enhed.')}
$('profilePhoto').addEventListener('change',e=>{let f=e.target.files[0];if(!f)return;let reader=new FileReader();reader.onload=()=>{photoData=reader.result;$('profilePreview').innerHTML='<img alt="Valgt profilbillede" src="'+photoData+'">'};reader.readAsDataURL(f)});
try{let b=JSON.parse(localStorage.getItem('ms71_boundaries')||'{}');$('safe').value=b.safe||'';$('myLimits').value=b.limits||'';$('howAsk').value=b.ask||'';let p=JSON.parse(localStorage.getItem('ms74_profile')||'{}');$('profileName').value=p.name||'';$('profileId').value=p.id||'';$('profileEmail').value=p.email||'';if(p.photo){photoData=p.photo;$('profilePreview').innerHTML='<img alt="Profilbillede" src="'+photoData+'">'}}catch(e){}
