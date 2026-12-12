function fillPE(){const l=document.getElementById('pel'),p=V.pid&&P();if(!l||!p)return;
  l.innerHTML=(p.pendingExps||[]).map(k=>`<div class="row"><div style="min-width:0">${e(k.text)}<div class="mu">${k.amt?m(k.amt)+' · ':''}Agregado ${k.date}</div></div><span style="flex:none;display:flex;gap:4px"><button class="p" style="padding:4px 8px;font-size:13px" onclick="concludeExp('${k.id}')">Concluir (Gasto)</button><button class="x" onclick="delPendingExp('${k.id}')">Quitar</button></span></div>`).join('')||'<div class="empty">Sin gastos pendientes</div>'}
function pendingExps(){const o=document.createElement('div');o.className='ov';
  o.innerHTML=`<div class="sheet"><h1>Gastos pendientes</h1><div class="card" id="pel"></div></div>`;
  openOv(o);o.onclick=ev=>{if(ev.target===o)closeOv(o)};fillPE()}
function concludeExp(id){const p=P(),k=(p.pendingExps||[]).find(x=>x.id===id);if(!k)return;
  sheet('Concluir gasto',[{l:'Fecha',t:'date',v:today()},{l:'Cantidad final',t:'number',v:k.amt||''},{l:'Descripción',v:k.text},{l:'Comprobante (imagen, opcional)',t:'file'}],([d,a,s,im])=>{
    if(!+a||!s)return false;
    p.exps.push({id:uid(),date:d||today(),amt:+a,desc:s,img:im});
    p.pendingExps=p.pendingExps.filter(x=>x.id!==id);
    save();render();
  });
}
function delPendingExp(id){if(confirm('¿Eliminar este gasto pendiente?')){const p=P();p.pendingExps=p.pendingExps.filter(x=>x.id!==id);save();render();}}
