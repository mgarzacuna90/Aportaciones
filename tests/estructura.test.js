// Pruebas de estructura de Aportaciones (sin dependencias). Ejecutar: node tests/estructura.test.js   (desde la carpeta principal)
// Revisan que index.html cargue todos sus archivos, en orden, sin archivos sueltos, sin errores de sintaxis y sin claves secretas.
const assert = require('assert'), fs = require('fs'), path = require('path'), cp = require('child_process');
const RAIZ = path.join(__dirname, '..');
const leer = p => fs.readFileSync(path.join(RAIZ, p), 'utf8');
let ok = 0, mal = 0;
const t = (n, f) => { try { f(); ok++; console.log('  ok   ' + n) } catch (e) { mal++; console.log('  FALLA ' + n + '\n       ' + e.message) } };
const local = u => !/^(https?:)?\/\//.test(u);
const limpia = u => u.replace(/\?.*$/, '');
const idx = leer('index.html');
const scripts = [...idx.matchAll(/<script[^>]*\ssrc="([^"]+)"/g)].map(m => m[1]).filter(local).map(limpia);
const estilos = [...idx.matchAll(/<link[^>]*\shref="([^"]+)"[^>]*>/g)].filter(m => /rel="stylesheet"/.test(m[0])).map(m => m[1]).filter(local).map(limpia);
const listar = (dir, ext) => fs.readdirSync(path.join(RAIZ, dir), { recursive: true }).filter(f => f.endsWith(ext)).map(f => (dir + '/' + f).replace(/\\/g, '/'));

t('index.html: cada script y hoja de estilos local existe', () => { [...scripts, ...estilos].forEach(f => assert.ok(fs.existsSync(path.join(RAIZ, f)), 'falta ' + f)); assert.ok(scripts.length >= 17 && estilos.length === 1) });
t('orden de carga: estado.js primero y arranque.js al final (nube.js y personas_nube.js justo antes)', () => { assert.strictEqual(scripts[0], 'js/nucleo/estado.js'); assert.strictEqual(scripts[scripts.length - 1], 'js/arranque.js'); assert.strictEqual(scripts[scripts.length - 2], 'js/nucleo/personas_nube.js'); assert.strictEqual(scripts[scripts.length - 3], 'js/nucleo/nube.js') });
t('las librerías externas (jsPDF y Supabase) se cargan antes que el código propio', () => { const i = idx.indexOf('jspdf'), j = idx.indexOf('supabase-js'), k = idx.indexOf('js/nucleo/estado.js'); assert.ok(i > 0 && j > 0 && i < k && j < k) });
t('no se carga dos veces el mismo archivo', () => assert.strictEqual(new Set(scripts).size, scripts.length));
t('todo .js de js/ está cargado por index.html (no hay archivos sueltos)', () => assert.deepStrictEqual(listar('js', '.js').filter(f => !scripts.includes(f)), []));
t('todo .css de css/ está enlazado en index.html', () => assert.deepStrictEqual(listar('css', '.css').filter(f => !estilos.includes(f)), []));
t('en la raíz solo están index.html y los documentos de proyecto', () => {
  const permitidos = ['index.html', 'README.md', 'CLAUDE.md', '.gitignore'];
  const raiz = fs.readdirSync(RAIZ, { withFileTypes: true }).filter(e => e.isFile()).map(e => e.name);
  assert.deepStrictEqual(raiz.filter(f => !permitidos.includes(f)), []); assert.ok(raiz.includes('index.html')) });
t('sintaxis: todos los .js pasan node --check', () => { listar('js', '.js').concat(listar('tests', '.js')).forEach(f => cp.execFileSync(process.execPath, ['--check', path.join(RAIZ, f)], { stdio: 'pipe' })) });
t('cada onclick de index.html y de los .js llama a una función que existe', () => {
  const codigo = listar('js', '.js').map(leer).join('\n');
  const usados = new Set(); [idx, codigo].forEach(s => { for (const m of s.matchAll(/onclick=\\?"\s*([A-Za-z_$][\w$]*)\s*\(/g)) usados.add(m[1]) });
  const falta = [...usados].filter(n => !new RegExp('function\\s+' + n + '\\b|(?:const|let|var)\\s+' + n + '\\s*=').test(codigo));
  assert.ok(usados.size > 15); assert.deepStrictEqual(falta, []) });
t('sin claves secretas en el código (service_role, sb_secret_)', () => { listar('js', '.js').concat(['index.html']).forEach(f => assert.ok(!/service_role|sb_secret_/.test(leer(f)), 'posible clave secreta en ' + f)) });
console.log(`\n${ok} ok, ${mal} fallas`); process.exit(mal ? 1 : 0);
