/* ===== Lista compartida de personas (tabla "personas" de Supabase) =====
   La app guarda sus personas en db.people como siempre (id local, name, tel) y ahora cada una lleva también "pid":
   el id de su fila en la tabla compartida. Agregar, editar y quitar personas exige internet; el resto de la app sigue
   funcionando sin conexión. Quitar una persona la desactiva (activo=false), nunca borra la fila. */
function telNorm(t){let d=String(t||'').replace(/\D/g,'');if(d.length>10)d=d.slice(-10);if(d&&d.length!==10){alert('El teléfono debe tener 10 dígitos (o déjalo vacío).');return null}return d}
async function personasOnline(accion){
  if(!sb||(typeof navigator!=='undefined'&&navigator.onLine===false)){alert('Para '+accion+' personas necesitas conexión a internet.');return false}
  try{const {data:{session}}=await sb.auth.getSession();if(!session){alert('Tu sesión venció. Vuelve a iniciar sesión.');cloudLogin('Tu sesión venció.');return false}}
  catch(x){alert('No hay conexión con la nube. Intenta de nuevo.');return false}
  return true}
async function telRepetido(tel,exceptoPid){
  if(!tel)return null;
  const {data,error}=await sb.from('personas').select('id,nombre').eq('telefono',tel).eq('activo',true);
  if(error)return {error};
  const o=(data||[]).find(r=>r.id!==exceptoPid);return o||null}
async function personaAlta(idLocal,n,tel){
  if(!await personasOnline('agregar'))return null;
  const dup=await telRepetido(tel,null);
  if(dup&&dup.error){alert('No se pudo revisar la lista compartida: '+dup.error.message);return null}
  if(dup){alert('Ya existe una persona con ese teléfono en la lista compartida: «'+dup.nombre+'». Si es la misma, aparecerá en tu lista al sincronizar; si es otra, déjalo vacío o cámbialo.');return null}
  const {data,error}=await sb.from('personas').insert({nombre:n,telefono:tel||null,id_aportaciones:idLocal}).select('id').single();
  if(error){alert('No se pudo guardar la persona: '+error.message);return null}
  return data.id}
function _fila(x){return x.pid?['id',x.pid]:['id_aportaciones',x.id]}
async function personaEditar(x,n,tel){
  if(!await personasOnline('editar'))return false;
  const dup=await telRepetido(tel,x.pid);
  if(dup&&dup.error){alert('No se pudo revisar la lista compartida: '+dup.error.message);return false}
  if(dup){alert('Ya existe otra persona con ese teléfono en la lista compartida: «'+dup.nombre+'».');return false}
  const [c,v]=_fila(x);
  const {data,error}=await sb.from('personas').update({nombre:n,telefono:tel||null}).eq(c,v).select('id');
  if(error){alert('No se pudo guardar el cambio: '+error.message);return false}
  if(!data||!data.length){alert('No se encontró a esta persona en la lista compartida.');return false}
  if(!x.pid)x.pid=data[0].id;return true}
async function personaQuitar(x){
  if(!await personasOnline('quitar'))return false;
  const [c,v]=_fila(x);
  const {data,error}=await sb.from('personas').update({activo:false}).eq(c,v).select('id');
  if(error){alert('No se pudo quitar a la persona: '+error.message);return false}
  if(!data||!data.length){alert('No se encontró a esta persona en la lista compartida.');return false}
  return true}
// Trae la lista compartida y la refleja en db.people: actualiza nombre y teléfono, agrega a quien falte
// y quita a quien esté desactivado (salvo que siga en algún proyecto). Devuelve true si cambió algo.
async function syncPersonas(){
  if(!sb)return false;
  try{
    const {data,error}=await sb.from('personas').select('id,nombre,telefono,activo,id_aportaciones');
    if(error){stat('No se pudo leer la lista compartida de personas: '+error.message,1);return false}
    if(!data||!data.length)return false;
    let cambio=false;
    const porPid=new Map(db.people.filter(p=>p.pid).map(p=>[p.pid,p])),porId=new Map(db.people.map(p=>[p.id,p]));
    const enProyecto=id=>db.projects.some(p=>(p.members||[]).includes(id));
    data.forEach(r=>{
      const p=porPid.get(r.id)||(r.id_aportaciones&&porId.get(r.id_aportaciones))||porId.get(r.id);
      if(!r.activo){if(p&&!enProyecto(p.id)){db.people=db.people.filter(x=>x!==p);cambio=true}return}
      const tel=r.telefono||'';
      if(p){if(p.pid!==r.id){p.pid=r.id;cambio=true}if(p.name!==r.nombre){p.name=r.nombre;cambio=true}if((p.tel||'')!==tel){p.tel=tel;cambio=true}}
      else{db.people.push({id:r.id,pid:r.id,name:r.nombre,tel});cambio=true}});
    if(cambio)sortP();
    return cambio
  }catch(x){stat('No se pudo sincronizar la lista de personas',1);return false}
}
