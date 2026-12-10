'use strict';
/* Aimers Gym Management System - frontend only, data kept in localStorage (demo) */
const K='aimers_gym_v1',$=s=>document.querySelector(s);
const PLANS={Monthly:{fee:1500,days:30},Quarterly:{fee:4000,days:90},Yearly:{fee:14000,days:365}};
const PAY=['Cash','eSewa','Khalti','Bank Transfer','Card'];
const iso=d=>d.toISOString().slice(0,10),today=()=>{const d=new Date();return iso(new Date(d-d.getTimezoneOffset()*6e4))};
const nowT=()=>new Date().toTimeString().slice(0,5);
const addD=(s,n)=>{const d=new Date(s+'T00:00:00Z');d.setUTCDate(d.getUTCDate()+n);return iso(d)};
const diff=(a,b)=>Math.round((new Date(a)-new Date(b))/864e5);
const ym=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const rs=n=>'Rs. '+Number(n||0).toLocaleString('en-IN');
const status=m=>{const l=diff(m.expiry,today());return l<0?'Expired':l<=7?'Expiring Soon':'Active'};
const G=['Active','Paid','Excellent','Good','Available'],O=['Expiring Soon','Pending','Needs Repair'];
const badge=s=>`<span class="bd ${G.includes(s)?'g':O.includes(s)?'o':'r'}">${esc(s)}</span>`;

/* ---------- sample data ---------- */
function seed(){
  const d=n=>addD(today(),n),pad=(p,i)=>p+String(i).padStart(3,'0');
  const trainers=[['Ramesh Thapa','Weight Training, Bodybuilding','Morning'],['Priya Shah','Yoga, Zumba','Morning'],['Dinesh Rawal','Cardio, CrossFit','Evening'],['Kiran Basnet','Weight Loss, Nutrition','Full Day']]
    .map((x,i)=>({id:pad('T',i+1),name:x[0],phone:'984100000'+(i+1),email:x[0].split(' ')[0].toLowerCase()+'@aimers.com',spec:x[1],shift:x[2]}));
  const mm=[['Sujan Karki',24,'Male','Monthly',-5],['Anita Gurung',28,'Female','Quarterly',-30],['Bikash Shrestha',31,'Male','Yearly',-100],['Sita Tharu',22,'Female','Monthly',-25],['Prakash Chaudhary',35,'Male','Quarterly',-85],['Manisha Rana',26,'Female','Monthly',-40],['Dipesh Oli',29,'Male','Yearly',-200],['Sunita Magar',33,'Female','Quarterly',-100],['Rohan Bista',20,'Male','Monthly',-2],['Kritika Sharma',27,'Female','Yearly',-60]];
  const members=mm.map((x,i)=>{const join=d(x[4]);return{id:pad('M',i+1),name:x[0],age:x[1],gender:x[2],phone:'98510000'+(i+10),email:x[0].split(' ')[0].toLowerCase()+'@example.com',address:'Nepalgunj-'+(i%5+1)+', Banke',plan:x[3],trainer:trainers[i%4].id,join,expiry:addD(join,PLANS[x[3]].days)}});
  const payments=members.map((m,i)=>({id:pad('P',i+1),member:m.id,amount:PLANS[m.plan].fee,date:m.join,method:PAY[i%4],status:i===3||i===8?'Pending':'Paid'}));
  const attendance=Array.from({length:16},(_,i)=>({id:pad('A',i+1),member:members[[0,1,2,6,8,9,3,4][i%8]].id,date:d(-Math.floor(i/3)),time:['06:30','07:15','17:45','18:30'][i%4]}));
  const workouts=[['Fat Burn Basics','M001','T003','Beginner','Mon, Wed, Fri','30 min cardio, 3x12 bodyweight circuits and 10 min stretching.'],['Muscle Gain Split','M003','T001','Intermediate','Mon - Sat','Push / Pull / Legs split with progressive overload.'],['Yoga and Flexibility','M002','T002','Beginner','Tue, Thu, Sat','Morning yoga flows, mobility and breathing work.'],['Strength Builder','M007','T001','Advanced','Mon, Tue, Thu, Fri','Heavy compound lifts: squat, bench, deadlift, overhead press.']]
    .map((x,i)=>({id:pad('W',i+1),title:x[0],member:x[1],trainer:x[2],level:x[3],schedule:x[4],desc:x[5]}));
  const equipment=[['Treadmill',6,5,'Good'],['Dumbbell Set',20,20,'Excellent'],['Barbell',8,7,'Good'],['Bench Press',4,2,'Needs Repair'],['Stationary Bike',5,5,'Excellent'],['Cable Machine',2,0,'Out of Service']]
    .map((x,i)=>({id:pad('E',i+1),name:x[0],qty:x[1],avail:x[2],cond:x[3]}));
  return{members,trainers,payments,workouts,attendance,equipment};
}
let db;try{db=JSON.parse(localStorage.getItem(K))}catch(e){}
if(!db||!db.members){db=seed();save()}
function save(){try{localStorage.setItem(K,JSON.stringify(db))}catch(e){}}
const by=(c,id)=>db[c].find(r=>r.id===id),nm=(c,id)=>by(c,id)?.name||'—',en=(c,id)=>esc(nm(c,id));
const nextId=(p,c)=>p+String(Math.max(0,...db[c].map(r=>parseInt(r.id.slice(p.length))||0))+1).padStart(3,'0');
const mem=()=>db.members.map(m=>[m.id,m.name+' ('+m.id+')']),trn=()=>db.trainers.map(t=>[t.id,t.name]);
const card=(l,v)=>`<div class="stat"><span>${l}</span><b>${esc(v)}</b></div>`;
const st=m=>({fn:status,l:'All statuses',o:['Active','Expiring Soon','Expired']});

