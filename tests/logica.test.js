// Pruebas de la lógica de Aportaciones. Cargan TODOS los archivos de js/ en el orden de index.html dentro de un
// contexto de Node (como hace el navegador con scripts clásicos) con un DOM de mentira. Sin dependencias.
// Ejecutar: node tests/logica.test.js   (desde la carpeta principal)
const assert = require('assert'), fs = require('fs'), path = require('path'), vm = require('vm');
const RAIZ = path.join(__dirname, '..');
const idx = fs.readFileSync(path.join(RAIZ, 'index.html'), 'utf8');
const orden = [...idx.matchAll(/<script[^>]*\ssrc="([^"]+)"/g)].map(m => m[1]).filter(u => !/^(https?:)?\/\//.test(u)).map(u => u.replace(/\?.*$/, ''));
let ok = 0, mal = 0;
const pend = [];
const t = (n, f) => { const bien = () => { ok++; console.log('  ok   ' + n) }, falla = e => { mal++; console.log('  FALLA ' + n + '\n       ' + e.message) };
  try { const r = f(); if (r && r.then) pend.push(r.then(bien, falla)); else bien() } catch (e) { falla(e) } };

function crear(db0, Fecha, extra) {
  const alertas = [];
  const app = { innerHTML: '' }, el = () => ({ style: {}, classList: { add() {} }, appendChild() {}, remove() {}, querySelector: () => null, querySelectorAll: () => [], setAttribute() {} });
  const store = db0 ? { aportes: JSON.stringify(db0) } : {};
  const doc = { querySelector: s => s === '#app' ? app : null, getElementById: () => null, createElement: el, body: { appendChild() {} }, title: '', addEventListener() {}, hidden: false };
  const ctx = vm.createContext({ document: doc, localStorage: { getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = v } }, history: { pushState() {} },
    addEventListener() {}, alert: m => alertas.push(m), confirm: () => true, console, setTimeout, clearTimeout, URL, Blob, FileReader: function () {}, Image: function () {}, ...(Fecha ? { Date: Fecha } : {}), ...(extra || {}) });
  ctx.window = ctx;
  orden.forEach(f => vm.runInContext(fs.readFileSync(path.join(RAIZ, f), 'utf8'), ctx, { filename: f }));
  return { ctx, app, alertas, run: c => vm.runInContext(c, ctx) };
}
const demo = () => ({ people: [{ id: 'a', name: 'Ana', tel: '' }, { id: 'b', name: 'Beto', tel: '' }, { id: 'c', name: 'Carla', tel: '' }],
  projects: [
    { id: 'p1', name: 'Fiesta', desc: 'Salón', quota: 1000, members: ['a', 'b', 'c'], pays: [{ id: 'x1', pid: 'a', amt: 600, date: '2026-11-01' }, { id: 'x2', pid: 'b', amt: 1000, date: '2026-11-02' }, { id: 'x3', pid: 'c', amt: 1200, date: '2026-11-03' }], exps: [{ id: 'g1', date: '2026-11-05', amt: 800, desc: 'Renta' }], tasks: [], pendingExps: [] },
    { id: 'p2', name: 'Paseo', desc: '', quota: 500, members: ['a', 'c'], pays: [], exps: [], tasks: [], pendingExps: [] }] });

