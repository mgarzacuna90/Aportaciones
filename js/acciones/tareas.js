function fillT(){const l=document.getElementById('tl'),p=V.pid&&P();if(!l||!p)return;
  l.innerHTML=(p.tasks||[]).map(k=>k.done?`<div class="row"><div class="mu" style="text-decoration:line-through">${e(k.text)}<div>Terminada ${k.date}</div></div></div>`:`<label class="row clk" style="font-size:16px;color:var(--tx)"><span style="flex:1">${e(k.text)}</span><input type="checkbox" style="width:24px;height:24px;margin:0" onchange="doneTask('${k.id}')"></label>`).join('')||'<div class="empty">Sin tareas pendientes</div>'}
function tasks(){const o=document.createElement('div');o.className='ov';
  o.innerHTML=`<div class="sheet"><h1>Tareas pendientes</h1><div class="bar"><input id="tn" placeholder="Nueva tarea…" style="flex:3;margin:0"><button class="p" id="ta">Agregar</button></div><div class="card" id="tl"></div></div>`;
  openOv(o);o.onclick=ev=>{if(ev.target===o)closeOv(o)};
  const add=()=>{const i=o.querySelector('#tn'),v=i.value.trim();if(!v)return;const p=P();
    if(confirm('¿Esta tarea representa un gasto pendiente?')){
      sheet('Gasto pendiente',[{l:'Estimado/Monto (opcional)',t:'number'},{l:'Descripción',v:v}],([amt,desc])=>{
        (p.pendingExps=p.pendingExps||[]).push({id:uid(),text:desc||v,amt:+amt||0,date:today()});
        i.value='';save();render();
      });
      return;
    }
    (p.tasks=p.tasks||[]).push({id:uid(),text:v,done:false});i.value='';save();render();
  };
  o.querySelector('#ta').onclick=add;o.querySelector('#tn').onkeydown=ev=>{if(ev.key==='Enter')add()};fillT()}
function doneTask(id){const p=P(),k=p.tasks.find(x=>x.id===id);
  if(!confirm('¿Marcar tarea como terminada?')){return}
  k.done=true;k.date=today();save();render();}