/* ---------- module definitions ---------- */
const M={
members:{t:'Members',c:'members',p:'M',add:'Add Member',
  cols:[['id','ID'],['name','Name'],['age','Age'],['phone','Phone'],['plan','Plan'],['trainer','Trainer',r=>en('trainers',r.trainer)],['join','Joined'],['expiry','Expiry'],['st','Status',r=>badge(status(r))]],
  f:[{k:'name',l:'Full name',t:'text',req:1},{k:'age',l:'Age',t:'number',req:1,min:12,max:90},{k:'gender',l:'Gender',t:'select',o:()=>['Male','Female','Other']},{k:'phone',l:'Phone number',t:'tel',req:1},{k:'email',l:'Email',t:'email',req:1},{k:'address',l:'Address',t:'text',req:1,full:1},{k:'plan',l:'Membership plan',t:'select',o:()=>Object.keys(PLANS)},{k:'trainer',l:'Assigned trainer',t:'select',o:trn,blank:1},{k:'join',l:'Joining date',t:'date',req:1,def:today}],
  flt:st(),
  pre:(r,o)=>{r.expiry=o&&o.plan===r.plan&&o.join===r.join?o.expiry:addD(r.join,PLANS[r.plan].days)},
  val:r=>db.members.some(x=>x.phone===r.phone&&x.id!==r.id)?'This phone number is already registered':'',
  del:r=>{db.attendance=db.attendance.filter(a=>a.member!==r.id)},
  xf:r=>[['Member ID',r.id],['Expiry date',r.expiry],['Status',badge(status(r))]],
  x:r=>{const p=db.payments.filter(x=>x.member===r.id);return'<h4 style="margin:16px 0 8px">Payment history</h4>'+(p.length?`<table class="mini">${p.map(x=>`<tr><td>${x.date}</td><td>${rs(x.amount)}</td><td>${esc(x.method)}</td><td>${badge(x.status)}</td></tr>`).join('')}</table>`:'<p class="muted">No payments yet</p>')+`<p class="muted">Total check-ins: ${db.attendance.filter(a=>a.member===r.id).length}</p>`}},
trainers:{t:'Trainers',c:'trainers',p:'T',add:'Add Trainer',
  cols:[['id','ID'],['name','Name'],['phone','Phone'],['spec','Specializations'],['shift','Shift'],['n','Assigned members',r=>db.members.filter(m=>m.trainer===r.id).length]],
  f:[{k:'name',l:'Full name',t:'text',req:1},{k:'phone',l:'Phone number',t:'tel',req:1},{k:'email',l:'Email',t:'email',req:1},{k:'shift',l:'Shift',t:'select',o:()=>['Morning','Evening','Full Day']},{k:'spec',l:'Specializations (comma separated)',t:'text',req:1,full:1}],
  flt:{fn:r=>r.shift,l:'All shifts',o:['Morning','Evening','Full Day']},
  del:r=>{db.members.forEach(m=>{if(m.trainer===r.id)m.trainer=''})},
  x:r=>{const l=db.members.filter(m=>m.trainer===r.id);return'<h4 style="margin:16px 0 8px">Assigned members ('+l.length+')</h4>'+(l.length?'<p>'+l.map(m=>esc(m.name)).join(', ')+'</p>':'<p class="muted">No members assigned</p>')}},
memberships:{t:'Membership Plans',c:'members',nocrud:1,
  top:()=>`<div class="plans">${Object.entries(PLANS).map(([n,p])=>`<div class="plan"><h3>${n}</h3><p>${rs(p.fee)}</p><small>${p.days} days · ${db.members.filter(m=>m.plan===n).length} members</small></div>`).join('')}</div>`,
  cols:[['id','ID'],['name','Member'],['plan','Plan'],['fee','Fee',r=>rs(PLANS[r.plan].fee)],['join','Start'],['expiry','Expiry'],['left','Days left',r=>{const l=diff(r.expiry,today());return l<0?'Expired '+-l+'d ago':l+' days'}],['st','Status',r=>badge(status(r))]],
  flt:st(),acts:r=>`<button class="b g sm" onclick="renew('${r.id}')">Renew</button>`},
payments:{t:'Payments',c:'payments',p:'P',add:'Add Payment',
  cols:[['id','ID'],['member','Member',r=>en('members',r.member)],['amount','Amount',r=>rs(r.amount)],['date','Date'],['method','Method'],['status','Status',r=>badge(r.status)]],
  f:[{k:'member',l:'Member',t:'select',o:mem,req:1},{k:'amount',l:'Amount (Rs.)',t:'number',req:1,min:1},{k:'date',l:'Payment date',t:'date',req:1,def:today},{k:'method',l:'Payment method',t:'select',o:()=>PAY},{k:'status',l:'Status',t:'select',o:()=>['Paid','Pending']}],
  flt:{fn:r=>r.status,l:'All statuses',o:['Paid','Pending']},sort:(a,b)=>b.date.localeCompare(a.date),
  top:()=>{const s=x=>db.payments.filter(p=>p.status===x).reduce((a,p)=>a+ +p.amount,0);return`<div class="cards">${card('Collected',rs(s('Paid')))}${card('Pending',rs(s('Pending')))}${card('Transactions',db.payments.length)}</div>`},
  hook:(f,isNew)=>{const s=f.elements.member;s.onchange=()=>{const x=by('members',s.value);if(x)f.elements.amount.value=PLANS[x.plan].fee};if(isNew)s.onchange()}},
workouts:{t:'Workout Plans',c:'workouts',p:'W',add:'Create Plan',
  cols:[['id','ID'],['title','Plan'],['member','Member',r=>en('members',r.member)],['trainer','Trainer',r=>en('trainers',r.trainer)],['level','Level'],['schedule','Schedule'],['desc','Description',r=>esc((r.desc||'').slice(0,45)+((r.desc||'').length>45?'…':''))]],
  f:[{k:'title',l:'Plan title',t:'text',req:1},{k:'level',l:'Level',t:'select',o:()=>['Beginner','Intermediate','Advanced']},{k:'member',l:'Assign to member',t:'select',o:mem,req:1},{k:'trainer',l:'Trainer',t:'select',o:trn,req:1},{k:'schedule',l:'Schedule (e.g. Mon, Wed, Fri)',t:'text',req:1,full:1},{k:'desc',l:'Description',t:'textarea',req:1,full:1}],
  flt:{fn:r=>r.level,l:'All levels',o:['Beginner','Intermediate','Advanced']}},
attendance:{t:'Attendance',c:'attendance',p:'A',add:'Add Record',sort:(a,b)=>(b.date+b.time).localeCompare(a.date+a.time),
  cols:[['id','ID'],['member','Member',r=>en('members',r.member)],['date','Date'],['time','Check-in time']],
  f:[{k:'member',l:'Member',t:'select',o:mem,req:1},{k:'date',l:'Date',t:'date',req:1,def:today},{k:'time',l:'Check-in time',t:'time',req:1,def:nowT}],
  top:()=>{const t=today(),a=db.attendance,c={};a.forEach(x=>c[x.member]=(c[x.member]||0)+1);const b=Object.entries(c).sort((x,y)=>y[1]-x[1])[0];
    return`<div class="cards">${card('Checked in today',a.filter(x=>x.date===t).length)}${card('This month',a.filter(x=>x.date.slice(0,7)===t.slice(0,7)).length)}${card('Total records',a.length)}${card('Most regular',b?nm('members',b[0]):'—')}</div>
    <div class="card qc"><b>Quick check-in</b><select id="qm">${mem().map(o=>`<option value="${o[0]}">${esc(o[1])}</option>`).join('')}</select><button class="b o" onclick="checkin()">Check in now</button></div>`}},
equipment:{t:'Equipment',c:'equipment',p:'E',add:'Add Equipment',
  cols:[['id','ID'],['name','Equipment'],['qty','Quantity'],['avail','Available units'],['cond','Condition',r=>badge(r.cond)],['av','Availability',r=>badge(+r.avail>0&&r.cond!=='Out of Service'?'Available':'Unavailable')]],
  f:[{k:'name',l:'Equipment name',t:'text',req:1,full:1},{k:'qty',l:'Total quantity',t:'number',req:1,min:1},{k:'avail',l:'Available units',t:'number',req:1,min:0},{k:'cond',l:'Condition',t:'select',o:()=>['Excellent','Good','Needs Repair','Out of Service']}],
  flt:{fn:r=>r.cond,l:'All conditions',o:['Excellent','Good','Needs Repair','Out of Service']},
  val:r=>+r.avail>+r.qty?'Available units cannot exceed total quantity':''}
};

