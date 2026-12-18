import {gearName} from './gear.js';
import {guided,section,guide} from './bloc.js';
import {PROFILE_FIELDS,showProfile,profileHTML} from './profiles.js';
import {fetchCatalog,availableCatalog,planSharedImport} from './shared-library.js';
import { DEFAULT_CRITERIA, eligibleExercises, generateCircuit, bounds } from './generator.js';
import { englishVoices, voiceRate, speakEnglish } from './audio.js';
import { launchWorkout } from './workout.js';
import { CATEGORIES, EQUIPMENT, WRIST, DEFAULT_SETTINGS, enrichExercise } from './data.js';
import { makeBackup, parseTransfer } from './transfer.js';
import { updateBlocWarmup, openDB, getAll, getOne, putOne, deleteOne, applyTransfer } from './db.js';
import { estimateSeconds, formatDuration, formatCircuit, copyCircuit } from './circuit.js';

const $ = selector => document.querySelector(selector);
const view = $('#view');
const modal = $('#modal');
const modalContent = $('#modal-content');
const now = () => new Date().toISOString();
const uid = () => (globalThis.crypto?.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2)}`);
const escapeHTML = value => String(value ?? '').replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const catLabel = id => CATEGORIES.find(x => x.id === id)?.label || id;
const equipmentLabel = id => EQUIPMENT.find(x => x.id === id)?.label || 'Matériel inconnu';
const wristLabel = id => WRIST.find(x => x.id === id)?.label || 'Inconnue';
const byId = id => state.exercises.find(exercise => exercise.id === id);
const formatValue = (mode, val) => mode === 'time' ? `${val} s` : `${val} reps`;
const glyph = (name) => {
  const paths = {
    plus:'<path d="M12 5v14M5 12h14"/>', edit:'<path d="M12 20h9M15 5l4 4M4 20l4-.8L20 7a2.1 2.1 0 0 0-3-3L4.8 16.2 4 20Z"/>',
    heart:'<path d="M20.8 4.7a5.6 5.6 0 0 0-7.9 0L12 5.6l-.9-.9a5.6 5.6 0 0 0-7.9 7.9c3.4 3.4 8.8 8.6 8.8 8.6s5.4-5.2 8.8-8.6a5.6 5.6 0 0 0 0-7.9Z" transform="translate(0 1) scale(.99)"/>',
    copy:'<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"/>',
    trash:'<path d="M3 6h18M8 6V4h8v2M6 6l1 15h10l1-15M10 10v7m4-7v7"/>',
    search:'<circle cx="11" cy="11" r="7"/><path d="m16.5 16.5 4 4"/>',
    bolt:'<path d="m13 2-9 12h7l-1 8 10-13h-7l1-7Z"/>',
    arrow:'<path d="M4 12h16m-7-7 7 7-7 7"/>',
    close:'<path d="M5 5l14 14M19 5 5 19"/>',
    layers:'<rect x="4" y="4" width="16" height="6" rx="2"/><rect x="4" y="14" width="16" height="6" rx="2"/>',
    clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    lock:'<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    archive:'<rect x="3" y="4" width="18" height="4" rx="1"/><path d="M5 8v12h14V8M10 12h4"/>',
    check:'<path d="m5 12 4 4L19 6"/>',
  };
  return `<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name] || paths.plus}</svg>`;
};
const iconButton = (action, id, label, icon, extraClass = '') => `<button type="button" class="icon-button small ${extraClass}" data-action="${action}" data-id="${escapeHTML(id)}" title="${escapeHTML(label)}" aria-label="${escapeHTML(label)}">${glyph(icon)}</button>`;

const state = {
  tab:'home', exercises:[], circuits:[], sessions:[], settings:{...DEFAULT_SETTINGS},
  search:'', category:'all', mode:'all', draftEx:null, draftCircuit:null,
  pickerOpen:false, pickerSearch:'',
};

function toast(message, error=false) {
  const item = $('#toast'); item.textContent = message;
  item.style.background = error ? '#ffd0ca' : '#ddfac6';
  item.style.color = error ? '#53211c' : '#172610';
  item.classList.add('show');
  clearTimeout(toast.timer); toast.timer = setTimeout(() => item.classList.remove('show'), 2900);
}
function sortByName(items) { return [...items].sort((a,b) => a.name.localeCompare(b.name, 'en')); }
function orderedCircuits(items) { return [...items].sort((a,b) => (Number(b.favorite)-Number(a.favorite)) || (b.updatedAt || '').localeCompare(a.updatedAt || '')); }
function setTab(tab) {
  if (!['home','exercises','circuits','history'].includes(tab)) return;
  state.tab = tab;
  document.querySelectorAll('.tab').forEach(button => {
    button.classList.toggle('active', button.dataset.tab === tab);
    if (button.dataset.tab === tab) button.setAttribute('aria-current','page');
    else button.removeAttribute('aria-current');
  });
  render(); window.scrollTo({top:0,behavior:'instant'});
}
function render() {
  if (state.tab === 'home') renderHome();
  if (state.tab === 'exercises') renderExercises();
  if (state.tab === 'circuits') renderCircuits();
  if (state.tab === 'history') renderHistory();
}
let sharedCatalog=null,sharedRequest=null,sharedLoading=false,sharedError=false,sharedLastCheck=0,sharedModalCatalog=null,sharedPreviewSignature=null,sharedImporting=false;
function sharedHomeHTML(){
  const n=sharedCatalog?availableCatalog(sharedCatalog,state):null;
  const count=n?n.exercises.length+n.circuits.length:0;
  const message=sharedLoading?'Recherche des nouveautés…':n?(count?`${n.exercises.length} exercice(s) · ${n.circuits.length} circuit(s) disponibles`:'Aucune nouveauté disponible'):sharedError?'Vérification indisponible. Réessaie avec Internet.':'Consulte les nouveautés publiées sur GitHub.';
  return `<div class="section-heading"><h2>Bibliothèque partagée</h2>${count?`<span class="pill green">${count} nouveauté(s)</span>`:''}</div><div class="info-note"><p id="shared-status" aria-live="polite">${escapeHTML(message)}</p><button class="btn ${count?'primary':'secondary'} full" data-action="open-shared">Consulter les nouveautés</button><p class="card-sub">Seuls les contenus publics sont récupérés. Tes données restent sur cet appareil.</p></div>`;
}

function updateSharedHome(){
  const box=$('#shared-home');
  if(box)box.innerHTML=sharedHomeHTML();
}

async function refreshShared(){
  if(sharedRequest)return sharedRequest;
  sharedLoading=true;sharedError=false;updateSharedHome();
  sharedRequest=(async()=>{
    try{sharedCatalog=await fetchCatalog();}
    catch(error){sharedCatalog=null;sharedError=true;console.info('Catalogue partagé indisponible',error);}
    finally{sharedLoading=false;sharedLastCheck=Date.now();sharedRequest=null;updateSharedHome();}
    return sharedCatalog;
  })();
  return sharedRequest;
}

function sharedSelection(){
  const ids=kind=>Array.from(modalContent.querySelectorAll(`#shared-list input[data-kind="${kind}"]:checked`),x=>x.value);
  return {exercises:ids('exercises'),circuits:ids('circuits')};
}

function updateSharedPreview(){
  const box=$('#shared-preview'),button=$('#shared-confirm');
  if(!box||!button||!sharedModalCatalog)return;
  try{
    const plan=planSharedImport(sharedModalCatalog,state,sharedSelection());
    const names=xs=>xs.map(x=>escapeHTML(x.name)).join(' · ');
    box.innerHTML=`<div class="info-note"><strong>${plan.exercises.length} exercice(s) · ${plan.circuits.length} circuit(s) à importer</strong>${plan.exercises.length?`<p>${names(plan.exercises)}</p>`:''}${plan.circuits.length?`<p>${names(plan.circuits)}</p>`:''}<p class="card-sub">Les exercices nécessaires aux circuits sélectionnés sont inclus automatiquement. Les exercices et circuits déjà présents sont conservés, même personnalisés.</p></div>`;
    button.disabled=sharedImporting||!plan.exercises.length&&!plan.circuits.length;
    sharedPreviewSignature=JSON.stringify(plan);
  }catch(e){box.textContent=e.message;button.disabled=true;sharedPreviewSignature=null;}
}

