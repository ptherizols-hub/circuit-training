import {exercise,circuit,parseTransfer} from './transfer.js';

// Read-only shared catalogue. Stable IDs are required; backups are never accepted.
const key=x=>x.name.trim().toLowerCase();
const stable=x=>typeof x==='string'&&x.trim().length>0&&x.length<=160;
function rows(value,label){
  if(!Array.isArray(value)||value.length>1000||value.some(x=>!x||!stable(x.id))||new Set(value.map(x=>x.id)).size!==value.length)throw Error('Catalogue invalide : '+label);
  return value;
}
// Only fields supported by this version are accepted from the public feed.
const pick=(row,fields)=>Object.fromEntries(fields.filter(k=>Object.hasOwn(row,k)).map(k=>[k,row[k]]));
const exFields=['id','name','categories','equipment','mode','value','difficulty','wrist','knee','back','minValue','maxValue','instructions','description','startPosition','execution','precautions','counting','illustration'];
const circuitFields=['id','name','rounds','preparation','restExercise','restRound'];
export function validateCatalog(raw){
  if(!raw||raw.version!==1||raw.type!=='shared-library')throw Error('Format du catalogue non pris en charge');
  const exercises=rows(raw.exercises,'exercices').map(e=>exercise(pick(e,exFields)));
  if(new Set(exercises.map(key)).size!==exercises.length)throw Error('Noms d’exercices en double dans le catalogue');
  const ids=new Set(exercises.map(e=>e.id));
  const circuits=rows(raw.circuits,'circuits').map(c=>circuit({...pick(c,circuitFields),items:Array.isArray(c.items)?c.items.map(i=>i&&typeof i==='object'?pick(i,['id','exerciseId','mode','value']):i):c.items},ids));
  if(new Set(circuits.map(key)).size!==circuits.length)throw Error('Noms de circuits en double dans le catalogue');
  return {exercises,circuits};
}
export function availableCatalog(catalog,state){
  const exIds=new Set(state.exercises.map(x=>x.id)),exNames=new Set(state.exercises.map(key));
  const cIds=new Set(state.circuits.map(x=>x.id)),cNames=new Set(state.circuits.map(key));
  return {exercises:catalog.exercises.filter(x=>!exIds.has(x.id)&&!exNames.has(key(x))),circuits:catalog.circuits.filter(x=>!cIds.has(x.id)&&!cNames.has(key(x)))};
}
export function planSharedImport(catalog,state,selection){
  const available=availableCatalog(catalog,state);
  const circuits=available.circuits.filter(c=>selection.circuits.includes(c.id));
  const wanted=new Set(available.exercises.filter(e=>selection.exercises.includes(e.id)).map(e=>e.id));
  for(const c of circuits)for(const item of c.items)wanted.add(item.exerciseId);
  const localById=new Map(state.exercises.map(e=>[e.id,e]));
  const localByName=new Map(state.exercises.map(e=>[key(e),e]));
  const mapped=new Map(),additions=[];
  for(const e of catalog.exercises){
    if(!wanted.has(e.id))continue;
    const local=localById.get(e.id)||localByName.get(key(e));
    if(local)mapped.set(e.id,local.id);
    else{mapped.set(e.id,e.id);additions.push({...e,favorite:false,archived:false});}
  }
  const rewritten=circuits.map(c=>({...c,favorite:false,items:c.items.map(i=>({...i,exerciseId:mapped.get(i.exerciseId)}))}));
  const plan=parseTransfer({version:1,type:'circuits',exercises:additions,circuits:rewritten},state);
  if(plan.restore)throw Error('Restauration interdite depuis le catalogue');
  return plan;
}
export async function fetchCatalog(fetcher=globalThis.fetch){
  const controller=new AbortController();
  const timeout=setTimeout(()=>controller.abort(),10000);
  try{
    const response=await fetcher('./shared/catalog.json',{cache:'no-store',credentials:'omit',signal:controller.signal});
    if(!response.ok)throw Error('Catalogue indisponible (HTTP '+response.status+')');
    const size=Number(response.headers.get('content-length'));
    if(size>20*1024*1024)throw Error('Catalogue trop volumineux');
    const body=await response.text();
    if(body.length>20*1024*1024)throw Error('Catalogue trop volumineux');
    return validateCatalog(JSON.parse(body));
  }finally{clearTimeout(timeout);}
}
