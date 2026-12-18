
const CATS=[
 {id:'electrician',label:'Electricians',icon:'M13 2 4 14h7l-1 8 9-12h-7z'},
 {id:'snow',label:'Snow plowing',icon:'M12 2v20M4 7l16 10M20 7 4 17'},
 {id:'plumber',label:'Plumbers',icon:'M12 3c3 4 6 7 6 11a6 6 0 0 1-12 0c0-4 3-7 6-11z'},
 {id:'hvac',label:'HVAC',icon:'M3 8h11a3 3 0 1 0-3-3M3 12h16a3 3 0 1 1-3 3M3 16h8'},
 {id:'roofing',label:'Roofing',icon:'M3 12 12 4l9 8M6 10v10h12V10'},
 {id:'carpentry',label:'Carpentry',icon:'M3 15 15 3l6 6L9 21zM8 10l2 2M11 7l2 2M5 13l2 2'},
 {id:'landscaping',label:'Landscaping',icon:'M5 19C5 10 10 5 20 4c0 10-5 15-14 15zM5 19l8-8'},
 {id:'painting',label:'Painting',icon:'M5 4h12v5H5zM17 6h3v5h-8v4M11 15h2v6h-2z'},
 {id:'handyman',label:'Handymen',icon:'M14 6a4 4 0 0 0 5 5l-9 9a2 2 0 0 1-3-3l9-9a4 4 0 0 0-2-2z'},
 {id:'locksmith',label:'Locksmiths',icon:'M6 11h12v10H6zM8 11V7a4 4 0 0 1 8 0v4'}
];
let PROS=[];
let LOADED=false;
let LOADERR=false;
const S={cat:'all',q:'',zip:'',minRating:0,today:false,verified:false,emergency:false,sort:'best'};
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const cat=id=>CATS.find(c=>c.id===id)||CATS[0];
const money=n=>'$'+(Number.isInteger(n)?n.toLocaleString('en-US'):n.toFixed(2));
const rateText=p=>money(p.rate)+'/'+p.unit;
const respText=m=>!m?'New':m<60?m+' min':(m/60)+' hr';
const ico=(d,s)=>`<svg width="${s||22}" height="${s||22}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
const AV=['#2F5D8A','#2E7D6B','#8A5A2F','#5B5F97','#8A3F4E'];
const initials=n=>n.split(/[\s&]+/).filter(Boolean).slice(0,2).map(w=>w[0]).join('').toUpperCase();
const avatar=p=>`<div class="av" style="background:${AV[p.id%AV.length]}" aria-hidden="true">${esc(initials(p.name))}</div>`;
const smooth=()=>matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth';
const tick='<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12l5 5 9-10"/></svg>';

function score(p){return p.rating*Math.log(p.reviews+2)+(p.today?.3:0)}
function filtered(){
  const q=S.q.trim().toLowerCase();
  const r=PROS.filter(p=>(S.cat==='all'||p.trade===S.cat)
    &&(!q||[p.name,p.owner,cat(p.trade).label,p.blurb,...p.services.map(s=>s[0])].join(' ').toLowerCase().includes(q))
    &&p.rating>=S.minRating&&(!S.today||p.today)&&(!S.verified||p.verified)&&(!S.emergency||p.emergency));
  const by={best:(a,b)=>score(b)-score(a),rating:(a,b)=>b.rating-a.rating||b.reviews-a.reviews,low:(a,b)=>a.rate-b.rate,fast:(a,b)=>(a.resp||9999)-(b.resp||9999)};
  return r.sort(by[S.sort]);
}
function renderSeason(){
  const el=$('#season');
  const snow=PROS.filter(p=>p.trade==='snow');
  if(!snow.length){el.hidden=true;return}
  el.hidden=false;
  const n=snow.filter(p=>p.today).length;
  el.innerHTML=`<strong>Snow season</strong><span>${n?`${n} plow and shovel ${n===1?'crew can':'crews can'} start today.`:'Plow and shovel crews are listed.'}</span><button class="btn dark" data-act="snow">See crews</button>`;
}
function renderTrades(){
  const all=`<button class="trade" data-cat="all" aria-pressed="${S.cat==='all'}">${ico('M4 6h16M4 12h16M4 18h10')}<b>All trades</b><small>${PROS.length} pros</small></button>`;
  $('#trades').innerHTML=all+CATS.map(c=>{const n=PROS.filter(p=>p.trade===c.id).length;
    return `<button class="trade" data-cat="${c.id}" aria-pressed="${S.cat===c.id}">${ico(c.icon)}<b>${c.label}</b><small>${n} ${n===1?'pro':'pros'}</small></button>`}).join('');
}
function card(p){
  const tags=[];
  if(p.verified)tags.push(`<span class="tag ok">${tick}Verified</span>`);
  if(p.today)tags.push('<span class="tag soon">Available today</span>');
  if(p.emergency)tags.push('<span class="tag">24/7 emergency</span>');
  const rating=p.reviews?`<span class="stars" aria-label="Rated ${p.rating} out of 5">★ ${p.rating.toFixed(1)}</span><span class="muted">(${p.reviews})</span><span class="muted">·</span><span>${p.jobs.toLocaleString('en-US')} jobs</span>`:'<span class="tag soon">New to Tradepost</span>';
  return `<article class="card">
    <div class="c-top">${avatar(p)}<div class="c-id"><h3>${esc(p.name)}</h3><p>${esc(p.owner)} · ${cat(p.trade).label}</p></div></div>
    <div class="tags">${tags.join('')}</div>
    <div class="rate-row">${rating}</div>
    <p class="blurb">${esc(p.blurb)}</p>
    <dl class="facts">
      <div><dt>Rate</dt><dd class="mono">${rateText(p)}</dd></div>
      <div><dt>Replies in</dt><dd>${respText(p.resp)}</dd></div>
      <div><dt>In business</dt><dd>${p.years} ${p.years===1?'yr':'yrs'}</dd></div>
    </dl>
    <div class="c-actions"><button class="btn" data-view="${p.id}">View profile</button><button class="btn primary" data-quote="${p.id}">Request quote</button></div>
  </article>`;
}
function renderResults(){
  if(!LOADED){$('#count').textContent='Loading…';$('#grid').innerHTML='';return}
  if(LOADERR){$('#count').textContent='Pros';$('#grid').innerHTML='<div class="empty" style="grid-column:1/-1"><h3 style="font-size:1.6rem">We could not load the pros</h3><p class="muted">Check your connection and refresh the page.</p></div>';return}
  if(!PROS.length){$('#count').textContent='Pros';$('#grid').innerHTML='<div class="empty" style="grid-column:1/-1"><h3 style="font-size:1.6rem">No pros are listed yet</h3><p class="muted">Are you a tradesperson? Create a free listing and customers can send you quote requests.</p><div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center"><button class="btn primary" data-act="join">Join as a pro</button><button class="btn" data-act="job">Post a job</button></div></div>';return}
  const r=filtered();
  const where=/^\d{5}$/.test(S.zip)?` serving ${esc(S.zip)}`:'';
  const label=S.cat==='all'?'Pros':cat(S.cat).label;
  $('#count').textContent=`${r.length} ${label}${where}`;
  $('#grid').innerHTML=r.length?r.map(card).join(''):
   `<div class="empty" style="grid-column:1/-1"><h3 style="font-size:1.6rem">No pros match those filters</h3><p class="muted">Loosen a filter, or post the job and let pros come to you.</p><div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center"><button class="btn" data-act="clear">Clear filters</button><button class="btn primary" data-act="job">Post a job</button></div></div>`;
}
function renderAll(){renderSeason();renderTrades();renderResults()}

