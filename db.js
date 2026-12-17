import { INITIAL_CIRCUITS, INITIAL_EXERCISES, DEFAULT_SETTINGS } from './data.js';
const DB_NAME = 'circuit-training-pwa';
const DB_VERSION = 1;
let dbPromise;

export function openDB() {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    if (!('indexedDB' in window)) { reject(new Error('IndexedDB indisponible sur ce navigateur.')); return; }
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = event => {
      const db = request.result;
      if (event.oldVersion < 1) {
        const exercises = db.createObjectStore('exercises', { keyPath: 'id' });
        const circuits = db.createObjectStore('circuits', { keyPath: 'id' });
        const settings = db.createObjectStore('settings', { keyPath: 'id' });
        db.createObjectStore('sessions', { keyPath: 'id' }); // réservé pour V1.0, non utilisé en V0.1
        INITIAL_EXERCISES.forEach(x => exercises.add(x));
        INITIAL_CIRCUITS.forEach(x => circuits.add(x));
        settings.add(DEFAULT_SETTINGS);
      }
    };
    request.onsuccess = () => { const db = request.result; db.onversionchange = () => db.close(); resolve(db); };
    request.onerror = () => { dbPromise = null; reject(request.error || new Error('Impossible d’ouvrir la base locale.')); };
    request.onblocked = () => { dbPromise = null; reject(new Error('Fermez les autres onglets de l’application, puis réessayez.')); };
  });
  return dbPromise;
}
function transaction(storeName, mode, action) {
  return openDB().then(db => new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, mode);
    const store = tx.objectStore(storeName);
    let result;
    let failed = false;
    tx.oncomplete = () => resolve(result);
    tx.onerror = () => { failed = true; reject(tx.error || new Error('Échec de la sauvegarde locale.')); };
    tx.onabort = () => { if (!failed) reject(tx.error || new Error('Transaction annulée.')); };
    try { const req = action(store); req.onsuccess = () => { result = req.result; }; }
    catch (error) { tx.abort(); reject(error); }
  }));
}
export const getAll = store => transaction(store, 'readonly', os => os.getAll());
export const getOne = (store, id) => transaction(store, 'readonly', os => os.get(id));
export const putOne = (store, value) => transaction(store, 'readwrite', os => os.put(value));
export const deleteOne = (store, id) => transaction(store, 'readwrite', os => os.delete(id));
// Toutes les écritures d'un import sont atomiques, y compris une restauration.
export async function applyTransfer(plan){const db=await openDB();return new Promise((resolve,reject)=>{const tx=db.transaction(['exercises','circuits','sessions','settings'],'readwrite');tx.oncomplete=resolve;tx.onabort=()=>reject(tx.error||Error('Import annulé'));tx.onerror=()=>{};try{for(const key of ['exercises','circuits','sessions','settings']){const os=tx.objectStore(key);if(plan.restore)os.clear();const rows=key==='settings'?(plan.settings?[plan.settings]:[]):plan[key];for(const row of rows)os.add(row);}}catch(e){tx.abort();reject(e);}});}

// Retirer uniquement les étapes d'origine du circuit partagé, jamais ses copies ou les séances.
export function trimBlocWarmup(circuit) {
  if (circuit?.id !== 'shared-bloc-warmup') return circuit;
  const items = circuit.items.filter(item => {
    const n = /^bloc-step-(2[0-3])$/.exec(item.id)?.[1];
    return !n || item.exerciseId !== 'shared-bloc-' + n;
  });
  return items.length && items.length !== circuit.items.length ? {...circuit, items} : circuit;
}
export function updateBlocWarmup() {
  return transaction('circuits', 'readwrite', store => {
    const request = store.get('shared-bloc-warmup');
    request.addEventListener('success', () => {
      const updated = trimBlocWarmup(request.result);
      if (updated !== request.result) store.put(updated);
    });
    return request;
  });
}
