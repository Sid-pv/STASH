(() => {
'use strict';
document.title='STASH by SID';
TABS.splice(0,TABS.length,'Home','Statistics','Accounts','Profile');
RANGES.splice(3);
const originalBalance=balance;
balance=function(id,upto){if(id!=null)return originalBalance(id,upto);const excluded=S.accounts.filter(a=>a.includeTotal===false).reduce((n,a)=>n+originalBalance(a.id,upto),0);return Math.round((originalBalance(null,upto)-excluded)*100)/100};
const originalDocs=docs;
docs=function(){const result=originalDocs();result.meta.profile=S.profile||{};return result};
const originalLoad=load;
load=function(v){originalLoad(v);if(v.profile){S.profile=v.profile;save();render()}};
const originalLineCard=lineCard;
lineCard=function(){const {a,name}=chosen();const root=document.createElement('div');root.innerHTML=originalLineCard();const card=root.firstElementChild;const row=card.querySelector(':scope > .row');if(row){const spacer=row.nextElementSibling;row.remove();if(spacer&&spacer.getAttribute('style')==='height:8px')spacer.remove()}const foot=card.lastElementChild;if(foot)foot.remove();if(!a.length){const p=card.querySelector('p');if(p)p.remove();card.insertAdjacentHTML('beforeend','<svg viewBox="0 0 360 150" role="img" aria-label="No transaction amounts"><line x1="18" y1="75" x2="342" y2="75" stroke="#999" stroke-width="2"/></svg>')}const label=RANGES.find(r=>r[0]===range)?.[1]||'Day';card.insertAdjacentHTML('beforeend',`<div class="period"><button data-shift="-1" aria-label="Previous period">‹</button><span>${esc(label)} · ${esc(name)}</span><button data-shift="1" aria-label="Next period">›</button></div>`);return root.innerHTML};
hist=function(){const q=find.toLowerCase();const a=S.tx.filter(t=>[t.note,t.memo,catName(t.c),acc(t.ac)?.n,t.a].join(' ').toLowerCase().includes(q));return a.length?grouped(a):''};
const moreParts=()=>{const root=document.createElement('div');root.innerHTML=views.More();return [...root.children]};
const heading=(title,sub='')=>`<header class="page-head"><div class="eyebrow">STASH <span>BY SID</span></div><h1>${title}</h1>${sub?`<p>${sub}</p>`:''}</header>`;
views.Home=function(){if(!day.startsWith(month))day=lastDay();return `<header class="brand"><div class="brand-mark" aria-hidden="true"></div><div><strong>STASH</strong><small>BY SID</small></div></header><section class="hero"><div class="eyebrow">TOTAL BALANCE</div><div class="hero-value">${rs(balance(null))}</div></section>${lineCard()}<div class="actions"><button class="pri" data-new="in">＋ Add Income</button><button data-new="ex">− Add Expense</button></div><div class="section-title"><h2>Transactions</h2><span>${S.tx.length}</span></div><input id="find" placeholder="Search transactions" value="${esc(find)}"><div id="hist">${hist()}</div>`};
views.Statistics=function(){const prior=tab;tab='Stats';const breakdown=views.Stats();tab=prior;const budget=moreParts().find(e=>e.querySelector('h3')?.textContent==='Budgets');const m=inMonth(),total=sum(m,mode),used=new Set(m.filter(t=>t.k===mode).map(t=>t.d)).size;return `${heading('Statistics')}<section class="breakdown">${breakdown.replace('<div class="card mut">Nothing to show.</div>','')}</section><h2>Monthly movement</h2>${monthBar()}<div class="card">${chips('mode',mode,[['ex','Spent'],['in','Income']])}${graph()}<div class="mut">Total ${rs(total)} · Average ${rs(used?total/used:0)} per active day</div></div><h2>Calendar</h2>${views.Calendar()}${budget?budget.outerHTML.replace('<p class="mut">No budgets yet.</p>',''):''}`};
views.Accounts=function(){const gs=[...new Set(S.accounts.map(a=>a.g||'Accounts'))];return `${heading('Accounts')}${gs.map(g=>`<div class="card"><h3>${esc(g)}</h3>${S.accounts.filter(a=>(a.g||'Accounts')===g).map(a=>`<div class="account"><button class="account-main" data-acc="${esc(a.id)}"><span>${esc(a.n)}</span><b>${rs(balance(a.id))}</b></button><div class="include"><span>Include in total balance</span><button class="switch" role="switch" aria-label="Include ${esc(a.n)} in total balance" aria-checked="${a.includeTotal!==false}" data-inc="${esc(a.id)}"><i></i></button></div></div>`).join('')}</div>`).join('')}<div class="actions"><button data-acc="">＋ Account</button><button data-new="tr">Transfer</button></div>`};
views.Profile=function(){const parts=moreParts().filter(e=>!e.matches('.row')&&!['Accounts','Budgets'].includes(e.querySelector('h3')?.textContent));return `${heading('Profile')}<div class="card"><h3>${esc(S.profile?.name||'Your profile')}</h3><button data-profile>Edit profile</button></div>${parts.map(e=>e.outerHTML).join('')}`};
const icons=['<path d="M3 11 12 3l9 8v9h-6v-6H9v6H3z"/>','<path d="M4 20V10m6 10V4m6 16v-7m4 7H2"/>','<rect x="3" y="5" width="18" height="15" rx="3"/><path d="M3 9h18M16 15h2"/>','<circle cx="12" cy="7" r="4"/><path d="M4 21c0-5 3-7 8-7s8 2 8 7"/>'];
render=function(){const opened=[...document.querySelectorAll('details')].map(d=>d.open);$('#nav').innerHTML=TABS.map((t,i)=>`<button data-tab="${t}" class="${t===tab?'sel':''}" ${t===tab?'aria-current="page"':''}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[i]}</svg><span>${t}</span></button>`).join('');$('#add').hidden=true;if(!ready){$('#view').innerHTML=`<p class="mut">${esc(msg||'Loading…')}</p>`;return}$('#view').innerHTML=(msg?`<div class="card ex">${esc(msg)}</div>`:'')+views[tab]();document.querySelectorAll('details').forEach((d,i)=>d.open=!!opened[i])};
document.addEventListener('click',e=>{
const i=e.target.closest('[data-inc]');if(i){e.preventDefault();e.stopImmediatePropagation();const a=acc(i.dataset.inc);if(a){a.includeTotal=a.includeTotal===false;save();render()}return}
const b=e.target.closest('[data-shift]');if(b){e.preventDefault();e.stopImmediatePropagation();let x=new Date(day+'T12:00:00'),n=Number(b.dataset.shift);if(range==='m'){x.setDate(1);x.setMonth(x.getMonth()+n)}else x.setDate(x.getDate()+n*(range==='w'?7:1));day=iso(x);month=day.slice(0,7);pick='';render();return}
if(e.target.closest('[data-cycle]')){e.preventDefault();e.stopImmediatePropagation();range=RANGES[(RANGES.findIndex(x=>x[0]===range)+1)%RANGES.length][0];pick='';render();return}
const y=e.target.closest('.breakdown [data-m]');if(y&&period==='y'){e.preventDefault();e.stopImmediatePropagation();month=(+month.slice(0,4)+ +y.dataset.m)+month.slice(4);day=month+'-01';render();return}
if(e.target.closest('[data-profile]')){e.preventDefault();e.stopImmediatePropagation();form('Profile',field('Name',`<input name="n" value="${esc(S.profile?.name||'')}">`),v=>{S.profile={...S.profile,name:v.n.trim()}})}
},true);
const uiLine=lineCard;lineCard=function(){const r=document.createElement('div');r.innerHTML=uiLine();const s=r.querySelector('.period span');if(s){const b=document.createElement('button');b.dataset.cycle='1';b.textContent=s.textContent;b.setAttribute('aria-label','Change view: '+s.textContent);s.replaceWith(b)}const g=r.querySelector('svg[aria-label="No transaction amounts"]');if(g)g.id='trend';return r.innerHTML};
const st=document.createElement('style');
st.textContent=`main{max-width:500px;padding:calc(env(safe-area-inset-top) + 16px) 16px calc(env(safe-area-inset-bottom) + 112px)}#add{display:none!important}nav{max-width:500px;margin:auto;border-radius:22px 22px 0 0}nav button{display:flex;flex-direction:column;align-items:center;gap:4px;font-size:11px;min-height:54px}nav svg{width:20px;height:20px;pointer-events:none}.brand{display:flex;align-items:center;gap:12px;margin:8px 0 26px}.brand-mark{display:grid;place-items:center;width:42px;height:42px;border-radius:10px;background:#fff url("splash.png") -116.375px -211.167px / 274.458px 487.667px no-repeat}.brand strong,.brand small{display:block}.brand small{font-size:10px;letter-spacing:.16em;color:#999}`;
st.textContent+=`button{min-height:44px}.hero{padding:23px;border:1px solid #2a2a2a;border-radius:24px;background:linear-gradient(140deg,#222,#0b0b0b);margin-bottom:16px}.hero-value{font-size:34px;font-weight:700;letter-spacing:-.03em;font-variant-numeric:tabular-nums}.eyebrow{font-size:11px;letter-spacing:.14em;color:#999}.actions{display:flex;gap:10px;margin:18px 0 26px}.actions button{flex:1}.period,.section-title{display:flex;align-items:center;justify-content:space-between;gap:8px}.period button{background:none;border:0}.period [data-cycle]{flex:1;color:#aaa}.page-head{margin:12px 0 24px}h1{font-size:28px;letter-spacing:-.03em;margin:8px 0}h2{font-size:18px;margin:22px 0 10px}#find{margin:4px 0 12px}`;
st.textContent+=`.account+.account{border-top:1px solid #242424}.account-main{display:flex;justify-content:space-between;width:100%;border:0;background:none;padding:12px 0;text-align:left}.include{display:flex;justify-content:space-between;align-items:center;color:#999;font-size:12px;padding:0 0 12px}.switch{width:46px;height:26px;min-height:26px;padding:3px;border-radius:20px;background:#333}.switch i{display:block;width:18px;height:18px;border-radius:50%;background:#999;transition:transform .2s}.switch[aria-checked=true]{background:#fff}.switch[aria-checked=true] i{background:#111;transform:translateX(19px)}button{transition:background .2s,color .2s,border-color .2s}`;
st.textContent+=`.splash{position:fixed;inset:0;z-index:999;background:#000;pointer-events:none;animation:stashFade 2.8s forwards}.splash img{display:block;width:100%;height:100%;object-fit:contain}@keyframes stashFade{80%{opacity:1}100%{opacity:0}}@media(prefers-reduced-motion:reduce){.splash{animation:none}}`;
document.head.append(st);
const splash=document.createElement('div');
splash.className='splash';
splash.innerHTML='<img src="splash.png" alt="STASH by SID">';
splash.firstChild.onerror=()=>splash.remove();
document.body.append(splash);
setTimeout(()=>splash.remove(),matchMedia('(prefers-reduced-motion: reduce)').matches?1200:2800);
if(!dl)dl={save:async({filename,data})=>{const u=URL.createObjectURL(new Blob([data],{type:'text/plain;charset=utf-8'}));const a=document.createElement('a');a.href=u;a.download=filename.replace('paisatrail-','stash-');document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),5000)}};
let accountPage=null;const accountList=views.Accounts;
views.Accounts=function(){if(accountPage){const a=acc(accountPage),tx=S.tx.filter(t=>t.ac===accountPage||t.to===accountPage);return `${heading(esc(a.n))}<button data-account-back>‹ Accounts</button><div class="card"><div class="mut">Balance</div><div class="big">${rs(balance(a.id))}</div></div><h2>Transactions</h2>${tx.length?grouped(tx):'<p class="mut">No transactions yet</p>'}`}const root=document.createElement('div');root.innerHTML=accountList();root.querySelectorAll('.account-main[data-acc]').forEach(b=>{b.dataset.detail=b.dataset.acc;delete b.dataset.acc});root.querySelector('.actions [data-acc]')?.remove();return root.innerHTML};
document.addEventListener('click',e=>{const b=e.target.closest('[data-detail],[data-account-back]');if(b){e.preventDefault();e.stopImmediatePropagation();accountPage=b.dataset.detail||null;render();window.scrollTo(0,0);return}if(e.target.closest('[data-tab]'))accountPage=null},true);
const profileBase=views.Profile;views.Profile=function(){const r=document.createElement('div');r.innerHTML=profileBase();const add=r.querySelector('[data-cat=""]');if(add){r.querySelectorAll('details').forEach(d=>d.append(add.cloneNode(true)));add.parentElement.remove()}const a=moreParts().find(e=>e.querySelector('h3')?.textContent==='Accounts');if(a){a.querySelector('h3').textContent='Edit Accounts';const b=r.querySelector('#file')?.closest('.card');b?b.before(a):r.append(a)}const p=r.querySelector('.card');p.insertAdjacentHTML('afterbegin',`${S.profile?.photo?`<img src="${esc(S.profile.photo)}" alt="Profile photo" style="width:72px;height:72px;border-radius:50%;object-fit:cover">`:''}<label>Change profile photo <input type="file" data-photo accept="image/*"></label>`);return r.innerHTML};
document.addEventListener('change',e=>{if(!e.target.matches('[data-photo]')||!e.target.files[0])return;const u=URL.createObjectURL(e.target.files[0]),i=new Image();i.onload=()=>{const c=document.createElement('canvas'),s=Math.min(1,512/Math.max(i.width,i.height));c.width=Math.max(1,Math.round(i.width*s));c.height=Math.max(1,Math.round(i.height*s));c.getContext('2d').drawImage(i,0,0,c.width,c.height);URL.revokeObjectURL(u);S.profile={...S.profile,photo:c.toDataURL('image/jpeg',.82)};save();render()};i.onerror=()=>URL.revokeObjectURL(u);i.src=u});
function monthlyCategories(k){const p=period,s=skind,t=tab;period='m';skind=k;tab='Stats';const r=document.createElement('div');r.innerHTML=views.Stats();period=p;skind=s;tab=t;return [...r.querySelectorAll('details')].map(e=>e.outerHTML).join('')||'<div class="card mut">No transactions</div>'}
const statsBase=views.Statistics;views.Statistics=function(){const r=document.createElement('div');r.innerHTML=statsBase();const h=[...r.querySelectorAll('h2')].find(e=>e.textContent==='Calendar'),c=r.querySelector('.cal'),hist=c.nextElementSibling;h.nextElementSibling.remove();while(h.nextElementSibling!==c)r.append(h.nextElementSibling);hist.insertAdjacentHTML('afterend',`<h2>Expense breakdown by category</h2>${monthlyCategories('ex')}<h2>Income breakdown by category</h2>${monthlyCategories('in')}<h2>More analytics</h2>`);r.append(r.querySelector('.breakdown'));return r.innerHTML};
const homeBase=views.Home;views.Home=function(){const r=document.createElement('div');r.innerHTML=homeBase();const a=r.querySelector('.actions'),m=inMonth(),i=sum(m,'in'),e=sum(m,'ex');if(a)a.insertAdjacentHTML('beforebegin',`<div class="card month-summary"><div><small>Income</small><b>${rs(i)}</b></div><div><small>Expense</small><b>${rs(e)}</b></div><div><small>Net</small><b>${rs(i-e)}</b></div></div>`);return r.innerHTML};
const compactProfile=views.Profile;views.Profile=function(){const r=document.createElement('div');r.innerHTML=compactProfile();const old=r.querySelector('[data-profile]')?.closest('.card');if(old)old.outerHTML=`<div class="card profile-compact">${S.profile?.photo?`<img class="profile-avatar" src="${esc(S.profile.photo)}" alt="Profile photo">`:`<div class="profile-avatar profile-placeholder" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="12" cy="8" r="3.5"/><path d="M5 20c0-4 3-6 7-6s7 2 7 6"/></svg></div>`}<strong>${esc(S.profile?.name||'Your profile')}</strong><button type="button" class="profile-pencil" data-edit-profile aria-label="Edit profile" title="Edit profile"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20l4-.8L19 8.2a2.1 2.1 0 0 0-3-3L5 16.2 4 20z"/><path d="m14.5 6.7 3 3"/></svg></button></div>`;return r.innerHTML};
document.addEventListener('click',e=>{if(!e.target.closest('[data-edit-profile]'))return;e.preventDefault();e.stopImmediatePropagation();const f=form('Edit profile',field('Name',`<input name="n" value="${esc(S.profile?.name||'')}">`)+`<label class="photo-choice"><span>Choose photo</span><input type="file" data-pending accept="image/*"></label>`,v=>{S.profile={...S.profile,name:v.n.trim()};const p=f.querySelector('[data-pending]');if(p.files.length){p.dataset.photo='';p.dispatchEvent(new Event('change',{bubbles:true}))}});const p=f.querySelector('[data-pending]');p.onchange=()=>{p.previousElementSibling.textContent=p.files.length?'Photo selected':'Choose photo'}},true);
st.textContent+='.month-summary{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));text-align:center;padding:12px 4px}.month-summary small,.month-summary b{display:block}.month-summary small{color:#999;font-size:11px}.month-summary b{font-size:13px;overflow-wrap:anywhere}.profile-compact{display:flex;align-items:center;gap:14px}.profile-avatar{width:56px;height:56px;flex-shrink:0;border-radius:50%;object-fit:cover;filter:none!important}.profile-placeholder{display:grid;place-items:center;background:#333;color:#aaa}.profile-placeholder svg{width:28px}.profile-compact strong{min-width:0;overflow-wrap:anywhere;flex:1}.profile-pencil{border:0;background:transparent;padding:8px;min-height:36px;width:36px;height:36px}.profile-pencil svg{width:18px;height:18px}.photo-choice{position:relative;display:inline-block;border:1px solid #555;border-radius:10px;padding:10px 14px;cursor:pointer}.photo-choice input{position:absolute;width:1px;height:1px;opacity:0}.photo-choice:focus-within{outline:2px solid #fff}';st.textContent+='#view:has(.profile-compact){filter:none}#view:has(.profile-compact)>:not(.profile-compact){filter:grayscale(1)}';render();
const baseEditTx=editTx;editTx=function(id,kind){baseEditTx(id,kind);const f=document.querySelector('#dlg form');if(!f||!['ex','in'].includes(f.elements.k.value))return;const h=f.querySelector('h3'),type=f.elements.k.closest('label'),amount=f.elements.a.closest('label'),catbox=f.querySelector('#catbox'),account=f.elements.ac.closest('label'),to=f.querySelector('#tobox'),date=f.elements.d.closest('.row'),note=f.elements.note.closest('label'),memo=f.elements.memo.closest('label');const head=document.createElement('div');head.className='txn-head';h.before(head);head.append(h,type);f.elements.k.setAttribute('aria-label','Transaction type');const extra=document.createElement('details');extra.className='txn-extra';extra.innerHTML='<summary>More details</summary>';extra.append(memo);let anchor=head;[amount,catbox,account,to,date,note,extra].forEach(n=>{anchor.after(n);anchor=n});note.firstChild.nodeValue='Note (optional)';if(!id){f.elements.d.value=today();h.textContent=f.elements.k.value==='in'?'Add Income':'Add Expense'}f.elements.a.focus();
const {k,c,s}=f.elements;
const plus=document.createElement('button');
plus.type='button';
plus.className='manage-cats';
plus.textContent='+';
plus.setAttribute('aria-label','Manage categories');
catbox.prepend(plus);
if(!id) k.addEventListener('change',()=>{
  h.textContent={in:'Add Income',ex:'Add Expense',tr:'Add Transfer'}[k.value];
});
plus.onclick=()=>{
  const panel=document.createElement('dialog');
  const items=S.cats.filter(x=>x.k===k.value);
  const roots=items.filter(x=>!x.p);
  const kind=k.value==='in'?'Income':'Expense';
  panel.setAttribute('aria-label',kind+' categories');
  panel.innerHTML=`<form><h3>${kind} categories</h3>
    <label>Action<select name="target">
      <option value="">Create category or subcategory</option>
      ${opts(items.map(x=>[x.id,'Edit · '+catName(x.id)]))}
    </select></label>
    <label>Name<input name="titleText" required autofocus></label>
    <label>Inside category<select name="parent">
      ${opts([['','None (main category)'],...roots.map(x=>[x.id,x.n])])}
    </select></label>
    <p role="alert"></p>
    <div class="row"><button type="button" hidden>Delete</button>
    <span class="grow"></span><button type="button">Cancel</button>
    <button class="pri">Save</button></div></form>`;
  document.body.append(panel);
  panel.onclose=()=>panel.remove();
  const editor=panel.querySelector('form');
  const {target:choice,titleText:name,parent}=editor.elements;
  const [remove,cancel]=editor.querySelectorAll('button');
  const error=editor.querySelector('p');
  cancel.onclick=()=>panel.close();
  let current,armed=false;
  choice.onchange=()=>{
    current=items.find(x=>x.id===choice.value);
    name.value=current?.n||'';
    parent.closest('label').hidden=!!current;
    remove.hidden=!current;
    armed=false;
    remove.textContent='Delete';
    error.textContent='';
    name.focus();
  };
  function finish(selected){
    const root=main(selected);
    c.innerHTML=opts(S.cats.filter(x=>x.k===k.value&&!x.p).map(x=>[x.id,x.n]),root);
    c.onchange();
    s.value=cat(selected)?.p?selected:'';
    panel.close();
    save();
    render();
  }
  editor.onsubmit=e=>{
    e.preventDefault();
    const n=name.value.trim();
    if(!n){error.textContent='Enter a name.';return}
    const p=current?current.p:parent.value;
    if(items.some(x=>x!==current&&(x.p||'')===(p||'')&&x.n.toLowerCase()===n.toLowerCase())){
      error.textContent='That name is already in use here.';return;
    }
    if(current){current.n=n;finish(s.value||c.value);return}
    const entry={id:uid(),n,k:k.value,p:p||null};
    S.cats.push(entry);
    finish(entry.id);
  };
  remove.onclick=()=>{
    const id=current.id;
    if(items.some(x=>x.p===id))return error.textContent='Delete its subcategories first.';
    if(S.tx.some(x=>x.c===id)||id in S.budgets)return error.textContent='This category is used by a transaction or budget.';
    if(!armed){armed=true;remove.textContent='Confirm delete';return}
    S.cats=S.cats.filter(x=>x!==current);
    finish(s.value===id?c.value:s.value||c.value);
  };
  panel.showModal();
};
};
st.textContent+=`
.txn-head{display:flex;align-items:center;justify-content:space-between;gap:8px}
.txn-head h3{margin:0}
.txn-head label{font-size:0;margin:0}
dialog input,dialog select{font-size:16px;min-width:0}
dialog .row label{flex:1;min-width:0}
dialog input[name=a]{font-size:24px;font-weight:600}
#catbox{position:relative}
#catbox label:first-of-type{margin-right:52px}
.manage-cats{position:absolute;right:0;top:20px;width:44px;height:44px;padding:0;font-size:23px;border-radius:12px}
.txn-extra summary{color:var(--mut);font-size:13px;cursor:pointer}
dialog [hidden]{display:none!important}
`;
})();

