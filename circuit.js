import {guided,section,pace} from './bloc.js';
/** Calcul purement estimatif : 3 s/répétition + temps chronométrés et transitions. */
export function estimateSeconds(circuit) {
  const items = Array.isArray(circuit?.items) ? circuit.items : [];
  if (!items.length) return 0;
  const rounds = clampInt(circuit.rounds, 1, 100, 3);
  const preparation = clampInt(circuit.preparation, 0, 3600, 5);
  const restExercise = clampInt(circuit.restExercise, 0, 3600, 10);
  const restRound = clampInt(circuit.restRound, 0, 3600, 60);
  const warmup=guided(circuit); const work = items.reduce((sum, item) => sum + clampInt(item.value, 1, 10000, 1) * (item.mode === 'time' ? 1 : warmup?pace(item.exerciseId):3), 0);
  return preparation + work * rounds + (items.length - 1) * rounds * Math.max(preparation, restExercise)
    + (rounds - 1) * Math.max(preparation, restRound);
}
export function clampInt(value, min, max, fallback = min) {
  const n = Number(value);
  return Number.isInteger(n) && n >= min && n <= max ? n : fallback;
}
export function formatDuration(seconds) {
  const s = Math.max(0, Math.round(seconds));
  if (s < 60) return `${s} s`;
  const m = Math.floor(s / 60); const rem = s % 60;
  return rem ? `${m} min ${String(rem).padStart(2, '0')} s` : `${m} min`;
}
export function formatCircuit(circuit, exercises) {
  const exById = new Map(exercises.map(x => [x.id, x]));
  const lines = [`${circuit.rounds} ${circuit.rounds === 1 ? 'round' : 'rounds'}`];
  let last='';
  for (const item of circuit.items) {
    const title=guided(circuit)&&section(item.exerciseId);
    if(title&&last!==title)lines.push(title);
    last=title;
    const name = exById.get(item.exerciseId)?.name || 'Unknown exercise';
    lines.push(item.mode === 'time' ? `${item.value}s ${name}` : `${item.value} ${name}`);
  }
  return lines.join('\n');
}
export function copyCircuit(circuit) {
  return { ...structuredClone(circuit), id: crypto.randomUUID(), name: `${circuit.name} — copie`, favorite: false,
    items: circuit.items.map(item => ({ ...item, id: crypto.randomUUID() })),
    createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
}
