const R=(x,t,s,c,ed,dl)=>`<div class="gr"><div class="nm">${x.img?`<img class="t" src="${x.img}" onclick="viewImg('${x.id}')">`:''}<div style="min-width:0">${e(t)}<div class="mu">${s}</div></div></div><div class="rt"><div class="${c}">${m(x.amt)}</div><div><button class="e" onclick="${ed}('${x.id}')">Editar</button><button class="x" onclick="${dl}('${x.id}')">Eliminar</button></div></div></div>`;
const byD=a=>[...a].sort((x,y)=>y.date.localeCompare(x.date));

function proj(p){
  const t=tot(p),pt=V.pt,np=(p.tasks||[]).filter(k=>!k.done).length,ng=(p.pendingExps||[]).length;
  const tb=[['res','Resumen'],['par','Participantes'],['abo','Abonos'],['gas','Gastos']].map(([k,l])=>`<button class="${pt===k?'on':''}" onclick="V.pt='${k}';render()">${l}</button>`).join('');
  let body='';
  if(pt==='res'){
    body=`<div class="card sum">
      <div class="h"><span class="mu">Integrantes</span><b>${p.members.length}</b></div>
      <div class="h"><span class="mu">Total esperado</span><b>${m(expected(p))}</b></div>
      <div><span class="mu">Total abonos</span><b class="ok">${m(t.ab)}</b></div>
      <div><span class="mu">Gastos</span><b class="bad">${m(t.ga)}</b></div>
      <div><span class="mu">Saldo</span><b>${bal(t.ab-t.ga)}</b></div>
    </div>`;
  }else if(pt==='par'){
    body=`<div class="bar"><button class="p" onclick="addMembers()">+ Agregar participantes</button><button onclick="delMembers()">Eliminar participantes</button></div>
    <div class="card">${mem(p).map((id,idx)=>{const o=owe(p,id),aj=quotaOf(p,id)!==p.quota;return `<div class="row"><div style="display:flex;align-items:center;min-width:0;flex:1"><span class="num-tag">${idx+1}</span><div style="min-width:0"><div>${e(pname(id))}</div>${aj?`<div class="mu">Cooperación ${m(quotaOf(p,id))}</div>`:''}</div></div><span class="st ${o>0?'bad':'ok'}">${o>0?'Pendiente '+m(o):'Pagado'}</span><button class="e" onclick="adjPerson('${id}')">Ajustar</button></div>`}).join('')||'<div class="empty">Agrega participantes desde tu lista</div>'}</div>`;
  }else if(pt==='abo'){
    body=`<div class="bar"><button class="p" onclick="addPay()">+ Registrar abono</button></div><div class="card">${byD(p.pays).map(a=>R(a,pname(a.pid),a.date,'ok','editPay','delPay')).join('')||'<div class="empty">Sin abonos</div>'}</div>`;
  }else{
    body=`<div class="bar"><button class="p" onclick="addExp()">+ Registrar gasto</button></div><div class="card">${byD(p.exps).map(a=>R(a,a.desc,a.date,'bad','editExp','delExp')).join('')||'<div class="empty">Sin gastos</div>'}</div>`;
  }
  return `<a class="back" onclick="leaveProj();render()">‹ Proyectos</a><h1>${e(p.name)}</h1><div class="mu" style="margin:-8px 0 12px">${e(p.desc)}</div>
  <div class="bar"><button onclick="pdf()">📄 Descargar PDF</button><button onclick="tasks()">☑ Tareas (${np})</button><button onclick="pendingExps()">⏳ Gastos pendientes (${ng})</button></div>
  <div class="tabs">${tb}</div>${body}`;
}
