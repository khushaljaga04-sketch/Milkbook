const KEY='milkbook';
let db={entries:{},rates:{N:58,G:72},qtys:[0.5,1,1.5,2],paid:{},dark:false,lang:'hi'};
try{db={...db,...JSON.parse(localStorage.getItem(KEY)||'{}')}}catch(e){alert('Data पढ़ने में दिक्कत। Backup से Restore करें।')}
db.qtys=[...new Set([...(db.qtys||[]),0.5,1,1.5,2])].sort((a,b)=>a-b);
const $=s=>document.querySelector(s);
const T=(hi,en)=>db.lang==='hi'?hi:en;
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(db))}catch(e){alert('Save failed')}};
const iso=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const today=()=>iso(new Date());
const NAME={N:'Normal Saras',G:'Gold Saras',A:'Absent'};
const cost=e=>e&&e.t!=='A'?e.q*e.r:0;
const money=v=>'₹'+(+v.toFixed(2));
let tab='home',date=today(),month=today().slice(0,7),form=null;
let bulk={month:today().slice(0,7),sel:[],t:'N',q:null};

function days(m){const[y,mo]=m.split('-').map(Number);return Array.from({length:new Date(y,mo,0).getDate()},(_,i)=>`${m}-${String(i+1).padStart(2,'0')}`)}
function isMissing(d){const first=Object.keys(db.entries).sort()[0]||today();return !db.entries[d]&&d>=first&&d<=today()}
function stats(m){
  const s={N:{d:0,k:0,c:0},G:{d:0,k:0,c:0},A:0,miss:[],total:0};
  for(const d of days(m)){const e=db.entries[d];
    if(!e){if(isMissing(d))s.miss.push(d);continue}
    if(e.t==='A'){s.A++;continue}
    s[e.t].d++;s[e.t].k+=e.q;s[e.t].c+=cost(e);s.total+=cost(e)}
  return s}

function openDate(d){if(!d)return;date=d;form=null;tab='home';render()}
function loadForm(){const e=db.entries[date];form=e?{...e}:{t:'N',q:db.qtys[0],r:db.rates.N}}
function setQty(q){form.q=+q;render()}
function setType(t){const e=db.entries[date];form.t=t;if(t!=='A'){form.q=form.q||db.qtys[0];form.r=e&&e.t===t?e.r:db.rates[t]}render()}
function put(d,t,q,r){db.entries[d]=t==='A'?{t,q:0,r:0}:{t,q,r};save();form=null;render()}
function saveEntry(){
  if(form.t!=='A'&&!(form.q>0&&form.r>0))return alert(T('मात्रा और रेट सही भरें','Check quantity and rate'));
  put(date,form.t,form.q,form.r);alert(T('एंट्री सेव हो गई ✅','Saved ✅'))}
function delEntry(){if(confirm(T('यह एंट्री हटाएँ?','Delete this entry?'))){delete db.entries[date];save();form=null;render()}}
function repeatLast(){const k=Object.keys(db.entries).filter(d=>d<date&&db.entries[d].t!=='A').sort().pop();
  if(!k)return alert(T('पिछली एंट्री नहीं है','No earlier entry'));const e=db.entries[k];put(date,e.t,e.q,db.rates[e.t])}

/* ---------- BULK ENTRY ---------- */
function bulkFree(d){return !db.entries[d]&&d<=today()}
function bulkToggle(d){if(!bulkFree(d))return;const i=bulk.sel.indexOf(d);if(i>=0)bulk.sel.splice(i,1);else bulk.sel.push(d);render()}
function bulkMonth(m){if(!m)return;bulk.month=m;bulk.sel=[];render()}
function bulkAll(){bulk.sel=days(bulk.month).filter(bulkFree);render()}
function bulkClear(){bulk.sel=[];render()}
function bulkType(t){bulk.t=t;render()}
function bulkQty(q){bulk.q=+q;render()}
function bulkSave(){
  if(!bulk.sel.length)return alert(T('पहले तारीखें चुनें','Select dates first'));
  const q=bulk.q||db.qtys[0];
  if(bulk.t!=='A'&&!(q>0))return alert(T('मात्रा चुनें','Choose quantity'));
  const n=bulk.sel.length;
  if(!confirm(T(n+' तारीखों की एंट्री सेव करें?','Save entries for '+n+' dates?')))return;
  let done=0;
  for(const d of bulk.sel){if(db.entries[d])continue;
    db.entries[d]=bulk.t==='A'?{t:'A',q:0,r:0}:{t:bulk.t,q,r:db.rates[bulk.t]};done++}
  save();bulk.sel=[];form=null;render();
  alert(T(done+' एंट्री सेव हो गईं ✅',done+' entries saved ✅'))}
