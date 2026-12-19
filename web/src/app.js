/* Ardoise — jeu web (ex Pompon TV, prototype V1)
   Écrit en JS moderne puis compilé en ES5 (Safari 9) par build.js. */
(function () {
'use strict';

/* ================= couleurs Lueur ================= */
const A = {ink:'#ffe9d6', fg:'#ece8f2', peach:'#ffb38a', mint:'#8fe3cf', lilac:'#b9a6ff', butter:'#ffe08a', pink:'#ff9cb0',
  card:'#17131c', card2:'#221d29', line:'#2b2533', dim:'#6f6878', muted:'#9a94a6', gold:'#ffd36a', blue:'#8fb0ff'};

/* ================= dégradés (volume) ================= */
const hex2 = h => [parseInt(h.substr(1,2),16),parseInt(h.substr(3,2),16),parseInt(h.substr(5,2),16)];
const mix = (h,t,k) => { const a=hex2(h), b=hex2(t); return '#'+a.map((v,i)=>{ const x=Math.round(v+(b[i]-v)*k).toString(16); return x.length<2?'0'+x:x; }).join(''); };
const PALETTE = [A.ink,A.fg,A.peach,A.mint,A.lilac,A.butter,A.pink,A.gold,A.blue,A.dim,'#5a6fa8','#46598c','#f6f1ea','#ffb347','#ff8a7a','#fff1e6',
  '#ff8a4c','#e0733a','#b9825a','#8e5f3e','#d4a47c','#ff9cc8','#ffc4dd','#e0457f','#9c6b50','#f3e3cc','#f2b544','#7d5440','#e0b07a','#e89870','#2a1712','#c98a5e',
  '#a9aec4','#868ba4','#ebe7f1','#3d3848','#5b5468'];
const GR = {};
let defs = '';
PALETTE.forEach(c => { const k=c.substr(1);
  const st = `<stop offset="0" stop-color="${mix(c,'#ffffff',.38)}"/><stop offset=".5" stop-color="${c}"/><stop offset="1" stop-color="${mix(c,'#000000',.32)}"/>`;
  defs += `<radialGradient id="o${k}" cx=".36" cy=".3" r=".85">${st}</radialGradient>`;
  defs += `<radialGradient id="i${k}" gradientUnits="userSpaceOnUse" cx="13" cy="11" r="36">${st}</radialGradient>`;
  GR[c] = 1; });
defs += `<radialGradient id="shadow"><stop offset="0" stop-color="#000" stop-opacity=".7"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>`;
defs += `<radialGradient id="moonglow"><stop offset="0" stop-color="${A.lilac}" stop-opacity=".45"/><stop offset="1" stop-color="${A.lilac}" stop-opacity="0"/></radialGradient>`;
defs += `<radialGradient id="warm"><stop offset="0" stop-color="${A.butter}" stop-opacity=".35"/><stop offset="1" stop-color="${A.butter}" stop-opacity="0"/></radialGradient>`;
defs += `<linearGradient id="wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1a1426"/><stop offset="1" stop-color="#0b0910"/></linearGradient>`;
defs += `<linearGradient id="floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#231a24"/><stop offset="1" stop-color="#0d0a0f"/></linearGradient>`;
defs += `<linearGradient id="beam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${A.lilac}" stop-opacity=".16"/><stop offset="1" stop-color="${A.lilac}" stop-opacity="0"/></linearGradient>`;
defs += `<radialGradient id="rug" cx=".5" cy=".4" r=".6"><stop offset="0" stop-color="#4a2c3a"/><stop offset="1" stop-color="#25161f"/></radialGradient>`;
defs += `<radialGradient id="sky" cx=".7" cy=".25" r=".9"><stop offset="0" stop-color="#2a2150"/><stop offset="1" stop-color="#0b0818"/></radialGradient>`;
(function(){ const d=document.createElement('div'); d.style.cssText='position:absolute;width:0;height:0;overflow:hidden';
  d.innerHTML=`<svg xmlns="http://www.w3.org/2000/svg" width="0" height="0"><defs>${defs}</defs></svg>`; document.body.insertBefore(d, document.body.firstChild); })();
const F = c => GR[c] ? `url(#o${c.substr(1)})` : c;   // remplissage en volume (forme)
const FI = c => GR[c] ? `url(#i${c.substr(1)})` : c;  // remplissage en volume (icône 40 px)

/* ================= primitives SVG ================= */
const g = (x,y,s,inner) => `<g transform="translate(${x} ${y}) scale(${s})">${inner}</g>`;
const blk = 'fill="#000" fill-opacity=".38"';
const range = n => { const a=[]; for(let i=0;i<n;i++) a.push(i); return a; };
const shine = (x,y,rx,ry,rot,op) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#fff" opacity="${op||.3}" transform="rotate(${rot||-25} ${x} ${y})"/>`;
const ICON = {
  read:c=>`<path d="M2 11 Q11 5 20 10 Q29 5 38 11 V35 Q29 30 20 35 Q11 30 2 35Z" fill="${c}"/><path d="M20 11 V34" stroke="#000" stroke-opacity=".38" stroke-width="2.5" stroke-linecap="round"/>`,
  abacus:c=>{ const o=c.replace('url(#i','url(#o'); return `<rect x="2.5" y="2" width="6.5" height="36" rx="3.2" fill="${o}"/><rect x="31" y="2" width="6.5" height="36" rx="3.2" fill="${o}"/><rect x="8" y="9" width="24" height="2.6" fill="${c}"/><rect x="8" y="19" width="24" height="2.6" fill="${c}"/><rect x="8" y="29" width="24" height="2.6" fill="${c}"/>${[[13.6,10.3],[22.4,10.3],[17.6,20.3],[26.4,20.3],[13.6,30.3],[22.4,30.3]].map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="4.2" fill="${o}"/>`).join('')}`; },
  bag:c=>`<path d="M14 12 V9 Q14 3 20 3 Q26 3 26 9 V12" stroke="${c}" stroke-width="4" fill="none"/><path d="M5 18 Q5 10 13 10 H27 Q35 10 35 18 V32 Q35 37 30 37 H10 Q5 37 5 32Z" fill="${c}"/><rect x="11" y="24" width="18" height="10" rx="3" ${blk}/><path d="M5 19 Q20 25 35 19" stroke="#000" stroke-opacity=".38" stroke-width="2.5" fill="none"/>`,
  calc:c=>`<path fill-rule="evenodd" fill="${c}" d="M9 4 H31 Q36 4 36 9 V31 Q36 36 31 36 H9 Q4 36 4 31 V9 Q4 4 9 4Z M10 13 H14 V9 H17 V13 H21 V16 H17 V20 H14 V16 H10Z M23 13 H31 V16 H23Z M10 26 H21 V29 H10Z M23 23.5 H31 V26.5 H23Z M23 29 H31 V32 H23Z"/>`,
  apple:c=>`<circle cx="14" cy="24" r="11" fill="${c}"/><circle cx="26" cy="24" r="11" fill="${c}"/><path d="M20 14 Q21 7 26 4" stroke="#7d5440" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M22 10 Q30 4 34 9 Q28 14 22 10Z" fill="${FI(A.mint)}"/>${shine(11,19,4,2.5)}`,
  heart:c=>`<path d="M20 35 C6 26 2 19 2 13 C2 7 7 3 11 3 C15 3 18 6 20 9 C22 6 25 3 29 3 C33 3 38 7 38 13 C38 19 34 26 20 35Z" fill="${c}"/>${shine(10,10,4,2.5)}`,
  ball:c=>`<circle cx="20" cy="20" r="16" fill="${c}"/><path d="M6 14 Q20 22 34 14 M8 28 Q20 20 32 28" stroke="#000" stroke-opacity=".3" stroke-width="3" fill="none"/>${shine(13,11,5,3)}`,
  moon:c=>`<path d="M26 4 A17 17 0 1 0 36 28 A14 14 0 1 1 26 4Z" fill="${c}"/>`,
  sun:c=>`<circle cx="20" cy="20" r="9" fill="${c}"/>${range(8).map(i=>{const a=i*Math.PI/4;return `<line x1="${(20+Math.cos(a)*13).toFixed(1)}" y1="${(20+Math.sin(a)*13).toFixed(1)}" x2="${(20+Math.cos(a)*18).toFixed(1)}" y2="${(20+Math.sin(a)*18).toFixed(1)}" stroke="${c}" stroke-width="3.5" stroke-linecap="round"/>`}).join('')}${shine(17,17,3,2)}`,
  bell:c=>`<path d="M20 5 C13 5 9 10 9 17 V25 L5 30 H35 L31 25 V17 C31 10 27 5 20 5Z" fill="${c}"/><circle cx="20" cy="34" r="3.5" fill="${c}"/>${shine(14,13,3,5,10)}`,
  book:c=>`<path d="M3 9 Q12 4 20 10 Q28 4 37 9 V33 Q28 28 20 34 Q12 28 3 33Z" fill="${c}"/><path d="M20 10 V34" stroke="#000" stroke-opacity=".4" stroke-width="2.5"/>`,
  school:c=>`<path d="M5 18 L20 6 L35 18 V35 H5Z" fill="${c}"/><rect x="15" y="23" width="10" height="12" rx="2" ${blk}/><circle cx="20" cy="15" r="3" ${blk}/>`,
  star:c=>{const p=[];for(let i=0;i<10;i++){const r=i%2?7.5:18,a=Math.PI/5*i-Math.PI/2;p.push((20+r*Math.cos(a)).toFixed(1)+','+(21+r*Math.sin(a)).toFixed(1))}return `<polygon points="${p.join(' ')}" fill="${c}" stroke="${c}" stroke-width="2" stroke-linejoin="round"/>`},
  fish:c=>`<path d="M3 20 Q16 6 30 20 Q16 34 3 20Z" fill="${c}"/><path d="M28 20 L38 11 V29Z" fill="${c}"/><circle cx="11" cy="18" r="2.4" fill="#000"/>${shine(16,15,5,2,-10)}`,
  cake:c=>`<rect x="6" y="18" width="28" height="16" rx="4" fill="${c}"/><path d="M6 24 Q13 28 20 24 Q27 28 34 24" stroke="#fff" stroke-opacity=".6" stroke-width="3" fill="none"/><rect x="18" y="9" width="4" height="9" rx="2" fill="${FI(A.pink)}"/><path d="M20 2 Q24 6 20 8 Q16 6 20 2Z" fill="${FI(A.butter)}"/>`,
  bowl:c=>`<path d="M4 18 H36 Q34 34 20 34 Q6 34 4 18Z" fill="${c}"/><path d="M14 13 Q12 9 14 5 M22 13 Q20 9 22 5" stroke="${A.fg}" stroke-opacity=".6" stroke-width="2.5" fill="none" stroke-linecap="round"/>`,
  pencil:c=>`<path d="M8 32 L10 24 L28 6 L34 12 L16 30Z" fill="${c}"/><path d="M8 32 L10 24 L16 30Z" fill="${FI(A.ink)}"/>`,
  gift:c=>`<rect x="5" y="16" width="30" height="20" rx="3" fill="${c}"/><rect x="3" y="11" width="34" height="7" rx="2" fill="${c}"/><rect x="18" y="11" width="4" height="25" fill="${FI(A.butter)}"/><path d="M20 11 Q12 2 9 8 Q10 12 20 11 Q28 2 31 8 Q30 12 20 11Z" fill="${FI(A.butter)}"/>`,
  mic:c=>`<rect x="13" y="3" width="14" height="22" rx="7" fill="${c}"/><path d="M8 19 Q8 31 20 31 Q32 31 32 19" stroke="${c}" stroke-width="3.5" fill="none" stroke-linecap="round"/><path d="M20 31 V37 M13 37 H27" stroke="${c}" stroke-width="3.5" stroke-linecap="round"/>${shine(17,9,2,4,0)}`,
  mail:c=>`<rect x="3" y="8" width="34" height="25" rx="5" fill="${c}"/><path d="M5 11 L20 23 L35 11" stroke="#000" stroke-opacity=".35" stroke-width="3" fill="none" stroke-linejoin="round"/>`,
  shirt:c=>`<path d="M13 5 L3 11 L8 20 L12 18 V35 H28 V18 L32 20 L37 11 L27 5 Q20 11 13 5Z" fill="${c}"/>`,
  lock:c=>`<rect x="7" y="17" width="26" height="20" rx="5" fill="${c}"/><path d="M13 17 V12 A7 7 0 0 1 27 12 V17" stroke="${c}" stroke-width="4" fill="none"/>`,
  speaker:c=>`<path d="M5 15 H13 L23 6 V34 L13 25 H5Z" fill="${c}" stroke="${c}" stroke-width="2" stroke-linejoin="round"/><path d="M28 13 Q33 20 28 27 M32 8 Q41 20 32 32" stroke="${c}" stroke-width="3" fill="none" stroke-linecap="round"/>`,
  check:c=>`<path d="M7 21 L16 30 L33 10" stroke="${c}" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
  back:c=>`<path d="M26 6 L12 20 L26 34" stroke="${c}" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
  next:c=>`<path d="M14 6 L28 20 L14 34" stroke="${c}" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
  album:c=>`<rect x="6" y="6" width="20" height="28" rx="4" fill="${c}" transform="rotate(-10 16 20)"/><rect x="14" y="6" width="20" height="28" rx="4" fill="${c}" stroke="#000" stroke-opacity=".4" stroke-width="2" transform="rotate(8 24 20)"/>`,
  donut:c=>`<path d="M20 4 A16 16 0 1 1 19.9 4Z M20 14 A6 6 0 1 0 20.1 14Z" fill="${c}" fill-rule="evenodd" opacity=".55"/><path d="M20 7 Q27 6 31 11 Q35 15 33 20 Q35 25 30 27 Q25 31 20 29 Q14 32 10 27 Q5 24 7 19 Q5 13 10 10 Q14 6 20 7Z M20 14 A6 6 0 1 0 20.1 14Z" fill="${c}" fill-rule="evenodd"/><path d="M13 12 l2 -1 M26 10 l2 1 M29 19 l1 2 M11 21 l-1 2 M22 26 l2 -1 M16 26 l-2 -1" stroke="#fff" stroke-width="2" stroke-linecap="round"/>`,
  cupcake:c=>`<path d="M8 21 H32 L28 37 H12Z" fill="${c}"/><path d="M15 23 L16.5 35 M20 23 V35 M25 23 L23.5 35" stroke="#000" stroke-opacity=".38" stroke-width="2" stroke-linecap="round"/><path d="M6 21 Q4 14 11 13 Q12 6 20 7 Q28 6 29 13 Q36 14 34 21Z" fill="${c}"/><path d="M8 18 Q20 22 32 18" stroke="#000" stroke-opacity=".38" stroke-width="2" fill="none" stroke-linecap="round"/><circle cx="21" cy="5" r="3.5" fill="${c}"/>`,
  chart:c=>`<rect x="4" y="22" width="8" height="14" rx="3" fill="${c}"/><rect x="16" y="13" width="8" height="23" rx="3" fill="${c}"/><rect x="28" y="4" width="8" height="32" rx="3" fill="${c}"/>`,
  flag:c=>`<circle cx="9" cy="35" r="3.2" fill="${c}"/><circle cx="18" cy="31" r="3.2" fill="${c}"/><rect x="25" y="4" width="5" height="33" rx="2.5" fill="${c}"/><path d="M30 5 L8 12 L30 20Z" fill="${c}"/>`,
  gear:c=>`<path fill-rule="evenodd" fill="${c}" d="M16.37 6.89 L17.00 2.05 L23.00 2.05 L23.63 6.89 L26.70 8.16 L30.57 5.18 L34.82 9.43 L31.84 13.30 L33.11 16.37 L37.95 17.00 L37.95 23.00 L33.11 23.63 L31.84 26.70 L34.82 30.57 L30.57 34.82 L26.70 31.84 L23.63 33.11 L23.00 37.95 L17.00 37.95 L16.37 33.11 L13.30 31.84 L9.43 34.82 L5.18 30.57 L8.16 26.70 L6.89 23.63 L2.05 23.00 L2.05 17.00 L6.89 16.37 L8.16 13.30 L5.18 9.43 L9.43 5.18 L13.30 8.16Z M20.00 13.80 A6.2 6.2 0 1 0 20.00 26.20 A6.2 6.2 0 1 0 20.00 13.80 Z" transform="translate(2 2) scale(.9)"/>`,
  tv:c=>`<rect x="3" y="6" width="34" height="22" rx="4" fill="${c}"/><rect x="13" y="31" width="14" height="4" rx="2" fill="${c}"/>`,
  sparkle:c=>`<path d="M20 2 Q22 16 36 20 Q22 24 20 38 Q18 24 4 20 Q18 16 20 2Z" fill="${c}"/><path d="M33 3 Q34 8 38 9 Q34 10 33 15 Q32 10 28 9 Q32 8 33 3Z" fill="${c}" opacity=".7"/>`,
  swap:c=>`<path d="M8 15 H30 L24 9 M32 25 H10 L16 31" stroke="${c}" stroke-width="4.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
};
const iconSvg = (n,c,flat) => `<svg viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg">${ICON[n](flat?c:FI(c))}</svg>`;
const icon = (n,x,y,size,c) => g(x,y,size/40,ICON[n](FI(c)));

/* ================= compagnons ================= */
const E = (x1,x2,y,m,r,col) => { r=r||5.2; col=col||'#1d1730'; return m==='happy'
  ? `<path d="M${x1-7} ${y+2} Q${x1} ${y-7} ${x1+7} ${y+2} M${x2-7} ${y+2} Q${x2} ${y-7} ${x2+7} ${y+2}" stroke="${col}" stroke-width="4.5" fill="none" stroke-linecap="round"/>`
  : m==='sleep'
  ? `<path d="M${x1-7} ${y-1} Q${x1} ${y+6} ${x1+7} ${y-1} M${x2-7} ${y-1} Q${x2} ${y+6} ${x2+7} ${y-1}" stroke="${col}" stroke-width="4" fill="none" stroke-linecap="round"/>`
  : m==='wow'
  ? `<circle cx="${x1}" cy="${y}" r="${r*1.3}" fill="${col}"/><circle cx="${x2}" cy="${y}" r="${r*1.3}" fill="${col}"/><circle cx="${x1+2}" cy="${y-3}" r="2.4" fill="#fff"/><circle cx="${x2+2}" cy="${y-3}" r="2.4" fill="#fff"/>`
  : `<ellipse cx="${x1}" cy="${y}" rx="${r}" ry="${r*1.18}" fill="${col}"/><ellipse cx="${x2}" cy="${y}" rx="${r}" ry="${r*1.18}" fill="${col}"/><circle cx="${x1+r*.35}" cy="${y-r*.45}" r="${r*.36}" fill="#fff"/><circle cx="${x2+r*.35}" cy="${y-r*.45}" r="${r*.36}" fill="#fff"/>`; };
const flip = d => `<g transform="translate(100 0) scale(-1 1)">${d}</g>`;
const has = (arr,x) => arr.indexOf(x) >= 0;
const cheeks = (y,dx) => `<ellipse cx="${50-dx}" cy="${y}" rx="6" ry="3.5" fill="#ff9cb0" opacity=".75"/><ellipse cx="${50+dx}" cy="${y}" rx="6" ry="3.5" fill="#ff9cb0" opacity=".75"/>`;

const COMP = {
  pingouin:{name:'Pompon', art:'Pompon le pingouin', main:'#5a6fa8', arm:'#46598c', belly:'#f6f1ea', feet:'#ffb347', eyes:[37,63,51],
    head:m=>`<circle cx="50" cy="48" r="40" fill="${F('#5a6fa8')}"/>
      <circle cx="37" cy="52" r="18" fill="${F('#f6f1ea')}"/><circle cx="63" cy="52" r="18" fill="${F('#f6f1ea')}"/><ellipse cx="50" cy="68" rx="24" ry="18" fill="${F('#f6f1ea')}"/>
      ${E(37,63,51,m)}${cheeks(66,24)}${m==='wow'?`<ellipse cx="50" cy="74" rx="5" ry="6" fill="#1d1730"/>`:''}<path d="M43 63 L57 63 L50 73Z" fill="${F('#ffb347')}"/>${shine(30,22,11,6)}`},
  renard:{name:'Roux', art:'Roux le renard', main:'#ff8a4c', arm:'#e0733a', belly:'#fff1e6', feet:'#2a1712', eyes:[36,64,52], tail:'#ff8a4c',
    head:m=>`<path d="M12 48 L23 4 L47 30Z" fill="${F('#ff8a4c')}"/><path d="M88 48 L77 4 L53 30Z" fill="${F('#ff8a4c')}"/><path d="M19 36 L24 14 L36 28Z M81 36 L76 14 L64 28Z" fill="#2a1712" opacity=".55"/>
      <path d="M7 50 Q50 12 93 50 Q90 76 50 93 Q10 76 7 50Z" fill="${F('#ff8a4c')}"/><path d="M17 62 Q34 55 50 66 Q66 55 83 62 Q73 85 50 93 Q27 85 17 62Z" fill="${F('#fff1e6')}"/>
      ${E(36,64,52,m,5.5,'#2a1712')}${cheeks(68,28)}<ellipse cx="50" cy="74" rx="6" ry="4.5" fill="#2a1712"/>${m==='wow'?`<ellipse cx="50" cy="84" rx="4" ry="5" fill="#2a1712"/>`:''}${shine(32,36,10,5)}`},
  capybara:{name:'Caramel', art:'Caramel le capybara', main:'#b9825a', arm:'#8e5f3e', belly:'#d4a47c', feet:'#8e5f3e', eyes:[32,68,47],
    head:m=>`<ellipse cx="22" cy="30" rx="9" ry="8" fill="${F('#8e5f3e')}"/><ellipse cx="78" cy="30" rx="9" ry="8" fill="${F('#8e5f3e')}"/><rect x="12" y="24" width="76" height="68" rx="32" fill="${F('#b9825a')}"/><rect x="24" y="56" width="52" height="34" rx="17" fill="${F('#d4a47c')}"/>
      ${E(32,68,47,m,4.6,'#2a1712')}${cheeks(58,30)}<ellipse cx="42" cy="66" rx="3.5" ry="2.6" fill="#4a2e1c"/><ellipse cx="58" cy="66" rx="3.5" ry="2.6" fill="#4a2e1c"/>${m==='wow'?`<ellipse cx="50" cy="80" rx="4" ry="5" fill="#4a2e1c"/>`:''}${shine(30,34,11,5)}`},
  axolotl:{name:'Lotti', art:'Lotti l’axolotl', main:'#ff9cc8', arm:'#e0457f', belly:'#ffc4dd', feet:'#ff9cc8', eyes:[30,70,50], tail:'#ff9cc8',
    head:m=>{ const gl=`<g stroke="#e0457f" stroke-width="7" stroke-linecap="round" fill="none"><path d="M16 40 Q4 30 6 16"/><path d="M12 54 Q0 50 -1 38"/><path d="M14 66 Q2 70 0 80"/></g>`;
      return `${gl}${flip(gl)}<ellipse cx="50" cy="54" rx="40" ry="32" fill="${F('#ff9cc8')}"/>${E(30,70,50,m,5.2,'#2a1712')}${cheeks(62,28)}
      ${m==='wow'?`<ellipse cx="50" cy="68" rx="5" ry="6" fill="#7a2048"/>`:`<path d="M42 66 Q50 73 58 66" stroke="#7a2048" stroke-width="3" fill="none" stroke-linecap="round"/>`}${shine(32,36,11,5)}`; }},
  chouette:{name:'Plume', art:'Plume la chouette', main:'#9c6b50', arm:'#7d5440', belly:'#f3e3cc', feet:'#f2b544', eyes:[33,67,51],
    head:m=>`<path d="M14 32 L18 4 L40 20Z" fill="${F('#9c6b50')}"/>${flip(`<path d="M14 32 L18 4 L40 20Z" fill="${F('#9c6b50')}"/>`)}<ellipse cx="50" cy="50" rx="42" ry="38" fill="${F('#9c6b50')}"/>
      <circle cx="33" cy="50" r="17" fill="${F('#f3e3cc')}"/><circle cx="67" cy="50" r="17" fill="${F('#f3e3cc')}"/>${E(33,67,51,m,7,'#1b1410')}<path d="M44 61 L56 61 L50 73Z" fill="${F('#f2b544')}"/>${m==='wow'?`<ellipse cx="50" cy="80" rx="4" ry="5" fill="#1b1410"/>`:''}${shine(30,22,11,5)}`},
  koala:{name:'Câlin', art:'Câlin le koala', main:'#a9aec4', arm:'#868ba4', belly:'#ebe7f1', feet:'#868ba4', eyes:[34,66,50],
    head:m=>{ const ear=`<circle cx="14" cy="32" r="21" fill="${F('#a9aec4')}"/><circle cx="15" cy="34" r="12" fill="${F('#ebe7f1')}"/><path d="M5 26 q4 -3 7 1 M6 36 q4 -3 7 1" stroke="#fff" stroke-opacity=".6" stroke-width="2.5" fill="none" stroke-linecap="round"/>`;
      return `${ear}${flip(ear)}<ellipse cx="50" cy="56" rx="38" ry="35" fill="${F('#a9aec4')}"/><ellipse cx="50" cy="80" rx="20" ry="11" fill="${F('#ebe7f1')}"/>
      ${E(34,66,50,m,5,'#1d1730')}${cheeks(66,28)}<ellipse cx="50" cy="64" rx="9.5" ry="12" fill="${F('#3d3848')}"/>${shine(47,58,3,5,-15,.45)}${m==='wow'?`<ellipse cx="50" cy="84" rx="4" ry="5" fill="#2a2433"/>`:`<path d="M44 80 Q50 85 56 80" stroke="#2a2433" stroke-width="2.6" fill="none" stroke-linecap="round"/>`}${shine(32,36,11,5)}`; }},
  panda:{name:'Bambou', art:'Bambou le panda', main:'#f6f1ea', arm:'#5b5468', belly:'#ffffff', feet:'#5b5468', eyes:[35,65,52],
    head:m=>{ const lid = (m==='happy'||m==='sleep') ? '#fff1e6' : '#15111d';
      return `<circle cx="18" cy="20" r="14" fill="${F('#5b5468')}"/><circle cx="82" cy="20" r="14" fill="${F('#5b5468')}"/><ellipse cx="50" cy="53" rx="42" ry="37" fill="${F('#f6f1ea')}"/>
      <ellipse cx="34" cy="53" rx="11" ry="15" transform="rotate(28 34 53)" fill="${F('#5b5468')}"/><ellipse cx="66" cy="53" rx="11" ry="15" transform="rotate(-28 66 53)" fill="${F('#5b5468')}"/>
      ${E(35,65,52,m,4.6,lid)}${cheeks(70,30)}<path d="M44 66 Q50 63 56 66 Q55 71 50 72 Q45 71 44 66Z" fill="${F('#3d3848')}"/>${m==='wow'?`<ellipse cx="50" cy="81" rx="4" ry="5" fill="#2a2433"/>`:`<path d="M44 76 Q47 79 50 76 Q53 79 56 76" stroke="#2a2433" stroke-width="2.4" fill="none" stroke-linecap="round"/>`}${shine(30,30,11,5)}`; }},
};
const COMP_IDS = ['pingouin','renard','capybara','axolotl','chouette','koala','panda'];

const accHead = (cid, acc, m) => { const e=COMP[cid].eyes; let o='';
  if (has(acc,'lunettes') && m!=='sleep') o += `<g stroke="${A.butter}" stroke-width="3.5" fill="none"><circle cx="${e[0]}" cy="${e[2]}" r="11"/><circle cx="${e[1]}" cy="${e[2]}" r="11"/><path d="M${e[0]+11} ${e[2]-1} H${e[1]-11}"/></g>`;
  if (has(acc,'soleil') && m!=='sleep') o += `<g fill="#2a1f3d" stroke="${A.butter}" stroke-width="3"><circle cx="${e[0]}" cy="${e[2]}" r="11"/><circle cx="${e[1]}" cy="${e[2]}" r="11"/><path d="M${e[0]+11} ${e[2]-1} H${e[1]-11}" fill="none"/></g><path d="M${e[0]-6} ${e[2]-5} l5 -2 M${e[1]-6} ${e[2]-5} l5 -2" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".6"/>`;
  if (has(acc,'masque') && m!=='sleep') o += MASK(e[0],e[1],e[2]);
  acc.forEach(a=>{ if (WEAR[a]) o += WEAR[a](); });
  return o; };
const headOf = (cid,m,acc) => COMP[cid].head(m||'open') + accHead(cid, acc||[], m);
const bodyOf = (cid,m,acc,pose,noHead) => {
  const c = COMP[cid]; acc = acc||[];
  const fl = pose==='up' ? `<path d="M24 92 Q2 74 8 58 Q20 74 30 88Z" fill="${F(c.arm)}"/>` : `<path d="M22 90 Q4 106 12 122 Q22 110 28 98Z" fill="${F(c.arm)}"/>`;
  const tail = c.tail ? (cid==='renard'
      ? `<path d="M72 118 Q112 112 104 74 Q96 92 74 100Z" fill="${F(c.tail)}"/><path d="M104 74 Q108 86 100 92 Q98 82 104 74Z" fill="#fff1e6"/>`
      : `<path d="M70 120 Q104 128 108 100 Q96 110 72 108Z" fill="${F(c.tail)}"/>`) : '';
  const owlFeathers = cid==='chouette' ? `<path d="M40 100 q4 4 8 0 M52 100 q4 4 8 0 M46 110 q4 4 8 0 M40 120 q4 4 8 0 M52 120 q4 4 8 0" stroke="#c98a5e" stroke-width="2.5" fill="none" stroke-linecap="round"/>` : '';
  const neck = (has(acc,'papillon')?NECK.papillon():'') + (has(acc,'collier')?NECK.collier():'') + (has(acc,'bandana')?NECK.bandana():'');
  const snk = has(acc,'baskets') ? `<ellipse cx="36" cy="129" rx="13" ry="7" fill="${F(A.blue)}"/><ellipse cx="64" cy="129" rx="13" ry="7" fill="${F(A.blue)}"/><path d="M24 133 H48 M52 133 H76" stroke="#fff" stroke-width="3" stroke-linecap="round"/><path d="M32 125 l6 3 M60 125 l6 3" stroke="#fff" stroke-width="2" stroke-linecap="round"/>` : '';
  const slip = has(acc,'pantoufles') ? `<ellipse cx="36" cy="129" rx="14" ry="7" fill="${F(A.pink)}"/><ellipse cx="64" cy="129" rx="14" ry="7" fill="${F(A.pink)}"/><circle cx="30" cy="125" r="4" fill="${F('#fff1e6')}"/><circle cx="58" cy="125" r="4" fill="${F('#fff1e6')}"/>` : '';
  const scarf = has(acc,'echarpe') ? `<rect x="22" y="80" width="56" height="13" rx="6.5" fill="${F(A.mint)}"/><rect x="58" y="86" width="12" height="26" rx="5" fill="${F(A.mint)}"/>` : '';
  return `${noHead?'':'<ellipse cx="50" cy="134" rx="40" ry="7" fill="url(#shadow)"/>'}${has(acc,'ailes')?WINGS:''}${has(acc,'jetpack')?JET:''}${has(acc,'cape')?CAPEB:''}${tail}${fl}${flip(fl)}
    <ellipse cx="50" cy="104" rx="32" ry="28" fill="${F(c.main)}"/><ellipse cx="50" cy="108" rx="21" ry="22" fill="${F(c.belly)}"/>${owlFeathers}
    <ellipse cx="38" cy="130" rx="10" ry="5" fill="${F(c.feet)}"/><ellipse cx="62" cy="130" rx="10" ry="5" fill="${F(c.feet)}"/>
    ${has(acc,'cape')?CAPEF:''}${has(acc,'bottes')?`<g transform="translate(17 104) scale(.66 .36)">${BOOTS()}</g>`:''}${slip}${snk}${scarf}${neck}${noHead?'':headOf(cid,m,acc)}`;
};
const PB = {x:-12,y:-16,w:124,h:154};
const compSvg = (cid,m,pose,acc) => `<svg viewBox="${PB.x} ${PB.y} ${PB.w} ${PB.h}" xmlns="http://www.w3.org/2000/svg">${bodyOf(cid,m,acc,pose)}</svg>`;
const zz = (x,y,c,op) => `<text x="${x}" y="${y}" font-family="Fredoka, sans-serif" font-weight="600" fill="${c}" opacity="${op}"><tspan font-size="40">z</tspan><tspan font-size="54" dx="8" dy="-30">z</tspan><tspan font-size="70" dx="8" dy="-40">z</tspan></text>`;

/* ================= cadeaux = cartes ================= */
/* emplacements des tenues : une seule tenue par emplacement */
const SLOT = {bonnet:'tete',casquette:'tete',chapeau:'tete',couronne:'tete',noeud:'oreille',fleur:'oreille',echarpe:'cou',lunettes:'yeux',cape:'dos',bottes:'pieds',toque:'tete',fleurscouronne:'tete',cowboy:'tete',soleil:'yeux',collier:'cou',papillon:'cou',pantoufles:'pieds',ailes:'dos',barrette:'oreille',bandana:'cou',baskets:'pieds',pirate:'tete',masque:'yeux',jetpack:'dos'};
const WEAR = {
  barrette:()=>`<rect x="60" y="18" width="26" height="6" rx="3" fill="${F(A.lilac)}" transform="rotate(-20 73 21)"/>${g(58,-4,.62,ICON.star(FI(A.butter)))}`,
  pirate:()=>`<path d="M8 32 Q50 -16 92 32 Q50 20 8 32Z" fill="${F('#3a3444')}"/><path d="M8 32 Q50 20 92 32" stroke="${A.gold}" stroke-width="3" fill="none"/><circle cx="50" cy="14" r="6" fill="#fff1e6"/><path d="M43 23 L57 29 M57 23 L43 29" stroke="#fff1e6" stroke-width="2.5" stroke-linecap="round"/>`,
  bonnet:()=>`<path d="M15 34 Q50 -8 85 34Z" fill="${F('#ff8a7a')}"/><rect x="12" y="26" width="76" height="13" rx="6.5" fill="${F('#fff1e6')}"/><circle cx="50" cy="4" r="8" fill="${F('#fff1e6')}"/>`,
  casquette:()=>`<path d="M18 34 Q50 -2 82 34Z" fill="${F(A.mint)}"/><path d="M48 30 Q80 24 100 36 Q80 42 48 36Z" fill="${F('#46598c')}"/><circle cx="50" cy="12" r="4" fill="${F('#46598c')}"/>`,
  chapeau:()=>`<path d="M28 30 L52 -34 L74 30Z" fill="${F(A.lilac)}"/><ellipse cx="50" cy="30" rx="36" ry="8" fill="${F('#46598c')}"/>${g(40,-10,.4,ICON.star(FI(A.butter)))}${g(55,6,.28,ICON.star(FI(A.butter)))}`,
  couronne:()=>`<g transform="translate(0 -6)"><path d="M26 30 L22 6 L37 18 L50 0 L63 18 L78 6 L74 30Z" fill="${F(A.gold)}"/><circle cx="50" cy="16" r="4" fill="${F(A.pink)}"/><circle cx="35" cy="23" r="3" fill="${F(A.mint)}"/><circle cx="65" cy="23" r="3" fill="${F(A.lilac)}"/></g>`,
  noeud:()=>`<g transform="translate(58 -2) scale(.42)">${BOW()}</g>`,
  fleur:()=>`<g transform="translate(2 2) scale(.36)">${FLOWER()}</g>`,
  toque:()=>`<rect x="27" y="22" width="46" height="16" rx="4" fill="${F('#fff1e6')}"/><circle cx="31" cy="15" r="13" fill="${F('#fff1e6')}"/><circle cx="50" cy="9" r="15" fill="${F('#fff1e6')}"/><circle cx="69" cy="15" r="13" fill="${F('#fff1e6')}"/><path d="M27 30 H73" stroke="#000" stroke-opacity=".12" stroke-width="3"/>`,
  fleurscouronne:()=>[[20,30,A.pink],[33,19,A.butter],[50,14,A.lilac],[67,19,A.peach],[80,30,A.pink]].map(f=>`<g>${range(5).map(i=>{const a=i*Math.PI*2/5;return `<circle cx="${(f[0]+Math.cos(a)*6.5).toFixed(1)}" cy="${(f[1]+Math.sin(a)*6.5).toFixed(1)}" r="5.5" fill="${F(f[2])}"/>`}).join('')}<circle cx="${f[0]}" cy="${f[1]}" r="4.5" fill="${F('#fff1e6')}"/></g>`).join('')+`<path d="M14 34 Q50 4 86 34" stroke="${A.mint}" stroke-width="4" fill="none" opacity=".7"/>`,
  cowboy:()=>`<path d="M31 30 Q29 4 50 8 Q71 4 69 30Z" fill="${F('#b0764a')}"/><path d="M31 25 H69" stroke="${A.butter}" stroke-width="5"/><ellipse cx="50" cy="32" rx="46" ry="9" fill="${F('#c98a5e')}"/>`,
};
const NECK = {
  bandana:()=>`<path d="M24 80 H76 L50 108Z" fill="${F('#ff8a7a')}"/>${[[40,86],[58,86],[50,97]].map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="2.6" fill="#fff1e6"/>`).join('')}`,
  papillon:()=>`<path d="M50 88 L33 79 V97Z M50 88 L67 79 V97Z" fill="${F(A.pink)}"/><circle cx="50" cy="88" r="5.5" fill="${F('#e0457f')}"/>`,
  collier:()=>range(9).map(i=>`<circle cx="${(25+i*6.25).toFixed(1)}" cy="${(84+11*Math.sin(Math.PI*i/8)).toFixed(1)}" r="4.2" fill="${F('#fff1e6')}" stroke="#d8c9e8" stroke-width="1"/>`).join(''),
};
const JET = `<rect x="6" y="72" width="20" height="44" rx="10" fill="${F('#c9c4d6')}"/><rect x="74" y="72" width="20" height="44" rx="10" fill="${F('#c9c4d6')}"/><path d="M6 84 Q16 62 26 84Z M74 84 Q84 62 94 84Z" fill="${F('#ff8a7a')}"/><path d="M10 116 L16 134 L22 116Z M78 116 L84 134 L90 116Z" fill="${F(A.butter)}"/><circle cx="16" cy="96" r="4" fill="${A.blue}"/><circle cx="84" cy="96" r="4" fill="${A.blue}"/>`;
const MASK = (x1,x2,y) => `<path fill-rule="evenodd" d="M${x1-17} ${y-9} Q${(x1+x2)/2} ${y-16} ${x2+17} ${y-9} Q${x2+19} ${y+10} ${x2+6} ${y+12} Q${(x1+x2)/2} ${y+4} ${x1-6} ${y+12} Q${x1-19} ${y+10} ${x1-17} ${y-9}Z M${x1-7} ${y} a7 6 0 1 0 14 0 a7 6 0 1 0 -14 0Z M${x2-7} ${y} a7 6 0 1 0 14 0 a7 6 0 1 0 -14 0Z" fill="${F('#ff6a7a')}"/>`;
const WINGS = `<path d="M34 96 Q-22 84 -6 18 Q30 34 42 80Z M66 96 Q122 84 106 18 Q70 34 58 80Z" fill="${F('#cfe7ff')}" opacity=".95"/><path d="M32 90 Q-6 78 4 34 Q26 46 38 80Z M68 90 Q106 78 96 34 Q74 46 62 80Z" fill="#fff" opacity=".45"/>`;
const BOW = () => `<path d="M50 40 L88 16 L88 64Z M50 40 L12 16 L12 64Z" fill="${F(A.pink)}"/><circle cx="50" cy="40" r="11" fill="${F('#e0457f')}"/>`;
const FLOWER = () => `${range(6).map(i=>{const a=i*Math.PI/3;return `<circle cx="${(50+Math.cos(a)*24).toFixed(1)}" cy="${(50+Math.sin(a)*24).toFixed(1)}" r="18" fill="${F(A.pink)}"/>`}).join('')}<circle cx="50" cy="50" r="15" fill="${F(A.butter)}"/>`;
const BOOTS = () => `<path d="M22 20 H44 V70 H56 Q62 70 62 78 V86 H22Z" fill="${F(A.butter)}"/><path d="M52 20 H74 V70 H86 Q92 70 92 78 V86 H52Z" fill="${F(A.butter)}" opacity=".9"/><path d="M22 30 H44 M52 30 H74" stroke="#000" stroke-opacity=".2" stroke-width="4"/>`;
const CAPEB = `<path d="M26 80 L-6 128 Q50 142 106 128 L74 80Z" fill="${F('#ff8a7a')}"/><path d="M26 80 L-6 128 Q8 132 22 134 L34 84Z" fill="#000" opacity=".12"/>`;
const CAPEF = `<path d="M24 82 Q50 98 76 82 L74 92 Q50 108 26 92Z" fill="${F('#ff8a7a')}"/><circle cx="50" cy="98" r="5.5" fill="${F(A.gold)}"/>`;
const CAPE = () => `<path d="M30 14 L8 92 Q50 100 92 92 L70 14Z" fill="${F('#ff8a7a')}"/><path d="M26 10 H74 Q74 24 50 24 Q26 24 26 10Z" fill="${F(A.gold)}"/>${g(38,40,.6,ICON.star(FI(A.butter)))}`;
const RAR = {
  commune:{label:'Commune', n:1},
  rare:{label:'Rare', n:2},
  epique:{label:'Épique', n:3},
  legendaire:{label:'Légendaire', n:4},
};
/* morceaux de déco animés dans la chambre (voir fxPart) ; la carte les dessine fixes */
const PLANTE_F = `<path d="M50 62 Q20 50 18 18 Q44 26 50 62Z M50 62 Q80 50 84 20 Q56 26 50 62Z M50 62 Q46 30 52 6 Q62 32 50 62Z" fill="${F(A.mint)}"/>`;
const PLANTE_P = `<path d="M28 60 H72 L66 98 H34Z" fill="${F(A.peach)}"/><rect x="24" y="56" width="52" height="10" rx="5" fill="${F('#e89870')}"/>`;
const KITE = () => `<path d="M50 4 L80 40 L50 76 L20 40Z" fill="${F(A.lilac)}"/><path d="M50 4 V76 M20 40 H80" stroke="#000" stroke-opacity=".3" stroke-width="3"/><path d="M50 76 Q38 84 50 90 Q62 96 46 102" stroke="${A.fg}" stroke-width="3" fill="none"/><path d="M44 84 l-8 -5 v10z M54 94 l8 -5 v10z" fill="${A.pink}"/>`;
const FLAME = () => `<path d="M44 66 Q50 82 56 66Z" fill="${F(A.butter)}"/>`;
const SNOWG = [[30,32],[46,24],[66,30],[70,50],[28,54],[58,40]];
const GIFTS = {
  /* ---- Miam : consommables ---- */
  poisson:{type:'miam',r:'commune',cat:'manger',art:'le poisson',name:'Poisson',verb:'Donner',line:"Miam ! Le poisson, c'est mon préféré !",
    svg:()=>g(6,6,2.2,ICON.fish(FI(A.peach)))},
  gateau:{type:'miam',r:'commune',cat:'manger',art:'le gâteau',name:'Gâteau',verb:'Donner',line:'Miam, un gâteau ! Merci !',
    svg:()=>g(8,8,2.1,ICON.cake(FI(A.butter)))},
  pomme:{type:'miam',r:'commune',cat:'manger',art:'la pomme',name:'Pomme',verb:'Donner',line:'Crac ! Elle est toute croquante !',
    svg:()=>g(8,8,2.1,ICON.apple(FI(A.pink)))},
  biscuit:{type:'miam',r:'commune',cat:'manger',art:'le biscuit',name:'Biscuit',verb:'Donner',line:'Un biscuit aux pépites, miam miam !',
    svg:()=>`<circle cx="50" cy="52" r="38" fill="${F('#e0b07a')}"/>${[[36,38],[60,34],[48,56],[30,62],[66,62],[52,76]].map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="5" fill="#5a3a26"/>`).join('')}`},
  bulles:{type:'miam',r:'rare',cat:'jouer',art:'les bulles',name:'Bulles',verb:'Souffler',line:'Des bulles partout ! Attrape-les !',
    svg:()=>`<circle cx="38" cy="60" r="26" fill="${A.mint}" fill-opacity=".2" stroke="${A.mint}" stroke-width="4"/><circle cx="72" cy="30" r="17" fill="${A.lilac}" fill-opacity=".2" stroke="${A.lilac}" stroke-width="4"/><circle cx="76" cy="76" r="11" fill="${A.butter}" fill-opacity=".2" stroke="${A.butter}" stroke-width="4"/><path d="M26 48 Q30 42 37 41 M64 24 Q67 21 71 20" stroke="#fff" stroke-width="3.5" fill="none" stroke-linecap="round"/>`},
  glace:{type:'miam',r:'rare',cat:'manger',art:'la glace',name:'Glace',verb:'Donner',line:"Brrr, c'est froid… mais c'est trop bon !",
    svg:()=>`<path d="M33 50 L50 96 L67 50Z" fill="${F('#e0b07a')}"/><path d="M38 60 L62 60 M42 72 L58 72" stroke="#000" stroke-opacity=".25" stroke-width="3"/><circle cx="40" cy="44" r="16" fill="${F(A.pink)}"/><circle cx="60" cy="44" r="16" fill="${F(A.mint)}"/><circle cx="50" cy="28" r="15" fill="${F('#fff1e6')}"/>`},
  chocolat:{type:'miam',r:'rare',cat:'manger',art:'le chocolat chaud',name:'Chocolat chaud',verb:'Donner',line:'Un chocolat chaud, ça réchauffe le ventre !',
    svg:()=>`<path d="M40 30 Q34 20 40 10 M54 30 Q48 20 54 10" stroke="${A.fg}" stroke-opacity=".6" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M76 46 Q94 46 92 62 Q90 76 72 74" stroke="${F(A.peach)}" stroke-width="8" fill="none"/><path d="M18 36 H80 L74 88 Q72 94 64 94 H34 Q26 94 24 88Z" fill="${F(A.peach)}"/><ellipse cx="49" cy="38" rx="30" ry="6" fill="#5a3a26"/><circle cx="40" cy="36" r="5" fill="#fff1e6"/><circle cx="54" cy="37" r="4" fill="#fff1e6"/>`},
  crepe:{type:'miam',r:'rare',cat:'manger',art:'la crêpe',name:'Crêpe',verb:'Donner',line:'Une crêpe ! C’est la fête !',
    svg:()=>`<path d="M10 70 Q50 14 90 70 Q50 86 10 70Z" fill="${F('#ffd08a')}"/>${[[34,58],[58,50],[70,66],[44,72]].map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="4" fill="#c98a5e" opacity=".7"/>`).join('')}<path d="M44 40 Q50 30 58 40 Q60 52 50 56 Q40 52 44 40Z" fill="${F(A.pink)}"/><path d="M46 34 L50 28 L54 34" stroke="${A.mint}" stroke-width="3" fill="none"/>`},
  sucette:{type:'miam',r:'epique',cat:'manger',art:"la sucette arc-en-ciel",name:'Sucette',verb:'Donner',line:'Une sucette arc-en-ciel ! Elle a toutes les couleurs !',
    svg:()=>`<rect x="47" y="54" width="7" height="44" rx="3" fill="${F(A.fg)}"/>${[[34,A.pink],[27,A.peach],[20,A.butter],[13,A.mint],[6,A.lilac]].map(c=>`<circle cx="50" cy="36" r="${c[0]}" fill="${F(c[1])}"/>`).join('')}`},
  feu:{type:'miam',r:'legendaire',cat:'jouer',art:"le feu d'artifice",name:"Feu d'artifice",verb:'Allumer',line:'Waouh ! Regarde toutes ces étoiles !',
    svg:()=>`<path d="M44 40 H56 V86 H44Z" fill="${F('#ff8a7a')}"/><path d="M44 40 L50 26 L56 40Z" fill="${F(A.gold)}"/><path d="M50 86 V98" stroke="${A.butter}" stroke-width="3"/>${range(8).map(i=>{const a=i*Math.PI/4;return `<line x1="${(50+Math.cos(a)*30).toFixed(1)}" y1="${(22+Math.sin(a)*18).toFixed(1)}" x2="${(50+Math.cos(a)*44).toFixed(1)}" y2="${(22+Math.sin(a)*26).toFixed(1)}" stroke="${[A.pink,A.butter,A.mint,A.lilac][i%4]}" stroke-width="5" stroke-linecap="round"/>`}).join('')}`},

  banane:{type:'miam',r:'commune',cat:'manger',art:'la banane',name:'Banane',verb:'Donner',line:'Une banane ! Je pèle et je croque !',
    svg:()=>`<path d="M18 30 Q30 92 86 66 Q84 78 66 86 Q30 98 12 38Z" fill="${F('#ffe08a')}"/><path d="M18 30 Q16 20 22 16 L30 22Q24 26 24 34Z" fill="#8a6a3a"/><path d="M86 66 L90 62" stroke="#5a3a20" stroke-width="5" stroke-linecap="round"/>`},
  pizza:{type:'miam',r:'rare',cat:'manger',art:'la pizza',name:'Pizza',verb:'Donner',line:'Miam, une part de pizza !',
    svg:()=>`<path d="M50 94 L10 26 Q50 4 90 26Z" fill="${F('#ffd08a')}"/><path d="M10 26 Q50 4 90 26" stroke="#e0a060" stroke-width="9" fill="none" stroke-linecap="round"/>${[[36,40],[60,38],[48,62]].map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="6.5" fill="${F('#ff8a7a')}"/>`).join('')}<circle cx="52" cy="46" r="2.5" fill="${A.mint}"/>`},
  cupcake:{type:'miam',r:'epique',cat:'manger',art:'le cupcake',name:'Cupcake',verb:'Donner',line:'Un cupcake avec une cerise ! Quel délice !',
    svg:()=>`<path d="M22 54 H78 L70 92 Q68 96 62 96 H38 Q32 96 30 92Z" fill="${F(A.peach)}"/><path d="M34 56 L38 94 M50 56 V96 M66 56 L62 94" stroke="#000" stroke-opacity=".15" stroke-width="3"/><circle cx="34" cy="50" r="15" fill="${F(A.pink)}"/><circle cx="66" cy="50" r="15" fill="${F(A.pink)}"/><circle cx="50" cy="38" r="18" fill="${F('#ffc4dd')}"/><circle cx="50" cy="20" r="8" fill="${F('#ff6a7a')}"/><path d="M50 14 Q54 6 60 6" stroke="#5a8a4a" stroke-width="3" fill="none" stroke-linecap="round"/>`},
  barbe:{type:'miam',r:'epique',cat:'manger',art:'la barbe à papa',name:'Barbe à papa',verb:'Donner',line:'Une barbe à papa, c’est un nuage sucré !',
    svg:()=>`<rect x="47" y="56" width="6" height="42" rx="3" fill="${F(A.fg)}"/><circle cx="34" cy="44" r="20" fill="${F('#ffc4dd')}"/><circle cx="66" cy="44" r="20" fill="${F('#d9ccff')}"/><circle cx="50" cy="30" r="22" fill="${F('#ffc4dd')}"/><circle cx="50" cy="52" r="20" fill="${F('#d9ccff')}"/><path d="M34 40 Q44 34 54 42 M44 24 Q54 20 62 28" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" opacity=".6"/>`},
  fraise:{type:'miam',r:'commune',cat:'manger',art:'la fraise',name:'Fraise',verb:'Donner',line:'Une fraise toute rouge ! Elle est sucrée !',
    svg:()=>`<path d="M50 94 Q16 70 20 42 Q24 26 50 30 Q76 26 80 42 Q84 70 50 94Z" fill="${F('#ff8a7a')}"/>${[[38,46],[56,44],[46,60],[64,58],[34,62],[54,76],[44,78]].map(p=>`<ellipse cx="${p[0]}" cy="${p[1]}" rx="2" ry="3" fill="${A.butter}"/>`).join('')}<path d="M30 30 Q40 34 50 24 Q60 34 70 30 Q64 20 50 18 Q36 20 30 30Z" fill="${F(A.mint)}"/><path d="M50 22 V8" stroke="#5a8a4a" stroke-width="4" stroke-linecap="round"/>`},
  croissant:{type:'miam',r:'rare',cat:'manger',art:'le croissant',name:'Croissant',verb:'Donner',line:'Un croissant tout chaud ! Il croustille !',
    svg:()=>`<path d="M10 66 Q14 40 30 46 Q34 26 50 30 Q66 26 70 46 Q86 40 90 66 Q80 62 72 64 Q66 56 50 56 Q34 56 28 64 Q20 62 10 66Z" fill="${F('#e0b07a')}"/><path d="M30 46 Q36 54 34 62 M50 30 Q52 44 50 56 M70 46 Q64 54 66 62" stroke="#a0703a" stroke-width="3" fill="none" stroke-linecap="round"/>`},
  gaufre:{type:'miam',r:'rare',cat:'manger',art:'la gaufre',name:'Gaufre',verb:'Donner',line:'Une gaufre avec de la crème ! Miam !',
    svg:()=>`<rect x="16" y="30" width="68" height="56" rx="10" fill="${F('#ffd08a')}"/>${[30,44,58,72].map(x=>`<path d="M${x} 32 V84" stroke="#c98a5e" stroke-width="3" opacity=".6"/>`).join('')}${[44,58,72].map(y=>`<path d="M18 ${y} H82" stroke="#c98a5e" stroke-width="3" opacity=".6"/>`).join('')}<path d="M30 34 Q30 18 44 22 Q50 12 58 22 Q72 18 70 34Z" fill="${F('#fff1e6')}"/><circle cx="50" cy="16" r="6" fill="${F('#ff6a7a')}"/>`},
  etoiles:{type:'miam',r:'legendaire',cat:'jouer',art:"la pluie d'étoiles",name:"Pluie d'étoiles",verb:'Lancer',line:'Des étoiles tombent du ciel ! C’est magique !',
    svg:()=>`${[[50,40,22,A.gold],[22,22,11,A.butter],[80,26,12,A.pink],[24,74,10,A.mint],[78,76,13,A.lilac]].map(t=>{const [x,y,r,c]=t;return `<path d="${range(10).map(k=>{const a=-Math.PI/2+k*Math.PI/5, rr=k%2?r*.45:r;return (k?'L':'M')+(x+Math.cos(a)*rr).toFixed(1)+' '+(y+Math.sin(a)*rr).toFixed(1);}).join(' ')}Z" fill="${F(c)}"/>`}).join('')}<path d="M44 66 Q50 80 46 94 M56 66 Q52 80 58 94" stroke="${A.gold}" stroke-width="3" fill="none" stroke-linecap="round" opacity=".6"/>`},
  carotte:{type:'miam',r:'commune',cat:'manger',art:'la carotte',name:'Carotte',verb:'Donner',line:'Crunch ! Une carotte bien croquante !',
    svg:()=>`<path d="M30 30 Q46 22 64 40 L22 94 Q14 96 16 88Z" fill="${F(A.peach)}"/><path d="M36 50 L44 54 M30 64 L38 68 M24 78 L32 80" stroke="#c96a3a" stroke-width="3" stroke-linecap="round"/><path d="M54 30 Q58 10 70 6 Q66 20 62 32 Q76 18 90 20 Q78 30 66 38Z" fill="${F(A.mint)}"/>`},
  cerises:{type:'miam',r:'rare',cat:'manger',art:'les cerises',name:'Cerises',verb:'Donner',line:'Deux cerises, une pour toi, une pour moi !',
    svg:()=>`<path d="M34 66 Q40 30 62 12 M68 64 Q62 34 62 12" stroke="#5a8a4a" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M62 12 Q78 4 86 16 Q74 22 62 12Z" fill="${F(A.mint)}"/><circle cx="32" cy="74" r="17" fill="${F('#ff6a7a')}"/><circle cx="70" cy="72" r="17" fill="${F('#ff6a7a')}"/>`},
  bonbon:{type:'miam',r:'commune',cat:'manger',art:'le bonbon',name:'Bonbon',verb:'Donner',line:'Un bonbon ! Il colle aux dents !',
    svg:()=>`<path d="M30 50 L8 34 L10 66Z M70 50 L92 34 L90 66Z" fill="${F(A.lilac)}"/><circle cx="50" cy="50" r="24" fill="${F(A.pink)}"/><path d="M34 38 Q50 50 40 70 M52 28 Q66 46 58 72" stroke="#fff" stroke-opacity=".5" stroke-width="4" fill="none" stroke-linecap="round"/>`},
  donut:{type:'miam',r:'epique',cat:'manger',art:'le donut',name:'Donut',verb:'Donner',line:'Un donut tout rose avec des vermicelles !',
    svg:()=>`<circle cx="50" cy="54" r="38" fill="${F('#e0b07a')}"/><path d="M16 50 Q14 20 50 18 Q86 20 84 50 Q80 60 70 54 Q60 66 50 58 Q40 66 30 56 Q20 62 16 50Z" fill="${F(A.pink)}"/><circle cx="50" cy="50" r="11" fill="${A.card}"/>${[[30,34,A.mint],[42,26,A.butter],[64,30,A.lilac],[72,42,A.mint],[26,46,A.butter]].map(p=>`<rect x="${p[0]}" y="${p[1]}" width="8" height="3" rx="1.5" fill="${p[2]}" transform="rotate(${p[0]*7} ${p[0]+4} ${p[1]+1.5})"/>`).join('')}`},
  milkshake:{type:'miam',r:'epique',cat:'manger',art:'le milk-shake',name:'Milk-shake',verb:'Donner',line:'Slurp ! Un milk-shake à la fraise !',
    svg:()=>`<path d="M58 30 L70 2" stroke="${A.mint}" stroke-width="6" stroke-linecap="round"/><path d="M26 36 H74 L66 94 Q64 98 58 98 H42 Q36 98 34 94Z" fill="${F(A.pink)}"/><path d="M22 36 Q22 18 38 22 Q44 10 56 18 Q76 14 78 36Z" fill="${F('#fff1e6')}"/><circle cx="50" cy="14" r="7" fill="${F('#ff6a7a')}"/><path d="M30 58 H70" stroke="#fff" stroke-opacity=".4" stroke-width="5"/>`},
  confettis:{type:'miam',r:'legendaire',cat:'jouer',art:'les confettis magiques',name:'Confettis magiques',verb:'Lancer',line:'Youpi ! C’est la fête dans la chambre !',
    svg:()=>`<path d="M30 92 L46 40 L66 60Z" fill="${F(A.gold)}"/><path d="M38 66 L58 78" stroke="#000" stroke-opacity=".2" stroke-width="4"/>${[[52,22,A.pink],[70,30,A.mint],[80,48,A.lilac],[62,10,A.butter],[86,18,A.peach],[40,18,A.mint],[76,64,A.pink]].map((p,i)=>`<rect x="${p[0]}" y="${p[1]}" width="9" height="5" rx="2" fill="${p[2]}" transform="rotate(${i*40} ${p[0]+4} ${p[1]+2})"/>`).join('')}`},
  /* ---- Tenues ---- */
  echarpe:{type:'tenue',r:'commune',cat:'habits',art:"l'écharpe",name:'Écharpe',verb:'Mettre',line:"Une écharpe toute douce, je n'ai plus froid !",
    svg:()=>`<rect x="8" y="28" width="84" height="22" rx="11" fill="${F(A.mint)}"/><rect x="56" y="38" width="20" height="54" rx="9" fill="${F(A.mint)}"/><path d="M60 92 V98 M66 92 V98 M72 92 V98" stroke="${A.mint}" stroke-width="3" stroke-linecap="round"/><path d="M20 30 V48 M34 30 V48" stroke="#000" stroke-opacity=".2" stroke-width="4"/>`},
  noeud:{type:'tenue',r:'commune',cat:'habits',art:'le nœud',name:'Nœud',verb:'Mettre',line:'Un joli nœud rose !',
    svg:()=>`<g transform="translate(0 10)">${BOW()}</g>`},
  fleur:{type:'tenue',r:'commune',cat:'habits',art:'la fleur',name:'Fleur',verb:'Mettre',line:'Une fleur sur l’oreille, je sens bon !',
    svg:()=>FLOWER()},
  casquette:{type:'tenue',r:'commune',cat:'habits',art:'la casquette',name:'Casquette',verb:'Mettre',line:'Avec ma casquette, je suis un champion !',
    svg:()=>`<g transform="translate(0 30)">${WEAR.casquette()}</g>`},
  bottes:{type:'tenue',r:'commune',cat:'habits',art:'les bottes',name:'Bottes',verb:'Mettre',line:'Des bottes pour sauter dans les flaques !',
    svg:()=>BOOTS()},
  bonnet:{type:'tenue',r:'rare',cat:'habits',art:'le bonnet',name:'Bonnet',verb:'Mettre',line:'Mon bonnet tout chaud ! Je suis beau ?',
    svg:()=>`<g transform="translate(0 36)">${WEAR.bonnet()}</g>`},
  cape:{type:'tenue',r:'epique',cat:'habits',art:'la cape',name:'Cape',verb:'Mettre',line:'Avec ma cape, je suis un super-héros !',
    svg:()=>CAPE()},
  chapeau:{type:'tenue',r:'rare',cat:'habits',art:'le chapeau de magicien',name:'Chapeau magique',verb:'Mettre',line:'Abracadabra ! Je suis un magicien !',
    svg:()=>`<g transform="translate(0 44)">${WEAR.chapeau()}</g>`},
  lunettes:{type:'tenue',r:'epique',cat:'habits',art:'les lunettes',name:'Lunettes',verb:'Mettre',line:'Avec mes lunettes, je vois tout !',
    svg:()=>`<g transform="translate(50 50) scale(1.75) translate(-50 -51)"><circle cx="37" cy="51" r="9" fill="${A.blue}" opacity=".25"/><circle cx="63" cy="51" r="9" fill="${A.blue}" opacity=".25"/><g stroke="${A.butter}" stroke-width="3.5" fill="none"><circle cx="37" cy="51" r="11"/><circle cx="63" cy="51" r="11"/><path d="M48 50 H52"/></g></g>`},
  couronne:{type:'tenue',r:'legendaire',cat:'habits',art:'la couronne',name:'Couronne',verb:'Mettre',line:'Une couronne ! Je suis le roi de la chambre !',
    svg:()=>`<g transform="translate(0 14)"><path d="M14 66 L6 14 L32 38 L50 6 L68 38 L94 14 L86 66Z" fill="${F(A.gold)}"/><rect x="12" y="62" width="76" height="12" rx="6" fill="${F(A.gold)}"/><circle cx="50" cy="40" r="7" fill="${F(A.pink)}"/><circle cx="28" cy="52" r="5" fill="${F(A.mint)}"/><circle cx="72" cy="52" r="5" fill="${F(A.lilac)}"/></g>`},

  /* ---- Tenues (suite) ---- */
  toque:{type:'tenue',r:'rare',cat:'habits',art:'la toque de chef',name:'Toque de chef',verb:'Mettre',line:'Je suis un grand chef cuisinier !',
    svg:()=>`<g transform="translate(0 40)">${WEAR.toque()}</g>`},
  papillon:{type:'tenue',r:'commune',cat:'habits',art:'le nœud papillon',name:'Nœud papillon',verb:'Mettre',line:'Un nœud papillon, je suis très élégant !',
    svg:()=>`<g transform="translate(0 -30)">${NECK.papillon()}</g>`},
  pantoufles:{type:'tenue',r:'commune',cat:'habits',art:'les pantoufles',name:'Pantoufles',verb:'Mettre',line:'Des pantoufles toutes douces pour mes pieds !',
    svg:()=>`<g transform="translate(0 -40)"><ellipse cx="30" cy="129" rx="22" ry="12" fill="${F(A.pink)}"/><ellipse cx="72" cy="129" rx="22" ry="12" fill="${F(A.pink)}"/><circle cx="20" cy="120" r="7" fill="${F('#fff1e6')}"/><circle cx="62" cy="120" r="7" fill="${F('#fff1e6')}"/></g>`},
  collier:{type:'tenue',r:'rare',cat:'habits',art:'le collier de perles',name:'Collier de perles',verb:'Mettre',line:'Un collier de perles, comme une princesse !',
    svg:()=>`<g transform="translate(0 -28) scale(1)">${NECK.collier()}</g>`},
  cowboy:{type:'tenue',r:'rare',cat:'habits',art:'le chapeau de cow-boy',name:'Chapeau de cow-boy',verb:'Mettre',line:'Youhou ! Je suis un cow-boy !',
    svg:()=>`<g transform="translate(0 36)">${WEAR.cowboy()}</g>`},
  soleil:{type:'tenue',r:'rare',cat:'habits',art:'les lunettes de soleil',name:'Lunettes de soleil',verb:'Mettre',line:'Avec mes lunettes de soleil, je suis trop cool !',
    svg:()=>`<g transform="translate(50 50) scale(1.75) translate(-50 -51)"><g fill="#2a1f3d" stroke="${A.butter}" stroke-width="3"><circle cx="37" cy="51" r="11"/><circle cx="63" cy="51" r="11"/><path d="M48 50 H52" fill="none"/></g><path d="M31 46 l5 -2 M57 46 l5 -2" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".6"/></g>`},
  fleurscouronne:{type:'tenue',r:'epique',cat:'habits',art:'la couronne de fleurs',name:'Couronne de fleurs',verb:'Mettre',line:'Une couronne de fleurs, c’est le printemps sur ma tête !',
    svg:()=>`<g transform="translate(0 40)">${WEAR.fleurscouronne()}</g>`},
  ailes:{type:'tenue',r:'legendaire',cat:'habits',art:'les ailes de fée',name:'Ailes de fée',verb:'Mettre',line:'J’ai des ailes ! Je vole comme une fée !',
    svg:()=>`<g transform="translate(0 -16)">${WINGS}</g>`},
  barrette:{type:'tenue',r:'rare',cat:'habits',art:'la barrette étoile',name:'Barrette étoile',verb:'Mettre',line:'Une étoile dans les cheveux, je brille !',
    svg:()=>`<rect x="14" y="60" width="72" height="14" rx="7" fill="${F(A.lilac)}" transform="rotate(-20 50 67)"/>${g(18,8,1.6,ICON.star(FI(A.butter)))}`},
  bandana:{type:'tenue',r:'commune',cat:'habits',art:'le bandana',name:'Bandana',verb:'Mettre',line:'Un bandana, je suis prêt pour l’aventure !',
    svg:()=>`<g transform="translate(50 46) scale(1.6) translate(-50 -92)">${NECK.bandana()}</g>`},
  baskets:{type:'tenue',r:'rare',cat:'habits',art:'les baskets',name:'Baskets',verb:'Mettre',line:'Avec mes baskets, je cours super vite !',
    svg:()=>`${[[8,0],[50,0]].map(p=>`<g transform="translate(${p[0]} 34)"><path d="M4 40 Q2 16 18 14 Q26 30 40 30 Q44 30 44 40Z" fill="${F(A.blue)}"/><rect x="2" y="38" width="42" height="9" rx="4.5" fill="#fff1e6"/><path d="M16 22 l8 4 M14 28 l8 4" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/></g>`).join('')}`},
  pirate:{type:'tenue',r:'epique',cat:'habits',art:'le chapeau de pirate',name:'Chapeau de pirate',verb:'Mettre',line:'À l’abordage ! Je suis un pirate !',
    svg:()=>`<g transform="translate(0 36)">${WEAR.pirate()}</g>`},
  masque:{type:'tenue',r:'epique',cat:'habits',art:'le masque de super-héros',name:'Masque de héros',verb:'Mettre',line:'Avec mon masque, personne ne me reconnaît !',
    svg:()=>`<g transform="translate(50 50) scale(1.6) translate(-50 -51)">${MASK(37,63,51)}</g>`},
  jetpack:{type:'tenue',r:'legendaire',cat:'habits',art:'le sac fusée',name:'Sac fusée',verb:'Mettre',line:'Trois, deux, un… je décolle avec mon sac fusée !',
    svg:()=>`<g transform="translate(50 50) scale(1.1) translate(-50 -100)">${JET}</g>`},
  /* ---- Déco : reste dans la chambre ---- */
  balle:{type:'deco',r:'commune',cat:'jouer',art:'la balle',name:'Balle',verb:'Lancer',line:'Hop ! Hop ! Je rattrape la balle !',slot:[220,720,80],
    svg:()=>g(8,8,2.1,ICON.ball(FI(A.mint)))},
  plante:{type:'deco',r:'commune',cat:'chambre',art:'la plante',name:'Plante',verb:'Poser',line:"Une plante ! Je vais bien m'en occuper.",slot:[40,560,170],
    svg:room=>room?'':PLANTE_F+PLANTE_P,
    fx:s=>fxPart(s,10,0,80,66,PLANTE_F,anim('fxSway2',7,-2)+orig('50% 94%'))+fxPart(s,20,52,60,50,PLANTE_P)},
  coussin:{type:'deco',r:'commune',cat:'chambre',art:'le coussin',name:'Coussin',verb:'Poser',line:'Un coussin tout moelleux pour m’asseoir !',slot:[300,700,130],
    svg:()=>`<path d="M14 30 Q14 14 30 14 H70 Q86 14 86 30 V70 Q86 86 70 86 H30 Q14 86 14 70Z" fill="${F(A.pink)}"/><circle cx="50" cy="50" r="5" fill="#e0457f"/><path d="M14 30 L6 22 M86 30 L94 22 M14 70 L6 78 M86 70 L94 78" stroke="${A.pink}" stroke-width="5" stroke-linecap="round"/>`},
  doudou:{type:'deco',r:'commune',cat:'chambre',art:'le doudou',name:'Doudou ours',verb:'Poser',line:'Un doudou pour faire des câlins la nuit !',slot:[1170,410,120],
    svg:()=>`<circle cx="28" cy="22" r="12" fill="${F('#c98a5e')}"/><circle cx="72" cy="22" r="12" fill="${F('#c98a5e')}"/><ellipse cx="50" cy="76" rx="28" ry="22" fill="${F('#c98a5e')}"/><circle cx="50" cy="40" r="28" fill="${F('#c98a5e')}"/><ellipse cx="50" cy="50" rx="12" ry="9" fill="#f3e3cc"/><circle cx="40" cy="36" r="4" fill="#2a1712"/><circle cx="60" cy="36" r="4" fill="#2a1712"/><ellipse cx="50" cy="47" rx="4" ry="3" fill="#2a1712"/><ellipse cx="50" cy="78" rx="14" ry="12" fill="#f3e3cc"/>`},
  cadre:{type:'deco',r:'commune',cat:'chambre',art:'le tableau',name:'Tableau',verb:'Accrocher',line:'Un beau tableau avec des montagnes !',slot:[545,60,135],
    svg:()=>`<rect x="8" y="16" width="84" height="68" rx="10" fill="${F('#9c6b50')}"/><rect x="16" y="24" width="68" height="52" rx="6" fill="#2a2150"/><path d="M16 76 L38 44 L52 62 L64 50 L84 76Z" fill="${F(A.mint)}"/><circle cx="68" cy="36" r="7" fill="${F(A.butter)}"/>`},
  lampe:{type:'deco',r:'rare',cat:'chambre',art:'la lampe étoile',name:'Lampe étoile',verb:'Poser',line:'Une étoile qui brille pour la nuit !',slot:[760,190,110],
    fx:s=>fxPart(s,10,0,80,80,`<circle cx="50" cy="40" r="40" fill="url(#warm)"/>`,anim('fxGlow',6,-1)),
    svg:room=>`${room?'':`<circle cx="50" cy="40" r="40" fill="url(#warm)"/>`}${g(18,8,1.6,ICON.star(FI(A.butter)))}<rect x="46" y="72" width="8" height="18" rx="3" fill="${A.dim}"/><rect x="30" y="88" width="40" height="10" rx="5" fill="${F(A.dim)}"/>`},
  guirlande:{type:'deco',r:'rare',cat:'chambre',art:'la guirlande',name:'Guirlande',verb:'Accrocher',line:'Ma chambre est toute belle !',slot:[960,10,100],special:true,
    svg:()=>`<path d="M4 30 Q27 62 50 30 Q73 62 96 30" stroke="${A.dim}" stroke-width="3" fill="none"/>${[[14,40,A.peach],[30,50,A.butter],[50,32,A.mint],[70,50,A.lilac],[86,40,A.pink]].map(p=>`<circle cx="${p[0]}" cy="${p[1]+8}" r="8" fill="${F(p[2])}"/>`).join('')}`},
  bocal:{type:'deco',r:'rare',cat:'chambre',art:'le poisson rouge',name:'Poisson rouge',verb:'Poser',line:'Bonjour petit poisson ! Tu t’appelles Bulle ?',slot:[655,205,98],
    svg:room=>`<path d="M22 22 H78 Q96 44 90 66 Q84 92 50 92 Q16 92 10 66 Q4 44 22 22Z" fill="${A.blue}" fill-opacity=".25" stroke="${A.blue}" stroke-width="4"/><path d="M14 46 H86" stroke="${A.blue}" stroke-width="3" opacity=".6"/>${room?'':g(28,50,1.1,ICON.fish(FI('#ff8a7a')))}${shine(28,36,8,4)}`,
    fx:s=>fxPart(s,26,54,48,36,g(28,50,1.1,ICON.fish(FI('#ff8a7a'))),anim('fxFish',14,0))
      +fxPart(s,36,56,8,8,`<circle cx="40" cy="60" r="2.6" fill="none" stroke="#fff" stroke-width="1.4"/>`,'opacity:0;'+anim('fxBub',9,-3,'ease-out'))},
  cerfvolant:{type:'deco',r:'epique',cat:'jouer',art:'le cerf-volant',name:'Cerf-volant',verb:'Faire voler',line:'Regarde, il vole tout en haut !',slot:[1440,172,100],
    svg:room=>room?'':KITE(),
    fx:s=>fxPart(s,0,0,100,106,KITE(),anim('fxSway3',6,-1)+orig('50% 4%'))},
  ciel:{type:'deco',r:'legendaire',cat:'chambre',art:'le ciel étoilé',name:'Ciel étoilé',verb:'Allumer',line:'Waouh, il y a des étoiles partout dans ma chambre !',slot:[740,40,140],special:true,
    svg:()=>`<circle cx="50" cy="50" r="46" fill="#2a2150"/>${icon('moon',26,22,40,A.butter)}${[[70,28,10],[74,64,8],[38,72,7],[20,48,5]].map(p=>g(p[0]-p[2],p[1]-p[2],p[2]/20,ICON.star(FI(A.butter)))).join('')}`},

  /* ---- Déco (suite) ---- */
  livre:{type:'deco',r:'commune',cat:'chambre',art:'la pile de livres',name:'Livres',verb:'Poser',line:'Des livres, on lit une histoire ?',slot:[470,640,100],
    svg:()=>`<rect x="10" y="62" width="80" height="22" rx="5" fill="${F(A.lilac)}"/><rect x="16" y="40" width="68" height="22" rx="5" fill="${F(A.peach)}"/><rect x="22" y="18" width="56" height="22" rx="5" fill="${F(A.mint)}"/><path d="M20 73 H80 M26 51 H74 M32 29 H68" stroke="#000" stroke-opacity=".18" stroke-width="3"/>`},
  lapin:{type:'deco',r:'rare',cat:'chambre',art:'le lapin en peluche',name:'Lapin en peluche',verb:'Poser',line:'Un lapin tout doux, bonjour !',slot:[350,625,100],
    svg:()=>`<ellipse cx="36" cy="20" rx="8" ry="20" fill="${F('#f3e3cc')}"/><ellipse cx="64" cy="20" rx="8" ry="20" fill="${F('#f3e3cc')}"/><ellipse cx="36" cy="22" rx="3.5" ry="13" fill="${F(A.pink)}"/><ellipse cx="64" cy="22" rx="3.5" ry="13" fill="${F(A.pink)}"/><ellipse cx="50" cy="78" rx="26" ry="20" fill="${F('#f3e3cc')}"/><circle cx="50" cy="50" r="24" fill="${F('#f3e3cc')}"/><circle cx="41" cy="48" r="3.5" fill="#2a1712"/><circle cx="59" cy="48" r="3.5" fill="#2a1712"/><ellipse cx="50" cy="56" rx="4" ry="3" fill="${F(A.pink)}"/>`},
  cubes:{type:'deco',r:'rare',cat:'jouer',art:'les cubes',name:'Cubes',verb:'Poser',line:'Je construis une tour avec les cubes !',slot:[870,635,105],
    svg:()=>`<rect x="8" y="58" width="40" height="36" rx="5" fill="${F(A.peach)}"/><rect x="52" y="58" width="40" height="36" rx="5" fill="${F(A.mint)}"/><rect x="30" y="20" width="40" height="36" rx="5" fill="${F(A.lilac)}"/><text x="28" y="86" font-family="Fredoka, sans-serif" font-weight="600" font-size="26" fill="#1a1020" opacity=".55">A</text><text x="64" y="86" font-family="Fredoka, sans-serif" font-weight="600" font-size="26" fill="#1a1020" opacity=".55">B</text><text x="44" y="48" font-family="Fredoka, sans-serif" font-weight="600" font-size="26" fill="#1a1020" opacity=".55">C</text>`},
  tambour:{type:'deco',r:'rare',cat:'jouer',art:'le tambour',name:'Tambour',verb:'Jouer',line:'Boum boum boum ! Je joue du tambour !',slot:[990,610,100],
    svg:()=>`<ellipse cx="50" cy="32" rx="38" ry="12" fill="${F('#fff1e6')}"/><path d="M12 32 V76 Q12 90 50 90 Q88 90 88 76 V32 Q88 44 50 44 Q12 44 12 32Z" fill="${F(A.pink)}"/><path d="M20 46 L36 86 M40 48 L52 90 M62 48 L50 90 M80 46 L66 86" stroke="${A.butter}" stroke-width="3" opacity=".8"/><path d="M62 6 L44 30 M82 12 L58 30" stroke="${A.fg}" stroke-width="4" stroke-linecap="round"/>`},
  fusee:{type:'deco',r:'rare',cat:'chambre',art:'le poster de fusée',name:'Poster de fusée',verb:'Accrocher',line:'Une fusée ! Trois, deux, un, décollage !',slot:[1110,200,150],
    fx:s=>fxPart(s,42,64,16,20,FLAME(),anim('fxFlame',1.8,0)+orig('50% 10%')),
    svg:room=>`<rect x="14" y="8" width="72" height="86" rx="8" fill="#2a2150" stroke="${F('#9c6b50')}" stroke-width="5"/><path d="M50 22 Q64 40 60 64 H40 Q36 40 50 22Z" fill="${F('#fff1e6')}"/><circle cx="50" cy="44" r="6" fill="${F(A.blue)}"/><path d="M40 56 L30 70 L40 66Z M60 56 L70 70 L60 66Z" fill="${F(A.pink)}"/>${room?'':FLAME()}${[[24,20],[76,28],[28,80],[74,74]].map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="2.5" fill="${A.butter}"/>`).join('')}`},
  telescope:{type:'deco',r:'epique',cat:'chambre',art:'le télescope',name:'Télescope',verb:'Poser',line:'Je regarde les étoiles avec mon télescope !',slot:[215,520,125],
    svg:()=>`<path d="M50 60 L26 96 M50 60 L74 96 M50 60 V96" stroke="${F('#9c6b50')}" stroke-width="5" stroke-linecap="round" fill="none"/><g transform="rotate(-28 50 50)"><rect x="16" y="38" width="52" height="20" rx="7" fill="${F(A.lilac)}"/><rect x="62" y="34" width="22" height="28" rx="6" fill="${F(A.gold)}"/><rect x="8" y="42" width="14" height="12" rx="4" fill="${F('#46598c')}"/></g>`},
  lune:{type:'deco',r:'epique',cat:'chambre',art:'la lune lumineuse',name:'Lune lumineuse',verb:'Accrocher',line:'Ma lune me tient compagnie la nuit !',slot:[1290,210,130],
    svg:room=>`${room?'':`<circle cx="50" cy="50" r="46" fill="url(#warm)"/>`}${icon('moon',14,14,72,A.butter)}${room?'':g(66,22,.3,ICON.star(FI(A.butter)))}`,
    fx:s=>fxPart(s,4,4,92,92,`<circle cx="50" cy="50" r="46" fill="url(#warm)"/>`,anim('fxGlow',8,-2))+fxPart(s,66,22,12,12,g(66,22,.3,ICON.star(FI(A.butter))),anim('fxTw',4.4,-1))},
  arc:{type:'deco',r:'legendaire',cat:'chambre',art:'l’arc-en-ciel',name:'Arc-en-ciel',verb:'Accrocher',line:'Un arc-en-ciel dans ma chambre ! Quelle chance !',slot:[880,120,190],
    svg:()=>`${[['#ff8a7a',44],['#ffd08a',36],['#ffe08a',28],['#8fe3cf',20],['#8fb8ff',12],['#b9a2ff',4]].map(c=>`<path d="M${50-c[1]-4} 82 A${c[1]+4} ${c[1]+4} 0 0 1 ${50+c[1]+4} 82" stroke="${c[0]}" stroke-width="8" fill="none"/>`).join('')}<ellipse cx="16" cy="84" rx="14" ry="9" fill="#fff1e6"/><ellipse cx="84" cy="84" rx="14" ry="9" fill="#fff1e6"/>`},
  cactus:{type:'deco',r:'commune',cat:'chambre',art:'le cactus',name:'Cactus',verb:'Poser',line:'Un cactus ! Il pique un peu, attention !',slot:[40,560,170],
    svg:()=>`<path d="M30 70 H70 L64 96 H36Z" fill="${F(A.peach)}"/><rect x="40" y="18" width="20" height="56" rx="10" fill="${F('#5fbf8f')}"/><path d="M42 50 H30 Q24 50 24 42 V34" stroke="${F('#5fbf8f')}" stroke-width="10" fill="none" stroke-linecap="round"/><path d="M58 42 H70 Q76 42 76 34 V28" stroke="${F('#5fbf8f')}" stroke-width="10" fill="none" stroke-linecap="round"/><circle cx="50" cy="16" r="6" fill="${F(A.pink)}"/>`},
  dino:{type:'deco',r:'rare',cat:'chambre',art:'le dinosaure en peluche',name:'Dino en peluche',verb:'Poser',line:'Un petit dinosaure tout gentil ! Roar !',slot:[1170,410,120],
    svg:()=>`<path d="M14 80 Q10 50 40 46 Q46 20 66 22 Q84 24 82 42 Q80 54 66 54 Q72 80 60 92 H26 Q14 92 14 80Z" fill="${F(A.mint)}"/><path d="M14 80 Q2 76 4 64" stroke="${F(A.mint)}" stroke-width="10" fill="none" stroke-linecap="round"/>${[[34,46],[46,40],[56,22]].map(p=>`<path d="M${p[0]} ${p[1]} l5 -9 l5 9Z" fill="${F(A.peach)}"/>`).join('')}<circle cx="70" cy="36" r="3.5" fill="#1a1020"/><path d="M28 92 V98 M52 92 V98" stroke="${F(A.mint)}" stroke-width="9" stroke-linecap="round"/>`},
  dessin:{type:'deco',r:'commune',cat:'chambre',art:'le dessin',name:'Dessin',verb:'Accrocher',line:'Mon dessin est accroché au mur !',slot:[545,60,135],
    svg:()=>`<rect x="12" y="16" width="76" height="66" rx="4" fill="#fff1e6" transform="rotate(-4 50 49)"/><circle cx="70" cy="34" r="8" fill="${A.butter}"/><path d="M26 70 V50 L38 40 L50 50 V70Z" fill="${A.peach}"/><path d="M14 72 H86" stroke="${A.mint}" stroke-width="5"/><circle cx="50" cy="12" r="4" fill="${A.pink}"/>`},
  champignon:{type:'deco',r:'epique',cat:'chambre',art:'la lampe champignon',name:'Lampe champignon',verb:'Poser',line:'Une lampe champignon, comme dans la forêt !',slot:[760,190,110],
    svg:()=>`<rect x="40" y="50" width="20" height="40" rx="8" fill="${F('#fff1e6')}"/><path d="M10 54 Q10 12 50 12 Q90 12 90 54Z" fill="${F('#ff8a7a')}"/>${[[30,32,7],[58,24,6],[72,42,5],[44,44,4]].map(c=>`<circle cx="${c[0]}" cy="${c[1]}" r="${c[2]}" fill="#fff1e6"/>`).join('')}<ellipse cx="50" cy="92" rx="24" ry="5" fill="${F('#7d5440')}"/>`},
  boule:{type:'deco',r:'epique',cat:'chambre',art:'la boule à neige',name:'Boule à neige',verb:'Poser',line:'Je secoue la boule, il neige !',slot:[655,205,98],
    fx:s=>SNOWG.map((p,i)=>fxPart(s,p[0]-4,p[1]-4,8,8,`<circle cx="${p[0]}" cy="${p[1]}" r="2.5" fill="#fff"/>`,anim('fxFlake',4.6+(i%3)*.7,-i*.9,'linear'))).join(''),
    svg:room=>`<path d="M22 78 H78 L72 96 H28Z" fill="${F('#7d5440')}"/><circle cx="50" cy="48" r="34" fill="${A.blue}" fill-opacity=".25" stroke="#cfe7ff" stroke-width="3"/><path d="M36 74 L50 44 L64 74Z" fill="${F(A.mint)}"/><rect x="47" y="70" width="6" height="8" fill="#7d5440"/>${room?'':SNOWG.map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="2.5" fill="#fff"/>`).join('')}<path d="M30 30 Q36 20 46 18" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" opacity=".6"/>`},
  aurore:{type:'deco',r:'legendaire',cat:'chambre',art:'l’aurore boréale',name:'Aurore boréale',verb:'Allumer',line:'Des lumières qui dansent au plafond ! C’est magique !',slot:[740,40,140],special:true,
    svg:()=>`<rect x="6" y="6" width="88" height="88" rx="16" fill="#0b0818"/>${[[A.mint,30],[A.lilac,46],[A.pink,62]].map(c=>`<path d="M8 ${c[1]} Q30 ${c[1]-22} 50 ${c[1]} T92 ${c[1]}" stroke="${c[0]}" stroke-width="9" fill="none" stroke-linecap="round" opacity=".8"/>`).join('')}${[[20,16],[70,14],[84,80],[30,84]].map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="2" fill="#fff"/>`).join('')}`},
};
const GIFT_IDS = Object.keys(GIFTS);
const TYPES = {miam:{ico:'sparkle',art:'glace',label:'Surprises',long:'Elles s’utilisent une fois',col:A.peach,say:'Les surprises'},
  tenue:{ico:'shirt',art:'noeud',label:'Tenues',long:'Pour se faire beau',col:A.lilac,say:'Les tenues'},
  deco:{ico:'school',art:'plante',label:'Déco',long:'Pour la chambre',col:A.mint,say:'La déco de la chambre'}};
const typeIco = k => `<span class="tart" style="background:radial-gradient(circle at 50% 45%,${TYPES[k].col}66,rgba(0,0,0,0) 70%),rgba(0,0,0,.35)">${giftSvg(TYPES[k].art)}</span>`;
const giftSvg = id => `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">${GIFTS[id].svg()}</svg>`;

