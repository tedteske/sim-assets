/* THERMOCLINE layered map renderer v1.2.0
   Reads game state from window.TC and draws into <div id="tc">.
   This file only draws. The computed grid in the engine is the source of truth.

   v1.1.0: keeps the top-right corner clear for the app's own buttons,
   highlights the selected buttons in any host, accepts packed state.

   v1.2.0: optional Depth layer; a caution before 'declare' (Op 9).
   DEPTH     string, one band digit a cell from 0 (shallowest), '-' for land,
             rows joined by '/'
   MOVES     false hides the Move menu in Orders (Op 9)
   DBANDS    the band names in order, ['0 to 30 m','30 to 45 m'], up to six

   PACKED STATE (preferred; tc_pack.py writes it)
   POST, PREV and PRIOR may be strings: rows joined by '/', two base-62
   characters a cell (0-9A-Za-z), in units of U percent (default 0.01).
   '--' is land. SEARCHED may be a string: one base-62 count a cell.
   CK is a checksum over those strings; the map warns if it fails.
   Send LK or PRIOR, not both. The map works out the other one.

   STATE (window.TC)
   TITLE     mission strip text
   POST      rows of posterior percents; null = land. Any chart size.
   PREV      last turn's posterior, same shape (Change layer). Optional.
   PRIOR     this turn's prior after movement, same shape. Optional.
   LK        likelihoods by cell, {F1:0.929}; unlisted cells are 1. Optional.
   NORM      normalizer in percent. Optional.
   LAST      the evidence just applied, e.g. 'visual G0'. Optional.
   PLAYER    search group's cell. Omit in Op 3 (Cable Ghost).
   MARKS     [['C4','station'],['F6','datum'],['G0','searched']]
   LINE      quarantine line, a list of cells; drawn on their west edge
   SEARCHED  turns each cell got a real look, {F1:[12,13]}. Count a look only
             when its detection chance at that cell was 15% or more
   ACTIONS   overrides the Orders list: [['quiet',''],['decoy','cell']]
             second item: '' = no target, 'cell', or 'dir'
   REVEAL    true only on the After-Action Board
   TARGET    true position. Send it only with REVEAL:true. */