function bulkCard(){
  const list=days(bulk.month),gap=new Date(list[0]+'T00:00').getDay(),q=bulk.q||db.qtys[0];
  const r=bulk.t==='A'?0:db.rates[bulk.t];
  return `<div class="card"><h2>📝 ${T('बहुत सारी तारीखें एक साथ','Bulk entry')}</h2>
  <input type="month" value="${bulk.month}" max="${today().slice(0,7)}" onchange="bulkMonth(this.value)">
  <p>${T('जिन तारीखों पर एंट्री नहीं है, उन पर टैप करें','Tap dates that have no entry')}</p>
  <div class="cal">${['Su','Mo','Tu','We','Th','Fr','Sa'].map(x=>`<b>${x}</b>`).join('')}${'<span></span>'.repeat(gap)}
  ${list.map(d=>{const e=db.entries[d],on=bulk.sel.includes(d),free=bulkFree(d);
    return `<button class="${on?'on':e?(e.t==='A'?'abs':'got'):''}" ${free?'':'disabled'} onclick="bulkToggle('${d}')">${+d.slice(8)}<small>${on?'✔':e?(e.t==='A'?'Absent':money(cost(e))):''}</small></button>`}).join('')}</div>
  <div class="row"><button onclick="bulkAll()">${T('सभी खाली दिन चुनें','Select all empty')}</button><button onclick="bulkClear()">${T('चुनाव हटाएँ','Clear')}</button></div>
  <p><b>${bulk.sel.length}</b> ${T('तारीखें चुनी हैं','dates selected')}</p>
  <div class="row">${['N','G','A'].map(k=>`<button class="${bulk.t===k?'on':''}" onclick="bulkType('${k}')">${NAME[k]}</button>`).join('')}</div>
  ${bulk.t==='A'?'':`<p>${T('मात्रा','Quantity')}</p><div class="row">${db.qtys.map(x=>`<button class="${q===x?'on':''}" onclick="bulkQty(${x})">${x<1?x*1000+' g':x+' kg'}</button>`).join('')}</div>
  <div class="big">${money(q*r)} × ${bulk.sel.length} = ${money(q*r*bulk.sel.length)}</div>`}
  <button class="full main" onclick="bulkSave()">${T('चुनी हुई तारीखें सेव करें','Save selected dates')}</button></div>`}
/* ---------- END BULK ---------- */

