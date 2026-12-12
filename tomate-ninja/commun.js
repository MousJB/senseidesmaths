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

// ---------- Sprites 24×24 avec accessoires ----------
// Frames : 0 repos, 1 souffle, 2 clin d'œil, 3 saut/lance, 4 touché, 5 victoire, 6 K.O., 7 garde
const PAL={k:'#1b1530',n:'#2e2a52',m:'#4d4888',s:'#f2c9a0',S:'#d49a6a',w:'#ffffff',r:'#e0393e',R:'#9e1f2a',y:'#ffd166',g:'#ffe9a8',c:'#7fe0ff'};
const TETE=[
"........................",
"........................",
"........................",
"........kkkkkkkk........",
"......kknnnnnnnnkk......",
".....knnnmmmmmmnnnk.....",
".....knmnnnnnnnnmnk.....",
"..rR.krrrrrrrrrrrrk.yk..",
".rRk.ksSswksswkssSk.k...",
"rR...kSSssssssssSSk.....",
".....kknRRRRRRRRnkk.....",
"....kmnnrrrrrrrrnnmk....",
"...knmmnnnnnnnnnnmmnk...",
"..kssknmnnnnnnnnmnkssk.."];
const TETE_R2=TETE.map((l,i)=>i===7?'.rR.'+l.slice(4):i===8?'rR..'+l.slice(4):i===9?'.rR.'+l.slice(4):l);
const TETE_CLIGNE=TETE.map((l,i)=>i===8?'.rRk.ksSsnnssnnssSk.k...':l);
const TETE_SAUT=TETE.map((l,i)=>i===7?'rrrr.'+l.slice(5):i===8?'.rrR.'+l.slice(5):i===9?'.....'+l.slice(5):l);
const TETE_TOUCHE=[
"........................",
"........................",
".rR.....kkkkkkkk........",
"rR....kknnnnnnnnkk......",
".....knnnmmmmmmnnnk.....",
".....krrrrrrrrrrrrk.....",
".....ksSskksskkssSk.....",
".....kSSssssssssSSk.....",
".....kknRRRRRRRRnkk.....",
"....kmnnrrrrrrrrnnmk....",
"...knmmnnnnnnnnnnmmnk...",
"..kssknmnnnnnnnnmnkssk..",
"..kk.kmnnnnnnnnnnmk.kk..",
".....kmnnnnnnnnnnmk....."];
const TETE_VICTOIRE=[
"....................y...",
"....................g...",
"........kkkkkkkk....g...",
"......kknnnnnnnnkk..g...",
".....knnnmmmmmmnnnk.y...",
".....knmnnnnnnnnmnk.kss.",
"..rR.krrrrrrrrrrrrk.kmm.",
".rRk.ksSsnnssnnssSk.kn..",
"rR...kSSssssssssSSk.kn..",
".....kknRRRRRRRRnkkkn...",
"....kmnnrrrrrrrrnnmnk...",
"...knmmnnnnnnnnnnmmk....",
"..kssknmnnnnnnnnmnk.....",
"..kk.kmnnnnnnnnnnmk....."];
const TETE_KO=TETE.map((l,i)=>i===8?'.rRk.ksSskrsskrssSk.k...':l);
const TETE_GARDE=TETE.map((l,i)=>
  i===10?'.....kknRRRRRRRRnkk.....':
  i===11?'....kmmrrrrrrrrrrmmk....':
  i===12?'...kssmmnnrrrrnnmmssk...':
  i===13?'...kkkmmmnnnnnnmmmkkk...':l);