function showSharedList(root,catalog){
  sharedModalCatalog=catalog;
  const n=availableCatalog(catalog,state);
  const check=(x,kind)=>`<label class="checkbox-pill"><input type="checkbox" data-kind="${kind}" value="${escapeHTML(x.id)}" checked> ${escapeHTML(x.name)}</label>`;
  const nameById=id=>catalog.exercises.find(e=>e.id===id)?.name||id;
  const exerciseCards=n.exercises.map(e=>`<div class="info-note">${check(e,'exercises')}<p class="card-sub">${escapeHTML(formatValue(e.mode,e.value))} · ${escapeHTML(gearName(e.id)||equipmentLabel(e.equipment))}</p><details><summary>Voir la fiche</summary>${profileHTML(e)}</details></div>`).join('');
  const circuitCards=n.circuits.map(c=>`<div class="info-note">${check(c,'circuits')}<p class="card-sub">${c.rounds} tour(s) · ${escapeHTML(formatDuration(estimateSeconds(c)))}</p><details><summary>Voir le circuit</summary><p>${c.items.map(i=>`${escapeHTML(nameById(i.exerciseId))} · ${escapeHTML(formatValue(i.mode,i.value))}`).join('<br>')}</p></details></div>`).join('');
  root.innerHTML=exerciseCards||circuitCards?`${n.circuits.some(c=>c.id==='shared-bloc-warmup')?'<button class="btn primary full" data-action="import-bloc">Importer uniquement l’échauffement escalade</button>':''}<p>Choisis les éléments à ajouter à ta bibliothèque locale.</p><div id="shared-list">${exerciseCards?`<h3>Exercices</h3>${exerciseCards}`:''}${circuitCards?`<h3>Circuits</h3>${circuitCards}`:''}</div><div id="shared-preview" aria-live="polite"></div><button id="shared-confirm" class="btn primary full" data-action="confirm-shared">Importer la sélection</button>`:'<p>Aucune nouveauté. Tous les éléments du catalogue sont déjà présents.</p>';
  updateSharedPreview();
}

async function openShared(){
  if(sharedImporting)return;
  sharedModalCatalog=null;
  openModal(`${modalHeader('GITHUB','Bibliothèque partagée')}<div class="modal-body" id="shared-modal-body"><p>Recherche des nouveautés…</p></div>`);
  const root=$('#shared-modal-body');
  const catalog=await refreshShared();
  if(!root.isConnected||!modal.open)return;
  if(!catalog){root.innerHTML='<p>Le catalogue est indisponible. Vérifie ta connexion Internet ; tes données locales restent utilisables.</p><button class="btn secondary full" data-action="open-shared">Réessayer</button>';return;}
  showSharedList(root,catalog);
}

async function confirmShared(button){
  if(sharedImporting||!sharedModalCatalog)return;
  const selection=sharedSelection(),root=$('#shared-modal-body'),catalog=sharedModalCatalog,signature=sharedPreviewSignature;
  sharedImporting=true;button.disabled=true;
  const controls=Array.from(modalContent.querySelectorAll('button,input'));controls.forEach(x=>x.disabled=true);
  try{
    await loadState();
    const plan=planSharedImport(catalog,state,selection);
    if(JSON.stringify(plan)!==signature){toast('La bibliothèque a changé. Vérifie à nouveau la sélection.',true);return;}
    if(!plan.exercises.length&&!plan.circuits.length)return;
    await applyTransfer(plan);
    await loadState();
    if(root.isConnected&&modal.open)closeModal();
    render();toast(`${plan.exercises.length} exercice(s), ${plan.circuits.length} circuit(s) importés`);
  }finally{
    sharedImporting=false;controls.forEach(x=>x.disabled=false);
    if(root.isConnected&&modal.open)updateSharedPreview();
  }
}