/* ---------- UI helpers ---------- */
let page='dashboard',q='',fl='',charts=[];
const NAV=[['dashboard','📊','Dashboard'],['members','👥','Members'],['trainers','🧑‍🏫','Trainers'],['memberships','🎫','Memberships'],['payments','💳','Payments'],['workouts','📋','Workout Plans'],['attendance','🕒','Attendance'],['equipment','🏋️','Equipment'],['reports','📈','Reports']];
let tt;function toast(m,c='g'){const t=$('#toast');t.textContent=m;t.className='show '+c;clearTimeout(tt);tt=setTimeout(()=>t.className='',2600)}
function openModal(t,h){$('#mt').textContent=t;$('#mb').innerHTML=h;$('#modal').classList.add('on')}
function closeM(){$('#modal').classList.remove('on')}
function openForm(title,fields,old,onSave,val,hook,isNew){
  const fh=fields.map(f=>{const v=old[f.k]??(f.def?f.def():'');let i;
    if(f.t==='select')i=`<select name="${f.k}">${f.blank?'<option value="">— None —</option>':''}${f.o().map(o=>{o=[].concat(o);return`<option value="${esc(o[0])}" ${o[0]===v?'selected':''}>${esc(o[1]??o[0])}</option>`}).join('')}</select>`;
    else if(f.t==='textarea')i=`<textarea name="${f.k}" rows="3">${esc(v)}</textarea>`;
    else i=`<input name="${f.k}" type="${f.t}" value="${esc(v)}">`;
    return`<label class="${f.full?'full':''}">${f.l}${f.req?' *':''}${i}</label>`}).join('');
  openModal(title,`<form id="f" class="grid" novalidate>${fh}<div id="err" class="err full"></div><div class="full btns"><button type="button" class="b" onclick="closeM()">Cancel</button><button class="b g">Save</button></div></form>`);
  const form=$('#f');if(hook)hook(form,isNew);
  form.onsubmit=e=>{e.preventDefault();const r={...old},fd=new FormData(form);let er='';
    for(const f of fields){const v=(fd.get(f.k)||'').trim();r[f.k]=f.t==='number'&&v!==''?+v:v;
      if(f.req&&v==='')er=er||f.l.replace(/ \(.*/,'')+' is required';
      else if(v!==''){if(f.t==='email'&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v))er=er||'Enter a valid email address';
        if(f.t==='tel'&&!/^\+?[0-9\s-]{7,15}$/.test(v))er=er||'Enter a valid phone number (7-15 digits)';
        if(f.t==='number'&&(isNaN(v)||+v<(f.min??0)||(f.max&&+v>f.max)))er=er||f.l+' is out of the allowed range'}}
    er=er||(val&&val(r))||'';if(er){$('#err').textContent=er;return}onSave(r)}}