const JAMBES={
 debout:["..kk.kmnrrrrrrrrnmk.kk..",".....knnnnyyyynnnnk.....",".....knnnnnnnnnnnnk.....",".....knnnnkkkkmnnnk.....",".....knnnk....knnnk.....",".....knnnk....knnnk.....",".....knnnk....knnnk.....","....krrrrk....krrrrk....","....kkkkkk....kkkkkk....","........................"],
 saut:[".....kmnrrrrrrrrnmk.....",".....knnnnyyyynnnnk.....",".....knnnnnnnnnnnnk.....","....knnnnnkkkkmnnnnk....","....knnnk......knnnk....","...krrrrk......krrrrk...","...kkkkkk......kkkkkk...","........................","........................","........................"],
 touche:[".....kmnrrrrrrrrnmk.....",".....knnnnyyyynnnnk.....",".....knnnnnnnnnnnnk.....","....knnnnnkkkkmnnnnk....","...knnnk........knnnk...","..krrrrk........krrrrk..","..kkkkkk........kkkkkk..","........................","........................","........................"],
 garde:[".....kmmrrrrrrrrnmk.....",".....knnnnyyyynnnnk.....","....knnnnnnnnnnnnnnk....","....knnnnnkkkkmnnnnk....","....knnnk......knnnk....","....knnnk......knnnk....","...krrrrk......krrrrk...","...kkkkkk......kkkkkk...","........................","........................"]};
// Accessoires posés sur le haut/visage ('.' = transparent)
const ACCESSOIRES={
  echarpe:[[7,'............y...........']],
  kasa:[[1,'..........kkkk..........'],[2,'......kkkkyyyykkkk......'],[3,'...kkkyyyyyyyyyyyykkk...'],[4,'.kkyyyRRRRRRRRRRRRyyykk.']],
  kitsune:[[1,'.....kk..........kk.....'],[2,'....kwwk........kwwk....'],[3,'....kwrwk......kwrwk....'],[8,'......ww........ww......'],[9,'......r..........r......']],
  capuche:[[1,'........kkkkkkkk........'],[2,'......kkmmmmmmmmkk......'],[3,'.....kmmnnnnnnnnmmk.....'],[8,'......kcck....kcck......']],
  oni:[[0,'.....kk..........kk.....'],[1,'....kyyk........kyyk....'],[2,'.....kyk........kyk.....'],[3,'......kk........kk......']],
  feuille:[[0,'...kkk..................'],[1,'..kgggk.................'],[2,'...kggkk................'],[3,'.....kk.................']],
  noeuds:[[1,'.....kkkk......kkkk.....'],[2,'....knnnnk....knnnnk....'],[3,'....knyynk....knyynk....'],[4,'.....kkkk......kkkk.....']],
  kabuto:[[0,'....kk............kk....'],[1,'....kyk..........kyk....'],[2,'.....kyk..kkkk..kyk.....'],[3,'......kykkyyyykyyk......'],[4,'.......kkkkkkkkkk.......']],
  boss:[[0,'...kyk............kyk...'],[1,'...kyyk....yy....kyyk...'],[2,'....kyk...kyyk...kyk....'],[3,'.....kk..kyyyykk.kk.....'],[8,'.........yy..yy.........'],[12,'..kgg............ggk....']]
};
const POSES=[['debout',0,TETE],['debout',1,TETE_R2],['debout',0,TETE_CLIGNE],['saut',0,TETE_SAUT],['touche',0,TETE_TOUCHE],['debout',0,TETE_VICTOIRE],['saut',0,TETE_KO],['garde',1,TETE_GARDE]];
const toile=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
function peindre(ctx,lignes,ox,oy,pal){lignes.forEach((l,y)=>{for(let x=0;x<l.length;x++){const c=pal[l[x]];if(c){ctx.fillStyle=c;ctx.fillRect(ox+x,oy+y,1,1)}}})}
function feuille(pal,style,ligne){
  const P={...PAL,...pal},c=toile(24*POSES.length,24),x=c.getContext('2d'),acc=ACCESSOIRES[style];
  POSES.forEach(([j,dy,tete],i)=>{
    peindre(x,tete.concat(JAMBES[j]),i*24,dy,P);
    if(acc)for(const [r,lig] of acc)peindre(x,[lig],i*24,r+dy,P);
  });
  if(ligne!==undefined)c.ligne=ligne;
  return c}
const NINJAS_IMG=(()=>{const im=new Image();im.src='ninjas.png';return im})();
const FLASH_CV=toile(32,32),FLASH_CX=FLASH_CV.getContext('2d');
const FEUILLES={joueur:feuille(PAL,'echarpe',0)};

