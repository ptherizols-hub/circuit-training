import {equipmentFor,preparation} from './gear.js';
import {guided,number,section,guide,stages} from './bloc.js';
import {drawing} from './diagrams.js';
import {showProfile} from './profiles.js';
import { speakEnglish, cancelSpeech } from './audio.js';
import {sessionRecord} from './transfer.js';
import {Session} from './session.js';
export function launchWorkout(circuit,exercises,settings,onClose,copyText,onSave){
 const warmup=guided(circuit);
 let stage=0;
 const d=document.createElement('dialog');d.className='workout-dialog';document.body.append(d);
 const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 let session, timer, lastKey='', lastAnnounced=-1, lastCount=null, half=false, lock, ctx, lastTick=Date.now(), closed=false, saved=false, saving=false, profileDialog=null;
 const recordId=globalThis.crypto?.randomUUID?.()||`${Date.now()}-${Math.random()}`;
 const voice=settings.voice!==false, sound=settings.sound!==false;
 function speak(text,priority="normal"){if(voice)speakEnglish(text,warmup?{...settings,french:true}:settings,()=>{},priority);}
 function beep(high=false){if(!sound||!ctx)return;try{const o=ctx.createOscillator(),g=ctx.createGain();o.frequency.value=high?880:520;g.gain.value=.12;o.connect(g);g.connect(ctx.destination);o.start();g.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+.16);o.stop(ctx.currentTime+.18);}catch{}}
 async function wake(){try{if(navigator.wakeLock&&!document.hidden&&!closed&&session&&!session.paused&&session.ended===null&&!lock){const l=await navigator.wakeLock.request('screen');if(closed||session.paused||session.ended!==null){await l.release();return;}lock=l;l.addEventListener('release',()=>{if(lock===l)lock=null;});}}catch{}}
 function release(){if(lock){lock.release().catch(()=>{});lock=null;}}
 const describe=s=>`${s.name}, ${s.value} ${s.mode==='time'?'seconds':'repetitions'}`;
 function update(){if(closed||!session)return;const now=Date.now();if(session.ended===null&&!session.paused&&(document.hidden||now-lastTick>2500)){session.pause(lastTick);release();cancelSpeech();}lastTick=now;session.tick(now);
 const s=session.step, p=session.phase, sec=session.seconds(now), key=`${p}:${session.index}`;
 if(key!==lastKey){stage=0;if(profileDialog?.open)profileDialog.close();profileDialog=null;lastKey=key;lastCount=null;half=false;if(!session.paused){beep(p==='work'||p==='finished');if(warmup){
   if(p==='finished')speak('Séance terminée');
   else if(p!=='work'||lastAnnounced!==session.index){
     const first=stages(s.exerciseId,s.value)[0];
     speak(s.name+'. '+(s.mode==='time'?s.value+' secondes':first.label+', '+first.count+' répétitions'));
     lastAnnounced=session.index;
   }
 }else if(p==='finished')speak('Workout finished');else if(p==='work'){if(lastAnnounced!==session.index){speak(describe(s)+'. Go!');lastAnnounced=session.index;}else speak('Go!','cue');}else{speak(`${describe(s)}. ${p==='round'?'Round '+s.round+'.':p==='rest'?'Rest.':'Get ready.'}`);lastAnnounced=session.index;}}}
 if(p==='finished'){clearInterval(timer);release();if(saving)return;const persist=()=>{saving=true;const record=sessionRecord(session,exercises,recordId);Promise.resolve().then(()=>onSave(record)).then(()=>{saved=true;d.querySelector('#save-status').textContent='Séance enregistrée dans l’historique.';}).catch(err=>{d.querySelector('#save-status').textContent='Sauvegarde échouée : '+err.message;d.querySelector('[data-w=retry]').hidden=false;}).finally(()=>{saving=false;d.querySelector('[data-w=close]').disabled=false;});};d.innerHTML=`<section class="workout-panel"><div class="eyebrow">RÉSUMÉ</div><h1>${session.complete?'Séance terminée':'Séance interrompue'}</h1><p>${session.rounds} tour(s) complet(s) · ${session.done.size}/${session.steps.length} exercices validés</p><p>Durée écoulée : ${Math.round((session.ended-session.started)/1000)} s (pauses comprises)</p><pre>${esc(session.text()||'Aucun exercice validé')}</pre><button class="btn primary full" data-w="copy" ${session.done.size?'':'disabled'}>Copier la séance</button><button class="btn secondary full" data-w="close" ${saved?'':'disabled'}>Fermer</button><p id="save-status" class="card-sub">${saved?'Séance enregistrée dans l’historique.':'Enregistrement…'}</p><button class="btn secondary full" data-w="retry" hidden>Réessayer la sauvegarde</button></section>`;if(!saved)persist();return;}
 if(!session.paused&&sec!==null&&sec!==lastCount){lastCount=sec;if(sec>0&&sec<=3){beep();speak(warmup?String(sec):['','One','Two','Three'][sec],'cue');}else if(p==='work'&&!half&&s.value>=10&&sec<=Math.floor(s.value/2)){half=true;speak(warmup?'À mi-parcours':'Halfway','cue');}}
 const next=p==='work'?session.steps[session.index+1]:s;
 const phase=session.paused?'PAUSE':({prep:'PRÉPARATION',work:'EFFORT',rest:'RÉCUPÉRATION',round:'REPOS ENTRE TOURS'}[p]);
 const structure=`${key}:${session.paused}:${stage}`;
 if(warmup&&number(s.exerciseId)){
   const ex=guide(exercises.find(e=>e.id===s.exerciseId));
   const parts=stages(s.exerciseId,s.value),part=parts[stage],following=parts[stage+1];
   const timed=s.mode==='time',work=p==='work',disabled=session.paused?'disabled':'';
   const button=(action,label,style='secondary')=>`<button class="btn ${style}" data-w="${action}" ${disabled}>${esc(label)}</button>`;
   if(d.dataset.structure!==structure){
     d.dataset.structure=structure;
     d.innerHTML=`<section class="workout-panel climbing">
       <div class="workout-top"><strong>${section(s.exerciseId)} · ${session.index+1}/${session.steps.length}</strong>${button('stop','Arrêter','danger tiny').replace('disabled','')}</div>
       <h1>${esc(s.name)}</h1>
       ${equipmentFor(s.exerciseId)||`<p>${esc(ex.startPosition||'')}</p>`}
       ${drawing(number(s.exerciseId))}
       <div class="bloc-status"><b id="workout-count"></b><strong>${session.paused?'Pause':!work?'Préparation':timed?'Temps restant':esc(part.label)}</strong></div>
       <div class="bloc-note">${esc(ex.execution||ex.instructions)}</div>
       ${ex.equipment==='band'?'<small>Effort 3 à 4/10 · sans douleur ni supination forcée</small>':''}
       ${!work?button('next','Commencer maintenant','primary'):timed?'<div class="bloc-actions">'+button('extend','+ 1 min')+button('complete','Terminer cette phase','primary')+'</div>':button('validate',following?'Valider → '+following.label:'Valider les répétitions','primary')}
       <div class="bloc-actions">${button('previous','Retour','ghost')}<button class="btn secondary" data-w="pause">${session.paused?'Reprendre':'Pause'}</button>${button('skip','Passer','ghost')}</div>
       <p>${session.steps[session.index+1]?'Ensuite · '+esc(session.steps[session.index+1].name):'Dernière étape'}</p>
     </section>`;
     d.scrollTop=0;
   }
   d.querySelector('#workout-count').textContent=sec===null?part.count+' ×':Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0');
   return;
 }

 if(d.dataset.structure!==structure){d.dataset.structure=structure;d.innerHTML=`<section class="workout-panel ${p==='work'?'effort':'recovery'}"><div class="workout-top"><span>${esc(circuit.name)}</span><button class="btn danger tiny" data-w="stop">Arrêter</button></div><div class="eyebrow">Tour ${s.round}/${circuit.rounds} · Exercice ${session.index%circuit.items.length+1}/${circuit.items.length}</div><progress max="${session.steps.length}" value="${session.done.size}"></progress><div class="workout-phase">${phase}</div><h1>${esc(s.name)}</h1>${p!=='work'?'<button type="button" class="btn ghost tiny" data-w="profile">ⓘ Fiche exercice</button>':''}<div id="workout-count" class="workout-count"></div><p>${s.value} ${s.mode==='time'?'secondes':'répétitions'}</p><div class="workout-next">${next?'Suivant : '+esc(describe(next)):'Dernier exercice'}</div>${p==='work'&&s.mode==='reps'?'<button class="btn primary full" data-w="validate" '+(session.paused?'disabled':'')+'>Valider les répétitions</button>':''}<button class="btn secondary full" data-w="pause">${session.paused?'Reprendre':'Pause'}</button><div class="workout-nav"><button class="btn ghost" data-w="previous" ${session.paused?'disabled':''}>Précédent</button><button class="btn ghost" data-w="next" ${session.paused?'disabled':''}>${p==='work'?'Passer l’exercice':'Passer le repos'}</button></div><p class="card-sub">Garde cette page visible. Une interruption met la séance en pause.</p></section>`;}
 d.querySelector('#workout-count').textContent=sec===null?s.value:`${Math.floor(sec/60)}:${String(sec%60).padStart(2,'0')}`;
 }
 function close(){if(profileDialog?.open)profileDialog.close();profileDialog=null;closed=true;clearInterval(timer);release();cancelSpeech();ctx?.close().catch(()=>{});document.removeEventListener('visibilitychange',visibility);window.removeEventListener('beforeunload',before);d.close();d.remove();onClose();}
 function visibility(){if(!session||session.ended!==null)return;if(document.hidden){session.pause(Date.now());release();cancelSpeech();}lastTick=Date.now();update();}
 function before(e){if(session&&session.ended===null){e.preventDefault();e.returnValue='';}}
 d.addEventListener('cancel',e=>{e.preventDefault();if(!saving&&(!session||session.ended!==null))close();});
 d.addEventListener('click',e=>{const a=e.target.closest('[data-w]')?.dataset.w;if(!a)return;const now=Date.now();if(a==='start'){try{const AC=window.AudioContext||window.webkitAudioContext;if(AC&&sound){ctx=new AC();ctx.resume().catch(()=>{});}session=new Session(circuit,exercises,now);lastTick=now;wake();update();timer=setInterval(update,100);}catch(err){alert(err.message);close();}return;}if(a==='close'){if(!saving)close();return;}if(a==='retry'){update();return;}if(!session)return;if(a==='profile'){profileDialog=showProfile(exercises.find(e=>e.id===session.step.exerciseId));return;}if(a==='copy'){copyText(session.text());return;}if(a==='stop'){const wasPaused=session.paused;session.pause(now);if(confirm('Arrêter la séance ?'))session.finish(Date.now());else if(!wasPaused)session.resume(Date.now());lastTick=Date.now();update();return;}if(a==='pause'){if(session.paused){session.resume(now);wake();}else{session.pause(now);release();cancelSpeech();}}if(!session.paused){if(a==='validate'&&session.phase==='work'&&session.step.mode==='reps'){
 const parts=stages(session.step.exerciseId,session.step.value);
 if(warmup&&number(session.step.exerciseId)&&stage+1<parts.length){
   const part=parts[++stage];speak(part.label+', '+part.count+' répétitions');
 }else session.advance(true,now);
 }
 if(a==='extend'&&session.phase==='work'&&session.deadline!==null)session.deadline+=60000;
 if(a==='complete'&&session.phase==='work')session.advance(true,now);
 if(a==='skip'){if(session.phase!=='work')session.work(now);session.advance(false,now);}
 if(a==='next')session.next(now);if(a==='previous'){if(stage>0)stage--;else session.previous(now);}}lastTick=now;update();});
 d.innerHTML=`<section class="workout-panel"><div class="eyebrow">PRÊT À COMMENCER</div><h1>${esc(circuit.name)}</h1>${warmup?preparation(circuit):''}${warmup?'<p>Progression sans douleur, sans échec ni contraction maximale. Évite la congestion et les supinations contre résistance. Passe tout mouvement inconfortable.</p>':''}<p>${circuit.rounds} tour(s) · ${circuit.items.length} exercices</p><p>Désactive le mode silencieux de l’iPhone pour entendre les annonces. Démarre séparément ton entraînement sur Apple Watch si nécessaire.</p><button class="btn primary full" data-w="start">Démarrer</button><button class="btn ghost full" data-w="close">Annuler</button></section>`;d.showModal();document.addEventListener('visibilitychange',visibility);window.addEventListener('beforeunload',before);
}
