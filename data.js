import {enrichProfile} from './profiles.js';
// Catalogue embarqué uniquement au premier démarrage. Les modifications restent dans IndexedDB.
export const CATEGORIES = [
  { id: 'core', label: 'Core' },
  { id: 'upper', label: 'Haut du corps' },
  { id: 'lower', label: 'Bas du corps' },
  { id: 'full', label: 'Full body / cardio' },
  { id: 'running', label: 'Running' },
  { id: 'climbing', label: 'Escalade' },
  { id: 'mobility', label: 'Mobilité' },
];
export const EQUIPMENT = [
  { id: 'bodyweight', label: 'Poids du corps' },
  { id: 'bar', label: 'Barre de traction' },
  { id: 'band', label: 'Élastique' },
  { id: 'dumbbells', label: 'Haltères' },
  { id: 'bench', label: 'Banc / chaise' },
];
export const WRIST = [
  { id: 'unknown', label: 'Inconnue' },
  { id: 'low', label: 'Faible' },
  { id: 'moderate', label: 'Modérée' },
  { id: 'high', label: 'Élevée' },
];
export const DEFAULT_SETTINGS = { id: 'main', rounds: 3, restExercise: 10, restRound: 60, preparation: 5 };

// id, name, categories, equipment, mode, valeur, niveau, poignet, consigne
const rows = [
  ['plank', 'Plank', ['core'], 'bodyweight', 'time', 45, 1, 'high', 'Aligner tête, bassin et talons ; gainer sans creuser le dos.'],
  ['side-plank', 'Side Plank', ['core'], 'bodyweight', 'time', 30, 1, 'moderate', 'Aligner le corps sur le côté, coude sous l’épaule.'],
  ['hollow-hold', 'Hollow Body Hold', ['core','climbing'], 'bodyweight', 'time', 30, 2, 'low', 'Plaquer les lombaires au sol et garder les membres tendus selon son niveau.'],
  ['dead-bug', 'Dead Bug', ['core','running'], 'bodyweight', 'reps', 12, 1, 'low', 'Alterner bras et jambe opposés, bas du dos stable.'],
  ['reverse-crunch', 'Reverse Crunches', ['core'], 'bodyweight', 'reps', 15, 1, 'low', 'Enrouler lentement le bassin vers la poitrine sans élan.'],
  ['bicycle-crunch', 'Bicycle Crunches', ['core'], 'bodyweight', 'reps', 20, 1, 'low', 'Alterner coude et genou opposés sans tirer sur la nuque.'],
  ['russian-twist', 'Russian Twists', ['core'], 'bodyweight', 'reps', 20, 1, 'low', 'Tourner le buste sous contrôle, sans arrondir excessivement le dos.'],
  ['bird-dog', 'Bird Dog', ['core','running'], 'bodyweight', 'reps', 12, 1, 'high', 'Tendre bras et jambe opposés sans faire pivoter le bassin.'],
  ['mountain-climber', 'Mountain Climbers', ['core','full'], 'bodyweight', 'reps', 24, 2, 'high', 'Ramener les genoux vers la poitrine en conservant le gainage.'],
  ['superman', 'Superman Hold', ['core'], 'bodyweight', 'time', 25, 1, 'low', 'Décoller légèrement bras et jambes, nuque dans le prolongement.'],
  ['pullup', 'Pull-ups', ['upper','climbing'], 'bar', 'reps', 5, 2, 'moderate', 'Monter sans élan, épaules contrôlées, amplitude confortable.'],
  ['chinup', 'Chin-ups', ['upper','climbing'], 'bar', 'reps', 5, 2, 'moderate', 'Prise en supination ; contrôler montée et descente.'],
  ['pushup', 'Push-ups', ['upper','full'], 'bodyweight', 'reps', 10, 2, 'high', 'Garder le corps gainé, coudes orientés légèrement vers l’arrière.'],
  ['incline-pushup', 'Incline Push-ups', ['upper'], 'bench', 'reps', 12, 1, 'high', 'Mains sur un support stable, buste gainé.'],
  ['band-row', 'Resistance Band Rows', ['upper','climbing'], 'band', 'reps', 15, 1, 'moderate', 'Tirer les coudes en arrière en rapprochant les omoplates.'],
  ['db-row', 'Dumbbell Rows', ['upper','climbing'], 'dumbbells', 'reps', 12, 2, 'moderate', 'Dos neutre ; tirer le poids vers la hanche sans à-coup.'],
  ['overhead-press', 'Dumbbell Shoulder Press', ['upper'], 'dumbbells', 'reps', 10, 2, 'high', 'Pousser les haltères verticalement sans cambrer.'],
  ['band-pullapart', 'Band Pull-Aparts', ['upper','climbing'], 'band', 'reps', 15, 1, 'moderate', 'Écarter l’élastique à hauteur des épaules sans hausser les épaules.'],
  ['squat', 'Bodyweight Squats', ['lower','running'], 'bodyweight', 'reps', 20, 1, 'low', 'Reculer le bassin et suivre l’axe des pieds avec les genoux.'],
  ['split-squat', 'Split Squats', ['lower','running'], 'bodyweight', 'reps', 12, 1, 'low', 'Descendre verticalement en fente statique ; alterner les jambes.'],
  ['reverse-lunge', 'Reverse Lunges', ['lower','running'], 'bodyweight', 'reps', 12, 1, 'low', 'Faire un pas vers l’arrière et remonter en poussant dans le pied avant.'],
  ['glute-bridge', 'Glute Bridges', ['lower','running'], 'bodyweight', 'reps', 15, 1, 'low', 'Pousser dans les talons et serrer les fessiers en haut.'],
  ['single-bridge', 'Single-Leg Glute Bridges', ['lower','running'], 'bodyweight', 'reps', 10, 2, 'low', 'Soulever le bassin sur une jambe, sans le faire basculer.'],
  ['calf-raise', 'Calf Raises', ['lower','running'], 'bodyweight', 'reps', 20, 1, 'low', 'Monter sur la pointe des pieds puis redescendre lentement.'],
  ['single-calf', 'Single-Leg Calf Raises', ['lower','running'], 'bodyweight', 'reps', 12, 2, 'low', 'Sur un pied, monter et descendre sous contrôle.'],
  ['wall-sit', 'Wall Sit', ['lower','running'], 'bodyweight', 'time', 40, 1, 'low', 'Maintenir une position assise contre un mur, genoux confortables.'],
  ['step-up', 'Step-ups', ['lower','running'], 'bench', 'reps', 12, 1, 'low', 'Monter sur une marche stable en contrôlant la descente.'],
  ['jumping-jack', 'Jumping Jacks', ['full'], 'bodyweight', 'time', 40, 1, 'low', 'Ouvrir et fermer bras et jambes dans un rythme régulier.'],
  ['high-knee', 'High Knees', ['full','running'], 'bodyweight', 'time', 30, 2, 'low', 'Courir sur place avec des montées de genoux dynamiques.'],
  ['burpee', 'Burpees', ['full'], 'bodyweight', 'reps', 8, 2, 'high', 'Descendre au sol et remonter selon l’amplitude maîtrisée.'],
  ['hip-flexor', 'Hip Flexor Stretch', ['mobility','running'], 'bodyweight', 'time', 30, 1, 'low', 'En fente, avancer doucement le bassin sans cambrer.'],
  ['thoracic-rotation', 'Thoracic Rotations', ['mobility','climbing'], 'bodyweight', 'reps', 10, 1, 'low', 'À quatre pattes ou sur le côté, ouvrir le thorax lentement.'],
  ['ankle-mobility', 'Ankle Mobility Rocks', ['mobility','running'], 'bodyweight', 'reps', 12, 1, 'low', 'Avancer le genou au-dessus du pied sans décoller le talon.'],
  ['shoulder-circle', 'Shoulder Circles', ['mobility','climbing'], 'bodyweight', 'time', 30, 1, 'low', 'Effectuer de grands cercles d’épaules contrôlés et sans douleur.'],
];