// ---------- Décor : image Kyoto + ciel animé ----------
const FOND_IMG=(()=>{const im=new Image();im.src='fond.webp';return im})();
const FOND=(()=>{const c=toile(W,W),x=c.getContext('2d');
  const d=x.createLinearGradient(0,0,0,W);d.addColorStop(0,'#0d0a24');d.addColorStop(.6,'#2a1d5c');d.addColorStop(1,'#5b2f6e');x.fillStyle=d;x.fillRect(0,0,W,W);
  let s=11,px=0;const al=()=>{s=(s*9301+49297)%233280;return s/233280};x.fillStyle='#170f33';
  while(px<W){const w=14+Math.floor(al()*26),h=30+Math.floor(al()*70);x.fillRect(px,W-h,w,h);px+=w+2}
  return c})();
const ETOILES=Array.from({length:26},(_,i)=>({x:(i*97+23)%W,y:(i*47+9)%112,v:1.3+(i%5)*.5,p:i*1.7,big:i%6===0}));
const LANTERNES_FOND=[[115,451],[171,459],[198,463],[289,454],[367,451],[427,458]];   // positions dans fond.webp (640×480)
function dessinerFond(c,t,h,brule){
  // l'image remplit la scène sans être déformée : on rogne les côtés, le bas reste en bas
  const k=Math.max(W/640,h/480),sx=(640-W/k)/2,sy=480-h/k;
  if(FOND_IMG.complete&&FOND_IMG.naturalWidth)c.drawImage(FOND_IMG,sx,sy,W/k,h/k,0,0,W,h);
  else c.drawImage(FOND,0,0,W,h);
  // Légère brume sombre + teinte rouge quand le toit brûle
  if(brule){
    const g=c.createLinearGradient(0,0,0,h);
    g.addColorStop(0,`rgba(180,25,35,${(.22+.08*Math.sin(t*3.2)).toFixed(2)})`);
    g.addColorStop(1,`rgba(255,70,25,${(.16+.06*Math.sin(t*4)).toFixed(2)})`);
    c.fillStyle=g;c.fillRect(0,0,W,h)}
  // Nuages nocturnes lents
  c.fillStyle=brule?'rgba(90,22,40,.28)':'rgba(46,35,92,.32)';
  for(let i=0;i<3;i++){const nx=((i*125+t*(4+i*1.8))%(W+96))-64,ny=18+i*19;
    c.fillRect(nx,ny,54-i*8,6);c.fillRect(nx+8,ny-3,30-i*4,4)}
  // Étoiles scintillantes
  for(const e of ETOILES){c.globalAlpha=.25+.75*Math.abs(Math.sin(t*e.v+e.p));c.fillStyle=e.big?'#ffe9a8':'#a8a0e0';
    c.fillRect(e.x,e.y,e.big?2:1,e.big?2:1)}
  c.globalAlpha=1;
  // Étoile filante périodique
  const cy=t%7;if(cy<.65){const u=cy/.65,sx=210-u*120,sy=12+u*44;
    c.strokeStyle=`rgba(255,233,168,${(1-u).toFixed(2)})`;c.lineWidth=1.5;c.beginPath();c.moveTo(sx,sy);c.lineTo(sx+18,sy-7);c.stroke();
    c.fillStyle='#fff';c.fillRect(sx-1,sy-1,2,2)}
  // Lune pulsante
  const mx=264,my=40,p=Math.sin(t*1.6),r=17;
  c.fillStyle=brule?`rgba(255,80,50,${(.22+.08*p).toFixed(2)})`:`rgba(255,233,168,${(.18+.06*p).toFixed(2)})`;
  c.beginPath();c.arc(mx,my,r+8+p*2.5,0,7);c.fill();
  c.fillStyle=brule?'#ff9878':'#ffe9a8';c.beginPath();c.arc(mx,my,r,0,7);c.fill();
  c.fillStyle=brule?'#d85a48':'#e8cf86';c.beginPath();c.arc(mx-5,my+5,3.5,0,7);c.arc(mx+6,my-5,2.2,0,7);c.fill();
  // Lanternes clignotantes dans la ville
  for(let i=0;i<LANTERNES_FOND.length;i++){const [ix,iy]=LANTERNES_FOND[i],lx=(ix-sx)*k,ly=(iy-sy)*k;if(ly>h-4)continue;
    const al=.4+.6*Math.abs(Math.sin(t*(2+i%3)+i*1.9));
    c.fillStyle=`rgba(255,190,80,${(al*.45).toFixed(2)})`;c.beginPath();c.arc(lx,ly,5,0,7);c.fill();
    c.fillStyle=`rgba(255,233,168,${al.toFixed(2)})`;c.fillRect(lx-1,ly-1,2,3)}
}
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
// ---------- Easing, ressorts et game juice ----------
const easeOutCubic=u=>1-(1-u)**3;
const easeInOutQuad=u=>u<.5?2*u*u:1-(-2*u+2)**2/2;
const easeOutBack=u=>{const c1=1.70158,c3=c1+1;return 1+c3*(u-1)**3+c1*(u-1)**2};
function initJuice(o){o.sx=1;o.sy=1;o.vsx=0;o.vsy=0;o.rot=0;o.flash=0;return o}
function impulsion(o,sx,sy,rot=0){o.sx=sx;o.sy=sy;o.vsx=0;o.vsy=0;if(rot)o.rot=rot}
function majJuice(o,dt){
  const k=170,d=15;
  o.vsx+=(1-o.sx)*k*dt;o.vsy+=(1-o.sy)*k*dt;
  const f=Math.exp(-d*dt);o.vsx*=f;o.vsy*=f;
  o.sx=clamp(o.sx+o.vsx*dt,.45,1.8);o.sy=clamp(o.sy+o.vsy*dt,.45,1.8);
  o.rot*=Math.exp(-14*dt);if(Math.abs(o.rot)<.004)o.rot=0;
  if(o.flash>0)o.flash=Math.max(0,o.flash-dt*7.5);
}
function dessinerTrainee(c,pts,col,rMax){
  if(!pts||pts.length<2)return;
  c.save();
  for(let i=0;i<pts.length;i++){
    const u=(i+1)/pts.length,p=pts[i];
    c.globalAlpha=u*.42;c.fillStyle=col;
    c.beginPath();c.arc(p.x,p.y,Math.max(1.2,rMax*u),0,7);c.fill();
  }
  c.restore();
}
function dessinerBouclier(c,x,y,t,r=24,arc=false){
  c.save();c.translate(x,y);
  const pulse=1+.04*Math.sin(t*14),a0=arc?Math.PI*1.12:0,a1=arc?Math.PI*1.88:7;
  c.strokeStyle='#7fe0ff';c.lineWidth=arc?3.5:2.5;
  c.beginPath();c.arc(0,0,r*pulse,a0,a1);c.stroke();
  if(!arc){
    c.fillStyle='#7fe0ff26';c.fill();
    c.strokeStyle='#d6f7ff';c.lineWidth=1.6;
    for(let i=0;i<3;i++){const ang=t*4.2+i*2.094;c.beginPath();c.arc(0,0,(r-3)*pulse,ang,ang+.7);c.stroke()}
  }else{
    c.strokeStyle='#d6f7ff';c.lineWidth=1.5;
    c.beginPath();c.arc(0,0,(r-4)*pulse,a0+.15,a1-.15);c.stroke();
  }
  c.restore();
}
// le sprite est posé sur ses pieds : y = niveau du sol
// opt : {sx, sy, rot, flash, aura}
function sprite(c,f,x,y,face,fr,t,opt){
  const sx=opt&&opt.sx||1,sy=opt&&opt.sy||1,rot=opt&&opt.rot||0,flash=opt&&opt.flash||0,aura=opt&&opt.aura;
  const hd=f&&f.ligne!==undefined&&NINJAS_IMG.complete&&NINJAS_IMG.naturalWidth;
  const sw=hd?32:f.height,dw=hd?42:(sw===24?38:32);
  c.save();c.translate(x,y);
  if(aura){
    c.save();c.globalAlpha*=.28+.12*Math.sin(aura.t*7);c.fillStyle=aura.col;
    c.beginPath();c.ellipse(0,-dw*t*.42,dw*t*.36,dw*t*.44,0,0,7);c.fill();c.restore();
  }
  if(rot){c.translate(0,-dw*t*.45);c.rotate(rot);c.translate(0,dw*t*.45)}
  c.scale(face*t*sx,t*sy);
  if(hd){
    const fx=clamp(fr,0,7)*32,fy=f.ligne*32;
    c.drawImage(NINJAS_IMG,fx,fy,32,32,-dw/2,-dw+2,dw,dw);
    if(flash>0){
      FLASH_CX.globalCompositeOperation='source-over';FLASH_CX.clearRect(0,0,32,32);
      FLASH_CX.drawImage(NINJAS_IMG,fx,fy,32,32,0,0,32,32);
      FLASH_CX.globalCompositeOperation='source-atop';FLASH_CX.fillStyle='#ffffff';FLASH_CX.fillRect(0,0,32,32);
      c.save();c.globalAlpha*=clamp(flash,0,1);c.drawImage(FLASH_CV,0,0,32,32,-dw/2,-dw+2,dw,dw);c.restore();
    }
  }else{
    c.drawImage(f,fr*sw,0,sw,sw,-dw/2,-dw+1,dw,dw);
    if(flash>0){
      FLASH_CX.globalCompositeOperation='source-over';FLASH_CX.clearRect(0,0,32,32);
      FLASH_CX.drawImage(f,fr*sw,0,sw,sw,0,0,sw,sw);
      FLASH_CX.globalCompositeOperation='source-atop';FLASH_CX.fillStyle='#ffffff';FLASH_CX.fillRect(0,0,sw,sw);
      c.save();c.globalAlpha*=clamp(flash,0,1);c.drawImage(FLASH_CV,0,0,sw,sw,-dw/2,-dw+1,dw,dw);c.restore();
    }
  }
  c.restore();
}
function dessinerBanniere(c,b,y){
  b.t0??=b.t;const age=b.t0-b.t,u=Math.min(1,age/.22),sc=u<1?.72+.36*easeOutBack(u):.99+.01*Math.sin(age*14);
  c.save();c.globalAlpha=Math.min(1,b.t*2,age/.08);c.translate(W/2,y);c.scale(1,sc);
  c.fillStyle='#0d0a24ee';c.fillRect(-W/2,-20,W,40);
  c.fillStyle='#d8343c';c.fillRect(-W/2,-20,W,2.5);c.fillRect(-W/2,17.5,W,2.5);
  c.fillStyle='#ffe9a8';c.fillRect(-W/2,-17.5,W,1);c.fillRect(-W/2,16.5,W,1);
  c.font='bold 21px Silkscreen,monospace';c.textAlign='center';c.textBaseline='middle';
  c.fillStyle='#7a1820';c.fillText(b.s,2,2);c.fillStyle='#ffe9a8';c.fillText(b.s,0,0);
  c.restore()}
