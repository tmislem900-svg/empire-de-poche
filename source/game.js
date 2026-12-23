// Moteur du jeu : aucune dépendance à l'affichage. Argent en centimes entiers.
// Une entreprise de taille « scale » vaut scale fois la même activité : 1 client simulé = scale clients.
const R=Math.round,rnd=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a),int=(a,b)=>Math.floor(rnd(a,b+1)),pick=a=>a[int(0,a.length-1)],clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const sum=(a,f=x=>x)=>a.reduce((t,x)=>t+f(x),0);
function eur(c){const a=Math.abs(c)/100,n=c/100,f=(x,d)=>x.toLocaleString('fr-FR',{minimumFractionDigits:d===2?2:0,maximumFractionDigits:d});
 return(a>=1e9?f(n/1e9,2)+' Md€':a>=1e6?f(n/1e6,2)+' M€':a>=1e4?f(n,0)+' €':f(n,2)+' €').replace(/[ \u202f]/g,'\u00a0')}
const num=n=>R(n).toLocaleString('fr-FR').replace(/\u202f/g,'\u00a0');
// articles : [nom, prix d'achat en €, jours de conservation (0 = illimité), prix de vente conseillé (commerce)]
const SECT={
resto:{n:'Restaurant',base:60,mk:3.6,basket:2,bp:110,items:{pain:['Pain burger',.3,5],steak:['Steak',.9,5],poulet:['Poulet',.8,5],fromage:['Tranche de fromage',.2,14],salade:['Portion de salade',.1,4],tomate:['Tomate',.12,5],sauce:['Dose de sauce',.05,60],frites:['Portion de frites surgelées',.45,90],pate:['Pâte à pizza',.5,6],jambon:['Jambon',.4,8],soda:['Canette de soda',.5,180],eau:['Bouteille d’eau',.25,0],glace:['Boule de glace',.3,90],cafe:['Dose de café',.2,180],tortilla:['Galette tortilla',.25,15]},
 tpl:[['Burger','Steak, fromage, salade et sauce maison',{pain:1,steak:1,fromage:1,salade:1,sauce:1}],['Double burger','Deux steaks pour les grandes faims',{pain:1,steak:2,fromage:2,sauce:1}],['Burger poulet','Poulet croustillant et salade',{pain:1,poulet:1,salade:1,sauce:1}],['Wrap poulet','Galette, poulet et crudités',{tortilla:1,poulet:1,salade:1,tomate:1}],['Pizza jambon','Jambon, tomate et fromage',{pate:1,jambon:1,fromage:2,tomate:1}],['Frites','Dorées et croustillantes',{frites:1}],['Soda','Canette bien fraîche',{soda:1}],['Eau','Bouteille de 50 cl',{eau:1}],['Glace deux boules','Le dessert classique',{glace:2}],['Café','Expresso serré',{cafe:1}]]},
commerce:{n:'Commerce',base:160,mk:1.35,basket:5,bp:150,serve:2,items:{lait:['Lait',1.2,7,1.35],baguette:['Pain',.7,2,1],oeufs:['Boîte de 6 œufs',1.5,20,2],pates:['Paquet de pâtes',.8,0,1.15],riz:['Paquet de riz',1.4,0,1.9],pomme:['Kilo de pommes',1.6,9,2.3],eaub:['Pack d’eau',1.9,0,2.6],chips:['Paquet de chips',1.1,120,1.7],choco:['Tablette de chocolat',1.2,180,1.8],savon:['Savon',1,0,1.6],lessive:['Lessive',4.8,0,6.6],yaourt:['Yaourts par 4',1.3,14,1.8],cafem:['Café moulu',2.7,0,3.7],papier:['Papier toilette',2.4,0,3.4]},
 tpl:[['Lait','Bouteille d’un litre',{lait:1}],['Pain','Livré chaque matin',{baguette:1}],['Œufs','Boîte de six',{oeufs:1}],['Pâtes','Paquet de 500 g',{pates:1}],['Riz','Paquet d’un kilo',{riz:1}],['Pommes','Le kilo',{pomme:1}],['Pack d’eau','Six bouteilles',{eaub:1}],['Chips','Pour l’apéritif',{chips:1}],['Chocolat','Tablette au lait',{choco:1}],['Yaourts','Par quatre',{yaourt:1}],['Café moulu','Paquet de 250 g',{cafem:1}],['Papier toilette','Six rouleaux',{papier:1}]]},
auto:{n:'Automobile',base:14,mk:1.25,basket:1,bp:45000,items:{chassis:['Châssis',4200,0],moteur:['Moteur thermique',3100,0],elec:['Moteur électrique',4600,0],batterie:['Batterie',5200,0],roues:['Jeu de 4 roues',700,0],habitacle:['Habitacle',2300,0],peinture:['Peinture',400,0]},
 tpl:[['Citadine','Petite et économique',{chassis:1,moteur:1,roues:1,habitacle:1,peinture:1}],['Citadine électrique','Idéale en ville',{chassis:1,elec:1,batterie:1,roues:1,habitacle:1,peinture:1}],['Grande routière','Deux batteries pour aller loin',{chassis:1,elec:1,batterie:2,roues:1,habitacle:2,peinture:1}],['Familiale','De la place pour tous',{chassis:1,moteur:1,roues:1,habitacle:2,peinture:2}],['Jeu de roues','Pour l’hiver',{roues:1}],['Batterie de rechange','Garantie trois ans',{batterie:1}]]},
tech:{n:'Technologie',base:40,mk:1.6,basket:1.4,bp:5600,items:{ecran:['Écran',60,0],puce:['Processeur',75,0],memoire:['Mémoire',25,0],pile:['Batterie',18,0],coque:['Coque',12,0],capteur:['Capteur photo',35,0],cable:['Câble',2,0],son:['Haut-parleur',9,0]},
 tpl:[['Téléphone','Le modèle phare',{ecran:1,puce:1,memoire:1,pile:1,coque:1,capteur:1}],['Tablette','Grand écran léger',{ecran:2,puce:1,memoire:1,pile:2,coque:1}],['Ordinateur portable','Pour travailler partout',{ecran:2,puce:2,memoire:2,pile:2,coque:2}],['Enceinte','Un son puissant',{son:2,pile:1,coque:1}],['Écouteurs','Sans fil',{son:1,pile:1}],['Chargeur','Recharge rapide',{cable:2,coque:1}]]},
mode:{n:'Mode',base:50,mk:2.2,basket:1.8,bp:1800,items:{coton:['Mètre de coton',4,0],laine:['Pelote de laine',5,0],cuir:['Pièce de cuir',18,0],semelle:['Paire de semelles',7,0],fil:['Bobine de fil',1,0],zip:['Fermeture',1.5,0]},
 tpl:[['T-shirt','Coton doux',{coton:2,fil:1}],['Pull','Chaud et léger',{laine:4,fil:1}],['Baskets','Confort toute la journée',{semelle:1,cuir:1,fil:1}],['Veste','Coupe droite',{coton:4,zip:1,fil:2}],['Sac en cuir','Fait pour durer',{cuir:2,zip:1,fil:1}],['Bonnet','Pour l’hiver',{laine:2}]]},
loisir:{n:'Divertissement',base:70,mk:1.9,basket:1.8,bp:1400,items:{licence:['Licence de jeu',14,0],film:['Droit de diffusion',4,0],plastique:['Lot de figurines',6,0],boite:['Boîte imprimée',2,0],popcorn:['Portion de pop-corn',.6,60],ticket:['Accès au parc',12,0]},
 tpl:[['Jeu vidéo','La grande aventure',{licence:1,boite:1}],['Édition collector','Avec ses figurines',{licence:1,boite:2,plastique:2}],['Séance de film','Une place',{film:1}],['Figurine','À collectionner',{plastique:1,boite:1}],['Entrée du parc','Pour la journée',{ticket:1}],['Pop-corn','Sucré ou salé',{popcorn:1}]]}};