export const INITIAL_EXERCISES = rows.map(([slug, name, categories, equipment, mode, value, difficulty, wrist, instructions]) => ({
  id: `ex-${slug}`, name, categories, equipment, mode, value, difficulty, wrist, instructions,
  favorite: false, archived: false, illustration: null, createdAt: '2026-12-03T00:00:00.000Z', updatedAt: '2026-12-03T00:00:00.000Z',
}));

export const INITIAL_CIRCUITS = [
  { id:'c-core', name:'Core essentiel', rounds:3, restExercise:10, restRound:60, preparation:5, favorite:true,
    items:[
      {id:'ci-core1',exerciseId:'ex-hollow-hold',mode:'time',value:30},
      {id:'ci-core2',exerciseId:'ex-reverse-crunch',mode:'reps',value:15},
      {id:'ci-core3',exerciseId:'ex-glute-bridge',mode:'reps',value:15},
      {id:'ci-core4',exerciseId:'ex-dead-bug',mode:'reps',value:12},
    ], createdAt:'2026-12-03T00:00:00.000Z', updatedAt:'2026-12-03T00:00:00.000Z' },
  { id:'c-running', name:'Renforcement running', rounds:3, restExercise:10, restRound:60, preparation:5, favorite:false,
    items:[
      {id:'ci-run1',exerciseId:'ex-squat',mode:'reps',value:20},
      {id:'ci-run2',exerciseId:'ex-reverse-lunge',mode:'reps',value:12},
      {id:'ci-run3',exerciseId:'ex-calf-raise',mode:'reps',value:20},
      {id:'ci-run4',exerciseId:'ex-side-plank',mode:'time',value:30},
    ], createdAt:'2026-12-03T00:00:00.000Z', updatedAt:'2026-12-03T00:00:00.000Z' },
];

