function cfg(){const p=V.pid&&P(),o=document.createElement('div');o.className='ov';
  o.innerHTML=`<div class="sheet"><h1>Configuración</h1><div class="card"><div class="row clk" id="c1"><span>👥 Participantes</span></div><div class="row clk" id="c2"><span>⬇ Descargar base de datos</span></div><div class="row clk" id="c3"><span>⬆ Importar base de datos</span></div>${p?`<div class="row clk" id="c5"><span>💲 Cooperación del proyecto</span></div>`:''}${p?`<div class="row clk" id="c4"><span class="bad">🗑 Eliminar proyecto “${e(p.name)}”</span></div>`:''}</div><div class="bar" style="margin-top:12px"><button id="c0">Cerrar</button></div></div>`;
  openOv(o);const q=s=>o.querySelector(s);q('#c0').onclick=()=>closeOv(o);o.onclick=ev=>{if(ev.target===o)closeOv(o)};
  q('#c1').onclick=()=>{closeOv(o);people()};q('#c2').onclick=()=>exportDB();q('#c3').onclick=()=>{closeOv(o);$('#imp').click()};
  if(p)q('#c5').onclick=()=>{closeOv(o);coop()};
  if(p)q('#c4').onclick=()=>{closeOv(o);delProj()}}
