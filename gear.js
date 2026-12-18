import {number} from './bloc.js';

const gear={
 flat:['Bande plate vert pomme','Light','#aedb13','<path fill="currentColor" stroke="none" d="M5 19L39 6l5 13L10 32Z"/><path stroke="#688515" stroke-width="2" d="M10 28L42 16"/>'],
 loop:['Boucle longue bleue','5 kg','#399ed8','<ellipse cx="24" cy="19" rx="20" ry="8" transform="rotate(-25 24 19)"/>'],
 heavy:['Boucle longue verte','15 kg','#13a392','<ellipse cx="24" cy="19" rx="19" ry="8" stroke-width="6" transform="rotate(-25 24 19)"/>'],
 alien:['Alien bleu','5 doigts · résistance moyenne','#268de2',Array.from({length:5},(_,i)=>`<g transform="rotate(${i*72} 24 19)"><path d="M24 19V10"/><circle cx="24" cy="6" r="4"/></g>`).join('')],
 ring:['Anneau de compression bleu','25 kg','#23bcce','<ellipse cx="24" cy="19" rx="16" ry="13" stroke-width="8"/>']
};
const byStep={8:'flat',9:'flat',10:'flat',11:'loop',12:'loop',13:'loop',16:'alien',17:'ring',18:'flat',19:'flat'};
export const gearColor=n=>gear[byStep[n]]?.[2];
export function gearName(id){
 const g=gear[byStep[number(id)]];
 return g?g[0]+' · '+g[1]:'';
}
function row(key){
 const [name,detail,color,icon]=gear[key];
 return `<div class="gear-row"><svg viewBox="0 0 48 38" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="3.5" style="color:${color}">${icon}</svg><div><strong>${name}</strong><small>${detail}</small></div></div>`;
}
export function equipmentFor(id){
 const n=number(id),key=byStep[n];
 if(!key)return '';
 const alternative=n===9?'Ou boucle longue bleue · 5 kg':[12,13].includes(n)?'Option · boucle longue verte de 15 kg si l’effort reste léger':'';
 return `<div class="gear-card">${row(key)}${alternative?'<small>'+alternative+'</small>':''}</div>`;
}
export function preparation(circuit){
 const steps=circuit.items.map(i=>number(i.exerciseId));
 const keys=new Set(steps.map(n=>byStep[n]).filter(Boolean));
 if(!keys.size)return '';
 const extra=steps.some(n=>n===12||n===13);
 return `<section class="gear-card kit"><strong>Matériel à préparer</strong>${Array.from(keys,row).join('')}${extra?'<small>Facultatif pour les flexions des coudes et le développé</small>'+row('heavy'):''}</section>`;
}