function ombre(c,x,y,r){c.fillStyle='rgba(0,0,0,.4)';c.beginPath();c.ellipse(x,y,r,r*.32,0,0,7);c.fill()}
function toit(c,y,h,x0,x1){c.save();c.beginPath();c.rect(x0,y,x1-x0,h);c.clip();for(let j=y;j<y+h;j+=32)for(let i=x0;i<x1;i+=32)c.drawImage(TOIT,i,j,32,32);c.restore();for(let i=x0;i<x1;i+=32)c.drawImage(MUR,i,y+h,Math.min(32,x1-i),14)}
// Nuage de fumée ninja + étincelles au K.O.
function fumeeKo(fx,x,y,ech=1){
  fx.push({k:'onde',x,y,t:0,vie:.55,r:48*ech,col:'#fff4c8'});
  for(let i=0;i<Math.round(12*ech);i++){
    const a=Math.random()*6.28,sp=(18+Math.random()*38)*ech;
    fx.push({k:'fumee',x:x+(Math.random()-.5)*14*ech,y:y+(Math.random()-.5)*10*ech,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp*.6-22*ech,
      r0:(5+Math.random()*5)*ech,r1:(12+Math.random()*10)*ech,t:0,vie:.45+Math.random()*.35,coul:i%3})}}
