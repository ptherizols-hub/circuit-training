export const sections=['Mobilité articulaire','Activation musculaire','Doigts, poignets et avant-bras','Échauffement sur le mur'];
export const number=id=>id==='ex-band-pullapart'?9:/^shared-bloc-(0[1-9]|1\d|2[0-3])$/.test(id)?Number(id.slice(-2)):0;
export const guided=c=>c.items.some(i=>i.exerciseId.startsWith('shared-bloc-'));
export function section(id){
 const n=number(id);
 return n?sections[n<=7?0:n<=13?1:n<=19?2:3]:'';
}
export const pace=id=>{const n=number(id);return !n?3:n<=7?1.2:n<=13?4:n===15?6:2.25};
export function stages(id,value){
 const n=number(id);
 const turns=['Sens horaire','Sens inverse'];
 const hands=['Main droite','Main gauche'];
 const labels= n===1?['Vers l’avant','Vers l’arrière']:
 [4,5,14].includes(n)?turns:n===6?['Jambe droite','Jambe gauche']:
 n===7?['Pied droit','Pied gauche'].flatMap(x=>turns.map(y=>x+' · '+y)):
 n>=16&&n<=19?hands:[n===3?'Alterner droite et gauche':n===2?'Alterner le bras du dessus':n===15?'Cycles des deux mains':n===10?'Allers-retours':'Deux côtés ensemble'];
 return labels.map((label,i)=>({label,count:Math.floor(value/labels.length)+(i<value%labels.length?1:0)})).filter(x=>x.count);
}
export function guide(ex){
 if(ex.id==='ex-band-pullapart')return {...ex,name:'Écarté horizontal avec élastique',startPosition:'Matériel — bande plate ou boucle 5 kg',execution:'Bras presque tendus à hauteur des épaules, écarter les mains en rapprochant les omoplates. Revenir lentement, épaules basses.'};
 return ex;
}