function home(){
  if(!form)loadForm();
  const s=stats(today().slice(0,7)),t=db.entries[today()],has=db.entries[date];
  const late=!t&&(new Date().getHours()*60+new Date().getMinutes())>=1230;
  const card=(l,v)=>`<div class="card">${l}<div class="big">${v}</div></div>`;
  return `${late?`<div class="card miss">🔔 ${T('आज के दूध की एंट्री करना न भूलें।',"Don't forget today's milk entry.")}</div>`:''}
  <div class="card"><b>${new Date().toLocaleDateString(db.lang==='hi'?'hi-IN':'en-IN',{weekday:'long',day:'numeric',month:'long',year:'numeric'})}</b><br>${t?'✅ '+NAME[t.t]:'⏳ '+T('आज की एंट्री बाकी है','Today is pending')}</div>
  <div class="grid">${card(T('आज का खर्च','Today'),money(cost(t)))}${card(T('इस महीने','This month'),money(s.total))}${card(T('कुल दूध','Total milk'),(s.N.k+s.G.k)+' kg')}${card(T('बाकी दिन','Missing'),s.miss.length)}</div>
  <div class="card"><h2>${has?T('एंट्री बदलें','Edit entry'):T('नई एंट्री','New entry')}</h2>
  <input type="date" value="${date}" max="${today()}" onchange="openDate(this.value)">
  <div class="row">${['N','G','A'].map(k=>`<button class="${form.t===k?'on':''}" onclick="setType('${k}')">${NAME[k]}</button>`).join('')}</div>
  ${form.t==='A'?'<p>₹0</p>':`<p>${T('मात्रा','Quantity')}</p><div class="row">${db.qtys.map(q=>`<button class="${form.q===q?'on':''}" onclick="setQty(${q})">${q<1?q*1000+' g':q+' kg'}</button>`).join('')}</div>
  <p>${T('रेट प्रति किलो','Rate per kg')}</p><input type="number" value="${form.r}" onchange="form.r=+this.value;render()">
  <div class="big">${money(cost(form))}</div>`}
  <button class="full main" onclick="saveEntry()">${T('सेव करें','Save entry')}</button>
  <button class="full" onclick="repeatLast()">⚡ ${T('पिछली जैसी एंट्री','Same as last')}</button>
  ${has?`<button class="full danger" onclick="delEntry()">${T('हटाएँ','Delete')}</button>`:''}</div>
  ${bulkCard()}`}

const picker=()=>`<input class="noprint" type="month" value="${month}" onchange="if(this.value){month=this.value;render()}">`;
function calendar(){
  const list=days(month),gap=new Date(list[0]+'T00:00').getDay();
  return `<div class="card">${picker()}<div class="cal">${['Su','Mo','Tu','We','Th','Fr','Sa'].map(x=>`<b>${x}</b>`).join('')}${'<span></span>'.repeat(gap)}
  ${list.map(d=>{const e=db.entries[d],m=isMissing(d);
   return `<button class="${e?(e.t==='A'?'abs':'got'):m?'miss':''}" ${d>today()?'disabled':''} onclick="openDate('${d}')">${+d.slice(8)}<small>${e?(e.t==='A'?'Absent':money(cost(e))):m?'Missing':''}</small></button>`}).join('')}</div></div>`}

function rows(s){return [['Normal Saras – '+T('दिन','days'),s.N.d],['Normal Saras – kg',s.N.k],['Normal Saras – '+T('खर्च','cost'),money(s.N.c)],
 ['Gold Saras – '+T('दिन','days'),s.G.d],['Gold Saras – kg',s.G.k],['Gold Saras – '+T('खर्च','cost'),money(s.G.c)],
 ['Absent',s.A],['Missing',s.miss.length],[T('अंतिम बिल','Final bill'),money(s.total)]]}
function report(){
  const s=stats(month),y=month.slice(0,4);
  const year=Object.keys(db.entries).filter(d=>d.startsWith(y)).reduce((a,d)=>a+cost(db.entries[d]),0);
  return `<div class="card">${picker()}<h2>MilkBook – ${month}</h2><table>${rows(s).map(r=>`<tr><td>${r[0]}</td><td>${r[1]}</td></tr>`).join('')}
  <tr><td>${T('भुगतान','Payment')}</td><td>${db.paid[month]?'✅ Paid':'❌ Unpaid'}</td></tr><tr><td>${y} ${T('का कुल खर्च','yearly total')}</td><td>${money(year)}</td></tr></table>
  <div class="noprint"><button class="full" onclick="db.paid[month]=!db.paid[month];save();render()">${T('भुगतान स्थिति बदलें','Toggle paid')}</button>
  <button class="full main" onclick="share()">WhatsApp</button><div class="row"><button class="full" onclick="csv()">CSV</button><button class="full" onclick="window.print()">PDF</button></div></div></div>
  <div class="card noprint"><h2>${T('बाकी दिन','Missing days')}</h2><div class="row">${s.miss.map(d=>`<button onclick="openDate('${d}')">${d.slice(8)}</button>`).join('')||'✅'}</div></div>`}
