/* ===== Sincronización con Supabase ===== */
const SB_URL='https://jkbkqsklajbfrfwilvfa.supabase.co',SB_KEY='sb_publishable_MLH5q7eG7weaUUSCCdYi6Q_SbwcDpzt';
const sb=window.supabase?window.supabase.createClient(SB_URL,SB_KEY):null;
let CV=0,CT=null;
function stat(t,bad){let d=document.getElementById('st');if(!d){d=document.createElement('div');d.id='st';d.style.cssText='position:fixed;left:12px;bottom:calc(12px + env(safe-area-inset-bottom,0px));font-size:12px;color:var(--mu);z-index:5';document.body.appendChild(d)}d.textContent=t;d.style.color=bad?'var(--bad)':'var(--mu)'}
function cloudLogin(msg){
  if(document.getElementById('lg'))return;
  const o=document.createElement('div');o.id='lg';o.className='ov';o.style.alignItems='center';
  o.innerHTML=`<div class="sheet" style="border-radius:16px;max-width:360px"><h1>Iniciar sesión</h1><div class="mu">${e(msg||'Usa tu cuenta de Supabase para sincronizar.')}</div><label>Correo</label><input id="lge" type="email" autocomplete="username"><label>Contraseña</label><input id="lgp" type="password" autocomplete="current-password"><div class="bar"><button class="p" id="lgb">Entrar</button></div><div class="mu" id="lgm"></div></div>`;
  document.body.appendChild(o);
  const go=async()=>{const m=o.querySelector('#lgm');m.textContent='Entrando…';
    const {error}=await sb.auth.signInWithPassword({email:o.querySelector('#lge').value.trim(),password:o.querySelector('#lgp').value});
    if(error){m.textContent='No se pudo entrar: '+error.message;return}
    o.remove();cloudInit()};
  o.querySelector('#lgb').onclick=go;o.querySelector('#lgp').onkeydown=ev=>{if(ev.key==='Enter')go()}
}
async function cloudInit(){
  if(!sb){render();stat('Sin conexión a la nube (modo local)',1);return}
  const {data:{session}}=await sb.auth.getSession();
  if(!session)return cloudLogin();
  // Cuenta sin permiso: regresa al selector sin cerrar la sesión ni mostrar la copia de este equipo
  const ac=await sb.from('acceso_apps').select('rol').eq('app','aportaciones');
  if(!ac.error&&!ac.data.length){alert('Tu cuenta no tiene acceso a Aportaciones.');location.replace('../');return}
  render();cloudPull();
}
async function cloudPull(){
  stat('Sincronizando…');
  const {data,error}=await sb.from('ap_datos').select('json,version').eq('id',1).single();
  if(error){stat('Error de nube: '+error.message,1);if(/JWT|auth/i.test(error.message))cloudLogin('Tu sesión venció.');return}
  CV=data.version;const j=data.json||{};
  if((j.people||[]).length||(j.projects||[]).length){
    db=j;db.people=db.people||[];db.projects=db.projects||[];sortP();
    const ch=await syncPersonas();
    try{localStorage.setItem('aportes',JSON.stringify(db));localStorage.setItem('seed3','1')}catch(x){}
    render();stat('Sincronizado ✓');if(ch)cloudSched()
  }else cloudPush()
}
function cloudSched(){clearTimeout(CT);stat('Guardando…');CT=setTimeout(cloudPush,1500)}
async function cloudPush(){
  CT=null;
  const {data:{session}}=await sb.auth.getSession();if(!session)return cloudLogin('Tu sesión venció.');
  const {data,error}=await sb.from('ap_datos').update({json:db,version:CV+1,updated_at:new Date().toISOString()}).eq('id',1).eq('version',CV).select('version');
  if(error){stat('Error al guardar en la nube: '+error.message,1);return}
  if(!data||!data.length){alert('Otro dispositivo guardó cambios más recientes. Se cargarán los datos de la nube.');return cloudPull()}
  CV=data[0].version;stat('Sincronizado ✓');
  try{const d=today();if(localStorage.getItem('apbk')!==d){
    const r=await sb.from('ap_respaldos').insert({version:CV,json:db});
    if(!r.error){localStorage.setItem('apbk',d);
      const o=await sb.from('ap_respaldos').select('id').order('id',{ascending:false}).range(10,1000);
      if(o.data&&o.data.length)await sb.from('ap_respaldos').delete().in('id',o.data.map(x=>x.id))}}}catch(x){}
}
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&CV&&!CT&&!document.getElementById('lg')&&!document.querySelector('.ov'))cloudPull()});
