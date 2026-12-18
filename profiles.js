import {equipmentFor} from './gear.js';
import {drawing} from './diagrams.js';
import {number} from './bloc.js';
export const PROFILES = {
  "ex-plank": {
    "description": "Stabilité du tronc",
    "startPosition": "Sur les avant-bras et les pointes des pieds, coudes sous les épaules.",
    "execution": "Maintenir le corps aligné, contracter doucement abdominaux et fessiers.",
    "precautions": "Ne pas laisser le bassin descendre ni retenir sa respiration.",
    "counting": "Durée totale."
  },
  "ex-side-plank": {
    "description": "Gainage latéral",
    "startPosition": "Sur le côté, coude sous l’épaule, jambes superposées.",
    "execution": "Décoller le bassin et maintenir un alignement tête-bassin-pieds.",
    "precautions": "Ne pas s’affaisser sur l’épaule. Variante genoux fléchis si nécessaire.",
    "counting": "Partager la durée entre les deux côtés."
  },
  "ex-hollow-hold": {
    "description": "Gainage antérieur",
    "startPosition": "Sur le dos, genoux fléchis, bras vers le plafond.",
    "execution": "Décoller légèrement les épaules, allonger progressivement les jambes et les bras.",
    "precautions": "Garder le bas du dos stable ; raccourcir les leviers si le dos se creuse.",
    "counting": "Durée totale."
  },
  "ex-dead-bug": {
    "description": "Contrôle du tronc",
    "startPosition": "Sur le dos, bras verticaux, hanches et genoux à 90°.",
    "execution": "Éloigner lentement un bras et la jambe opposée, revenir et alterner.",
    "precautions": "Limiter l’amplitude si les lombaires se creusent.",
    "counting": "Répétitions au total, côtés alternés."
  },
  "ex-reverse-crunch": {
    "description": "Renforcement abdominal",
    "startPosition": "Sur le dos, hanches et genoux fléchis, bras au sol.",
    "execution": "Enrouler le bassin pour décoller légèrement le sacrum, redescendre lentement.",
    "precautions": "Ne pas balancer les jambes ni forcer sur la nuque.",
    "counting": "Une montée et descente = une répétition."
  },
  "ex-bicycle-crunch": {
    "description": "Abdominaux et rotation contrôlée",
    "startPosition": "Sur le dos, mains près des tempes, genoux fléchis.",
    "execution": "Rapprocher une épaule du genou opposé en allongeant l’autre jambe, alterner.",
    "precautions": "Ne pas tirer sur la tête ; garder une amplitude confortable.",
    "counting": "Répétitions au total, côtés alternés."
  },
  "ex-russian-twist": {
    "description": "Contrôle de la rotation du tronc",
    "startPosition": "Assis, pieds au sol, genoux fléchis, buste légèrement incliné.",
    "execution": "Tourner doucement le thorax à gauche puis à droite.",
    "precautions": "Éviter l’élan et les rotations forcées du bas du dos.",
    "counting": "Chaque côté compte pour une répétition."
  },
  "ex-bird-dog": {
    "description": "Stabilité du bassin et du tronc",
    "startPosition": "À quatre pattes, mains sous épaules, genoux sous hanches.",
    "execution": "Tendre un bras et la jambe opposée, revenir et alterner.",
    "precautions": "Garder le bassin horizontal et ne pas cambrer.",
    "counting": "Répétitions au total, côtés alternés."
  },
  "ex-mountain-climber": {
    "description": "Gainage dynamique et cardio",
    "startPosition": "En planche sur les mains, pieds en arrière.",
    "execution": "Ramener un genou vers le thorax, revenir et alterner.",
    "precautions": "Éviter les rebonds du bassin et adapter la vitesse.",
    "counting": "Chaque montée de genou compte."
  },
  "ex-superman": {
    "description": "Endurance des muscles postérieurs",
    "startPosition": "Sur le ventre, bras vers l’avant et jambes allongées.",
    "execution": "Décoller très légèrement bras et jambes, maintenir sans bloquer la respiration.",
    "precautions": "Ne pas rechercher une grande extension lombaire ; arrêter si douloureux.",
    "counting": "Durée totale."
  },
  "ex-pullup": {
    "description": "Renforcement du dos et des bras",
    "startPosition": "Suspendu à une barre stable, paumes vers l’avant.",
    "execution": "Tirer les coudes vers le bas pour approcher le menton de la barre, redescendre sous contrôle.",
    "precautions": "Éviter l’élan et les amplitudes douloureuses.",
    "counting": "Une montée et descente = une répétition."
  },
  "ex-chinup": {
    "description": "Renforcement du dos et des fléchisseurs du coude",
    "startPosition": "Suspendu à une barre stable, paumes vers soi.",
    "execution": "Tirer le corps vers la barre puis redescendre lentement.",
    "precautions": "Ne pas forcer une supination douloureuse.",
    "counting": "Une montée et descente = une répétition."
  },
  "ex-pushup": {
    "description": "Pectoraux, triceps et gainage",
    "startPosition": "En planche sur les mains, légèrement plus larges que les épaules.",
    "execution": "Fléchir les coudes pour descendre le thorax puis repousser.",
    "precautions": "Garder le bassin aligné ; adapter l’amplitude.",
    "counting": "Une descente et remontée = une répétition."
  },
  "ex-incline-pushup": {
    "description": "Renforcement du haut du corps avec charge réduite",
    "startPosition": "Mains sur un support solide et immobile, pieds au sol.",
    "execution": "Descendre le thorax vers le support puis repousser.",
    "precautions": "Vérifier la stabilité du support et garder le corps gainé.",
    "counting": "Une descente et remontée = une répétition."
  },
  "ex-band-row": {
    "description": "Renforcement du dos",
    "startPosition": "Debout face à un élastique solidement ancré, bras tendus.",
    "execution": "Tirer les coudes vers l’arrière, puis relâcher progressivement.",
    "precautions": "Vérifier l’ancrage et éviter de hausser les épaules.",
    "counting": "Un tirage et retour = une répétition."
  },
  "ex-db-row": {
    "description": "Renforcement du dos",
    "startPosition": "Debout, genoux légèrement fléchis, buste incliné depuis les hanches, haltères en main.",
    "execution": "Tirer les coudes vers les hanches puis redescendre les poids.",
    "precautions": "Garder le dos neutre, utiliser une charge contrôlable.",
    "counting": "Un tirage bilatéral = une répétition."
  },
  "ex-overhead-press": {
    "description": "Renforcement des épaules",
    "startPosition": "Debout, haltères à hauteur des épaules.",
    "execution": "Pousser les haltères vers le haut, puis revenir lentement.",
    "precautions": "Ne pas compenser en cambrant le dos.",
    "counting": "Une poussée et retour = une répétition."
  },
  "ex-band-pullapart": {
    "description": "Écarté horizontal · deltoïdes postérieurs, rhomboïdes et trapèzes moyens",
    "startPosition": "Debout, bande plate ou boucle 5 kg tenue à hauteur des épaules, bras presque tendus.",
    "execution": "Écarter les mains latéralement puis revenir sous contrôle.",
    "precautions": "Ne pas hausser les épaules ni lâcher l’élastique.",
    "counting": "Une ouverture et retour = une répétition."
  },
  "ex-squat": {
    "description": "Renforcement des cuisses et fessiers",
    "startPosition": "Debout, pieds environ largeur d’épaules.",
    "execution": "Fléchir hanches et genoux, puis se redresser en poussant dans les pieds.",
    "precautions": "Garder les genoux dans l’axe des pieds, amplitude confortable.",
    "counting": "Une descente et remontée = une répétition."
  },
  "ex-split-squat": {
    "description": "Renforcement unilatéral des jambes",
    "startPosition": "Pieds décalés en fente stable.",
    "execution": "Fléchir les deux genoux, descendre verticalement puis remonter.",
    "precautions": "Éviter une amplitude douloureuse et garder l’équilibre.",
    "counting": "Répartir les répétitions entre les deux jambes."
  },
  "ex-reverse-lunge": {
    "description": "Renforcement des jambes et équilibre",
    "startPosition": "Debout, pieds parallèles.",
    "execution": "Faire un pas arrière, fléchir les genoux puis revenir debout ; alterner.",
    "precautions": "Garder le pied avant stable et contrôler la descente.",
    "counting": "Répétitions au total, côtés alternés."
  },
  "ex-glute-bridge": {
    "description": "Renforcement des fessiers",
    "startPosition": "Sur le dos, genoux fléchis, pieds au sol.",
    "execution": "Soulever le bassin jusqu’à aligner tronc et cuisses, puis redescendre.",
    "precautions": "Ne pas monter en hyperextension du dos.",
    "counting": "Une montée et descente = une répétition."
  },
  "ex-single-bridge": {
    "description": "Renforcement unilatéral des fessiers",
    "startPosition": "Sur le dos, un pied au sol, autre jambe décollée.",
    "execution": "Soulever le bassin en gardant les hanches au même niveau, redescendre.",
    "precautions": "Réduire l’amplitude si le bassin pivote.",
    "counting": "Répartir les répétitions entre les deux jambes."
  },
  "ex-calf-raise": {
    "description": "Renforcement des mollets",
    "startPosition": "Debout sur deux pieds, appui stable à proximité.",
    "execution": "Monter sur les pointes puis redescendre lentement.",
    "precautions": "Éviter les rebonds, adapter l’amplitude.",
    "counting": "Une montée et descente = une répétition."
  },
  "ex-single-calf": {
    "description": "Renforcement unilatéral du mollet",
    "startPosition": "Debout sur un pied, appui léger si nécessaire.",
    "execution": "Monter sur la pointe du pied puis redescendre.",
    "precautions": "Garder l’équilibre et éviter les rebonds.",
    "counting": "Répartir les répétitions entre les deux jambes."
  },
  "ex-wall-sit": {
    "description": "Endurance des quadriceps",
    "startPosition": "Dos contre un mur, pieds légèrement avancés.",
    "execution": "Glisser vers une position assise confortable et maintenir.",
    "precautions": "Ne pas imposer un angle de 90° si douloureux.",
    "counting": "Durée totale."
  },
  "ex-step-up": {
    "description": "Renforcement des jambes et contrôle de l’appui",
    "startPosition": "Face à une marche basse et stable.",
    "execution": "Poser un pied entier sur la marche, monter puis redescendre sous contrôle.",
    "precautions": "Éviter de se propulser excessivement avec le pied arrière.",
    "counting": "Répétitions au total, alterner la jambe directrice."
  },
  "ex-jumping-jack": {
    "description": "Cardio et coordination",
    "startPosition": "Debout, pieds joints, bras le long du corps.",
    "execution": "Sauter en écartant les pieds et en levant les bras, revenir.",
    "precautions": "Atterrir souplement ; éviter les impacts si mal tolérés.",
    "counting": "Durée totale."
  },
  "ex-high-knee": {
    "description": "Cardio et coordination de course",
    "startPosition": "Debout, buste droit.",
    "execution": "Courir sur place en levant alternativement les genoux à hauteur confortable.",
    "precautions": "Poser les pieds sous le corps, sans impacts excessifs.",
    "counting": "Durée totale."
  },
  "ex-burpee": {
    "description": "Cardio et renforcement global",
    "startPosition": "Debout, pieds stables.",
    "execution": "Fléchir les jambes, poser les mains, reculer les pieds en planche, revenir puis se redresser.",
    "precautions": "Contrôler le gainage ; saut et pompe non nécessaires dans cette variante.",
    "counting": "Un cycle complet = une répétition."
  },
  "ex-hip-flexor": {
    "description": "Mobilité de l’avant de la hanche",
    "startPosition": "En demi-fente, un genou sur un tapis, autre pied devant.",
    "execution": "Basculer légèrement le bassin en arrière puis l’avancer doucement.",
    "precautions": "Ne pas cambrer ni appuyer sur un genou douloureux.",
    "counting": "Partager la durée entre les côtés."
  },
  "ex-thoracic-rotation": {
    "description": "Mobilité thoracique",
    "startPosition": "Allongé sur le côté, genoux fléchis et superposés, bras devant.",
    "execution": "Ouvrir le bras supérieur et tourner le thorax, revenir puis changer de côté.",
    "precautions": "Garder les genoux ensemble ; ne pas forcer la rotation.",
    "counting": "Répartir les répétitions entre les côtés."
  },
  "ex-ankle-mobility": {
    "description": "Mobilité de cheville",
    "startPosition": "En fente courte, pied avant au sol.",
    "execution": "Avancer le genou au-dessus des orteils puis revenir, talon au sol.",
    "precautions": "Ne pas forcer une amplitude douloureuse.",
    "counting": "Répartir les répétitions entre les côtés."
  },
  "ex-shoulder-circle": {
    "description": "Mobilité des épaules",
    "startPosition": "Debout, bras relâchés.",
    "execution": "Effectuer des cercles lents avec les épaules, puis inverser le sens.",
    "precautions": "Éviter les amplitudes douloureuses.",
    "counting": "Partager la durée entre les deux sens."
  }
};
export const PROFILE_FIELDS = [['description','Objectif'],['startPosition','Position de départ'],['execution','Exécution'],['precautions','Points de vigilance'],['counting','Comptage']];
// Ne compléter que les exercices d'origine non renommés ou redéfinis ; ne jamais écraser une valeur présente, même vide.
export function enrichProfile(e,original){
 const profile=PROFILES[e.id];
 if(!profile||!original||e.name!==original.name||e.instructions!==original.instructions||e.mode!==original.mode||e.equipment!==original.equipment)return e;
 return {...profile,...e};
}
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function profileHTML(e){
 const content=[...PROFILE_FIELDS,['instructions','Consigne courte']].filter(([key])=>typeof e[key]==='string'&&e[key].trim()).map(([key,label])=>`<section class="profile-section"><h3>${label}</h3><p>${esc(e[key])}</p></section>`).join('');
 const illustration=typeof e.illustration==='string'&&/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(e.illustration)?`<img class="profile-image" alt="Illustration de l’exercice" src="${esc(e.illustration)}">`:'';
 const diagram=e.illustration===null?'':drawing(number(e.id));
 return equipmentFor(e.id)+(illustration||diagram)+content||'<p class="card-sub">Aucune description renseignée. Tu peux ajouter une fiche dans la bibliothèque.</p>';
}
export function showProfile(e){if(!e)return;const d=document.createElement('dialog');d.className='profile-dialog';d.innerHTML=`<div class="modal-head"><div><div class="eyebrow">FICHE EXERCICE</div><h2>${esc(e.name)}</h2></div><button type="button" class="btn secondary tiny" data-close-profile>Fermer</button></div><div class="modal-body">${profileHTML(e)}</div>`;document.body.append(d);d.querySelector('[data-close-profile]').onclick=()=>d.close();d.addEventListener('close',()=>d.remove(),{once:true});d.showModal();return d;}