/* modal */
let lastFocus=null;
function openModal(html){
  lastFocus=document.activeElement;
  $('#m-body').innerHTML=html;
  $('#overlay').hidden=false;
  document.body.style.overflow='hidden';
  const m=$('#modal');m.scrollTop=0;m.focus();
}
function closeModal(){
  $('#overlay').hidden=true;
  document.body.style.overflow='';
  if(lastFocus&&lastFocus.focus)lastFocus.focus();
}
function toast(msg){
  const t=$('#toast');t.textContent=msg;t.hidden=false;
  clearTimeout(toast.t);toast.t=setTimeout(()=>{t.hidden=true},3800);
}
const byId=id=>PROS.find(p=>p.id===+id);
function badges(p){
  return `<div class="tags">${p.verified?`<span class="tag ok">${tick}License &amp; insurance verified</span>`:'<span class="tag">Verification pending</span>'}${p.today?'<span class="tag soon">Available today</span>':''}${p.emergency?'<span class="tag">24/7 emergency</span>':''}</div>`;
}
function viewProfile(id){
  const p=byId(id);
  const revs=p.revs.length?p.revs.map(r=>`<div class="rev"><span class="stars">${'★'.repeat(r[1])}</span> <b>${esc(r[0])}</b><p>${esc(r[2])}</p></div>`).join(''):'<p class="muted">No reviews yet. New pros get a "New" badge until their first finished job.</p>';
  openModal(`<div class="m-head">${avatar(p)}<div><h2 id="m-title">${esc(p.name)}</h2><p class="muted">${esc(p.owner)} · ${cat(p.trade).label} · ${p.years} ${p.years===1?'yr':'yrs'} in business</p></div></div>
   ${badges(p)}
   <p style="margin-top:12px">${esc(p.blurb)}</p>${p.area?`<p class="muted" style="margin-top:6px">Serves: ${esc(p.area)}</p>`:''}
   <h3>Typical prices</h3>
   <table class="svc"><tbody>${p.services.map(s=>`<tr><td>${esc(s[0])}</td><td>${s[1]?money(s[1]):'Free'}</td></tr>`).join('')}</tbody></table>
   <p class="muted" style="font-size:.88rem;margin-top:8px">Agree the final price in writing before work starts. Rate: <span class="mono">${rateText(p)}</span> · Replies in ${respText(p.resp)}.</p>
   <h3>Recent reviews${p.reviews?` (${p.reviews})`:''}</h3>${revs}
   <div style="margin-top:20px"><button class="btn primary" style="width:100%" data-quote="${p.id}">Request a quote</button></div>`);
}
const errBox='<p class="err" id="ferr" role="alert" hidden></p>';
const hpot=id=>`<div class="hp" aria-hidden="true"><label for="${id}">Leave this empty<input id="${id}" tabindex="-1" autocomplete="off"></label></div>`;
function viewQuote(id){
  const p=byId(id);
  openModal(`<h2 id="m-title">Request a quote</h2>
   <p class="muted" style="margin-top:6px">From ${esc(p.name)}</p>
   <form class="form" id="quoteForm" data-id="${p.id}">
     <label for="qd">What do you need done?<textarea id="qd" required minlength="10" maxlength="1500" placeholder="${p.trade==='snow'?'Driveway for 2 cars, plus front walk. Need it cleared by 7am.':'Describe the job, the size of it and anything the pro should know.'}"></textarea></label>
     <div class="row2">
       <label for="qw">When?<select id="qw"><option>As soon as possible</option><option>This week</option><option>Within a month</option><option>Just getting prices</option></select></label>
       <label for="qz">ZIP code<input id="qz" inputmode="numeric" pattern="\\d{5}" maxlength="5" value="${esc(S.zip)}" placeholder="12345"></label>
     </div>
     <div class="row2">
       <label for="qn">Your name<input id="qn" required maxlength="80" autocomplete="name"></label>
       <label for="qc">Phone or email<input id="qc" required maxlength="120" autocomplete="email"></label>
     </div>
     <p class="muted" style="font-size:.85rem">We share these details with ${esc(p.name)} so they can reply to you.</p>
     ${hpot('qh')}${errBox}
     <button class="btn primary" type="submit">Send request</button>
   </form>`);
}
function doneQuote(p,j){
  openModal(`<h2 id="m-title">${j.emailed?'Request sent':'Request received'}</h2>
   <p style="margin-top:10px">${j.emailed?`${esc(p.name)} has your request and will reply to you directly, usually within ${respText(p.resp)==='New'?'a day':respText(p.resp)}.`:`We saved your request for ${esc(p.name)}.`}</p>
   <div style="margin-top:16px"><button class="btn primary" data-act="close">Back to results</button></div>`);
}
function viewJob(){
  openModal(`<h2 id="m-title">Post a job</h2>
   <p class="muted" style="margin-top:6px">Describe it once and matching pros can contact you with a price.</p>
   <form class="form" id="jobForm">
     <label for="jc">Trade<select id="jc">${CATS.map(c=>`<option value="${c.id}" ${S.cat===c.id?'selected':''}>${c.label}</option>`).join('')}</select></label>
     <label for="jd">Job details<textarea id="jd" required minlength="10" maxlength="1500" placeholder="What needs doing, how big is it, any deadline?"></textarea></label>
     <div class="row2">
       <label for="jz">ZIP code<input id="jz" inputmode="numeric" pattern="\\d{5}" maxlength="5" required value="${esc(S.zip)}" placeholder="12345"></label>
       <label for="jt">Timing<select id="jt"><option>As soon as possible</option><option>This week</option><option>Within a month</option><option>Flexible</option></select></label>
     </div>
     <label for="jb">Budget<select id="jb"><option>Not sure yet</option><option>Under $250</option><option>$250 to $1,000</option><option>$1,000 to $5,000</option><option>Over $5,000</option></select></label>
     <div class="row2">
       <label for="jn">Your name<input id="jn" required maxlength="80" autocomplete="name"></label>
       <label for="jk">Phone or email<input id="jk" required maxlength="120" autocomplete="email"></label>
     </div>
     <p class="muted" style="font-size:.85rem">Matching pros receive your name, contact details and job description.</p>
     ${hpot('jh')}${errBox}
     <button class="btn primary" type="submit">Post job</button>
   </form>`);
}
function doneJob(j){
  const msg=j.notified>0?`We emailed ${j.notified} ${esc(j.label)} with your job. They will contact you directly.`:'Your job was received.';
  openModal(`<h2 id="m-title">Job posted</h2><p style="margin-top:10px">${msg}</p>
   <div style="margin-top:16px"><button class="btn primary" data-act="close">Back to results</button></div>`);
}
function viewJoin(){
  openModal(`<h2 id="m-title">Join as a pro</h2>
   <p class="muted" style="margin-top:6px">Tell us about your business. We review every listing before it goes live.</p>
   <form class="form" id="joinForm">
     <div class="row2">
       <label for="pn">Business name<input id="pn" required maxlength="80"></label>
       <label for="po">Your name<input id="po" required maxlength="80" autocomplete="name"></label>
     </div>
     <label for="pt">Trade<select id="pt">${CATS.map(c=>`<option value="${c.id}">${c.label}</option>`).join('')}</select></label>
     <div class="row2">
       <label for="pr">Your rate ($)<input id="pr" type="number" min="1" step="0.5" required placeholder="85"></label>
       <label for="pu">Charged per<select id="pu"><option value="hr">hour</option><option value="visit">visit</option><option value="push">plow push</option><option value="sq ft">sq ft</option></select></label>
     </div>
     <div class="row2">
       <label for="pe">Email<input id="pe" type="email" required maxlength="120" autocomplete="email"></label>
       <label for="pp">Phone<input id="pp" type="tel" maxlength="30" autocomplete="tel"></label>
     </div>
     <div class="row2">
       <label for="pa">Service area<input id="pa" required maxlength="120" placeholder="Towns or ZIP codes you cover"></label>
       <label for="py">Years in business<input id="py" type="number" min="0" max="80" value="1"></label>
     </div>
     <label for="pl">License number<input id="pl" maxlength="60" placeholder="Needed for a Verified badge"></label>
     <label for="pd">About your business<textarea id="pd" maxlength="600" placeholder="What you do best."></textarea></label>
     <label class="opt" for="pto"><input type="checkbox" id="pto"> I can often take same-day jobs</label>
     <label class="opt" for="pem"><input type="checkbox" id="pem"> I take 24/7 emergency calls</label>
     <label class="opt legal" for="pag"><input type="checkbox" id="pag" required> <span>I agree to the <a href="/terms" target="_blank" rel="noopener">Terms</a> and <a href="/privacy" target="_blank" rel="noopener">Privacy Policy</a></span></label>
     ${hpot('ph')}${errBox}
     <button class="btn primary" type="submit">Submit for review</button>
   </form>`);
}
function doneJoin(email){
  openModal(`<h2 id="m-title">Thanks, we have your listing</h2>
   <p style="margin-top:10px">We review every pro before they appear. We will email ${esc(email)} when your listing is live.</p>
   <div style="margin-top:16px"><button class="btn primary" data-act="close">Done</button></div>`);
}