function majFx(fx,dt){
  for(const f of fx){f.t+=dt;
    if(f.k==='p'){f.x+=f.vx*dt;f.y+=f.vy*dt;f.vy+=220*dt}
    else if(f.k==='fumee'||f.k==='pouss'){f.x+=f.vx*dt;f.y+=f.vy*dt;f.vx*=.92;f.vy*=.92}
    else if(f.k==='conf'){f.x+=f.vx*dt+Math.sin(f.t*12+f.p)*18*dt;f.y+=f.vy*dt;f.vy+=150*dt;f.vx*=.97}}
  return fx.filter(f=>f.t<f.vie)}
function dessinerFx(c,fx){
  for(const f of fx){const u=f.t/f.vie,a=1-u;c.globalAlpha=a;
    if(f.k==='p'){c.fillStyle=f.col;c.fillRect(f.x,f.y,f.z,f.z)}
    else if(f.k==='onde'){c.strokeStyle=f.col||'#fff4c8';c.lineWidth=Math.max(1,5*a);c.beginPath();c.arc(f.x,f.y,f.r*(1-a*.82),0,7);c.stroke()}
    else if(f.k==='slash'){
      c.save();c.translate(f.x,f.y);c.rotate(f.ang);
      c.strokeStyle='#ffffff';c.lineWidth=4*a;c.beginPath();c.arc(0,0,f.r*(.8+.35*u),-1.1,1.1);c.stroke();
      c.strokeStyle='#7fe0ff';c.lineWidth=7*a;c.globalAlpha=a*.6;c.beginPath();c.arc(0,0,f.r*(.8+.35*u),-1.25,1.25);c.stroke();
      c.restore()}
    else if(f.k==='pouf'){c.fillStyle='#c8c2dc';for(let i=0;i<5;i++){c.beginPath();c.arc(f.x+Math.cos(i*1.26)*10*(1.4-a),f.y+Math.sin(i*1.26)*8*(1.4-a),5*a+1,0,7);c.fill()}}
    else if(f.k==='pouss'){const r=f.r0+(f.r1-f.r0)*u;c.fillStyle=f.col;c.globalAlpha=a*.65;c.beginPath();c.arc(f.x,f.y,r,0,7);c.fill()}
    else if(f.k==='fumee'){const r=f.r0+(f.r1-f.r0)*u;c.fillStyle=['#2e2a52','#9a94c4','#f3ecff'][f.coul];c.beginPath();c.arc(f.x,f.y,r,0,7);c.fill()}
    else if(f.k==='conf'){c.fillStyle=f.col;const w=2+2*Math.abs(Math.cos(f.t*14+f.p));c.fillRect(f.x,f.y,w,3)}}
  c.globalAlpha=1}