const ROLE={employe:['Employé',1800],securite:['Agent de sécurité',2000],manager:['Manager',2800],rh:['Responsable RH',3000],daf:['Directeur des affaires financières',5500]};
const ADS=[['Affiches',60,.2,3],['Réseaux sociaux',200,.35,5],['Radio',600,.5,7],['Télévision',1500,.8,10]];
// valeurs adaptées au jeu, en €
const FIRMS=[['La Friterie du Coin','resto',8e3],['Épicerie Morel','commerce',11e3],['Pizza Luigi','resto',16e3],['Supérette du Port','commerce',26e3],['Burger Express','resto',42e3],['Atelier Cobalt','mode',9e4],['Jeux Tortue','loisir',16e4],['Marché Delmas','commerce',3e5],['Studio Pixelo','tech',55e4],['Garage Rivière','auto',11e5],["Domino's",'resto',2e6],['Ubisoft','loisir',35e5],['Puma','mode',6e6],['Renault','auto',1e7],['Carrefour','commerce',14e6],['Adidas','mode',22e6],['Nintendo','loisir',35e6],['Mercedes','auto',5e7],['Starbucks','resto',7e7],['Nike','mode',8e7],['Sony','tech',1e8],['Disney','loisir',13e7],["McDonald's",'resto',15e7],['LVMH','mode',2e8],['Toyota','auto',22e7],['Samsung','tech',3e8],['Tesla','auto',42e7],['Apple','tech',7e8]];
const PRE='Camille,Yanis,Sarah,Lucas,Inès,Hugo,Léa,Karim,Emma,Noah,Fatou,Louis,Chloé,Adam,Manon,Mehdi,Jade,Théo,Awa,Paul,Zoé,Sofiane,Alice,Tom,Nadia,Victor,Lina,Omar,Julie,Maxime,Rose,Ibrahim'.split(','),NOM='Morel,Petit,Lenoir,Garnier,Benali,Roche,Fabre,Diallo,Marchand,Nguyen,Colin,Perrin,Traoré,Gauthier,Lopez,Robin,Haddad,Leroux,Meunier,Da Silva,Brun,Kone,Royer,Vidal,Picard,Renaud,Chevalier,Faure'.split(',');
const name=()=>pick(PRE)+' '+pick(NOM),TRAITS=['calme','drôle','direct','timide','ambitieux','chaleureux','exigeant','rêveur'],FLAWS=['aucun défaut connu','souvent en retard','supporte mal les critiques','un peu désordonné','bavard'];
const ROLES=Object.keys(ROLE);
let uid=()=>Math.random().toString(36).slice(2,9);
const item=(c,i)=>SECT[c.sector].items[i],icost=(c,i)=>R(item(c,i)[1]*100);
const pcost=(c,p)=>sum(Object.entries(p.rec),([i,q])=>icost(c,i)*q);
function nice(x){return x<1e3?R(x/5)*5:x<1e4?R(x/10)*10:x<1e6?R(x/100)*100:R(x/1e4)*1e4}
function refp(c,rec,menu){const S=SECT[c.sector],v=sum(Object.entries(rec),([i,q])=>q*(S.items[i][3]?S.items[i][3]*100:icost(c,i)*S.mk));return Math.max(1,nice(v*(menu?.9:1)))}
function addProduct(s,c,n,desc,rec,price,menu){const ref=refp(c,rec,menu);const p={id:uid(),n:String(n).slice(0,40),desc:String(desc||'').slice(0,120),rec,price:clamp(R(price||ref),1,1e9),ref,menu:!!menu,on:true,sold:0};p.old=p.price;c.prods.push(p);return p}
const cap=c=>R(3000*1.35**(c.lvl-1)*1.5**c.shelf);
const have=(c,i)=>sum(c.stock[i]||[],b=>b.q),units=c=>sum(Object.keys(c.stock),i=>have(c,i));
const can=(c,p)=>Math.min(...Object.entries(p.rec).map(([i,q])=>Math.floor(have(c,i)/q)));
const blocker=(c,p)=>Object.entries(p.rec).sort((a,b)=>have(c,a[0])/a[1]-have(c,b[0])/b[1])[0][0];
const stockVal=c=>sum(Object.keys(c.stock),i=>have(c,i)*icost(c,i))*c.scale;
function put(s,c,i,q){if(q<=0)return;const d=item(c,i)[2];(c.stock[i]??=[]).push({q,x:d?s.day+d:0})}
function take(c,i,q){const L=c.stock[i]||[];while(q>0&&L.length){const n=Math.min(q,L[0].q);L[0].q-=n;q-=n;if(!L[0].q)L.shift()}}
const here=(s,x)=>x.off<=0;
const team=(c,r)=>c.staff.filter(x=>x.role===r),present=(c,r)=>c.staff.some(x=>x.role===r&&x.off<=0)&&!c.strike;
function person(role,sal){const sk=rnd(.75,1.3);return{id:uid(),n:name(),age:int(19,58),role,sal:sal||R(ROLE[role][1]*(.72+.28*sk)*rnd(.93,1.1)/10)*10,skill:R(sk*100)/100,moral:int(62,78),fat:int(5,20),loy:int(40,75),trait:pick(TRAITS),flaw:pick(FLAWS),since:0,warn:0,off:0,fault:null,hist:[],chat:[],praise:-9}}
function newCo(n,sector,scale=1){return{id:uid(),n,sector,scale,lvl:1,shelf:0,pop:50,prods:[],stock:{},staff:[],hist:[],need:{},ads:[],fx:[],auto:true,strike:0,low:0,safe:0,slogan:'',color:'#ffd23f',desc:'',f:1,last:null,cands:{},cday:{},lastNew:-9}}
function newGame(n,sector,diff){const s={v:2,day:1,cash:{facile:2e6,normal:1e6,difficile:5e5,sable:1e15}[diff],debt:0,diff,cos:[],cur:0,firms:[],news:[],papers:[],logs:[],orders:[],events:[],days:[],deals:[],itv:-9,red:0,over:null,free:false,cool:{},todo:{},popday:{},sales:[],owner:n,freq:'frequent',sand:diff==='sable'};if(s.sand)s.free=true;
 const c=newCo(n,sector);c.mine0=true;s.cos.push(c);
 s.firms=FIRMS.map(([n,k,v],i)=>({id:'f'+i,n,sector:k,val:v*100,min:rnd(.92,1.12),trust:50,trait:pick(TRAITS),rep:name(),pop:int(40,75),mine:false,group:'',chat:[],tries:0,tday:0}));
 news(s,c,`${n} ouvre ses portes`,'Un nouveau visage arrive dans le quartier. Les habitants sont curieux de voir ce que ça donne.',0);return s}
