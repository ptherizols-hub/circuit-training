import { estimateSeconds, clampInt } from './circuit.js';
export const DEFAULT_CRITERIA={minutes:15,goal:'full',difficulty:2,equipment:['bodyweight'],limitWrist:false,limitKnee:false,limitBack:false};
export function bounds(e){const v=e.value;return {min:clampInt(e.minValue,1,v,Math.max(1,Math.floor(v*.5))),max:clampInt(e.maxValue,v,10000,Math.min(10000,Math.ceil(v*1.5)))};}
export function eligibleExercises(exercises,c){return exercises.filter(e=>!e.id?.startsWith('shared-bloc-')&&!e.archived && [1,2].includes(e.difficulty) && e.difficulty<=c.difficulty && (e.equipment==='bodyweight'||c.equipment.includes(e.equipment)) && (!c.limitWrist||e.wrist==='low') && (!c.limitKnee||e.knee==='low') && (!c.limitBack||e.back==='low') && ['time','reps'].includes(e.mode) && Number.isInteger(e.value)&&e.value>0 && Array.isArray(e.categories) && (c.goal==='full'?e.categories.some(x=>['core','upper','lower','full'].includes(x)):e.categories.includes(c.goal)));}
const group=e=>['upper','lower','core','full','mobility'].find(x=>e.categories.includes(x))||'other';
const family=e=>{const n=e.name.toLowerCase();return ['pull-up|chin-up','squat','glute bridge','calf raise','crunch','plank','row','push-up'].find(p=>new RegExp(p).test(n))||e.id;};
export function roundPriority(rounds){return ({3:0,2:1,4:1,5:2,1:3})[rounds]??4;}
export function generateCircuit(exercises,c,settings={},random=Math.random){
 const pool=eligibleExercises(exercises,c); if(pool.length<2)throw Error(`Seulement ${pool.length} exercice(s) compatible(s). Il en faut au moins 2 : modifie les critères ou enrichis la bibliothèque.`);
 if(c.goal==='full' && !['upper','lower','core'].every(g=>pool.some(e=>group(e)===g)))throw Error('Full body : il manque des exercices compatibles pour le haut, le bas du corps ou le core. Modifie les critères.');
 const target=c.minutes*60, base={preparation:clampInt(settings.preparation,0,3600,5),restExercise:clampInt(settings.restExercise,0,3600,10),restRound:clampInt(settings.restRound,0,3600,60)};let best=null,score=Infinity;
 for(let trial=0;trial<100;trial++){
  const minimum=c.goal==='full'?3:2, n=minimum+Math.floor(random()*(Math.min(8,pool.length)-minimum+1)), chosen=[];
  const add=arr=>{const candidates=arr.filter(e=>!chosen.includes(e));if(!candidates.length)return;const ranked=candidates.map(e=>({e,s:random()-(chosen.some(x=>family(x)===family(e))?1:0)+(e.favorite?.10:0)})).sort((a,b)=>b.s-a.s);chosen.push(ranked[0].e);};
  if(c.goal==='full')for(const g of ['upper','lower','core'])add(pool.filter(e=>group(e)===g));while(chosen.length<n)add(pool);
  for(let rounds=1;rounds<=5;rounds++){
   const items=chosen.map(e=>({exerciseId:e.id,mode:e.mode,value:e.value}));const candidate={...base,rounds,items};
   // Ajuste chaque valeur indépendamment, par seconde ou répétition, sans dépasser ses bornes.
   for(let step=0;step<1000;step++){
    const delta=target-estimateSeconds(candidate), dir=Math.sign(delta);if(!dir)break;
    const choices=items.map((item,i)=>{const e=chosen[i],b=bounds(e),next=item.value+dir,unit=rounds*(item.mode==='time'?1:3);return {i,next,ok:next>=b.min&&next<=b.max&&Math.abs(delta-dir*unit)<Math.abs(delta),cost:Math.abs(next-e.value)/e.value+random()*.03};}).filter(x=>x.ok).sort((a,b)=>a.cost-b.cost);
    if(!choices.length)break;items[choices[0].i].value=choices[0].next;
   }
   const error=Math.abs(estimateSeconds(candidate)-target), deviation=items.reduce((s,x,i)=>s+Math.abs(x.value-chosen[i].value)/chosen[i].value,0)/n;
   const within=error<=target*.05;
   const s=(within?roundPriority(rounds)*1000:10000+error*10+roundPriority(rounds)*3)+error*.5+deviation*20+(chosen.length-new Set(chosen.map(family)).size)*12+random()*8;
   if(s<score){score=s;best=candidate;}
  }
 }
 if(!best)throw Error('Aucun circuit compatible.');
 const error=Math.abs(estimateSeconds(best)-target);if(error>Math.max(60,target*.15))throw Error(`Durée cible impossible avec ces critères. Meilleure estimation : ${Math.round(estimateSeconds(best)/60)} min. Modifie la durée ou les récupérations.`);
 return best;
}
