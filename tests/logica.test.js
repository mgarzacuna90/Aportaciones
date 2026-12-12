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

function crear(db0, Fecha) {
  const app = { innerHTML: '' }, el = () => ({ style: {}, classList: { add() {} }, appendChild() {}, remove() {}, querySelector: () => null, querySelectorAll: () => [], setAttribute() {} });
  const store = db0 ? { aportes: JSON.stringify(db0) } : {};
  const doc = { querySelector: s => s === '#app' ? app : null, getElementById: () => null, createElement: el, body: { appendChild() {} }, title: '', addEventListener() {}, hidden: false };
  const ctx = vm.createContext({ document: doc, localStorage: { getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = v } }, history: { pushState() {} },
    addEventListener() {}, alert() {}, confirm: () => true, console, setTimeout, clearTimeout, URL, Blob, FileReader: function () {}, Image: function () {}, ...(Fecha ? { Date: Fecha } : {}) });
  ctx.window = ctx;
  orden.forEach(f => vm.runInContext(fs.readFileSync(path.join(RAIZ, f), 'utf8'), ctx, { filename: f }));
  return { ctx, app, run: c => vm.runInContext(c, ctx) };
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
t('delPerson: quita a la persona de la lista y de los proyectos, pero conserva sus abonos', () => { const B = crear(demo()); B.run("delPerson('a')"); assert.strictEqual(B.run('db.people.length'), 2); assert.ok(!B.run("db.projects[0].members").includes('a')); assert.strictEqual(B.run("db.projects[0].pays.filter(x=>x.pid==='a').length"), 1); assert.strictEqual(B.run("pname('a')"), '(eliminado)') });
t('delPay y delExp: eliminan solo el registro indicado', () => { const B = crear(demo()); B.run("V.pid='p1'"); B.run("delPay('x1')"); assert.deepStrictEqual(JSON.parse(B.run('JSON.stringify(db.projects[0].pays.map(x=>x.id))')), ['x2', 'x3']); B.run("delExp('g1')"); assert.strictEqual(B.run('db.projects[0].exps.length'), 0) });
t('delProj: elimina el proyecto abierto y regresa a la portada', () => { const B = crear(demo()); B.run("V.pid='p2';delProj()"); assert.deepStrictEqual(JSON.parse(B.run('JSON.stringify(db.projects.map(p=>p.id))')), ['p1']); assert.strictEqual(B.run('V.pid'), null) });
t('sin conexión a Supabase (sb nulo) la app no se rompe: cloudInit avisa modo local', () => { const B = crear(demo()); assert.strictEqual(B.run('sb'), null) });
// México está en UTC−6: a las 9:30 pm del 11 de diciembre ya es 12 en UTC, pero la fecha por defecto debe ser la local (11)
class Noche extends Date { constructor(...a) { if (a.length) super(...a); else super('2026-12-12T03:30:00Z') } getTimezoneOffset() { return 360 } }
t('today: usa la fecha local, no la UTC (9:30 pm del 11 en México sigue siendo 11)', () => { const B = crear(demo(), Noche); assert.strictEqual(B.run('today()'), '2026-12-11') });
t('today: de día coincide con la fecha del día', () => { class Dia extends Date { constructor(...a) { if (a.length) super(...a); else super('2026-12-11T18:00:00Z') } getTimezoneOffset() { return 360 } } assert.strictEqual(crear(demo(), Dia).run('today()'), '2026-12-11') });
t('getC: sin la herramienta de descargas de claude.ai no espera más de 1 segundo', async () => { const B = crear(demo()); const t0 = Date.now(); const r = await B.run('getC()'); assert.strictEqual(r, null); assert.ok(Date.now() - t0 < 1000, 'tardó ' + (Date.now() - t0) + ' ms') });
Promise.all(pend).then(() => { console.log(`\n${ok} ok, ${mal} fallas`); process.exit(mal ? 1 : 0) });
