#!/usr/bin/env node
/* Sürüm artırıcı: sw.js içindeki N'yi bir artırır (ya da verilen sayıya ayarlar) ve
 * index.html'deki yerel betik adreslerine ?v=N yazar. Her yayından önce çalıştır:
 *   node tools/surum.js        → N+1
 *   node tools/surum.js 120    → N=120 */
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const swP = path.join(root, 'sw.js'), htP = path.join(root, 'index.html');
let sw = fs.readFileSync(swP, 'utf8');
const m = sw.match(/const N = (\d+);/);
if (!m) { console.error('sw.js içinde "const N = ..;" bulunamadı'); process.exit(1); }
const n = process.argv[2] ? parseInt(process.argv[2], 10) : parseInt(m[1], 10) + 1;
if (!Number.isInteger(n) || n < 1) { console.error('Geçersiz sürüm'); process.exit(1); }
sw = sw.replace(/const N = \d+;/, 'const N = ' + n + ';');
let ht = fs.readFileSync(htP, 'utf8'), k = 0;
ht = ht.replace(/(<script defer src=")([^"?]+)(\?v=\d+)?(">)/g, (_, a, f, _v, d) => { k++; return a + f + '?v=' + n + d; });
fs.writeFileSync(swP, sw); fs.writeFileSync(htP, ht);
console.log('Sürüm', n, '— index.html içinde', k, 'betik adresi güncellendi');