/* ================= mémoire ================= */
/* Profils : « pomponV1b » = profil de l'enfant (clé historique, ne jamais la renommer),
   « pomponV1b_admin » = profil Admin du parent (essais). Le profil actif est dans « ardoiseProfil ». */
let store, profil = 'main';
try { if (localStorage.getItem('ardoiseProfil') === 'admin') profil = 'admin'; } catch (e) {}
const SKEY = () => profil === 'admin' ? 'pomponV1b_admin' : 'pomponV1b';
const loadStore = () => {
  store = {comp:null, cards:{}, worn:[], seen:{}};
  try {
    const s = JSON.parse(localStorage.getItem(SKEY()) || 'null'); if (s && s.cards) { store = s; if (!store.seen) { store.seen = {}; for (const k in store.cards) if (store.cards[k] > 0) store.seen[k] = true; } }
  } catch (e) {}
};
try { if (/[?&]reset/.test(location.search) || location.hash==='#reset') { localStorage.removeItem(SKEY()); if (SKEY()==='pomponV1b') { localStorage.removeItem('ardoiseFamille'); localStorage.removeItem('ardoiseBase'); } } } catch (e) {}
loadStore();
const setProfil = p => { profil = p; try { if (p === 'admin') localStorage.setItem('ardoiseProfil', 'admin'); else localStorage.removeItem('ardoiseProfil'); } catch (e) {} loadStore(); };
const NOM = () => store.child ? ' '+store.child : '';
/* ================= Sauvegarde partagée entre appareils (code famille) ================= */
/* Seul le profil de l'enfant (« pomponV1b ») est partagé ; le profil Admin reste sur l'appareil.
   En ligne : un Worker Cloudflare (dossier sync/ du dépôt) garde une fiche par code famille à 9 chiffres.
   « ardoiseFamille » = code de l'appareil, « ardoiseBase » = dernière version vue en ligne (sert à la fusion).
   Fusion à trois (base, appareil, en ligne) : les compteurs (cartes, Miam, étoiles, réussites) additionnent ce que
   chaque appareil a gagné depuis la base, les cartes vues et les coffres s'ajoutent, le chemin garde le plus loin,
   et pour le reste (prénom, compagnon, tenue, leçons) le dernier changement l'emporte. Rien ne se perd. */
