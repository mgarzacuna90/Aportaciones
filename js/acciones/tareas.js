function fillT(){const p=V.pid&&P();if(!p)return;const l=document.getElementById('tl'),d=document.getElementById('tdl');
  if(l)l.innerHTML=(p.tasks||[]).filter(k=>!k.done).map(k=>`<label class="row clk" style="font-size:16px;color:var(--tx)"><span style="flex:1">${e(k.text)}</span><input type="checkbox" style="width:24px;height:24px;margin:0" onchange="this.checked=false;doneTask('${k.id}')"></label>`).join('')||'<div class="empty">Sin tareas pendientes</div>';
  if(d)d.innerHTML=doneList(p).map(k=>`<div class="row"><div class="mu" style="min-width:0">${e(k.text)}<div>Terminada ${k.date||''}</div></div><button class="x" onclick="delDoneTask('${k.id}')">Quitar</button></div>`).join('')||'<div class="empty">Sin tareas terminadas</div>'}
const doneList=p=>[...(p.doneTasks||[]),...(p.tasks||[]).filter(k=>k.done)].sort((a,b)=>(b.date||'').localeCompare(a.date||''));
function tasks(){const o=document.createElement('div');o.className='ov';
  o.innerHTML=`<div class="sheet"><h1>Tareas pendientes</h1><div class="bar"><input id="tn" placeholder="Nueva tarea…" style="flex:3;margin:0"><button class="p" id="ta">Agregar</button></div><div class="card" id="tl"></div><h2>Tareas terminadas (sin gasto)</h2><div class="card" id="tdl"></div></div>`;
  openOv(o);o.onclick=ev=>{if(ev.target===o)closeOv(o)};
  const add=()=>{const i=o.querySelector('#tn'),v=i.value.trim();if(!v)return;const p=P();
    (p.tasks=p.tasks||[]).push({id:uid(),text:v,done:false});i.value='';save();render()};
  o.querySelector('#ta').onclick=add;o.querySelector('#tn').onkeydown=ev=>{if(ev.key==='Enter')add()};fillT()}
function taskNoExp(p,id){const k=(p.tasks||[]).find(x=>x.id===id);if(!k)return;
  p.tasks=p.tasks.filter(x=>x.id!==id);(p.doneTasks=p.doneTasks||[]).push({id:k.id,text:k.text,date:today()})}
function doneTask(id){const p=P(),k=(p.tasks||[]).find(x=>x.id===id);if(!k)return;
  const o=document.createElement('div');o.className='ov';o.style.alignItems='center';
  o.innerHTML=`<div class="sheet" style="border-radius:16px;max-width:360px"><h1>Tarea terminada</h1><div class="mu" style="margin-bottom:10px">${e(k.text)}</div><div style="margin-bottom:12px">¿Fue un gasto?</div><div class="bar"><button class="p" id="dg1">Sí, fue un gasto</button><button id="dg2">No fue gasto</button></div><div class="bar"><button id="dg0">Cancelar</button></div></div>`;
  openOv(o);const q=s=>o.querySelector(s);
  q('#dg0').onclick=()=>closeOv(o);o.onclick=ev=>{if(ev.target===o)closeOv(o)};
  q('#dg2').onclick=()=>{closeOv(o);taskNoExp(p,id);save();render()};
  q('#dg1').onclick=()=>{closeOv(o);
    sheet('Registrar gasto',[{l:'Fecha',t:'date',v:today()},{l:'Cantidad',t:'number'},{l:'Descripción',v:k.text},{l:'Comprobante (imagen)',t:'file'}],([d,a,s,im])=>{
      if(!+a||!s)return false;p.exps.push({id:uid(),date:d||today(),amt:+a,desc:s,img:im});p.tasks=p.tasks.filter(x=>x.id!==id)})}}
function delDoneTask(id){if(confirm('¿Quitar esta tarea terminada?')){const p=P();p.doneTasks=(p.doneTasks||[]).filter(x=>x.id!==id);p.tasks=(p.tasks||[]).filter(x=>x.id!==id);save();render()}}
