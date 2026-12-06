import test from 'node:test';
import assert from 'node:assert/strict';
import { estimateSeconds, formatDuration, formatCircuit } from '../circuit.js';
import { INITIAL_CIRCUITS, INITIAL_EXERCISES } from '../data.js';

test('la bibliothèque comporte environ 30 exercices avec des identifiants uniques', () => {
  assert.ok(INITIAL_EXERCISES.length >= 30 && INITIAL_EXERCISES.length <= 40);
  assert.equal(new Set(INITIAL_EXERCISES.map(x=>x.id)).size,INITIAL_EXERCISES.length);
});
test('circuit mixte : préparation, repos et répétitions', () => {
  const c={rounds:3,preparation:5,restExercise:10,restRound:60,items:[{mode:'reps',value:10},{mode:'time',value:30}]};
  assert.equal(estimateSeconds(c),5+3*(30+30)+3*10+2*60);
});
test('repos de zéro : préparation minimale malgré tout', () => {
  assert.equal(estimateSeconds({rounds:2,preparation:5,restExercise:0,restRound:0,items:[{mode:'time',value:20},{mode:'reps',value:5}]}),5+2*(20+15)+2*5+5);
});
test('pas de récupération après le dernier exercice', () => {
  assert.equal(estimateSeconds({rounds:1,preparation:5,restExercise:25,restRound:60,items:[{mode:'time',value:30}]}),35);
});
test('circuit vide ne produit pas de durée', () => {
  assert.equal(estimateSeconds({rounds:3,items:[]}),0);
});
test('texte anglais sans repos ni durée totale',()=>{
  const text=formatCircuit(INITIAL_CIRCUITS[0],INITIAL_EXERCISES);
  assert.equal(text.split('\n')[0],'3 rounds');
  assert.ok(text.includes('30s Hollow Body Hold'));
  assert.ok(!text.includes('rest'));
});
test('affichage format de durée',()=>{
  assert.equal(formatDuration(90),'1 min 30 s');
  assert.equal(formatDuration(120),'2 min');
});