(function(){
'use strict';
const BL=['#E6F1FB','#B5D4F4','#85B7EB','#378ADD','#0C447C'];
const BN=['under 1%','1 to 5%','5 to 10%','10 to 18%','over 18%'];
const UP=['#FAECE7','#F5C4B3','#F0997B'],DN=['#E1F5EE','#9FE1CB','#5DCAA5'];
const SC=['#EFEFEF','#CECBF6','#AFA9EC','#7F77DD'];
const DC=['#E1F5EE','#9FE1CB','#5DCAA5','#1D9E75','#0F6E56','#085041'];
const NAVY='#042C53',PALE='#E6F1FB',MARK='#D85A30';
const DIR={N:[-1,0],NE:[-1,1],E:[0,1],SE:[1,1],S:[1,0],SW:[1,-1],W:[0,-1],NW:[-1,-1]};
const ACT=[['sweep','cell'],['radar','cell'],['visual','cell'],['p360',''],['p','dir'],['p','cell'],['a360',''],['a','dir'],['a','cell'],['mad','cell'],['qH',''],['qC',''],['qI',''],['qW',''],['strike','cell']];
const LONG={p:'passive',a:'active',p360:'passive 360',a360:'active 360',mad:'MAD',qH:'HF/DF intercept',qC:'coastal report',qI:'intelligence summary',qW:'weather'};
const esc=t=>String(t).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const id=(r,c)=>String.fromCharCode(65+r)+c;
const rc=k=>[k.charCodeAt(0)-65,+k.slice(1)];
const ON='background:#0C447C!important;color:#fff!important;border-color:#0C447C!important;font-weight:500!important';
const CSS='<style>#tc [hidden]{display:none!important}#tc .th{min-height:44px;padding-right:112px;margin-bottom:8px;font-size:13px;line-height:1.4;color:var(--text-secondary);display:flex;align-items:center}#tc .tr{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:8px;align-items:center}#tc .ly{display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);gap:4px}#tc .l3{grid-auto-flow:row;grid-template-columns:repeat(3,minmax(0,1fr))}#tc .tl{font-size:13px;color:var(--text-secondary);min-width:52px}#tc button{font-size:13px!important;padding:7px 10px!important;min-height:36px;white-space:nowrap}#tc .ly button{padding:7px 2px!important;min-width:0}#tc button[aria-pressed=true]{'+ON+'}#tc select{font-size:16px;flex:1;min-width:0}#tc g[data-c]{cursor:pointer;outline:none}#tc g[data-c]:focus-visible rect{stroke:#D85A30;stroke-width:2}#tc .lg{display:flex;flex-wrap:wrap;gap:6px 12px;font-size:12px;color:var(--text-secondary);margin:8px 0}#tc .lg span{display:inline-flex;align-items:center;gap:4px}#tc .lg i{width:14px;height:12px;border:.5px solid #878787;display:inline-block}</style>';
const B62='0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz',PK=['POST','PREV','PRIOR','SEARCHED','DEPTH'];
function unpack(I){
const S=Object.assign({},I),U=I.U||.01;let h=0,n=0;
PK.forEach(k=>{if(typeof I[k]==='string')for(const c of I[k])h=(h*31+c.charCodeAt(0))%99991;n+=typeof I[k]==='string'?1:0});
S.bad=n>0&&I.CK!==h;
PK.slice(0,3).forEach(k=>{if(typeof I[k]==='string')S[k]=I[k].split('/').map(w=>(w.match(/../g)||[]).map(q=>q==='--'?null:+((B62.indexOf(q[0])*62+B62.indexOf(q[1]))*U).toFixed(4)))});
if(typeof I.SEARCHED==='string'){S.SEARCHED={};I.SEARCHED.split('/').forEach((w,r)=>[...w].forEach((c,i)=>{const v=B62.indexOf(c);if(v>0)S.SEARCHED[id(r,i)]=v}))}
return S}

function start(I){
const S=I?unpack(I):I;
const root=document.getElementById('tc');if(!root)return;
const P=S&&S.POST;
if(!P||!P.length||P.some(w=>w.length!==P[0].length)){root.textContent='Map data is missing or uneven. Use the text grid this turn.';return}
const R=P.length,C=P[0].length,$=i=>document.getElementById(i);
const st={layer:'prob',shade:'bands',view:'full',mode:'inspect'};
const open=(r,c)=>r>=0&&r<R&&c>=0&&c<C&&P[r][c]!==null;
const vals=P.flat().filter(v=>v!==null),mx=Math.max(...vals),sum=vals.reduce((a,b)=>a+b,0);
let sel=S.PLAYER||'';
if(mx>0)for(let r=0;r<R;r++)for(let c=0;c<C;c++)if(P[r][c]===mx)sel=id(r,c);
const acts=S.ACTIONS||ACT,srch=S.SEARCHED||{},marks={};(S.MARKS||[]).forEach(m=>marks[m[0]]=m[1]);
const line=new Set(S.LINE||[]),target=S.REVEAL===true?S.TARGET:null;
const base=S.PREV||S.PRIOR,layers=[['prob','Probability']];
if(base)layers.push(['change','Change']);
if(S.SEARCHED)layers.push(['searched','Searched']);
layers.push(['terrain','Terrain']);
const dp=typeof S.DEPTH==='string'?S.DEPTH.split('/'):null,DB=S.DBANDS||[];
if(dp)layers.push(['depth','Depth']);
const dep=(r,c)=>dp&&dp[r]&&dp[r][c]>='0'&&dp[r][c]<='5'?+dp[r][c]:-1;
const bt=(k,v,t)=>`<button type="button" data-k="${k}" data-v="${v}">${t}</button>`;
const row=(l,b,x)=>`<div class="tr"${x||''}><span class="tl">${l}</span>${b}</div>`;
root.innerHTML=CSS+'<div style="padding:.5rem 0">'
+`<div class="th">${esc(S.TITLE||'')}</div>`+`<div class="tr ly${layers.length>4?' l3':''}" role="group" aria-label="Layer">${layers.map(l=>bt('layer',l[0],l[1])).join('')}</div>`
+row('Shading',bt('shade','bands','Fixed bands')+bt('shade','rel','Relative'),' id="tcsh"')
+row('View',bt('view','full','Whole chart')+bt('view','zoom','Zoom to cell'))
+'<div id="tcmap"></div><div id="tcleg" class="lg"></div>'
+'<p id="tcout" aria-live="polite" aria-atomic="true" style="font-size:14px;line-height:1.5;margin:0 0 10px;min-height:64px"></p>'
+(S.REVEAL===true?'':row('Mode',bt('mode','inspect','Inspect')+bt('mode','orders','Orders'))
+'<div id="tcord" hidden><div class="tr"'+(S.MOVES===false?' hidden':'')+'><label class="tl" for="tcmv">Move</label><select id="tcmv"><option value="">Hold station</option>'+Object.keys(DIR).map(d=>`<option value="${d}">m${d}</option>`).join('')+'</select></div>'
+'<div class="tr"><label class="tl" for="tcac">Action</label><select id="tcac"><option value="">None</option>'+acts.map((a,i)=>`<option value="${i}">${esc(LONG[a[0]]||a[0])}${a[1]==='cell'?' at tapped cell':a[1]==='dir'?' along a bearing':''}</option>`).join('')+'</select></div>'
+'<div class="tr" id="tcbr" hidden><label class="tl" for="tcdr">Bearing</label><select id="tcdr">'+Object.keys(DIR).map(d=>`<option>${d}</option>`).join('')+'</select></div>'
+'<div class="tr"><code id="tctx" style="flex:1;font-size:15px"></code><button type="button" id="tccp">Copy</button><button type="button" id="tcsd">Send</button></div>'
+'<p id="tcer" aria-live="polite" style="font-size:13px;color:var(--text-secondary);margin:0;min-height:20px"></p></div>')
+'</div>';

const band=v=>v<1?0:v<5?1:v<10?2:v<18?3:4;
const coast=(r,c)=>{for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){const y=r+a,x=c+b;if(y>=0&&y<R&&x>=0&&x<C&&P[y][x]===null)return true}return false};
const delta=(r,c)=>P[r][c]-base[r][c];
const looks=k=>{const v=srch[k];return v?v.length||v:0};
const sg=(n,d)=>(n<0?'\u2212':'+')+Math.abs(n).toFixed(d);
function paint(r,c,z){
const v=P[r][c];
if(st.layer==='terrain')return[coast(r,c)?'#9FE1CB':PALE,''];
if(st.layer==='depth'){const k=dep(r,c);return k<0?['#F7F7F7','?']:[DC[k],k+1,k>3?PALE:null]}
if(st.layer==='searched'){const n=looks(id(r,c));return[SC[Math.min(3,Math.ceil(n/2))],n||'',n>4?'#26215C':null]}
if(st.layer==='change'){const d=delta(r,c),m=Math.abs(d),i=m<.05?-1:m<.5?0:m<2?1:2;return[i<0?'#F7F7F7':(d>0?UP:DN)[i],z?(m<.05?'·':sg(d,1)):m<.5?'·':sg(d,0)]}
const q=st.shade==='bands'?band(v):Math.min(4,Math.floor(5*v/(mx||1)));
return[BL[q],z?v.toFixed(1):Math.round(v)<1?'·':Math.round(v),q>3?PALE:null]}
function shape(t,x,y,w,z){const cx=x+w/2,cy=y+(z?w*.32:w/2),h=z?w*.18:w*.3;
if(t==='player')return`<path d="M${cx} ${cy-h}L${cx+h} ${cy+h}L${cx-h} ${cy+h}Z" fill="#712B13" stroke="#fff" stroke-width=".8"/>`;
if(t==='station')return`<path d="M${cx} ${cy-h}L${cx+h} ${cy}L${cx} ${cy+h}L${cx-h} ${cy}Z" fill="#3C3489" stroke="#fff" stroke-width=".8"/>`;
const ring=`<circle cx="${cx}" cy="${cy}" r="${h}" fill="#fff" stroke="#3C3489" stroke-width="1.6"/>`;
if(t==='datum'){const k=h*.7;return ring+`<path d="M${cx-k} ${cy-k}L${cx+k} ${cy+k}M${cx+k} ${cy-k}L${cx-k} ${cy+k}" stroke="#3C3489" stroke-width="1.6"/>`}
return ring+`<circle cx="${cx}" cy="${cy}" r="${h*.4}" fill="#3C3489"/>`}

function draw(focus){
const z=st.view==='zoom',[sr,sc]=rc(sel),nr=z?Math.min(7,R):R,nc=z?Math.min(7,C):C;
const r0=z?Math.max(0,Math.min(R-nr,sr-3)):0,c0=z?Math.max(0,Math.min(C-nc,sc-3)):0;
const w=345/nc,X=20,Y=20,W=X+345+18,H=Y+nr*w+18,F=n=>+n.toFixed(2);
const lab=(x,y,t)=>`<text x="${F(x)}" y="${F(y)}" text-anchor="middle" dominant-baseline="central" font-size="12" style="fill:var(--text-secondary)">${t}</text>`;
let s='<defs><pattern id="tcl" width="6" height="6" patternUnits="userSpaceOnUse"><rect width="6" height="6" fill="#B3B3B3"/><path d="M0 6L6 0" stroke="#5E5E5E" stroke-width="1"/></pattern></defs>',over='';
for(let i=0;i<nc;i++)s+=lab(X+w*(i+.5),9,c0+i)+lab(X+w*(i+.5),H-8,c0+i);
for(let i=0;i<nr;i++){const t=id(r0+i,0)[0];s+=lab(9,Y+w*(i+.5),t)+lab(W-8,Y+w*(i+.5),t)}
for(let i=0;i<nr;i++)for(let j=0;j<nc;j++){
const r=r0+i,c=c0+j,k=id(r,c),x=F(X+j*w),y=F(Y+i*w),L=P[r][c]===null,m=k===S.PLAYER?'player':marks[k];
const[f,t,ink]=L?['url(#tcl)','']:paint(r,c,z);
s+=`<g data-c="${k}" role="button" tabindex="0" aria-label="${k}, ${L?'land':P[r][c].toFixed(2)+' percent'}"><rect x="${x}" y="${y}" width="${F(w)}" height="${F(w)}" fill="${f}" stroke="#fff" stroke-width=".7"/>`;
if(m)s+=shape(m,x,y,w,z);
if(t!==''&&(!m||z))s+=`<text x="${F(x+w/2)}" y="${F(y+w*(m?.76:.5))}" text-anchor="middle" dominant-baseline="central" font-size="${z?14:12}" fill="${ink||NAVY}">${t}</text>`;
s+='</g>';
if(line.has(k))over+=`<path d="M${x} ${y}V${F(y+w)}" stroke="#A32D2D" stroke-width="2.5"/>`;
if(k===target)over+=`<rect x="${x+2}" y="${y+2}" width="${F(w-4)}" height="${F(w-4)}" fill="none" stroke="${MARK}" stroke-width="2" stroke-dasharray="4 2"/>`}
if(sr>=r0&&sc>=c0)over+=`<rect x="${F(X+(sc-c0)*w)}" y="${F(Y+(sr-r0)*w)}" width="${F(w)}" height="${F(w)}" fill="none" stroke="${NAVY}" stroke-width="2.5"/>`;
$('tcmap').innerHTML=`<svg width="100%" viewBox="0 0 ${W} ${F(H)}" role="group" aria-label="${esc(S.TITLE||'Probability map')}">${s}<g pointer-events="none">${over}</g></svg>`;
root.querySelectorAll('button[data-k]').forEach(q=>q.setAttribute('aria-pressed',st[q.dataset.k]===q.dataset.v));
$('tcsh').style.display=st.layer==='prob'?'':'none';
legend();say();order();
if(focus){const q=root.querySelector(`g[data-c="${sel}"]`);if(q)q.focus()}}

function legend(){
const sw=(f,l)=>`<span><i style="background:${f}"></i>${l}</span>`,ic=(t,l)=>`<span><svg width="14" height="14" aria-hidden="true">${shape(t,0,0,14,false)}</svg>${l}</span>`;
let h=st.layer==='terrain'?sw(PALE,'Open water')+sw('#9FE1CB','Water touching land')
:st.layer==='depth'?DB.map((t,i)=>sw(DC[i],(i+1)+': '+esc(t))).join('')
:st.layer==='searched'?sw(SC[0],'None')+sw(SC[1],'1 or 2')+sw(SC[2],'3 or 4')+sw(SC[3],'5 or more')+'<span>Looks with a 15% or better chance</span>'
:st.layer==='change'?sw(DN[2],'Down 2 or more')+sw(DN[1],'Down')+sw(UP[1],'Up')+sw(UP[2],'Up 2 or more')+'<span>Percentage points this turn</span>'
:BL.map((f,i)=>sw(f,st.shade==='bands'?BN[i]:(mx*i/5).toFixed(1)+' to '+(mx*(i+1)/5).toFixed(1)+'%')).join('');
if(vals.length<R*C)h+=sw('repeating-linear-gradient(135deg,#B3B3B3 0 3px,#5E5E5E 3px 4px)','Land');
if(S.PLAYER)h+=ic('player','Search group');
const M=Object.values(marks);
if(M.includes('station'))h+=ic('station','Station');
if(M.includes('datum'))h+=ic('datum','Datum or cue');
if(M.includes('searched'))h+=ic('searched','Searched point');
if(line.size)h+=sw('#A32D2D','Quarantine line');
if(target)h+=`<span><i style="border:2px dashed ${MARK}"></i>Target, revealed</span>`;
if(Math.abs(sum-100)>1.5)h+=`<span style="color:var(--text-danger)">Check the data: cells sum to ${sum.toFixed(1)}%, not 100%</span>`;
if(S.bad)h+='<span style="color:var(--text-danger)">Checksum failed: a number was miscopied. Ask for the map again.</span>';
$('tcleg').innerHTML=h}

function say(){
const[r,c]=rc(sel),v=P[r][c],o=$('tcout');
if(v===null){o.textContent=sel+': land. Probability is always zero here.';return}
let t=`${sel}: ${v.toFixed(2)}%${S.LAST?' after '+S.LAST:''}.`;
if(S.NORM!=null&&(S.PRIOR||S.LK)){const n=S.NORM/100,l=S.LK?(S.LK[sel]!=null?S.LK[sel]:1):null,p=S.PRIOR?S.PRIOR[r][c]:v*n/l,q=l!=null?l:p?v*n/p:0;t+=` Prior ${p.toFixed(2)}% × likelihood ${l!=null?q.toFixed(3):'about '+q.toFixed(2)} / normalizer ${S.NORM.toFixed(2)}%.`}
if(base)t+=` Change this turn: ${sg(delta(r,c),2)} points.`;
if(S.SEARCHED){const n=looks(sel);t+=n?` ${n} real look${n>1?'s':''}${Array.isArray(srch[sel])?', turns '+srch[sel].join(', '):''}.`:' No real look yet.'};
if(dep(r,c)>=0)t+=` Depth ${DB[dep(r,c)]||'band '+(dep(r,c)+1)}.`;
if(coast(r,c))t+=' Touches land.';
if(sel===S.PLAYER)t+=' Your station.';
if(sel===target)t+=' The target was here.';
o.textContent=t}

function build(){
const mv=$('tcmv').value,i=$('tcac').value,a=i===''?null:acts[+i],out=[];
if(mv){if(S.PLAYER){const[r,c]=rc(S.PLAYER);if(!open(r+DIR[mv][0],c+DIR[mv][1]))return{err:'m'+mv+' runs onto land or off the chart.'}}out.push('m'+mv)}
if(a){const[r,c]=rc(sel);
if(a[1]==='cell'){if(!open(r,c))return{err:sel+' is land. Tap a water cell.'};out.push(a[0]+(a[0].length===1?'':' ')+sel)}
else out.push(a[0]+(a[1]==='dir'?$('tcdr').value:''))}
return out.length?{cmd:out.join(' ')}:{err:S.MOVES===false?'Choose an action.':'Choose a move, an action, or both.'}}
function order(){
if(!$('tcord'))return;
$('tcord').hidden=st.mode!=='orders';
const i=$('tcac').value;$('tcbr').hidden=i===''||acts[+i][1]!=='dir';
const b=build();$('tctx').textContent=b.cmd||'';
$('tcer').textContent=b.err||(/strike/.test(b.cmd)?'A strike on an unconfirmed cell carries a severe penalty.':/declare/.test(b.cmd)?'A wrong declaration ends the season.':'')}

root.querySelectorAll('button[data-k]').forEach(b=>b.onclick=()=>{st[b.dataset.k]=b.dataset.v;draw()});
const pick=(e,f)=>{const g=e.target.closest('g[data-c]');if(g){sel=g.dataset.c;draw(f)}};
$('tcmap').onclick=e=>pick(e,false);
$('tcmap').onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();pick(e,true)}};
if($('tcord')){
['tcmv','tcac','tcdr'].forEach(k=>$(k).onchange=order);
if(typeof window.sendPrompt!=='function')$('tcsd').hidden=true;
$('tcsd').onclick=()=>{const b=build();if(b.err){$('tcer').textContent=b.err;return}window.sendPrompt(b.cmd);$('tcer').textContent='Sent: '+b.cmd};
$('tccp').onclick=()=>{const b=build();if(b.err){$('tcer').textContent=b.err;return}
const ok=()=>$('tcer').textContent='Copied: '+b.cmd;
const old=()=>{const a=document.createElement('textarea');a.value=b.cmd;document.body.appendChild(a);a.select();const y=document.execCommand('copy');a.remove();y?ok():$('tcer').textContent='Copy failed. Type the order instead.'};
navigator.clipboard&&navigator.clipboard.writeText?navigator.clipboard.writeText(b.cmd).then(ok).catch(old):old()}}
draw()}
window.TCrender=start;
if(window.TC)start(window.TC);
})();