function log(s,c,k,n,items,T,w=''){s.logs.push({d:s.day,t:c._t||480,c:c.id,cn:c.n,sc:c.scale,k,n,i:items,T,w})}
function trimLogs(s){const max=Math.max(150,Math.floor(3000/Math.max(1,s.cos.length))),cnt={};const o=[];for(let i=s.logs.length-1;i>=0;i--){const l=s.logs[i];if(l.d<s.day-30)break;cnt[l.c]=(cnt[l.c]||0)+1;if(cnt[l.c]<=max)o.push(l)}s.logs=o.reverse()}
// popularité : ±10 par jour au maximum
function popu(s,c,d){const u=s.popday[c.id]||0,e=clamp(u+d,-10,10)-u;s.popday[c.id]=u+e;c.pop=clamp(c.pop+e,0,100);return R(e*10)/10}
function news(s,c,t,x,d=0){const e=c?popu(s,c,d):0;s.news.unshift({d:s.day,c:c?.n||'Économie',t,x,e});s.news.length=Math.min(s.news.length,150);return e}
const pay=(s,c,x)=>{s.cash-=x;if(c)c._exp=(c._exp||0)+x};
// commandes
function cartTotal(c,cart){return sum(Object.entries(cart),([i,q])=>icost(c,i)*q)*c.scale}
function order(s,c,cart,express,by=''){const L=Object.entries(cart).map(([i,q])=>[i,Math.floor(q)]).filter(([i,q])=>q>0&&item(c,i));if(!L.length)return'Ton panier est vide.';
 cart=Object.fromEntries(L);const tot=cartTotal(c,cart),fee=express?R(tot*.15):0;if(tot+fee>s.cash)return'Pas assez d’argent en caisse.';
 const inc=sum(s.orders.filter(o=>o.c===c.id),o=>sum(Object.values(o.cart)));if(units(c)+inc+sum(L,x=>x[1])>cap(c))return'Pas assez de place dans ta réserve.';
 s.cash-=tot+fee;c._buy=(c._buy||0)+tot+fee;
 log(s,c,'o',by||'Fournisseur',L.map(([i,q])=>[item(c,i)[0],q,icost(c,i)]),-(tot+fee),express?'livraison express':'livraison demain');
 if(express)L.forEach(([i,q])=>put(s,c,i,q));else s.orders.push({c:c.id,d:s.day+1,cart,tot});s.todo.stock=1;return''}
// besoins par jour : observés, sinon estimés d'après les produits
function needs(c){const n={},on=c.prods.filter(p=>p.on);if(!on.length)return n;const cl=clients(c),per=cl*SECT[c.sector].basket/on.length;on.forEach(p=>Object.entries(p.rec).forEach(([i,q])=>n[i]=(n[i]||0)+per*q*.95));
 for(const i in n)if(c.need[i]!==undefined)n[i]=n[i]*.35+c.need[i]*.65;return n}
function advice(s,c,days=2.5){const n=needs(c),cart={};let tot=0;for(const i in n){const life=item(c,i)[2]||99,t=Math.min(days,Math.max(1.3,life-1));const inc=sum(s.orders.filter(o=>o.c===c.id),o=>o.cart[i]||0);const q=Math.ceil(n[i]*t-have(c,i)-inc);if(q>0){cart[i]=q;tot+=q}}
 const inc=sum(s.orders.filter(o=>o.c===c.id),o=>sum(Object.values(o.cart))),room=cap(c)-units(c)-inc;if(tot>room)for(const i in cart)cart[i]=Math.floor(cart[i]*Math.max(0,room)/tot);
 return cart}
