/* Quarter Section layered map renderer v1.2.0
   Reads game state from window.QS and draws into <div id="qs">.
   Fixed data (soils, elevation, creek, roads) lives here; only QS changes per map. */
(function(){
const A='0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
const ELS='G8405EKSXVYejkmllLRK41CDJLYfiijlklSXQ596IRVccdfjkklYZTA4CHRQTYebgkjlZURE4EKOQTZbXhkjjYKC75BLOSajUVelkkXP9K9CENUTPRcelkkWFHTM7DDGLRVYdjkkVJSYUD6CKMRWbhkkkWMacWMAMQNSWhmlkkYbefYO9IJOUYgjkjkcghgaKCAQQXZdjjijgiiiaQPAQVYdgijijkjkjgaHKFWbgfhjijkjkkhcREJVadegkikkjkjhXMHMTccdhihhlkkjifYQOWXadhihh';
const EL=[];for(let i=0;i<17;i++){EL.push([]);for(let j=0;j<17;j++)EL[i].push(1326+A.indexOf(ELS[i*17+j]))}
const SLP=[6.0,4.7,3.7,3.4,3.0,1.7,1.3,0.3,1.6,6.6,3.9,2.8,3.0,1.4,2.9,0.3,5.9,3.2,3.7,2.9,2.3,1.5,3.8,0.4,4.3,5.4,3.2,4.3,2.0,3.1,2.9,0.1,3.5,2.5,7.3,4.0,2.1,3.9,1.8,0.3,2.3,2.3,6.4,2.9,3.3,2.7,1.3,0.2,0.7,1.8,5.7,0.9,4.8,1.5,1.3,0.2,0.2,0.7,4.9,3.0,4.1,1.2,1.6,0.7];
const ASP=[15,49,262,260,288,270,240,200,72,85,276,258,235,198,250,193,115,102,264,263,255,168,275,36,76,353,62,229,224,282,273,180,348,17,76,281,281,286,291,155,327,68,71,303,304,288,257,172,344,53,68,99,263,265,256,337,64,94,78,35,276,245,266,162];
const SG=["nndcccss","addccccs","nddccccs","nnddcggs","nppccgss","pppccggs","pppccggs","pppccgss"];
const SL=['97,40 105,49 109,58 110,74 104,90 102,100 88,127 87,134 92,139 104,139 115,134 117,135 114,158 107,163 105,178 102,180 92,181 85,200 81,203 71,205 69,211 64,219 58,224 49,229 46,230','46,70 66,76 86,73 96,79 100,90 91,96 74,98 67,107 69,122 60,125 46,121','113,158 125,182 141,197','147,40 148,45 148,57 147,91 146,103 146,110 149,120 153,126 171,144 189,156 193,166 193,171 188,175 183,177 168,172 163,174 158,179 158,184 165,193 166,201 162,205 154,205 148,202 141,197','141,197 140,221 128,242 128,248 133,253 140,252 153,246 158,250 157,255 145,272 146,277 152,284 152,289 149,294 140,302 135,312 135,323 138,328','148,57 150,57 162,52 181,50 187,48 195,40','278,40 264,48 241,49 234,52 219,60 206,72 207,75 212,76 222,76 249,65 258,63 276,65 287,75 304,118 305,134','305,134 295,142 290,142 279,146 270,150 264,154 238,161 232,165 229,173 229,185 235,201 234,205 230,208 227,208 223,205 219,209 218,221 220,229 218,242 214,253 213,261 218,274 217,306 219,316 223,323 224,328','305,134 304,145 293,162 292,166 294,177 280,194 276,202 275,209 278,220 293,242 293,248 281,284 279,307 278,322 275,323 254,328 231,326 223,323','278,322 281,325 282,328'];
const CREEK='M89.6 40 L92.4 42.9 L98.9 47.6 L106.1 54 L107.9 58 L111.5 71.7 L115.5 87.5 L118.4 100.8 L121.2 113.4 L123.8 123.5 L130.2 144 L138.2 167.4 L145.4 196.2 L148.2 202.7 L151.5 208.1 L151.8 212.8 L153.6 224.3 L175.2 306 L181.4 323 L181.6 328';
const TREES=[[97,54],[124,60],[103,80],[130,86],[107,104],[138,104],[98,124],[143,124],[121,152],[148,156],[168,163],[132,176],[160,236],[166,262],[172,290]];
const T={W:['pw','Your wheat'],h:['ph',"Tenant's ground"],A:['pa','Alfalfa, hayed'],g:['pg','Alfalfa, grazed'],K:['pk','Kafir'],C:['pc','Corn'],O:['po','Oats'],B:['pb','Broken, not sown'],P:['pp','Prairie'],D:['pp','Draw and timber'],H:['pp','House lot']};
const NM={W:'wheat',h:"tenant's ground",A:'alfalfa',g:'grazed alfalfa',K:'kafir',C:'corn',O:'oats',B:'new breaking',P:'prairie',D:'the draw',H:'the house lot'};
const SCL={p:'0–1%',s:'1–3%',a:'1–3%',g:'3–5%',c:'',n:'8–20%',d:'breaks'};
const SOIL={p:['Pond Creek flat',79,'#3B6D11',23.2,''],s:['Sandy loam that blows',70,'#EF9F27',30.2,''],a:['Gentle Grant slope',65,'#97C459',2.7,''],g:['Grant slopes',53,'#C0DD97',28.6,''],c:['Clay upland',40,'#F0997B',48.4,'*'],n:['Grant–Nash breaks',35,'#B4B2A9',13.9,'*'],d:['The draw',26,'#85B7EB',12.9,'']};
const PS=[[15,'#D9B98C'],[40,'#C0DD97'],[60,'#639922'],[80,'#27500A']];
const TS=[[1330,'#97C459'],[1345,'#EAF3DE'],[1360,'#FAC775'],[1372,'#D9B98C']];
const DIRS=['north','northeast','east','southeast','south','southwest','west','northwest'];
const TX='font-size="12" style="fill:var(--text-primary)"';
const pat=(id,w,bg,body)=>`<pattern id="${id}" width="${w}" height="${w}" patternUnits="userSpaceOnUse"><rect width="${w}" height="${w}" fill="${bg}"/>${body}</pattern>`;
const ln=(a,b,c,d,s,w,x)=>`<line x1="${a}" y1="${b}" x2="${c}" y2="${d}" stroke="${s}" stroke-width="${w}"${x||''}/>`;
const dot=(x,y,r,f)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`;
const DEFS='<defs><marker id="ar" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M2 1L8 5L2 9" fill="none" stroke="#2C2C2A" stroke-width="1.8"/></marker>'
+pat('pw',6,'#FAC775',ln(0,3,6,3,'#BA7517',1.2))
+pat('ph',6,'#F5C4B3',ln(0,3,6,3,'#D85A30',1.2))
+pat('pa',7,'#639922',dot(3.5,3.5,1.3,'#27500A'))
+pat('pg',7,'#C0DD97',dot(3.5,3.5,1.3,'#3B6D11'))
+pat('pp',12,'#C0DD97','<path d="M3 8 L4.5 5 L6 8" fill="none" stroke="#639922" stroke-width="0.8"/>')
+pat('pk',8,'#FAEEDA',ln(4,0,4,8,'#BA7517',0.8)+dot(4,2,1.4,'#993C1D')+dot(4,6,1.4,'#993C1D'))
+pat('pc',8,'#EAF3DE',ln(4,0,4,8,'#3B6D11',1.2)+ln(4,3,6.8,1.2,'#639922',0.9)+ln(4,7,1.2,5.2,'#639922',0.9))
+pat('po',6,'#D3D1C7',ln(0,3,6,3,'#5F5E5A',1,' stroke-dasharray="2 1"'))
+pat('pb',6,'#D9B98C',dot(1.5,1.5,1,'#633806')+dot(4.5,4.5,0.8,'#854F0B'))+'</defs>';
const RL=(t,x,y,w,rot)=>`<g transform="translate(${x},${y})${rot?' rotate(-90)':''}"><rect x="${-w/2}" y="-6" width="${w}" height="12" rx="2" fill="#BA7517"/><text x="0" y="0.5" text-anchor="middle" dominant-baseline="central" font-size="9" font-weight="500" fill="#FFF8EC">${t}</text></g>`;
const ROADS='<rect x="28" y="40" width="16" height="306" fill="#BA7517"/><rect x="28" y="330" width="306" height="16" fill="#BA7517"/>'+ln(36,44,36,326,'#FAC775',1,' stroke-dasharray="6 6"')+ln(48,338,330,338,'#FAC775',1,' stroke-dasharray="6 6"')+RL('Imo Road',36,250,52,true)+RL('Robertson Road',272,338,76,false);
const BORDER='<rect x="46" y="40" width="288" height="288" fill="none" stroke="#412402" stroke-width="2"/>';
const creek=op=>`<path d="${CREEK}" fill="none" stroke="#185FA5" stroke-width="3" stroke-linejoin="round" stroke-linecap="round" opacity="${op}"/>`;
function xy(id){const c=id.charCodeAt(0)-65,r=+id[1]-1;return[46+36*c,40+36*r,c,r]}
function fmt(n){const w=Math.floor(n),f=n-w;return((w?w:'')+(f>0.25?'½':''))||'0'}
function mix(stops,v){if(v<=stops[0][0])return stops[0][1];for(let i=1;i<stops.length;i++)if(v<=stops[i][0]){const[a,ca]=stops[i-1],[b,cb]=stops[i],t=(v-a)/(b-a);const h=s=>[1,3,5].map(j=>parseInt(s.substr(j,2),16));const P=h(ca),Q=h(cb);return'#'+P.map((x,j)=>Math.round(x+(Q[j]-x)*t).toString(16).padStart(2,'0')).join('')}return stops[stops.length-1][1]}
function cellFt(r,c){let t=0;for(let i=0;i<3;i++)for(let j=0;j<3;j++)t+=EL[2*r+i][2*c+j];return Math.round(t/9)}
function dirOf(a){return DIRS[Math.floor(((a+22.5)%360)/45)]}
function contours(){let s='';for(let L=1330;L<=1370;L+=5){const w=L%10===0?1.1:0.6;for(let i=0;i<16;i++)for(let j=0;j<16;j++){const v=[EL[i][j],EL[i][j+1],EL[i+1][j+1],EL[i+1][j]],P=[[0,0],[1,0],[1,1],[0,1]],pts=[];for(let k=0;k<4;k++){const a=v[k],b=v[(k+1)%4];if((a<L)!==(b<L)){const t=(L-a)/(b-a),p=P[k],q=P[(k+1)%4];pts.push([46+18*(j+p[0]+t*(q[0]-p[0])),40+18*(i+p[1]+t*(q[1]-p[1]))])}}for(let k=0;k+1<pts.length;k+=2)s+=ln(pts[k][0].toFixed(1),pts[k][1].toFixed(1),pts[k+1][0].toFixed(1),pts[k+1][1].toFixed(1),'#633806',w,' opacity="0.75"')}}return s}
const grp=c=>'PDH'.includes(c)?'grass':c;
const CSS='<style>#qs .seg{font-size:13px;padding:5px 10px}#qs .seg.on,#qs .chip.on{background:var(--bg-accent);color:var(--text-accent);border-color:var(--border-accent)}#qs .chip{font-size:13px;padding:4px 8px;display:inline-flex;align-items:center;gap:6px}#qs .row{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:8px;align-items:center}#qs .lbl{font-size:13px;color:var(--text-secondary);min-width:44px}</style>';
const UI='<div style="padding:.5rem 0 0"><div class="row"><span class="lbl">Layer</span><button class="seg on" data-l="use">Use</button><button class="seg" data-l="soil">Soil</button><button class="seg" data-l="prod">Prod</button><button class="seg" data-l="topo">Topo</button></div><div id="qsmap"></div><p id="qsst" style="font-size:13px;color:var(--text-secondary);margin:4px 0 10px;min-height:20px">Tap a cell to see every layer for it.</p><div class="row"><span class="lbl">Mode</span><button class="seg on" id="mInspect"><i class="ti ti-pointer" aria-hidden="true"></i> Inspect</button><button class="seg" id="mPlan"><i class="ti ti-pencil" aria-hidden="true"></i> Plan</button></div><div class="row" id="qschips"></div><div class="row"><button id="qsundo" style="font-size:13px"><i class="ti ti-arrow-back-up" aria-hidden="true"></i> Undo</button><button id="qsclear" style="font-size:13px"><i class="ti ti-x" aria-hidden="true"></i> Clear</button><button id="qscopy" style="font-size:13px;margin-left:auto"><i class="ti ti-copy" aria-hidden="true"></i> Copy plan</button></div><pre id="qsplan" style="font-family:var(--font-mono);font-size:12px;color:var(--text-secondary);white-space:pre-wrap;margin:0 0 10px;min-height:18px"></pre></div>';

function start(S){
const root=document.getElementById('qs');if(!root)return;
const TITLE=S.TITLE||'SW/4 Section 5',PLAN_SEASON=S.PLAN_SEASON||'',RAIL=S.RAIL||'none',WELL=!!S.WELL,HOUSE=S.HOUSE||'House',PRODNOW=S.PRODNOW||{},CHIPS=S.CHIPS||'WOKCBP',G=S.G,AC=S.AC||{},NOTE=S.NOTE||{};
const EXTRAS=Object.assign({fireguard:false,windmill:null,ricks:null,gates:[],farmCrossing:null},S.EXTRAS||{});
root.innerHTML=CSS+UI;
const $=id=>document.getElementById(id);
const out=$('qsmap'),st=$('qsst'),pl=$('qsplan');
let mode='inspect',layer='use',brush='B',sel=null,plan={},hist=[];
function house(x,y){return`<rect x="${x+3}" y="${y+3}" width="30" height="30" fill="#F1EFE8" stroke="#5F5E5A" stroke-width="0.8"/><polygon points="${x+7},${y+17} ${x+15},${y+9} ${x+23},${y+17}" fill="#993C1D"/><rect x="${x+9}" y="${y+17}" width="12" height="10" fill="#B4B2A9" stroke="#444441" stroke-width="0.5"/><rect x="${x+25}" y="${y+8}" width="7" height="12" fill="#888780"/>`+(WELL?`<circle cx="${x+28}" cy="${y+27}" r="3" fill="#378ADD" stroke="#0C447C" stroke-width="0.5"/>`:'')}
function extrasSVG(){let s='';const E=EXTRAS;
if(E.fireguard)s+=ln(119,40,192,328,'#854F0B',2,' stroke-dasharray="4 3"');
if(E.windmill){const[x,y]=xy(E.windmill);s+=ln(x+27,y+12,x+27,y+26,'#444441',1.5)+`<circle cx="${x+27}" cy="${y+10}" r="5" fill="#F1EFE8" stroke="#444441" stroke-width="1.2"/><circle cx="${x+27}" cy="${y+29}" r="4" fill="#378ADD" stroke="#0C447C" stroke-width="0.8"/>`}
if(E.ricks){const[x,y]=xy(E.ricks);[[4,6],[18,10],[8,20]].forEach(p=>s+=`<rect x="${x+p[0]}" y="${y+p[1]}" width="11" height="8" rx="3" fill="#EF9F27" stroke="#633806" stroke-width="0.8"/>`)}
(E.gates||[]).forEach(id=>{const[x,y,c,r]=xy(id);if(r===0)s+=`<rect x="${x+10}" y="36" width="16" height="8" fill="#F1EFE8" stroke="#412402" stroke-width="1"/>`;else if(c===7)s+=`<rect x="330" y="${y+10}" width="8" height="16" fill="#F1EFE8" stroke="#412402" stroke-width="1"/>`});
if(E.farmCrossing&&RAIL==='built'){const[,y]=xy(E.farmCrossing),ym=y+18,tx=110+0.24*(ym-34);s+=`<rect x="${(tx-8).toFixed(1)}" y="${ym-6}" width="16" height="12" fill="#FAC775" stroke="#633806" stroke-width="1.5"/>`}
return s}
function railSVG(op){if(RAIL==='none')return'';return`<g opacity="${op}">`+(RAIL==='built'?ln(110,34,185,346,'#2C2C2A',4)+ln(110,34,185,346,'#F1EFE8',1.2,' stroke-dasharray="2 6"')+'<circle cx="134" cy="136" r="7" fill="none" stroke="#A32D2D" stroke-width="2"/><rect x="175" y="331" width="16" height="14" fill="none" stroke="#A32D2D" stroke-width="2"/>':ln(110,34,185,346,'#2C2C2A',2.5,' stroke-dasharray="7 5"'))+'</g>'}
function fences(halo){let s='';for(let r=0;r<8;r++)for(let c=0;c<8;c++){const x=46+36*c,y=40+36*r;
if(c<7&&grp(G[r][c])!==grp(G[r][c+1])){if(halo)s+=ln(x+36,y,x+36,y+36,'#ffffff',3.5,' opacity="0.75"');s+=ln(x+36,y,x+36,y+36,'#633806',halo?1.8:1.5)}
if(r<7&&grp(G[r][c])!==grp(G[r+1][c])){if(halo)s+=ln(x,y+36,x+36,y+36,'#ffffff',3.5,' opacity="0.75"');s+=ln(x,y+36,x+36,y+36,'#633806',halo?1.8:1.5)}}return s}
const edgeKey=(y)=>ln(40,y,60,y,'#ffffff',3.5,' opacity="0.75"')+ln(40,y,60,y,'#633806',1.8)+`<text x="68" y="${y}" dominant-baseline="central" font-size="11" style="fill:var(--text-secondary)">Field edges (where use changes)</text>`;
function render(){let s=DEFS,ly=376;const n={};for(const row of G)for(const k of row)n[k]=(n[k]||0)+1;
if(layer==='use'){
for(let r=0;r<8;r++)for(let c=0;c<8;c++)s+=`<rect x="${46+36*c}" y="${40+36*r}" width="36" height="36" fill="url(#${T[G[r][c]][0]})"/>`;
s+=fences(false)+BORDER+creek(1);
TREES.forEach(p=>s+=`<circle cx="${p[0]}" cy="${p[1]}" r="5" fill="#3B6D11" stroke="#173404" stroke-width="0.5"/>`);
for(let r=0;r<8;r++)for(let c=0;c<8;c++)if(G[r][c]==='H')s+=house(46+36*c,40+36*r);
s+=ROADS+railSVG(1)+extrasSVG();
const sw=id=>(x,y)=>`<rect x="${x}" y="${y-7}" width="20" height="14" fill="url(#${id})" stroke="#888780" stroke-width="0.5"/>`;
const items=[];
['W','h','O','K','C','A','g','B','P'].forEach(k=>{if(n[k])items.push([sw(T[k][0]),T[k][1]+' '+fmt(AC[k]!=null?AC[k]:n[k]*2.5)+' ac'])});
items.push([(x,y)=>sw('pp')(x,y)+ln(x,y+4,x+20,y-4,'#185FA5',2.5),'Draw and timber '+fmt(AC.D!=null?AC.D:(n.D||0)*2.5)+' ac']);
if(n.H)items.push([(x,y)=>`<rect x="${x+2}" y="${y-7}" width="16" height="14" fill="#F1EFE8" stroke="#5F5E5A" stroke-width="0.8"/><polygon points="${x+4},${y+1} ${x+10},${y-5} ${x+16},${y+1}" fill="#993C1D"/>`,HOUSE+(WELL?' and well':'')]);
items.push([(x,y)=>`<rect x="${x}" y="${y-4}" width="20" height="8" fill="#BA7517"/>`,'Section-line roads']);
if(RAIL!=='none')items.push([(x,y)=>ln(x,y,x+20,y,'#2C2C2A',RAIL==='built'?4:2.5,RAIL==='built'?'':' stroke-dasharray="5 3"'),RAIL==='built'?'Railroad':'Rail survey line']);
if(RAIL==='built'){items.push([(x,y)=>`<circle cx="${x+10}" cy="${y}" r="6" fill="none" stroke="#A32D2D" stroke-width="2"/>`,'Stock pass']);items.push([(x,y)=>`<rect x="${x+3}" y="${y-6}" width="14" height="12" fill="none" stroke="#A32D2D" stroke-width="2"/>`,'Road crossing'])}
if(EXTRAS.farmCrossing&&RAIL==='built')items.push([(x,y)=>`<rect x="${x+2}" y="${y-6}" width="16" height="12" fill="#FAC775" stroke="#633806" stroke-width="1.5"/>`,'Farm crossing']);
if((EXTRAS.gates||[]).length)items.push([(x,y)=>`<rect x="${x+2}" y="${y-4}" width="16" height="8" fill="#F1EFE8" stroke="#412402" stroke-width="1"/>`,"Tenant's gates"]);
if(EXTRAS.fireguard)items.push([(x,y)=>ln(x,y,x+20,y,'#854F0B',2,' stroke-dasharray="4 3"'),'Fireguard']);
if(EXTRAS.windmill)items.push([(x,y)=>`<circle cx="${x+10}" cy="${y-1}" r="5" fill="#F1EFE8" stroke="#444441" stroke-width="1.2"/>`,'Windmill and tank']);
if(EXTRAS.ricks)items.push([(x,y)=>`<rect x="${x+4}" y="${y-4}" width="11" height="8" rx="3" fill="#EF9F27" stroke="#633806" stroke-width="0.8"/>`,'Hay ricks']);
items.forEach((it,i)=>{const x=i%2?210:40;ly=376+24*Math.floor(i/2);s+=it[0](x,ly)+`<text x="${x+28}" y="${ly}" dominant-baseline="central" ${TX}>${it[1]}</text>`});
}else if(layer==='topo'){
for(let r=0;r<8;r++)for(let c=0;c<8;c++)s+=`<rect x="${46+36*c}" y="${40+36*r}" width="36" height="36" fill="${mix(TS,cellFt(r,c))}"/>`;
s+=contours()+fences(true)+BORDER+creek(.9)+ROADS+railSVG(.5);
for(let r=0;r<8;r++)for(let c=0;c<8;c++){const i=r*8+c,sl=SLP[i],a=ASP[i]*Math.PI/180,cx=64+36*c,cy=52+36*r;
if(sl<1)s+=dot(cx,cy,1.8,'#2C2C2A');else{const L=5+Math.min(sl,7)*0.9,dx=Math.sin(a)*L,dy=-Math.cos(a)*L;s+=ln((cx-dx).toFixed(1),(cy-dy).toFixed(1),(cx+dx).toFixed(1),(cy+dy).toFixed(1),'#2C2C2A',1.3,' marker-end="url(#ar)"')}
s+=`<text x="${cx}" y="${68+36*r}" text-anchor="middle" dominant-baseline="central" font-size="11" fill="#412402">${sl.toFixed(1)}%</text>`}
[[1330,'1,330'],[1345,'1,345'],[1360,'1,360'],[1372,'1,372 ft']].forEach((p,i)=>{const x=40+76*i;s+=`<rect x="${x}" y="369" width="20" height="14" fill="${mix(TS,p[0])}" stroke="#888780" stroke-width="0.5"/><text x="${x+26}" y="376" dominant-baseline="central" ${TX}>${p[1]}</text>`});
ly=400;s+=ln(40,ly,60,ly,'#2C2C2A',1.3,' marker-end="url(#ar)"')+`<text x="68" y="${ly}" dominant-baseline="central" ${TX}>Downhill · % is the cell's slope · dot: level</text>`;
ly+=22;s+=ln(40,ly,60,ly,'#633806',1.1)+`<text x="68" y="${ly}" dominant-baseline="central" ${TX}>Contours every 5 ft</text>`;
ly+=20;s+=`<text x="40" y="${ly}" dominant-baseline="central" font-size="11" style="fill:var(--text-secondary)">Elevation: USGS survey, sampled every 50 m</text>`;
ly+=20;s+=edgeKey(ly);
}else{
let tot=0,wt=0;
for(let r=0;r<8;r++)for(let c=0;c<8;c++){const x=46+36*c,y=40+36*r,so=SOIL[SG[r][c]];let fill,lbl='',tc;
const id='ABCDEFGH'[c]+(r+1),v=PRODNOW[id]!=null?PRODNOW[id]:so[1];tot+=v;wt+=so[1];
if(layer==='soil')fill=so[2];else{fill=mix(PS,v);lbl=String(v);tc=v>=55?'#F1EFE8':'#412402'}
s+=`<rect x="${x}" y="${y}" width="36" height="36" fill="${fill}"/>`;if(lbl)s+=`<text x="${x+18}" y="${y+18}" text-anchor="middle" dominant-baseline="central" font-size="11" fill="${tc}">${lbl}</text>`}
if(layer==='soil'){for(let i=0;i<=8;i++)s+=ln(46+36*i,40,46+36*i,328,'#ffffff',0.6,' opacity="0.7"')+ln(46,40+36*i,334,40+36*i,'#ffffff',0.6,' opacity="0.7"');SL.forEach(p=>s+=`<polyline points="${p}" fill="none" stroke="#2C2C2A" stroke-width="1.1"/>`)}
s+=fences(true)+BORDER+creek(layer==='soil'?.9:.55)+ROADS+railSVG(.5);
if(layer==='soil'){const cnt={};SG.join('').split('').forEach(k=>cnt[k]=(cnt[k]||0)+1);
Object.keys(SOIL).forEach((k,i)=>{ly=376+22*i;const so=SOIL[k];s+=`<rect x="40" y="${ly-7}" width="20" height="14" fill="${so[2]}" stroke="#888780" stroke-width="0.5"/><text x="68" y="${ly}" dominant-baseline="central" ${TX}>${so[0]}${SCL[k]&&SCL[k]!=='breaks'?' '+SCL[k]:''} · ${fmt(cnt[k]*2.5)} ac (${so[3]})</text>`});
ly+=24;s+=ln(40,ly,60,ly,'#2C2C2A',1.1)+`<text x="68" y="${ly}" dominant-baseline="central" font-size="11" style="fill:var(--text-secondary)">Soil lines; each cell takes its main soil</text>`;
ly+=20;s+=`<text x="40" y="${ly}" dominant-baseline="central" font-size="11" style="fill:var(--text-secondary)">Acres: grid count, record in brackets</text>`
ly+=20;s+=edgeKey(ly)}
else{[[15,'15'],[40,'40'],[60,'60'],[80,'80']].forEach((p,i)=>{const x=40+80*i;s+=`<rect x="${x}" y="369" width="20" height="14" fill="${mix(PS,p[0])}" stroke="#888780" stroke-width="0.5"/><text x="${x+26}" y="376" dominant-baseline="central" ${TX}>${p[1]}</text>`});
ly=404;s+=`<text x="40" y="${ly}" dominant-baseline="central" ${TX}>Productivity now · Soil Index ${(100*tot/wt).toFixed(1)}%</text>`;
ly+=22;s+=`<text x="40" y="${ly}" dominant-baseline="central" font-size="11" style="fill:var(--text-secondary)">Clay upland and Grant–Nash values are estimates*</text>`
ly+=20;s+=edgeKey(ly)}}
for(const id in plan){const[x,y]=xy(id);s+=`<rect x="${x+2}" y="${y+2}" width="32" height="32" fill="none" stroke="#185FA5" stroke-width="2" stroke-dasharray="4 3"/>`+(layer==='use'?`<rect x="${x+20}" y="${y+20}" width="13" height="13" fill="url(#${T[plan[id]][0]})" stroke="#185FA5" stroke-width="1"/>`:'')}
'ABCDEFGH'.split('').forEach((L,c)=>s+=`<text x="${64+36*c}" y="28" text-anchor="middle" ${TX}>${L}</text>`);
for(let r=0;r<8;r++)s+=`<text x="350" y="${58+36*r}" text-anchor="middle" dominant-baseline="central" ${TX}>${r+1}</text>`;
s+=`<text x="350" y="28" text-anchor="middle" ${TX}>N</text>`;
if(sel&&mode==='inspect'){const[x,y]=xy(sel);s+=`<rect x="${x+1}" y="${y+1}" width="34" height="34" fill="none" stroke="#185FA5" stroke-width="2.5"/>`}
for(let r=0;r<8;r++)for(let c=0;c<8;c++)s+=`<rect data-c="${'ABCDEFGH'[c]}${r+1}" x="${46+36*c}" y="${40+36*r}" width="36" height="36" fill="transparent" style="cursor:pointer"/>`;
out.innerHTML=`<svg width="100%" viewBox="0 0 380 ${ly+20}" role="img"><title>${TITLE}</title><desc>Eight by eight grid of the quarter section showing the selected layer, Sand Creek and the section-line roads.</desc>${s}</svg>`;
showPlan()}
function planText(){const ids=Object.keys(plan).sort((a,b)=>a[1]-b[1]||a.charCodeAt(0)-b.charCodeAt(0));if(!ids.length)return'';
const gr={};ids.forEach(id=>{const[,,c,r]=xy(id);const k=G[r][c]+'>'+plan[id];(gr[k]=gr[k]||[]).push(id)});
return'PLAN · '+PLAN_SEASON+'\n'+Object.entries(gr).map(([k,v])=>{const[f,t]=k.split('>');return'- '+v.join(' ')+': '+NM[f]+' → '+NM[t]+' ('+fmt(v.length*2.5)+' ac)'}).join('\n')}
function showPlan(){pl.textContent=planText()||(mode==='plan'?'No changes marked yet.':'')}
root.querySelectorAll('[data-l]').forEach(b=>b.onclick=()=>{layer=b.dataset.l;root.querySelectorAll('[data-l]').forEach(x=>x.classList.toggle('on',x.dataset.l===layer));render()});
function setMode(m){mode=m;$('mInspect').classList.toggle('on',m==='inspect');$('mPlan').classList.toggle('on',m==='plan');root.querySelectorAll('[data-p]').forEach(x=>x.classList.toggle('on',m==='plan'&&x.dataset.p===brush));
st.textContent=m==='plan'?'Planning '+NM[brush]+'. Tap cells to mark them. The farm itself does not change.':'Tap a cell to see every layer for it.';sel=null;render()}
$('mInspect').onclick=()=>setMode('inspect');
$('mPlan').onclick=()=>setMode('plan');
out.addEventListener('click',e=>{const t=e.target.closest('[data-c]');if(!t)return;const id=t.dataset.c,[,,c,r]=xy(id),cur=G[r][c],so=SOIL[SG[r][c]];
if(mode==='plan'){if(cur==='H'){st.textContent='The house lot stays where it is.';return}
if(cur==='D'){st.textContent=id+' is the draw: creek, timber and water. Plan it only if you mean to break it.'}
const prev=plan[id];const next=(cur===brush||prev===brush)?undefined:brush;if(prev===next){st.textContent=id+' is already '+NM[cur]+'.';return}
hist.push([id,prev]);if(next)plan[id]=next;else delete plan[id];render();
if(cur!=='D')st.textContent=next?id+': '+NM[cur]+' → '+NM[next]+' planned, on '+so[0].toLowerCase()+' (prod '+so[1]+so[4]+').':id+': plan removed.';return}
sel=id;render();
const k=SG[r][c],i8=r*8+c;let x=id+' · '+NM[cur]+' · '+so[0].toLowerCase()+(SCL[k]?' '+SCL[k]:'')+' · prod '+(PRODNOW[id]!=null?PRODNOW[id]+' (was '+so[1]+')':so[1]+so[4])+' · '+cellFt(r,c).toLocaleString()+' ft, '+(SLP[i8]<1?'nearly level':SLP[i8].toFixed(1)+'% falling '+dirOf(ASP[i8]));if(NOTE[id])x+=' · '+NOTE[id];if(plan[id])x+=' · planned → '+NM[plan[id]];st.textContent=x});
$('qsundo').onclick=()=>{if(!hist.length){st.textContent='Nothing to undo.';return}const h=hist.pop();if(h[0]==='*'){plan=h[1];render();st.textContent='Plan restored.';return}const[id,prev]=h;if(prev)plan[id]=prev;else delete plan[id];render();st.textContent='Undid '+id+'.'};
$('qsclear').onclick=()=>{if(!Object.keys(plan).length){st.textContent='No plan to clear.';return}hist.push(['*',Object.assign({},plan)]);plan={};render();st.textContent='Plan cleared. Undo brings it back.'};
function fb(t){const a=document.createElement('textarea');a.value=t;document.body.appendChild(a);a.select();document.execCommand('copy');a.remove()}
$('qscopy').onclick=()=>{const t=planText();if(!t){st.textContent='Mark at least one cell first.';return}const done=()=>st.textContent='Plan copied. Paste it into the game chat.';
if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t).then(done).catch(()=>{fb(t);done()});else{fb(t);done()}};
$('qschips').innerHTML=CHIPS.split('').map(k=>`<button class="chip" data-p="${k}"><svg width="16" height="11" aria-hidden="true" style="border:0.5px solid #888780"><rect width="16" height="11" fill="url(#${T[k][0]})"/></svg>${k==='P'?'Prairie':k==='B'?'Break':T[k][1].replace('Your ','').replace(/^./,m=>m.toUpperCase())}</button>`).join('');
root.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>{brush=b.dataset.p;setMode('plan')});
render();
}
window.QSrender=start;
if(window.QS)start(window.QS);
})();