/* ---------- CRUD ---------- */
function form(key,id){const m=M[key],old=id?by(m.c,id):{};
  openForm((id?'Edit ':'Add ')+m.t.replace(/s$/,''),m.f,old,r=>{
    if(!id)r.id=nextId(m.p,m.c);if(m.pre)m.pre(r,id?old:null);
    if(id)db[m.c][db[m.c].findIndex(x=>x.id===id)]=r;else db[m.c].push(r);
    save();closeM();toast(id?'Record updated successfully':'Record added successfully');render()},m.val,m.hook,!id)}
function del(key,id){const m=M[key];if(!confirm('Delete this record permanently?'))return;
  if(m.del)m.del(by(m.c,id));db[m.c]=db[m.c].filter(x=>x.id!==id);save();toast('Record deleted','r');render()}
function view(key,id){const m=M[key],r=by(m.c,id),dv=(f)=>['member','trainer'].includes(f.k)?en(f.k+'s',r[f.k]):esc(r[f.k]);
  const rows=[...(m.xf?m.xf(r):[['ID',r.id]]),...m.f.map(f=>[f.l.replace(/ \(.*/,''),dv(f)])];
  openModal(m.t.replace(/s$/,'')+' details',`<dl class="dl">${rows.map(x=>`<dt>${x[0]}</dt><dd>${x[0]==='Member ID'||x[0]==='ID'||x[0]==='Expiry date'?esc(x[1]):x[1]}</dd>`).join('')}</dl>${m.x?m.x(r):''}`)}
function renew(id){const m=by('members',id);
  openForm('Renew membership – '+m.name,[{k:'plan',l:'Plan',t:'select',o:()=>Object.keys(PLANS)},{k:'method',l:'Payment method (demo)',t:'select',o:()=>PAY}],{plan:m.plan},r=>{
    const s=diff(m.expiry,today())>0?m.expiry:today();m.plan=r.plan;m.expiry=addD(s,PLANS[r.plan].days);
    db.payments.push({id:nextId('P','payments'),member:id,amount:PLANS[r.plan].fee,date:today(),method:r.method,status:'Paid'});
    save();closeM();toast('Membership renewed until '+m.expiry);render()})}
function checkin(){const id=$('#qm').value,m=by('members',id);if(!m)return toast('Select a member first','r');
  if(status(m)==='Expired')return toast('Membership expired – please renew first','r');
  if(db.attendance.some(a=>a.member===id&&a.date===today()))return toast('Already checked in today','o');
  db.attendance.push({id:nextId('A','attendance'),member:id,date:today(),time:nowT()});save();toast(m.name+' checked in');render()}

/* ---------- pages ---------- */
function list(key){const m=M[key],cell=(r,c)=>c[2]?c[2](r):esc(r[c[0]]);
  let rows=db[m.c].slice();if(m.sort)rows.sort(m.sort);
  if(q)rows=rows.filter(r=>m.cols.map(c=>c[2]?c[2](r):r[c[0]]).join(' ').replace(/<[^>]+>/g,'').toLowerCase().includes(q.toLowerCase()));
  if(fl)rows=rows.filter(r=>m.flt.fn(r)===fl);const vk=m.nocrud?'members':key;
  $('#view').innerHTML=(m.top?m.top():'')+`<div class="card"><div class="bar"><input id="q" placeholder="Search…" value="${esc(q)}">${m.flt?`<select id="fl"><option value="">${m.flt.l}</option>${m.flt.o.map(o=>`<option ${o===fl?'selected':''}>${o}</option>`).join('')}</select>`:''}${m.nocrud?'':`<button class="b g" onclick="form('${key}')">+ ${m.add}</button>`}</div>
  <div class="tw"><table><thead><tr>${m.cols.map(c=>`<th>${c[1]}</th>`).join('')}<th>Actions</th></tr></thead><tbody>${rows.map(r=>`<tr>${m.cols.map(c=>`<td>${cell(r,c)}</td>`).join('')}<td class="act"><button class="ib" title="View" onclick="view('${vk}','${r.id}')">👁</button>${m.nocrud?m.acts(r):`<button class="ib" title="Edit" onclick="form('${key}','${r.id}')">✏️</button><button class="ib" title="Delete" onclick="del('${key}','${r.id}')">🗑</button>`}</td></tr>`).join('')||'<tr><td colspan="99" class="empty">No records found. Try a different search or add a new record.</td></tr>'}</tbody></table></div><div class="cnt">${rows.length} record(s)</div></div>`;
  const i=$('#q');i.oninput=e=>{q=e.target.value;list(key);const n=$('#q');n.focus();n.setSelectionRange(q.length,q.length)};
  const s=$('#fl');if(s)s.onchange=e=>{fl=e.target.value;list(key)}}

function dash(){const ms=db.members,sts=ms.map(status),cnt=x=>sts.filter(s=>s===x).length;
  const rev=db.payments.filter(p=>p.status==='Paid').reduce((a,p)=>a+ +p.amount,0);
  const mon=[...Array(6)].map((_,i)=>{const d=new Date();d.setDate(1);d.setMonth(d.getMonth()-5+i);return{k:ym(d),l:d.toLocaleString('en',{month:'short'})}});
  const tb=(h,rows)=>`<table class="mini"><thead><tr>${h.map(x=>`<th>${x}</th>`).join('')}</tr></thead><tbody>${rows.join('')||`<tr><td class="empty" colspan="9">Nothing to show</td></tr>`}</tbody></table>`;
  $('#view').innerHTML=`<div class="cards">${card('Total members',ms.length)}${card('Active members',cnt('Active')+cnt('Expiring Soon'))}${card('Expired memberships',cnt('Expired'))}${card('Expiring soon',cnt('Expiring Soon'))}${card('Total trainers',db.trainers.length)}${card('Total revenue',rs(rev))}</div>
  <div class="two"><div class="card"><h3>New members per month</h3><div class="chart"><canvas id="c1"></canvas></div></div><div class="card"><h3>Membership status</h3><div class="chart"><canvas id="c2"></canvas></div></div></div>
  <div class="two"><div class="card"><h3>Recently registered</h3><div class="tw">${tb(['Name','Plan','Joined'],ms.slice().sort((a,b)=>b.join.localeCompare(a.join)).slice(0,5).map(m=>`<tr><td>${esc(m.name)}</td><td>${m.plan}</td><td>${m.join}</td></tr>`))}</div></div>
  <div class="card"><h3>Memberships expiring soon</h3><div class="tw">${tb(['Name','Expiry','Days left'],ms.filter(m=>status(m)==='Expiring Soon').sort((a,b)=>a.expiry.localeCompare(b.expiry)).map(m=>`<tr><td>${esc(m.name)}</td><td>${m.expiry}</td><td>${badge(diff(m.expiry,today())+' days').replace('bd r','bd o')}</td></tr>`))}</div></div></div>`;
  if(typeof Chart==='undefined')return;
  charts.push(new Chart($('#c1'),{type:'bar',data:{labels:mon.map(x=>x.l),datasets:[{label:'New members',data:mon.map(x=>ms.filter(m=>m.join.slice(0,7)===x.k).length),backgroundColor:'#22c55e',borderRadius:6}]},options:{maintainAspectRatio:false,plugins:{legend:{display:false}},scales:{y:{beginAtZero:true,ticks:{precision:0}}}}}));
  charts.push(new Chart($('#c2'),{type:'doughnut',data:{labels:['Active','Expiring Soon','Expired'],datasets:[{data:[cnt('Active'),cnt('Expiring Soon'),cnt('Expired')],backgroundColor:['#22c55e','#f97316','#ef4444']}]},options:{maintainAspectRatio:false}}))}

const REP={
'Total members':()=>[['ID','Name','Plan','Trainer','Joined','Status'],db.members.map(m=>[m.id,m.name,m.plan,nm('trainers',m.trainer),m.join,status(m)])],
'Active & expired':()=>[['ID','Name','Plan','Expiry','Status'],db.members.slice().sort((a,b)=>status(a).localeCompare(status(b))).map(m=>[m.id,m.name,m.plan,m.expiry,status(m)])],
'Revenue':()=>{const k=[...new Set(db.payments.map(p=>p.date.slice(0,7)))].sort(),s=(x,t)=>db.payments.filter(p=>p.date.slice(0,7)===x&&p.status===t).reduce((a,p)=>a+ +p.amount,0);
  const rows=k.map(x=>[x,db.payments.filter(p=>p.date.slice(0,7)===x).length,rs(s(x,'Paid')),rs(s(x,'Pending'))]);rows.push(['Total',db.payments.length,rs(db.payments.filter(p=>p.status==='Paid').reduce((a,p)=>a+ +p.amount,0)),rs(db.payments.filter(p=>p.status==='Pending').reduce((a,p)=>a+ +p.amount,0))]);return[['Month','Payments','Paid revenue','Pending'],rows]},
'Attendance':()=>[['Member','Check-ins','Last visit'],db.members.map(m=>{const a=db.attendance.filter(x=>x.member===m.id).map(x=>x.date).sort();return[m.name,a.length,a.pop()||'—']})],
'Trainers':()=>[['Trainer','Specializations','Shift','Members','Workout plans'],db.trainers.map(t=>[t.name,t.spec,t.shift,db.members.filter(m=>m.trainer===t.id).length,db.workouts.filter(w=>w.trainer===t.id).length])],
'Memberships':()=>[['Plan','Fee','Duration','Members','Active','Expired'],Object.entries(PLANS).map(([n,p])=>{const l=db.members.filter(m=>m.plan===n);return[n,rs(p.fee),p.days+' days',l.length,l.filter(m=>status(m)!=='Expired').length,l.filter(m=>status(m)==='Expired').length]})]};
let rep='Total members';
function reports(){const[h,rows]=REP[rep]();
  $('#view').innerHTML=`<div class="tabs">${Object.keys(REP).map(k=>`<button class="b ${k===rep?'on':''}" data-r="${k}">${k}</button>`).join('')}</div>
  <div class="card"><div class="bar"><h3 style="margin:0">${rep} report</h3><span class="muted">Generated ${today()}</span><span class="noprint" style="margin-left:auto"><button class="b" onclick="csv()">⬇ Download CSV</button> <button class="b o" onclick="window.print()">🖨 Print</button></span></div>
  <div class="tw"><table><thead><tr>${h.map(x=>`<th>${x}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map(c=>`<td>${esc(c)}</td>`).join('')}</tr>`).join('')||'<tr><td class="empty" colspan="9">No data</td></tr>'}</tbody></table></div></div>`;
  document.querySelectorAll('[data-r]').forEach(b=>b.onclick=()=>{rep=b.dataset.r;reports()})}