function managerOrder(s,c){const m=team(c,'manager').find(x=>x.off<=0);if(!m||!c.auto||c.strike)return;let cart=advice(s,c);const t=cartTotal(c,cart),b=s.cash*.8;if(b<=0||!t)return;if(t>b)for(const i in cart)cart[i]=Math.floor(cart[i]*b/t);order(s,c,cart,false,'Manager '+m.n)}
const popF=p=>p<50?.3+.7*p/50:1+(p-50)/50;
const adF=c=>1+sum(c.ads,a=>a.b)+0,fxF=c=>c.fx.reduce((a,f)=>a*f.m,1);
function clients(c){const n=c.prods.filter(p=>p.on).length;return SECT[c.sector].base*c.f*1.35**(c.lvl-1)*popF(c.pop)*adF(c)*fxF(c)*Math.min(1,.55+.075*n)}
function capacity(c){const boost=present(c,'manager')?1.15:1;let x=c.mine0?15:0;x+=sum(team(c,'employe').filter(e=>e.off<=0),e=>40*e.skill*(.6+.4*Math.min(1,e.moral/60))*(1-e.fat/400))*boost;x*=SECT[c.sector].serve||1;return c.strike?x*.2:x}
const rent=c=>R(6000*1.3**(c.lvl-1)*c.f)*c.scale;
const wages=c=>R(sum(c.staff.filter(x=>!x.unpaid),x=>x.sal)*100/30)*c.scale;
const equip=c=>R(3e5*c.f*1.3**(c.lvl-1))*c.scale*(c.f>2?.3:1);
const avg=c=>c.hist.length?sum(c.hist)/c.hist.length:0;
const coVal=c=>R(Math.max(0,avg(c))*60*Math.min(1,c.hist.length/10)+stockVal(c)+equip(c));
const groupVal=s=>(s.sand?0:s.cash)-s.debt+sum(s.cos,coVal);
const loanMax=s=>Math.max(0,R(sum(s.cos,coVal)*.5)-s.debt);
const ranking=s=>[...s.firms.filter(f=>!f.mine).map(f=>({f,n:f.n,v:f.val,sector:f.sector})),{me:1,n:'Ton groupe',v:groupVal(s),sector:s.cos[0]?.sector||'resto'}].sort((a,b)=>b.v-a.v);
function buyProb(p){const r=p.price/p.ref;return r<=1?Math.min(1,.95+(1-r)*.15):clamp(.95-(r-1)*.95,.01,1)}
function runCo(s,c){
 for(const o of s.orders.filter(o=>o.c===c.id&&o.d<=s.day))Object.entries(o.cart).forEach(([i,q])=>put(s,c,i,q));s.orders=s.orders.filter(o=>!(o.c===c.id&&o.d<=s.day));
 let waste=0;for(const i in c.stock)c.stock[i]=c.stock[i].filter(b=>{if(b.x&&b.x<s.day){waste+=b.q*icost(c,i)*c.scale;return false}return b.q>0});c.waste=waste;
 const on=c.prods.filter(p=>p.on),N=R(clients(c)*s.meteo.m*rnd(.9,1.1)),C=R(capacity(c));let rev=0,cogs=0,ok=0;const lost={rupture:0,prix:0,attente:0,'aucun produit':0},need={};
 for(let k=0;k<N;k++){c._t=480+Math.floor(k/Math.max(1,N)*720);const who=name();
  if(!on.length){lost['aucun produit']++;log(s,c,'x',who,[],0,'aucun produit à vendre');continue}
  const S=SECT[c.sector];let n=Math.floor(S.basket),bought=[],why='';if(Math.random()<S.basket-n)n++;n=Math.max(1,n+(Math.random()<.2?1:0)-(Math.random()<.2?1:0));
  const wait=ok>=C,seen=new Map();for(let j=0;j<n;j++){const p=pick(on);seen.set(p,(seen.get(p)||0)+1)}
  for(const [p,q0] of seen){let q=q0;if(Math.random()>buyProb(p)){why||='prix trop haut : '+p.n;continue}
   if(wait){why='attente trop longue';continue}
   Object.entries(p.rec).forEach(([i,z])=>need[i]=(need[i]||0)+z*q);
   const a=can(c,p);if(a<q){q=a;if(!a){why='rupture : '+p.n;continue}}
   Object.entries(p.rec).forEach(([i,z])=>take(c,i,z*q));bought.push([p.n,q,p.price]);p.sold+=q*c.scale;cogs+=pcost(c,p)*q}
  if(bought.length){const T=sum(bought,b=>b[1]*b[2])*c.scale;rev+=T;ok++;log(s,c,'v',who,bought,T)}else{const key=why.startsWith('rupture')?'rupture':why.startsWith('prix')?'prix':'attente';lost[key]++;log(s,c,'x',who,[],0,why||'attente trop longue')}}
 for(const i in{...need,...c.need})c.need[i]=c.need[i]===undefined?(need[i]||0):c.need[i]*.4+(need[i]||0)*.6;
 c._t=1200;s.cash+=rev;managerOrder(s,c);
 const w=wages(c),l=rent(c);s.cash-=w+l;const ex=c._exp||0;
 const p=rev-cogs*c.scale-w-l-ex-waste;c.hist.push(p);if(c.hist.length>30)c.hist.shift();
 c.last={N,ok,lost,rev,cogs:cogs*c.scale,buy:c._buy||0,w,l,ex,waste,p};c._exp=c._buy=0;c.stockout=lost.rupture>N*.15;
 // satisfaction
 const bad=N?(lost.rupture+lost.attente+lost['aucun produit'])/N:0,pr=on.length?sum(on,p=>p.price/p.ref)/on.length:1;
 popu(s,c,(bad<.1?.6:bad>.4?-1.4:bad>.2?-.5:0)-clamp((pr-1.05)*2.5,-.5,1.5)+(50-c.pop)*.012);
 // équipe
 const load=C?Math.min(1.3,N/C):1,rh=present(c,'rh');
 for(const e of c.staff){e.since++;if(e.off>0){e.off--;if(!e.off)e.unpaid=false;e.fat=Math.max(0,e.fat-14)}else e.fat=clamp(e.fat+(load>.95?1.6:-1.2)-.3,0,100);
  const t=clamp(62+(e.sal/ROLE[e.role][1]-1)*110-e.fat*.25+(rh?6:0),0,95);e.moral=clamp(e.moral+(t-e.moral)*.05,0,100);e.loy=clamp(e.loy+(e.moral-50)*.01,0,100)}
 c.ads=c.ads.filter(a=>--a.left>0);c.fx=c.fx.filter(a=>--a.left>0);if(c.strike)c.strike--;if(c.safe)c.safe--;
 const m=c.staff.length?sum(c.staff,e=>e.moral)/c.staff.length:99;c.low=m<36?c.low+1:0}
function dailyNews(s,c){const ch=c.prods.filter(p=>p.price!==p.old);if(ch.length){const d=clamp(-sum(ch,p=>Math.log(p.price/p.old))*7,-6,6),p=ch[0];
  news(s,c,ch.length>1?`${c.n} revoit ${ch.length} prix`:`${p.n} passe de ${eur(p.old)} à ${eur(p.price)}`,d<0?'Les habitués grognent devant la nouvelle étiquette.':'Les clients apprécient le geste.',d);ch.forEach(p=>p.old=p.price)}}
const WEATHER=[['Soleil',1.05],['Ciel gris',1],['Ciel gris',1],['Pluie',.9],['Canicule',.95],['Grand beau temps',1.1]];
function endDay(s){if(s.over||s.events.length||!s.cos.length)return false;s.todo.open=1;s.meteo=(x=>({n:x[0],m:x[1]}))(pick(WEATHER));
 s.cos.forEach(c=>{dailyNews(s,c);runCo(s,c)});
 const it=R(s.debt*.0015*(s.cos.some(c=>present(c,'daf'))?.9:1));s.cash-=it;
 const T=k=>sum(s.cos,c=>c.last[k]);s.days.push({d:s.day,rev:T('rev'),buy:T('buy'),cogs:T('cogs'),w:T('w'),l:T('l'),ex:T('ex'),waste:T('waste'),it,p:T('p')-it,cash:s.cash,val:groupVal(s),n:sum(s.cos,c=>c.last.N*c.scale),ok:sum(s.cos,c=>c.last.ok*c.scale)});if(s.days.length>400)s.days.shift();
 trimLogs(s);s.firms.forEach(f=>{if(!f.mine){f.val=R(f.val*(1.0002+rnd(-.006,.006)));f.pop=clamp(f.pop+rnd(-1,1),15,95)}});
 s.deals=s.deals.filter(d=>d.until>s.day);
 if(s.sand)s.cash=1e15;s.day++;s.popday={};s.cos.forEach(c=>c._t=480);
 if(s.cash<0){s.red++;if(s.red>7)s.over='lose'}else s.red=0;
 if(!s.over&&!s.free&&s.firms.length&&ranking(s)[0].me)s.over='win';
 if(!s.over)rollEvents(s);return true}
function skip(s,n){let i=0;for(;i<n;i++){if(!endDay(s))break;if(s.over||s.events.length||s.cash<0){i++;break}if(s.cos.some(c=>c.stockout&&!(present(c,'manager')&&c.auto))){i++;break}}return i}
// ---- événements. Chaque choix = [texte, [[effet, valeur]...]]
function applyFx(s,c,L,e={}){for(const [k,v,w] of L||[]){const p=c?.staff.find(x=>x.id===e.p);
 if(k==='cash'){s.cash+=R(v*100*c.scale);if(v<0)c._exp=(c._exp||0)-R(v*100*c.scale)}
 else if(k==='pop')e.pop=(e.pop||0)+v;else if(k==='cl')c.fx.push({m:v,left:w});
 else if(k==='moral')c.staff.forEach(x=>x.moral=clamp(x.moral+v,0,100));
 else if(k==='pm'&&p)p.moral=clamp(p.moral+v,0,100);else if(k==='off'&&p){p.off=v;p.hist.push(`Jour ${s.day} : congé de ${v} jours`)}
 else if(k==='raise'&&p)setSal(s,c,p,R(p.sal*(1+v/100)),true);
 else if(k==='raiseAll')c.staff.forEach(x=>{x.sal=R(x.sal*(1+v/100));x.moral=clamp(x.moral+22,0,100)});
 else if(k==='quit'&&p&&Math.random()<v){c.staff=c.staff.filter(x=>x!==p);e.after=`${p.n} démissionne.`}
 else if(k==='warn'&&p)warn(s,c,p);
 else if(k==='fresh'){for(const i in c.stock)if(item(c,i)[2]&&item(c,i)[2]<30){c._exp=(c._exp||0)+have(c,i)*icost(c,i)*c.scale;delete c.stock[i]}}
 else if(k==='cancel'){s.orders=s.orders.filter(o=>{if(o.c!==c.id)return true;s.cash+=o.tot;c._buy=(c._buy||0)-o.tot;return false})}
 else if(k==='late')s.orders.forEach(o=>{if(o.c===c.id)o.d++});
 else if(k==='strike')c.strike=v;else if(k==='calm'){c.strike=0;c.low=0}
 else if(k==='safe')c.safe=v;
 else if(k==='deal')sign(s,e.prop);
 else if(k==='sell')sellCo(s,c,e.firm,e.price);
 else if(k==='trust'){const f=s.firms.find(f=>f.id===e.firm);if(f)f.trust=clamp(f.trust+v,0,100)}
 }}