const SYNC_URL = 'https://ardoise-sync.afficheur-vt.workers.dev';  /* adresse du Worker Cloudflare, ex. https://ardoise-sync.xxx.workers.dev */
const SYNC_ON = () => !!SYNC_URL;
const KCODE = 'ardoiseFamille', KBASE = 'ardoiseBase', KMAIN = 'pomponV1b';
const lsGet = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
const lsSet = (k, v) => { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} };
const jget = k => { try { return JSON.parse(lsGet(k) || 'null'); } catch (e) { return null; } };
const famille = () => lsGet(KCODE);
const sync = {busy:false, again:false, ok:0, err:'', t:null};
const COUNTERS = {cards:1, temps:1};  /* temps : secondes de jeu par jour, additionnées entre appareils */
const MAXES = {stars:1, wm:1};
const UNIONS = {seen:1, chests:1};
const PERKEY = {adapt:1, fragile:1};
const canon = v => v && typeof v === 'object' ? (Array.isArray(v) ? '[' + v.map(canon).join(',') + ']' : '{' + Object.keys(v).sort().map(k => JSON.stringify(k) + ':' + canon(v[k])).join(',') + '}') : JSON.stringify(v);
const same = (a, b) => canon(a) === canon(b);
const num = v => typeof v === 'number' ? v : 0;
const keysOf = function () { const o = {}; for (let i=0; i<arguments.length; i++) for (const k in (arguments[i]||{})) o[k] = 1; return Object.keys(o); };
const add3 = (b, l, r) => Math.max(0, num(r) + num(l) - num(b));
/* Fusion : b = base commune (null au premier branchement), l = appareil, r = en ligne. */
const mergeSave = (b, l, r) => {
  if (!r) return l; if (!l) return r;
  /* une remise à zéro (resetAt) l'emporte sur tout ce qui date d'avant elle */
  if (num(l.resetAt) !== num(r.resetAt)) return num(l.resetAt) > num(r.resetAt) ? l : r;
  const first = !b; b = b || {};
  const out = {};
  keysOf(b, l, r).forEach(k => {
    const B = b[k], L = l[k], R = r[k];
    if (COUNTERS[k]) { const o = {}; keysOf(B, L, R).forEach(i => { const v = add3((B||{})[i], (L||{})[i], (R||{})[i]); if (v || (L||{})[i] != null || (R||{})[i] != null) o[i] = v; }); out[k] = o; }
    else if (MAXES[k]) { const o = {}; keysOf(B, L, R).forEach(i => { const v = Math.max(num((L||{})[i]), num((R||{})[i])); if (v) o[i] = v; }); out[k] = o; }
    else if (k === 'stats') { const o = {}; keysOf(B, L, R).forEach(i => { const bb = (B||{})[i]||{}, ll = (L||{})[i]||{}, rr = (R||{})[i]||{};
        o[i] = {n:add3(bb.n, ll.n, rr.n), ok:add3(bb.ok, ll.ok, rr.ok)}; }); out[k] = o; }
    else if (UNIONS[k]) { const o = {}; keysOf(L, R).forEach(i => { if ((L||{})[i] || (R||{})[i]) o[i] = (L||{})[i] || (R||{})[i]; }); out[k] = o; }
    else if (k === 'far') { /* le plus loin, sauf si un parent l'a reculé à la main sur cet appareil */
      const o = {}; ['l','c'].forEach(i => { const bb = (B||{})[i], ll = (L||{})[i], rr = (R||{})[i];
        o[i] = ll == null ? rr : rr == null ? ll : (!first && ll < num(bb) && same(rr, bb)) ? ll : (!first && rr < num(bb) && same(ll, bb)) ? rr : Math.max(ll, rr); });
      out[k] = o; }
    else if (k === 'placed') out[k] = Math.max(num(L), num(R)) || L || R;
    else if (PERKEY[k]) { const o = {}; keysOf(B, L, R).forEach(i => { const bb = (B||{})[i], ll = (L||{})[i], rr = (R||{})[i];
        const v = first ? (rr != null ? rr : ll) : !same(ll, bb) ? ll : rr; if (v != null) o[i] = v; }); out[k] = o; }
    else if (first) out[k] = (R != null && R !== '') ? R : L;   /* premier branchement : la famille garde son prénom, son compagnon… */
    else out[k] = !same(L, B) ? L : R;                          /* ensuite : le dernier changement l'emporte */
    if (out[k] === undefined) delete out[k];
  });
  return out;
};
/* Réseau : XMLHttpRequest en text/plain (pas de requête préalable CORS, marche aussi depuis file:// dans l'app Android). */
const http = (method, url, body, cb) => {
  let done = false; const fin = (s, t) => { if (!done) { done = true; cb(s, t); } };
  try { const x = new XMLHttpRequest(); x.open(method, url, true); x.timeout = 15000;
    x.onreadystatechange = () => { if (x.readyState === 4) fin(x.status, x.responseText); };
    x.ontimeout = () => fin(0, ''); x.onerror = () => fin(0, '');
    if (body) x.setRequestHeader('Content-Type', 'text/plain;charset=UTF-8');
    x.send(body || null); } catch (e) { fin(0, ''); }
};
const docUrl = code => SYNC_URL + '/f/' + code;
/* Lit la fiche en ligne : cb(erreur, donnees ou null si absente, version) */
const fetchDoc = (code, cb) => http('GET', docUrl(code) + '?t=' + Date.now(), null, (s, t) => {
  if (s === 404) return cb('', null, 0);
  if (s !== 200) return cb('net', null, 0);
  try { const d = JSON.parse(t); cb('', JSON.parse(d.data), d.v); } catch (e) { cb('net', null, 0); }
});
/* Écrit la fiche, seulement si personne ne l'a changée entre-temps (sinon cb('conflit')). */
const putDoc = (code, data, v, cb) => http('PUT', docUrl(code), JSON.stringify({data:JSON.stringify(data), v:v||0}),
  s => cb(s === 200 ? '' : s === 409 ? 'conflit' : 'net'));
/* Range la fusion sur l'appareil, en gardant ce qui a changé pendant l'aller-retour réseau. */
const applyMerged = (sent, merged) => {
  const now = jget(KMAIN), fin = now && !same(now, sent) ? mergeSave(sent, now, merged) : merged;
  lsSet(KBASE, JSON.stringify(merged)); lsSet(KMAIN, JSON.stringify(fin));
  if (profil === 'main') { const was = store; store = fin; if (!store.seen) store.seen = {}; if (!store.cards) store.cards = {}; if (!store.worn) store.worn = [];
    if (!same([was.comp, was.worn, was.child], [fin.comp, fin.worn, fin.child]) && scr.querySelector('[data-act=wake]') && !busy) screenWake(); }
  return !same(fin, merged);
};
/* Une synchro : lire, fusionner, écrire (3 essais si un autre appareil écrit en même temps). */
const syncNow = (cb, tries) => {
  const code = famille(); cb = cb || (() => {});
  if (!SYNC_ON() || !code) return cb('off');
  if (sync.busy) { sync.again = true; return cb('busy'); }
  sync.busy = true; tries = tries || 0;
  const end = e => { sync.busy = false; if (e) sync.err = e; else { sync.err = ''; sync.ok = Date.now(); }
    if (e === 'conflit' && tries < 3) return syncNow(cb, tries + 1);
    if (sync.again) { sync.again = false; syncSoon(500); } cb(e); };
  fetchDoc(code, (e, rem, upd) => {
    if (e) return end(e);
    const loc = jget(KMAIN), base = jget(KBASE);
    const l = loc && loc.cards ? loc : null;          /* sauvegarde effacée sur l'appareil : on reprend celle en ligne */
    const merged = mergeSave(l ? base : null, l, rem) || {comp:null, cards:{}, worn:[], seen:{}};
    if (rem && same(merged, rem)) { if (applyMerged(l, merged)) sync.again = true; return end(''); }
    putDoc(code, merged, upd, e2 => { if (e2) return end(e2); if (applyMerged(l, merged)) sync.again = true; end(''); });
  });
};
const syncSoon = ms => { if (!SYNC_ON() || !famille()) return; clearTimeout(sync.t); sync.t = setTimeout(() => syncNow(), ms == null ? 3000 : ms); };
const save = () => { try { localStorage.setItem(SKEY(), JSON.stringify(store)); } catch (e) {} if (profil === 'main') syncSoon(); };
/* --- Temps de jeu (pour le Suivi) : compté écran allumé, pendant le jeu seulement (pas les écrans des parents ni le dodo),
   et plus après 2 minutes sans aucune touche. Rangé par jour dans store.temps (secondes), partagé par la synchro. --- */
const IDLE = 120000, TICK = 5000;
let horsJeu = false, lastTouch = Date.now(), tLast = Date.now(), tSec = 0;
const p2 = n => (n < 10 ? '0' : '') + n;
const dayKey = d => d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate());
const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const flushTemps = () => {
  const s = Math.round(tSec); tSec = 0; if (s < 1 || !store) return;
  const t = store.temps || (store.temps = {}), k = dayKey(new Date()), old = dayKey(addDays(new Date(), -120));
  t[k] = (t[k] || 0) + s;
  for (const j in t) if (j < old) delete t[j];
  try { localStorage.setItem(SKEY(), JSON.stringify(store)); } catch (e) {}   /* partagé à la prochaine synchro, sans réseau à chaque fois */
};
['keydown', 'touchstart', 'mousedown'].forEach(e => document.addEventListener(e, () => { lastTouch = Date.now(); }, true));
setInterval(() => { const now = Date.now(), dt = Math.min(Math.max(now - tLast, 0), TICK * 2); tLast = now;
  if (!document.hidden && !horsJeu && now - lastTouch < IDLE) tSec += dt / 1000;
  if (tSec >= 30) flushTemps(); }, TICK);
document.addEventListener('visibilitychange', () => { tLast = Date.now(); if (document.hidden) flushTemps(); else lastTouch = Date.now(); });
/* Code à 9 chiffres, tiré au hasard ; on vérifie qu'il est libre avant de le prendre. */
const newCode = () => { let s = ''; const a = new Uint8Array(12); try { (window.crypto || window.msCrypto).getRandomValues(a); } catch (e) { for (let i=0;i<12;i++) a[i] = Math.floor(Math.random()*256); }
  for (let i=0; i<12 && s.length<9; i++) if (a[i] < 250) s += a[i] % 10; while (s.length < 9) s += Math.floor(Math.random()*10); return s[0]==='0' ? '1'+s.slice(1) : s; };
const createFamily = (cb, tries) => { const code = newCode(); tries = tries || 0;
  fetchDoc(code, (e, rem) => { if (e) return cb(e); if (rem) return tries < 4 ? createFamily(cb, tries+1) : cb('net');
    const loc = jget(KMAIN) || {comp:null, cards:{}, worn:[], seen:{}};
    putDoc(code, loc, 0, e2 => { if (e2) return cb(e2); lsSet(KCODE, code); lsSet(KBASE, JSON.stringify(loc)); sync.ok = Date.now(); sync.err = ''; cb('', code); }); }); };
const joinFamily = (code, cb) => fetchDoc(code, (e, rem) => { if (e) return cb(e); if (!rem) return cb('inconnu');
  lsSet(KCODE, code); lsSet(KBASE, null); syncNow(cb); });
const leaveFamily = () => { lsSet(KCODE, null); lsSet(KBASE, null); };
const fmtCode = c => c ? c.slice(0,3)+' '+c.slice(3,6)+' '+c.slice(6) : '';
/* --- Mise à jour disponible : le jeu compare sa version (injectée par build.js depuis AndroidManifest.xml)
   au fichier version.json publié avec chaque version sur GitHub Pages. Silencieux sans réseau ou en cas d'erreur. --- */
