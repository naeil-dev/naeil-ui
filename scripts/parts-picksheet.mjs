// Builds the one-file pick sheet from the captures that parts-check.mjs left behind.
//   node scripts/parts-picksheet.mjs --shots <parts-check --out dir> --to <file.html>
// Names, groups and order come from inventory.json; "when to use" and 예시 flags from parts-picksheet.json.
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { parseArgs } from 'node:util';

// Next already brings sharp; asking through it avoids a dependency of our own.
const sharp = createRequire(createRequire(import.meta.url).resolve('next/package.json'))('sharp');
const { values: { shots, to } } = parseArgs({ options: { shots: { type: 'string' }, to: { type: 'string' } } });
assert.ok(shots && to, 'usage: --shots <dir> --to <file.html>');
const inventory = JSON.parse(readFileSync('src/app/[locale]/(content)/projects/parts/inventory.json', 'utf8'));
const { when, example } = JSON.parse(readFileSync('scripts/parts-picksheet.json', 'utf8'));

const picture = async (file, width) => {
  const { data, info } = await sharp(file).resize({ width, withoutEnlargement: true }).avif({ quality: 58, effort: 3 }).toBuffer({ resolveWithObject: true });
  return { src: `data:image/avif;base64,${data.toString('base64')}`, width: info.width, height: info.height };
};
const items = [];
for (const group of inventory.groups) {
  const files = readdirSync(join(shots, group.slug)).filter(name => name.endsWith('.png')).sort();
  for (const stem of new Set(files.map(name => name.replace(/-(1440|390)-(light|dark)\.png$/, '')))) {
    const label = stem.slice(0, stem.indexOf('-')).replace(/^0+/, '');
    const part = inventory.parts[parseInt(label) - 1];
    assert.equal(part.group, group.slug, stem);
    assert.ok(when[label], `no "when" line for ${label}`);
    items.push({ group: group.slug, label, stem, name: part.name + (label.endsWith('b') ? ' (다른 배치)' : '') });
  }
}
assert.deepEqual(items.map(item => item.label).sort(), Object.keys(when).sort());
assert.ok(example.every(label => when[label]));

const queue = [...items];
await Promise.all([1, 2, 3].map(async () => {
  for (let item; (item = queue.shift());) for (const [key, screen, width] of [['wide', 1440, 1280], ['phone', 390, 390]]) {
    const at = theme => join(shots, item.group, `${item.stem}-${screen}-${theme}.png`);
    item[key] = [await picture(at('light'), width), await picture(at('dark'), width)];
  }
}));

const safe = text => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const shot = (item, key, words) => {
  const [light, dark] = item[key];
  return `<button type="button" class="${key}" aria-label="${safe(`${item.label}번 ${words} 크게 보기`)}"><img loading="lazy" alt="" width="${light.width}" height="${light.height}" src="${light.src}" data-other="${dark.src}"></button>`;
};
const card = item => `<article id="p${item.label}" data-label="${item.label}">
<label><input type="checkbox"><b>${item.label}</b><span><strong>${safe(item.name)}${example.includes(item.label) ? '<i>예시</i>' : ''}</strong><small>${safe(when[item.label])}</small></span><em aria-hidden="true"></em></label>
<div>${shot(item, 'wide', '컴퓨터 화면')}${shot(item, 'phone', '휴대폰 화면')}</div></article>`;