function renderHome() {
  const favs = orderedCircuits(state.circuits).filter(c => c.favorite).slice(0,3);
  view.innerHTML = `
    <section class="hero"><div class="eyebrow">TON ESPACE D'ENTRAÎNEMENT · V1.2.2</div>
      <h1>Construis.<br><em>Progresse.</em></h1>
      <p>Compose des circuits à ton rythme, avec les exercices que tu connais.</p>
      <button class="btn primary" data-action="new-circuit">${glyph('plus')} Créer un circuit ${glyph('arrow')}</button>
    </section>
    <div class="stats-row"><div class="stat"><b>${state.exercises.filter(x => !x.archived).length}</b><span>Exercices</span></div><div class="stat"><b>${state.circuits.length}</b><span>Circuits enregistrés</span></div><div class="stat"><b>${state.circuits.filter(x => x.favorite).length}</b><span>Circuits favoris</span></div></div>
    <section id="shared-home">${sharedHomeHTML()}</section>
    <div class="section-heading"><h2>Accès rapide</h2></div>
    <div class="quick-grid">
      <button class="quick-card" data-action="new-exercise"><span class="quick-icon">${glyph('plus')}</span><span><strong>Ajouter un exercice</strong><small>Personnalise ta bibliothèque</small></span></button>
      <button class="quick-card" data-action="new-circuit"><span class="quick-icon">${glyph('layers')}</span><span><strong>Nouveau circuit</strong><small>Crée ton enchaînement</small></span></button>
      <button class="quick-card" data-action="open-generator"><span class="quick-icon blue">${glyph('bolt')}</span><span><strong>Générer</strong><small>Selon tes objectifs</small></span></button>
      <button class="quick-card" data-action="show-circuits"><span class="quick-icon blue">${glyph('clock')}</span><span><strong>Lancer une séance</strong><small>Choisis un circuit</small></span></button>
    </div>
    <div class="section-heading"><h2>Mes favoris</h2><button class="text-button" data-action="show-circuits">Voir les circuits →</button></div>
    <div class="card-list">${favs.length ? favs.map(c => circuitCard(c, true)).join('') : `<div class="empty compact"><p>Ajoute un circuit à tes favoris pour le retrouver ici.</p><button class="btn secondary tiny" data-action="show-circuits">Voir mes circuits</button></div>`}</div>
    <div class="section-heading"><h2>Dernière séance</h2></div>${state.sessions.length?historyCard(sortedSessions()[0]):'<p class="card-sub">Aucune séance enregistrée.</p>'}
    <div class="info-note"><strong>Version 1.2.2.</strong> Tu peux gérer tes exercices et tes circuits. Le moteur de séance est disponible. Générateur disponible. Historique et sauvegardes disponibles.</div>`;
}
function renderExercises() {
  const categories = [{id:'all',label:'Tous'}, {id:'favorites',label:'Favoris'}, ...CATEGORIES, {id:'archived',label:'Archivés'}];
  view.innerHTML = `
    <div class="eyebrow">BIBLIOTHÈQUE PERSONNELLE</div>
    <div class="page-heading"><div><h1>Exercices<span style="color:var(--green)">.</span></h1><p>Ajoute, retrouve et personnalise tes mouvements.</p></div><button class="btn primary" data-action="new-exercise">${glyph('plus')} Ajouter</button></div>
    <div class="toolbar"><div class="searchbox">${glyph('search')}<input id="exercise-search" type="search" placeholder="Rechercher un exercice…" value="${escapeHTML(state.search)}" aria-label="Rechercher un exercice"></div>
      <div class="filter-scroll" aria-label="Filtrer les exercices">${categories.map(c => `<button class="chip ${state.category === c.id ? 'selected':''}" data-action="filter-category" data-category="${c.id}">${escapeHTML(c.label)}</button>`).join('')}</div>
      <div class="filter-scroll" style="padding-top:7px" aria-label="Filtrer par type">${[['all','Tout type'],['reps','Répétitions'],['time','Chronométrés']].map(([id,label]) => `<button class="chip ${state.mode === id ? 'selected':''}" data-action="filter-mode" data-mode="${id}">${label}</button>`).join('')}</div>
    </div><div id="exercise-results"></div>`;
  renderExerciseResults();
}
function filteredExercises() {
  const term = state.search.trim().toLocaleLowerCase();
  return sortByName(state.exercises.filter(ex => {
    if (state.category === 'archived') { if (!ex.archived) return false; }
    else { if (ex.archived) return false; }
    if (state.category === 'favorites' && !ex.favorite) return false;
    if (state.category !== 'all' && state.category !== 'favorites' && state.category !== 'archived' && !ex.categories.includes(state.category)) return false;
    if (state.mode !== 'all' && ex.mode !== state.mode) return false;
    if (term && ![ex.name,ex.instructions,...ex.categories.map(catLabel)].join(' ').toLocaleLowerCase().includes(term)) return false;
    return true;
  }));
}
function renderExerciseResults() {
  const root = $('#exercise-results'); if (!root) return;
  const exercises = filteredExercises();
  root.innerHTML = `<div class="list-meta"><span>${exercises.length} exercice${exercises.length>1?'s':''} trouvé${exercises.length>1?'s':''}</span><span>Niveau 1 ou 2</span></div>
    ${exercises.length ? `<div class="card-list two-col">${exercises.map(exerciseCard).join('')}</div>` : `<div class="empty"><div class="empty-icon">${glyph('search')}</div><h2>Aucun exercice trouvé</h2><p>Essaie un autre filtre, ou ajoute un nouvel exercice.</p><button class="btn primary" data-action="new-exercise">${glyph('plus')} Nouvel exercice</button></div>`}`;
}
function exerciseCard(ex) {
  return `<article class="exercise-card"><div class="card-upper"><div><h3><button type="button" class="profile-link" data-action="exercise-profile" data-id="${escapeHTML(ex.id)}">${escapeHTML(ex.name)} <span aria-hidden="true">ⓘ</span></button></h3><div class="pill-row">${ex.categories.slice(0,3).map(c => `<span class="pill">${escapeHTML(catLabel(c))}</span>`).join('')}${ex.archived ? '<span class="pill blue">Archivé</span>':''}</div></div>
    ${iconButton('toggle-ex-fav', ex.id, ex.favorite?'Retirer des favoris':'Ajouter aux favoris', 'heart', ex.favorite?'green':'')}</div>
    <p class="card-sub" style="margin-top:11px">${escapeHTML(gearName(ex.id)||equipmentLabel(ex.equipment))} · Niveau ${ex.difficulty??'inconnu'} · Poignets : ${escapeHTML(wristLabel(ex.wrist).toLowerCase())} · Genoux : ${escapeHTML(wristLabel(ex.knee).toLowerCase())} · Lombaires : ${escapeHTML(wristLabel(ex.back).toLowerCase())}</p>
    <div class="card-footer"><div><strong>${formatValue(ex.mode, ex.value)}</strong><span class="subline">${ex.mode==='time'?'Chronométré':'Répétitions'}</span></div>
    <div class="card-actions">${ex.archived ? iconButton('restore-exercise',ex.id,'Restaurer','archive') : ''}${iconButton('edit-exercise',ex.id,'Modifier','edit')}${iconButton('delete-exercise',ex.id,ex.archived?'Supprimer définitivement':'Supprimer','trash','danger')}</div></div></article>`;
}
function renderCircuits() {
  const circuits = orderedCircuits(state.circuits);
  view.innerHTML = `<div class="eyebrow">TES ENCHAÎNEMENTS</div>
    <div class="page-heading"><div><h1>Circuits<span style="color:var(--green)">.</span></h1><p>Un bloc, autant de tours que tu veux.</p></div><button class="btn primary" data-action="new-circuit">${glyph('plus')} Créer</button></div>
    <div class="list-meta" style="margin-top:0"><span>${circuits.length} circuit${circuits.length>1?'s':''} enregistré${circuits.length>1?'s':''}</span><span>Durées estimées</span></div>
    <div class="card-list">${circuits.length ? circuits.map(c => circuitCard(c)).join('') : `<div class="empty"><div class="empty-icon">${glyph('layers')}</div><h2>Ton premier circuit</h2><p>Sélectionne des exercices, choisis les tours et enregistre ton modèle.</p><button class="btn primary" data-action="new-circuit">Créer un circuit</button></div>`}</div>
    <div class="info-note">Lance un circuit avec le bouton vert.</div>`;
}
function circuitCard(c, compact=false) {
  const exercises = c.items.map(item => byId(item.exerciseId)?.name || 'Exercice inconnu');
  return `<article class="circuit-card"><div class="card-upper"><div><h3>${escapeHTML(c.name)}</h3><div class="pill-row"><span class="pill green">${c.rounds} tour${c.rounds>1?'s':''}</span><span class="pill">${c.items.length} exercice${c.items.length>1?'s':''}</span></div></div>
    ${iconButton('toggle-circuit-fav',c.id,c.favorite?'Retirer des favoris':'Ajouter aux favoris','heart',c.favorite?'green':'')}</div>
    <div class="circuit-strip">${exercises.slice(0,compact?3:6).map(name=>`<span class="exercise-mini">${escapeHTML(name)}</span>`).join('')}${exercises.length>(compact?3:6)?`<span class="exercise-mini">+${exercises.length-(compact?3:6)}</span>`:''}</div>
    <div class="card-footer"><div><strong>${formatDuration(estimateSeconds(c))}</strong><span class="subline">Temps estimé · ${guided(c)?'rythme progressif':'3 s/rép.'}</span></div><div class="card-actions"><button class="btn primary tiny" data-action="launch-circuit" data-id="${escapeHTML(c.id)}">Lancer</button>${iconButton('copy-circuit',c.id,'Copier le texte','copy')}${!compact?iconButton('duplicate-circuit',c.id,'Dupliquer','layers'):''}${iconButton('edit-circuit',c.id,'Modifier','edit')}${!compact?iconButton('delete-circuit',c.id,'Supprimer','trash','danger'):''}</div></div></article>`;
}
function sortedSessions(){return [...state.sessions].sort((a,b)=>b.date.localeCompare(a.date));}
function historyCard(s){return `<article class="circuit-card"><div class="card-upper"><div><h3>${escapeHTML(s.circuit.name)}</h3><p class="card-sub">${escapeHTML(new Date(s.date).toLocaleString('fr-FR'))}</p></div><span class="pill ${s.complete?'green':'blue'}">${s.complete?'Terminée':'Interrompue'}</span></div><p>${s.rounds} tour(s) complet(s) · ${s.performed.length} exercices validés · ${formatDuration(s.duration)}</p><div class="card-actions"><button class="btn primary tiny" data-action="history-detail" data-id="${escapeHTML(s.id)}">Détails</button><button class="btn secondary tiny" data-action="history-copy" data-id="${escapeHTML(s.id)}" ${s.text?'':'disabled'}>Copier</button><button class="btn secondary tiny" data-action="history-launch" data-id="${escapeHTML(s.id)}">Relancer</button></div></article>`;}
function renderHistory(){view.innerHTML=`<div class="eyebrow">SUIVI DES ENTRAÎNEMENTS</div><div class="page-heading"><div><h1>Historique<span style="color:var(--green)">.</span></h1><p>Les séances réellement réalisées.</p></div></div><div class="card-list">${state.sessions.length?sortedSessions().map(historyCard).join(''):'<div class="empty"><h2>Aucune séance</h2><p>Termine ou arrête un entraînement pour le retrouver ici.</p></div>'}</div>`;}
async function saveHistory(record){await putOne('sessions',record);state.sessions=state.sessions.filter(s=>s.id!==record.id).concat(record);}
function historyDetail(s){openModal(`${modalHeader('HISTORIQUE',s.circuit.name)}<div class="modal-body"><p>${s.complete?'Séance terminée':'Séance interrompue'} · ${formatDuration(s.duration)} · ${s.rounds} tours complets</p><pre style="white-space:pre-wrap">${escapeHTML(s.text||'Aucun exercice validé')}</pre><p class="card-sub">Relancer ou enregistrer reprend le circuit prévu, pas uniquement les exercices terminés.</p></div><div class="modal-foot"><button class="btn secondary" data-action="history-model" data-id="${escapeHTML(s.id)}">Enregistrer comme circuit</button><button class="btn primary" data-action="history-copy" data-id="${escapeHTML(s.id)}" ${s.text?'':'disabled'}>Copier</button></div>`);}
function downloadJSON(data,name){const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),10000);}
async function loadState(){[state.exercises,state.circuits,state.settings,state.sessions]=await Promise.all([getAll('exercises'),getAll('circuits'),getOne('settings','main'),getAll('sessions')]);state.exercises=state.exercises.map(enrichExercise);state.settings||={...DEFAULT_SETTINGS};}
let pendingTransfer=null, transferSequence=0;
function openTransfer(){pendingTransfer=null;transferSequence++;const html=`${modalHeader('DONNÉES','Import et sauvegarde')}<div class="modal-body"><p>Les données restent sur cet appareil. Fais une sauvegarde avant de changer d’appareil ou de restaurer un fichier.</p><button class="btn primary full" data-action="backup">Exporter la sauvegarde complète</button><hr class="soft"><label>Importer exercices, circuits ou sauvegarde JSON<input type="file" id="transfer-file" accept=".json,application/json"></label><p class="card-sub">Aucun changement avant validation et confirmation.</p><div id="transfer-preview"></div></div>`;if(modal.open)modalContent.innerHTML=html;else openModal(html);}
async function previewTransfer(file){pendingTransfer=null;const sequence=++transferSequence;const box=$('#transfer-preview');if(!box)return;box.textContent='';if(!file)return;try{if(file.size>20*1024*1024)throw Error('Fichier trop volumineux (20 Mo maximum)');const raw=JSON.parse(await file.text());if(!box.isConnected||sequence!==transferSequence)return;const plan=parseTransfer(raw,state);pendingTransfer=raw;box.innerHTML=`<div class="info-note"><strong>${plan.restore?'Restauration intégrale : remplacement des données actuelles':'Import sans écrasement'}</strong><p>${plan.exercises.length} exercices · ${plan.circuits.length} circuits · ${plan.sessions.length} séances · ${plan.skipped} doublons ignorés</p><p>${escapeHTML([...plan.exercises,...plan.circuits].slice(0,12).map(x=>x.name).join(' · '))}</p></div><button class="btn ${plan.restore?'danger':'primary'} full" data-action="confirm-transfer">${plan.restore?'Confirmer le remplacement':'Confirmer l’import'}</button>`;}catch(e){if(box.isConnected&&sequence===transferSequence)box.textContent='Fichier refusé : '+e.message;}}
async function confirmTransfer(button){if(!pendingTransfer)return;const plan=parseTransfer(pendingTransfer,state);if(plan.restore&&!confirm('Remplacer toutes les données locales par cette sauvegarde ? Exporte d’abord tes données actuelles si nécessaire.'))return;button.disabled=true;try{await applyTransfer(plan);pendingTransfer=null;await loadState();closeModal();render();toast('Données enregistrées');}finally{button.disabled=false;}}

