// Tomate Ninja : code commun à la mêlée (index.html) et au solo (solo.html).
// Questions, sprites, sons et petits dessins. Script classique, à charger avant celui de la page.
'use strict';
const $=id=>document.getElementById(id);
const W=320,MATHS="system-ui,-apple-system,'Segoe UI',Roboto,sans-serif";
const lireLS=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v??d}catch(e){return d}};
const ecrireLS=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const compte=ev=>{try{if(window.SenseiFin)SenseiFin.compter('tomate-'+ev)}catch(e){}};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));


// ---------- hasard à graine (même graine = mêmes questions) ----------
function mulberry(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const flux=(...n)=>{let h=2166136261;for(const x of n)h=Math.imul(h^x,16777619)^(h>>>13);return mulberry(h>>>0)};
let R=Math.random;   // utilisé par les générateurs de questions

// ---------- Questions de maths (programme de Première spé) ----------
const ri=(a,b)=>a+Math.floor(R()*(b-a+1)),pick=a=>a[Math.floor(R()*a.length)],nz=(a,b)=>{let n;do n=ri(a,b);while(!n);return n};
const nb=n=>String(Math.round(n*1000)/1000).replace('-','−').replace('.',','),par=n=>n<0?`(${nb(n)})`:nb(n);
const sup=n=>String(n).split('').map(c=>'⁰¹²³⁴⁵⁶⁷⁸⁹'[c]??c).join(''),sub=n=>String(n).split('').map(c=>'₀₁₂₃₄₅₆₇₈₉'[c]??c).join('');
const lin=r=>r>0?`x − ${r}`:`x + ${-r}`;   // x − r
function poly(...cs){let out='';const deg=cs.length-1;
  cs.forEach((c,i)=>{if(!c)return;const pu=deg-i,a=Math.abs(c),corps=pu===0?String(a):(a===1?'':a)+'x'+(pu>1?sup(pu):'');
    out+=out===''?(c<0?'−':'')+corps:(c<0?' − ':' + ')+corps});return out||'0'}
// BANQUE[thème][niveau 1 à 4] = [[notion du bilan, modèle], …]. Niveau 1 : de tête ; niveau 4 : réservé aux bombes.
// Les notions sont celles des Séries flash (bilan partagé) ; null = pas suivie.
const BANQUE={
 auto:{chap:'automatismes',1:[
  [null,()=>{const a=ri(3,9),b=ri(4,9);return{q:`${a} × ${b} = ?`,bonne:nb(a*b),pieges:[nb(a*(b+1)),nb(a*b-2),nb((a-1)*b)],expl:`${a} × ${b} = ${a*b}.`}}],
  [null,()=>{const a=ri(3,9),b=ri(4,9);return{q:`${a} × ${b} = ?`,bonne:nb(a*b),pieges:[nb(a*(b-1)),nb(a*b+2),nb((a+1)*b)],expl:`${a} × ${b} = ${a*b}.`}}],
  ['auto-puissances',()=>{const a=ri(3,9);return{q:`(−${a})² = ?`,bonne:nb(a*a),pieges:[nb(-a*a),nb(-2*a),nb(2*a)],expl:`(−${a}) × (−${a}) = ${a*a} : un carré n'est jamais négatif.`}}],
  ['auto-pourcentage',()=>{const p=pick([10,20,25,50]),N=pick([40,60,80,120,200]);return{q:`${p} % de ${N} = ?`,bonne:nb(p*N/100),pieges:[nb(p*N/10),nb(N-p*N/100),nb(N/p)],expl:`${nb(p/100)} × ${N} = ${nb(p*N/100)}.`}}]],
 2:[
  ['auto-coef',()=>{const p=pick([5,10,15,20,30,40]);return{q:`Augmenter de ${p} %, c'est multiplier par…`,bonne:nb(1+p/100),pieges:[nb(p/100),nb(1-p/100),nb(1+p/10)],expl:`On garde 100 % et on ajoute ${p} % : 1 + ${p}/100 = ${nb(1+p/100)}.`}}],
  ['auto-puissances',()=>{const a=ri(2,5),b=ri(2,5);return{q:`2${sup(a)} × 2${sup(b)} = ?`,bonne:'2'+sup(a+b),pieges:['2'+sup(a*b),'4'+sup(a+b),'4'+sup(a*b)],expl:`Même base : on additionne les exposants, ${a} + ${b} = ${a+b}.`}}],
  ['auto-equation',()=>{const a=ri(2,6),x=nz(-6,6),b=nz(-9,9);return{q:`${poly(a,b)} = ${nb(a*x+b)}. Que vaut x ?`,bonne:nb(x),pieges:[nb(-x),nb(a*x),nb(x+b)],expl:`${a}x = ${nb(a*x+b)} ${b>0?'− '+b:'+ '+-b} = ${nb(a*x)}, donc x = ${nb(x)}.`}}]],
 3:[
  ['auto-successives',()=>{const p=pick([10,20,30,50]),t=p*p/100;return{q:`−${p} %, puis +${p} % : évolution totale ?`,bonne:`−${nb(t)} %`,pieges:['0 %',`+${nb(t)} %`,`−${2*p} %`],expl:`On multiplie les coefficients : ${nb(1-p/100)} × ${nb(1+p/100)} = ${nb(1-t/100)}, soit −${nb(t)} %.`}}],
  ['auto-identites',()=>{const k=nz(-9,9);return{q:`(${lin(-k)})² = ?`,bonne:poly(1,2*k,k*k),pieges:[poly(1,0,k*k),poly(1,k,k*k),poly(1,-2*k,k*k)],expl:`(a + b)² = a² + 2ab + b², avec 2 × ${par(k)} = ${nb(2*k)}.`}}]],
 4:[
  ['auto-successives',()=>{const [p,r,f1,f2]=pick([[20,25,80,20],[50,100,50,150],[60,150,60,40],[75,300,75,25]]);return{q:`Un prix baisse de ${p} %. Quelle hausse le ramène au départ ?`,bonne:`+${r} %`,pieges:[`+${f1} %`,`+${f2} %`,`+${r+20} %`],expl:`Il reste ${100-p} % du prix : 1 ÷ ${nb(1-p/100)} = ${nb(1/(1-p/100))}, soit +${r} %.`}}],
  ['auto-puissances',()=>{const a=ri(3,6),b=ri(2,4),c=ri(2,5);return{q:`(2${sup(a)})${sup(b)} ÷ 2${sup(c)} = ?`,bonne:'2'+sup(a*b-c),pieges:['2'+sup(a+b-c),'2'+sup(a*b+c),'1'+sup(a*b-c)],expl:`(2${sup(a)})${sup(b)} = 2${sup(a*b)}, puis ${a*b} − ${c} = ${a*b-c}.`}}]]},
 second:{chap:'second-degre',1:[
  ['sd-nombre',()=>{const D=pick([-7,-1,0,4,13]),n=D<0?0:D===0?1:2,L=['Aucune','Une seule','Deux','Une infinité'];return{q:`Δ = ${nb(D)}. Combien de solutions réelles ?`,bonne:L[n],pieges:L.filter((_,i)=>i!==n),expl:D<0?'Δ < 0 : aucune solution réelle.':D===0?'Δ = 0 : une seule solution, x = −b/(2a).':'Δ > 0 : deux solutions distinctes.'}}],
  ['sd-racines',()=>{const r=ri(1,6),t=ri(1,6);return{q:`(x − ${r})(x + ${t}) = 0. Solutions ?`,bonne:`${r} et −${t}`,pieges:[`−${r} et ${t}`,`${r} et ${t}`,`−${r} et −${t}`],expl:`Un produit est nul si l'un des facteurs est nul : x − ${r} = 0 ou x + ${t} = 0.`}}]],
 2:[
  ['sd-discriminant',()=>{const a=pick([1,2,-1,3]),b=nz(-6,6),c=nz(-5,5),D=b*b-4*a*c;return{q:`Discriminant de ${poly(a,b,c)} ?`,bonne:nb(D),pieges:[nb(b*b+4*a*c),nb(-b*b-4*a*c),nb(b-4*a*c)],expl:`Δ = b² − 4ac = ${par(b)}² − 4 × ${par(a)} × ${par(c)} = ${nb(D)}.`}}],
  ['sd-sommet',()=>{const h=nz(-6,6),k=nz(-6,6),P=(x,y)=>`(${nb(x)} ; ${nb(y)})`;return{q:`y = (${lin(h)})² ${k<0?'−':'+'} ${Math.abs(k)}. Sommet ?`,bonne:P(h,k),pieges:[P(-h,k),P(h,-k),P(k,h)],expl:`Forme (x − α)² + β : le sommet est (α ; β) = ${P(h,k)}.`}}]],
 3:[
  ['sd-racines',()=>{let p=nz(-6,6),q;do q=nz(-6,6);while(q===p||q===-p);const s=(u,v)=>`${nb(Math.min(u,v))} et ${nb(Math.max(u,v))}`;return{q:`${poly(1,-(p+q),p*q)} = 0. Solutions ?`,bonne:s(p,q),pieges:[s(-p,-q),s(p,-q),s(-p,q)],expl:`${poly(1,-(p+q),p*q)} = (${lin(p)})(${lin(q)}) : somme ${nb(p+q)}, produit ${nb(p*q)}.`}}],
  ['sd-sommet',()=>{const a=pick([1,2,-1]),h=nz(-4,4),b=-2*a*h,c=ri(-5,5);return{q:`y = ${poly(a,b,c)}. Abscisse du sommet ?`,bonne:nb(h),pieges:[nb(-h),nb(2*h),nb(-2*h)],expl:`x = −b/(2a) = ${nb(-b)} ÷ ${par(2*a)} = ${nb(h)}.`}}]],
 4:[
  ['sd-signe',()=>{const a=pick([-1,-2,2,3]),p=ri(-5,1),q=p+ri(2,5),ext=`]−∞ ; ${nb(p)}[ ∪ ]${nb(q)} ; +∞[`,int=`]${nb(p)} ; ${nb(q)}[`,f=r=>r?`(${lin(r)})`:'x';return{q:`${a===-1?'−':nb(a)}${q?f(p)+f(q):f(q)+f(p)} > 0 sur quel ensemble ?`,bonne:a>0?ext:int,pieges:[a>0?int:ext,`]−∞ ; ${nb(p)}[`,`]${nb(q)} ; +∞[`],expl:`Racines ${nb(p)} et ${nb(q)}. Le trinôme a le signe de a = ${nb(a)} à l'extérieur des racines, le signe contraire entre elles.`}}],
  ['sd-somme',()=>{const a=pick([2,3]),p=nz(-5,5);let q;do q=nz(-5,5);while(q===p||q===-p);const b=-a*(p+q),c=a*p*q;return{q:`Somme des racines de ${poly(a,b,c)} ?`,bonne:nb(p+q),pieges:[nb(-p-q),nb(b),nb(p*q)],expl:`Somme = −b/a = ${nb(-b)} ÷ ${a} = ${nb(p+q)}.`}}]]},
 deriv:{chap:'derivation',1:[
  ['der-usuelles',()=>{const n=ri(3,7);return{q:`f(x) = x${sup(n)}. f′(x) = ?`,bonne:`${n}x${sup(n-1)}`,pieges:[`${n}x${sup(n)}`,`x${sup(n-1)}`,`${n-1}x${sup(n)}`],expl:`(xⁿ)′ = n·xⁿ⁻¹ : l'exposant descend devant et baisse de 1.`}}],
  ['der-variations',()=>{const p=R()<.5;return{q:`f′(x) ${p?'>':'<'} 0 sur I. Alors, sur I, f est…`,bonne:p?'croissante':'décroissante',pieges:[p?'décroissante':'croissante',p?'positive':'négative','constante'],expl:`Le signe de la dérivée donne le sens de variation : f′ ${p?'> 0 donc f croissante':'< 0 donc f décroissante'}.`}}]],
 2:[
  ['der-polynome',()=>{const a=ri(2,5)*pick([1,-1]),b=nz(-7,7),c=ri(1,9);return{q:`f(x) = ${poly(a,b,c)}. f′(x) = ?`,bonne:poly(2*a,b),pieges:[poly(a,b),poly(2*a,b+c),poly(2*a,0)],expl:`On dérive terme à terme : (${poly(a,0,0)})′ = ${poly(2*a,0)}, (${poly(b,0)})′ = ${nb(b)}, la constante disparaît.`}}]],
 3:[
  ['der-nombre',()=>{const a=ri(1,4),b=nz(-5,5),c=ri(-4,4),x0=nz(-3,3);return{q:`f(x) = ${poly(a,b,c)}. f′(${nb(x0)}) = ?`,bonne:nb(2*a*x0+b),pieges:[nb(a*x0*x0+b*x0+c),nb(a*x0+b),nb(2*a*x0)],expl:`f′(x) = ${poly(2*a,b)}, donc f′(${nb(x0)}) = ${nb(2*a*x0+b)}.`}}],
  ['der-polynome',()=>{const a=ri(2,4),b=nz(-5,5),c=nz(-6,6);return{q:`f(x) = ${poly(a,b,c,0)}. f′(x) = ?`,bonne:poly(3*a,2*b,c),pieges:[poly(3*a,b,c),poly(a,b,c),poly(3*a,2*b,0)],expl:`(${poly(a,0,0,0)})′ = ${poly(3*a,0,0)}, (${poly(b,0,0)})′ = ${poly(2*b,0)} et (${poly(c,0)})′ = ${nb(c)}.`}}]],
 4:[
  ['der-tangente',()=>{const a=nz(-4,4);return{q:`f(x) = x². Tangente au point d'abscisse ${nb(a)} ?`,bonne:`y = ${poly(2*a,-a*a)}`,pieges:[`y = ${poly(2*a,a*a)}`,`y = ${poly(2*a,0)}`,`y = ${poly(a,-a*a)}`],expl:`y = f′(a)(x − a) + f(a), avec f′(${nb(a)}) = ${nb(2*a)} et f(${nb(a)}) = ${a*a}.`}}],
  ['der-cube',()=>{const k=ri(1,4);return{q:`f(x) = x³ − ${3*k*k}x est décroissante sur…`,bonne:`[−${k} ; ${k}]`,pieges:[`]−∞ ; −${k}]`,`[${k} ; +∞[`,`[0 ; ${3*k*k}]`],expl:`f′(x) = 3x² − ${3*k*k} = 3(x − ${k})(x + ${k}), négative entre −${k} et ${k}.`}}]]},
 suites:{chap:'suites',1:[
  ['sui-arith',()=>{const u=ri(1,9),r=ri(2,6);return{q:`Suite arithmétique : u₀ = ${u}, raison ${r}. u₂ = ?`,bonne:nb(u+2*r),pieges:[nb(u+r),nb(u*r*r),nb(u+3*r)],expl:`On ajoute ${r} deux fois : ${u} + 2 × ${r} = ${u+2*r}.`}}],
  ['sui-geom',()=>{const u=ri(2,5),q=pick([2,3]);return{q:`Suite géométrique : u₀ = ${u}, raison ${q}. u₂ = ?`,bonne:nb(u*q*q),pieges:[nb(u*q),nb(u+2*q),nb(u*q**3)],expl:`On multiplie par ${q} deux fois : ${u} × ${q}² = ${u*q*q}.`}}]],
 2:[
  ['sui-arith',()=>{const u=ri(1,9),r=ri(2,6),n=ri(5,12);return{q:`Suite arithmétique : u₀ = ${u}, raison ${r}. u${sub(n)} = ?`,bonne:nb(u+n*r),pieges:[nb(u+(n-1)*r),nb(n*r),nb(u+n*r+r)],expl:`uₙ = u₀ + n·r = ${u} + ${n} × ${r} = ${u+n*r}.`}}],
  ['sui-geom',()=>{const u=ri(1,5),q=pick([2,3]),n=ri(3,4);return{q:`Suite géométrique : u₀ = ${u}, raison ${q}. u${sub(n)} = ?`,bonne:nb(u*q**n),pieges:[nb(u*q**(n-1)),nb(u+n*q),nb(u*q*n)],expl:`uₙ = u₀ × qⁿ = ${u} × ${q}${sup(n)} = ${u*q**n}.`}}]],
 3:[
  ['sui-somme',()=>{const n=pick([10,20,30,50,100]);return{q:`1 + 2 + 3 + … + ${n} = ?`,bonne:nb(n*(n+1)/2),pieges:[nb(n*n/2),nb(n*(n-1)/2),nb(n*(n+1))],expl:`n(n + 1)/2 = ${n} × ${n+1} ÷ 2 = ${n*(n+1)/2}.`}}],
  ['sui-recurrence',()=>{const u=ri(1,4),a=pick([2,3,-2]),b=nz(-4,4),v=a*u+b,w=a*v+b;return{q:`u₀ = ${u} et uₙ₊₁ = ${nb(a)}uₙ ${b<0?'−':'+'} ${Math.abs(b)}. u₂ = ?`,bonne:nb(w),pieges:[nb(v),nb(a*w+b),nb(2*a*u+b)],expl:`u₁ = ${nb(v)}, puis u₂ = ${nb(a)} × ${par(v)} ${b<0?'−':'+'} ${Math.abs(b)} = ${nb(w)}.`}}]],
 4:[
  ['sui-somme-geom',()=>{const n=ri(4,9);return{q:`1 + 2 + 2² + … + 2${sup(n)} = ?`,bonne:nb(2**(n+1)-1),pieges:[nb(2**n-1),nb(2**(n+1)),nb(2**n)],expl:`(2${sup(n+1)} − 1) ÷ (2 − 1) = ${2**(n+1)-1}.`}}],
  ['sui-arith',()=>{const u=ri(1,9),r=ri(2,7),a=ri(2,4),b=a+ri(3,6);return{q:`Suite arithmétique : u${sub(a)} = ${u+a*r} et u${sub(b)} = ${u+b*r}. Raison ?`,bonne:nb(r),pieges:[nb(r+1),nb((b-a)*r),nb(b-a===r?r+2:b-a)],expl:`${b} − ${a} = ${b-a} pas pour monter de ${(b-a)*r} : r = ${(b-a)*r} ÷ ${b-a} = ${r}.`}}]]}
};
const MELANGE=['auto','auto','second','deriv','deriv','suites'];
function question(theme,niv){const ins=x=>x.replace(/ = \?/g,' = ?').replace(/ ([%?;:])/g,' $1').replace(/; /g,'; ');
  for(;;){const T=BANQUE[theme==='melange'?pick(MELANGE):theme],[fam,g]=pick(T[niv]),o=g(),l=[o.bonne,...o.pieges].map(ins);
    if(new Set(l).size<4)continue;                                  // deux choix identiques : on retire
    const p=l.slice(1);p.splice(Math.floor(R()*3),1);const opts=[l[0],...p];
    for(let i=2;i>0;i--){const j=Math.floor(R()*(i+1));[opts[i],opts[j]]=[opts[j],opts[i]]}
    return{q:ins(o.q),bonne:l[0],opts,expl:ins(o.expl),fam,chap:T.chap,niv}}}
// Bilan local partagé avec les Séries flash (localStorage « sdm-bilan », même format) : une notion ratée reste à revoir jusqu'à 2 bonnes réponses d'affilée
function noterBilan(fam,juste){if(!fam)return;try{let b=JSON.parse(localStorage.getItem('sdm-bilan'));if(!b||!b.f)b={f:{},series:[]};
  const s=b.f[fam]||(b.f[fam]={ok:0,ko:0,revoir:false,suite:0});if(juste){s.ok++;s.suite++;if(s.suite>=2)s.revoir=false}else{s.ko++;s.suite=0;s.revoir=true}
  localStorage.setItem('sdm-bilan',JSON.stringify(b))}catch(e){}}

// ---------- Sprites (dessinés en texte, 16×16) ----------
const PAL={k:'#1b1530',n:'#2e2a52',m:'#4d4888',s:'#f2c9a0',w:'#ffffff',r:'#e0393e',R:'#9e1f2a',y:'#ffd166',l:'#ffe9a8'};
const TETE=[
"................",
".....kkkkkk.....",
"....knnnnnnk....",
"...knnnnnnnnk...",
".rRkssswsswsk...",
"rR.knnnnnnnnk...",
"....kmnnnnnk....",
"...kknrrrrnkk...",
"..knmnnnnnnmnk..",
"..knkmnnnnmknk..",
"..ss.knnnnnk.ss."];
const JAMBES={
 debout:["....knnnnnk.....","....knn.nnk.....","....knn.nnk.....","...kkkk.kkkk....",""],
 c1:["....knnnnnk.....","...knn...nnk....","..knn.....nnk...",".kkk.......kkk..",""],
 c2:["....knnnnnk.....",".....knnnk......",".....knnk.......","....kkkk........",""],
 c3:["....knnnnnk.....","....knk.knnk....","...knk....knk...","..kkk.....kkk...",""],
 saut:["...knnnnnnk.....","...knk..knnk....","....kk...kk.....","",""]};
const POSES=[['debout',0],['debout',1],['c1',0],['c2',1],['c3',0],['c2',1],['saut',0],['c1',0]];
const toile=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
function peindre(ctx,lignes,ox,oy,pal){lignes.forEach((l,y)=>{for(let x=0;x<l.length;x++){const c=pal[l[x]];if(c){ctx.fillStyle=c;ctx.fillRect(ox+x,oy+y,1,1)}}})}
function feuille(pal){const c=toile(16*POSES.length,16),x=c.getContext('2d');POSES.forEach(([j,dy],i)=>peindre(x,TETE.concat(JAMBES[j]),i*16,dy,pal));return c}
const FEUILLES={joueur:feuille(PAL)};

// décor : ciel, étoiles, lune, ville ; tuiles du toit
const FOND=(()=>{const c=toile(W,W),x=c.getContext('2d');
  const d=x.createLinearGradient(0,0,0,W);d.addColorStop(0,'#0d0a24');d.addColorStop(.6,'#2a1d5c');d.addColorStop(1,'#5b2f6e');x.fillStyle=d;x.fillRect(0,0,W,W);
  for(let i=0;i<60;i++){x.fillStyle=i%7?'#8f88c8':'#fff4c8';x.fillRect((i*97)%W,(i*53)%200,1,1)}
  x.fillStyle='#ffe9a8';x.beginPath();x.arc(262,52,22,0,7);x.fill();x.fillStyle='#e8cf86';x.beginPath();x.arc(255,60,5,0,7);x.arc(270,44,3,0,7);x.fill();
  let s=11,px=0;const al=()=>{s=(s*9301+49297)%233280;return s/233280};x.fillStyle='#170f33';
  while(px<W){const w=14+Math.floor(al()*26),h=30+Math.floor(al()*70);x.fillRect(px,W-h,w,h);x.fillStyle='#ffcf6a';
    for(let f=0;f<3;f++)if(al()<.4)x.fillRect(px+3+Math.floor(al()*(w-6)),W-h+6+Math.floor(al()*(h-12)),2,3);x.fillStyle='#170f33';px+=w+2}
  return c})();
const TOIT=(()=>{const c=toile(16,16),x=c.getContext('2d');
  x.fillStyle='#2a3a66';x.fillRect(0,0,16,16);x.fillStyle='#3f5794';x.fillRect(0,0,16,3);x.fillStyle='#7f9ad6';x.fillRect(0,0,16,1);x.fillStyle='#1b2547';
  for(let i=0;i<16;i+=4)x.fillRect(i,3,1,13);for(let y=7;y<16;y+=4)x.fillRect(0,y,16,1);
  x.fillStyle='#4a64a8';for(let i=1;i<16;i+=4){x.fillRect(i,4,2,1);x.fillRect(i,8,2,1);x.fillRect(i,12,2,1)}return c})();
const MUR=(()=>{const c=toile(16,8),x=c.getContext('2d');
  x.fillStyle='#d9cfb8';x.fillRect(0,0,16,8);x.fillStyle='#4a2f2a';x.fillRect(0,0,16,2);x.fillStyle='#b8ab90';x.fillRect(2,3,14,1);x.fillRect(9,5,1,3);return c})();

// ---------- Son 8 bits ----------
let audio=null,sonOn=lireLS('melee-son',true);
function bip(f,dur,type='square',glisse=0,vol=.07){
  if(!sonOn)return;try{audio=audio||new(window.AudioContext||window.webkitAudioContext)();
  const o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime;
  o.type=type;o.frequency.setValueAtTime(f,t);if(glisse)o.frequency.exponentialRampToValueAtTime(glisse,t+dur);
  g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);o.connect(g).connect(audio.destination);o.start(t);o.stop(t+dur)}catch(e){}}
