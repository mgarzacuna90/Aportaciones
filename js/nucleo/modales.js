const OV=[];
let HP=0,SKIP=0;
function openOv(o){document.body.appendChild(o);OV.push(o);try{history.pushState({ov:1},'');o._h=1}catch(x){}}
function closeOv(o){const i=OV.indexOf(o);if(i>=0)OV.splice(i,1);o.remove();if(o._h){o._h=0;SKIP++;try{history.back()}catch(x){SKIP--}}}
addEventListener('popstate',()=>{if(SKIP>0){SKIP--;return}const o=OV.pop();if(o){o._h=0;o.remove();return}if(V.pid){HP=0;V.pid=null;render()}});
function ensurePr(){if(V.pid&&!HP&&!OV.length){try{history.pushState({pr:1},'');HP=1}catch(x){}}}
function openProj(id){V.pid=id;V.pt='res';ensurePr();render()}
function leaveProj(){V.pid=null;if(HP){HP=0;SKIP++;try{history.back()}catch(x){SKIP--}}}
function img(file){return new Promise(res=>{const r=new FileReader();r.onload=()=>{const i=new Image();i.onload=()=>{const k=Math.min(1,800/Math.max(i.width,i.height)),c=document.createElement('canvas');c.width=i.width*k;c.height=i.height*k;c.getContext('2d').drawImage(i,0,0,c.width,c.height);res(c.toDataURL('image/jpeg',.6))};i.onerror=()=>res('');i.src=r.result};r.readAsDataURL(file)})}

function sheet(title,fields,cb){
  const o=document.createElement('div');o.className='ov';
  o.innerHTML=`<div class="sheet"><h1>${title}</h1>${fields.map((f,i)=>{
    if(f.t==='checks')return `<label>${f.l}</label><input placeholder="Buscar participante…" oninput="filterCk(this)"><button type="button" onclick="allCk(this)" style="margin-bottom:6px">Seleccionar todos</button>`+(f.o.length?f.o.map(x=>`<div class="ck" data-n="${e(x.name.toLowerCase())}"><input type="checkbox" data-i="${i}" value="${x.id}" id="c${x.id}"><label for="c${x.id}" style="font-size:16px;color:var(--tx)">${e(x.name)}</label></div>`).join(''):'<div class="empty">No hay participantes disponibles.</div>');
    if(f.t==='select')return `<label>${f.l}</label><select data-i="${i}">${f.o.map(x=>`<option value="${x.id}"${x.id===f.v?' selected':''}>${e(x.name)}</option>`).join('')}</select>`;
    if(f.t==='area')return `<label>${f.l}</label><textarea rows="3" data-i="${i}"></textarea>`;
    return `<label>${f.l}</label><input data-i="${i}" type="${f.t||'text'}" ${f.t==='number'?'inputmode="decimal" step="0.01" min="0"':''} ${f.t==='file'?'accept="image/*"':''} value="${e(f.v??'')}">`}).join('')}
    <div class="bar"><button id="no">Cancelar</button><button class="p" id="ok">Guardar</button></div></div>`;
  openOv(o);o.onclick=ev=>{if(ev.target===o)closeOv(o)};
  o.querySelector('#no').onclick=()=>closeOv(o);
  o.querySelector('#ok').onclick=async()=>{
    const out=[];
    for(let i=0;i<fields.length;i++){const f=fields[i];
      if(f.t==='checks')out.push([...o.querySelectorAll(`[data-i="${i}"]:checked`)].map(x=>x.value));
      else{const el=o.querySelector(`[data-i="${i}"]`);out.push(f.t==='file'?(el.files[0]?await img(el.files[0]):''):el.value.trim())}}
    const bt=o.querySelector('#ok');bt.disabled=true;let r;try{r=await cb(out)}finally{bt.disabled=false}
    if(r!==false){closeOv(o);save();render()}};
}
function filterCk(i){const q=i.value.toLowerCase().trim();i.parentNode.querySelectorAll('.ck').forEach(r=>r.style.display=r.dataset.n.includes(q)?'':'none')}
function allCk(b){const c=[...b.parentNode.querySelectorAll('.ck')].filter(r=>r.style.display!=='none');const on=c.some(r=>!r.querySelector('input').checked);c.forEach(r=>r.querySelector('input').checked=on)}