let A; t('los 16 archivos de js/ cargan juntos en orden sin errores (scripts clásicos con ámbito compartido)', () => { A = crear(demo()); assert.ok(orden.length >= 16); assert.strictEqual(typeof A.ctx.render, 'function') });
t('paid: suma lo abonado por la persona en el proyecto', () => { assert.strictEqual(A.run("paid(db.projects[0],'a')"), 600); assert.strictEqual(A.run("paid(db.projects[0],'c')"), 1200) });
t('owe: lo que falta (cuota − abonado), nunca negativo', () => { assert.strictEqual(A.run("owe(db.projects[0],'a')"), 400); assert.strictEqual(A.run("owe(db.projects[0],'b')"), 0); assert.strictEqual(A.run("owe(db.projects[0],'c')"), 0) });
t('tot: abonos y gastos del proyecto', () => assert.deepStrictEqual(JSON.parse(A.run("JSON.stringify(tot(db.projects[0]))")), { ab: 2800, ga: 800 }));
t('m: formato de pesos con 2 decimales', () => { assert.strictEqual(A.run('m(1234.5)'), '$1,234.50'); assert.strictEqual(A.run('m(0)'), '$0.00'); assert.strictEqual(A.run('m(undefined)'), '$0.00') });
t('bal: saldo positivo en verde (ok) y negativo en rojo (bad)', () => { assert.ok(A.run('bal(100)').includes('class="ok"') && A.run('bal(100)').includes('+$100.00')); assert.ok(A.run('bal(-50)').includes('class="bad"') && A.run('bal(-50)').includes('$50.00')) });
t('debts: junta lo que debe cada persona entre proyectos, ordenado por nombre', () => {
  const d = JSON.parse(A.run('JSON.stringify(debts())'));
  assert.deepStrictEqual(d.map(x => [x.id, x.t]), [['a', 900], ['c', 500]]); // Ana: 400 en Fiesta + 500 en Paseo; Carla: 500 en Paseo; Beto está al corriente
});
t('home: lista los proyectos con sus pendientes y los nombres de quien debe', () => {
  const h = A.run('home()'); assert.ok(h.includes('Fiesta') && h.includes('Paseo')); assert.ok(h.includes('3 participantes · 1 pendientes') && h.includes('2 participantes · 2 pendientes'));
  assert.ok(h.includes('Pendientes por persona') && h.includes('$900.00') && h.includes('Ana') && h.includes('Carla')) });
t('home: sin proyectos muestra el aviso vacío', () => { const B = crear({ people: [], projects: [] }); assert.ok(B.run('home()').includes('Aún no hay proyectos')); assert.ok(B.run('home()').includes('Nadie tiene pagos pendientes')) });
t('proj (resumen): integrantes, abonos, gastos y saldo = abonos − gastos', () => { A.run("V.pid='p1';V.pt='res'"); const h = A.run('proj(P())'); assert.ok(h.includes('<b>3</b>') && h.includes('$2,800.00') && h.includes('$800.00') && h.includes('+$2,000.00')) });
t('proj (participantes): marca Pendiente o Pagado según lo abonado', () => { A.run("V.pt='par'"); const h = A.run('proj(P())'); assert.ok(h.includes('Pendiente $400.00') && h.includes('Pagado')) });
t('render: con un proyecto abierto pinta el proyecto y cambia el título; sin proyecto, la portada', () => { A.run("V.pid='p1';V.pt='res';render()"); assert.ok(A.app.innerHTML.includes('Fiesta') && A.app.innerHTML.includes('Resumen')); assert.strictEqual(A.ctx.document.title, 'Fiesta'); A.run('V.pid=null;render()'); assert.ok(A.app.innerHTML.includes('+ Nuevo proyecto')); assert.strictEqual(A.ctx.document.title, 'Aportaciones') });
t('e: escapa HTML y pname devuelve (eliminado) si la persona ya no existe', () => { assert.strictEqual(A.run('e(' + JSON.stringify('<b>"&') + ')'), '&lt;b&gt;&quot;&amp;'); assert.strictEqual(A.run("pname('zzz')"), '(eliminado)') });
t('sortP: ordena personas por nombre en español', () => { const B = crear({ people: [{ id: '1', name: 'Zoe' }, { id: '2', name: 'Álvaro' }, { id: '3', name: 'Beto' }], projects: [] }); B.run('sortP()'); assert.deepStrictEqual(JSON.parse(B.run('JSON.stringify(db.people.map(p=>p.name))')), ['Álvaro', 'Beto', 'Zoe']) });
t('save: guarda en localStorage (clave aportes)', () => { const B = crear(demo()); B.run("db.projects[0].name='Cambiada';save()"); assert.ok(JSON.parse(B.ctx.localStorage.getItem('aportes')).projects[0].name === 'Cambiada') });
t('delPay y delExp: eliminan solo el registro indicado', () => { const B = crear(demo()); B.run("V.pid='p1'"); B.run("delPay('x1')"); assert.deepStrictEqual(JSON.parse(B.run('JSON.stringify(db.projects[0].pays.map(x=>x.id))')), ['x2', 'x3']); B.run("delExp('g1')"); assert.strictEqual(B.run('db.projects[0].exps.length'), 0) });
t('delProj: elimina el proyecto abierto y regresa a la portada', () => { const B = crear(demo()); B.run("V.pid='p2';delProj()"); assert.deepStrictEqual(JSON.parse(B.run('JSON.stringify(db.projects.map(p=>p.id))')), ['p1']); assert.strictEqual(B.run('V.pid'), null) });
t('sin conexión a Supabase (sb nulo) la app no se rompe: cloudInit avisa modo local', () => { const B = crear(demo()); assert.strictEqual(B.run('sb'), null) });
t('cuenta sin permiso: regresa al selector, no pinta la copia local ni cierra la sesión', async () => {
  const idas = []; let salio = false;
  const q = { select() { return q }, eq() { return Promise.resolve({ data: [], error: null }) } };
  const B = crear(demo(), null, { location: { replace: u => idas.push(u) }, supabase: { createClient: () => ({ auth: { getSession: async () => ({ data: { session: {} } }), signOut: async () => { salio = true } }, from: () => q }) } });
  await new Promise(r => setTimeout(r, 20));
  assert.deepStrictEqual(idas, ['../']); assert.strictEqual(B.app.innerHTML, ''); assert.strictEqual(salio, false) });