function robbery(s,c){const g=present(c,'securite'),fail=g&&Math.random()<.5,L=Object.keys(c.stock).filter(i=>have(c,i)).map(i=>[item(c,i)[0],have(c,i),icost(c,i)]),v=stockVal(c);
 if(!fail){log(s,c,'t','Voleur',L,-v,g?'l’agent n’a pas pu l’arrêter':'aucune sécurité');c.stock={};c._exp=(c._exp||0)+v}else log(s,c,'t','Voleur',[],0,'arrêté par la sécurité');
 return{id:'vol',c:c.id,t:fail?'Un voleur arrêté !':'Un voleur a tout pris !',x:fail?`Ton agent de sécurité a attrapé le voleur. Rien n’a disparu.`:`Tout le stock de ${c.n} a disparu, soit ${eur(v)} de marchandise. ${g?'Ton agent n’a pas réussi à l’arrêter.':'Il n’y avait aucun agent de sécurité sur place.'}`,
 o:fail?[['Féliciter la sécurité en public',[['moral',5],['pop',2]]],['Porter plainte discrètement',[['pop',1]]]]:[['Porter plainte et prévenir la presse',[['pop',3]]],['Installer une alarme (300 €) : aucun vol pendant 15 jours',[['cash',-300],['safe',15]]],['Ne rien faire',[['pop',-1]]]]}}