const SON={lance:()=>bip(700,.08,'square',300,.05),touche:()=>bip(200,.14,'sawtooth',90,.09),
  boum:()=>bip(110,.4,'sawtooth',35,.14),bonne:()=>{bip(660,.08);setTimeout(()=>bip(990,.1),70)},mauvaise:()=>bip(180,.25,'triangle',70,.1),
  ko:()=>{bip(300,.3,'square',60,.09)},craque:()=>bip(90,.3,'triangle',50,.12),gagne:()=>[523,659,784,1047].forEach((f,i)=>setTimeout(()=>bip(f,.16,'square',0,.07),i*110)),
  perdu:()=>[440,370,311,220].forEach((f,i)=>setTimeout(()=>bip(f,.2,'triangle',0,.08),i*140))};

// ---------- Petits dessins ----------
function dessinerBombe(c,x,y){c.fillStyle='#1b1530';c.beginPath();c.arc(x,y,4.4,0,7);c.fill();c.strokeStyle='#9aa0b8';c.lineWidth=.8;c.stroke();c.fillStyle='#9aa0b8';c.fillRect(x-2,y-2,2,1);c.fillStyle='#ffd166';c.fillRect(x+2,y-6,2,3)}
function dessinerProj(c,p){c.save();c.translate(p.x,p.y);c.rotate(p.rot);const k=p.skin;
  if(k==='dango'){c.fillStyle='#a8643a';c.fillRect(-6,-.5,12,1);['#ffb3c7','#fff','#9be08a'].forEach((f,i)=>{c.fillStyle=f;c.fillRect(-5.5+i*3.8,-2,3.5,4)})}
  else if(k==='poisson'){c.fillStyle='#2f9ec4';c.fillRect(-5,-2,7,4);c.fillRect(2,-3,3,6);c.fillStyle='#1b1530';c.fillRect(-4,-1,1,1)}
  else if(k==='kunai'){c.fillStyle='#9aa0b8';c.beginPath();c.moveTo(6,0);c.lineTo(0,-2.5);c.lineTo(-3,0);c.lineTo(0,2.5);c.fill();c.fillStyle='#e0393e';c.fillRect(-6,-1,4,2)}
  else{c.fillStyle='#e0393e';c.beginPath();c.arc(0,0,4.4,0,7);c.fill();c.fillStyle='#ff8a8a';c.fillRect(-2,-2,2,1);c.fillStyle='#2f8a58';c.fillRect(-1.5,-5,3,2)}
  c.restore()}
function boule(c,x,y,r){for(const [col,k] of [['#b8461a',1],['#ff8a3d',.7],['#ffe9a8',.35]]){c.fillStyle=col;c.beginPath();c.arc(x,y,r*k,0,7);c.fill()}}
// le sprite est posé sur ses pieds : y = niveau du sol
function sprite(c,f,x,y,face,fr,t){c.save();c.translate(x,y);c.scale(face*t,t);c.drawImage(f,fr*16,0,16,16,-16,-31,32,32);c.restore()}
function ombre(c,x,y,r){c.fillStyle='rgba(0,0,0,.4)';c.beginPath();c.ellipse(x,y,r,r*.32,0,0,7);c.fill()}
function toit(c,y,h,x0,x1){c.save();c.beginPath();c.rect(x0,y,x1-x0,h);c.clip();for(let j=y;j<y+h;j+=32)for(let i=x0;i<x1;i+=32)c.drawImage(TOIT,i,j,32,32);c.restore();for(let i=x0;i<x1;i+=32)c.drawImage(MUR,i,y+h,Math.min(32,x1-i),14)}
