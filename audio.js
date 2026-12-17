export function englishVoices(voices){return voices.filter(v=>/^en(?:[-_]|$)/i.test(v.lang)).sort((a,b)=>score(b)-score(a)||a.name.localeCompare(b.name));}
function score(v){return (v.localService?20:0)+(/premium|enhanced|natural|neural/i.test(v.name)?100:0)+(/samantha|daniel|karen|moira|tessa|serena|ava|allison|tom|alex/i.test(v.name)?30:0)-(/whisper|zarvox|bells|bad news|fred|trinoids|robot|organ|boing|bubbles/i.test(v.name)?200:0);}
export function chooseVoice(voices,uri){const list=englishVoices(voices);return list.find(v=>v.voiceURI===uri)||list[0];}
export function voiceRate(value){const n=Number(value??1);return Number.isFinite(n)?Math.min(1.3,Math.max(.7,n)):1;}
// Keep the utterance alive until the browser reports completion. Short cues never
// interrupt a higher-priority announcement (especially the next exercise name).
let activeUtterance=null;
export function cancelSpeech(){try{globalThis.speechSynthesis?.cancel();}catch{}activeUtterance=null;}
export function speakEnglish(text,settings={},onError=()=>{},priority='normal'){
 try{
  const synth=globalThis.speechSynthesis;
  if(!synth||!globalThis.SpeechSynthesisUtterance){onError();return false;}
  if(priority==='cue'&&(activeUtterance||synth.speaking||synth.pending))return false;
  if(priority!=='cue')cancelSpeech();
  const u=new SpeechSynthesisUtterance(text),v=settings.french?null:chooseVoice(synth.getVoices(),settings.voiceURI);
  u.lang=settings.french?'fr-FR':v?.lang||'en-US';if(v)u.voice=v;u.rate=voiceRate(settings.voiceRate);u.pitch=1;
  const clear=()=>{if(activeUtterance===u)activeUtterance=null;};
  u.onend=clear;u.onerror=e=>{clear();if(!['canceled','interrupted'].includes(e.error))onError();};
  activeUtterance=u;synth.speak(u);return true;
 }catch{activeUtterance=null;onError();return false;}
}