function share(){const s=stats(month);window.open('https://wa.me/?text='+encodeURIComponent('MilkBook '+month+'\n'+rows(s).map(r=>r[0]+': '+r[1]).join('\n')))}
function download(name,text,type){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}
function csv(){const lines=days(month).map(d=>{const e=db.entries[d];return [d,e?NAME[e.t]:isMissing(d)?'Missing':'',e?e.q:'',e?e.r:'',e?cost(e):''].join(',')});
  download(`milkbook-${month}.csv`,'Date,Type,Kg,Rate,Amount\n'+lines.join('\n')+`\nTotal,,,,${stats(month).total}`,'text/csv')}

function settings(){return `<div class="card"><h2>${T('रेट (प्रति किलो)','Rates per kg')}</h2>
 ${['N','G'].map(k=>`${NAME[k]}<input type="number" id="r${k}" value="${db.rates[k]}">`).join('')}
 <button class="full main" onclick="saveRates()">${T('रेट सेव करें','Save rates')}</button></div>
 <div class="card"><h2>${T('नई मात्रा (ग्राम)','Add quantity (grams)')}</h2><input type="number" id="nq"><button class="full" onclick="addQty()">+ Add</button></div>
 <div class="card"><h2>Backup</h2><button class="full" onclick="download('milkbook-backup-'+today()+'.json',JSON.stringify(db),'application/json')">JSON Backup / Export</button>
 <p>Restore</p><input type="file" accept=".json" onchange="restore(this.files[0])"></div>
 <div class="card"><h2>🔔 8:30 PM Reminder</h2><button class="full" onclick="reminder()">Google Calendar</button></div>
 <button class="full danger" onclick="wipe()">${T('सारा डेटा हटाएँ','Delete all data')}</button>`}
function saveRates(){const n=+$('#rN').value,g=+$('#rG').value;if(!(n>0&&g>0))return alert('Rate?');db.rates={N:n,G:g};save();form=null;alert('✅')}
function addQty(){const q=+$('#nq').value/1000;if(!(q>0))return;db.qtys=[...new Set([...db.qtys,q])].sort((a,b)=>a-b);save();alert('✅')}
function reminder(){const d=today().replace(/-/g,'');window.open(`https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent('आज के दूध की एंट्री करना न भूलें।')}&dates=${d}T203000/${d}T204000&recur=RRULE:FREQ%3DDAILY`)}
async function restore(file){try{const x=JSON.parse(await file.text());
  const num=v=>typeof v==='number'&&v>=0&&isFinite(v);
  const ok=Object.entries(x.entries).every(([d,e])=>/^\d{4}-\d{2}-\d{2}$/.test(d)&&NAME[e.t]&&num(e.q)&&num(e.r))&&num(x.rates.N)&&num(x.rates.G)&&x.qtys.every(num);
  if(!ok)throw 0;if(!confirm(T('मौजूदा डेटा बदल जाएगा। जारी रखें?','Replace current data?')))return;
  db={...db,entries:x.entries,rates:x.rates,qtys:x.qtys,paid:x.paid||{}};save();form=null;render();alert('✅')}catch(e){alert(T('फ़ाइल सही नहीं है','Invalid file'))}}
function wipe(){if(confirm(T('सारा डेटा हमेशा के लिए हटाएँ?','Delete everything?'))){db.entries={};db.paid={};save();form=null;render()}}

function render(){
  document.body.classList.toggle('dark',db.dark);$('#lang').textContent=db.lang==='hi'?'EN':'हिं';
  $('#view').innerHTML={home,calendar,report,settings}[tab]();
  $('#nav').innerHTML=[['home','🏠',T('होम','Home')],['calendar','📅',T('कैलेंडर','Calendar')],['report','📊',T('रिपोर्ट','Report')],['settings','⚙️',T('सेटिंग','Settings')]]
   .map(([k,i,l])=>`<button class="${tab===k?'on':''}" onclick="tab='${k}';form=null;render()">${i}<br>${l}</button>`).join('')}
$('#theme').onclick=()=>{db.dark=!db.dark;save();render()};
$('#lang').onclick=()=>{db.lang=db.lang==='hi'?'en':'hi';save();render()};
if('serviceWorker'in navigator)navigator.serviceWorker.register('service-worker.js');
if(navigator.storage&&navigator.storage.persist)navigator.storage.persist();
render();
