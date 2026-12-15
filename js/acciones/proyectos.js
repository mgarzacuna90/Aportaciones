function newProj(){sheet('Nuevo proyecto',[{l:'Nombre del proyecto'},{l:'Descripción',t:'area'},{l:'Aportación total por participante',t:'number'}],([n,d,q])=>{if(!n||!q)return false;const id=uid();db.projects.push({id,name:n,desc:d,quota:+q,members:[],pays:[],exps:[],tasks:[],pendingExps:[]});V.pid=id;V.pt='par'})}
function delProj(){if(confirm('¿Eliminar este proyecto y todos sus datos?')){db.projects=db.projects.filter(x=>x.id!==V.pid);leaveProj();save();render()}}
function addMembers(){const p=P();sheet('Agregar participantes',[{l:'Selecciona de tu lista',t:'checks',o:db.people.filter(x=>!p.members.includes(x.id))}],([ids])=>{p.members.push(...ids)})}
function delMembers(){const p=P();sheet('Eliminar participantes',[{l:'Selecciona a quién quitar del proyecto (sus abonos se conservan)',t:'checks',o:mem(p).map(id=>({id,name:pname(id)}))}],([ids])=>{if(!ids.length||!confirm('¿Quitar '+ids.length+' participante(s) del proyecto?'))return false;p.members=p.members.filter(x=>!ids.includes(x))})}

function coop(){const o=document.createElement('div');o.className='ov';
  o.innerHTML=`<div class="sheet"><h1>Cooperación</h1><div class="bar"><button class="p" onclick="setQuota()">Cambiar cooperación general</button></div><div class="card" id="cpl"></div><div class="mu" style="margin:8px 0">Para ajustar a una sola persona usa el botón Ajustar en la pestaña Participantes.</div></div>`;
  openOv(o);o.onclick=ev=>{if(ev.target===o)closeOv(o)};fillC()}
function fillC(){const l=document.getElementById('cpl'),p=V.pid&&P();if(!l||!p)return;
  const A=(p.ajustes||[]).map(x=>`<div class="row"><div style="min-width:0"><div>${x.pid?e(pname(x.pid)):'General'}: ${m(x.from)} → ${m(x.to)}</div><div class="mu">${x.date}${x.note?' · '+e(x.note):''}</div></div></div>`).join('');
  l.innerHTML=`<div class="row"><span>Cooperación inicial</span><b>${m(p.quota0??p.quota)}</b></div><div class="row"><span>Cooperación actual</span><b>${m(p.quota)}</b></div><div class="row"><span>Total esperado</span><b>${m(expected(p))}</b></div>`+(A?`<div class="row mu"><span>Ajustes registrados</span></div>${A}`:'')}
function setQuota(){const p=P();sheet('Cambiar cooperación general',[{l:'Cooperación por participante',t:'number',v:p.quota},{l:'Motivo del ajuste (opcional)'}],([q,n])=>{
  if(!+q)return false;if(+q===p.quota)return;
  if(p.quota0==null)p.quota0=p.quota;(p.ajustes=p.ajustes||[]).unshift({id:uid(),date:today(),pid:'',from:p.quota,to:+q,note:n});p.quota=+q})}
function adjPerson(id){const p=P();sheet('Ajustar cooperación de '+e(pname(id)),[{l:'Cooperación de esta persona',t:'number',v:quotaOf(p,id)},{l:'Motivo del ajuste (opcional)'}],([q,n])=>{
  if(q===''||isNaN(+q))return false;const from=quotaOf(p,id),to=+q;if(to===from)return;
  p.adj=p.adj||{};if(to===p.quota)delete p.adj[id];else p.adj[id]=to;
  (p.ajustes=p.ajustes||[]).unshift({id:uid(),date:today(),pid:id,from,to,note:n})})}