function csv(){const[h,rows]=REP[rep](),t=[h,...rows].map(r=>r.map(c=>`"${String(c).replace(/"/g,'""')}"`).join(',')).join('\n'),a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([t],{type:'text/csv'}));a.download=rep.replace(/\W+/g,'_')+'_report.csv';a.click();toast('Report downloaded')}

function render(){charts.forEach(c=>c.destroy());charts=[];
  $('#ttl').textContent=NAV.find(n=>n[0]===page)[2];
  $('#nav').innerHTML=NAV.map(n=>`<a data-p="${n[0]}" class="${n[0]===page?'on':''}"><span>${n[1]}</span>${n[2]}</a>`).join('');
  document.querySelectorAll('#nav a').forEach(a=>a.onclick=()=>{page=a.dataset.p;q=fl='';location.hash=page;side(0);render()});
  page==='dashboard'?dash():page==='reports'?reports():list(page)}
function side(o){$('#side').classList.toggle('open',o);$('#shade').classList.toggle('on',o)}
$('#burger').onclick=()=>side(1);$('#shade').onclick=()=>side(0);$('#mx').onclick=closeM;
$('#modal').onclick=e=>{if(e.target.id==='modal')closeM()};
$('#reset').onclick=()=>{if(confirm('Reset all data back to the sample demo data?')){db=seed();save();q=fl='';toast('Demo data restored','o');render()}};
const h=location.hash.slice(1);if(NAV.some(n=>n[0]===h))page=h;
render();
