/* Сборка сайта: node tools/build.mjs
   Правим dev.html и файлы в css и js. Скрипт склеивает их в css/site.css и js/site.js и пишет index.html.
   Так телефону нужно 2 файла вместо 100. config.js остаётся отдельным, его можно менять без сборки. */
import fs from 'node:fs';import path from 'node:path';import{fileURLToPath}from'node:url';
const R=path.join(path.dirname(fileURLToPath(import.meta.url)),'..')+'/',rd=f=>fs.readFileSync(R+f,'utf8');
let h=rd('dev.html');const v=/js\/app\.js\?v=(\d+)/.exec(h)[1],css=[],js=[];
const head=h.indexOf('<div id="toast"');if(head<0)throw Error('в dev.html нет блока toast');
h=h.replace(/<link rel="stylesheet" href="(css\/[^"?]+)\?v=\d+">\n?/g,(_,f)=>{css.push(f);return css.length===1?'<!--css-->':''});
const a=h.indexOf('<div id="toast"');let top=h.slice(0,a),end=h.slice(a);
end=end.replace(/<script src="(js\/[^"?]+)\?v=\d+"><\/script>\n?/g,(_,f)=>{js.push(f);return js.length===1?'<!--js-->':''});
top=top.replace('<!--css-->',`<link rel="stylesheet" href="css/site.css?v=${v}">\n`);end=end.replace('<!--js-->',`<script src="js/site.js?v=${v}"></script>\n`);
const strict=/^\s*(?:\/\*[\s\S]*?\*\/\s*)*'use strict'/;if(strict.test(rd(js[0])))throw Error('первый файл не должен начинаться с use strict');
fs.writeFileSync(R+'css/site.css','/* Собрано из файлов css. Правь их, а не этот файл: tools/build.mjs */\n'+css.map(f=>rd(f).trim()).join('\n')+'\n');
fs.writeFileSync(R+'js/site.js','/* Собрано из файлов js. Правь их, а не этот файл: tools/build.mjs */\n'+js.map(f=>rd(f).trim()).join('\n;\n')+'\n');
fs.writeFileSync(R+'index.html',(top+end).replace('<!DOCTYPE html>','<!DOCTYPE html>\n<!-- Собрано из dev.html: node tools/build.mjs -->'));
console.log(`v${v}: ${css.length} css, ${js.length} js`);