const html = `<!doctype html><html lang="ko"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>제품 페이지 부품 고르기</title>
<style>
:root{color-scheme:light;--bg:#eceef2;--card:#fff;--ink:#17191e;--soft:#565b68;--line:#c9cdd6;--pick:#1d4fd8;--on:#fff}
.dark{color-scheme:dark;--bg:#0c0d10;--card:#1a1c22;--ink:#f3f4f7;--soft:#a9aebb;--line:#3a3e4a;--pick:#8fb0ff;--on:#0c1530}
*{box-sizing:border-box;margin:0}html{scroll-padding-top:116px;scroll-behavior:smooth}
body{background:var(--bg);color:var(--ink);font:17px/1.6 Pretendard,-apple-system,"Apple SD Gothic Neo","Noto Sans KR",sans-serif;word-break:keep-all;padding-bottom:140px}
button{font:inherit;color:inherit;cursor:pointer;border:0;background:none}:focus-visible{outline:3px solid var(--pick);outline-offset:3px}
header,main{max-width:1480px;margin:auto;padding-inline:clamp(16px,2.4vw,36px)}header{padding-block:40px 20px}h1{font-size:clamp(28px,3vw,42px);line-height:1.25;letter-spacing:-.03em}header p{max-width:44em;margin-top:10px;color:var(--soft)}
nav{position:sticky;top:0;z-index:2;background:var(--bg);border-bottom:1px solid var(--line)}nav>div{display:flex;align-items:center;gap:12px;max-width:1480px;margin:auto;padding:10px clamp(16px,2.4vw,36px)}
nav ul{display:flex;flex:1;gap:4px;overflow-x:auto;padding:4px;list-style:none}nav a{display:block;padding:9px 13px;border-radius:10px;white-space:nowrap;color:inherit;text-decoration:none;font-size:15px}nav a:hover{background:var(--card)}
#theme{flex:none;min-height:44px;padding:0 18px;border-radius:22px;background:var(--card);box-shadow:inset 0 0 0 1px var(--line);font-weight:600}
h2{margin:64px 0 20px;font-size:clamp(24px,2.3vw,34px);letter-spacing:-.03em}
article{margin-bottom:28px;border-radius:20px;background:var(--card);box-shadow:0 0 0 1px var(--line);overflow:hidden}article:has(:checked){box-shadow:0 0 0 4px var(--pick)}
label{display:flex;align-items:center;gap:18px;padding:18px 22px;cursor:pointer}label input{position:absolute;opacity:0}label:has(:focus-visible){outline:3px solid var(--pick);outline-offset:-5px;border-radius:20px}
label b{flex:none;min-width:1.9em;font-size:34px;line-height:1;letter-spacing:-.04em;font-variant-numeric:tabular-nums}label span{flex:1}strong{display:block;font-size:20px;line-height:1.4}small{display:block;font-size:16px;color:var(--soft)}
label i{display:inline-block;margin-left:10px;padding:2px 10px;border-radius:8px;background:#ffd666;color:#3d2a00;font:700 14px/1.6 inherit;font-style:normal;font-size:14px;vertical-align:2px}
em{flex:none;padding:0 18px;display:grid;place-items:center;min-width:104px;height:46px;border-radius:23px;box-shadow:inset 0 0 0 2px var(--line);font-style:normal;font-weight:700}em::before{content:"고르기"}:checked~em{background:var(--pick);box-shadow:none;color:var(--on)}:checked~em::before{content:attr(data-order) "골랐어요"}
article>div{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,.262fr);gap:18px;align-items:start;padding:0 22px 22px}
article button{padding:0;position:relative;display:block;width:100%;max-height:820px;overflow:hidden;border-radius:10px;box-shadow:0 0 0 1px var(--line);cursor:zoom-in}img{display:block;width:100%;height:auto}
article button.cut::after{content:"눌러서 끝까지 보기";position:absolute;inset:auto 0 0;padding:44px 8px 12px;background:linear-gradient(transparent,var(--card) 65%);font-size:15px;font-weight:600;text-align:center}
footer{position:fixed;inset:auto 0 0;z-index:3;display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:10px 14px;padding:14px 18px calc(14px + env(safe-area-inset-bottom));background:var(--card);border-top:1px solid var(--line);box-shadow:0 -12px 32px rgb(0 0 0/.14)}
#chosen{flex:0 1 auto;max-height:72px;overflow:auto;font-size:20px;font-weight:700}footer button{min-height:46px;padding:0 20px;border-radius:23px;font-weight:700;box-shadow:inset 0 0 0 2px var(--line)}#copy{background:var(--pick);color:var(--on);box-shadow:none}footer button:disabled{opacity:.4;cursor:default}
dialog{width:100vw;height:100dvh;max-width:none;max-height:none;padding:0;border:0;background:var(--bg);color:var(--ink);overflow:auto}dialog img{margin:0 auto 40px}dialog form{position:sticky;top:0;left:0;z-index:1;display:flex;justify-content:space-between;align-items:center;gap:16px;width:100vw;padding:10px 18px;background:var(--card);border-bottom:1px solid var(--line);font-weight:700}dialog form button{flex:none;min-height:44px;padding:0 20px;border-radius:22px;background:var(--pick);color:var(--on)}
dialog[data-kind=wide] img{width:max(100%,1000px);max-width:1440px}dialog[data-kind=phone] img{width:min(100%,430px)}
@media(max-width:700px){html{scroll-padding-top:76px}label{flex-wrap:wrap;gap:8px 14px;padding:16px}label b{font-size:30px}strong{font-size:18px}em{width:100%}article>div{grid-template-columns:minmax(0,1fr) minmax(0,.42fr);gap:10px;padding:0 12px 14px}article button{max-height:420px}article button.cut::after{content:"더 보기"}#chosen{width:100%;text-align:center;font-size:18px}h2{margin-top:44px}}
@media(prefers-reduced-motion:reduce){html{scroll-behavior:auto}}
</style>
<body><header><h1>제품 페이지 부품 고르기</h1><p>마음에 드는 부품을 누르면 골라져요. 그림을 누르면 크게 보여요. 아래에서 번호를 복사해 보내 주세요.</p><p>글은 모두 초안이에요. 고른 부품만 글을 다듬어요. <b>예시</b> 표시는 지어낸 내용이 들어 있다는 뜻이에요. 표시가 없어도 자동차 부품 이야기는 가상 회사의 사례예요.</p></header>
<nav aria-label="묶음"><div><ul>${inventory.groups.map(g => `<li><a href="#${g.slug}">${safe(g.name)}</a></li>`).join('')}</ul><button type="button" id="theme" aria-pressed="false">어둡게</button></div></nav>
<main>${inventory.groups.map(g => `<section id="${g.slug}"><h2>${safe(g.name)}</h2>${items.filter(item => item.group === g.slug).map(card).join('')}</section>`).join('')}</main>
<footer><p id="chosen" aria-live="polite"></p><button type="button" id="copy">번호 복사</button><button type="button" id="clear">모두 지우기</button></footer>
<dialog aria-label="크게 보기"><form method="dialog"><span></span><button>닫기</button></form><img alt=""></dialog>
<script>
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)],key='naeil-parts-pick';
const load=k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}},save=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
let picked=(load(key)||[]).filter(l=>document.getElementById('p'+l));
function draw(){for(const a of all('article')){const i=picked.indexOf(a.dataset.label);a.querySelector('input').checked=i>=0;a.querySelector('em').dataset.order=i>=0?i+1+'번째로 ':''}
$('#chosen').textContent=picked.length?picked.length+'개: '+picked.join(', '):'아직 고른 부품이 없어요';$('#copy').disabled=$('#clear').disabled=!picked.length;save(key,picked)}
addEventListener('change',e=>{const l=e.target.closest('article')?.dataset.label;if(!l)return;picked=e.target.checked?[...picked,l]:picked.filter(x=>x!==l);draw()});
$('#clear').onclick=()=>{picked=[];draw()};
$('#copy').onclick=async e=>{const text=picked.join(', '),b=e.currentTarget;let ok=true;try{await navigator.clipboard.writeText(text)}catch{const t=document.createElement('textarea');t.value=text;document.body.append(t);t.select();ok=document.execCommand('copy');t.remove()}b.textContent=ok?'복사했어요':'복사하지 못했어요';setTimeout(()=>b.textContent='번호 복사',1600)};
let dark=false;function theme(){dark=!dark;document.documentElement.classList.toggle('dark',dark);for(const i of all('article img'))[i.src,i.dataset.other]=[i.dataset.other,i.src];$('#theme').textContent=dark?'밝게':'어둡게';$('#theme').setAttribute('aria-pressed',dark);save(key+'-dark',dark)}
$('#theme').onclick=theme;if(load(key+'-dark'))theme();
for(const b of all('article button'))b.onclick=()=>{const d=$('dialog');d.dataset.kind=b.className.split(' ')[0];d.querySelector('span').textContent=b.closest('article').dataset.label+'번 '+b.closest('article').querySelector('strong').firstChild.textContent;const i=d.querySelector('img');i.src=b.firstChild.src;i.alt=b.getAttribute('aria-label');d.showModal();d.scrollTo(0,0)};
const cut=()=>{for(const b of all('article button'))b.classList.toggle('cut',b.firstChild.offsetHeight>b.clientHeight+4)};addEventListener('resize',cut);cut();draw();
</script></body></html>`;
writeFileSync(to, html);
console.log(`${items.length} items, ${(Buffer.byteLength(html) / 1e6).toFixed(1)} MB, ${to}`);
