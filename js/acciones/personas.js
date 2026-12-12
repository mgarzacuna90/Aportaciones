function newPerson(){sheet('Nuevo participante',[{l:'Nombre'},{l:'Teléfono',t:'tel'}],([n,t])=>{if(!n)return false;db.people.push({id:uid(),name:n,tel:t.replace(/\D/g,'')});sortP()})}
function editPerson(id){const x=db.people.find(k=>k.id===id);if(!x)return;sheet('Editar participante',[{l:'Nombre',v:x.name},{l:'Teléfono',t:'tel',v:x.tel}],([n,t])=>{if(!n)return false;x.name=n;x.tel=t.replace(/\D/g,'');sortP()})}
function delPerson(id){if(confirm('¿Quitar de la lista? También se quita de los proyectos (sus abonos se conservan).')){db.people=db.people.filter(x=>x.id!==id);db.projects.forEach(p=>p.members=p.members.filter(k=>k!==id));save();render()}}
function fillP(){const l=document.getElementById('pl');if(!l)return;const q=PQ.toLowerCase();
  l.innerHTML=db.people.filter(x=>(x.name+' '+(x.tel||'')).toLowerCase().includes(q)).map(x=>`<div class="row"><div style="min-width:0">${e(x.name)}<div class="mu">${e(x.tel||'Sin teléfono')}</div></div><span style="flex:none"><button class="e" onclick="editPerson('${x.id}')">Editar</button><button class="x" onclick="delPerson('${x.id}')">Quitar</button></span></div>`).join('')||'<div class="empty">Sin resultados</div>'}
function people(){PQ='';const o=document.createElement('div');o.className='ov';
  o.innerHTML=`<div class="sheet"><h1>Participantes</h1><div class="bar"><button class="p" onclick="newPerson()">+ Nuevo participante</button></div><input placeholder="Buscar por nombre o teléfono…" oninput="PQ=this.value;fillP()"><div class="card" id="pl"></div></div>`;
  openOv(o);o.onclick=ev=>{if(ev.target===o)closeOv(o)};fillP()}
