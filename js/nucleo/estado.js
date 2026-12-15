const $=s=>document.querySelector(s);
let db={people:[],projects:[]};
try{const r=localStorage.getItem('aportes');if(r)db=JSON.parse(r)||db}catch(x){}
db.people=db.people||[];db.projects=db.projects||[];
let V={pid:null,pt:'res',open:''},PQ='';
const uid=()=>Math.random().toString(36).slice(2,9);
const m=n=>'$'+(+n||0).toLocaleString('es-MX',{minimumFractionDigits:2,maximumFractionDigits:2});
const e=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const today=()=>{const d=new Date();return new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,10)};
const es=(a,b)=>a.localeCompare(b,'es');
const sortP=()=>db.people.sort((a,b)=>es(a.name,b.name));
function save(){try{localStorage.setItem('aportes',JSON.stringify(db))}catch(x){alert('Sin espacio. Descarga un respaldo y elimina comprobantes antiguos.')}if(CV)cloudSched()}
const pname=id=>(db.people.find(p=>p.id===id)||{name:'(eliminado)'}).name;
const P=()=>db.projects.find(p=>p.id===V.pid);
const paid=(p,id)=>p.pays.filter(a=>a.pid===id).reduce((s,a)=>s+ +a.amt,0);
const quotaOf=(p,id)=>p.adj&&p.adj[id]!=null?+p.adj[id]:p.quota;
const owe=(p,id)=>Math.max(0,quotaOf(p,id)-paid(p,id));
const expected=p=>p.members.reduce((s,id)=>s+quotaOf(p,id),0);
const mem=p=>[...p.members].sort((a,b)=>es(pname(a),pname(b)));
const tot=p=>({ab:p.pays.reduce((s,a)=>s+ +a.amt,0),ga:p.exps.reduce((s,a)=>s+ +a.amt,0)});
const bal=n=>`<span class="${n>=0?'ok':'bad'}">${n>=0?'+':'−'}${m(Math.abs(n))}</span>`;