// Estimations générales, non médicales, pour les variantes décrites dans le catalogue.
const loads={
 'plank':['low','moderate'],'side-plank':['low','moderate'],'hollow-hold':['low','high'],'dead-bug':['low','low'],'reverse-crunch':['low','moderate'],'bicycle-crunch':['low','moderate'],'russian-twist':['low','high'],'bird-dog':['moderate','low'],'mountain-climber':['moderate','moderate'],'superman':['low','high'],'pullup':['low','moderate'],'chinup':['low','moderate'],'pushup':['low','moderate'],'incline-pushup':['low','moderate'],'band-row':['low','low'],'db-row':['low','moderate'],'overhead-press':['low','moderate'],'band-pullapart':['low','low'],'squat':['moderate','moderate'],'split-squat':['high','moderate'],'reverse-lunge':['moderate','moderate'],'glute-bridge':['low','low'],'single-bridge':['low','moderate'],'calf-raise':['low','low'],'single-calf':['low','low'],'wall-sit':['high','low'],'step-up':['moderate','low'],'jumping-jack':['high','moderate'],'high-knee':['high','moderate'],'burpee':['high','high'],'hip-flexor':['moderate','moderate'],'thoracic-rotation':['unknown','moderate'],'ankle-mobility':['moderate','low'],'shoulder-circle':['low','low']};
export function enrichExercise(e){const original=INITIAL_EXERCISES.find(x=>x.id===e.id);const pair=original&&original.name===e.name&&original.instructions===e.instructions&&original.mode===e.mode&&original.equipment===e.equipment?loads[e.id.slice(3)]:null;return enrichProfile({...e,knee:e.knee??pair?.[0]??'unknown',back:e.back??pair?.[1]??'unknown'},original);}