const ev=(id,c,t,x,o,more={})=>({id,c:c.id,t,x,o,...more});
const EV=[
(s,c)=>s.day>3&&!c.safe&&units(c)>0&&robbery(s,c),
(s,c)=>s.day>3&&!c.safe&&units(c)>0&&robbery(s,c),
(s,c)=>c.prods.length&&ev('hyg',c,'Contrôle surprise','Un inspecteur visite tes locaux et note tout.',c.waste?[['Payer l’amende (250 €)',[['cash',-250],['pop',-1]]],['Contester et risquer l’article dans le journal',[['pop',-5]]]]:[['Afficher la bonne note en vitrine',[['pop',4]]],['Remercier et reprendre le travail',[['pop',2]]]]),
(s,c)=>['resto','commerce'].includes(c.sector)&&units(c)>0&&ev('frigo',c,'Panne de frigo','Les produits frais ne tiendront pas la journée.',[['Réparer en urgence (400 €)',[['cash',-400]]],['Jeter tous les produits frais',[['fresh',1]]]]),
(s,c)=>s.orders.some(o=>o.c===c.id)&&ev('livr',c,'Livraison en retard','Le camion du fournisseur est bloqué.',[['Attendre un jour de plus',[['late',1]]],['Annuler et être remboursé',[['cancel',1]]]]),
(s,c)=>c.prods.length&&ev('crit',c,'Un critique célèbre est à table','Des milliers de gens lisent ses avis.',[['Lui offrir le meilleur (80 €)',[['cash',-80],['pop',4]]],['Le traiter comme tout le monde',[['pop',c.pop>50?3:-3]]]]),
(s,c)=>ev('viral',c,'Une vidéo sur toi devient virale','Les gens arrivent de partout.',[['Accueillir tout le monde : + 50 % de clients, équipe fatiguée',[['cl',1.5,3],['moral',-4]]],['Limiter les entrées : + 20 % de clients',[['cl',1.2,3]]]]),
(s,c)=>c.last?.ok&&ev('plainte',c,`${name()} n’est pas content du tout`,'Un client raconte son mauvais achat devant tout le monde.',[['Rembourser et s’excuser (30 €)',[['cash',-30],['pop',2]]],['S’excuser seulement',[]],['Contester',[['pop',-3]]]]),
(s,c)=>staffEv(s,c,(p)=>ev('conge',c,`${p.n} demande 3 jours de congé`,`Poste : ${ROLE[p.role][0].toLowerCase()}. ${pick(['Son frère se marie.','Sa fatigue se voit.','Un voyage en famille est prévu.'])}`,[['Accepter',[['off',3],['pm',14]]],['Accorder un seul jour',[['off',1],['pm',2]]],['Refuser',[['pm',-16]]]],{p:p.id})),
(s,c)=>staffEv(s,c,(p)=>ev('augm',c,`${p.n} demande une augmentation`,`Salaire actuel : ${num(p.sal)} € par mois.`,[['Accorder 10 %',[['raise',10],['pm',8]]],['Accorder 5 %',[['raise',5]]],['Refuser',[['pm',-15],['quit',.15]]]],{p:p.id})),
(s,c)=>staffEv(s,c,(p)=>{const g=Math.random()<.2;p.fault={t:g?'a pris de l’argent dans la caisse':pick(['arrive une heure en retard pour la troisième fois','s’est disputé avec un client','a oublié de fermer la réserve']),g,d:s.day};return ev('faute',c,`${p.n} ${p.fault.t}`,g?'Les faits sont prouvés. C’est une faute grave.':'Toute l’équipe attend ta réaction.',[['Avertir',[['warn',1]]],['Laisser passer',[['moral',-3]]],...(team(c,'rh').some(x=>x.off<=0&&x!==p)?[['Envoyer au bureau du RH',[['bureau',1]]]]:[])],{p:p.id})}),
(s,c)=>c.staff.length>1&&ev('dispute',c,'Dispute dans l’équipe','Deux salariés ne se parlent plus.',[['Organiser un repas d’équipe (60 €)',[['cash',-60],['moral',7]]],['Leur demander de rester professionnels',[['moral',-3]]]]),
(s,c)=>!s.deals.some(d=>d.g==='treve'&&d.until>s.day)&&ev('prix',c,'Un concurrent casse ses prix','Certains de tes clients vont voir ailleurs.',[['Lancer une opération spéciale (150 €)',[['cash',-150],['pop',1]]],['Attendre que ça passe : − 20 % de clients pendant 4 jours',[['cl',.8,4]]]]),
(s,c)=>s.day>20&&ev('fisc',c,'Contrôle fiscal',present(c,'daf')?'Ton directeur financier a tout préparé.':'Il manque quelques papiers.',present(c,'daf')?[['Présenter les comptes : tout est en ordre',[['pop',1]]]]:[['Payer le redressement (350 €)',[['cash',-350]]],['Négocier longtemps (180 €, et ça se sait)',[['cash',-180],['pop',-3]]]]),
(s,c)=>{const f=near(s);const g=pick(['livraison','pub','produit']);const prop=dealFor(s,c,f,g);return ev('part',c,`${f.n} te propose un partenariat`,`${f.rep} propose : ${DEAL[g][0].toLowerCase()} pendant 30 jours, pour ${eur(prop.cost)}. Effet : + ${DEAL[g][1]} % de clients.`,[...(s.cash>=prop.cost?[['Signer',[['deal',1],['trust',8]]]]:[]),['Refuser poliment',[['trust',-1]]]],{firm:f.id,prop})},
(s,c)=>{if(s.day<20||s.cos.length<2)return;const f=pick(s.firms.filter(f=>!f.mine&&f.val>coVal(c)));if(!f)return;const price=R(coVal(c)*rnd(.95,1.25));return ev('rachat',c,`${f.n} veut racheter ${c.n}`,`${f.rep} propose ${eur(price)}. Ta société est estimée à ${eur(coVal(c))}.`,[['Vendre à ce prix',[['sell',1]]],['Refuser',[]]],{firm:f.id,price})}
];
function staffEv(s,c,f){const L=c.staff.filter(x=>x.off<=0&&x.since>1);return L.length&&f(pick(L))}
function near(s){const v=groupVal(s);return pick(s.firms.filter(f=>!f.mine).sort((a,b)=>Math.abs(Math.log(a.val/v))-Math.abs(Math.log(b.val/v))).slice(0,6))}
EV.push(
(s,c)=>staffEv(s,c,p=>ev('dprime',c,`${p.n} demande une prime`,`« J’ai donné le maximum ces derniers jours. » Moral : ${R(p.moral)} sur 100.`,[['Verser 80 €',[['cash',-80],['pm',12]]],['Promettre pour plus tard',[['pm',-4]]],['Refuser',[['pm',-11]]]],{p:p.id})),
(s,c)=>staffEv(s,c,p=>ev('malade',c,`${p.n} est malade`,'Impossible de venir travailler aujourd’hui.',[['Souhaiter un bon rétablissement : 2 jours de repos',[['off',2],['pm',8]]],['Demander de venir quand même',[['pm',-18],['pop',-1]]]],{p:p.id})),
(s,c)=>staffEv(s,c,p=>{const f=near(s);return ev('debauche',c,`${f.n} veut te prendre ${p.n}`,'Une offre d’embauche est arrivée, avec un meilleur salaire.',[['Augmenter de 8 % pour garder ton équipe',[['raise',8],['pm',8]]],['Laisser partir ou rester, sans rien offrir',[['quit',.5],['pm',-4]]]],{p:p.id})}),
(s,c)=>staffEv(s,c,p=>ev('materiel',c,'L’équipe veut du meilleur matériel',`${p.n} parle au nom de ses collègues.`,[['Acheter le matériel (180 €)',[['cash',-180],['moral',8]]],['Dire non',[['moral',-5]]]],{p:p.id})),
(s,c)=>staffEv(s,c,p=>ev('horaires',c,`${p.n} veut changer ses horaires`,'Pour aller chercher ses enfants à l’école.',[['Accepter',[['pm',11]]],['Accepter une semaine sur deux',[['pm',3]]],['Refuser',[['pm',-10]]]],{p:p.id})),
(s,c)=>c.staff.length>1&&!c.strike&&avgMoral(c)<68&&staffEv(s,c,p=>ev('preavis',c,`Menace de grève chez ${c.n}`,`${p.n} prévient : sans geste de ta part, l’équipe s’arrête. Moral moyen : ${R(avgMoral(c))} sur 100.`,[['Augmenter toute l’équipe de 4 %',[['raiseAll',4],['pop',1]]],[`Offrir une prime à chacun (${60*c.staff.length} €)`,[['cash',-60*c.staff.length],['moral',12]]],['Ne pas céder : grève de 2 jours',[['strike',2],['moral',-4],['pop',-3]]]],{p:p.id})),
(s,c)=>ev('rumeur',c,'Une rumeur circule sur toi','Un message très partagé dit que tes produits ne sont pas de bonne qualité.',[['Ouvrir tes portes aux curieux (70 €)',[['cash',-70],['pop',3]]],['Répondre avec humour',[['pop',Math.random()<.6?2:-3]]],['Ignorer',[['pop',-2]]]]),
(s,c)=>ev('star',c,`${name()}, une célébrité, entre chez ${c.n}`,'Tout le monde sort son téléphone.',[['Offrir le repas ou les achats (50 €)',[['cash',-50],['cl',1.35,3]]],['Demander une photo',[['cl',1.15,2]]]]),
(s,c)=>ev('fuite',c,'Fuite d’eau dans la boutique','Le sol est trempé et les clients glissent.',[['Appeler un plombier (150 €)',[['cash',-150]]],['Éponger soi-même : − 25 % de clients pendant 2 jours',[['cl',.75,2]]]]),
(s,c)=>ev('courant',c,'Coupure de courant','Tout le quartier est dans le noir.',[['Louer un générateur (110 €)',[['cash',-110],['pop',1]]],['Ouvrir à la bougie : − 30 % de clients aujourd’hui',[['cl',.7,2],['pop',1]]]]),
(s,c)=>ev('don',c,'Une association te demande de l’aide','Elle organise une fête pour les enfants du quartier.',[['Donner 90 €',[['cash',-90],['pop',4]]],['Refuser',[['pop',-1]]]]),
(s,c)=>s.day>3&&!c.safe&&units(c)>0&&ev('louche',c,'Quelqu’un rôde devant la réserve','Un voisin l’a vu regarder la serrure.',[['Changer les serrures (90 €) : aucun vol pendant 8 jours',[['cash',-90],['safe',8]]],['Ne rien faire',[]]]));
const EVG=EV.map((_,i)=>i<2||i===EV.length-1?'v':[8,9,10,11].includes(i)||i>=16&&i<=21?'s':'o'),FREQ={calme:.2,normal:.38,frequent:.58};
const avgMoral=c=>c.staff.length?sum(c.staff,e=>e.moral)/c.staff.length:99;
function strikeEv(s,c){s.cool['greve'+c.id]=s.day+5;c.strike=3;const rep=pick(c.staff);return ev('greve',c,`Grève chez ${c.n}`,`Le moral est au plus bas. ${rep.n} parle au nom de l’équipe.`,[['Augmenter tout le monde de 10 %',[['raiseAll',10],['calm',1],['pop',2]]],[`Verser une prime de 150 € à chacun (${150*c.staff.length} €)`,[['cash',-150*c.staff.length],['moral',22],['calm',1]]],['Refuser : la grève dure 3 jours',[['pop',-4]]]],{p:rep.id})}
function draw1(s,c,g){const L=EV.map((f,i)=>i).filter(i=>EVG[i]===g).sort(()=>Math.random()-.5);for(const i of L){const e=EV[i](s,c);if(e){if((s.cool[e.id+c.id]||0)>s.day)continue;s.cool[e.id+c.id]=s.day+(e.id==='vol'?6:3);return e}}}
// robbery() agit dès le tirage : vérifier le délai avant
function rollEvents(s){const f=FREQ[s.freq]||FREQ.frequent;for(const c of s.cos)if(c.low>=2&&!c.strike&&!(s.cool['greve'+c.id]>s.day))s.events.push(strikeEv(s,c));
 let p=Math.min(f*1.2,f+.02*(s.cos.length-1));for(let k=0;k<2&&s.events.length<2;k++,p*=.35)if(s.day>1&&Math.random()<p){const c=pick(s.cos);if(s.events.some(e=>e.c===c.id))continue;const x=Math.random();let g=x<.2?'v':x<.65?'s':'o';if(g==='v'&&(s.cool['vol'+c.id]||0)>s.day)g='s';const e=draw1(s,c,g)||draw1(s,c,'o');if(e)s.events.push(e)}
 if(!s.events.length&&s.day-s.itv>9&&!(s.cool.presse>s.day)&&!s.press&&Math.random()<.15&&s.day>4){const c=s.cos[0];s.cool.presse=s.day+8;s.events.push(ev('presse',c,'Une journaliste veut te parler','Une interview peut attirer des clients, ou en faire fuir.',[['Accepter l’interview',[['presse',1]]],['Refuser poliment',[]]]))}}