// ---- Lista compartida de personas (tabla "personas"): Supabase simulado en memoria
function fakeSb(personas, datos) {
  const tablas = { personas, ap_datos: [{ id: 1, json: datos, version: 1 }], ap_respaldos: [], acceso_apps: [{ app: 'aportaciones', rol: 'dueno' }] }, log = [];
  const q = tabla => { let op = 'select', filtros = [], payload = null, uno = false;
    const b = { select() { return b }, insert(o) { op = 'insert'; payload = o; return b }, update(o) { op = 'update'; payload = o; return b },
      eq(c, v) { filtros.push(r => r[c] === v); return b }, order() { return b }, range() { return b }, in() { return b }, delete() { return b }, single() { uno = true; return b },
      then(res, rej) { run().then(res, rej) } };
    async function run() { const filas = tablas[tabla] || [], f = r => filtros.every(g => g(r));
      if (op === 'insert') { const n = { id: 'uuid-' + (filas.length + 1), activo: true, ...payload }; filas.push(n); log.push(['insert', tabla, payload]); return { data: uno ? n : [n], error: null } }
      if (op === 'update') { const t = filas.filter(f); t.forEach(r => Object.assign(r, payload)); log.push(['update', tabla, payload]); return { data: t.map(r => ({ ...r })), error: null } }
      const t = filas.filter(f).map(r => ({ ...r })); return { data: uno ? (t[0] || null) : t, error: uno && !t[0] ? { message: 'no rows' } : null } }
    return b };
  return { from: q, auth: { getSession: async () => ({ data: { session: { user: {} } } }) }, tablas, log };
}
const filasP = () => [
  { id: 'u1', nombre: 'Ana María', telefono: '6410000001', activo: true, id_aportaciones: 'a' },
  { id: 'u2', nombre: 'Beto', telefono: '6410000002', activo: true, id_aportaciones: 'b' },
  { id: 'u3', nombre: 'Carla', telefono: '', activo: true, id_aportaciones: 'c' },
  { id: 'u4', nombre: 'Daniel Nuevo', telefono: '6410000004', activo: true, id_aportaciones: null }];
async function crearNube(personas, extra) { const fake = fakeSb(personas, demo()); const B = crear(demo(), undefined, { supabase: { createClient: () => fake }, ...(extra || {}) }); await new Promise(r => setTimeout(r, 30)); B.fake = fake; return B }

t('personas: al sincronizar, actualiza nombre y teléfono, enlaza el pid y agrega a quien venga de otra app', async () => {
  const B = await crearNube(filasP()); const g = JSON.parse(B.run('JSON.stringify(db.people.map(p=>[p.id,p.pid,p.name,p.tel]))'));
  assert.deepStrictEqual(g, [['a', 'u1', 'Ana María', '6410000001'], ['b', 'u2', 'Beto', '6410000002'], ['c', 'u3', 'Carla', ''], ['u4', 'u4', 'Daniel Nuevo', '6410000004']]) });
t('personas: una persona desactivada se quita de la lista, salvo que siga en un proyecto', async () => {
  const f = filasP(); f[1].activo = false; f[3].activo = false; // Beto está en el proyecto Fiesta; Daniel no existe localmente
  const B = await crearNube(f); B.run("db.projects.forEach(p=>p.members=p.members.filter(i=>i!=='a'))");
  const ids = JSON.parse(B.run('JSON.stringify(db.people.map(p=>p.id))')); assert.ok(ids.includes('b') && !ids.includes('u4')) });
