function debts(){const d={};db.projects.forEach(p=>p.members.forEach(id=>{const o=owe(p,id);if(o>0)(d[id]=d[id]||[]).push({n:p.name,a:o})}));
  return Object.entries(d).map(([id,l])=>({id,l,t:l.reduce((s,x)=>s+x.a,0)})).sort((a,b)=>es(pname(a.id),pname(b.id)))}

function home(){
  const L=db.projects.map(p=>{const t=tot(p),pe=mem(p).filter(id=>owe(p,id)>0);
    return `<div class="row clk" onclick="V.pid='${p.id}';V.pt='res';render()"><div style="min-width:0"><div>${e(p.name)}</div><div class="mu">${p.members.length} participantes · ${pe.length?pe.length+' pendientes':'todos al corriente'}</div>${pe.length?`<div class="mu pn">${e(pe.map(pname).join(', '))}</div>`:''}</div><div>${bal(t.ab-t.ga)}</div></div>`}).join('');
  const D=debts().map(x=>`<div class="row clk" style="flex-wrap:wrap" onclick="V.open=V.open==='${x.id}'?'':'${x.id}';render()"><span>${e(pname(x.id))}</span><span class="bad">${m(x.t)}</span>${V.open===x.id?`<div style="width:100%">${x.l.map(y=>`<div class="mu" style="display:flex;justify-content:space-between;padding:4px 0 0 10px"><span>${e(y.n)}</span><span>${m(y.a)}</span></div>`).join('')}</div>`:''}</div>`).join('');
  return `<h1>Aportaciones</h1>
  <div class="grid-2">
    <button class="p" onclick="newProj()">+ Nuevo proyecto</button>
    <button class="p" onclick="quickPay()">+ Registrar abono</button>
    <button class="p" onclick="quickExp()">+ Registrar gasto</button>
    <button class="p" onclick="quickTask()">+ Tareas</button>
  </div>
  <div class="card">${L||'<div class="empty">Aún no hay proyectos</div>'}</div>
  <h2>Pendientes por persona</h2><div class="card">${D||'<div class="empty">Nadie tiene pagos pendientes</div>'}</div>`;
}

function selectProjModal(title, cb){
  if(!db.projects.length) return alert('Primero crea un proyecto.');
  sheet(title, [{l:'Selecciona un proyecto', t:'select', o:db.projects.map(p=>({id:p.id, name:p.name})), v:V.pid||db.projects[0].id}], ([pid])=>{
    V.pid = pid;
    cb(db.projects.find(p=>p.id===pid));
  });
}

function quickPay(){
  selectProjModal('Abono - Seleccionar proyecto', (p)=>{
    if(!p.members.length) return alert('El proyecto no tiene participantes agregados.');
    sheet('Registrar abono ('+e(p.name)+')',[{l:'Participantes',t:'checks',o:mem(p).map(id=>({id,name:pname(id)}))},{l:'Cantidad por participante',t:'number'},{l:'Fecha',t:'date',v:today()},{l:'Comprobante (imagen, opcional)',t:'file'}],([ids,a,d,im])=>{
      if(!ids.length)return alert('Selecciona al menos un participante.'),false;
      if(!+a)return false;
      ids.forEach(i=>p.pays.push({id:uid(),pid:i,amt:+a,date:d||today(),img:im}));
    });
  });
}

function quickExp(){
  selectProjModal('Gasto - Seleccionar proyecto', (p)=>{
    sheet('Registrar gasto ('+e(p.name)+')',[{l:'Fecha',t:'date',v:today()},{l:'Cantidad',t:'number'},{l:'Descripción'},{l:'Comprobante (imagen)',t:'file'}],([d,a,s,im])=>{
      if(!+a||!s)return false;
      p.exps.push({id:uid(),date:d||today(),amt:+a,desc:s,img:im});
    });
  });
}

function quickTask(){
  selectProjModal('Tareas - Seleccionar proyecto', (p)=>{
    tasks();
  });
}