// bac à sable : provoquer un événement précis
const TRIG=[['vol','Un vol'],['greve','Une grève'],['conge','Un congé'],['augm','Une augmentation'],['faute','Une faute'],['crit','Un critique'],['viral','Une vidéo virale'],['frigo','Une panne'],['part','Un partenariat'],['presse','Une interview']];
function trigger(s,c,id){let e;if(id==='vol')e=units(c)&&robbery(s,c);else if(id==='greve')e=c.staff.length&&strikeEv(s,c);else if(id==='presse')e=!s.press&&ev('presse',c,'Une journaliste veut te parler','Une interview peut attirer des clients, ou en faire fuir.',[['Accepter l’interview',[['presse',1]]],['Refuser poliment',[]]]);
 else{const i={crit:5,viral:6,frigo:3,conge:8,augm:9,faute:10,part:14}[id];e=EV[i](s,c)}if(e)s.events.push(e);return!!e}
function resolve(s,n){const e=s.events[0];if(!e)return;const c=s.cos.find(c=>c.id===e.c)||s.cos[0],o=e.o[n];if(!o)return;s.events.shift();e.pop=0;applyFx(s,c,o[1],e);news(s,c,e.t,`${e.x} Réponse de la direction : « ${o[0].replace(/ \(.*?\)/,'').replace(/ :.*/,'')} ». ${e.after||''}`,e.pop);return{e,c,fx:o[1]}}
// ---- salariés
function cands(s,c,r){if(!c.cands[r]||c.cday[r]===undefined||s.day-c.cday[r]>=3){c.cands[r]=Array.from({length:4},()=>person(r));c.cday[r]=s.day}return c.cands[r]}
function hire(s,c,p){c.cands[p.role]=(c.cands[p.role]||[]).filter(x=>x.id!==p.id);p.hist.push(`Jour ${s.day} : embauche à ${num(p.sal)} €`);c.staff.push(p);s.todo.staff=1;news(s,c,`${c.n} recrute ${p.n}`,`Nouveau poste : ${ROLE[p.role][0].toLowerCase()}.`,.8)}
function setSal(s,c,p,v,quiet){v=clamp(R(v),1400,50000);const r=v/p.sal;if(Math.abs(r-1)<.001)return'';if(r<1){if(Math.random()>p.loy/100*.8){p.moral=clamp(p.moral-8,0,100);return`${p.n} refuse cette baisse de salaire.`}p.moral=clamp(p.moral-(1-r)*150,0,100)}else p.moral=clamp(p.moral+Math.min(20,(r-1)*150),0,100);
 p.hist.push(`Jour ${s.day} : salaire de ${num(p.sal)} € à ${num(v)} €`);p.sal=v;if(!quiet&&Math.abs(r-1)>.02)news(s,c,r>1?`Un salaire augmente chez ${c.n}`:`Un salaire baisse chez ${c.n}`,r>1?'L’équipe apprécie le geste.':'L’ambiance se tend dans les couloirs.',r>1?.6:-1.5);return''}
function warn(s,c,p){const fair=p.fault&&s.day-p.fault.d<15;p.warn++;p.hist.push(`Jour ${s.day} : avertissement${fair?'':' sans motif'}`);p.moral=clamp(p.moral-(fair?6:20),0,100);if(!fair){c.staff.forEach(x=>x!==p&&(x.moral=clamp(x.moral-4,0,100)));news(s,c,'Un avertissement jugé injuste',`Chez ${c.n}, l’équipe ne comprend pas la décision.`,-2)}else{news(s,c,`${c.n} rappelle les règles`,'Un salarié a reçu un avertissement après une faute.',.5);p.fault=null}}
function suspend(s,c,p,d){const fair=p.fault||p.warn>1;p.off=d;p.unpaid=true;p.hist.push(`Jour ${s.day} : mise à pied de ${d} jours`);p.moral=clamp(p.moral-(fair?10:28),0,100);if(!fair)c.staff.forEach(x=>x.moral=clamp(x.moral-5,0,100));news(s,c,`Mise à pied chez ${c.n}`,fair?'La sanction paraît logique à l’équipe.':'L’équipe trouve la sanction injuste.',fair?.3:-3);p.fault=null}
function fire(s,c,p){const g=p.fault?.g;if(!g)pay(s,c,p.sal*100*c.scale);c.staff=c.staff.filter(x=>x!==p);c.staff.forEach(x=>x.moral=clamp(x.moral-(g?1:7),0,100));news(s,c,`${c.n} se sépare de ${p.n}`,g?'La faute grave était prouvée.':'Un départ qui inquiète le reste de l’équipe.',g?0:-2.5)}
function praise(s,p){if(s.day-p.praise<5)return false;p.praise=s.day;p.moral=clamp(p.moral+5,0,100);return true}
function bonus(s,c,p,v){const x=R(v*100)*c.scale;if(x<=0||x>s.cash)return false;pay(s,c,x);p.moral=clamp(p.moral+clamp(v/p.sal*130,2,22),0,100);p.hist.push(`Jour ${s.day} : prime de ${num(v)} €`);news(s,c,`${c.n} récompense son équipe`,`${p.n} reçoit une prime.`,.6);return true}
function train(s,c,p){const x=30000*c.scale;if(x>s.cash||p.skill>=1.6)return false;pay(s,c,x);p.skill=R(Math.min(1.6,p.skill+.1)*100)/100;p.off=Math.max(p.off,1);p.moral=clamp(p.moral+6,0,100);p.hist.push(`Jour ${s.day} : formation`);news(s,c,`${c.n} forme son équipe`,`${p.n} part en formation.`,.4);return true}
function leave(s,c,p,d){p.off=clamp(d,1,10);p.moral=clamp(p.moral+12,0,100);p.hist.push(`Jour ${s.day} : congé de ${p.off} jours`)}
function promote(s,c,p){if(p.role!=='employe'||p.since<15)return false;p.role='manager';p.sal=Math.max(p.sal,2600);p.moral=clamp(p.moral+20,0,100);p.hist.push(`Jour ${s.day} : promotion au poste de manager`);news(s,c,`${p.n} devient manager`,`Une belle promotion chez ${c.n}.`,1.5);return true}
// ---- marque, local
function advert(s,c,k,msg){const A=ADS[k],x=R(A[1]*100)*c.scale;if(x>s.cash)return'Pas assez d’argent en caisse.';if(c.ads.some(a=>a.k===k))return'Cette campagne est déjà en cours.';pay(s,c,x);c.ads.push({k,b:A[2],left:A[3]});
 const risky=/gratuit|guéri|100\s?%|meilleure? (du|au) monde|garanti à vie/i.test(msg);if(risky&&Math.random()<.4)news(s,c,'Une publicité trompeuse fait scandale',`Le message de ${c.n} : « ${msg} ». Des clients crient au mensonge.`,-7);else news(s,c,`${c.n} fait sa publicité`,`${A[0]} : « ${msg} »`,1);return''}
