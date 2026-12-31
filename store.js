// The list comes from systems.json on the website. Changes are kept in this browser only and are not sent to a server.
// Data file: {name, desks: {A5: [title, text]}, systems: [{key, no, who, seat, ...}]}
const KEY='office-systems',text=v=>typeof v=='string'||typeof v=='number'?String(v):'';
const FIELDS=['who','team','id','brand','ram','gpu','disk','soft','req','note','check','st','seat'];

export function clean(file){
 if(!file||typeof file!='object'||!Array.isArray(file.systems))throw new Error('not a data file');
 const systems={},desks={};
 file.systems.forEach((s,i)=>{if(!s||typeof s!='object')return;let k=/^[\w-]{1,64}$/.test(s.key)?s.key:'s'+(i+1);while(Object.hasOwn(systems,k))k+='x';
  systems[k]={no:Number.isFinite(Number(s.no))?Number(s.no):i+1,...Object.fromEntries(FIELDS.map(f=>[f,text(s[f])]))}});
 for(const[k,v]of Object.entries(file.desks||{}))if(/^[A-E][1-8]$/.test(k)&&Array.isArray(v))desks[k]=[text(v[0]),text(v[1])];
 return{name:text(file.name),desks,systems}}

const empty=()=>({name:'',desks:{},systems:{}});
export function load(){try{const d=JSON.parse(localStorage.getItem(KEY));return d?.systems?{...empty(),...d}:empty()}catch{return empty()}}
const put=d=>localStorage.setItem(KEY,JSON.stringify(d)),save=d=>put({...d,own:true});
export const replace=file=>{save(clean(file));tell()};
// own = this browser has its own changes or its own file, so the website list must not overwrite it
export const isOwn=()=>{const d=load();return d.own??Object.keys(d.systems).length>0};
export async function site(force){if(!force&&isOwn())return;const r=await fetch('./systems.json',{cache:'no-cache'});if(!r.ok)throw new Error('no list');const d=clean(await r.json());if(!force&&isOwn())return;put({...d,own:false});tell()}
export const toFile=()=>{const d=load();return{name:d.name,desks:d.desks,systems:Object.entries(d.systems).map(([key,s])=>({key,...s})).sort((a,b)=>a.no-b.no)}};

const watchers=new Set(),tell=()=>watchers.forEach(f=>f());
addEventListener('storage',x=>{if(x.key==KEY||x.key===null)tell()});
const id=p=>p.split('/').pop();
export const db={
 doc:p=>({id:id(p),
  async set(v){const d=load();d.systems[id(p)]=v;save(d)},
  async update(v){const d=load();if(!d.systems[id(p)])throw new Error('missing');Object.assign(d.systems[id(p)],v);save(d)},
  async delete(){const d=load();delete d.systems[id(p)];save(d)}}),
 collection:p=>({doc:()=>db.doc(p+'/s'+crypto.getRandomValues(new Uint32Array(2)).join('')),
  onSnapshot(f){const run=()=>f(Object.entries(load().systems).map(([k,s])=>({id:k,data:()=>s})));watchers.add(run);run()}})};