t('personas: si no se puede leer la lista compartida, la app sigue con su copia local', async () => {
  const fake = fakeSb([], demo()); const f0 = fake.from; fake.from = tabla => tabla === 'personas' ? { select() { return Promise.resolve({ data: null, error: { message: 'sin permiso' } }) } } : f0(tabla);
  const B = crear(demo(), undefined, { supabase: { createClient: () => fake } }); await new Promise(r => setTimeout(r, 30));
  assert.strictEqual(B.run('db.people.length'), 3) });
t('personas: dar de alta crea la fila compartida con el id local y devuelve su pid', async () => {
  const B = await crearNube(filasP()); const pid = await B.run("personaAlta('xyz','Zeta Nueva','6419999999')");
  assert.strictEqual(typeof pid, 'string'); const ins = B.fake.log.filter(l => l[0] === 'insert' && l[1] === 'personas').pop()[2];
  assert.deepStrictEqual(JSON.parse(JSON.stringify(ins)), { nombre: 'Zeta Nueva', telefono: '6419999999', id_aportaciones: 'xyz' }) });
t('personas: no deja dar de alta con un teléfono que ya existe en la lista compartida', async () => {
  const B = await crearNube(filasP()); const antes = B.fake.log.length; const r = await B.run("personaAlta('xyz','Otra','6410000001')");
  assert.strictEqual(r, null); assert.strictEqual(B.fake.log.length, antes); assert.ok(B.alertas.some(a => a.includes('Ya existe una persona con ese teléfono'))) });
t('personas: editar actualiza la fila compartida; con teléfono repetido no deja', async () => {
  const B = await crearNube(filasP());
  assert.strictEqual(await B.run("personaEditar(db.people.find(p=>p.id==='a'),'Ana María López','6410000011')"), true);
  assert.deepStrictEqual([B.fake.tablas.personas[0].nombre, B.fake.tablas.personas[0].telefono], ['Ana María López', '6410000011']);
  assert.strictEqual(await B.run("personaEditar(db.people.find(p=>p.id==='b'),'Beto','6410000004')"), false) });
t('personas: quitar desactiva la fila (no la borra) y delPerson conserva los abonos', async () => {
  const B = await crearNube(filasP()); await B.run("delPerson('a')");
  assert.strictEqual(B.fake.tablas.personas[0].activo, false); assert.strictEqual(B.fake.tablas.personas.length, 4);
  assert.strictEqual(B.run('db.people.length'), 3); assert.strictEqual(B.run("db.projects[0].pays.filter(x=>x.pid==='a').length"), 1); assert.ok(!B.run('db.projects[0].members').includes('a')) });
t('personas: sin internet no deja agregar, editar ni quitar (y no cambia nada)', async () => {
  const B = await crearNube(filasP(), { navigator: { onLine: false } }); const antes = B.fake.log.length;
  assert.strictEqual(await B.run("personaAlta('q','Q','6411111111')"), null);
  assert.strictEqual(await B.run("personaEditar(db.people[0],'X','')"), false);
  await B.run("delPerson('b')"); assert.strictEqual(B.fake.log.length, antes); assert.strictEqual(B.run("db.people.some(p=>p.id==='b')"), true);
  assert.ok(B.alertas.filter(a => a.includes('necesitas conexión a internet')).length >= 3) });
t('personas: sin Supabase (modo local) tampoco deja quitar personas', () => { const B = crear(demo()); B.run("delPerson('a')"); return new Promise(r => setTimeout(r, 20)).then(() => { assert.strictEqual(B.run('db.people.length'), 3); assert.ok(B.alertas.some(a => a.includes('necesitas conexión'))) }) });
t('telNorm: deja 10 dígitos, quita +52 y símbolos, acepta vacío y rechaza otros largos', () => { const B = crear(demo());
  assert.strictEqual(B.run("telNorm('+52 (641) 123-4567')"), '6411234567'); assert.strictEqual(B.run("telNorm('')"), ''); assert.strictEqual(B.run("telNorm('123')"), null); assert.ok(B.alertas.some(a => a.includes('10 dígitos'))) });