const lvlCost=c=>R(5e5*1.6**(c.lvl-1)*c.f)*c.scale,shelfCost=c=>R(8e4*1.7**c.shelf)*c.scale;
function grow(s,c){const x=lvlCost(c);if(x>s.cash||c.lvl>=8)return false;s.cash-=x;c.lvl++;news(s,c,`${c.n} s’agrandit`,'Plus de place, plus de clients, et un loyer plus élevé.',2);return true}
function shelf(s,c){const x=shelfCost(c);if(x>s.cash||c.shelf>=8)return false;s.cash-=x;c.shelf++;return true}
// ---- entreprises
const DEAL={livraison:['Livraison commune',15],pub:['Publicité commune',20],produit:['Produit commun',25],treve:['Trêve sur les prix',0]};
function dealFor(s,c,f,g){return{k:'deal',g,firm:f.id,c:c.id,days:30,cost:g==='treve'?R(5000*c.scale):R(DEAL[g][1]*2200*(1.4-f.trust/125)*Math.sqrt(c.f*1.35**(c.lvl-1)))*c.scale}}
function sign(s,p){const f=s.firms.find(f=>f.id===p.firm),c=s.cos.find(c=>c.id===p.c);if(!f||!c)return'Accord impossible.';if(p.cost>s.cash)return'Pas assez d’argent en caisse.';if(s.deals.some(d=>d.firm===f.id&&d.c===c.id))return'Un accord est déjà en cours avec cette entreprise.';if(s.deals.filter(d=>d.c===c.id).length>=3)return'Trois partenariats en même temps, c’est le maximum.';
 pay(s,c,p.cost);s.deals.push({firm:f.id,fn:f.n,c:c.id,cn:c.n,g:p.g,until:s.day+p.days});if(DEAL[p.g][1])c.fx.push({m:1+DEAL[p.g][1]/100,left:p.days,deal:f.n});f.trust=clamp(f.trust+6,0,100);news(s,c,`${c.n} et ${f.n} s’associent`,`${DEAL[p.g][0]} pendant ${p.days} jours.`,2);return''}
const ask=f=>R(f.val*1.25),floor=f=>R(f.val*f.min*(1.14-f.trust/350));
function offer(s,f,price){if(price>s.cash)return{no:'Pas assez d’argent en caisse.'};if(f.tday===s.day&&f.tries>=3)return{no:`${f.rep} ne veut plus en parler aujourd’hui.`};if(f.tday!==s.day){f.tday=s.day;f.tries=0}f.tries++;
 if(price>=floor(f)){buyFirm(s,f,price);return{ok:true}}f.trust=clamp(f.trust-(price<f.val*.6?8:2),0,100);return{counter:R(Math.min(ask(f),floor(f)*rnd(1.03,1.12)))}}
function buyFirm(s,f,price){const S=SECT[f.sector],x=f.val/60/S.bp/100,c=newCo(f.n,f.sector,x>2?R(x):1);c.f=x>2?1:Math.max(.5,x);c.firm=f.id;c.pop=clamp(f.pop,40,70);S.tpl.slice(0,8).forEach(t=>addProduct(s,c,t[0],t[1],t[2]));
 const N=clients(c);for(let i=0;i<Math.max(1,Math.round(N/40/(S.serve||1)));i++)c.staff.push(person('employe'));if(f.val>=4e6)c.staff.push(person('manager'));if(Math.random()<.5&&f.val>2e6)c.staff.push(person('securite'));c.staff.forEach(p=>p.since=int(20,900));
 const n=needs(c);for(const i in n)put(s,c,i,Math.ceil(n[i]*Math.min(2.5,item(c,i)[2]||9)));c.hist=Array(10).fill(R(f.val/60));s.cash-=price;f.mine=true;s.cos.push(c);s.cur=s.cos.length-1;news(s,c,`${s.owner} rachète ${f.n}`,`Montant de l’opération : ${eur(price)}. Les salariés attendent de voir la suite.`,1);return c}
function buyers(s,c){const v=coVal(c);return s.firms.filter(f=>!f.mine&&f.val>v*.8&&f.id!==c.firm).sort(()=>Math.random()-.5).slice(0,int(1,3)).map(f=>({f:f.id,price:R(v*rnd(.8,1.12)),max:R(v*rnd(1,1.22)),t:0}))}
function sellCo(s,c,fid,price){if(s.cos.length<2)return'Tu dois garder au moins une entreprise.';const b=s.firms.find(f=>f.id===fid);if(!b)return'Acheteur introuvable.';s.cash+=price;const v=Math.max(coVal(c),1e5);let f=s.firms.find(f=>f.id===c.firm);if(f){f.mine=false;f.val=v;f.pop=c.pop}else{f={id:'n'+uid(),n:c.n,sector:c.sector,val:v,min:rnd(.95,1.15),trust:50,trait:pick(TRAITS),rep:name(),pop:c.pop,mine:false,chat:[],tries:0,tday:0};s.firms.push(f)}f.group=b.n;b.val+=R(price*.1);
 s.cos=s.cos.filter(x=>x!==c);s.orders=s.orders.filter(o=>o.c!==c.id);s.deals=s.deals.filter(o=>o.c!==c.id);s.events=s.events.filter(o=>o.c!==c.id);s.cur=0;news(s,null,`${b.n} reprend ${c.n}`,`${s.owner} vend l’entreprise pour ${eur(price)}.`);return''}
function borrow(s,x){x=Math.min(x,loanMax(s));if(x>0){s.debt+=x;s.cash+=x}}function repay(s,x){x=Math.min(x,s.debt,s.cash);if(x>0){s.debt-=x;s.cash-=x}}
if(typeof module!=='undefined')module.exports={trigger,rollEvents,SECT,FIRMS,ROLE,ROLES,newGame,newCo,addProduct,order,advice,endDay,skip,resolve,cands,hire,person,coVal,groupVal,offer,ask,floor,buyFirm,buyers,sellCo,robbery,setSal,fire,wages,clients,capacity,cartTotal,have,put,can,sum,eur,advert,grow,lvlCost,borrow,loanMax,runCo,news,refp,present,stockVal,team,dealFor,sign,ranking,avg};
