import {guided,section,guide} from './bloc.js';
// Pure session state machine; all times are supplied by the caller in milliseconds.
export class Session {
  constructor(circuit, exercises, now=Date.now()) {
    this.circuit=structuredClone(circuit); this.steps=[]; this.done=new Set(); this.started=now; this.ended=null;
    for(let r=0;r<circuit.rounds;r++) for(const item of circuit.items){
      const ex=exercises.find(e=>e.id===item.exerciseId); if(!ex) throw Error('Exercice introuvable');
      this.steps.push({...item,name:guided(circuit)?guide(ex).name:ex.name,round:r+1});
    }
    if(!this.steps.length) throw Error('Circuit vide');
    this.index=0; this.paused=false; this.enter('prep',circuit.preparation,now); this.tick(now);
  }
  enter(phase,seconds,now){this.phase=phase;this.deadline=seconds===null?null:now+seconds*1000;this.paused=false;this.remaining=null;}
  get step(){return this.steps[this.index]}
  seconds(now){return this.deadline===null?null:Math.ceil(Math.max(0,this.paused?this.remaining:this.deadline-now)/1000)}
  work(now){this.workStart=now;this.pauseTime=0;this.enter('work',this.step.mode==='time'?this.step.value:null,now)}
  tick(now){if(this.paused||this.deadline===null||now<this.deadline||this.ended!==null)return; if(this.phase==='work')this.advance(true,now);else this.work(now);}
  advance(completed,now){if(this.ended!==null||this.phase!=='work')return; if(completed&&guided(this.circuit)&&this.step.mode==='time')this.step.elapsed=Math.round((now-this.workStart-this.pauseTime)/1000);
  if(completed)this.done.add(this.index);else this.done.delete(this.index); if(this.index===this.steps.length-1){this.finish(now);return;} const round=this.step.round;this.index++;const between=this.step.round!==round;this.enter(between?'round':'rest',Math.max(this.circuit.preparation,between?this.circuit.restRound:this.circuit.restExercise),now);this.tick(now);}
  next(now){if(this.ended!==null)return;if(this.phase==='work')this.advance(false,now);else this.work(now);}
  previous(now){if(this.ended!==null)return;this.index=Math.max(0,this.index-1);this.done.delete(this.index);this.enter('prep',this.circuit.preparation,now);this.tick(now);}
  pause(now){if(this.paused||this.ended!==null)return;this.pauseStart=now;this.remaining=this.deadline===null?null:Math.max(0,this.deadline-now);this.paused=true;}
  resume(now){if(!this.paused)return;this.pauseTime+=now-this.pauseStart;this.deadline=this.remaining===null?null:now+this.remaining;this.paused=false;this.tick(now);}
  finish(now){this.ended=now;this.phase='finished';this.deadline=null;this.paused=false;}
  get rounds(){let count=0;for(let r=1;r<=this.circuit.rounds;r++)if(this.steps.every((s,i)=>s.round!==r||this.done.has(i)))count++;return count;}
  get complete(){return this.done.size===this.steps.length;}
  text(){if(guided(this.circuit)){
    const lines=[];let last='';
    this.steps.forEach((s,i)=>{
      if(!this.done.has(i))return;
      const title=section(s.exerciseId);
      if(title&&title!==last)lines.push(title);
      last=title;
      lines.push((s.mode==='time'?(s.elapsed??s.value)+' s':s.value+' ×')+' '+s.name);
    });
    return lines.join('\n');
  }
  const line=s=>`${s.value}${s.mode==='time'?'s':''} ${s.name}`;if(this.complete)return [`${this.rounds} ${this.rounds===1?'round':'rounds'}`,...this.steps.filter(s=>s.round===1).map(line)].join('\n');const lines=[];for(let r=1;r<=this.circuit.rounds;r++){const items=this.steps.filter((s,i)=>s.round===r&&this.done.has(i));if(items.length)lines.push(`Round ${r}${items.length===this.circuit.items.length?'':' (partial)'}`,...items.map(line));}return lines.join('\n');}
}