const APP_V = window.ARDOISE_V || {code:0, nom:''};
const MAJ_URL = 'https://le108eme.github.io/Ardoise/';
const MAJ_DL = 'le108eme.github.io/Ardoise/ardoise.apk';   /* adresse à taper dans Downloader */
const ANDROID = !!window.ArdoiseMaj;                          /* pont de l'app Android (MainActivity) */
let maj = null, majVu = 0;                                    /* maj = {code, nom} quand une version plus récente est en ligne */
const majDot = () => '<i class="majdot"></i>';
const checkMaj = () => {
  if (!APP_V.code || Date.now() - majVu < 3600000) return; majVu = Date.now();
  http('GET', MAJ_URL + 'version.json?t=' + Date.now(), null, (s, t) => {
    if (s !== 200) { majVu = 0; return; }
    let v = null; try { v = JSON.parse(t); } catch (e) {}
    if (!v || !(+v.versionCode > APP_V.code)) return;
    maj = {code: +v.versionCode, nom: String(v.version || '')};
    const g = scr.querySelector('[data-act=reg]'); if (g && !g.querySelector('.majdot')) g.insertAdjacentHTML('beforeend', majDot());
  });
};
setTimeout(checkMaj, 4000);
document.addEventListener('visibilitychange', () => { if (!document.hidden) { syncSoon(300); checkMaj(); } });
window.__ardoiseReprise = () => { syncSoon(300); checkMaj(); };
setInterval(() => { if (!document.hidden) syncSoon(0); }, 120000);
const setLecon = () => { const m = /lecon=([^&?#]+)/.exec(location.hash + location.search); if (m) { store.lecon = decodeURIComponent(m[1]); save(); } };
const SHOW_ALL = /[?&]toutes/.test(location.search) || location.hash==='#toutes';
const owns = id => !!store.seen[id];
/* Déco posée dans la chambre (store.deco) et cartes pas encore mises (store.fresh) : tenue = portée (store.worn). */
/* déco qui partagent un emplacement : une seule à la fois */
const DPLACE = {cactus:'plante', dino:'doudou', dessin:'cadre', champignon:'lampe', boule:'bocal', aurore:'ciel'};
const dplace = id => DPLACE[id] || id;
const poseDeco = id => { const d = decoOn(); for (const k in d) if (k!==id && dplace(k)===dplace(id)) delete d[k]; d[id] = 1; };
const decoOn = () => { if (!store.deco) { store.deco = {}; GIFT_IDS.forEach(id=>{ if (GIFTS[id].type==='deco' && owns(id)) store.deco[id] = 1; }); } return store.deco; };
const isOn = id => GIFTS[id].type==='tenue' ? has(store.worn, id) : GIFTS[id].type==='deco' ? !!decoOn()[id] : false;
const freshOf = type => Object.keys(store.fresh||{}).filter(id=>GIFTS[id] && owns(id) && !isOn(id) && (!type || GIFTS[id].type===type));
const markFresh = ids => { const f = store.fresh || (store.fresh = {}); ids.forEach(id=>{ if (!isOn(id)) f[id] = 1; }); S.nn = null; };
const dot = n => n ? `<i class="ndot">${iconSvg('sparkle','#1a1020',1)}</i>` : '';
/* cartes d'une rubrique rangées de la moins rare à la plus rare */
const byRarity = type => GIFT_IDS.filter(id=>GIFTS[id].type===type).map((id,i)=>[id,i]).sort((a,b)=>(RAR[GIFTS[a[0]].r].n-RAR[GIFTS[b[0]].r].n)||(a[1]-b[1])).map(x=>x[0]);
const inAlbum = id => SHOW_ALL || owns(id);
const stock = id => store.cards[id]||0;
const ownedCount = () => GIFT_IDS.filter(owns).length;
const cid = () => store.comp || 'pingouin';
const CP = () => COMP[cid()];

/* ================= animations douces du décor =================
   Chaque morceau animé est un petit calque HTML (div + svg) posé au-dessus du dessin fixe.
   On n'anime que transform et opacity : la scène n'est jamais redessinée (fluide sur TV et vieil iPad).
   Réglage « réduire les animations » : rien ne bouge, chaque morceau reste à sa place, visible. */
const fxOn = () => !(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
const n1 = v => Math.round(v*10)/10;
const anim = (name, dur, delay, ease) => { const v = `${name} ${n1(dur)}s ${ease||'ease-in-out'} ${n1(delay||0)}s infinite`; return `-webkit-animation:${v};animation:${v};`; };
const orig = o => `-webkit-transform-origin:${o};transform-origin:${o};`;
/* calque animé : boîte (L,T,W,H) en px de la scène, dessin dans le repère vb (par défaut le même) */
const fxBox = (L,T,W,H,inner,st,vb) => `<div class="fx" style="left:${n1(L)}px;top:${n1(T)}px;width:${n1(W)}px;height:${n1(H)}px;${st||''}"><svg viewBox="${vb||[n1(L),n1(T),n1(W),n1(H)].join(' ')}" xmlns="http://www.w3.org/2000/svg">${inner}</svg></div>`;
/* idem pour un morceau de déco : (x,y,w,h) dans le repère 100x100 de la carte, posé à sa place (slot) */
const fxPart = (s,x,y,w,h,inner,st) => { const u = s[2]/100; return fxBox(s[0]+x*u, s[1]+y*u, w*u, h*u, inner, st, [x,y,w,h].join(' ')); };
const starAt = (x,y,s,c) => g(x,y,s/40,ICON.star(FI(c||A.butter)));

/* ================= chambre ================= */
const GUIRL = range(13).map(i=>{ const x=500+i*690/12, fr=((x-500)%230)/230; return [x, 30+160*fr*(1-fr)+14, [A.peach,A.butter,A.mint,A.lilac,A.pink][i%5]]; });
const guirlandeRoom = () => `<path d="M500 30 Q615 110 730 30 Q845 110 960 30 Q1075 110 1190 30" stroke="#3a3444" stroke-width="5" fill="none"/>`;
/* ampoules : leur lumière monte et descend doucement, en vague le long du fil */
const guirlandeFx = () => GUIRL.map((b,i)=>fxBox(b[0]-30, b[1]-30, 60, 60,
  `<circle cx="${n1(b[0])}" cy="${n1(b[1])}" r="24" fill="${b[2]}" opacity=".12"/><circle cx="${n1(b[0])}" cy="${n1(b[1])}" r="13" fill="${F(b[2])}"/>`,
  anim('fxBulb', 5.2, -(13-i)*.4))).join('');
const AURORE = [[A.mint,70,.22],[A.lilac,110,.18],[A.pink,150,.14]];
const auroraRoom = () => '';
/* aurore : les rubans ondulent lentement de gauche à droite */
const auroraFx = () => AURORE.map((c,i)=>fxBox(-200, c[1]-70, 2000, 140,
  `<path d="M-900 ${c[1]} Q-680 ${c[1]-70} -460 ${c[1]} T-20 ${c[1]} T420 ${c[1]} T860 ${c[1]} T1300 ${c[1]} T1740 ${c[1]}" stroke="${c[0]}" stroke-width="${46-i*8}" fill="none" stroke-linecap="round" opacity="${c[2]}"/>`,
  anim('fxAur', 16+i*3, -i*5))).join('');
const SKY = (()=>{ const a=[]; let sd=3; const r=()=>{ sd=(sd*9301+49297)%233280; return sd/233280; };
  for(let i=0;i<34;i++) a.push([480+r()*1100, 20+r()*240, 10+r()*22]); return a; })();
const starrySky = () => `<rect x="460" width="1140" height="320" fill="url(#moonglow)" opacity=".5"/>`;
/* ciel étoilé : chaque étoile scintille à son rythme */
const starrySkyFx = () => SKY.map((p,i)=>fxBox(p[0], p[1], p[2], p[2], ICON.star(FI(A.butter)), anim('fxTw', 3.4+(i%5)*.9, -((i*1.7)%6)), '0 0 40 40')).join('');
/* horloge murale : vraie heure */
const CLK = [1325,108,58];
const clkAngles = () => { const d=new Date(), m=d.getMinutes()+d.getSeconds()/60; return [((d.getHours()%12)+m/60)*30, m*6]; };
const clockSvg = () => { const [cx,cy,r]=CLK, a=clkAngles();
  return `<g><circle cx="${cx+6}" cy="${cy+10}" r="${r}" fill="#000" opacity=".35"/>
    <circle cx="${cx}" cy="${cy}" r="${r}" fill="${F(A.lilac)}"/><circle cx="${cx}" cy="${cy}" r="${r-11}" fill="${F('#fff1e6')}"/>
    ${range(12).map(i=>{ const t=i*Math.PI/6, big=i%3===0, r1=r-17, r2=r1-(big?9:5);
      return `<line x1="${(cx+Math.sin(t)*r1).toFixed(1)}" y1="${(cy-Math.cos(t)*r1).toFixed(1)}" x2="${(cx+Math.sin(t)*r2).toFixed(1)}" y2="${(cy-Math.cos(t)*r2).toFixed(1)}" stroke="#5f4cb0" stroke-width="${big?5:3}" stroke-linecap="round"/>`; }).join('')}
    <line class="clk-h" x1="${cx}" y1="${cy}" x2="${cx}" y2="${cy-24}" stroke="#2a1f3d" stroke-width="7" stroke-linecap="round" transform="rotate(${a[0].toFixed(1)} ${cx} ${cy})"/>
    <line class="clk-m" x1="${cx}" y1="${cy}" x2="${cx}" y2="${cy-38}" stroke="#2a1f3d" stroke-width="4.5" stroke-linecap="round" transform="rotate(${a[1].toFixed(1)} ${cx} ${cy})"/>
    <circle cx="${cx}" cy="${cy}" r="6" fill="${A.peach}"/></g>`; };
setInterval(()=>{ const a=clkAngles(), set=(cls,v)=>{ const l=document.querySelectorAll('.'+cls); for(let i=0;i<l.length;i++) l[i].setAttribute('transform',`rotate(${v.toFixed(1)} ${CLK[0]} ${CLK[1]})`); };
  set('clk-h',a[0]); set('clk-m',a[1]); }, 10000);
/* lit (cadre) et compagnon endormi : mêmes dessins dans la chambre et sur la planche des compagnons */
const BED_FRAME = () => `<ellipse cx="1320" cy="728" rx="250" ry="22" fill="#000" opacity=".45"/>
    <rect x="1100" y="560" width="440" height="160" rx="40" fill="${F('#7d5440')}"/><rect x="1480" y="400" width="66" height="320" rx="33" fill="${F('#9c6b50')}"/>
    <rect x="1110" y="520" width="420" height="64" rx="32" fill="${F('#f6f1ea')}"/>
    <rect x="1378" y="462" width="136" height="74" rx="37" fill="${F('#fff1e6')}"/>`;
/* endormi : couché sous la couverture, la tête sur l'oreiller, une patte posée sur la couverture */
const bedSleep = (id, worn) => { const c = COMP[id];
  return `<path d="M1110 566 H1318 Q1372 528 1436 534 Q1480 540 1480 584 V660 Q1480 690 1450 690 H1140 Q1110 690 1110 660Z" fill="${F(A.lilac)}"/>
    ${range(5).map(i=>`<circle cx="${1160+i*55}" cy="${606+(i%2)*38}" r="7" fill="#fff" opacity=".35"/>`).join('')}
    <path d="M1330 566 Q1372 530 1436 536" stroke="#fff" stroke-opacity=".25" stroke-width="6" fill="none" stroke-linecap="round"/>
    <ellipse cx="1388" cy="556" rx="24" ry="13" transform="rotate(-18 1388 556)" fill="${F(c.arm)}"/>
    <g transform="translate(1444 486) scale(1.4) rotate(-8) translate(-50 -50)">${headOf(id,'sleep',(worn||[]).filter(a=>SLOT[a]==='tete'||SLOT[a]==='oreille'))}</g>`; };
const roomSvg = (o) => {
  o=o||{}; const sleep=!!o.sleep, skip=o.skip||'';
  const deco = id => owns(id) && id!==skip && GIFTS[id].slot && decoOn()[id];
  const lamp = deco('lampe') || deco('champignon');
  let back = `<rect width="1600" height="640" fill="url(#wall)"/>
    <path d="M122 398 L458 398 L670 640 L-30 640Z" fill="url(#beam)"/>
    <rect y="640" width="1600" height="260" fill="url(#floor)"/>
    ${range(7).map(i=>`<path d="M${i*260-40} 640 L${i*310-230} 900" stroke="#000" stroke-opacity=".25" stroke-width="3"/>`).join('')}
    <path d="M0 640 H1600" stroke="#2e2433" stroke-width="5"/>
    <ellipse cx="760" cy="752" rx="420" ry="56" fill="#000" opacity=".35"/>
    <ellipse cx="760" cy="745" rx="400" ry="52" fill="url(#rug)"/><ellipse cx="760" cy="745" rx="330" ry="34" fill="none" stroke="${A.peach}" stroke-opacity=".35" stroke-width="7" stroke-dasharray="2 20" stroke-linecap="round"/>
    <rect x="540" y="300" width="340" height="20" rx="10" fill="${F('#7d5440')}"/>
    <rect x="565" y="226" width="26" height="74" rx="6" fill="${F(A.mint)}"/><rect x="597" y="240" width="26" height="60" rx="6" fill="${F(A.peach)}"/><rect x="629" y="232" width="22" height="68" rx="6" fill="${F(A.lilac)}" transform="rotate(8 640 300)"/>
    ${BED_FRAME()}
    ${o.noClock?'':clockSvg()}`;
  /* fx : morceaux animés, posés au-dessus du dessin fixe (même ordre que le dessin) */
  /* deux étages : le ciel étoilé et l'aurore animés passent sous la déco ; les autres morceaux animés sont au-dessus */
  let fxLow = '', fx = lamp ? fxBox(555,0,520,520,`<circle cx="815" cy="260" r="260" fill="url(#warm)"/>`,anim('fxGlow',9,-3)) : '', front = '';
  if (deco('ciel')) { back += starrySky(); fxLow += starrySkyFx(); }
  if (deco('aurore')) { back += auroraRoom(); fxLow += auroraFx(); }
  GIFT_IDS.forEach(id=>{ const G=GIFTS[id]; if(G.type==='deco' && !G.special && deco(id)){ const s=G.slot; front+=g(s[0],s[1],s[2]/100,G.svg(true)); if(G.fx) fx+=G.fx(s); }});
  if (deco('guirlande')) { front += guirlandeRoom(); fx += guirlandeFx(); }
  let bed = '';
  if (sleep) bed += bedSleep(cid(), store.worn);
  else {
    bed += `<path d="M1110 548 H1440 Q1468 548 1468 578 V660 Q1468 690 1440 690 H1140 Q1110 690 1110 660Z" fill="${F(A.lilac)}"/>
    ${range(5).map(i=>`<circle cx="${1160+i*55}" cy="${600+(i%2)*40}" r="7" fill="#fff" opacity=".35"/>`).join('')}`;
  }
  const win = `<circle cx="290" cy="250" r="300" fill="url(#moonglow)"/>
    <rect x="122" y="102" width="336" height="296" rx="50" fill="${F('#7d5440')}"/>
    <rect x="134" y="114" width="312" height="272" rx="40" fill="url(#sky)"/>
    ${icon('moon',300,140,100,A.butter)}<circle cx="190" cy="180" r="5" fill="${A.butter}"/><circle cx="230" cy="300" r="4" fill="${A.butter}"/><circle cx="390" cy="330" r="6" fill="${A.butter}"/><circle cx="170" cy="350" r="3" fill="${A.butter}"/>
    <path d="M290 114 V386 M134 250 H446" stroke="#7d5440" stroke-width="9"/>`;
  const dim = sleep ? ' style="opacity:.45"' : '';
  if (!fxLow) return `<svg viewBox="0 0 1600 900" xmlns="http://www.w3.org/2000/svg"><rect width="1600" height="900" fill="#000"/>
    <g opacity="${sleep?.45:1}">${back}${front}</g>${win}<g opacity="${sleep?.92:1}">${bed}</g>${sleep?`<g class="zz">${zz(1330,350,A.lilac,1)}</g>`:''}</svg>${fx?`<div class="fxs"${dim}>${fx}</div>`:''}`;
  return `<svg viewBox="0 0 1600 900" xmlns="http://www.w3.org/2000/svg"><rect width="1600" height="900" fill="#000"/>
    <g opacity="${sleep?.45:1}">${back}</g></svg><div class="fxs"${dim}>${fxLow}</div>
    <svg class="fxtop" viewBox="0 0 1600 900" xmlns="http://www.w3.org/2000/svg"><g opacity="${sleep?.45:1}">${front}</g>${win}<g opacity="${sleep?.92:1}">${bed}</g>${sleep?`<g class="zz">${zz(1330,350,A.lilac,1)}</g>`:''}</svg>${fx?`<div class="fxs"${dim}>${fx}</div>`:''}`;
};

/* ================= son et voix ================= */
let ac = null;
const audio = () => { try { if(!ac){ const AC=window.AudioContext||window.webkitAudioContext; if(AC) ac=new AC(); } if(ac&&ac.state==='suspended') ac.resume(); } catch(e){} return ac; };
const tones = (notes, type, vol) => { const c=audio(); if(!c) return; let t=c.currentTime+.02;
  notes.forEach(n=>{ const o=c.createOscillator(), gn=c.createGain(); o.type=type||'sine'; o.frequency.value=n[0];
    gn.gain.setValueAtTime(0,t); gn.gain.linearRampToValueAtTime(vol||.18,t+.02); gn.gain.exponentialRampToValueAtTime(.001,t+n[1]);
    o.connect(gn); gn.connect(c.destination); o.start(t); o.stop(t+n[1]+.05); t+=n[2]!=null?n[2]:n[1]*.7; }); };
const sfx = {
  good:()=>tones([[660,.25,.1],[880,.25,.1],[1320,.5]],'sine',.16),
  oops:()=>tones([[392,.25,.18],[330,.4]],'triangle',.12),
  gift:()=>tones([[523,.2,.12],[659,.2,.12],[784,.2,.12],[1047,.6]],'sine',.15),
  pop:()=>tones([[880,.1]],'sine',.08),
  tick:()=>tones([[1200,.06]],'sine',.06),
  rip:()=>tones([[200,.08,.04],[260,.08,.04],[320,.08,.04],[420,.3]],'sawtooth',.05),
  card:r=>{ const n=RAR[r].n; tones(n===1?[[700,.2]]:n===2?[[700,.15,.1],[1050,.35]]:n===3?[[600,.15,.1],[900,.15,.1],[1200,.5]]:[[523,.15,.1],[659,.15,.1],[784,.15,.1],[1047,.15,.1],[1319,.8]],'sine',.15); },
  night:()=>tones([[784,.5,.35],[659,.5,.35],[523,.9]],'sine',.1),
};
const synth = window.speechSynthesis;
let frVoice = null;
const pickVoice = () => { if(!synth) return; const vs=synth.getVoices()||[]; let best=null;
  vs.forEach(v=>{ const l=(v.lang||'').toLowerCase().replace('_','-'); if(l.indexOf('fr')===0){ let sc=l==='fr-fr'?2:1; if(/amélie|amelie|thomas|google|audrey|marie/i.test(v.name)) sc+=1; if(!best||sc>best.sc) best={v:v,sc:sc}; } });
  frVoice = best ? best.v : null; };
if (synth) { pickVoice(); if ('onvoiceschanged' in synth) synth.onvoiceschanged = pickVoice; }
let sayId = 0;
const say = (text, cb) => {
  const id = ++sayId; let done=false; const fin=()=>{ if(done||id!==sayId) return; done=true; if(cb) cb(); };
  if (!text) { fin(); return; }
  if (!synth || !window.SpeechSynthesisUtterance) { setTimeout(fin, 600 + text.length*55); return; }
  try { synth.cancel(); } catch(e){}
  setTimeout(()=>{ if(id!==sayId) return;
    const u=new SpeechSynthesisUtterance(text.replace(/[«»]/g,'')); u.lang='fr-FR'; if(frVoice) u.voice=frVoice; u.rate=.9; u.pitch=1.15;
    u.onend=fin; u.onerror=fin; synth.speak(u);
    setTimeout(fin, 2500 + text.length*90);
  }, 80);
};
/* signale l'absence de voix (navigateur TV sans synthèse vocale) */
setTimeout(()=>{ const ok = synth && window.SpeechSynthesisUtterance && synth.getVoices && synth.getVoices().length;
  if (ok) return; const n=document.createElement('div'); n.id='novoice';
  n.innerHTML = synth ? 'Aucune voix française installée sur cet appareil' : 'Ce navigateur ne sait pas lire à voix haute';
  document.getElementById('stage').appendChild(n); }, 2500);
const hush = () => { sayId++; try { if(synth) synth.cancel(); } catch(e){} };

/* ================= scène, focus, entrées ================= */
const stage = document.getElementById('stage');
const scr = document.getElementById('screen');
const fit = () => { const W=window.innerWidth, H=window.innerHeight, s=Math.min(W/1600,H/900);
  const tr=`translate(${Math.round((W-1600*s)/2)}px,${Math.round((H-900*s)/2)}px) scale(${s})`; stage.style.webkitTransform=tr; stage.style.transform=tr; };
window.addEventListener('resize', fit); window.addEventListener('orientationchange', ()=>setTimeout(fit,300)); fit();

let actions = {}, onBack = null, cur = null, armed = null, busy = false, timers = [], onSide = null;
const later = (fn, ms) => { const t=setTimeout(fn, ms); timers.push(t); return t; };
const $ = id => document.getElementById(id);
const all = sel => Array.prototype.slice.call(scr.querySelectorAll(sel));
const focusables = () => all('.f').filter(el=>!el.classList.contains('off') && !el.classList.contains('nonav') && el.style.display!=='none');
const isKbd = () => document.body.classList.contains('kbd');
/* sélectionner = lire à voix haute ; valider = OK ou second appui */
/* légende sous le chemin : l'intitulé de la pierre choisie (data-cap) */
const showCap = el => { const c = $('scap'), t = el && el.getAttribute('data-cap'); if (!c || t == null) return; c.innerHTML = t; c.className = 'abs scap on'; };
const arm = el => { if (armed && armed!==el) armed.classList.remove('armed'); armed = el; if (el) { el.classList.add('armed'); showCap(el); say(el.getAttribute('data-say')); } };
const disarm = () => { if (armed) armed.classList.remove('armed'); armed = null; };
const setFocus = (el, quiet) => {
  if (cur) cur.classList.remove('focus'); cur = el || null; if (!cur) return; cur.classList.add('focus');
  if (quiet) return;
  if (cur.classList.contains('sel2')) arm(cur);
  else { disarm(); if (isKbd() && cur.getAttribute('data-say')) say(cur.getAttribute('data-say')); }
};
const center = el => { const r=el.getBoundingClientRect(); return {x:r.left+r.width/2, y:r.top+r.height/2}; };
const move = (dx, dy) => {
  const list = focusables(); if (!list.length) return;
  if (!cur || list.indexOf(cur) < 0) { setFocus(list[0]); return; }
  const c = center(cur); let best=null, bs=Infinity;
  list.forEach(el=>{ if(el===cur) return; const p=center(el), vx=p.x-c.x, vy=p.y-c.y, main=dx?vx*dx:vy*dy; if(main<=4) return;
    const s = main + (dx?Math.abs(vy):Math.abs(vx))*2.2; if(s<bs){bs=s;best=el;} });
  if (best) { setFocus(best); sfx.tick(); }
};
const activate = el => {
  if (!el || busy || el.classList.contains('off')) return;
  if (el.classList.contains('sel2') && armed !== el) { setFocus(el, true); arm(el); sfx.tick(); return; }
  const fn = actions[el.getAttribute('data-act')]; if (fn) fn(el.getAttribute('data-arg'), el);
};
const saveName = () => { const i = document.getElementById('kidname'); if (i) { const v = i.value.replace(/^\s+|\s+$/g,''); if (v !== (store.child||'')) { store.child = v; save(); } } };
document.addEventListener('input', saveName); document.addEventListener('change', saveName);
const show = (html, opt) => {
  opt = opt || {}; timers.forEach(clearTimeout); timers=[]; busy=false; cur=null; armed=null; onSide=opt.side||null;
  if (opt.horsJeu && !horsJeu) flushTemps(); horsJeu = !!opt.horsJeu;
  scr.className=''; scr.innerHTML = html; void scr.offsetWidth; scr.className='fade';
  actions = opt.actions || {}; onBack = opt.back || null;
  const first = (opt.focus && scr.querySelector(opt.focus)) || focusables()[0]; setFocus(first, true);
};
document.addEventListener('keydown', e => {
  const k = e.keyCode; let used = true;
  const ae = document.activeElement;
  if (ae && ae.tagName === 'INPUT') { if (k===13 || k===27 || k===40 || k===38) { ae.blur(); e.preventDefault(); } return; }
  if (!isKbd()) document.body.classList.add('kbd');
  if ((k===37||k===39) && onSide && cur && cur.getAttribute('data-side')) { if(!busy) onSide(k===37?-1:1); }
  else if (k===37) move(-1,0); else if (k===39) move(1,0); else if (k===38) move(0,-1); else if (k===40) move(0,1);
  else if (k===13 || k===32 || k===23) { audio(); activate(cur); }
  else if (k===27 || k===8 || k===4 || k===10009 || k===461) { if (onBack && !busy) onBack(); }
  else used = false;
  if (used) e.preventDefault();
});
const touchMode = () => document.body.classList.remove('kbd');
document.addEventListener('touchstart', touchMode, true);
document.addEventListener('mousedown', touchMode, true);
scr.addEventListener('click', e => {
  let el = e.target; while (el && el !== scr && !(el.classList && el.classList.contains('f'))) el = el.parentNode;
  if (el && el !== scr) { audio(); if (!el.classList.contains('sel2')) setFocus(el, true); activate(el); }
});
document.addEventListener('touchmove', e => { if (!document.body.classList.contains('boardmode')) e.preventDefault(); }, {passive:false});

/* ================= éléments d'interface ================= */
const pos = (x,y,w,h) => `left:${x}px;top:${y}px;width:${w}px;${h!=null?`height:${h}px;`:''}`;
/* touchOnly : visible au doigt, hors des flèches (la télécommande a sa touche Retour, et on garde 4 choix au plus). */
const backBtn = touchOnly => `<div class="f round${touchOnly?' nonav':''}" data-act="back" style="${pos(40,40,110,110)}" data-say="Retour">${iconSvg('back',A.fg,1)}</div>`;
const speakBtn = (x,y) => `<div class="f round fill" data-act="repeat" style="${pos(x,y,110,110)}" data-say="">${iconSvg('speaker','#000',1)}</div>`;
const compDiv = (x,y,w,m,pose,cls) => `<div id="pompon" class="${cls||''}" style="${pos(x,y,w,w*PB.h/PB.w)}">${compSvg(cid(),m,pose,store.worn)}</div>`;
const setMood = (m,pose,anim) => { const p=$('pompon'); if(!p) return; p.innerHTML=compSvg(cid(),m,pose,store.worn);
  if (anim) { p.classList.remove('hop','hop2','wiggle','breathe'); void p.offsetWidth; p.classList.add(anim); } };
const BCLS = {}; BCLS[A.mint] = ' bc-mint'; BCLS[A.lilac] = ' bc-lilac'; BCLS[A.peach] = ' bc-peach';
const bubble = (id,x,y,w,txt,col,hide) => `<div id="${id}" class="bubble${hide?' hide':''}${BCLS[col]||''}" style="${pos(x,y,w)}${col?`border-color:${col};`:''}">${txt}</div>`;
const setBubble = (txt,col) => { const b=$('bub'); if(!b) return; b.innerHTML=txt; if(col) { b.style.borderColor=col; b.classList.remove('bc-mint','bc-lilac','bc-peach'); if (BCLS[col]) b.classList.add(BCLS[col].substr(1)); } b.classList.remove('hide'); };
const sparkle = (x,y,n) => { n=n||6; for(let i=0;i<n;i++){ const d=document.createElement('div'); const a=i/n*Math.PI*2, r=90+Math.random()*60, s=40+Math.random()*30;
  d.className='obj spark'; d.style.cssText=pos(x+Math.cos(a)*r-s/2, y+Math.sin(a)*r-s/2, s, s)+`-webkit-animation-delay:${i*.06}s;animation-delay:${i*.06}s`;
  d.innerHTML=iconSvg('star',[A.butter,A.peach,A.mint,A.lilac][i%4]); scr.appendChild(d); setTimeout(()=>{ if(d.parentNode) d.parentNode.removeChild(d); }, 1600); } };
const confetti = n => { const cols=[A.peach,A.mint,A.lilac,A.butter,A.pink]; for(let i=0;i<(n||40);i++){ const d=document.createElement('div'), du=2.2+Math.random()*1.6, de=Math.random()*1.2;
  d.className='confetti'; d.style.cssText=`left:${Math.random()*1600}px;top:-40px;background:${cols[i%5]};-webkit-animation-delay:${de}s;animation-delay:${de}s;-webkit-animation-duration:${du}s;animation-duration:${du}s`;
  scr.appendChild(d); setTimeout(()=>{ if(d.parentNode) d.parentNode.removeChild(d); }, 5000); } };
const collection = (x, y) => `<div class="abs pill" style="${pos(x||40,y||40,250,84)}"><div class="abs" style="${pos(18,12,60,60)}">${iconSvg('album',A.peach)}</div><div class="abs" style="left:92px;top:18px;font-size:40px;font-weight:600;color:${A.peach}">${ownedCount()} / ${GIFT_IDS.length}</div></div>`;

/* ================= cartes ================= */
/* effets des cartes épiques et légendaires */
const TWSTAR = '<svg viewBox="0 0 20 20"><path d="M10 0 Q11 9 20 10 Q11 11 10 20 Q9 11 0 10 Q9 9 10 0Z"/></svg>';
const TWPOS = {epique:[[8,8,0],[78,14,.8],[14,44,1.6],[82,48,.4],[50,4,1.2]]};  // mêmes étincelles pour épiques et légendaires
const cardFx = r => (r==='epique'||r==='legendaire') ? `<div class="cfx">${TWPOS.epique.map(p=>`<i class="ctw" style="left:${p[0]}%;top:${p[1]}%;-webkit-animation-delay:${p[2]}s;animation-delay:${p[2]}s">${TWSTAR}</i>`).join('')}</div>` : '';
const RAYS = `<div class="crays"><svg viewBox="-50 -50 100 100">${range(12).map(i=>`<path d="M0 0 L-5 -50 L5 -50Z" fill="#ffe7a8" opacity=".5" transform="rotate(${i*30})"/>`).join('')}</svg></div>`;
const gems = r => range(4).map(i=>`<i class="gem${i<RAR[r].n?' on':''}"></i>`).join('');
const cardFace = (id,small) => { const G=GIFTS[id], r=G.r;
  return `<div class="face"><div class="art"><div class="glowbg"></div>${r==='legendaire'?RAYS:''}${giftSvg(id)}</div>${cardFx(r)}<div class="cname" style="font-size:${G.name.length>14?(small?19:26):G.name.length>10?(small?22:30):(small?30:40)}px">${G.name}</div>
    ${small?'':`<div class="rar">${RAR[r].label}</div>`}<div class="gems">${gems(r)}</div>${GIFTS[id].type==='miam'?`<div class="dup${stock(id)?'':' empty'}">${stock(id)}</div>`:(stock(id)>1&&!small?`<div class="dup">×${stock(id)}</div>`:'')}</div>`; };
const cardBack = col => `<div class="back${col?' bk-'+col:''}"><div class="emb">${compSvg(cid(),'happy','up',[])}</div></div>`;

/* ================= utilitaires ================= */
const shuffle = a => { a=a.slice(); for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); const t=a[i]; a[i]=a[j]; a[j]=t; } return a; };
const pick = a => a[Math.floor(Math.random()*a.length)];
const rnd = (a,b) => a + Math.floor(Math.random()*(b-a+1));

/* ================= session ================= */
const S = {kind:'mix', mission:[], i:0, ex:null, err:0, gift:null, plays:0, drawn:[]};

/* --- 0. Choisir son compagnon (carrousel : 3 boutons seulement) --- */
/* --- 0. Le prénom de l'enfant : une étape à part, avant le choix du compagnon (ou depuis le Suivi). --- */
function screenName(then, back) {
  hush();
  const ok = () => { saveName(); const i = $('kidname'); if (i) i.blur(); sfx.pop(); then(); };
  show(`<div class="layer bgex"></div>${back?backBtn():''}
    <div class="abs title" style="${pos(0,110,1600)}text-align:center;color:${A.peach}">Comment tu t’appelles ?</div>
    <div class="abs small" style="${pos(0,210,1600)}text-align:center;font-size:34px;color:${A.muted}">Demande à un grand de t’aider à l’écrire.</div>
    <div class="f namebox big" data-act="name" data-say="Ton prénom" style="${pos(450,330,700,150)}"><span class="nlab">Ton prénom</span><input id="kidname" type="text" maxlength="16" autocomplete="off" autocapitalize="words" spellcheck="false" placeholder="…" value="${(store.child||'').replace(/"/g,'')}"></div>
    <div class="f btn mint" data-act="ok" data-say="C’est moi" style="${pos(560,600,480)}">C’est moi !</div>
    ${back?'':`<div class="f btn ghost" data-act="skip" data-say="Plus tard" style="${pos(1180,760,380)}font-size:44px">Plus tard</div>`}`,
    {focus:'.namebox', back:back||null, actions:{back:back||(()=>{}), name:()=>{ const i=$('kidname'); if (i) i.focus(); }, ok:ok, skip:()=>{ sfx.pop(); then(); }}});
  later(()=>say('Bonjour ! Comment tu t’appelles ? Demande à un grand de t’aider à écrire ton prénom.'), 400);
}
let compIdx = 0;
function screenChoose(firstTime, backTo) {
  const goBack = backTo || screenWake;
  compIdx = Math.max(0, COMP_IDS.indexOf(cid()));
  const draw = () => { const id=COMP_IDS[compIdx], c=COMP[id];
    $('cc').innerHTML = `<div class="abs cbody" style="${pos(90,40,340,340*PB.h/PB.w)}">${compSvg(id,'happy','up',[])}</div><div class="abs cname2">${c.name}</div>`;
    $('cc').setAttribute('data-say', c.art);
    all('.pdot').forEach((d,i)=>{ d.className='pdot'+(i===compIdx?' on':''); });
    ['l','r'].forEach((s,k)=>{ const n=COMP_IDS.length, j=(compIdx+(k?1:-1)+n)%n; $('peek'+s).innerHTML=compSvg(COMP_IDS[j],'open','',[]); }); };
  const side = d => { compIdx=(compIdx+d+COMP_IDS.length)%COMP_IDS.length; draw(); sfx.tick(); const c=$('cc'); c.classList.remove('pop'); void c.offsetWidth; c.classList.add('pop'); say(COMP[COMP_IDS[compIdx]].art); };
  show(`<div class="layer bgex"></div>
    <div class="abs title" style="${pos(0,40,1600)}text-align:center;color:${A.peach}">Choisis ton compagnon</div>
    <div class="abs peek" id="peekl" style="${pos(150,330,220,220*PB.h/PB.w)}"></div>
    <div class="abs peek" id="peekr" style="${pos(1230,330,220,220*PB.h/PB.w)}"></div>
    <div class="f round big" data-act="prev" style="${pos(330,400,130,130)}" data-say="Précédent">${iconSvg('back',A.fg,1)}</div>
    <div class="f ccard" id="cc" data-act="pick" data-side="1" style="${pos(540,150,520,620)}"></div>
    <div class="f round big" data-act="next" style="${pos(1140,400,130,130)}" data-say="Suivant">${iconSvg('next',A.fg,1)}</div>
    <div class="abs" style="${pos(800-COMP_IDS.length*22,822,COMP_IDS.length*44,30)}">${range(COMP_IDS.length).map(i=>`<i class="pdot" style="left:${i*44}px"></i>`).join('')}</div>
    ${firstTime?'':backBtn()}`,
    {focus:'#cc', side:side, back:firstTime?null:goBack, actions:{
      prev:()=>side(-1), next:()=>side(1), back:goBack,
      pick:()=>{ const id=COMP_IDS[compIdx]; store.comp=id; save(); sfx.gift(); hush(); busy=true;
        $('cc').classList.add('chosen'); sparkle(800,420,10); say(`Super ! Moi c'est ${COMP[id].name}. On va bien s'amuser !`);
        later(()=>screenWake(), 2400); } }});
  draw();
  later(()=>say(firstTime?`Bonjour${NOM()} ! Choisis ton compagnon avec les flèches. Voici ${COMP[COMP_IDS[compIdx]].art}.`:`Voici ${COMP[COMP_IDS[compIdx]].art}.`), 400);
}

/* --- 1. Accueil : le compagnon vit sa petite vie --- */
const PET_W = 280, PET_Y = 380, PET_MIN = 180, PET_MAX = 1150;
const mine = a => a.replace(/^les /,'mes ').replace(/^le /,'mon ').replace(/^la /,'ma ').replace(/^l’/,'mon ');
const THOUGHTS = ['La la la…', 'Tiens, un papillon !', 'Je compte : 1, 2, 3…', 'Qu’est-ce qu’on fait aujourd’hui ?', 'Hop, une petite danse !', 'J’aime bien ma chambre.'];
const POKES = ['Hihi ! Ça chatouille !', 'Coucou !', 'Tu viens jouer avec moi ?', 'Hé ! Tu m’as trouvé !'];
let pet = {x:600, dir:1, last:''};
function screenWake() {
  S.nn = null;
  if (!store.comp) return store.child || store.nameAsked ? screenChoose(true) : (store.nameAsked = 1, save(), screenName(()=>screenChoose(true)));
  hush(); const c = CP();
  pet.x = rnd(400, 900);
  show(`<div class="layer">${roomSvg()}</div><div class="layer vignette"></div>
    <div id="walker" class="f pet" data-act="poke" data-say="${c.name}" style="${pos(pet.x,PET_Y,PET_W,PET_W*PB.h/PB.w)}">
      <div id="flip" class="flip${pet.dir<0?' left':''}"><div id="pompon" class="breathe" style="${pos(0,0,PET_W,PET_W*PB.h/PB.w)}">${compSvg(cid(),'open','',store.worn)}</div></div></div>
    ${bubble('bub',0,250,520,'',null,true)}
    ${profil==='admin'?'<div class="abs testbadge" style="left:40px;top:36px">Admin</div>':''}
    <div class="f round reg" data-act="reg" style="${pos(1440,60,96,96)}" data-say="Réglages">${iconSvg('gear','#8a8296',1)}${maj?majDot():''}</div>
    <div class="f btn peach" data-act="wake" style="${pos(500,755,600)}font-size:48px" data-say="Jouer avec ${c.name}">Jouer avec ${c.name}</div>
    <div class="f round" data-act="path" style="${pos(1170,760,110,110)}" data-say="Le chemin">${iconSvg('flag',A.butter)}</div>
    <div class="f round" data-act="album" style="${pos(1340,760,110,110)}" data-say="Mon album">${iconSvg('album',A.peach)}${dot(freshOf().length)}</div>`,
    {focus:'[data-act=wake]', actions:{wake:()=>{ hush(); sfx.gift(); afterWake(); }, album:()=>screenAlbum(), path:()=>screenPath(), reg:screenReglages, poke:petPoke}});
  later(()=>{ petSay(`Coucou${NOM()} !`); say(`Coucou${NOM()} ! Tu viens jouer avec moi ?`); }, 500);
  later(petIdle, 4200);
}
const petSay = (txt, col, ms) => { const b=$('bub'); if(!b) return;
  const x = Math.max(30, Math.min(1600-560, pet.x + PET_W/2 - 90)); b.style.left = x+'px';
  setBubble(txt, col||A.peach); later(()=>{ if($('bub')) $('bub').classList.add('hide'); }, ms||2600); };
const petWalk = (x, cb) => { const w=$('walker'), f=$('flip'); if(!w) return;
  x = Math.max(PET_MIN, Math.min(PET_MAX, x)); const d = x > pet.x ? 1 : -1, dist = Math.abs(x - pet.x);
  pet.dir = d; f.className = 'flip walk' + (d<0?' left':''); setMood('open','');
  const t = Math.max(.8, dist/320); w.style.webkitTransition = w.style.transition = `left ${t}s ease-in-out`;
  w.style.left = x+'px'; pet.x = x;
  later(()=>{ if($('flip')) $('flip').className = 'flip' + (d<0?' left':''); if (cb) cb(); }, t*1000); };
function petIdle() {
  if (!$('walker')) return;
  const deco = GIFT_IDS.filter(id=>GIFTS[id].type==='deco' && isOn(id) && GIFTS[id].slot && !GIFTS[id].special);
  const miam = GIFT_IDS.filter(id=>GIFTS[id].type==='miam' && stock(id)>0);
  const opts = ['walk','walk','dance','think','nap'];
  if (deco.length) opts.push('deco','deco');
  if (store.worn.length) opts.push('outfit');
  if (miam.length) opts.push('hungry');
  let k = pick(opts); if (k===pet.last && k!=='walk') k='walk'; pet.last = k;
  let next = rnd(3800, 6000);
  if (k==='walk') petWalk(pet.x + (Math.random()<.5?-1:1)*rnd(220,520));
  else if (k==='dance') { setMood('happy','up','wiggle'); petSay('La la la ♪', A.butter); later(()=>setMood('happy','up','wiggle'), 900); later(()=>setMood('open',''), 2000); }
  else if (k==='think') { setMood('wow','','hop'); petSay(pick(THOUGHTS), A.lilac); later(()=>setMood('open',''), 1800); }
  else if (k==='nap') { setMood('sleep',''); petSay('Zzz…', A.lilac, 3200); later(()=>setMood('open','','hop'), 3600); next += 2000; }
  else if (k==='deco') { const id=pick(deco), s=GIFTS[id].slot;
    petWalk(s[0] + s[2]/2 > 800 ? s[0] - PET_W + 10 : s[0] + s[2] - 10, ()=>{ setMood('happy','up','hop'); sparkle(s[0]+s[2]/2, s[1]+s[2]/2, 6); petSay(`J’aime bien ${mine(GIFTS[id].art)} !`); }); next += 1500; }
  else if (k==='outfit') { const id=pick(store.worn); setMood('happy','up','wiggle'); petSay(`Tu as vu ${mine(GIFTS[id].art)} ?`, A.mint); }
  else if (k==='hungry') { setMood('open','up'); petSay('J’ai un petit creux…', A.peach); }
  later(petIdle, next);
}
function petPoke() {
  const t = pick(POKES); setMood('happy','up','hop'); sfx.pop(); sparkle(pet.x+PET_W/2, PET_Y+120, 5); petSay(t); say(t);
  later(()=>setMood('open',''), 1400);
}

/* --- 1b. Goûter : donner un Miam du stock --- */
function afterWake() {
  const inStock = GIFT_IDS.filter(id=>GIFTS[id].type==='miam' && stock(id)>0).sort((a,b)=>stock(b)-stock(a)).slice(0,3);
  const today = new Date().toDateString();
  if (!inStock.length || store.snackDay === today) return screenRoom();
  const speech = `Bonjour${NOM()} ! J'ai un petit creux… Tu me donnes quelque chose ?`;
  const cards = inStock.map((id,k)=>`<div class="f card up r-${GIFTS[id].r}" data-act="give" data-arg="${id}" data-say="${GIFTS[id].art}" style="${pos(560+k*310,340,260,364)}"><div class="inner">${cardFace(id)}</div></div>`).join('');
  show(`<div class="layer">${roomSvg()}</div><div class="layer vignette"></div><div class="layer veil"></div>
    ${backBtn()}${compDiv(150,330,300,'open','up','hop')}
    ${bubble('bub',450,80,640,"J'ai un petit creux…<br><span style=\"color:${A.mint}\">Tu me donnes quelque chose ?</span>")}
    ${cards}
    ${speakBtn(40,760)}
    <div class="f btn ghost" data-act="later" style="${pos(1180,760,380)}font-size:44px" data-say="Plus tard">Plus tard</div>`,
    {focus:'.card', back:screenWake, actions:{back:()=>{ hush(); screenWake(); }, repeat:()=>say(speech), give:id=>{ hush(); sfx.pop(); store.snackDay=today; save(); S.gift=id; S.snack=true; screenPlay(); }, later:()=>{ hush(); store.snackDay=today; save(); screenRoom(); }}});
  later(()=>say(speech), 400);
}

/* --- 2. Chambre : l'envie et le type de séance --- */
const ENVIES = ["J'ai envie d'une nouvelle carte !", 'On gagne un paquet de cartes ?', "Je me demande ce qu'il y a dans les paquets…"];
function screenRoom() {
  const env = pick(ENVIES);
  const speech = `Bonjour${NOM()} ! ${env} Fais 5 exercices avec moi et tu pourras ouvrir un paquet. Tu veux faire de la lecture, du calcul, ou un mélange des deux ?`;
  show(`<div class="layer">${roomSvg()}</div><div class="layer vignette"></div>
    ${compDiv(600,370,310,'happy','up','hop')}
    ${bubble('bub',900,190,600,env)}
    ${backBtn()}
    ${speakBtn(40,760)}
    <div class="f btn mint seg" data-act="go" data-arg="read" style="${pos(200,760,420)}" data-say="Lecture"><span class="tico ion">${iconSvg('read','#1a1020',1)}</span><span class="tico ioff">${iconSvg('read',A.mint)}</span>Lecture</div>
    <div class="f btn butter seg" data-act="go" data-arg="mix" style="${pos(650,760,420)}" data-say="Mélange"><span class="tico ion">${iconSvg('bag','#1a1020',1)}</span><span class="tico ioff">${iconSvg('bag',A.butter)}</span>Mélange</div>
    <div class="f btn peach seg" data-act="go" data-arg="calc" style="${pos(1100,760,420)}" data-say="Calcul"><span class="tico ion">${iconSvg('abacus','#1a1020',1)}</span><span class="tico ioff">${iconSvg('abacus',A.peach)}</span>Calcul</div>`,
    {focus:'[data-arg=mix]', back:screenWake, actions:{back:()=>{ hush(); screenWake(); }, repeat:()=>say(speech), go:k=>{ sfx.pop(); S.kind=k; S.free=null; startMission(); }}});
  later(()=>say(speech), 500);
}

/* --- 3. Mission --- */
const READ = ['son','syllabe','mot'];
let flipStart = false;
/* Première mission avec de la lecture : test discret. Le compagnon demande de l'aide pour des sons
   de plus en plus avancés (ordre commun à la plupart des méthodes) et s'arrête dès qu'elle hésite. */
const PALIERS = [
  {t:'son', tg:['a','i','o','u'], pool:['a','i','o','u','é','e'], pass:'u/e'},
  {t:'syllabe', c:['l','r','f','v','p'], v:['a','i','o','u'], pass:'ccv'},
  {t:'syllabe', c:['m','t','n','d','b','ch'], v:['a','i','o','u','é'], pass:'d'},
  {t:'son', tg:['ou','on','au','eu','an'], pool:['ou','on','au','eu','an','o','u','in'], pass:'an'},
  {t:'son', tg:['in','oi','ai','gn'], pool:['in','oi','ai','gn','on','an','ou','eu'], pass:'ai'}];
function startMission() {
  const r = shuffle(READ), c = calcPicks(3);
  const test = !S.free && !store.placed && S.kind !== 'calc';
  S.place = test ? {steps: S.kind==='read' ? [0,1,2,3,4] : [0,2,4], k:0, done:false} : null;
  if (test) r[0] = r[1] = r[2] = 'P';
  if (S.kind==='read') S.mission = test ? ['P','P','P','P','P'] : r.concat(shuffle(READ).slice(0,2));
  else if (S.free) S.mission = range(5).map(()=>S.free.t==='c' ? 'm:'+S.free.id : 'S:'+S.free.id);
  else if (S.kind==='calc') S.mission = calcPicks(5);
  else { flipStart = !flipStart; S.mission = flipStart ? [r[0],c[0],r[1],c[1],r[2]] : [c[0],r[0],c[1],r[1],c[2]]; }
  if (!test && !S.free) addFragile();
  S.res = []; S.i = 0; nextExercise();
}
/* Révision automatique : une leçon ratée (erreur avant la bonne réponse) devient « fragile ».
   Elle revient dans 1 à 2 exercices sur 5 au plus, jusqu'à 3 réussites du premier coup d'affilée. */
const FRAG_OK = 3;
const fragile = () => store.fragile || (store.fragile = {});
const fragSons = id => { const K = known(); return LV[id]!=null && LV[id] <= lecon() ? LECONS[LV[id]][1].filter(g=>GL[g]===id && K.indexOf(g)>=0) : []; };
const fragList = isL => Object.keys(fragile()).filter(id=>isL ? fragSons(id).length : (MV[id]!=null && MV[id] <= leconMath()))
  .sort((a,b)=>{ const st = store.stats||{}, r = id => { const t = st[id]; return t && t.n ? t.ok/t.n : 1; }; return r(a)-r(b); });
function addFragile() {
  let room = 2; const used = {};
  const put = (isL, id) => { if (!room || used[id]) return; const idx = S.mission.map((m,i)=>(isL ? READ.indexOf(m)>=0 : /^m:/.test(m)) ? i : -1).filter(i=>i>=0);
    const free = idx.filter(i=>!/^F:/.test(S.mission[i]) && S.mission[i]!=='m:'+id); if (!free.length) return;
    S.mission[pick(free)] = isL ? 'F:'+id : 'm:'+id; used[id] = 1; room--; };
  const L = S.kind!=='calc' ? fragList(true) : [], M = S.kind!=='read' ? fragList(false) : [];
  for (let k=0; k<2; k++) { if (L[k]) put(true, L[k]); if (M[k]) put(false, M[k]); }
}
const markFragile = (track, first) => { const f = fragile();
  if (!first) f[track] = 0; else if (f[track]!=null) { f[track]++; if (f[track] >= FRAG_OK) delete f[track]; } };
const placeEnd = lv => { S.place.done = true; store.placed = 1; if (lv) store.lecon = lv; startAt(lecon()); save(); };
/* Après chaque séance : 2 séances sans faute => leçon suivante ; 2 séances difficiles => leçon précédente */
function adapt() {
  const ad = store.adapt || (store.adapt = {});
  [['lect', LECONS, lecon, 'lecon'], ['calc', MATHS, leconMath, 'leconMath']].forEach(([k, list, cur, key])=>{
    const rs = (S.res||[]).filter(x=>x.a===k); if (rs.length < 2) return;
    const ok = rs.filter(x=>x.ok).length / rs.length, a = ad[k] || (ad[k] = {up:0, down:0});
    if (ok === 1) { a.up++; a.down = 0; } else if (ok < .5) { a.down++; a.up = 0; } else { a.up = a.down = 0; }
    const L = cur();
    if (a.up >= 2 && L < list.length-1) { store[key] = list[L+1][0]; a.up = 0; }
    if (a.down >= 2 && L > 0) { store[key] = list[L-1][0]; a.down = 0; }
  });
  save();
}
function nextExercise0() {
  if (S.i >= 5) return missionPath(screenPacks);
  let id = S.mission[S.i];
  /* Jamais deux fois la même question d'affilée, et on évite les 3 dernières (surtout quand peu de sons sont connus) */
  const gen = fn => { const H = S.hist || (S.hist = []); let ex, k;
    for (let t=0; t<14; t++) { ex = fn(); const g = ex.opts.filter(o=>o.good)[0]; k = ex.prompt + '|' + (g ? g.html : '');
      if (H.indexOf(k) < 0 || (t >= 9 && H[H.length-1] !== k)) break; }
    H.push(k); if (H.length > 3) H.shift(); return ex; };
  if (id === 'P' && S.place && !S.place.done) { const st = S.place.steps[S.place.k], P = PALIERS[st];
    S.ex = gen(()=>GEN[P.t](P)); S.ex.palier = st; if (!S.place.k) S.ex.speech = `Tu peux m'aider${NOM()} ? Je ne me souviens plus. ` + S.ex.speech; }
  else if (/^S:/.test(id)) { const lid = id.substr(2), gs = LV[lid]!=null ? LECONS[LV[lid]][1].filter(g=>['es','et','ë','eau','om','ê','yn','ym','sc','œu'].indexOf(g)<0) : []; S.ex = gs.length ? gen(()=>GEN.son({tg:gs, pool:gs.concat(shuffle(known()).slice(0,3)), lid:lid})) : gen(()=>GEN.son()); }
  else if (/^F:/.test(id)) { const lid = id.substr(2), gs = fragSons(lid); S.ex = gs.length ? gen(()=>GEN.son({tg:gs, pool:known()})) : gen(()=>GEN[pick(READ)]()); }
  else { if (id === 'P') id = pick(READ); const id0 = id; S.ex = gen(()=>GEN[id0]()); }
  S.err = 0; renderExercise(S.ex);
}
/* Un exercice qui ne peut pas se construire ne doit jamais bloquer la séance : on en prend un autre. */
function nextExercise() {
  try { nextExercise0(); }
  catch (e) { if (S.i >= 5) { busy = false; return screenWake(); } try { console.log('exercice', e && e.message); S.ex = GEN.son(); S.err = 0; renderExercise(S.ex); } catch (e2) { busy = false; screenWake(); } }
}

const PICS = {
  lune:['moon',A.lilac,'la lune'], livre:['book',A.mint,'le livre'], lettre:['mail',A.butter,'la lettre'], soleil:['sun',A.butter,'le soleil'],
  pomme:['apple',A.pink,'la pomme'], poisson:['fish',A.peach,'le poisson'], balle:['ball',A.mint,'la balle'], bol:['bowl',A.mint,'le bol'],
  cadeau:['gift',A.peach,'le cadeau'], cloche:['bell',A.butter,'la cloche'], 'cœur':['heart',A.pink,'le cœur'], 'gâteau':['cake',A.butter,'le gâteau'],
  micro:['mic',A.peach,'le micro'], 'étoile':['star',A.butter,"l'étoile"], crayon:['pencil',A.butter,'le crayon'], chemise:['shirt',A.lilac,'la chemise'],
  'école':['school',A.mint,"l'école"], cadenas:['lock',A.lilac,'le cadenas'],
};
/* ================= Lecture : progression Kit et Siam (Hachette, éd. 2024) ================= */
/* Chaque leçon : id, graphèmes, mot(s)-repère(s). L'ordre est celui du sommaire du manuel. */
const LECONS = [
  ['a/é',['a','é'],'abricot / épée'], ['i/o',['i','o'],'pile / orange / pomme'], ['l',['l'],'lapin'], ['r',['r'],'robe'],
  ['u/e',['u','e'],'tulipe / cerise'], ['f',['f'],'fée'], ['j',['j'],'jus'], ['ou',['ou'],'hibou'], ['v',['v'],'vélo'], ['p',['p'],'parapluie'],
  ['ccv',[],'frites'], ['es/et',['es','et'],'volet'],
  ['m',['m'],'main'], ['t',['t'],'tasse'], ['ch',['ch'],'cheminée'], ['b',['b'],'biberon'], ['n',['n'],'natte'], ['è',['è','ê','ë'],'chèvre / forêt / Noël'],
  ['d',['d'],'dragon'], ['au',['au','eau'],'gaufre / chapeau'], ['on',['on','om'],'ballon / pompier'], ['eu',['eu'],'fleur / feu'],
  ['s',['s'],'stylo'], ['s-z',['s'],'rose'], ['an',['an','am','en','em'],'tente / lampe'], ['c-k',['c'],'carotte'], ['c-s',['c'],'ciseaux'],
  ['g',['g'],'gâteau'], ['g-j',['g'],'girafe'], ['in',['in','im','un','um'],'dauphin / parfum'], ['ph',['ph'],'photographe'],
  ['z',['z'],'zèbre'], ['oi',['oi'],'roi'], ['gn',['gn'],'montagne'], ['k',['k','q','ch'],'kiwi / quille / orchidée'], ['ti',['ti'],'potion'],
  ['e-è',['e'],'sel / escargot'], ['ai',['ai','ei','er','ez'],'lait / reine / potager'], ['ill',['ill','ail','eil','ouil','euil'],'billes'], ['oin',['oin','ouin'],'coin / pingouin'],
  ['ain',['ain','ein','ym','yn'],'pain / ceinture / cymbales'], ['ui',['ui'],'nuit'], ['y',['y'],'cygne / tuyau'], ['ç',['ç','sc'],'scie / hameçon'],
  ['œ',['œ','œu'],'œil / œuf'], ['ien',['ien'],'chien'], ['x',['x'],'taxi / xylophone'], ['w',['w'],'wapiti / wagon']];
const LV = {}; LECONS.forEach((l,i)=>{ LV[l[0]] = i; });
/* leçon atteinte : par défaut la fin de la période 2 (eu), réglable avec #lecon=xx */
/* Sans réglage : niveau supposé d'après le mois de l'année scolaire (sept. = 0 … juin = 9, été = début) */
const moisCP = () => { const m = new Date().getMonth(); return m >= 8 ? m-8 : m <= 5 ? m+4 : 0; };
const LECON_MOIS = ['u/e','p','n','eu','s-z','g-j','oi','ai','ain','w'];
const lecon = () => { const v = store.lecon; return LV[v]!=null ? LV[v] : LV[LECON_MOIS[moisCP()]]; };

/* Niveau d'un mot = la leçon la plus avancée qu'il demande (null si illisible pour la méthode). */
const VOY = 'aeiouyéèêëàâîïôûœ';
const isV = ch => ch && VOY.indexOf(ch) >= 0;
function motNiveau(w) {
  w = w.toLowerCase().replace(/[âà]/g,'a').replace(/[îï]/g,'i').replace(/ô/g,'o').replace(/û/g,'u');
  let i = 0, lv = 0; const n = w.length;
  const up = k => { const v = LV[k]; if (v == null) throw 0; if (v > lv) lv = v; };
  const nasal = j => !isV(w[j]) && w[j] !== 'n' && w[j] !== 'm';
  try {
    while (i < n) {
      const r = w.slice(i), c = w[i], nx = w[i+1];
      if (i === n-2 && (r === 'es' || r === 'et') && i > 0) { up('es/et'); i += 2; continue; }
      if (i === n-2 && (r === 'er' || r === 'ez') && i > 0) { up('ai'); i += 2; continue; }
      if (i === n-1 && i > 0 && 'stdpx'.indexOf(c) >= 0 && !(c === 's' && false)) { up('es/et'); i++; continue; }
      let m;
      if ((m = /^(ouil|euil|ill|ail|eil)/.exec(r)) && (m[1] !== 'ill' || i > 0)) { up('ill'); i += m[1].length; continue; }
      if (/^ien/.test(r) && nasal(i+3)) { up('ien'); i += 3; continue; }
      if (/^(oin|ouin)/.test(r)) { up('oin'); i += r[1]==='u'?4:3; continue; }
      if (/^(ain|ein)/.test(r) && nasal(i+3)) { up('ain'); i += 3; continue; }
      if (/^eau/.test(r)) { up('au'); i += 3; continue; }
      if (/^œu/.test(r)) { up('œ'); i += 2; continue; }
      if (/^(au|ou|eu|oi|ui|ai|ei|ch|ph|gn|qu)/.test(r)) {
        const g = r.slice(0,2); up({au:'au',ou:'ou',eu:'eu',oi:'oi',ui:'ui',ai:'ai',ei:'ai',ch:'ch',ph:'ph',gn:'gn',qu:'k'}[g]); i += 2; continue; }
      if (/^(on|om)/.test(r) && nasal(i+2)) { up('on'); i += 2; continue; }
      if (/^(an|am|en|em)/.test(r) && nasal(i+2)) { up('an'); i += 2; continue; }
      if (/^(in|im|un|um|yn|ym)/.test(r) && nasal(i+2)) { up(c==='y'?'ain':'in'); i += 2; continue; }
      if (/^ti[aoe]/.test(r) && i > 0) { up('ti'); i += 2; continue; }
      if (isV(c)) {
        const v = {a:'a/é','é':'a/é',i:'i/o',o:'i/o',u:'u/e','è':'è','ê':'è','ë':'è',y:'y','œ':'œ'}[c];
        if (c === 'e') {
          const a1 = w[i+1], a2 = w[i+2];
          if (i === n-1) { up('u/e'); i++; continue; }
          if (a1 && a2 && !isV(a1) && !isV(a2) && !(a1 !== a2 && 'lr'.indexOf(a2) >= 0) ) { up('e-è'); i++; continue; }
          if (a1 && !isV(a1) && i+2 === n && 'stdpz'.indexOf(a1) < 0) { up('e-è'); i++; continue; }
          up('u/e'); i++; continue; }
        up(v); i++; continue; }
      if (c === 'h') { i++; continue; }
      const dbl = nx === c ? 2 : 1;
      if (c === 's') up(isV(w[i-1]) && isV(w[i+1]) && dbl === 1 ? 's-z' : 's');
      else if (c === 'c') up('eiyéèê'.indexOf(nx) >= 0 ? 'c-s' : 'c-k');
      else if (c === 'g') up('eiyéèê'.indexOf(nx) >= 0 ? 'g-j' : 'g');
      else if (c === 'ç') up('ç');
      else up({l:'l',r:'r',f:'f',j:'j',v:'v',p:'p',m:'m',t:'t',b:'b',n:'n',d:'d',z:'z',k:'k',x:'x',w:'w'}[c]);
      const after = w[i+dbl]; if ((after === 'l' || after === 'r') && after !== c && i+dbl < n-0 && isV(w[i+dbl+1])) up('ccv');
      i += dbl;
    }
  } catch(e) { return null; }
  return lv;
}

/* Banque de mots (sans article). Le niveau est calculé, rien à tenir à jour à la main. */
const MOTS = ('lire rire rue lila rôle ira ' +
  'fée fil file four fou foule joli jolie jus joue jour loupe roue roule ' +
  'vélo vole vue rive lave vie ravi olive louve avion livre vivre ' +
  'papa pile purée pull pou poule pur parole épée pipe lapin pirate ' +
  'frite trou plume prune bravo arbre fleur ' +
  'volet poulet jouet filet ' +
  'ami mal mur mule lime rime mari moule mamie pomme fumée rame ' +
  'tortue tomate tulipe tirelire patte tapis moto rapide pâte ' +
  'chat chou vache ruche mouche niche riche bouche cheval chéri ' +
  'bébé bol balle robe bulle boule bobo biberon barbe ' +
  'lune une natte menu minute numéro nature ' +
  'mère père frère chèvre rêve tête fête forêt bête fève élève ' +
  'dé date dame malade dodo domino dune dur idée ride radis madame ' +
  'auto chapeau bateau rideau taureau beau peau eau marteau poteau taupe épaule jaune chaud ' +
  'ballon bouton mouton melon pompon nombre ombre rond monde ronde jupon lion bonbon pont ' +
  'feu jeu bleu peur beurre cheveu neveu meuble peluche deux ' +
  'sac stylo salade sapin rose valise tente lampe enfant maman ' +
  'carotte canard café gâteau girafe dauphin parfum ' +
  'zèbre roi poire montagne kiwi potion lait reine billes coin pain nuit chien taxi').split(' ');
const MOTS_LV = {}; MOTS.forEach(w=>{ const l = motNiveau(w); if (l != null) MOTS_LV[w] = l; });

/* Comment dire un graphème : on dit son SON, jamais le nom de la lettre (b = « beu », pas « bé »).
   La voix de l'appareil lit du texte : chaque son est donc écrit comme un petit mot qu'elle prononce
   à coup sûr (« eux » et non « eu », lu « u » ; « hein » et non « in », lu à l'anglaise…).
   Les consonnes portent un petit « eu » : aucune voix de synthèse ne sait dire une consonne seule.
   Tableau complet et vérification à l'oreille : #sons (planche des sons). */
const GSAY = {
  /* voyelles */
  a:'a', i:'i', o:'o', u:'u', y:'i', e:'euh', 'é':'hé', 'è':'est', 'ê':'est', 'ë':'est',
  ou:'ou', au:'au', eau:'au', eu:'eux', 'œ':'euh', 'œu':'euh', oi:'oie', ui:'hui',
  ai:'est', ei:'est', es:'est', et:'est', er:'hé', ez:'hé',
  on:'on', om:'on', an:'an', am:'an', en:'an', em:'an',
  in:'hein', im:'hein', ain:'hein', ein:'hein', ym:'hein', yn:'hein', un:'un', um:'un',
  oin:'ouin', ouin:'ouin', ien:'hien',
  ill:'yeu', ail:'aïe', eil:'eille', ouil:'ouille', euil:'euille',
  /* consonnes */
  l:'leu', r:'reu', f:'feu', ph:'feu', j:'jeu', v:'veu', p:'peu', m:'meu', t:'teu', ch:'cheu',
  b:'beu', n:'neu', d:'deu', s:'seu', 'ç':'seu', sc:'seu', z:'zeu', c:'keu', k:'keu', q:'keu',
  g:'gueu', gn:'gneu', ti:'si', x:'ksse', w:'oueu' };
const REP = {ail:'éventail', eil:'soleil', ouil:'grenouille', euil:'feuille', ez:'nez', e:'cerise'};
LECONS.forEach(l=>{ const ws = l[2].split(' / '); l[1].forEach((g,k)=>{ if (REP[g]) return; const hit = ws.filter(w=>w.toLowerCase().indexOf(g)>=0)[0]; REP[g] = hit || ws[Math.min(k, ws.length-1)]; }); });
/* Leçons où une lettre déjà vue prend un autre son (rose, ciseaux, girafe, sel) */
const LSAY = {'s-z':['s','zeu','rose'], 'c-s':['c','seu','ciseaux'], 'g-j':['g','jeu','girafe'], 'e-è':['e','est','sel']};
const sonSay = (g, lid) => { const L = LSAY[lid]; return L && L[0] === g ? L[1] : GSAY[g] || g; };
const gSay = (g, lid) => { const L = LSAY[lid]; return `${sonSay(g, lid)}, comme dans le mot ${L && L[0] === g ? L[2] : REP[g]}`; };
/* Syllabe C+V : écrite telle quelle, sauf les cas qu'une voix lirait comme un mot anglais ou un sigle
   (to, do, fan, man, bin, gin…) : « an » → « ant », « in » → « int », « o » → « ô ». */
const sylSay = s => { const c = /^(ch|gn|ph)/.test(s) ? s.slice(0,2) : s.charAt(0), v = s.slice(c.length);
  return c + ({an:'ant', 'in':'int', o:'ô'}[v] || v); };
/* Premier son d'un mot (pour l'indice « commence par… ») */
const SON1 = ['eau','ch','ph','gn','qu','ou','au','eu','oi','on','om','an','am','en','em','in','im','un','um','ai','ei'];
const firstSon = w => { const k = SON1.filter(g=>w.indexOf(g)===0 && !(/[nm]$/.test(g) && /[aeiouyéèênm]/.test(w.charAt(g.length))))[0];
  if (k) return k === 'qu' ? 'q' : k;
  const c = w.charAt(0), nx = w.charAt(1);
  if (c === 'c' && 'eiyéèê'.indexOf(nx) >= 0) return 's';
  if (c === 'g' && 'eiyéèê'.indexOf(nx) >= 0) return 'j';
  return c; };
/* graphèmes connus (sans doublons de son trop rares) */
const known = () => { const out = []; LECONS.slice(0, lecon()+1).forEach(l=>l[1].forEach(g=>{ if (out.indexOf(g)<0 && ['es','et','ë','eau','om','ê','yn','ym','sc','œu'].indexOf(g)<0) out.push(g); })); return out; };
const recent = () => { const out = []; LECONS.slice(Math.max(0,lecon()-5), lecon()+1).forEach(l=>l[1].forEach(g=>{ if(out.indexOf(g)<0 && ['es','et','ë','eau','om','ê','yn','ym','sc','œu'].indexOf(g)<0) out.push(g); })); return out.length ? out : known(); };
const GL = {}; LECONS.forEach(l=>l[1].forEach(g=>{ if (GL[g]==null) GL[g] = l[0]; }));
const SV = ['a','é','i','o','u','ou','au','on','eu','è','an','in','oi'];
const SC = ['l','r','f','j','v','p','m','t','ch','b','n','d','s','g','z'];
const COLS = [A.peach, A.mint, A.lilac, A.butter];
const OBJS = [['fish',A.peach,'poissons','poisson',0],['star',A.butter,'étoiles','étoile',1],['apple',A.pink,'pommes','pomme',1],['ball',A.mint,'balles','balle',1]];
/* accords pour la voix : o[3] = singulier, o[4] = 1 si féminin */
const deO = o => (/^[aeiouéèêh]/i.test(o[2]) ? "d'" : 'de ') + o[2];          /* de poissons, d'étoiles */
const nbO = (n, o) => n === 1 ? (o[4] ? 'une ' : 'un ') + o[3] : n + ' ' + o[2];  /* 1 pomme → une pomme */
const tousO = o => o[4] ? 'toutes les' : 'tous les';
const dzN = k => k === 1 ? 'une dizaine' : k + ' dizaines';
/* toujours 4 cases : d'abord ±1 et ±2, puis plus loin (±3, ±4…) si on touche le bord de la plage */
const numOpts = (n, lo, hi) => { const ok = v => v>=lo && v<=hi, c = shuffle([n-2,n-1,n+1,n+2].filter(ok));
  for (let d=3; c.length<3 && d<=8; d++) shuffle([n-d,n+d].filter(ok)).forEach(v=>c.push(v));
  return shuffle([n].concat(c.slice(0,3))); };

/* barres de dizaines + unités (centrées sur cx) */
/* Barres de dizaine = 10 ronds identiques aux unités, posés dans une barre plus sombre (trait fin entre eux).
   RH = hauteur d'une barre ; y = haut du groupe. */
const RH = 275;
const rods = (d, u, cx, y, col) => { col = col || A.peach; const w = d*44 + (u ? (d?16:0) + Math.ceil(u/5)*30 : 0); let x = cx - w/2, h = '';
  for (let i=0;i<d;i++) { h += `<div class="rod" style="left:${x+i*44}px;top:${y}px;background:${mix(col,'#000000',.45)}">${range(10).map(()=>`<i style="background:${col}"></i>`).join('')}</div>`; }
  x += d ? d*44 + 16 : 0;
  for (let i=0;i<u;i++) h += `<div class="unit" style="left:${x+Math.floor(i/5)*30}px;top:${y+4+(i%5)*27}px;background:${col}"></div>`;
  return h; };
const bigOpts = (n, alt) => { const c = [alt, n+1, n-1, n+10, n-10].filter((v,i,a)=>v!==n && v>=0 && v<=120 && a.indexOf(v)===i); return shuffle([n].concat(c.slice(0,3))); };
const GEN = {
  son(P) {
    const tg = pick(P ? P.tg : recent()), lid = P && P.lid, gS = g => gSay(g, lid);
    /* pas de distracteur qui se dit pareil (ai / è, ç / s…) : une seule bonne réponse à l'oreille */
    const pool = (P ? P.pool : known()).filter(g=>g!==tg && sonSay(g, lid)!==sonSay(tg, lid));
    const heard = [sonSay(tg, lid)], picks = shuffle(pool).filter(g=>{ const k = sonSay(g, lid); if (heard.indexOf(k)>=0) return false; heard.push(k); return true; });
    const opts = shuffle([tg].concat(picks.slice(0,3)));
    return { track:(lid && LSAY[lid] && LSAY[lid][0]===tg ? lid : GL[tg]), color:A.mint, prompt:'Écoute le son.<br>Quelles lettres l’écrivent ?',
      speech:`Écoute : ${gS(tg)}. Quelles lettres font ce son ? Touche les lettres pour les écouter.`,
      visual:`<div class="f round fill big2" data-act="speak" data-say="${gS(tg)}" style="${pos(840,220,240,240)}">${iconSvg('speaker','#000',1)}</div>`,
      opts: opts.map(g=>({html:`<div class="t" style="font-size:${g.length>2?96:120}px">${g}</div>`, say:gS(g), good:g===tg})),
      hint1:()=>`Écoute encore : ${gS(tg)}. Essaie encore !`,
      hint2:()=>tg.length > 1 ? `Ce son s'écrit avec ${tg.length} lettres, comme dans le mot ${REP[tg]}. Trouve-les !` : `Cherche la lettre qui fait ${sonSay(tg, lid)}. Essaie encore !` };
  },
  syllabe(P) {
    const K = known(), cs = P ? P.c : SC.filter(c=>K.indexOf(c)>=0), vs0 = P ? P.v : SV.filter(v=>K.indexOf(v)>=0);
    if (!cs.length) return GEN.son();   /* leçons a/é et i/o : aucune consonne vue, on travaille les sons */
    const cons = pick(cs), voy = pick(vs0), good = cons+voy;
    /* g devant é, è, i se dit « jeu » (girafe) */
    const cSay = gSay(cons, cons==='g' && /^[éèi]/.test(voy) ? 'g-j' : null);
    const vs = shuffle(vs0.filter(v=>v!==voy)), c2 = shuffle(cs.filter(c=>c!==cons))[0] || cons;
    const opts = shuffle([good, cons+vs[0], cons+(vs[1]||vs[0]), c2+voy, cons+(vs[2]||vs[0])].filter((x,i,a)=>a.indexOf(x)===i).slice(0,4));
    const fs = Math.max(cons.length + voy.length, 2) > 3 ? 96 : 120;
    return { track:(LV[GL[cons]]>LV[GL[voy]]?GL[cons]:GL[voy]), color:A.mint, prompt:'Assemble les lettres.<br>Quelle syllabe ça fait ?',
      speech:`Écoute : ${cSay}. Et ${gSay(voy)}. Ensemble, ça fait quelle syllabe ?`,
      visual:`<div id="l1" class="f letter" data-act="speak" data-say="${cSay}" style="${pos(560,195,200,220)}color:${A.peach};font-size:${cons.length>1?120:170}px">${cons}</div>
        <div id="lp" class="big" style="${pos(760,230,100)}font-size:130px;color:${A.dim}">+</div>
        <div id="l2" class="f letter" data-act="speak" data-say="${gSay(voy)}" style="${pos(860,195,200,220)}color:${A.butter};font-size:${voy.length>1?120:170}px">${voy}</div>
        <div id="le" class="big" style="${pos(1060,230,100)}font-size:130px;color:${A.dim}">=</div>
        <div class="abs qbox" style="${pos(1180,210,180,190)}"><div class="big" style="${pos(0,10,168)}font-size:130px">?</div></div>`,
      opts: opts.map(s=>({html:`<div class="t" style="font-size:${s.length>3?84:fs}px">${s}</div>`, say:sylSay(s), good:s===good})),
      hint1:()=>{ $('lp').style.opacity=0; $('l1').style.left='650px'; $('l2').style.left='880px';
        return `Colle les lettres et lis-les ensemble, sans t'arrêter. Essaie encore !`; },
      hint2:()=>`Ça fait ${sylSay(good)}. Trouve ${sylSay(good)}.` };
  },
  mot() {
    const L = lecon(), pool = Object.keys(MOTS_LV).filter(w=>MOTS_LV[w]<=L);
    if (pool.length < 4) return GEN.syllabe();   /* tout début d'année : pas encore assez de mots lisibles */
    const fresh = pool.filter(w=>MOTS_LV[w]>=L-5);
    const good = pick(fresh.length && Math.random()<.65 ? fresh : pool);
    const near = shuffle(pool.filter(w=>w!==good && (w[0]===good[0] || Math.abs(w.length-good.length)<=1)));
    const others = near.concat(shuffle(pool.filter(w=>w!==good && near.indexOf(w)<0))).slice(0,3);
    const opts = shuffle([good].concat(others));
    return { track:LECONS[MOTS_LV[good]][0], color:A.mint, prompt:'Écoute le mot.<br>Trouve-le !',
      speech:`Écoute bien : ${good}. Trouve le mot ${good}. Touche un mot pour l'écouter.`,
      visual:`<div class="f round fill big2" data-act="speak" data-say="${good}" style="${pos(840,220,240,240)}">${iconSvg('speaker','#000',1)}</div>`,
      opts: opts.map(w=>({html:`<div class="t" style="font-size:${w.length<=4?84:w.length===5?70:w.length===6?60:52}px">${w}</div>`, say:w, good:w===good})),
      hint1:()=>`Écoute encore : ${good}. Lis chaque mot doucement. Essaie encore !`,
      hint2:()=>`Le mot ${good} commence par le son ${sonSay(firstSon(good))}. Trouve-le !` };
  },
  compter(P) {
    P = P || {lo:3,hi:10}; const n = rnd(P.lo,P.hi), o = pick(OBJS);
    const cells = shuffle(range(18)).slice(0,n);
    const objs = cells.map(c=>{ const col=c%6, row=Math.floor(c/6); return {x:400+col*185+rnd(0,60), y:185+row*120+rnd(0,20)}; });
    return { track:'compter', color:A.peach, prompt:`Combien ${deO(o)} ?`,
      speech:`Combien y a-t-il ${deO(o)} ?`,
      visual: objs.map(p=>`<div class="obj cnt" style="${pos(p.x,p.y,100,100)}">${iconSvg(o[0],o[1])}</div>`).join(''),
      opts: numOpts(n,1,12).map(v=>({html:`<div class="t" style="font-size:130px">${v}</div>`, say:''+v, good:v===n})),
      hint1:()=>{ all('.cnt').forEach((el,i)=>{ const r=Math.floor(i/5), c=i%5; el.style.left=(660+c*130)+'px'; el.style.top=(210+r*150)+'px'; });
        return `Je les range par 5. Compte avec ton doigt. Essaie encore !`; },
      hint2:()=>`Il y a ${nbO(n,o)}. Trouve le ${n}.` };
  },
  ajouter(P) {
    P = P || {hi:10}; let a, b;
    if (P.over) { a = rnd(5,9); b = rnd(11-a, 9); } else { a = rnd(1,5); b = rnd(1, Math.min(5, P.hi-a)); }
    const n = a+b, o = pick(OBJS);
    const o2 = OBJS[(OBJS.indexOf(o)+1)%4];
    let vis = '';
    const W = a+b > 10 ? 62 : 96;
    for (let i=0;i<a;i++) vis += `<div class="obj addA" style="${pos(900-a*W+i*W,230,W-10,W-10)}">${iconSvg(o[0],o[1])}</div>`;
    for (let i=0;i<b;i++) vis += `<div class="obj addB" style="${pos(1060+i*W,230,W-10,W-10)}">${iconSvg(o[0],o2[1])}</div>`;
    vis += `<div id="plus" class="big" style="${pos(940,200,120)}font-size:120px;color:${A.dim}">+</div>
      <div class="big" style="${pos(360,380,1200)}font-size:120px">${a} + ${b} = <span style="color:${A.mint}">?</span></div>`;
    return { track:'ajouter', color:A.peach, prompt:'Ça fait combien en tout ?',
      speech:`${nbO(a,o)}, et encore ${b}. Ça fait combien en tout ?`,
      visual:vis,
      opts: numOpts(n,1,20).map(v=>({html:`<div class="t" style="font-size:130px">${v}</div>`, say:''+v, good:v===n})),
      hint1:()=>{ $('plus').style.opacity=0; const els=all('.addA').concat(all('.addB')), x0=960-els.length*W/2;
        els.forEach((el,i)=>{ el.style.left=(x0+i*W)+'px'; }); return `Mets-les ${o[4]?'toutes':'tous'} ensemble et compte-les. Essaie encore !`; },
      hint2:()=>`${a} et ${b}, ça fait ${n}. Trouve le ${n}.` };
  },
  comparer(P) {
    const big = Math.random()<.5, ns = shuffle(range(P.hi+1).slice(1)).slice(0,4), good = big ? Math.max.apply(null,ns) : Math.min.apply(null,ns);
    const w = big ? 'le plus grand' : 'le plus petit';
    return { color:A.peach, prompt:`Quel est ${w} nombre ?`, speech:`Quel est ${w} nombre ? Touche un nombre pour l'écouter.`,
      visual:`<div class="big" style="${pos(360,250,1200)}font-size:110px;color:${big?A.butter:A.mint}">${big?'+ grand':'+ petit'}</div>`,
      opts: ns.map(v=>({html:`<div class="t" style="font-size:130px">${v}</div>`, say:''+v, good:v===good})),
      hint1:()=>`Compte dans ta tête : 1, 2, 3… Le ${big?'plus grand arrive en dernier':'plus petit arrive en premier'}. Essaie encore !`,
      hint2:()=>`C'est ${good}. Trouve le ${good}.` };
  },
  compter20(P) {
    const n = rnd(P.lo,P.hi), o = pick(OBJS);
    let vis = `<div class="abs panel2" style="${pos(560,175,800,250)}"></div>`;
    for (let i=0;i<20;i++){ const c=i%10, r=Math.floor(i/10); vis += i<n ? `<div class="obj cnt" style="${pos(585+c*76,195+r*110,66,66)}">${iconSvg(o[0],o[1])}</div>` : `<div class="cell s empty" style="left:${589+c*76}px;top:${199+r*110}px"></div>`; }
    return { color:A.peach, prompt:`Combien ${deO(o)} ?`, speech:`Combien y a-t-il ${deO(o)} ? Une rangée pleine, c'est une dizaine.`,
      visual:vis, opts: numOpts(n,10,20).map(v=>({html:`<div class="t" style="font-size:130px">${v}</div>`, say:''+v, good:v===n})),
      hint1:()=>`La rangée du haut est pleine : ça fait 10. Compte la suite : 11, 12… Essaie encore !`,
      hint2:()=>`Il y en a ${n}. Trouve le ${n}.` };
  },
  dizaines(P) {
    const d = rnd(1, Math.floor(P.hi/10)), u = rnd(0, 9), n = Math.min(P.hi, d*10+u), uu = n-d*10;
    return { color:A.peach, prompt:'Quel nombre ça fait ?', speech:`Chaque barre, c'est une dizaine. Les ronds tout seuls, ce sont les unités. Quel nombre ça fait ?`,
      visual: rods(d, uu, 960, 370-RH/2), opts: bigOpts(n, uu*10+d).map(v=>({html:`<div class="t" style="font-size:130px">${v}</div>`, say:''+v, good:v===n})),
      hint1:()=>`Compte les barres de 10 en 10 : 10, 20… puis ajoute les ronds. Essaie encore !`,
      hint2:()=>`${dzN(d)}${uu ? ` et ${uu === 1 ? 'une unité' : uu + ' unités'}` : ''}, ça fait ${n}. Trouve le ${n}.` };
  },
  doubles() {
    const a = rnd(1,10), n = 2*a, o = pick(OBJS); let vis = '';
    for (let i=0;i<a;i++) { vis += `<div class="obj" style="${pos(560+(i%5)*72,190+Math.floor(i/5)*72,62,62)}">${iconSvg(o[0],o[1])}</div>`;
      vis += `<div class="obj" style="${pos(1010+(i%5)*72,190+Math.floor(i/5)*72,62,62)}">${iconSvg(o[0],o[1])}</div>`; }
    vis += `<div class="big" style="${pos(360,380,1200)}font-size:110px">${a} + ${a} = <span style="color:${A.mint}">?</span></div>`;
    return { color:A.peach, prompt:'Le double, ça fait combien ?', speech:`${a} plus ${a}. Le double de ${a}, ça fait combien ?`,
      visual:vis, opts: numOpts(n,2,20).map(v=>({html:`<div class="t" style="font-size:130px">${v}</div>`, say:''+v, good:v===n})),
      hint1:()=>`Compte ${tousO(o)} ${o[2]}, des deux côtés. Essaie encore !`, hint2:()=>`${a} plus ${a}, ça fait ${n}. Trouve le ${n}.` };
  },
  plusdiz() {
    const a = rnd(11,59), t = 10*rnd(1, Math.min(3, Math.floor((99-a)/10))), n = a+t;
    return { color:A.peach, prompt:'Ajoute les dizaines.', speech:`${a} plus ${t}. Ça fait combien ?`,
      visual: rods(Math.floor(a/10), a%10, 760, 178) + rods(t/10, 0, 1240, 178, A.mint) + `<div class="big" style="${pos(360,463,1200)}font-size:90px">${a} + ${t} = <span style="color:${A.mint}">?</span></div>`,
      opts: bigOpts(n, a+t/10).map(v=>({html:`<div class="t" style="font-size:130px">${v}</div>`, say:''+v, good:v===n})),
      hint1:()=>`Les unités ne bougent pas. Ajoute seulement les dizaines : ${dzN(Math.floor(a/10))}, et ${t/10 === 1 ? 'une' : t/10} de plus. Essaie encore !`,
      hint2:()=>`${a} plus ${t}, ça fait ${n}. Trouve le ${n}.` };
  },
  ajouter100() {
    const a = rnd(12,59), b = rnd(11, Math.min(39, 99-a)), n = a+b;
    return { color:A.peach, prompt:'Ça fait combien en tout ?', speech:`${a} plus ${b}. Ça fait combien ?`,
      visual: rods(Math.floor(a/10), a%10, 760, 178) + rods(Math.floor(b/10), b%10, 1240, 178, A.mint) + `<div class="big" style="${pos(360,463,1200)}font-size:90px">${a} + ${b} = <span style="color:${A.mint}">?</span></div>`,
      opts: bigOpts(n, n%10===0?n-10:n+10).map(v=>({html:`<div class="t" style="font-size:130px">${v}</div>`, say:''+v, good:v===n})),
      hint1:()=>`Ajoute les dizaines ensemble, puis les unités. Si les unités font plus de 10, ça fait une dizaine de plus. Essaie encore !`,
      hint2:()=>`${a} plus ${b}, ça fait ${n}. Trouve le ${n}.` };
  },
  soustraire(P) {
    const a = rnd(4, P.hi), b = rnd(1, Math.min(a-1, 9)), n = a-b, o = pick(OBJS), W = a > 10 ? 64 : 96; let vis = '';
    for (let i=0;i<a;i++) vis += `<div class="obj${i>=n?' gone':''}" style="${pos(960-a*W/2+i*W,220,W-10,W-10)}">${iconSvg(o[0],o[1])}</div>`;
    vis += `<div class="big" style="${pos(360,380,1200)}font-size:110px">${a} − ${b} = <span style="color:${A.mint}">?</span></div>`;
    return { color:A.peach, prompt:'Combien en reste-t-il ?', speech:`Il y a ${nbO(a,o)}. On en enlève ${b}. Combien en reste-t-il ?`,
      visual:vis, opts: numOpts(n,0,20).map(v=>({html:`<div class="t" style="font-size:130px">${v}</div>`, say:''+v, good:v===n})),
      hint1:()=>{ all('.gone').forEach(el=>{ el.style.opacity=0; }); return `J'enlève les ${o[2]} ${o[4]?'barrées':'barrés'}. Compte ${o[4]?'celles':'ceux'} qui restent. Essaie encore !`; },
      hint2:()=>`${a} moins ${b}, ça fait ${n}. Trouve le ${n}.` };
  },
  soustraire100() {
    const a = 10*rnd(2,9) + rnd(0,4), b = rnd(5,9), n = a-b;
    return { color:A.peach, prompt:'Combien en reste-t-il ?', speech:`${a} moins ${b}. Ça fait combien ?`,
      visual: rods(Math.floor(a/10), a%10, 960, 178) + `<div class="big" style="${pos(360,463,1200)}font-size:90px">${a} − ${b} = <span style="color:${A.mint}">?</span></div>`,
      opts: bigOpts(n, n+10).map(v=>({html:`<div class="t" style="font-size:130px">${v}</div>`, say:''+v, good:v===n})),
      hint1:()=>`Il n'y a pas assez d'unités : casse une dizaine en 10 unités, puis enlève ${b}. Essaie encore !`,
      hint2:()=>`${a} moins ${b}, ça fait ${n}. Trouve le ${n}.` };
  },
  moitie() {
    const h = rnd(1,10), n = 2*h, o = pick(OBJS); let vis = '';
    for (let i=0;i<n;i++) vis += `<div class="obj" style="${pos(960-Math.min(n,10)*36+(i%10)*72,190+Math.floor(i/10)*80,62,62)}">${iconSvg(o[0],o[1])}</div>`;
    vis += `<div class="big" style="${pos(360,400,1200)}font-size:90px">La moitié de ${n} ?</div>`;
    return { color:A.peach, prompt:'Partage en deux parts égales.', speech:`On partage ${n} ${o[2]} en deux parts égales. Combien dans chaque part ?`,
      visual:vis, opts: numOpts(h,1,12).map(v=>({html:`<div class="t" style="font-size:130px">${v}</div>`, say:''+v, good:v===h})),
      hint1:()=>`Quel nombre, ajouté à lui-même, fait ${n} ? Essaie encore !`, hint2:()=>`${h} plus ${h}, ça fait ${n}. La moitié, c'est ${h}.` };
  },
  probleme() {
    const nm = CP().name, k = rnd(0,2); let a, b, n, txt, o;
    if (k===0) { a = rnd(3,9); b = rnd(2,9); n = a+b; o = OBJS[0]; txt = `${nm} a ${a} poissons. Tu lui en donnes ${b}. Combien en a-t-il maintenant ?`; }
    else if (k===1) { a = rnd(6,15); b = rnd(2,Math.min(5,a-1)); n = a-b; o = OBJS[3]; txt = `${nm} a ${a} balles. Il en perd ${b}. Combien lui en reste-t-il ?`; }
    else { a = rnd(3,9); b = rnd(3,9); n = a+b; o = OBJS[1]; txt = `Il y a ${a} étoiles jaunes et ${b} étoiles roses. Combien d'étoiles en tout ?`; }
    return { color:A.peach, prompt:'Écoute l’histoire.', speech:txt,
      visual:`<div class="abs" style="${pos(560,160,800,420)}display:table"><div style="display:table-cell;vertical-align:middle;font-size:46px;line-height:1.35;color:${A.ink}">${txt}</div></div>`,
      opts: numOpts(n,0,20).map(v=>({html:`<div class="t" style="font-size:130px">${v}</div>`, say:''+v, good:v===n})),
      hint1:()=>`Écoute encore : ${txt} Tu peux compter sur tes doigts. Essaie encore !`, hint2:()=>`Ça fait ${n}. Trouve le ${n}.` };
  },
  dix() {
    const n = rnd(3,9), m = 10-n;
    let vis = `<div class="abs panel2" style="${pos(672,157,588,246)}"></div>`;
    for (let i=0;i<10;i++){ const c=i%5, r=Math.floor(i/5); vis += `<div class="cell ${i<n?'full':'empty'}" style="left:${690+c*114}px;top:${175+r*114}px"></div>`; }
    vis += `<div class="big" style="${pos(360,420,1200)}font-size:110px">${n} + <span style="color:${A.mint}">?</span> = 10</div>`;
    return { track:'dix', color:A.peach, prompt:'Combien pour faire 10 ?',
      speech:`Il y a ${n} ronds. Combien en manque-t-il pour faire 10 ?`,
      visual:vis,
      opts: numOpts(m,1,9).map(v=>({html:`<div class="t" style="font-size:130px">${v}</div>`, say:''+v, good:v===m})),
      hint1:()=>{ all('.cell.empty').forEach(el=>el.classList.add('hint')); return 'Compte les cases vides. Essaie encore !'; },
      hint2:()=>`Il manque ${m}. Trouve le ${m}.` };
  },
};

/* ================= Calcul : progression CP (programme 2024, repères Éduscol) ================= */
/* id, période, intitulé court, intitulé long, générateur, paramètres */
const MATHS = [
  ['n10',1,'Jusqu’à 10','Dénombrer jusqu’à 10','compter',{lo:3,hi:10}],
  ['cmp',1,'Comparer','Comparer deux quantités','comparer',{hi:10}],
  ['add10',1,'+ jusqu’à 10','Additionner, résultat jusqu’à 10','ajouter',{hi:10}],
  ['n20',1,'Jusqu’à 20','Dénombrer jusqu’à 20 avec la dizaine','compter20',{lo:11,hi:20}],
  ['add20',1,'+ qui passe 10','Additionner en passant la dizaine (7 + 6)','ajouter',{hi:18,over:true}],
  ['dix',2,'Compléments à 10','Combien pour faire 10 ?','dix',{}],
  ['du59',2,'Dizaines jusqu’à 59','Dizaines et unités jusqu’à 59','dizaines',{hi:59}],
  ['dbl',2,'Doubles','Les doubles jusqu’à 10 + 10','doubles',{}],
  ['du99',3,'Jusqu’à 100','Dizaines et unités jusqu’à 99','dizaines',{hi:99}],
  ['plus10',3,'+ des dizaines','Ajouter des dizaines (13 + 20)','plusdiz',{}],
  ['add100',3,'+ jusqu’à 100','Additionner deux nombres jusqu’à 100','ajouter100',{}],
  ['moins',4,'Soustraire','Retirer, chercher une partie (jusqu’à 20)','soustraire',{hi:20}],
  ['moins100',4,'− jusqu’à 100','Soustraire en cassant une dizaine','soustraire100',{}],
  ['moitie',5,'Moitiés','Les moitiés des nombres pairs jusqu’à 20','moitie',{}],
  ['pb',5,'Problèmes','Petits problèmes racontés','probleme',{}]];
const MV = {}; MATHS.forEach((m,i)=>{ MV[m[0]] = i; });
const MATH_MOIS = ['n10','add10','dix','du59','du99','add100','moins','moins100','moitie','pb'];
const leconMath = () => { const v = store.leconMath; return MV[v]!=null ? MV[v] : MV[MATH_MOIS[moisCP()]]; };
MATHS.forEach(m=>{ GEN['m:'+m[0]] = () => { const ex = GEN[m[4]](m[5]); ex.track = m[0]; return ex; }; });
/* n exercices de calcul : surtout les 3 dernières leçons vues */
const calcPicks = n => { const L = leconMath(), out = [];
  for (let k=0;k<n;k++) { const i = Math.random()<.65 ? rnd(Math.max(0,L-2), L) : rnd(0, L); out.push('m:'+MATHS[i][0]); }
  return out; };

function renderExercise(ex) {
  const tileH = ex.big ? 270 : 230, tileY = 870 - tileH;
  const dots = range(5).map(i=>`<div class="dot${i<S.i?' on':''}${i===S.i?' now':''}" style="left:${1300+i*58}px;top:73px"></div>`).join('');
  const tiles = ex.opts.map((o,i)=>`<div class="f sel2 tile ans" data-act="ans" data-arg="${i}" data-say="${o.say}"
      style="${pos(390+i*300,tileY,250,tileH)}border-color:${COLS[i]};color:${COLS[i]}">${o.html}<div class="chk">${iconSvg('check','#1d1826',1)}</div><div class="okb">OK ?</div></div>`).join('');
  show(`<div class="layer bgex"></div><div class="abs panel" style="${pos(350,160,1220,420)}"></div>
    ${backBtn()}${speakBtn(180,40)}
    <div class="abs prompt" style="${pos(320,40,960)}color:${ex.color}">${ex.prompt}</div>${dots}
    ${ex.visual}${tiles}
    ${compDiv(40,560,230,'open','','breathe')}
    ${bubble('bub',30,410,310,'',null,true)}`,
    {focus:'.ans', back:()=>{ hush(); screenRoom(); }, actions:{
      back:()=>{ hush(); screenRoom(); },
      repeat:()=>say(ex.speech),
      speak:(a,el)=>{ say(el.getAttribute('data-say')); el.classList.remove('wiggle'); void el.offsetWidth; el.classList.add('wiggle'); },
      ans:(i,el)=>answer(+i, el) }});
  later(()=>say(ex.speech), 350);
}

const PRAISE = ['Bravo !','Super !','Génial !','Bien joué !',"Oui, c'est ça !"];
function answer(i, el) {
  const ex = S.ex, o = ex.opts[i];
  disarm();
  if (o.good && ex.track) { const st = store.stats || (store.stats = {}), t = st[ex.track] || (st[ex.track] = {n:0, ok:0}); t.n++; if (!S.err) t.ok++; if (ex.palier == null) markFragile(ex.track, !S.err); save(); }
  if (o.good && S.ex.palier == null && ex.track) S.res.push({a: MV[ex.track]!=null ? 'calc' : 'lect', ok: !S.err});
  if (o.good && ex.palier != null && !S.err && S.place && !S.place.done) {
    store.lecon = PALIERS[ex.palier].pass; startAt(lecon()); S.place.k++; if (S.place.k >= S.place.steps.length) placeEnd(); else save(); }
  if (!o.good && ex.palier != null && !S.err && S.place && !S.place.done) {
    const k = S.place.k; placeEnd(k ? PALIERS[S.place.steps[k-1]].pass : 'i/o'); }
  if (o.good) {
    busy = true; el.classList.remove('pulse'); el.classList.add('good'); el.style.background = COLS[i]; el.style.color = '#1d1826';
    sfx.good(); const p = pick(PRAISE); setMood('happy','up','hop2'); setBubble(p, A.mint); say(p);
    sparkle(parseInt(el.style.left,10)+135, parseInt(el.style.top,10)+60, 6);
    const d = all('.dot')[S.i]; if (d) d.classList.add('on');
    later(()=>{ S.i++; nextExercise(); }, 2000);
  } else {
    S.err++; el.classList.add('off'); sfx.oops();
    setMood('open','', 'wiggle'); setBubble('Presque !', A.lilac);
    const speech = S.err === 1 ? ex.hint1(o.say) : ex.hint2();
    if (S.err >= 2) all('.ans').forEach((t,k)=>{ if(ex.opts[k].good) t.classList.add('pulse'); });
    say(speech);
    if (cur === el) { const next = focusables().filter(f=>f.classList.contains('ans'))[0]; setFocus(next, true); }
  }
}

/* --- 4. Les paquets de cartes --- */
const rollRarity = luck => { const t = luck ? {rare:70,epique:24,legendaire:6} : {commune:70,rare:22,epique:7,legendaire:1};
  let x = Math.random()*100; for (const k in t) { x -= t[k]; if (x < 0) return k; } return 'rare'; };
/* Une carte : tenues et déco ne sortent jamais en double tant qu'il en reste à gagner (seules les surprises se répètent). */
const canWin = id => GIFTS[id].type==='miam' || !owns(id);
const pickCard = (r, out) => {
  let pool = GIFT_IDS.filter(id=>GIFTS[id].r===r && !has(out,id) && canWin(id));
  if (!pool.length) pool = GIFT_IDS.filter(id=>!has(out,id) && canWin(id) && RAR[GIFTS[id].r].n >= RAR[r].n);
  if (!pool.length) pool = GIFT_IDS.filter(id=>!has(out,id) && canWin(id));
  if (!pool.length) pool = GIFT_IDS.filter(id=>GIFTS[id].type==='miam' && !has(out,id));
  if (!pool.length) pool = GIFT_IDS.filter(id=>!has(out,id));
  return pick(pool); };
const drawPack = () => { const out=[];
  for (let s=0;s<3;s++) out.push(pickCard(rollRarity(s===2), out));
  return out; };
const PACKS = [['peach','Paquet pêche'],['mint','Paquet menthe'],['lilac','Paquet lilas']];
function screenPacks() {
  const speech = `Bravo${NOM()}, mission réussie ! Choisis un paquet de cartes.`;
  const stars = range(5).map(i=>`<div class="abs starpop" style="${pos(560+i*100,140,80,80)}-webkit-animation-delay:${i*.12}s;animation-delay:${i*.12}s">${iconSvg('star',A.butter)}</div>`).join('');
  const packs = PACKS.map((p,i)=>`<div class="f pack p-${p[0]}" id="pk${i}" data-act="pack" data-arg="${i}" data-say="${p[1]}" style="${pos(230+i*420,260,300,440)}">
      <div class="foil"></div><div class="pemb">${compSvg(cid(),'happy','up',[])}</div><div class="plab">3 cartes</div></div>`).join('');
  show(`<div class="layer bgex"></div><div class="abs title" style="${pos(0,30,1600)}text-align:center;color:${A.mint}">Mission réussie !</div>${stars}
    ${packs}<div class="abs small" id="ptxt" style="${pos(0,770,1600)}text-align:center;font-size:42px;color:${A.peach}">Choisis un paquet</div>`,
    {focus:'#pk1', actions:{pack:i=>openPack(+i)}});
  sfx.gift(); confetti(50); later(()=>say(speech), 400);
}
function openPack(i) {
  busy = true; hush(); disarm();
  S.drawn = drawPack(); S.packCol = PACKS[i][0];
  S.drawn.forEach(id=>{ store.cards[id]=(store.cards[id]||0)+1; store.seen[id]=true; }); markFresh(S.drawn); save();
  PACKS.forEach((p,k)=>{ if(k!==i){ $('pk'+k).style.opacity=0; } $('pk'+k).classList.add('nonav'); });
  const pk = $('pk'+i); pk.classList.remove('focus'); pk.style.left='650px'; $('ptxt').innerHTML = 'On ouvre…';
  later(()=>pk.classList.add('shake'), 600);
  later(()=>{ sfx.rip(); pk.classList.add('ripped'); }, 1700);
  later(()=>{ pk.style.display='none'; revealCards(); }, 2200);
}
function revealCards(onDone) {
  const ids = S.drawn;
  scr.insertAdjacentHTML('beforeend', ids.map((id,k)=>`<div class="f card" id="cd${k}" data-act="play" data-arg="${id}" data-say="${GIFTS[id].art}" style="${pos(650,280,300,420)}opacity:0">
      <div class="inner">${cardBack(S.packCol)}</div></div>`).join(''));
  later(()=>{ ids.forEach((id,k)=>{ const c=$('cd'+k); c.style.opacity=1; c.style.left=(250+k*400)+'px'; c.style.top='250px'; }); }, 60);
  let t = 1000;
  ids.forEach((id,k)=>{
    const r = GIFTS[id].r, msg = `${GIFTS[id].art}${store.cards[id]>1?', encore une':''} !`;   /* la voix ne dit pas la rareté */
    later(()=>{ const c=$('cd'+k), inn=c.querySelector('.inner'); inn.classList.add('flipping');
      later(()=>{ inn.innerHTML = cardFace(id); c.classList.add('up','r-'+r); inn.classList.remove('flipping');
        sfx.card(r); if (RAR[r].n>=3) sparkle(400+k*400, 460, 10); if (r==='legendaire') confetti(70);
        say(msg); }, 260);
    }, t);
    t += Math.max(r==='commune' ? 1600 : 2400, 1000 + msg.length*100);
  });
  if (onDone) return later(()=>{ busy=false; $('ptxt').innerHTML = 'Dans ton album !'; onDone(); }, t+600);
  const rd = S.i >= 5 ? [0,1,2,3,4].filter(chestReady) : [];
  if (rd.length) return later(()=>{ busy=false; $('ptxt').innerHTML = '';
    scr.insertAdjacentHTML('beforeend', `<div class="f btn butter" id="okc" data-act="chest" style="${pos(520,760,560)}height:100px;line-height:100px;font-size:46px" data-say="Ouvrir le coffre">Et le coffre !</div>`);
    actions.chest = ()=>{ hush(); openChest(rd[0], null); }; setFocus($('okc'), true); say('Et maintenant, le coffre du bout du chemin !'); }, t+600);
  later(()=>{ busy=false; $('ptxt').innerHTML = 'Avec quelle carte on joue ?';
    setFocus($('cd0'), true); say('Avec quelle carte on joue ?'); }, t+600);
  actions.play = id => { hush(); sfx.pop(); S.gift = id; S.snack = false; screenPlay(); };
}

/* --- 5. Albums : un par type de cadeau --- */
function screenAlbum(type, focusId, msg) {
  type = type || 'miam'; const T = TYPES[type];
  /* « nouveau » : on voit les cartes neuves en arrivant sur l'onglet, puis la pastille disparaît (carte, onglet, bouton Album) ; elle ne revient que pour de nouvelles cartes gagnées */
  const nn = S.nn || (S.nn = {});
  if (!nn[type]) { nn[type] = {}; const nw = freshOf(type); nw.forEach(id=>{ nn[type][id] = 1; delete store.fresh[id]; }); if (nw.length) save(); }
  const ids = byRarity(type), n = ids.filter(owns).length;
  const tabs = ['miam','tenue','deco'].map((k,i)=>`<div class="f tab${k===type?' on':''}" data-act="tab" data-arg="${k}" data-say="${TYPES[k].say}" style="${pos(520+i*350,40,300,100)}${k===type?`background:${TYPES[k].col};`:`color:${TYPES[k].col};`}"><span class="tico">${k===type?iconSvg(TYPES[k].ico,'#1a1020',1):iconSvg(TYPES[k].ico,TYPES[k].col)}</span>${TYPES[k].label}${dot(freshOf(k).length)}</div>`).join('');
  const use = id => type==='miam' && owns(id) && stock(id)>0;
  const tog = id => type!=='miam' && owns(id);
  const cards = ids.map((id,k)=>{ const act = use(id) || tog(id), x = 104+(k%8)*176, y = 168+Math.floor(k/8)*232;
    const inner = `<div class="card mini${inAlbum(id)?' up r-'+GIFTS[id].r:''} sm" style="left:0;top:0;width:235px;height:318px"><div class="inner">${inAlbum(id)?cardFace(id,true):`<div class="back locked"><div class="q">?</div></div>`}</div></div>`;
    const badges = `${tog(id)&&isOn(id)?`<i class="onb">${iconSvg('check','#1a1020',1)}</i>`:''}${nn[type][id]&&!isOn(id)?dot(1):''}`;
    const data = use(id) ? ` data-act="give" data-arg="${id}" data-say="${GIFTS[id].art}"`
      : tog(id) ? ` data-act="toggle" data-arg="${id}" data-say="${GIFTS[id].art}${isOn(id)?(type==='tenue'?', portée':', posée'):''}"`
      : ` data-act="info" data-arg="${id}" data-say="${owns(id) ? GIFTS[id].art+', plus en stock' : 'Carte à gagner'}"`;
    return `<div class="f cw${act?'':' off'}"${data} style="${pos(x,y,160,216)}">${inner}${badges}</div>`; }).join('');
  show(`<div class="layer bgex"></div>${backBtn()}<div class="abs title" style="left:190px;top:52px;color:${A.peach}">Album</div>${tabs}
    <div class="abs small" style="${pos(0,862,1600)}text-align:center;font-size:30px;color:${T.col}">${T.long} · ${n} / ${ids.length}${type!=='miam'?' · OK pour '+(type==='tenue'?'mettre ou enlever':'poser ou enlever'):''}${SHOW_ALL?' · aperçu de toutes les cartes':''}</div>${cards}`,
    {focus:focusId ? `[data-arg="${focusId}"]` : `.tab.on`, back:screenWake, actions:{back:screenWake, tab:k=>screenAlbum(k),
      toggle:id=>{ const G = GIFTS[id]; sfx.pop(); let m;
        if (isOn(id)) { if (G.type==='tenue') store.worn = store.worn.filter(w=>w!==id); else delete decoOn()[id]; m = G.type==='tenue' ? `Tu as enlevé ${G.art}.` : `Tu as enlevé ${G.art} de la chambre.`; }
        else { if (G.type==='tenue') store.worn = store.worn.filter(w=>SLOT[w]!==SLOT[id]).concat([id]); else poseDeco(id); m = G.type==='tenue' ? `Tu as mis ${G.art}.` : `Tu as posé ${G.art} dans la chambre.`; }
        if (store.fresh) delete store.fresh[id]; save(); screenAlbum(type, id, m); }, give:id=>{ hush(); sfx.pop(); S.nn = null; S.gift=id; S.snack=true; screenPlay(); },
      info:id=>say(owns(id) ? `Tu n’as plus ${GIFTS[id].art}. Gagne des missions pour en avoir d’autres !` : 'Cette carte est encore à gagner. Continue les missions !')}});
  say(msg || `${T.say} : tu en as ${n} sur ${ids.length}.${type==='miam'?' Une surprise disparaît quand on l’utilise. Choisis-en une pour la donner.':' Choisis une carte pour '+(type==='tenue'?'la mettre ou l’enlever.':'la poser ou l’enlever.')}`);
}

/* --- 6. On joue avec le cadeau --- */
const GIFT_HOME = [950,560,180];
function screenPlay() {
  const id = S.gift, G = GIFTS[id];
  S.plays = 0;
  const worn = G.cat==='habits' && has(store.worn, id);
  show(`<div class="layer" id="room">${roomSvg({skip:id})}</div><div class="layer vignette"></div>
    ${compDiv(600,370,310,'wow','up','hop')}
    <div id="gift" class="obj" style="${pos(GIFT_HOME[0],GIFT_HOME[1],GIFT_HOME[2],GIFT_HOME[2])}${worn?'opacity:0;':''}"><div id="giftIn" style="width:100%;height:100%">${giftSvg(id)}</div></div>
    ${bubble('bub',900,190,600,`Merci pour ${G.art} !`)}
    ${G.type==='miam'?`<div class="abs pill" id="stk" style="${pos(930,40,330,84)}text-align:center;line-height:84px;font-size:34px;color:${A.peach}">Il y en a ${stock(id)}</div>`:''}
    ${S.snack?backBtn():''}
    <div class="f btn peach" id="act" data-act="act" style="${pos(1080,760,460)}" data-say="${G.verb}">${G.verb}</div>
    ${S.snack?`<div class="f btn mint" id="sleep" data-act="next" style="${pos(40,760,460)}display:none" data-say="On fait une mission">Une mission !</div>`
      :`<div class="f btn lilac" id="sleep" data-act="sleep" style="${pos(40,760,420)}display:none" data-say="Au dodo">Au dodo</div>
        <div class="f btn mint" id="mis" data-act="next" style="${pos(1080,760,460)}display:none" data-say="Une mission">Une mission !</div>`}`,
    {focus:'#act', back:S.snack?()=>{ hush(); screenWake(); }:null, actions:{act:playAction, sleep:screenSleep, next:()=>{ hush(); screenRoom(); }, back:()=>{ hush(); screenWake(); }}});
  later(()=>say(`Merci pour ${G.art} ! On joue ?`), 300);
}
function playAction() {
  const id = S.gift, G = GIFTS[id], gi = $('gift'), inner = $('giftIn');
  S.plays++; busy = true; let wait = 1700;
  if (G.type === 'deco') poseDeco(id);
  if (store.fresh) delete store.fresh[id];
  save();
  const home = () => { gi.style.left=GIFT_HOME[0]+'px'; gi.style.top=GIFT_HOME[1]+'px'; gi.style.width=gi.style.height=GIFT_HOME[2]+'px'; };
  const restart = (el, cls) => { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); };
  if (G.type === 'miam') { store.cards[id] = Math.max(0, stock(id)-1); save(); }
  if (G.cat === 'manger') {
    gi.style.left='720px'; gi.style.top='590px'; gi.style.width=gi.style.height='60px';
    later(()=>{ gi.style.opacity=0; setMood('happy','up','hop2'); sparkle(760,600,5); }, 700);
    if (stock(id) > 0) { later(home, 1500); later(()=>{ gi.style.opacity=1; }, 2300); }
    wait=2400;
  } else if (id === 'balle') {
    restart(inner,'bounce'); setMood('wow','up','hop2'); later(()=>setMood('happy','up'), 1200);
  } else if (id === 'cerfvolant') {
    const s=G.slot; gi.style.left=s[0]+'px'; gi.style.top=s[1]+'px'; gi.style.width=gi.style.height=s[2]+'px';
    inner.classList.add('sway'); setMood('wow','up','hop'); later(()=>setMood('happy','up'), 900);
  } else if (id === 'confettis') {
    setMood('wow','up','hop'); if (!stock(id)) gi.style.opacity=0; confetti(60); later(()=>confetti(40), 700);
    later(()=>setMood('happy','up','hop'), 1400); wait = 2400;
  } else if (id === 'feu' || id === 'etoiles') {
    setMood('wow','up','hop'); if (!stock(id)) gi.style.opacity=0;
    for (let k=0;k<5;k++) later(()=>{ sparkle(400+Math.random()*900, 120+Math.random()*250, 10); if (k%2===0) confetti(25); }, k*450);
    later(()=>setMood('happy','up','hop'), 1600); wait = 2600;
  } else if (id === 'bulles') {
    setMood('happy','up','hop'); if (!stock(id)) gi.style.opacity=0;
    for (let i=0;i<12;i++){ const b=document.createElement('div'), s=50+Math.random()*70;
      b.className='obj rise'; b.style.cssText=pos(560+Math.random()*560, 640+Math.random()*80, s, s)+`-webkit-animation-delay:${i*.15}s;animation-delay:${i*.15}s;opacity:0`;
      b.innerHTML=`<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="17" fill="${pick(COLS)}" fill-opacity=".18" stroke="${pick(COLS)}" stroke-width="3"/><path d="M10 15 Q12 10 17 9" stroke="#fff" stroke-width="2.5" fill="none" stroke-linecap="round"/></svg>`;
      scr.appendChild(b); setTimeout(()=>{ if(b.parentNode) b.parentNode.removeChild(b); }, 5000); }
    wait = 2200;
  } else if (G.cat === 'habits') {
    if (!has(store.worn, id)) {
      gi.style.left='690px'; gi.style.top='380px'; gi.style.width=gi.style.height='130px';
      later(()=>{ gi.style.opacity=0; store.worn = store.worn.filter(w=>SLOT[w]!==SLOT[id]).concat([id]); save(); setMood('happy','up','hop'); sparkle(755,520,8); }, 750);
    } else { setMood('happy','up','wiggle'); sparkle(755,520,6); }
  } else {
    const s=G.slot;
    if (S.plays === 1) {
      gi.style.left=s[0]+'px'; gi.style.top=s[1]+'px'; gi.style.width=gi.style.height=s[2]+'px';
      later(()=>{ $('room').innerHTML = roomSvg(); gi.style.opacity=0; sparkle(s[0]+s[2]/2, s[1]+s[2]/2, 7); setMood('happy','up','hop'); }, 800);
    } else { sparkle(s[0]+s[2]/2, s[1]+s[2]/2, 7); setMood('happy','up','hop'); }
  }
  /* La voix peut être coupée (une flèche appuyée la remplace) : un minuteur de secours débloque toujours l'écran. */
  let parts = 2, fired = false; const both = f => () => { if (--parts <= 0) run(f); }; const run = f => { if (fired) return; fired = true; f(); };
  sfx.gift(); setBubble(G.line, A.peach);
  if ($('stk')) $('stk').innerHTML = stock(id) ? `Il en reste ${stock(id)}` : 'Il n’y en a plus';
  const stepFn = ()=>{
    busy = false;
    const act = $('act'), sl = $('sleep'), mi = $('mis');
    /* plus de bouton « Encore » : après le jeu, on choisit la suite (dodo ou une autre mission) */
    act.style.display = 'none'; act.classList.add('off');
    sl.style.display = ''; if (mi) mi.style.display = '';
    if (G.type === 'miam' && !stock(id)) { const stk = $('stk'); if (stk) stk.style.display = 'none';
      setMood('happy','',''); setBubble(G.cat==='manger' ? 'Il n’y en a plus… C’était trop bon !' : 'Il n’y en a plus… C’était trop bien !', A.peach);
      say(S.snack ? `Il n'y en a plus ! Merci${NOM()}. On fait une mission ?` : `Il n'y en a plus ! Merci${NOM()}. On fait une autre mission, ou au dodo ?`); setFocus(sl, true); return; }
    if (S.snack) { setBubble('Merci ! On fait une mission ?', A.mint); if (S.plays===1) later(()=>say(`Merci${NOM()} ! On fait une mission ?`), 1800); }
    else if (S.plays >= 3) {
      setMood('sleep','', ''); setBubble('Aaah… j’ai sommeil…', A.lilac); say('Aaah… je commence à avoir sommeil…');
      setFocus(sl, true);
    }
    if (cur === act || !cur) setFocus(sl, true);
  };
  const step = both(stepFn);
  say(G.line, step); later(step, wait); later(()=>run(stepFn), wait+4500);
}


/* --- Porte parent : une multiplication pour passer au profil Admin --- */
const mainName = () => { try { const m = JSON.parse(localStorage.getItem('pomponV1b') || 'null'); if (m && m.child) return m.child; } catch (e) {} return 'l’enfant'; };
/* Question pour les grands : onOk si la multiplication est juste, sinon onBack. */
function screenGate(onOk, onBack, title, retry) {
  hush(); const a = rnd(6, 9), b = rnd(6, 9), ok = a*b;
  const opts = shuffle([ok, ok+a, ok-b, ok+10]);
  show(`<div class="layer bgex"></div>${backBtn()}
    <div class="abs title" style="left:190px;top:52px;color:${A.fg}">${title || 'Pour les parents'}</div>
    ${retry ? `<div class="abs" style="${pos(200,170,1200)}text-align:center;font-size:40px;color:${A.pink}">Ce n’est pas ça. Essaie encore !</div>` : ''}
    <div class="abs" style="${pos(200,250,1200)}text-align:center;font-size:90px;font-weight:600;color:${A.butter}">${a} × ${b} = ?</div>
    ${opts.map((v,i)=>`<div class="f btn lilac" data-act="ans" data-arg="${v}" data-say="${v}" style="${pos(170+i*330,560,290)}text-align:center">${v}</div>`).join('')}`,
    {horsJeu:1, back:onBack, actions:{back:onBack, ans:v=>{ if (+v === ok) { sfx.pop(); onOk(); } else { sfx.oops(); screenGate(onOk, onBack, title, true); say('Ce n’est pas ça. Essaie encore !'); } }}});
}
/* --- Remettre à zéro (Suivi) : tout, la progression ou l'album. Profil de l'enfant : multiplication puis confirmation. --- */
const PROG_KEYS = ['lecon','leconMath','far','m0','stars','chests','rat','wm','stats','fragile','placed','snackDay'];
function doReset(what) {
  if (what === 'tout') { store = {comp:null, cards:{}, worn:[], seen:{}}; }
  else if (what === 'prog') PROG_KEYS.forEach(k=>{ delete store[k]; });
  else { store.cards = {}; store.seen = {}; store.worn = []; store.deco = {}; store.fresh = {}; }
  /* Remise à zéro : on repart du tout début (et non du niveau du mois), le test de placement replacera l'enfant */
  if (what !== 'album') { store.lecon = LECONS[0][0]; store.leconMath = MATHS[0][0]; store.far = {l:0, c:0}; store.m0 = 0; store.placed = 1; }   /* placed = 1 : pas de test de placement, on repart vraiment de zéro */
  store.resetAt = Date.now(); save();
}
function screenReset(tab) {
  hush(); const back = () => screenSuivi(tab);
  const C = [['tout','Tout','Progression, cartes, prénom et compagnon',A.pink],['prog','Progression','Sons, calculs, étoiles et coffres',A.mint],['album','Album','Toutes les cartes',A.peach]];
  const who = profil === 'admin' ? 'du profil Admin' : `de ${mainName()}`;
  const confirm = c => { const go = () => screenConfirm(c, tab); if (profil === 'admin') go(); else screenGate(go, () => screenReset(tab), 'Remettre à zéro'); };
  show(`<div class="layer bgex"></div>${backBtn()}<div class="abs title" style="left:190px;top:52px;color:${A.fg}">Remettre à zéro</div>
    <div class="abs small" style="${pos(190,140,1300)}font-size:34px;color:${A.muted}">Qu’est-ce qu’on efface ${who} ?</div>
    ${C.map((c,i)=>`<div class="f tile rst" data-act="pick" data-arg="${i}" data-say="${c[1]}" style="${pos(140+i*460,280,400,360)}border-color:${c[3]}">
      <div class="rglab" style="top:90px;color:${c[3]};font-size:58px">${c[1]}</div><div class="rgsub">${c[2]}</div></div>`).join('')}`,
    {horsJeu:1, focus:'.rst', back, actions:{back, pick:i=>confirm(C[+i])}});
}
function screenConfirm(c, tab) {
  hush(); const back = () => screenReset(tab);
  show(`<div class="layer bgex"></div>${backBtn()}<div class="abs title" style="left:190px;top:52px;color:${A.fg}">Sûr ?</div>
    <div class="abs devtxt" style="${pos(200,260,1200)}">On efface : <b style="color:${c[3]}">${c[1].toLowerCase()}</b> (${c[2].toLowerCase()}).<br>${profil === 'main' && famille() ? 'Ce sera effacé aussi sur les autres appareils reliés.' : 'On ne pourra pas revenir en arrière.'}</div>
    <div class="f btn ghost" id="non" data-act="back" data-say="Non" style="${pos(250,620,520)}">Non</div>
    <div class="f btn peach" data-act="ok" data-say="Oui, effacer" style="${pos(830,620,520)}">Oui, effacer</div>`,
    {horsJeu:1, focus:'#non', back, actions:{back, ok:()=>{ doReset(c[0]); sfx.pop(); if (c[0] === 'tout') screenWake(); else { screenSuivi(tab); say('C’est effacé.'); } }}});
}
/* --- Réglages (pour les grands) : compagnon, prénom, appareils, suivi --- */
function screenReglages() {
  hush(); const c = CP();
  const T = [['comp','Compagnon',`<div class="rgcomp">${compSvg(cid(),'open','',[])}</div>`,A.peach],
    ['kid','Prénom',`<div class="rgletter" style="color:${A.butter}">${(store.child||'?').replace(/</g,'').charAt(0).toUpperCase()}</div>`,A.butter],
    ['dev','Appareils',`<div class="rgico">${iconSvg('tv',A.lilac)}</div>`,A.lilac],
    ['suivi','Suivi',`<div class="rgico">${iconSvg('chart',A.mint)}</div>`,A.mint]];
  show(`<div class="layer bgex"></div>${backBtn()}<div class="abs title" style="left:190px;top:52px;color:${A.fg}">Réglages</div>
    ${T.map((t,i)=>`<div class="f tile rgt" data-act="${t[0]}" data-say="${t[1]}" style="${pos(110+i*355,250,310,420)}border-color:${t[3]};">${t[2]}<div class="rglab" style="color:${t[3]}">${t[1]}</div></div>`).join('')}
    ${maj ? `<div class="abs majtxt" style="${pos(110,745,820)}">Une nouvelle version d’Ardoise est prête${maj.nom?` (${maj.nom})`:''}.</div>
      <div class="f btn lilac" data-act="maj" data-say="Mettre à jour" style="${pos(960,720,520)}">Mettre à jour</div>`
    : `<div class="abs small" style="${pos(0,760,1600)}text-align:center;font-size:32px;color:${A.muted}">Pour les grands</div>`}
    ${APP_V.nom ? `<div class="abs small" style="${pos(1180,860,380)}text-align:right;font-size:24px;color:${A.muted}">Version ${APP_V.nom}</div>` : ''}`,
    {horsJeu:1, focus:'.rgt', back:screenWake, actions:{back:screenWake, comp:()=>screenChoose(false, screenReglages),
      kid:()=>screenName(screenReglages, screenReglages), dev:()=>screenAppareils(), suivi:()=>screenSuivi(), maj:()=>screenMaj()}});
  later(()=>say(maj ? 'Réglages. Une nouvelle version est prête.' : 'Réglages.'), 300);
}
/* --- Mise à jour (parents) : web = recharger la page ; Android = télécharger l'APK puis l'installeur d'Android demande confirmation --- */
const MAJ_ETAT = {dl:p=>`Téléchargement… ${p} %`, ok:()=>'Confirme l’installation sur l’écran d’Android. La progression est gardée.',
  web:()=>'Le navigateur s’est ouvert : installe ardoise.apk.', err:()=>`Ça n’a pas marché. Dans l’app Downloader, tape :<br><b>${MAJ_DL}</b>`};
function screenMaj() {
  hush(); if (!maj) return screenReglages();
  const back = screenReglages;
  const txt = `Version ${maj.nom || maj.code} disponible${APP_V.nom ? ` (ici : ${APP_V.nom})` : ''}.<br>Rien n’est perdu : cartes, chemin et progression restent.`;
  const go = () => {
    if (ANDROID) { const st = $('majst'); if (st) st.innerHTML = 'Téléchargement…';
      window.__ardoiseMajEtat = (e, p) => { const el = $('majst'); if (el && MAJ_ETAT[e]) el.innerHTML = MAJ_ETAT[e](p); if (e === 'err') say('Le téléchargement n’a pas marché.'); };
      try { window.ArdoiseMaj.installer(MAJ_URL + 'ardoise.apk'); } catch (e) { window.__ardoiseMajEtat('err'); }
      return; }
    /* web, iPad : on recharge la page sans le cache (adresse nouvelle) */
    location.replace(location.protocol + '//' + location.host + location.pathname + '?maj=' + maj.code);
  };
  show(`<div class="layer bgex"></div>${backBtn()}<div class="abs title" style="left:190px;top:52px;color:${A.fg}">Mise à jour</div>
    <div class="abs devtxt" style="${pos(200,230,1200)}">${txt}</div>
    <div id="majst" class="abs devtxt small" style="${pos(200,430,1200)}">${ANDROID ? 'Android te demandera de confirmer l’installation.' : 'Le jeu va se recharger.'}</div>
    <div class="f btn lilac" data-act="go" data-say="${ANDROID ? 'Installer' : 'Mettre à jour'}" style="${pos(250,600,520)}">${ANDROID ? 'Installer' : 'Mettre à jour'}</div>
    <div class="f btn ghost" data-act="back" data-say="Plus tard" style="${pos(830,600,520)}">Plus tard</div>
    ${ANDROID ? `<div class="abs devtxt small" style="${pos(200,790,1200)}">Sinon, dans l’app Downloader : ${MAJ_DL}</div>` : ''}`,
    {horsJeu:1, focus:'[data-act=go]', back, actions:{back, go}});
  later(()=>say(`Une nouvelle version d’Ardoise est prête. ${ANDROID ? 'Installer' : 'Mettre à jour'} ?`), 300);
}
/* --- Appareils (parents) : code famille pour partager la progression de l'enfant entre la télé et l'iPad --- */
const syncTxt = () => sync.busy ? 'Synchronisation…' : sync.err === 'net' ? 'Pas de connexion pour l’instant, nouvel essai tout seul.'
  : sync.ok ? `À jour (${new Date(sync.ok).toTimeString().slice(0,5).replace(':','h')}).` : 'Synchronisation au prochain lancement.';
function screenAppareils(tab, msg) {
  hush(); const code = famille(), nm = mainName();
  const head = `<div class="layer bgex"></div>${backBtn()}<div class="abs title" style="left:190px;top:52px;color:${A.fg}">Appareils</div>`;
  const back = screenReglages;
  if (!SYNC_ON()) return show(`${head}<div class="abs devtxt" style="${pos(200,300,1200)}">La sauvegarde partagée n’est pas encore branchée dans cette version.</div>`, {horsJeu:1, back, actions:{back}});
  if (code) {
    show(`${head}
      <div class="abs devtxt" style="${pos(200,190,1200)}">Cet appareil partage la progression de ${nm}.<br>Sur la télé ou l’iPad, dans Suivi &gt; Appareils, entre ce code :</div>
      <div class="abs devcode" style="${pos(200,350,1200)}">${fmtCode(code)}</div>
      <div id="devst" class="abs devtxt small" style="${pos(200,520,1200)}">${msg || syncTxt()}</div>
      <div class="f btn mint" data-act="now" data-say="Synchroniser maintenant" style="${pos(250,660,520)}">Synchroniser</div>
      <div class="f btn ghost" data-act="quit" data-say="Délier cet appareil" style="${pos(830,660,520)}">Délier</div>`,
      {horsJeu:1, back, actions:{back,
        now:()=>{ const st=$('devst'); if (st) st.textContent='Synchronisation…'; syncNow(e=>{ if ($('devst')) $('devst').textContent = e==='net' ? 'Pas de connexion. Vérifie le wifi et réessaie.' : syncTxt(); }); },
        quit:()=>screenLeave(tab)}});
    say(`Code famille : ${code.split('').join(' ')}`);
    return;
  }
  show(`${head}
    <div class="abs devtxt" style="${pos(200,200,1200)}">Partage la progression de ${nm} entre la télé et l’iPad : cartes, chemin, étoiles, leçons.<br>Le profil Admin reste sur chaque appareil.</div>
    <div id="devst" class="abs devtxt small" style="${pos(200,420,1200)}">${msg || 'Sur le premier appareil, crée le code. Sur les autres, entre-le. Rien de ce qui est déjà gagné ne se perd.'}</div>
    <div class="f btn mint" data-act="create" data-say="Créer un code famille" style="${pos(200,600,580)}">Créer un code</div>
    <div class="f btn lilac" data-act="join" data-say="J’ai déjà un code" style="${pos(820,600,580)}">J’ai un code</div>`,
    {horsJeu:1, back, actions:{back,
      create:()=>{ if (busy) return; busy = true; const st=$('devst'); if (st) st.textContent='Création du code…';
        createFamily((e)=>{ busy = false; if (e) screenAppareils(tab, 'Pas de connexion. Vérifie le wifi et réessaie.'); else { sfx.gift(); screenAppareils(tab); } }); },
      join:()=>screenKeypad(tab, '')}});
}
function screenLeave(tab) {
  hush();
  show(`<div class="layer bgex"></div>${backBtn()}<div class="abs title" style="left:190px;top:52px;color:${A.fg}">Délier cet appareil ?</div>
    <div class="abs devtxt" style="${pos(200,260,1200)}">La progression reste sur cet appareil, mais ne sera plus partagée.<br>Tu pourras le relier plus tard avec le même code.</div>
    <div class="f btn ghost" data-act="back" data-say="Annuler" style="${pos(250,560,520)}">Annuler</div>
    <div class="f btn peach" data-act="ok" data-say="Délier" style="${pos(830,560,520)}">Délier</div>`,
    {horsJeu:1, back:()=>screenAppareils(tab), actions:{back:()=>screenAppareils(tab), ok:()=>{ leaveFamily(); sfx.pop(); screenAppareils(tab); }}});
}
/* Pavé de chiffres : flèches + OK à la télécommande, doigt sur l'iPad. */
function screenKeypad(tab, typed, msg) {
  hush(); typed = typed || '';
  const slots = [0,1,2,3,4,5,6,7,8].map(i=>`<div class="kslot${i<typed.length?' on':''}${i===3||i===6?' gap':''}">${typed[i]||''}</div>`).join('');
  const keys = ['1','2','3','4','5','6','7','8','9','del','0','ok'];
  const kx = i => 560 + (i%3)*170, ky = i => 315 + Math.floor(i/3)*130;
  const kb = keys.map((k,i)=>{ const cls = k==='ok' ? 'mint' : k==='del' ? 'ghost' : 'lilac';
    const lab = k==='ok' ? 'OK' : k==='del' ? '⌫' : k, s = k==='ok' ? 'Valider' : k==='del' ? 'Effacer' : k;
    return `<div class="f btn key ${cls}" data-act="k" data-arg="${k}" data-say="${s}" style="${pos(kx(i),ky(i),150,110)}">${lab}</div>`; }).join('');
  show(`<div class="layer bgex"></div>${backBtn()}<div class="abs title" style="left:190px;top:52px;color:${A.fg}">Code famille</div>
    <div class="abs kslots" style="${pos(200,170,1200)}">${slots}</div>
    <div id="devst" class="abs devtxt small" style="${pos(1100,320,440)}text-align:left">${msg || 'Le code est affiché sur l’autre appareil, dans Suivi &gt; Appareils.'}</div>${kb}`,
    {horsJeu:1, focus:`[data-arg="${typed.length>=9?'ok':'1'}"]`, back:()=>screenAppareils(tab), actions:{back:()=>screenAppareils(tab), k:k=>{
      if (busy) return;
      if (k==='del') { typed = typed.slice(0,-1); return paint(); }
      if (k==='ok') { if (typed.length < 9) { say('Il faut 9 chiffres.'); return; }
        busy = true; const st=$('devst'); if (st) st.textContent='Recherche…';
        return joinFamily(typed, e=>{ busy = false;
          if (e === 'inconnu') { sfx.pop(); screenKeypad(tab, '', 'Ce code n’existe pas. Vérifie-le sur l’autre appareil.'); say('Ce code n’existe pas.'); }
          else if (e === 'net' && !famille()) screenKeypad(tab, typed, 'Pas de connexion. Vérifie le wifi et réessaie.');
          else { sfx.gift(); screenAppareils(tab, e ? '' : `C’est relié ! La progression de ${mainName()} est la même partout.`); } }); }
      if (typed.length < 9) { typed += k; paint(); if (typed.length === 9) { const o = scr.querySelector('[data-arg="ok"]'); if (o) setFocus(o, true); } } }}});
  const paint = () => { all('.kslot').forEach((el,i)=>{ el.textContent = typed[i]||''; el.classList.toggle('on', i<typed.length); }); };
}
/* --- Suivi (parents) : leçons de Kit et Siam et réussites --- */
const SVAR = {'s-z':'z','c-k':'k','c-s':'s','g-j':'j','e-è':'è','ti':'si'};
const PERIODES = [[0,11],[12,21],[22,30],[31,39],[40,47]];
const stTxt = id => { const t = (store.stats||{})[id], fr = (store.fragile||{})[id]; return (t && t.n ? `${t.n} réussi${t.n>1?'s':''} · ${Math.round(t.ok*100/t.n)} % réussis sans aide` : 'pas encore travaillée') + (fr!=null ? ` · <b style="color:${A.lilac}">revient en révision (${fr}/${FRAG_OK})</b>` : ''); };
const suiviTabs = tab => [['lect','Lecture',A.mint],['calc','Calcul',A.peach],['temps','Temps',A.lilac]].map((t,i)=>`<div class="f tab${t[0]===tab?' on':''}" data-act="tab" data-arg="${t[0]}" data-say="${t[1]}" style="${pos(380+i*220,52,200,84)}line-height:84px;font-size:38px;${t[0]===tab?`background:${t[2]};`:`color:${t[2]};`}">${t[1]}</div>`).join('');
const suiviBtns = () => `<div class="f sprof" data-act="reset" data-say="Remettre à zéro" style="${pos(1243,766,300,56)}">Remettre à zéro</div>
    <div class="f sprof" data-act="prof" data-say="${profil==='admin'?`Revenir au profil de ${mainName()}`:'Profil Admin'}" style="${pos(1243,834,300,56)}">${profil==='admin'?`Profil ${mainName()}`:'Admin'}</div>`;
const suiviProf = tab => { if (profil==='admin') { setProfil('main'); sfx.pop(); screenSuivi(tab); say(`Retour au profil de ${mainName()}.`); } else screenGate(()=>{ setProfil('admin'); screenSuivi(tab); say('Profil Admin.'); }, ()=>screenSuivi(tab)); };
function screenSuivi(tab, arg) {
  hush(); tab = tab || 'lect'; if (tab === 'temps') return screenTemps(arg); const isL = tab === 'lect';
  const L = isL ? lecon() : leconMath(), items = isL ? LECONS : MATHS;
  const per = isL ? PERIODES : [1,2,3,4,5].map(k=>{ const ids = MATHS.map((m,i)=>m[1]===k?i:-1).filter(i=>i>=0); return [ids[0], ids[ids.length-1]]; });
  const label = l => isL ? (l[0]==='ccv'?'CCV':l[1].join(' ')) + (SVAR[l[0]]?` <small>→ ${SVAR[l[0]]}</small>`:'') : l[2];
  const cols = per.map((p,k)=>{ let h = `<div class="abs sper" style="${pos(57+k*300,170,286)}">Période ${k+1}</div>`;
    for (let i=p[0]; i<=p[1]; i++) { const l = items[i], row = i-p[0], st = i<L?'vue':i===L?'cours':'avenir', t = (store.stats||{})[l[0]];
      const pct = t && t.n ? Math.round(t.ok*100/t.n) : -1;
      h += `<div class="f schip ${st}" data-act="set" data-arg="${l[0]}" data-say="${isL?l[1].join(' '):l[3]}" style="${pos(57+k*300,220+row*55,286,48)}">
        <span class="sg">${label(l)}</span>${pct>=0?`<i class="sdot" style="background:${pct>=80?A.mint:pct>=50?A.butter:A.pink}"></i>`:st!=='avenir'?'<i class="sdot nul"></i>':''}</div>`; }
    return h; }).join('');
  const tabs = suiviTabs(tab);
  show(`<div class="layer bgex"></div>${backBtn()}
    <div class="abs title" style="left:190px;top:52px;color:${A.fg}">Suivi</div>${tabs}
    <div id="sinfo" class="abs sinfo" style="${pos(1070,44,490)}"></div>
    ${suiviBtns()}
    <div class="abs slegend" style="${pos(662,724,560)}"><div class="lgc"><b>Leçons</b><br><i class="lg vue"></i>vues<br><i class="lg cours"></i>en cours<br><i class="lg avenir"></i>à venir</div><div class="lgc"><b>Réussi sans aide</b><br><i class="sdot" style="background:${A.mint}"></i>80 % et plus<br><i class="sdot" style="background:${A.butter}"></i>de 50 à 79 %<br><i class="sdot" style="background:${A.pink}"></i>moins de 50 %<br><i class="sdot nul"></i>pas encore travaillée</div></div>
    ${cols}`, {horsJeu:1, focus:'.schip.cours', back:screenReglages, actions:{back:screenReglages, tab:t=>screenSuivi(t), reset:()=>screenReset(tab),
      prof:()=>suiviProf(tab),
      set:id=>{ if (isL) { store.lecon = id; startAt(LV[id]); } else store.leconMath = id; far()[isL?'l':'c'] = isL ? LV[id] : MV[id]; save(); sfx.pop(); screenSuivi(tab);
        say(isL ? `Leçon en cours : ${LECONS[LV[id]][1].join(', ')||'les groupes de consonnes'}.` : `Leçon en cours : ${MATHS[MV[id]][3]}.`); }}});
  const info = el => { const id = el.getAttribute('data-arg');
    if (isL) { const l = LECONS[LV[id]]; $('sinfo').innerHTML = `<b>${l[0]==='ccv'?'CCV':l[1].join(' / ')}</b> — ${l[2]}<br><span>${stTxt(id)}</span>`; }
    else { const m = MATHS[MV[id]]; $('sinfo').innerHTML = `<b>${m[3]}</b><br><span>${stTxt(id)}</span>`; } };
  const cur0 = scr.querySelector('.schip.cours'); if (cur0) info(cur0);
  all('.schip').forEach(el=>{ el.addEventListener('mouseenter', ()=>info(el)); });
  sinfoFn = info;
}
/* Temps : la semaine choisie jour par jour, et les 6 dernières semaines. Rien de tout ça n'est montré à l'enfant. */
const MOIS = ['janv.','févr.','mars','avr.','mai','juin','juil.','août','sept.','oct.','nov.','déc.'];
const JOURS = ['lun.','mar.','mer.','jeu.','ven.','sam.','dim.'];
const fmtMin = s => { const m = Math.round((s||0) / 60); if (!s) return '0 min'; if (m < 1) return 'moins d’1 min'; return m < 60 ? `${m} min` : `${Math.floor(m/60)} h ${p2(m%60)}`; };
const sayMin = s => { const m = Math.round((s||0) / 60); if (m < 1) return s ? 'moins d’une minute' : 'zéro minute';
  const h = Math.floor(m/60), r = m%60, mm = n => `${n} minute${n>1?'s':''}`; return h ? `${h} heure${h>1?'s':''}${r?' '+r:''}` : mm(m); };
const monday = d => addDays(d, -((d.getDay() + 6) % 7));
function screenTemps(w) {
  flushTemps(); w = +w || 0;
  const t = store.temps || {}, today = new Date(), tk = dayKey(today), m0 = monday(today);
  const days = k => [0,1,2,3,4,5,6].map(i => addDays(addDays(m0, -7*k), i));
  const sum = k => days(k).reduce((a, d) => a + (t[dayKey(d)] || 0), 0);
  const wk = days(w), vals = wk.map(d => t[dayKey(d)] || 0), top = Math.max(900, Math.max.apply(null, vals));
  const played = vals.filter(v => v >= 60).length, tot = sum(w);
  const wName = k => k === 0 ? 'Cette semaine' : k === 1 ? 'Semaine dernière' : `Semaine du ${days(k)[0].getDate()} ${MOIS[days(k)[0].getMonth()]}`;
  const bars = wk.map((d, i) => { const k = dayKey(d), v = vals[i], fut = k > tk, h = v ? Math.max(8, Math.round(v * 330 / top)) : 0, x = 70 + i*136;
    return `${fut ? '' : `<div class="abs tval${k===tk?' now':''}" style="${pos(x-10,700-h-52,120)}">${v ? fmtMin(v).replace('moins d’1 min','< 1 min') : '–'}</div>`}
      <div class="abs tbar${k===tk?' now':''}" style="${pos(x+18,700-h,64,h)}"></div>
      <div class="abs tday${k===tk?' now':''}${fut?' fut':''}" style="${pos(x-10,716,120)}">${JOURS[i]}<br><b>${d.getDate()}</b></div>`; }).join('');
  const maxW = Math.max(900, Math.max.apply(null, [0,1,2,3,4,5].map(sum)));
  const rows = [0,1,2,3,4,5].map(k => { const s = sum(k);
    return `<div class="f twk${k===w?' on':''}" data-act="wk" data-arg="${k}" data-say="${wName(k)} : ${sayMin(s)}" style="${pos(1100,190+k*90,443,76)}">
      <span class="twn">${wName(k)}</span><span class="tws">${fmtMin(s)}</span><i class="twb" style="width:${Math.round(s*395/maxW)}px"></i></div>`; }).join('');
  show(`<div class="layer bgex"></div>${backBtn()}
    <div class="abs title" style="left:190px;top:52px;color:${A.fg}">Suivi</div>${suiviTabs('temps')}
    <div class="abs tbig" style="${pos(57,175,470)}"><span>${w ? wName(w) : 'Aujourd’hui'}</span><b>${fmtMin(w ? tot : t[tk])}</b></div>
    <div class="abs tbig" style="${pos(530,175,470)}"><span>${w ? 'Par jour joué' : 'Cette semaine'}</span><b>${w ? fmtMin(played ? tot/played : 0) : fmtMin(tot)}</b></div>
    <div class="abs tline" style="${pos(57,700,960,0)}"></div>${bars}
    <div class="abs sper" style="${pos(1100,140,443)}">6 dernières semaines</div>${rows}
    <div class="abs tnote" style="${pos(57,820,1000)}">Compté pendant le jeu seulement : ni la veille, ni les Réglages, ni après 2 minutes sans toucher à rien.</div>
    ${suiviBtns()}`, {horsJeu:1, focus:`[data-act=wk][data-arg="${w}"]`, back:screenReglages, actions:{back:screenReglages, tab:x=>screenSuivi(x),
      wk:k=>{ sfx.pop(); screenTemps(k); }, reset:()=>screenReset('temps'), prof:()=>suiviProf('temps')}});
  if (!w) later(()=>say(`Aujourd’hui : ${sayMin(t[tk])}. Cette semaine : ${sayMin(tot)}.`), 300);
}
let sinfoFn = null;
document.addEventListener('keyup', ()=>{ const c = $('sinfo') && scr.querySelector('.schip.focus'); if (c && sinfoFn) sinfoFn(c); });
/* ================= Le chemin de progression ================= */
/* Un monde par période. Pierres rondes menthe = sons (ordre Kit et Siam), carrés pêche = calcul.
   Le compagnon se tient sur la leçon de lecture la plus avancée jamais atteinte (store.far) : il ne recule jamais,
   même si l'ajustement automatique fait réviser une leçon précédente. Chaque mission finie pose une étoile
   (3 au plus) sur la leçon travaillée. Un coffre attend au bout de chaque monde : un paquet étoile. */
const MONDES = [
  {nom:'Le jardin', col:A.mint}, {nom:'La rivière', col:A.blue}, {nom:'La forêt', col:A.lilac},
  {nom:'La montagne', col:A.peach}, {nom:'Le ciel', col:A.butter}];
const MLAB = {n10:'5', cmp:'&gt;', add10:'+', n20:'15', add20:'8+5', dix:'10', du59:'42', dbl:'3+3', du99:'99', plus10:'+20',
  add100:'+100', moins:'−', moins100:'−50', moitie:'½', pb:'?'};
const STONES = MONDES.map((m,k)=>{ const out = [], P = PERIODES[k], ls = [], ms = [];
  for (let i=P[0]; i<=P[1]; i++) ls.push({t:'l', i:i, id:LECONS[i][0]});
  MATHS.forEach((x,i)=>{ if (x[1]===k+1) ms.push({t:'c', i:i, id:x[0]}); });
  ls.forEach((s,j)=>{ out.push(s); ms.forEach((c,q)=>{ if (Math.round((q+1)*ls.length/(ms.length+1)) === j+1) out.push(c); }); });

  /* une pierre de calcul s'ouvre dès que le compagnon l'a dépassée sur le chemin (nl = leçon de lecture qui la suit) */
  out.forEach((s,j)=>{ if (s.t==='c') { const nx = out.slice(j+1).filter(x=>x.t==='l')[0]; s.nl = nx ? nx.i : P[1]+1; } });
  return out; });
const monde = i => { for (let k=0;k<5;k++) if (i<=PERIODES[k][1]) return k; return 4; };
/* Les coffres ne récompensent que les mondes finis en jouant : ceux déjà derrière l'enfant au départ
   (niveau du mois, test de placement, réglage du Suivi) sont « passés » sans coffre. store.m0 = premier monde à coffre. */
const skipTo = i => { const m = monde(i); if (!(store.m0 >= m)) store.m0 = m; };
/* Départ fixé par le test de placement ou le Suivi : le chemin suit le vrai niveau, même plus bas que celui du mois. */
const startAt = i => { store.m0 = monde(i); if (store.far) store.far.l = i; };
const far = () => { const f = store.far || (store.far = {l:lecon(), c:leconMath()}); if (store.m0 == null) { skipTo(f.l); save(); }
  if (f.l < lecon()) f.l = lecon(); if (f.c < leconMath()) f.c = leconMath(); return f; };
const reached = s => s.i <= far()[s.t] || (s.t==='c' && s.nl <= far().l);
const nStars = id => Math.min(3, (store.stars||{})[id]||0);
/* Coffres des mondes déjà passés au départ : on les rattrape un par un, dans l'ordre, toutes les RAT missions finies
   (store.rat = missions comptées pour le prochain). */
const RAT = 3;
const chestSkipped = k => k < (store.m0||0) && !(store.chests||{})[k];
const nextSkipped = () => { for (let k=0; k<5; k++) if (chestSkipped(k)) return k; return -1; };
/* Monde pas encore fini : son coffre s'ouvre aussi après RAT missions finies dans ce monde (store.wm), pour qu'un coffre vienne toujours. */
const wmCount = k => Math.min(RAT, (store.wm||{})[k]||0);
const worldReady = k => k >= (store.m0||0) && !(store.chests||{})[k] && (far().l > PERIODES[k][1] || (store.wm||{})[k] >= RAT);
/* un seul coffre à la fois : celui d'un rattrapage attend que celui du monde actuel soit ouvert */
const chestReady = k => !(store.chests||{})[k] && (k >= (store.m0||0) ? worldReady(k) : k === nextSkipped() && (store.rat||0) >= RAT && ![0,1,2,3,4].some(worldReady));
/* tracé : 3 rangées en S, de bas en haut */
const PR = 112.5;
const pathPts = () => { const segs = [];
  segs.push({x0:200,y0:710,x1:1330,y1:710}); segs.push({cx:1330,cy:597.5,dir:1}); segs.push({x0:1330,y0:485,x1:270,y1:485});
  segs.push({cx:270,cy:372.5,dir:-1}); segs.push({x0:270,y0:260,x1:1250,y1:260});
  segs.forEach(s=>{ s.len = s.cx!=null ? Math.PI*PR : Math.abs(s.x1-s.x0); });
  return segs; };
const SEGS = pathPts(), PLEN = SEGS.reduce((a,s)=>a+s.len,0);
const ptAt = d => { for (let k=0;k<SEGS.length;k++) { const s = SEGS[k];
    if (d <= s.len || k===SEGS.length-1) { if (s.cx==null) return {x:s.x0+(s.x1-s.x0)*Math.min(1,d/s.len), y:s.y0};
      const a = Math.PI/2 - d/PR; return {x:s.cx + s.dir*Math.cos(a)*PR, y:s.cy + Math.sin(a)*PR}; }
    d -= s.len; } };
const pathD = `M200 710 H1330 A${PR} ${PR} 0 0 0 1330 485 H270 A${PR} ${PR} 0 0 1 270 260 H1450`;
/* les 5 mondes : fond fixe, puis les morceaux animés (fx), puis le chemin, puis la neige qui tombe devant.
   Jardin : les fleurs éclosent doucement. Rivière : l'eau coule lentement. Forêt : les arbres se balancent comme dans une brise.
   Montagne : la neige tombe. Ciel : les étoiles scintillent, une étoile filante passe de temps en temps (startShooting). */
const mondeSvg = k => { const c = MONDES[k].col, dk = mix(c,'#000000',.78), dk2 = mix(c,'#000000',.86); let o = '', fx = '', top = '';
  let sd = 7+k; const r = ()=>{ sd=(sd*9301+49297)%233280; return sd/233280; };
  if (k===0) { o += `<path d="M0 820 Q300 720 620 800 T1200 780 T1600 760 V900 H0Z" fill="${dk}"/><path d="M0 860 Q400 800 800 860 T1600 840 V900 H0Z" fill="${dk2}"/>`;
    for (let i=0;i<14;i++) { const x = r()*1600, y = 800+r()*80, rr = 5+r()*6, col = pick([A.pink,A.butter,A.mint]), R = rr*1.25;
      const pet = range(5).map(q=>{ const a = q*Math.PI*2/5 - Math.PI/2; return `<circle cx="${n1(x+Math.cos(a)*R)}" cy="${n1(y+Math.sin(a)*R)}" r="${n1(rr*.85)}" fill="${col}"/>`; }).join('');
      fx += fxBox(x-R*2.2, y-R*2.2, R*4.4, R*4.4, `<g opacity=".6">${pet}<circle cx="${n1(x)}" cy="${n1(y)}" r="${n1(rr*.6)}" fill="${A.butter}"/></g>`, anim('fxBloom', 5+(i%4)*1.3, -i*1.1)); } }
  if (k===1) { for (let i=0;i<4;i++) { const y = 770+i*36;
      fx += fxBox(0, y-24, 2400, 900-(y-24), `<path d="M0 ${y} Q200 ${y-36} 400 ${y} T800 ${y} T1200 ${y} T1600 ${y} T2000 ${y} T2400 ${y} V900 H0Z" fill="${i%2?dk2:dk}" opacity=".9"/>`, anim('fxFlow', 34-i*4, -i*7, 'linear')); }
    for (let i=0;i<12;i++) { const x = 60+r()*1400, y = 790+r()*90, w = 24+r()*30;
      fx += fxBox(x, y-4, w, 8, `<path d="M${n1(x+4)} ${n1(y)} H${n1(x+w-4)}" stroke="${mix(c,'#ffffff',.35)}" stroke-width="4" stroke-linecap="round"/>`, 'opacity:0;'+anim('fxGlint', 4.5+(i%4)*.8, -r()*5)); } }
  if (k===2) { for (let i=0;i<22;i++) { const x = i*78 - 20 + r()*30, h = 140 + r()*160, y = 900;
      fx += fxBox(x, y-h, 100, h, `<path d="M${n1(x)} ${y} L${n1(x+50)} ${n1(y-h)} L${n1(x+100)} ${y}Z" fill="${i%2?dk:dk2}"/>`, anim('fxSway1', 6.5+(i%3)*.8, -(x/1600)*6)+orig('50% 100%')); } }
  if (k===3) { o += `<path d="M-50 900 L300 520 L520 760 L800 420 L1080 740 L1330 500 L1650 900Z" fill="${dk2}"/><path d="M300 520 L250 574 L300 560 L345 570Z M800 420 L740 486 L800 470 L860 488Z M1330 500 L1285 548 L1330 538 L1372 550Z" fill="${mix(c,'#ffffff',.3)}" opacity=".25"/>`;
    for (let i=0;i<44;i++) { const x = r()*1600, y = -10, rr = 3+r()*4, d = 16+r()*14;
      top += fxBox(x-rr, y-rr, rr*2, rr*2, `<circle cx="${n1(x)}" cy="${n1(y)}" r="${n1(rr)}" fill="#fff" opacity="${n1(.45+r()*.4)}"/>`, anim(i%2?'fxSnow':'fxSnow2', d, -r()*d, 'linear')); } }
  if (k===4) { for (let i=0;i<40;i++) { const x = r()*1600, y = r()*880, z = 6+r()*14, op = .15+r()*.35;
      fx += fxBox(x, y, z, z, `<g opacity="${n1(op*100)/100}">${ICON.star(A.butter)}</g>`, anim('fxTw', 3.2+(i%5)*.9, -((i*1.3)%5)), '0 0 40 40'); }
    o += icon('moon',1460,560,120,A.butter); }
  return `<svg viewBox="0 0 1600 900" xmlns="http://www.w3.org/2000/svg"><defs><radialGradient id="mglow"><stop offset="0" stop-color="${c}" stop-opacity=".22"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient></defs>
    <rect width="1600" height="900" fill="#07060a"/><ellipse cx="800" cy="300" rx="1000" ry="520" fill="url(#mglow)"/>${o}</svg>
    ${fx?`<div class="fxs">${fx}</div>`:''}
    <svg class="fxtop" viewBox="0 0 1600 900" xmlns="http://www.w3.org/2000/svg">
    <path d="${pathD}" stroke="#000" stroke-opacity=".45" stroke-width="92" fill="none" stroke-linecap="round" transform="translate(0 10)"/>
    <path d="${pathD}" stroke="${mix(c,'#1a1420',.72)}" stroke-width="84" fill="none" stroke-linecap="round"/>
    <path d="${pathD}" stroke="${c}" stroke-opacity=".28" stroke-width="7" fill="none" stroke-linecap="round" stroke-dasharray="3 26"/></svg>
    ${top?`<div class="fxs">${top}</div>`:''}`; };
/* ciel : de temps en temps, une étoile filante traverse le haut du ciel, au hasard */
const startShooting = () => { if (!fxOn()) return;
  const next = () => later(()=>{ const box = scr.querySelector('.mfx .fxs'); if (!box) return;
    const x = 420 + Math.random()*1000, y = 40 + Math.random()*200, d = document.createElement('div');
    d.className = 'fx shoot'; d.style.left = x+'px'; d.style.top = y+'px';
    d.innerHTML = `<svg viewBox="0 0 200 100" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="shg" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="${A.butter}"/><stop offset="1" stop-color="${A.butter}" stop-opacity="0"/></linearGradient></defs><path d="M8 92 L190 8" stroke="url(#shg)" stroke-width="5" stroke-linecap="round"/><circle cx="8" cy="92" r="5" fill="${A.butter}"/></svg>`;
    box.appendChild(d); later(()=>{ if (d.parentNode) d.parentNode.removeChild(d); }, 2000); next(); }, 7000 + Math.random()*11000);
  next(); };
const chestSvg = (st, col) => { const open = st > 0; return `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
  <ellipse cx="50" cy="92" rx="42" ry="7" fill="#000" opacity=".45"/>
  ${st===1 ? `<path d="M50 44 L22 -4 M50 44 L50 -8 M50 44 L78 -4" stroke="${A.butter}" stroke-width="7" stroke-linecap="round" opacity=".35"/>` : ''}
  ${open ? `<path d="M14 50 L8 16 Q8 10 14 10 H86 Q92 10 92 16 L86 50Z" fill="${F('#7d5440')}"/><path d="M18 48 L14 18 H86 L82 48Z" fill="${st===1 ? A.butter : '#2a1c1c'}" opacity="${st===1 ? .55 : .9}"/>` : ''}
  ${st===1 ? `<rect x="26" y="20" width="22" height="30" rx="4" fill="${A.peach}" transform="rotate(-14 37 35)"/><rect x="52" y="18" width="22" height="30" rx="4" fill="${A.lilac}" transform="rotate(12 63 33)"/>` : ''}
  <path d="M8 48 H92 V82 Q92 90 84 90 H16 Q8 90 8 82Z" fill="${F('#a8714f')}"/>
  ${open ? '' : `<path d="M8 50 V36 Q8 18 50 18 Q92 18 92 36 V50Z" fill="${F('#c38a63')}"/><path d="M28 19 V50 M72 19 V50" stroke="${col}" stroke-width="7"/>`}
  <path d="M28 48 V90 M72 48 V90" stroke="${col}" stroke-width="7"/><rect x="8" y="46" width="84" height="7" fill="#000" opacity=".25"/>
  <rect x="40" y="42" width="20" height="24" rx="5" fill="${F(A.gold)}"/><circle cx="50" cy="52" r="3.5" fill="#5a3a20"/></svg>`; };
const stoneHtml = (s, k, idx, cur, fresh) => { const p = ptAt(idx*PLEN/(STONES[k].length-1)), on = reached(s), isC = s.t==='c';
  const L = isC ? null : LECONS[s.i], lab = isC ? MLAB[s.id] : (s.id==='ccv' ? 'fr' : L[1][0]);
  const col = isC ? A.peach : A.mint, sz = cur ? 120 : 100, n = nStars(s.id);
  const say = isC ? MATHS[s.i][3] : (s.id==='ccv' ? 'Deux consonnes, comme dans frites' : gSay(L[1][0]));
  const cap = isC ? MATHS[s.i][3] : (s.id==='ccv' ? 'Deux consonnes, comme dans « fr »' : 'Le son « ' + L[1][0] + ' »');
  const stars = range(3).map(j=>`<i class="pstar${j<n?' on':''}${fresh!=null&&fresh>=0&&j>=fresh&&j<n?' new':''}">${iconSvg('star', j<n?A.butter:'#3a3444', 1)}</i>`).join('');
  return `<div class="f${on?' sel2':' nonav'} stone${isC?' sq':''}${on?' on':''}${cur?' cur':''}" data-act="stone" data-t="${s.t}" data-i="${s.i}" data-id="${s.id}" data-on="${on?1:0}" data-say="${say}" data-cap="${cap}" style="${pos(p.x-sz/2,p.y-sz/2,sz,sz)}${on?`background:${col};`:`border-color:${mix(col,'#000000',.45)};color:${mix(col,'#000000',.25)};`}">
    <span class="slab${/^<svg/.test(lab)?' pic':lab.replace(/&[a-z]+;/g,'x').length>4?' xs':lab.replace(/&[a-z]+;/g,'x').length>2?' sm':''}">${lab}</span><div class="pstars">${stars}</div></div>`; };
/* opt : {k: monde affiché, after: {gained:[ids], moved:bool, next:fn}} */
function screenPath(opt) {
  opt = opt || {}; hush(); const f = far(), here = monde(f.l);
  const rd = [0,1,2,3,4].filter(chestReady); let k = opt.k != null ? opt.k : rd.length ? rd[0] : here;
  const after = opt.after, M = MONDES[k], list = STONES[k], c = CP();
  const curIdx = k === here ? list.map(s=>s.t==='l'&&s.i<=f.l).lastIndexOf(true) : -1;
  const done = k < here, ready = chestReady(k), opened = !!(store.chests||{})[k], cst = ready ? 1 : opened ? 2 : 0;
  const stones = list.map((s,i)=>stoneHtml(s, k, i, i===curIdx, after && has(after.gained, s.id) ? (after.prev[s.id]||0) : -1)).join('');
  const cp = curIdx >= 0 ? ptAt(Math.max(0, curIdx*PLEN/(list.length-1) - 100)) : null;
  const comp = cp ? `<div id="pompon" class="${after&&after.moved?'hop2':'breathe'}" style="${pos(cp.x-60,cp.y-112,120,120*PB.h/PB.w)}z-index:3">${compSvg(cid(),after?'happy':'open',after?'up':'',store.worn)}</div>` : '';
  const dots = MONDES.map((m,j)=>{ const fin = j < here, lk = j > here;
    return `<i class="mdot${j===k?' on':''}${fin?' fin':''}${lk?' lk':''}" style="${lk?'':`background:${m.col};`}">${fin?iconSvg('check','#1a1020',1):lk?iconSvg('lock','#6f6878',1):''}</i>`; }).join('');
  const chest = `<div class="f chest${ready?' ready':''}${opened?' open':''}" data-act="chest" data-say="${ready?'Le coffre ! Ouvre-le':opened?'Coffre ouvert':'Le coffre du bout du chemin'}" style="${pos(1370,160,170,170)}">${chestSvg(cst, M.col)}${opened?`<i class="cchk">${iconSvg('check','#1a1020',1)}</i>`:''}</div>`;
  /* 3 ronds sous le coffre pas encore prêt : missions comptées vers lui */
  const nr = ready || opened || k > here ? -1 : chestSkipped(k) ? (k === nextSkipped() ? (store.rat||0) : 0) : wmCount(k);
  const locks = nr >= 0 ? `<div class="abs" style="${pos(1355,345,200)}text-align:center">${range(RAT).map(i=>`<i class="rlock${i<nr?' on':''}" style="${i<nr?`background:${M.col};`:''}"></i>`).join('')}</div>` : '';
  const gn = after ? after.gained.filter(id=>list.some(x=>x.id===id)).reduce((a,id)=>a+nStars(id)-(after.prev[id]||0),0) : 0;
  const bubTxt = after && after.test ? 'Je sais où tu en es !' : after ? (gn > 1 ? gn+' étoiles de plus !' : gn === 1 ? 'Une étoile de plus !' : 'Mission finie !') + (after.moved ? '<br><span style="color:'+A.mint+'">On avance !</span>' : '') : '';
  const nextBtn = after ? `<div class="f btn peach" data-act="cont" style="${pos(1080,36,480)}height:100px;line-height:100px;font-size:46px" data-say="Mes cartes">Mes cartes !</div>` : '';
  const nav = after ? '' : `<div class="f round${k===0?' off':''}" data-act="mk" data-arg="${k-1}" data-dir="-1" style="${pos(1130,40,96,96)}" data-say="Monde d'avant">${iconSvg('back',A.fg,1)}</div>
    <div class="f round${k>=here?' off':''}" data-act="mk" data-arg="${k+1}" data-dir="1" style="${pos(1474,40,96,96)}" data-say="Monde suivant">${iconSvg('next',A.fg,1)}</div>`;
  show(`<div class="layer mfx">${mondeSvg(k)}</div>${after?'':backBtn()}
    <div class="abs title" style="left:${after?60:190}px;top:46px;color:${M.col}">${M.nom}</div>
    <div class="abs small" style="left:${after?62:192}px;top:122px;font-size:30px;color:${A.muted}">Le chemin de ${c.name}</div>
    ${after?'':`<div class="abs mdots" style="${pos(1240,72,224)}">${dots}</div>`}${nav}
    ${stones}${chest}${locks}${comp}${after?'':`<div id="scap" class="abs scap" style="${pos(300,812,1000)}color:${M.col}"></div>`}
    ${cp&&after ? bubble('bub', Math.max(30,Math.min(1600-520,cp.x+60)), Math.max(150,cp.y-280), 460, bubTxt, A.mint) : ''}
    ${nextBtn}`,
    {focus: after ? '.btn' : opt.dir ? ((opt.dir>0 ? k<here : k>0) ? '[data-dir="'+opt.dir+'"]' : (opt.dir>0 ? k>0 : k<here) ? '[data-dir="'+(-opt.dir)+'"]' : '[data-act=back]') : (ready ? '.chest' : '[data-act=back]'), back: after ? null : screenWake, actions:{
      back:screenWake, mk:j=>{ j=+j; if (j>=0 && j<=here) { sfx.pop(); screenPath({k:j, dir:j>k?1:-1}); } },
      stone:(a,el)=>{ el.classList.remove('wiggle'); void el.offsetWidth; el.classList.add('wiggle');
        if (el.getAttribute('data-on') !== '1' || after) { showCap(el); return say(el.getAttribute('data-say')); }
        hush(); sfx.pop(); S.free = {t:el.getAttribute('data-t'), id:el.getAttribute('data-id')}; S.kind = S.free.t==='c' ? 'calc' : 'read'; startMission(); },
      chest:()=>{ if (after) { hush(); return after.next(); } if (chestReady(k)) openChest(k, after ? after.next : ()=>screenPath({k:k})); else say(opened ? 'Ce coffre est déjà ouvert. Les cartes sont dans ton album.' : chestSkipped(k) ? (k === nextSkipped() ? `Encore ${RAT-(store.rat||0)} mission${RAT-(store.rat||0)>1?'s':''} et ce coffre est à toi !` : 'Ce coffre viendra après les autres. Continue les missions !') : k > here ? 'Ce coffre est plus loin. Continue les missions !' : `Encore ${RAT-wmCount(k)} mission${RAT-wmCount(k)>1?'s':''} et ce coffre est à toi !`); },
      cont:()=>{ hush(); after.next(); }}});
  if (k === 4) startShooting();
  if (after) { later(()=>sfx.good(), 500);
    const sp = after.test ? `Bravo${NOM()} ! Maintenant je sais où tu en es.` + (ready ? ' Et regarde : le coffre est à toi ! On l’ouvre juste après tes cartes.' : '') : (gn > 1 ? `Bravo${NOM()} ! ${gn} étoiles de plus sur le chemin.` : gn === 1 ? `Bravo${NOM()} ! Une étoile de plus sur le chemin.` : `Bravo${NOM()} !`) + (after.moved ? ` ${c.name} avance !` : '') + (ready ? ' Et regarde : le coffre est à toi ! On l’ouvre juste après tes cartes.' : '');
    later(()=>say(sp), 600); }
  else { const s = curIdx>=0 ? list[curIdx] : null;
    later(()=>say(ready ? `Le coffre du ${M.nom.replace(/^Le |^La /,'')} t'attend ! Ouvre-le.` : s ? `${M.nom}. ${c.name} est ici : le son ${LECONS[s.i][1][0]}.` : done ? `${M.nom}. Tu as fini ce monde !` : `${M.nom}. On y arrivera bientôt !`), 400); }
}
/* Fin de mission : une étoile sur la leçon travaillée, puis le compagnon avance si le niveau a monté */
function missionPath(next) {
  const st = store.stars || (store.stars = {}), gained = [], prev = {}, f0 = far().l, wasTest = !!S.place;   /* mission de départ : elle sert à trouver le niveau, pas d'étoiles */
  /* étoiles selon le résultat : 3 = sans aucune erreur, 2 = au moins 3 exercices sur 5 du premier coup, 1 = mission finie. On garde la meilleure. */
  const ids = []; if (S.free) ids.push([S.free.id, S.free.t==='c' ? 'calc' : 'lect']); else { if (S.kind !== 'calc') ids.push([LECONS[lecon()][0], 'lect']); if (S.kind !== 'read') ids.push([MATHS[leconMath()][0], 'calc']); }
  ids.forEach(x=>{ const rs = wasTest ? [] : (S.res||[]).filter(r=>r.a===x[1]); if (!rs.length) return;
    const ok = rs.filter(r=>r.ok).length, n = ok === rs.length ? 3 : ok / rs.length >= .6 ? 2 : 1, old = st[x[0]]||0;
    prev[x[0]] = old; if (n > old) { st[x[0]] = n; gained.push(x[0]); } });
  { const w = monde(f0), wm = store.wm || (store.wm = {}); if (w >= (store.m0||0) && (wm[w]||0) < RAT) wm[w] = (wm[w]||0) + 1; }
  /* le rattrapage ne compte pas la mission qui vient d'ouvrir le coffre du monde actuel */
  if (nextSkipped() >= 0 && (store.rat||0) < RAT && ![0,1,2,3,4].some(worldReady)) store.rat = (store.rat||0) + 1;
  if (!S.free) adapt(); const f = far(); save();
  const ready = [0,1,2,3,4].filter(chestReady);
  /* on ouvre le monde de la pierre qui a gagné des étoiles (sinon on ne les verrait pas), sinon celui d'un coffre prêt */
  let kk = ready.length ? ready[0] : monde(f.l);
  for (let q=0; q<gained.length; q++) for (let w=0; w<5; w++) if (q === 0 && STONES[w].some(x=>x.id===gained[0])) kk = w;
  screenPath({k: kk, after:{gained:gained, prev:prev, moved: f.l > f0, test: wasTest, next:next}});
}
/* Paquet étoile du coffre : 3 cartes, au moins rares, la dernière épique ou légendaire */
const drawStar = () => { const out = [];
  for (let s=0;s<3;s++) { let r;
    if (s < 2) { const x = Math.random()*100; r = x < 78 ? 'rare' : x < 98 ? 'epique' : 'legendaire'; }
    else r = Math.random() < .85 ? 'epique' : 'legendaire';
    out.push(pickCard(r, out)); }
  return out; };
function openChest(k, next) {
  if (chestSkipped(k)) store.rat = 0;
  (store.chests || (store.chests = {}))[k] = 1;
  S.drawn = drawStar(); S.packCol = 'star'; S.drawn.forEach(id=>{ store.cards[id]=(store.cards[id]||0)+1; store.seen[id]=true; }); markFresh(S.drawn); save();
  show(`<div class="layer bgex"></div><div class="abs title" style="${pos(0,30,1600)}text-align:center;color:${A.butter}">Le coffre ${MONDES[k].nom.replace(/^Le /,'du ').replace(/^La /,'de la ')}</div>
    <div class="f pack p-star" id="pk0" data-act="x" style="${pos(650,240,300,440)}"><div class="foil"></div><div class="pemb">${compSvg(cid(),'happy','up',[])}</div><div class="plab">Paquet étoile</div></div>
    <div class="abs small" id="ptxt" style="${pos(0,770,1600)}text-align:center;font-size:42px;color:${A.peach}">Un paquet étoile !</div>`, {actions:{}});
  sfx.gift(); confetti(60); busy = true;
  later(()=>say(`Bravo${NOM()} ! Tu as fini ${MONDES[k].nom.toLowerCase()}. Voici un paquet étoile !`), 300);
  const pk = $('pk0'); later(()=>pk.classList.add('shake'), 1600); later(()=>{ sfx.rip(); pk.classList.add('ripped'); }, 2700);
  if (!next) return later(()=>{ pk.style.display='none'; revealCards(); }, 3200);
  later(()=>{ pk.style.display='none'; revealCards(()=>{
    scr.insertAdjacentHTML('beforeend', `<div class="f btn peach" id="okc" data-act="ok" style="${pos(560,760,480)}height:100px;line-height:100px;font-size:46px" data-say="Super">Super !</div>`);
    actions.ok = ()=>{ hush(); next(); }; setFocus($('okc'), true); say('Elles sont rangées dans ton album.'); }); }, 3200);
}
/* --- 7. Il s'endort --- */
function screenSleep() {
  hush(); sfx.night(); const c = CP();
  show(`<div class="layer">${roomSvg({sleep:true})}</div><div class="layer vignette"></div>
    <div class="abs title" style="left:520px;top:400px;color:${A.lilac}">Bonne nuit ${c.name}</div>
    <div class="abs small" style="left:522px;top:490px;font-size:36px">Merci${NOM()}, à demain !</div>
    <div class="f btn ghost" data-act="again" style="${pos(520,600,460)}font-size:40px" data-say="Nouvelle séance">Nouvelle séance</div>`,
    {horsJeu:1, actions:{again:()=>screenWake()}});
  later(()=>say(`${c.name} s'endort. Merci${NOM()}, à demain !`), 900);
}

if (/[?&]debug/.test(location.search)) window.__p = {screenGate:screenGate, screenConfirm:screenConfirm, doReset:doReset, screenAlbum:screenAlbum, screenWake:screenWake, GEN:GEN, renderExercise:renderExercise, chestReady:chestReady, nextSkipped:nextSkipped, far:far, screenPath:()=>screenPath(), missionPath:missionPath, screenPacks:screenPacks, openChest:openChest, S:S, store:store, screenPlay:screenPlay, save:save, compSvg:compSvg, giftSvg:giftSvg, cardFace:cardFace, defs:defs, GIFTS:GIFTS, COMP:COMP, COMP_IDS:COMP_IDS, RAR:RAR, TYPES:TYPES, SLOT:SLOT, headOf:headOf, F:F, g:g, iconSvg:iconSvg};
/* --- Planche de toutes les cartes (lien #planche) --- */
const USE = {miam:'Se mange ou s’utilise, puis disparaît', tenue:'Se porte', deco:'Reste dans la chambre'};
const SLOTNAME = {tete:'sur la tête',oreille:'sur l’oreille',cou:'autour du cou',yeux:'sur les yeux',dos:'dans le dos',pieds:'aux pieds'};
/* Planche des sons (#sons) : ce que la voix dit pour chaque graphème, à écouter sur chaque appareil */
function renderSons() {
  let b = $('board'); if (!b) { b = document.createElement('div'); b.id = 'board'; document.body.appendChild(b); }
  const PER = [0, 12, 22, 31, 40, LECONS.length], seen = {};
  const btn = (txt, lab) => `<button class="sbtn" data-dire="${txt}">${lab}</button>`;
  const per = k => LECONS.slice(PER[k], PER[k+1]).map(l=>l[1].filter(g=>{ const f = !seen[g] || (LSAY[l[0]] && LSAY[l[0]][0] === g); seen[g] = 1; return f; }).map(g=>{ const L = LSAY[l[0]] && LSAY[l[0]][0] === g ? l[0] : null;
    return `<tr><td class="sg">${g}</td><td>« ${sonSay(g, L)} »</td><td>${L ? LSAY[L][2] : REP[g]}</td><td>${btn(sonSay(g, L),'Son')} ${btn(gSay(g, L),'Avec le mot')}</td></tr>`; }).join('')).join('');
  const syl = SV.map(v=>`<tr><td class="sg">${v}</td><td>${SC.map(c=>btn(sylSay(c+v), c+v)).join(' ')}</td></tr>`).join('');
  b.innerHTML = `<header><h1>Planche des sons</h1><p>Ce que la voix dit pour chaque son de la méthode, dans l’ordre des leçons. Les consonnes se disent avec un petit « eu » (beu, et non bé) : une voix de synthèse ne sait pas dire une consonne seule. Touche un bouton pour écouter avec la voix de cet appareil (elle change entre l’iPad et la télé).</p>
    <a class="blink2" href="#">Retour au jeu</a></header>
    ${[0,1,2,3,4].map(k=>`<section><h2 style="color:${A.mint}">Période ${k+1}</h2><table class="stab"><tr><th>Lettres</th><th>La voix dit</th><th>Mot-repère</th><th>Écouter</th></tr>${per(k)}</table></section>`).join('')}
    <section><h2 style="color:${A.butter}">Syllabes</h2><table class="stab">${syl}</table></section>`;
  b.onclick = e => { let t = e.target; while (t && t !== b && !(t.getAttribute && t.getAttribute('data-dire'))) t = t.parentNode; if (t && t !== b) say(t.getAttribute('data-dire')); };
}
function renderBoard() {
  let b = $('board'); if (!b) { b = document.createElement('div'); b.id = 'board'; document.body.appendChild(b); }
  const sec = k => { const T = TYPES[k], ids = byRarity(k);
    return `<section><h2 style="color:${T.col}"><span class="tico">${iconSvg(T.ico,T.col)}</span>${T.label} <small>${T.long} · ${ids.length} cartes</small></h2>
      <div class="bgrid">${ids.map(id=>{ const G=GIFTS[id];
        return `<div class="bitem"><div class="bcell"><div class="card mini up r-${G.r}" style="left:0;top:0;width:200px;height:280px"><div class="inner">${cardFace(id,true).replace(/<div class="dup[^"]*">[^<]*<\/div>/,'')}</div></div></div>
          <p><b>${G.name}</b><br>${RAR[G.r].label} · ${k==='tenue'?'Se porte '+SLOTNAME[SLOT[id]]:k==='deco'&&DPLACE[id]?'Prend la place de '+GIFTS[DPLACE[id]].name:k==='deco'&&GIFT_IDS.some(x=>DPLACE[x]===id)?'Prend la place de '+GIFTS[GIFT_IDS.filter(x=>DPLACE[x]===id)[0]].name:USE[k]}<br><i>« ${G.line} »</i></p></div>`; }).join('')}</div></section>`; };
  b.innerHTML = `<header><h1>Planche des cartes</h1><p>Les ${GIFT_IDS.length} cartes du jeu, rangées par album : ${GIFT_IDS.filter(id=>GIFTS[id].type==='miam').length} surprises, ${GIFT_IDS.filter(id=>GIFTS[id].type==='tenue').length} tenues et ${GIFT_IDS.filter(id=>GIFTS[id].type==='deco').length} déco, de la moins rare à la plus rare. Une seule tenue par emplacement, et certaines déco prennent la place d’une autre. Tenues et déco ne sortent jamais en double tant qu’il en reste à gagner ; seules les surprises se répètent.
    Un paquet donne 3 cartes : les deux premières sont communes à 70 %, rares à 22 %, épiques à 7 % et légendaires à 1 %. La troisième est au moins rare (70 % rare, 24 % épique, 6 % légendaire).</p>
    <a class="blink2" href="#">Retour au jeu</a> <a class="blink2 alt" href="#compagnons">Planche des compagnons</a></header>${['miam','tenue','deco'].map(sec).join('')}`;
}
const POSES = [['open','','Normal',[]],['happy','up','Content',[]],['wow','up','Surpris',[]],['sleep','','Fatigué',[]],['happy','up','Habillé',['bonnet','echarpe']],['happy','up','Grande tenue',['couronne','cape','lunettes','bottes']],['happy','up','Aventure',['pirate','masque','bandana','baskets','jetpack']],['open','','Coquet',['barrette','collier','pantoufles']]];
const COLOR_NAMES = {pingouin:'Bleu nuit et crème, bec orange', renard:'Orange et crème, oreilles et pattes sombres, grande queue', capybara:'Caramel et beige, petites oreilles rondes', axolotl:'Rose bonbon, branchies framboise, queue', chouette:'Brun et crème, plumes sur le ventre, bec doré', koala:'Gris doux, grandes oreilles duveteuses, gros nez', panda:'Blanc et ardoise, taches autour des yeux, pattes sombres'};
function renderComps() {
  let b = $('board'); if (!b) { b = document.createElement('div'); b.id = 'board'; document.body.appendChild(b); }
  b.innerHTML = `<header><h1>Planche des compagnons</h1><p>Les ${COMP_IDS.length} compagnons que l’enfant peut choisir au premier lancement, puis changer depuis l'accueil. Ils ont les mêmes expressions et portent tous les mêmes tenues. Les noms sont provisoires.</p>
    <a class="blink2" href="#">Retour au jeu</a> <a class="blink2 alt" href="#planche">Planche des cartes</a></header>
    ${COMP_IDS.map(id=>{ const c=COMP[id]; return `<section class="crow"><h2 style="color:${A.peach}">${c.name} <small>${c.art.replace(c.name+' ','')} · ${COLOR_NAMES[id]}</small></h2>
      <div class="bgrid">${POSES.map(p=>`<div class="pitem"><div class="pfig">${compSvg(id,p[0],p[1],p[3])}</div><p>${p[2]}</p></div>`).join('')}
      <div class="pitem"><div class="pfig bedfig"><svg viewBox="1080 330 490 420" xmlns="http://www.w3.org/2000/svg">${BED_FRAME()}${bedSleep(id,[])}${zz(1300,440,A.lilac,1)}</svg></div><p>Endormi au lit</p></div></div></section>`; }).join('')}`;
}
const route = () => { if (location.hash === '#planche' || location.hash === '#compagnons' || location.hash === '#sons') { document.body.classList.add('boardmode'); hush(); if (location.hash==='#planche') renderBoard(); else if (location.hash==='#sons') renderSons(); else renderComps(); const bd=$('board'); if (bd) bd.scrollTop=0; }
  else { document.body.classList.remove('boardmode'); } };
window.addEventListener('hashchange', ()=>{ setLecon(); route(); });
setLecon();
if (/[?&]debug/.test(location.search)) window.__p = window.__p;
route();
screenWake();
})();