t('sheet: espera a que termine un guardado asíncrono y solo cierra si no devolvió false', async () => {
  const nodo = () => ({ onclick: null, disabled: false, value: ' x ', files: [], style: {} });
  const B = crear(demo()); const ok = nodo(), no = nodo(); const el = { className: '', style: {}, classList: { add() {} }, appendChild() {}, remove() {}, querySelectorAll: () => [], setAttribute() {}, querySelector: s => s === '#ok' ? ok : s === '#no' ? no : nodo() };
  B.ctx.document.createElement = () => el;
  B.run("window._r=null;sheet('t',[{l:'A'}],()=>new Promise(r=>setTimeout(()=>r(false),10)))"); const antes = B.run('OV.length');
  const p = ok.onclick(); assert.strictEqual(ok.disabled, true, 'el botón debe bloquearse mientras guarda'); await p;
  assert.strictEqual(ok.disabled, false); assert.strictEqual(B.run('OV.length'), antes, 'con false no cierra');
  B.run("sheet('t',[{l:'A'}],()=>new Promise(r=>setTimeout(()=>r(undefined),10)))"); const n2 = B.run('OV.length'); await ok.onclick(); assert.strictEqual(B.run('OV.length'), n2 - 1, 'sin false sí cierra') });

// México está en UTC−6: a las 9:30 pm del 11 de diciembre ya es 12 en UTC, pero la fecha por defecto debe ser la local (11)
class Noche extends Date { constructor(...a) { if (a.length) super(...a); else super('2026-12-12T03:30:00Z') } getTimezoneOffset() { return 360 } }
t('today: usa la fecha local, no la UTC (9:30 pm del 11 en México sigue siendo 11)', () => { const B = crear(demo(), Noche); assert.strictEqual(B.run('today()'), '2026-12-11') });
t('today: de día coincide con la fecha del día', () => { class Dia extends Date { constructor(...a) { if (a.length) super(...a); else super('2026-12-11T18:00:00Z') } getTimezoneOffset() { return 360 } } assert.strictEqual(crear(demo(), Dia).run('today()'), '2026-12-11') });
t('getC: sin la herramienta de descargas de claude.ai no espera más de 1 segundo', async () => { const B = crear(demo()); const t0 = Date.now(); const r = await B.run('getC()'); assert.strictEqual(r, null); assert.ok(Date.now() - t0 < 1000, 'tardó ' + (Date.now() - t0) + ' ms') });
t('cooperación individual: adj reemplaza la cuota general solo de esa persona; owe y total esperado la usan', () => { const B = crear(demo()); B.run("db.projects[0].adj={a:700}"); assert.strictEqual(B.run("quotaOf(db.projects[0],'a')"), 700); assert.strictEqual(B.run("quotaOf(db.projects[0],'b')"), 1000); assert.strictEqual(B.run("owe(db.projects[0],'a')"), 100); assert.strictEqual(B.run('expected(db.projects[0])'), 2700) });
t('resumen: primera fila Integrantes y Total esperado; segunda Total abonos, Gastos y Saldo', () => { const B = crear(demo()); B.run("V.pid='p1';V.pt='res'"); const h = B.run('proj(P())'); assert.ok(h.includes('Total esperado') && h.includes('$3,000.00') && h.includes('Total abonos')); assert.ok(h.indexOf('Total esperado') < h.indexOf('Total abonos')) });
t('participantes: cada persona trae su botón Ajustar y la cooperación ajustada se muestra', () => { const B = crear(demo()); B.run("V.pid='p1';V.pt='par';db.projects[0].adj={a:700}"); const h = B.run('proj(P())'); assert.strictEqual((h.match(/adjPerson\(/g) || []).length, 3); assert.ok(h.includes('Cooperación $700.00') && h.includes('Pendiente $100.00')) });
t('tarea terminada sin gasto: sale de pendientes y pasa a terminadas con fecha; no crea gasto', () => { const B = crear(demo()); B.run("const p=db.projects[0];p.tasks=[{id:'t1',text:'Llamar',done:false},{id:'t2',text:'Otra',done:false}];taskNoExp(p,'t1')"); assert.deepStrictEqual(JSON.parse(B.run("JSON.stringify(db.projects[0].tasks.map(k=>k.id))")), ['t2']); assert.strictEqual(B.run("db.projects[0].doneTasks[0].text"), 'Llamar'); assert.ok(B.run("db.projects[0].doneTasks[0].date")); assert.strictEqual(B.run('db.projects[0].exps.length'), 1) });
t('proyectos antiguos sin ajustes, adj ni doneTasks siguen funcionando', () => { const B = crear(demo()); assert.strictEqual(B.run("quotaOf(db.projects[1],'a')"), 500); assert.deepStrictEqual(JSON.parse(B.run('JSON.stringify(doneList(db.projects[1]))')), []) });
Promise.all(pend).then(() => { console.log(`\n${ok} ok, ${mal} fallas`); process.exit(mal ? 1 : 0) });