function openModal(html) { modalContent.innerHTML = html; if(!modal.open)modal.showModal(); }
function closeModal() { if (modal.open) modal.close(); state.draftEx=null; state.draftCircuit=null; state.pickerOpen=false; state.pickerSearch=''; }
function modalHeader(label,title) { return `<div class="modal-head"><div><div class="eyebrow">${label}</div><h2>${escapeHTML(title)}</h2></div><button type="button" class="icon-button" data-action="close-modal" aria-label="Fermer">${glyph('close')}</button></div>`; }
function formField(label,name,value,options='') {
  return `<div class="field"><label for="f-${name}">${label}</label><input id="f-${name}" name="${name}" value="${escapeHTML(value)}" ${options}></div>`;
}
function optionsFor(list,value) { return list.map(x => `<option value="${x.id}" ${x.id===value?'selected':''}>${escapeHTML(x.label)}</option>`).join(''); }
function openExercise(ex=null) {
  const isNew = !ex;
  state.draftEx = ex ? structuredClone(ex) : {id:uid(),name:'',categories:['core'],equipment:'bodyweight',mode:'reps',value:12,difficulty:1,wrist:'unknown',instructions:'',favorite:false,archived:false,illustration:null,createdAt:now(),updatedAt:now()};
  const x = enrichExercise(state.draftEx);
  openModal(`${modalHeader('BIBLIOTHÈQUE',isNew?'Nouvel exercice':'Modifier l’exercice')}
    <form id="exercise-form"><div class="modal-body"><div class="form-grid">
      <div class="field full"><label for="ex-name">Nom de l’exercice (anglais) *</label><input id="ex-name" name="name" maxlength="90" required value="${escapeHTML(x.name)}" placeholder="Ex. Hanging Knee Raises" autocomplete="off"></div>
      <div class="field full"><span class="field-label">Catégories (facultatif)</span><div class="checkbox-grid">${CATEGORIES.map(c=>`<label class="checkbox-pill"><input type="checkbox" name="categories" value="${c.id}" ${x.categories.includes(c.id)?'checked':''}> ${escapeHTML(c.label)}</label>`).join('')}</div></div>
      <div class="field"><label for="ex-equipment">Matériel</label><select name="equipment" id="ex-equipment"><option value="" ${!x.equipment?'selected':''}>Non renseigné</option>${optionsFor(EQUIPMENT,x.equipment)}</select></div>
      <div class="field"><label for="ex-mode">Type d’exercice</label><select name="mode" id="ex-mode"><option value="reps" ${x.mode==='reps'?'selected':''}>Répétitions</option><option value="time" ${x.mode==='time'?'selected':''}>Durée (secondes)</option></select></div>
      <div class="field"><label for="ex-value">Valeur par défaut</label><input name="value" id="ex-value" type="number" min="1" max="10000" step="1" required value="${x.value}"></div>
      <div class="field"><label for="ex-difficulty">Difficulté</label><select name="difficulty" id="ex-difficulty"><option value="" ${!x.difficulty?'selected':''}>Non renseigné</option><option value="1" ${x.difficulty===1?'selected':''}>Niveau 1</option><option value="2" ${x.difficulty===2?'selected':''}>Niveau 2</option></select></div>
      <div class="field"><label for="ex-wrist">Sollicitation des poignets</label><select name="wrist" id="ex-wrist">${optionsFor(WRIST,x.wrist)}</select><span class="field-hint">Indicatif, pas un avis médical.</span></div>
      ${[['knee','Genoux'],['back','Lombaires']].map(([key,label])=>`<div class="field"><label for="ex-${key}">${label} — sollicitation</label><select name="${key}" id="ex-${key}">${optionsFor(WRIST,x[key])}</select></div>`).join('')}
      <div class="field full"><p class="field-hint">Bornes du générateur (répétitions ou secondes selon le type). Vide = automatique, 50 à 150 % de la valeur par défaut.</p></div>
      ${[['minValue','Minimum'],['maxValue','Maximum']].map(([key,label])=>formField(label,key,x[key]??'',`type="number" min="1" max="10000" step="1" placeholder="${key==='minValue'?bounds(x).min:bounds(x).max}"`)).join('')}
      <div class="field"><label class="checkbox-pill" style="margin-top:24px"><input name="favorite" type="checkbox" ${x.favorite?'checked':''}> Favori</label></div>
      <div class="field full"><label for="ex-instructions">Consignes courtes (français)</label><textarea id="ex-instructions" name="instructions" maxlength="1200" placeholder="Consigne de réalisation…">${escapeHTML(x.instructions)}</textarea></div>
      <div class="field full"><h3>Fiche facultative</h3></div>
      ${PROFILE_FIELDS.map(([key,label])=>`<div class="field full"><label>${label}<textarea name="${key}" maxlength="2000">${escapeHTML(x[key])}</textarea></label></div>`).join('')}
      <div class="field full"><label>Illustration personnelle (PNG, JPEG, WebP)<input type="file" name="profileImage" accept="image/png,image/jpeg,image/webp"></label><label class="checkbox-pill"><input type="checkbox" name="removeIllustration"> Retirer l’illustration</label></div>
    </div></div><div class="modal-foot"><button type="button" class="btn ghost" data-action="close-modal">Annuler</button><button type="submit" class="btn primary">${glyph('check')} Enregistrer</button></div></form>`);
  $('#ex-name').focus();
}
async function saveExercise(form) {
  const data = new FormData(form), x = state.draftEx;
  const name = String(data.get('name') || '').trim().replace(/\s+/g,' ');
  const categories = data.getAll('categories');
  const value = Number(data.get('value'));
  if (!name || name.length>90) throw new Error('Indique un nom de 1 à 90 caractères.');
  if (!Number.isInteger(value) || value<1 || value>10000) throw new Error('La valeur doit être un nombre entier de 1 à 10 000.');
  if (state.exercises.some(other => other.id !== x.id && other.name.toLocaleLowerCase() === name.toLocaleLowerCase())) throw new Error('Un exercice porte déjà ce nom.');
  const minValue=data.get('minValue')===''?null:Number(data.get('minValue')),maxValue=data.get('maxValue')===''?null:Number(data.get('maxValue'));
  if((minValue!==null&&(!Number.isInteger(minValue)||minValue<1||minValue>value))||(maxValue!==null&&(!Number.isInteger(maxValue)||maxValue<value||maxValue>10000)))throw Error('Les bornes doivent encadrer la valeur par défaut.');
  const updated = {...x,minValue,maxValue,knee:data.get('knee'),back:data.get('back'),name,categories,equipment:data.get('equipment')||null,mode:data.get('mode'),value,
    difficulty:data.get('difficulty')?Number(data.get('difficulty')):null,wrist:data.get('wrist'),instructions:String(data.get('instructions')||'').trim(),favorite:data.has('favorite'),updatedAt:now()};
  for(const [key] of PROFILE_FIELDS)updated[key]=String(data.get(key)??'').trim();
  if(data.has('removeIllustration'))updated.illustration=null;
  const image=data.get('profileImage');if(image?.size){if(image.size>1024*1024||!['image/png','image/jpeg','image/webp'].includes(image.type))throw Error('Illustration : PNG, JPEG ou WebP, 1 Mo maximum.');updated.illustration=await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=()=>reject(Error('Lecture de l’image impossible'));reader.readAsDataURL(image);});}
  await putOne('exercises',updated);
  state.exercises = state.exercises.some(y=>y.id===updated.id) ? state.exercises.map(y=>y.id===updated.id?updated:y) : [...state.exercises,updated];
  closeModal(); render(); toast('Exercice enregistré');
}
async function deleteExercise(id) {
  const ex = byId(id); if(!ex) return;
  const referenced = state.circuits.some(c=>c.items.some(item=>item.exerciseId===id))||state.sessions.some(s=>s.circuit.items.some(item=>item.exerciseId===id));
  if (referenced) {
    if (ex.archived) { toast('Exercice utilisé dans un circuit : suppression impossible.'); return; }
    if (!confirm(`« ${ex.name} » est utilisé dans un circuit. L’archiver pour le retirer de la bibliothèque sans casser les circuits ?`)) return;
    const updated={...ex,archived:true,updatedAt:now()}; await putOne('exercises',updated);
    state.exercises=state.exercises.map(y=>y.id===id?updated:y); render(); toast('Exercice archivé (circuits préservés)'); return;
  }
  if(!confirm(`Supprimer définitivement « ${ex.name} » ?`)) return;
  await deleteOne('exercises',id); state.exercises=state.exercises.filter(y=>y.id!==id); render(); toast('Exercice supprimé');
}
async function restoreExercise(id) {
  const ex=byId(id); if(!ex) return;
  const updated={...ex,archived:false,updatedAt:now()}; await putOne('exercises',updated);
  state.exercises=state.exercises.map(y=>y.id===id?updated:y); render(); toast('Exercice restauré');
}
async function toggleExerciseFavorite(id) {
  const ex=byId(id); if(!ex) return;
  const updated={...ex,favorite:!ex.favorite,updatedAt:now()}; await putOne('exercises',updated);
  state.exercises=state.exercises.map(y=>y.id===id?updated:y); render();
}