function poussiere(fx,x,y,n=5,col='#d9cfb8'){
  for(let i=0;i<n;i++){
    const dir=(i/(Math.max(1,n-1))-.5)*2+(Math.random()-.5)*.4;
    fx.push({k:'pouss',x:x+(Math.random()-.5)*8,y:y-1,vx:dir*(18+Math.random()*24),vy:-8-Math.random()*16,
      r0:2.5+Math.random()*2,r1:5.5+Math.random()*3,t:0,vie:.28+Math.random()*.18,col});
  }
}
function eclaboussure(fx,x,y,col='#e0393e',n=10){
  fx.push({k:'onde',x,y,t:0,vie:.26,r:24,col});
  for(let i=0;i<n;i++){
    const a=Math.random()*6.28,v=35+Math.random()*85;
    fx.push({k:'p',x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-28,t:0,vie:.28+Math.random()*.28,col:i%4===0?'#ff9aa2':col,z:2+Math.floor(Math.random()*2.5)});
  }
}
function slashParade(fx,x,y){
  fx.push({k:'onde',x,y,t:0,vie:.32,r:34,col:'#7fe0ff'});
  fx.push({k:'slash',x,y,t:0,vie:.24,ang:(Math.random()-.5)*.6,r:26});
}
function confettis(fx,x,y,n=16){
  const cols=['#ffe9a8','#ff6a78','#7fe0ff','#59d993','#ffffff'];
  for(let i=0;i<n;i++){
    const a=-Math.PI/2+(Math.random()-.5)*2.2,v=55+Math.random()*95;
    fx.push({k:'conf',x:x+(Math.random()-.5)*14,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,t:0,vie:.9+Math.random()*.6,col:cols[i%cols.length],p:Math.random()*6.28});
  }
}