/* events */
function setCat(id){S.cat=id;renderAll()}
function goResults(){$('#results').scrollIntoView({behavior:smooth(),block:'start'})}
function clearFilters(){
  Object.assign(S,{minRating:0,today:false,verified:false,emergency:false,q:'',cat:'all'});
  document.querySelector('input[name=rate][value="0"]').checked=true;
  $('#f-today').checked=$('#f-ver').checked=$('#f-emerg').checked=false;
  $('#hq').value='';
  renderAll();
}
document.addEventListener('click',e=>{
  const t=e.target.closest('[data-act],[data-cat],[data-view],[data-quote]');
  if(e.target.id==='overlay'){closeModal();return}
  if(!t)return;
  if(t.dataset.cat){setCat(t.dataset.cat);goResults();return}
  if(t.dataset.view){viewProfile(t.dataset.view);return}
  if(t.dataset.quote){viewQuote(t.dataset.quote);return}
  const a=t.dataset.act;
  if(a==='close')closeModal();
  else if(a==='job')viewJob();
  else if(a==='join')viewJoin();
  else if(a==='clear')clearFilters();
  else if(a==='snow'){S.today=true;$('#f-today').checked=true;setCat('snow');goResults()}
  else if(a==='home')window.scrollTo({top:0,behavior:smooth()});
  else if(a==='ftoggle'){const f=$('#filters');const o=f.classList.toggle('open');t.setAttribute('aria-expanded',o)}
});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('#overlay').hidden)closeModal()});
$('#heroSearch').addEventListener('submit',e=>{
  e.preventDefault();
  S.q=$('#hq').value;S.zip=$('#hz').value.trim();
  S.cat='all';renderAll();goResults();
});
document.querySelectorAll('input[name=rate]').forEach(r=>r.addEventListener('change',e=>{S.minRating=+e.target.value;renderResults()}));
$('#f-today').addEventListener('change',e=>{S.today=e.target.checked;renderResults()});
$('#f-ver').addEventListener('change',e=>{S.verified=e.target.checked;renderResults()});
$('#f-emerg').addEventListener('change',e=>{S.emergency=e.target.checked;renderResults()});
$('#sort').addEventListener('change',e=>{S.sort=e.target.value;renderResults()});
async function post(url,data){
  const r=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});
  let j={};try{j=await r.json()}catch(e){}
  if(!r.ok)throw new Error(j.error||'Something went wrong. Please try again.');
  return j;
}
document.addEventListener('submit',async e=>{
  e.preventDefault();
  const f=e.target;
  const btn=f.querySelector('button[type=submit]');
  const err=f.querySelector('.err');
  const val=id=>{const el=f.querySelector('#'+id);return el?(el.type==='checkbox'?el.checked:el.value.trim()):''};
  err.hidden=true;btn.disabled=true;
  const label=btn.textContent;btn.textContent='Sending…';
  try{
    if(f.id==='quoteForm'){
      const p=byId(f.dataset.id);
      const j=await post('/api/quotes',{pro_id:p.id,name:val('qn'),contact:val('qc'),zip:val('qz'),timing:val('qw'),details:val('qd'),website:val('qh')});
      if(val('qz'))S.zip=val('qz');
      doneQuote(p,j);
    }else if(f.id==='jobForm'){
      const j=await post('/api/jobs',{trade:val('jc'),name:val('jn'),contact:val('jk'),zip:val('jz'),timing:val('jt'),budget:val('jb'),details:val('jd'),website:val('jh')});
      S.zip=val('jz');
      doneJob(j);
      renderResults();
    }else if(f.id==='joinForm'){
      await post('/api/pros',{name:val('pn'),owner:val('po'),trade:val('pt'),rate:val('pr'),unit:val('pu'),email:val('pe'),phone:val('pp'),area:val('pa'),years:val('py'),license:val('pl'),blurb:val('pd'),today:val('pto'),emergency:val('pem'),website:val('ph')});
      doneJoin(val('pe'));
    }
  }catch(ex){
    err.textContent=ex.message;err.hidden=false;
    btn.disabled=false;btn.textContent=label;
  }
});
async function load(){
  try{
    const r=await fetch('/api/pros');
    if(!r.ok)throw new Error('load failed');
    PROS=await r.json();
  }catch(e){LOADERR=true}
  LOADED=true;
  renderAll();
}
renderAll();
load();
