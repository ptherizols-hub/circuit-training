import {gearColor} from './gear.js';
// Fixed geometry only. No user-supplied SVG is injected.
const ink='#193447',skin='#c17c55',shirt='#12736f',band='GEAR_COLOR',accent='#da5018';
const path=(d,c=ink,w=3,attr='')=>`<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" ${attr}/>`;
const dot=(x,y,r,c=skin,ry=r)=>`<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${ry}" fill="${c}"/>`;
const group=(s,t)=>`<g transform="${t}">${s}</g>`;
const arrow=d=>path(d,accent,3.3,'marker-end="url(#tip)"');
const ring=(x,y,r)=>arrow(`M${x-r} ${y}a${r} ${r} 0 1 1 6 ${r*.77}`);
const limb=(x,y,u,v,a,b,c=skin)=>path(`M${x} ${y}L${u} ${v}`,c,14)+path(`M${u} ${v}L${a} ${b}`,c,11)+dot(a,b,6.6,c);
const mirror=s=>s+group(s,'scale(-1 1)');
const head=path('M0 39V54',skin,13)+dot(0,29,13,skin,16)+path('M-11 27Q-10 8 10 21',ink,7);
const body=head+`<path fill="${shirt}" d="M-25 55Q0 42 25 55L18 112H-18Z"/>`;
const legs=mirror(path('M10 111L16 149 20 191',ink,16)+path('M18 194h13',ink,8));
const flat=(x,y)=>path(`M-${x} ${y}H${x}`,band,6);
const loop=(x,y)=>path(`M-${x} ${y}H${x}Q0 ${y+13} -${x} ${y}Z`,band,3);
const side=head+dot(12,31,4)+dot(8,27,1.8,ink)+path('M0 60L-3 109',shirt,34)+path('M-3 110L3 151 -2 193h16',ink,15);
function pose(n,b){
 let s=legs+body;
 const arms=(...a)=>mirror(limb(21,59,...a));
 switch(n){
 case 1:return s+arms(...(b?[43,29,54,-7]:[32,93,35,131]))+mirror(arrow(b?'M65 6Q111 71 50 124':'M52 125Q115 61 62 3'));
 case 2:return s+(b?limb(-21,59,3,68,38,72)+limb(21,59,-3,57,-38,55)+mirror(arrow('M68 81H42')):arms(54,59,90,59)+mirror(arrow('M86 78Q67 91 40 77')));
 case 3:return legs+group(body+limb(-19,59,-9,83,27,69)+limb(18,59,39,81,18,70)+dot(12,31,4)+arrow('M-52 78Q0 134 52 78'),b?'scale(-1 1)':'');
 case 4:return legs+group(body+arms(42,86,20,104),'translate('+(b?8:-8)+' 0)')+group(ring(0,0,45),'translate(0 110) scale('+(b?-1:1)+' .45)');
 case 5:return mirror(path('M9 112L'+(b?'5':'15')+' 150 10 190',ink,17)+path('M10 193h10',ink,8))+group(body,'translate(0 11) scale(1 .92)')+arms(29,102,12,146)+group(ring(0,0,33),'translate(0 150) scale('+(b?-1:1)+' .6)');
 case 6:return side+limb(0,59,-23,84,0,103)+path(b?'M4 110L-36 139 -69 160h12':'M4 110L39 132 72 149h12',shirt,15)+arrow(b?'M61 164Q0 202 -59 171':'M-61 164Q0 202 59 164');
 case 7:return path('M-25 20L-28 99 -30 172h21',ink,21)+path('M21 20L32 80 27 134',shirt,20)+group(path('M27 133l12 20 24 3',skin,14),'rotate('+(b?21:-21)+' 27 134)')+group(ring(0,0,41),'translate(38 146) scale('+(b?-1:1)+' 1)');
 case 8:return s+arms(23,94,b?62:9,86)+flat(b?62:9,86)+mirror(arrow(b?'M61 71H36':'M30 74H58'));
 case 9:return s+arms(b?56:23,60,b?91:24,61)+flat(b?91:24,61)+mirror(arrow(b?'M83 78H46':'M33 78H72'));
 case 10:return side+limb(0,59,b?-31:35,b?74:77,b?-63:69,b?89:94)+path(b?'M-71 84l16 10':'M61 89l16 10',band,7)+arrow(b?'M-73 71C-100 -36 100 -36 76 72':'M76 72C100 -36 -100 -36 -73 71');
 case 11:return legs+loop(b?63:39,b?37:-8)+body+arms(b?62:31,b?71:25,b?63:39,b?37:-8)+mirror(arrow(b?'M80 66L60 9':'M55 1L77 61'));
 case 12:return s+arms(26,94,37,b?62:132)+path('M-37 '+(b?62:132)+'L-23 199H23L37 '+(b?62:132)+'Q0 '+(b?85:150)+' -37 '+(b?62:132)+'Z',band,3)+mirror(arrow(b?'M51 64Q81 92 50 129':'M51 129Q81 92 50 64'));
 case 13:return group(side+limb(0,60,b?36:-8,b?60:92,b?74:23,60)+path(b?'M-19 60L74 57 74 64 -19 68Z':'M-19 60L23 57 23 64 -19 68Z',band,3)+arrow(b?'M72 41H31':'M29 41H73'),'translate(-19 0)');
 case 14:return mirror(path('M48 174V99',skin,22)+group(dot(48,77,16,skin,27)+path('M38 81l-10 -13',skin,9),'rotate('+(b?-28:28)+' 48 98)')+group(ring(0,0,39),'translate(47 77) scale('+(b?-1:1)+' 1)'));
 case 15:return tendon(b);
 case 16:return fingers(b);
 case 17:return path('M-6 193V145',skin,44)+dot(-6,116,48,skin,58)+path(b?'M-29 98a30 18 0 1 0 60 0a30 18 0 1 0 -60 0':'M-29 98a30 34 0 1 0 60 0a30 34 0 1 0 -60 0',band,15)+[-24,-8,8,24].map(x=>path('M'+x+' '+(b?66:49)+'v'+(b?17:18),skin,13)).join('')+path(b?'M-46 121L8 119':'M-46 135L8 137',skin,18)+arrow('M0 10V36')+arrow('M0 184V152');
 default:return wrist(n,b);
 }
}
function tendon(b){
 return path('M-22 187L-22 112 -14 87',skin,30)+path(b===0?'M-14 91L-14 51 -14 18':b===1?'M-14 91L-14 49 15 49 15 73':'M-14 91L16 98 9 123 -6 115',skin,17)+path('M-24 124L-3 100',skin,13)+arrow(b===0?'M6 17Q48 27 40 68':b===1?'M40 53Q55 98 32 107':'M33 102Q50 55 8 27');
}
function fingers(b){
 const tips=b?[[-75,87],[-44,33],[-6,15],[31,29],[64,59]]:[[-52,96],[-23,42],[-6,27],[11,39],[28,59]];
 return path('M0 183V135',skin,40)+dot(-3,116,39,skin,46)+tips.map(([x,y],i)=>path('M'+(-34+16*i)+' 107L'+x+' '+y,skin,13)).join('')+tips.map(([x,y])=>path('M-3 89L'+x+' '+y,band,5)).join('')+tips.map(([x,y])=>`<circle cx="${x}" cy="${y}" r="8" fill="${skin}" stroke="${band}" stroke-width="4"/>`).join('')+mirror(arrow(b?'M80 108L56 98':'M43 69L72 48'));
}
function wrist(n,b){
 const y=b?43:83;
 return path('M-80 115H-7L-3 187',ink,36)+path('M-81 84H0',skin,25)+path('M0 84L51 '+y,skin,21)+path('M8 84L31 '+(b?62:84)+(n===18?'l-2 -16':'l-2 16'),skin,10)+path('M38 '+(b?52:83)+'L12 198H-16',band,7)+arrow(b?'M68 41Q85 63 75 89':'M73 87Q83 58 65 34')+(n===19?dot(54,y-3,6,'#ffe0ba',3):path('M45 '+y+'l-3 5','#854c32',2));
}
const labels=['','Vers l’avant|Puis en arrière','Ouvrir|Croiser','À droite|À gauche','Un sens|Sens inverse','Petits cercles|Sens inverse','Avant|Arrière','Un sens|Sens inverse','Coudes fixes|Écarter les mains','Bras devant|Ouvrir en T','Prise large|Passer derrière','Bras hauts|Coudes vers le bas','Prise neutre|Fléchir','Bande dans le dos|Pousser devant','Un sens|Sens inverse','Ouverte|Crochet|Poing souple','Cinq anneaux|Écarter','Prise légère|Presser un peu','Paume en haut|Fléchir','Paume en bas|Relever'];
let serial=0;
export function drawing(n){
 if(!labels[n])return '';
 const parts=labels[n].split('|'),w=parts.length*212;
 return `<svg role="img" aria-label="${parts.join(' puis ')}" viewBox="0 -18 ${w} 252" xmlns="http://www.w3.org/2000/svg" stroke-linecap="round" stroke-linejoin="round" style="display:block;width:100%;background:#f4f8f6;border-radius:14px"><defs><marker id="tip" markerWidth="5" markerHeight="5" refX="4" refY="2.5" orient="auto"><path fill="${accent}" d="M0 0L5 2.5 0 5Z"/></marker></defs>${parts.map((t,i)=>group(pose(n,i)+`<text y="224" text-anchor="middle" fill="${ink}" font-family="system-ui" font-size="16" font-weight="650">${t}</text>`,'translate('+(106+212*i)+' 0)')).join('')}</svg>`.replaceAll(band,gearColor(n)||ink).replaceAll("tip","tip"+(++serial));
}