function openGenerator(){
 const c={...DEFAULT_CRITERIA,...state.settings.generator};
 const html=`${modalHeader('GÉNÉRATEUR','Créer une séance')}<form id="generator-form"><div class="modal-body"><div class="form-grid"><label>Durée cible<select name="minutes">${[10,15,20,30].map(n=>`<option value="${n}" ${n===c.minutes?'selected':''}>${n} min</option>`).join('')}</select></label><label>Objectif<select name="goal">${optionsFor(CATEGORIES,c.goal)}</select></label><label>Niveau maximal<select name="difficulty"><option value="1" ${c.difficulty===1?'selected':''}>1 — Débutant</option><option value="2" ${c.difficulty===2?'selected':''}>2 — Intermédiaire (inclut 1)</option></select></label></div><div class="modal-section"><h3>Matériel disponible</h3>${EQUIPMENT.map(e=>`<label class="checkbox-pill"><input type="checkbox" name="equipment" value="${e.id}" ${e.id==='bodyweight'?'checked disabled':c.equipment.includes(e.id)?'checked':''}> ${escapeHTML(e.label)}</label>`).join('')}</div><div class="modal-section"><label class="checkbox-pill"><input type="checkbox" name="limitWrist" ${c.limitWrist?'checked':''}> Limiter la sollicitation des poignets</label><label class="checkbox-pill"><input type="checkbox" name="limitKnee" ${c.limitKnee?'checked':''}> Limiter la sollicitation des genoux</label><label class="checkbox-pill"><input type="checkbox" name="limitBack" ${c.limitBack?'checked':''}> Limiter la sollicitation des lombaires</label><p class="field-hint">Uniquement les exercices classés faibles. Ce filtre ne garantit pas l’absence de douleur.</p></div><p id="generator-count" class="info-note" aria-live="polite"></p><p id="generator-error" role="alert" class="field-hint"></p></div><div class="modal-foot"><button type="button" class="btn ghost" data-action="close-modal">Annuler</button><button type="button" class="btn primary" data-action="generate-now">Générer</button></div></form>`;
 if(modal.open)modalContent.innerHTML=html;else openModal(html);
 updateGeneratorCount();
}
function readCriteria(f){const d=new FormData(f);return {minutes:Number(d.get('minutes')),goal:d.get('goal'),difficulty:Number(d.get('difficulty')),equipment:['bodyweight',...d.getAll('equipment')],limitWrist:d.has('limitWrist'),limitKnee:d.has('limitKnee'),limitBack:d.has('limitBack')};}
function updateGeneratorCount(){const f=$('#generator-form');if(f)$('#generator-count').textContent=`${eligibleExercises(state.exercises,readCriteria(f)).length} exercices compatibles avec tes critères.`;}
async function runGenerator(){
 const f=$('#generator-form');if(!f)return;const c=readCriteria(f);
 const settings={...state.settings,generator:c};await putOne('settings',settings);state.settings=settings;
 try{const result=generateCircuit(state.exercises,c,settings);openCircuit({...result,id:uid(),name:`${catLabel(c.goal)} ${c.minutes} min`,favorite:false,createdAt:now(),updatedAt:now(),generatedCriteria:c,items:result.items.map(x=>({...x,id:uid()}))});}catch(e){$('#generator-error').textContent=e.message;}
}
function replaceGenerated(id){const c=state.draftCircuit;if(!c?.generatedCriteria)return;const item=c.items.find(x=>x.id===id);if(!item)return;const used=new Set(c.items.map(x=>x.exerciseId));const old=byId(item.exerciseId);let pool=eligibleExercises(state.exercises,c.generatedCriteria).filter(x=>!used.has(x.id));if(c.generatedCriteria.goal==='full'){const g=e=>['upper','lower','core','full','mobility'].find(k=>e?.categories.includes(k));pool=pool.filter(x=>g(x)===g(old));}if(!pool.length){toast('Aucun remplacement compatible disponible.',true);return;}const e=pool[Math.floor(Math.random()*pool.length)];Object.assign(item,{exerciseId:e.id,mode:e.mode,value:e.value});updateEditorItems();}
function newCircuit() {
  const s=state.settings;
  openCircuit({id:uid(),name:'',rounds:s.rounds,restExercise:s.restExercise,restRound:s.restRound,preparation:s.preparation,favorite:false,items:[],createdAt:now(),updatedAt:now()});
}
function openCircuit(c) {
  state.draftCircuit=structuredClone(c); state.pickerOpen=false;state.pickerSearch=''; renderCircuitEditor();
}
function renderCircuitEditor() {
  const c=state.draftCircuit; if(!c) return;
  const exists=state.circuits.some(x=>x.id===c.id);
  const html=`${modalHeader('ÉDITEUR DE CIRCUITS',exists?'Modifier le circuit':'Nouveau circuit')}
    <form id="circuit-form"><div class="modal-body">
      <div class="form-grid"><div class="field full"><label for="c-name">Nom du circuit *</label><input id="c-name" name="name" maxlength="90" required value="${escapeHTML(c.name)}" placeholder="Ex. Core 15 minutes" autocomplete="off"></div>
        ${formField('Nombre de tours','rounds',c.rounds,'type="number" min="1" max="100" step="1" required')}
        ${formField('Repos entre exercices (s)','restExercise',c.restExercise,'type="number" min="0" max="3600" step="1" required')}
        ${formField('Repos entre tours (s)','restRound',c.restRound,'type="number" min="0" max="3600" step="1" required')}
        ${formField('Préparation (s)','preparation',c.preparation,'type="number" min="0" max="3600" step="1" required')}
        <div class="field full"><label class="checkbox-pill"><input type="checkbox" name="favorite" ${c.favorite?'checked':''}> Circuit favori</label></div>
      </div>
      ${c.generatedCriteria?`<div class="info-note">Circuit généré · cible ${c.generatedCriteria.minutes} min. Tu peux modifier librement le résultat. <button type="button" class="btn secondary tiny" data-action="regenerate">Régénérer</button></div>`:""}<div class="modal-section"><h3>Exercices · <span id="item-count">${c.items.length}</span></h3>
        <div class="editor-items" id="editor-items">${renderCircuitItems(c)}</div>
        <button type="button" class="btn secondary full" data-action="toggle-picker">${glyph('plus')} Ajouter un exercice</button>
        <div id="exercise-picker">${state.pickerOpen?renderPicker():''}</div>
        <div class="editor-summary"><span>Durée estimée</span><strong id="estimated-time">${formatDuration(estimateSeconds(c))}</strong></div>
        <p class="field-hint">${c.generatedCriteria?'La cible est indicative : vérifie la durée estimée ci-dessus. ':''}${guided(c)?'Estimation selon le rythme de chaque section,':'Estimation à 3 s par répétition,'} préparation incluse dans les transitions, sans repos final.</p>
      </div>
    </div><div class="modal-foot"><button type="button" class="btn ghost" data-action="close-modal">Annuler</button><button type="button" class="btn secondary" data-action="launch-draft">Lancer sans enregistrer</button><button type="submit" class="btn primary">${glyph('check')} Enregistrer</button></div></form>`;
  if (modal.open) modalContent.innerHTML=html; else openModal(html);
}
function renderCircuitItems(c) {
  if(!c.items.length) return `<div class="empty compact"><p>Ajoute au moins un exercice pour construire ton circuit.</p></div>`;
  return c.items.map((item,index)=> {
    const ex=byId(item.exerciseId);
    const name=(ex&&guided(c)?guide(ex).name:ex?.name) || 'Exercice introuvable';
    const title=guided(c)&&section(item.exerciseId);
    return `${title&&title!==section(c.items[index-1]?.exerciseId)?'<h3>'+title+'</h3>':''}<div class="editor-item"  data-item-id="${escapeHTML(item.id)}">
      <div class="editor-item-top"><span class="pill green">${index+1}</span><span class="editor-item-name">${ex?`<button type="button" class="profile-link" data-action="exercise-profile" data-id="${escapeHTML(ex.id)}">${escapeHTML(name)} ⓘ</button>`:escapeHTML(name)}${ex?.archived?' <span class="pill blue">Archivé</span>':''}</span>
        <div class="editor-controls">${c.generatedCriteria?`<button type="button" data-action="replace-generated" data-id="${escapeHTML(item.id)}" title="Remplacer" aria-label="Remplacer ${escapeHTML(name)}">↻</button>`:""}<button type="button" data-action="move-item-up" data-id="${escapeHTML(item.id)}" title="Monter" aria-label="Monter ${escapeHTML(name)}" ${index===0?'disabled':''}>↑</button><button type="button" data-action="move-item-down" data-id="${escapeHTML(item.id)}" title="Descendre" aria-label="Descendre ${escapeHTML(name)}" ${index===c.items.length-1?'disabled':''}>↓</button><button type="button" data-action="remove-item" data-id="${escapeHTML(item.id)}" title="Retirer" aria-label="Retirer ${escapeHTML(name)}">×</button></div>
      </div><div class="editor-item-bottom"><div class="field"><label for="item-${escapeHTML(item.id)}">${item.mode==='time'?'Secondes':'Répétitions'}</label><input id="item-${escapeHTML(item.id)}" data-item-value="${escapeHTML(item.id)}" type="number" min="1" max="10000" step="1" required value="${item.value}"></div><span>Valeur propre à ce circuit</span></div>
    </div>`;
  }).join('');
}
function renderPicker() {
  const matches=sortByName(state.exercises.filter(x=>!x.archived && x.name.toLowerCase().includes(state.pickerSearch.toLowerCase())));
  return `<div class="picker"><div class="searchbox">${glyph('search')}<input type="search" id="picker-search" placeholder="Chercher dans la bibliothèque…" value="${escapeHTML(state.pickerSearch)}" aria-label="Chercher un exercice"></div>
    <div class="picker-list" id="picker-list">${matches.length ? matches.map(x=>`<button type="button" class="picker-option" data-action="add-item" data-id="${escapeHTML(x.id)}">${escapeHTML(x.name)}<span>${formatValue(x.mode,x.value)} ＋</span></button>`).join('') : '<p class="card-sub">Aucun résultat.</p>'}</div></div>`;
}
function renderPickerList() {
  const root=$('#picker-list'); if(!root) return;
  const matches=sortByName(state.exercises.filter(x=>!x.archived && x.name.toLowerCase().includes(state.pickerSearch.toLowerCase())));
  root.innerHTML=matches.length ? matches.map(x=>`<button type="button" class="picker-option" data-action="add-item" data-id="${escapeHTML(x.id)}">${escapeHTML(x.name)}<span>${formatValue(x.mode,x.value)} ＋</span></button>`).join('') : '<p class="card-sub">Aucun résultat.</p>';
}
function updateEditorItems() {
  const c=state.draftCircuit; if(!c)return;
  const list=$('#editor-items');if(list)list.innerHTML=renderCircuitItems(c);
  const count=$('#item-count');if(count)count.textContent=String(c.items.length);
  updateEstimate();
}
function updateEstimate() {
  const target=$('#estimated-time'); if (target && state.draftCircuit) target.textContent=formatDuration(estimateSeconds(state.draftCircuit));
}
function updateDraftFromElement(input) {
  const c=state.draftCircuit; if(!c) return;
  if (input.dataset.itemValue) {
    const item=c.items.find(x=>x.id===input.dataset.itemValue);
    if(item) item.value=Number(input.value);
  } else if(input.name==='favorite') { c.favorite=input.checked; }
  else if(['rounds','restExercise','restRound','preparation'].includes(input.name)) c[input.name]=Number(input.value);
  else if(input.name==='name') c.name=input.value;
  updateEstimate();
}
function moveItem(id,direction) {
  const c=state.draftCircuit; const i=c?.items.findIndex(x=>x.id===id);
  if(i<0) return; const other=i+direction; if(other<0 || other>=c.items.length)return;
  [c.items[i],c.items[other]]=[c.items[other],c.items[i]];
  updateEditorItems();
}
async function saveCircuit(form) {
  const c=state.draftCircuit;if(!c)return;
  const formData=new FormData(form);const name=String(formData.get('name')||'').trim().replace(/\s+/g,' ');
  if(!name || name.length>90) throw new Error('Donne un nom au circuit (90 caractères max).');
  if(!c.items.length) throw new Error('Ajoute au moins un exercice au circuit.');
  for(const [key,min,max] of [['rounds',1,100],['restExercise',0,3600],['restRound',0,3600],['preparation',0,3600]]) {
    const val=Number(formData.get(key)); if(!Number.isInteger(val)||val<min||val>max) throw new Error(`Valeur invalide pour « ${key} ».`); c[key]=val;
  }
  for(const item of c.items) {
    const field=form.querySelector(`[data-item-value="${CSS.escape(item.id)}"]`);
    const value=Number(field?.value);
    if(!Number.isInteger(value)||value<1||value>10000) throw new Error('Chaque exercice nécessite une valeur entière comprise entre 1 et 10 000.');
    item.value=value;
    if(!byId(item.exerciseId)) throw new Error('Un exercice du circuit est introuvable.');
  }
  const updated={...c,name,favorite:formData.has('favorite'),updatedAt:now()};
  await putOne('circuits',updated);
  state.circuits=state.circuits.some(x=>x.id===updated.id)?state.circuits.map(x=>x.id===updated.id?updated:x):[...state.circuits,updated];
  closeModal();state.tab='circuits';setTab('circuits');toast('Circuit enregistré');
}
async function toggleCircuitFavorite(id) {
  const c=state.circuits.find(x=>x.id===id);if(!c)return;
  const updated={...c,favorite:!c.favorite,updatedAt:now()};await putOne('circuits',updated);
  state.circuits=state.circuits.map(x=>x.id===id?updated:x);render();
}
async function duplicateCircuit(id) {
  const c=state.circuits.find(x=>x.id===id);if(!c)return;
  // Copie profonde : nouveaux identifiants pour le circuit et ses lignes.
  const duplicate=copyCircuit(c); await putOne('circuits',duplicate);
  state.circuits.push(duplicate);render();toast('Circuit dupliqué');
}
async function deleteCircuit(id) {
  const c=state.circuits.find(x=>x.id===id);if(!c)return;
  if(!confirm(`Supprimer le circuit « ${c.name} » ? Les exercices de la bibliothèque sont conservés.`))return;
  await deleteOne('circuits',id);state.circuits=state.circuits.filter(x=>x.id!==id);render();toast('Circuit supprimé');
}
async function copyText(text) {
  try {
    if(!navigator.clipboard?.writeText) throw new Error('Presse-papiers non disponible');
    await navigator.clipboard.writeText(text);toast('Texte copié');
  } catch {
    // Le contenu reste accessible même lorsque le navigateur refuse l'accès au presse-papiers.
    openModal(`${modalHeader('EXPORT TEXTE','Copie manuelle')}<div class="modal-body"><p class="card-sub" style="margin-bottom:10px">Sélectionne le texte pour le copier.</p><textarea id="copy-fallback" readonly style="min-height:180px">${escapeHTML(text)}</textarea></div><div class="modal-foot"><button class="btn primary full" data-action="close-modal">Fermer</button></div>`);
    $('#copy-fallback').focus();$('#copy-fallback').select();
  }
}
function openSettings() {
  const s=state.settings;
  openModal(`${modalHeader('PRÉFÉRENCES','Réglages')}<form id="settings-form"><div class="modal-body"><p class="card-sub" style="margin-bottom:19px">Valeurs proposées pour la création d’un nouveau circuit. Les circuits déjà enregistrés ne changent pas.</p>
    <div class="form-grid">${formField('Tours par défaut','rounds',s.rounds,'type="number" min="1" max="100" required')}${formField('Repos entre exercices (s)','restExercise',s.restExercise,'type="number" min="0" max="3600" required')}${formField('Repos entre tours (s)','restRound',s.restRound,'type="number" min="0" max="3600" required')}${formField('Préparation (s)','preparation',s.preparation,'type="number" min="0" max="3600" required')}</div>
    <hr class="soft"><label class="checkbox-pill"><input type="checkbox" name="voice" ${s.voice!==false?'checked':''}> Annonces vocales</label><label class="checkbox-pill"><input type="checkbox" name="sound" ${s.sound!==false?'checked':''}> Signaux sonores</label><div class="form-grid" style="margin-top:16px"><label>Voix anglaise<select name="voiceURI" id="voice-select"></select></label><label>Vitesse<select name="voiceRate">${[.7,.8,.9,1,1.1,1.2,1.3].map(n=>`<option value="${n}" ${voiceRate(s.voiceRate)===n?'selected':''}>${n.toFixed(1)}×</option>`).join('')}</select></label></div><button type="button" class="btn secondary full" style="margin-top:12px" data-action="preview-voice">Écouter la voix</button><p class="card-sub" id="voice-status" style="margin-top:8px"></p><hr class="soft"><button type="button" class="btn secondary full" data-action="open-transfer">Import et sauvegarde JSON</button><div class="card-sub">Version 1.2 · Stockage local IndexedDB · Aucun compte ni synchronisation des données personnelles.</div>
    <div class="info-note"><strong>Important :</strong> les données de cette version restent dans le navigateur. Exporte régulièrement une sauvegarde JSON.</div>
    </div><div class="modal-foot"><button type="button" class="btn ghost" data-action="close-modal">Annuler</button><button type="submit" class="btn primary">Enregistrer</button></div></form>`);
}
function refreshVoices(){
 const select=$('#voice-select');if(!select)return;const previous=select.dataset.ready?select.value:(state.settings.voiceURI||'');
 const voices=englishVoices(globalThis.speechSynthesis?.getVoices()||[]);select.replaceChildren(new Option('Automatique (recommandé)',''));
 for(const v of voices)select.add(new Option(`${v.name} · ${v.lang}${v.localService?' · locale':''}`,v.voiceURI));
 if(previous&&!voices.some(v=>v.voiceURI===previous))select.add(new Option('Voix enregistrée (indisponible)',previous));
 select.value=previous;select.dataset.ready='1';$('#voice-status').textContent=voices.length?`${voices.length} voix anglaises disponibles. Les voix locales peuvent fonctionner hors ligne.`:'Aucune voix anglaise listée pour le moment. Le navigateur peut utiliser sa voix par défaut.';
}
async function saveSettings(form) {
  const data=new FormData(form);const next={...state.settings};
  for(const [key,min,max] of [['rounds',1,100],['restExercise',0,3600],['restRound',0,3600],['preparation',0,3600]]) {
    const n=Number(data.get(key)); if(!Number.isInteger(n)||n<min||n>max) throw new Error(`Valeur invalide : ${key}`); next[key]=n;
  }
  next.voiceURI=String(data.get('voiceURI')||'');next.voiceRate=voiceRate(data.get('voiceRate'));next.voice=data.has('voice');next.sound=data.has('sound');await putOne('settings',next);state.settings=next;closeModal();render();toast('Réglages enregistrés');
}

