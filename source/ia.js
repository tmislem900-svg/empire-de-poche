// IA gratuite dans le navigateur (LFM2.5 1.2B, Liquid AI). Rien n'est envoyé à un serveur : le modèle est téléchargé une fois.
const IA={state:'off',pct:0,w:null,id:0,wait:{},slow:0,on:()=>{},why:''};
{const FLAG='empire-ia-charge',WORK=`import{pipeline,env}from'https://cdn.jsdelivr.net/npm/@huggingface/transformers@4.3.2/dist/transformers.min.js';let g;const F={};
onmessage=async({data:d})=>{try{if(d.load){g=await pipeline('text-generation','LiquidAI/LFM2.5-1.2B-Instruct-ONNX',{device:'webgpu',dtype:d.dtype,progress_callback:p=>{if(p.status==='progress'&&p.total){F[p.file]=[p.loaded,p.total];let a=0,b=0;for(const k in F){a+=F[k][0];b+=F[k][1]}postMessage({pct:Math.min(99,Math.floor(a/Math.max(b,7.4e8)*100))})}}});await g([{role:'user',content:'Bonjour'}],{max_new_tokens:1});postMessage({ready:1})}
else{const o=await g(d.m,{max_new_tokens:d.n,do_sample:true,temperature:.5,top_p:.9,repetition_penalty:1.08});postMessage({id:d.id,t:o[0].generated_text.at(-1).content})}}catch(e){postMessage({id:d.id,err:String(e&&e.message||e)})}}`;
const set=(st,why='')=>{IA.state=st;IA.why=why;IA.on()};
IA.possible=async()=>{try{if(!navigator.gpu||!window.Worker)return'';const a=await navigator.gpu.requestAdapter();if(!a||(navigator.deviceMemory||8)<4||a.limits.maxBufferSize<2.6e8)return'';return a.features.has('shader-f16')?'q4f16':'q4'}catch(e){return''}};
IA.start=async force=>{if(IA.state==='load'||IA.state==='ready')return;const dtype=await IA.possible();if(!dtype)return set('no','Cet appareil ne peut pas faire tourner l’IA dans le navigateur.');
 let crash=false;try{crash=!!localStorage.getItem(FLAG)}catch(e){}if(crash&&!force)return set('off','Le dernier chargement a été interrompu.');
 const n=navigator.connection;if(!force&&n&&(n.saveData||n.type==='cellular'))return set('off','Tu es en données mobiles : lance le téléchargement toi-même.');
 try{localStorage.setItem(FLAG,'1')}catch(e){}IA.pct=0;set('load');
 const end=()=>{try{localStorage.removeItem(FLAG)}catch(e){}};
 try{IA.w=new Worker(URL.createObjectURL(new Blob([WORK],{type:'text/javascript'})),{type:'module'})}catch(e){end();return set('no','Ce navigateur bloque l’IA locale.')}
 IA.w.onerror=()=>{end();IA.w=null;set('off','Le téléchargement de l’IA a échoué.')};
 IA.w.onmessage=({data:d})=>{if(d.pct!==undefined){if(d.pct!==IA.pct){IA.pct=d.pct;IA.on()}}else if(d.ready){end();set('ready')}else if(d.id===undefined&&d.err){end();IA.w.terminate();IA.w=null;set('off','Le téléchargement de l’IA a échoué.')}else if(IA.wait[d.id]){IA.wait[d.id](d.err?null:d.t);delete IA.wait[d.id]}};IA.w.postMessage({load:1,dtype})};
// le jeu décide, l'IA met en mots. Un nombre inconnu dans la réponse la fait rejeter.
IA.say=(sys,msgs,n=80)=>IA.state!=='ready'?Promise.resolve(null):new Promise(r=>{const id=++IA.id,t=setTimeout(()=>{delete IA.wait[id];if(++IA.slow>1&&IA.w){IA.w.terminate();IA.w=null;set('no','Cet appareil est trop lent pour cette IA.')}r(null)},60000);IA.wait[id]=x=>{clearTimeout(t);if(x)IA.slow=0;r(x?IA.clean(x):null)};IA.w.postMessage({id,m:[{role:'system',content:sys},...msgs],n})});
IA.clean=x=>{x=String(x).replace(/<think>[\s\S]*?<\/think>/g,'').replace(/[*_#`]+/g,'').replace(/[\u2600-\u27BF\u{1F000}-\u{1FAFF}]\uFE0F?/gu,'').replace(/^\s*(réponse|patron|joueur)[^:\n]{0,24}:\s*/i,'').replace(/\n{2,}/g,'\n').trim().replace(/^[«"“]\s*([\s\S]*?)\s*[»"”]$/,'$1');if(!/[.!?…]$/.test(x)){const k=Math.max(x.lastIndexOf('.'),x.lastIndexOf('!'),x.lastIndexOf('?'));x=k>20?x.slice(0,k+1):x+'.'}return x.length>3?x:null};
const nums=t=>(String(t).replace(/(\d)[\s\u00a0\u202f.](?=\d{3}\b)/g,'$1').match(/\d+(?:,\d+)?/g)||[]).map(x=>x.replace(/,0+$/,''));
IA.safe=(x,...ok)=>{if(!x)return false;const k=new Set(ok.flatMap(nums));return nums(x).every(n=>k.has(n))}}