async function handleAction(button) {
  const a=button.dataset.action, id=button.dataset.id;
  switch(a) {
    case 'launch-draft':{const form=$('#circuit-form');if(!form?.reportValidity())return;const c=structuredClone(state.draftCircuit);if(!c.items.length)throw Error('Ajoute un exercice');const fd=new FormData(form);c.name=String(fd.get('name'));for(const k of ['rounds','restExercise','restRound','preparation'])c[k]=Number(fd.get(k));closeModal();launchWorkout(c,state.exercises,state.settings,()=>render(),copyText,saveHistory);return;}
    case 'launch-circuit':{const c=state.circuits.find(x=>x.id===id);if(c)launchWorkout(c,state.exercises,state.settings,()=>render(),copyText,saveHistory);return;}
    case 'open-shared':return openShared();
    case 'import-bloc':
      for(const field of modalContent.querySelectorAll('#shared-list input'))field.checked=field.dataset.kind==='circuits'&&field.value==='shared-bloc-warmup';
      updateSharedPreview();
      return confirmShared(button);
    case 'confirm-shared':return confirmShared(button);
    case 'open-transfer':return openTransfer();
    case 'backup':return downloadJSON(makeBackup(state),`circuit-training-${now().slice(0,10)}.json`);
    case 'confirm-transfer':return confirmTransfer(button);
    case 'history-detail':{const s=state.sessions.find(x=>x.id===id);if(s)historyDetail(s);return;}
    case 'history-copy':{const s=state.sessions.find(x=>x.id===id);if(s?.text)return copyText(s.text);return;}
    case 'history-launch':{const s=state.sessions.find(x=>x.id===id);if(s){closeModal();launchWorkout(s.circuit,s.exercises,state.settings,()=>render(),copyText,saveHistory);}return;}
    case 'history-model':{const s=state.sessions.find(x=>x.id===id);if(!s)return;for(const e of s.exercises)if(!byId(e.id)){const existing=state.exercises.find(x=>x.name.toLowerCase()===e.name.toLowerCase());if(existing)throw Error('Un exercice historique porte le même nom qu’un exercice actuel : modifie la bibliothèque avant de restaurer le modèle.');await putOne('exercises',e);state.exercises.push(e);}return openCircuit({...s.circuit,id:uid(),favorite:false,createdAt:now(),updatedAt:now()});}
    case 'exercise-profile':return showProfile(byId(id));
    case 'new-exercise':return openExercise();
    case 'edit-exercise':return openExercise(byId(id));
    case 'delete-exercise':return deleteExercise(id);
    case 'restore-exercise':return restoreExercise(id);
    case 'toggle-ex-fav':return toggleExerciseFavorite(id);
    case 'filter-category':state.category=button.dataset.category;return renderExercises();
    case 'filter-mode':state.mode=button.dataset.mode;return renderExercises();
    case 'new-circuit':return newCircuit();
    case 'open-generator':return openGenerator();
    case 'generate-now':return runGenerator();
    case 'replace-generated':return replaceGenerated(id);
    case 'regenerate':return openGenerator();
    case 'edit-circuit':return openCircuit(state.circuits.find(c=>c.id===id));
    case 'delete-circuit':return deleteCircuit(id);
    case 'duplicate-circuit':return duplicateCircuit(id);
    case 'toggle-circuit-fav':return toggleCircuitFavorite(id);
    case 'copy-circuit':{const c=state.circuits.find(x=>x.id===id);if(c)return copyText(formatCircuit(c,state.exercises));return;}
    case 'show-circuits':return setTab('circuits');
    case 'close-modal':return closeModal();
    case 'open-settings':openSettings();refreshVoices();return;
    case 'preview-voice':{const f=$('#settings-form');if(!f)return;const d=new FormData(f);speakEnglish('Get ready. Five pull-ups. Three, two, one. Go!',{voiceURI:d.get('voiceURI'),voiceRate:d.get('voiceRate')},()=>toast('Lecture vocale indisponible.',true));return;}
    case 'toggle-picker':state.pickerOpen=!state.pickerOpen;$('#exercise-picker').innerHTML=state.pickerOpen?renderPicker():'';if(state.pickerOpen)$('#picker-search')?.focus();return;
    case 'add-item':{const x=byId(id);if(!x||!state.draftCircuit)return;state.draftCircuit.items.push({id:uid(),exerciseId:x.id,mode:x.mode,value:x.value});updateEditorItems();toast(`${x.name} ajouté`);return;}
    case 'move-item-up':return moveItem(id,-1);
    case 'move-item-down':return moveItem(id,1);
    case 'remove-item':{const c=state.draftCircuit;if(!c)return;c.items=c.items.filter(x=>x.id!==id);updateEditorItems();return;}
  }
}
function attachEvents() {
  document.addEventListener('click',async event=>{
    const tab=event.target.closest('button[data-tab]');if(tab){setTab(tab.dataset.tab);return;}
    const button=event.target.closest('button[data-action]');if(!button)return;
    try{await handleAction(button);}catch(err){console.error(err);toast(err.message||'Une erreur est survenue.',true);}
  });
  document.addEventListener('input',event=>{
    const input=event.target;
    if(input.id==='exercise-search'){state.search=input.value;renderExerciseResults();return;}
    if(input.id==='picker-search'){state.pickerSearch=input.value;renderPickerList();return;}
    if(state.draftCircuit && input.closest('#circuit-form')) updateDraftFromElement(input);
  });
  document.addEventListener('change',event=>{
    if(event.target.closest('#shared-list')){updateSharedPreview();return;}
    if(event.target.id==='transfer-file'){previewTransfer(event.target.files[0]);return;}
    if(event.target.closest('#generator-form'))updateGeneratorCount();
    if(state.draftCircuit && event.target.closest('#circuit-form')) updateDraftFromElement(event.target);
  });
  document.addEventListener('submit',async event=>{
    if(!['exercise-form','circuit-form','settings-form'].includes(event.target.id))return;
    event.preventDefault();
    const submit=event.target.querySelector('button[type="submit"]');if(submit)submit.disabled=true;
    try{
      if(event.target.id==='exercise-form')await saveExercise(event.target);
      if(event.target.id==='circuit-form')await saveCircuit(event.target);
      if(event.target.id==='settings-form')await saveSettings(event.target);
    }catch(error){console.error(error);toast(error.message||'Erreur lors de l’enregistrement',true);}
    finally {if(submit?.isConnected)submit.disabled=false;}
  });
  modal.addEventListener('cancel',event=>{if(sharedImporting)event.preventDefault();});
  modal.addEventListener('close',()=>{if($('#settings-form'))globalThis.speechSynthesis?.cancel();state.draftEx=null;state.draftCircuit=null;state.pickerOpen=false;state.pickerSearch='';});
}
async function start() {
  attachEvents();
  globalThis.speechSynthesis?.addEventListener('voiceschanged',refreshVoices);
  try {
    await openDB();
    await updateBlocWarmup();
    await loadState();render();
    void refreshShared();
    document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&Date.now()-sharedLastCheck>30000&&!sharedImporting)void refreshShared();});
    if('serviceWorker' in navigator && location.protocol!=='file:') {
      navigator.serviceWorker.register('./sw.js').catch(error=>console.info('Mode hors ligne indisponible :',error));
    }
  }catch(error){console.error(error);view.innerHTML=`<div class="error-panel"><h2>Stockage local indisponible</h2><p>${escapeHTML(error.message)}</p><p>Ouvre l’application dans Safari ou Chrome avec une adresse HTTPS ou localhost, sans navigation privée.</p></div>`;}
}
start();
