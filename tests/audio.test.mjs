import test from 'node:test';import assert from 'node:assert/strict';import {chooseVoice,englishVoices,voiceRate} from '../audio.js';
const voices=[{name:'Zarvox',lang:'en-US',voiceURI:'z',localService:true},{name:'Samantha',lang:'en-US',voiceURI:'s',localService:true},{name:'Daniel Premium',lang:'en-GB',voiceURI:'d',localService:true},{name:'Thomas',lang:'fr-FR',voiceURI:'t'}];
test('prefer higher quality English voice',()=>assert.equal(chooseVoice(voices).voiceURI,'d'));
test('honor selection and fallback',()=>{assert.equal(chooseVoice(voices,'s').voiceURI,'s');assert.equal(chooseVoice(voices,'missing').voiceURI,'d');assert.equal(englishVoices(voices).length,3);});
test('rate validation',()=>{assert.equal(voiceRate(undefined),1);assert.equal(voiceRate('bad'),1);assert.equal(voiceRate(5),1.3);});

import {speakEnglish,cancelSpeech} from '../audio.js';
test('les signaux vocaux courts ne coupent pas le nom de l’exercice',()=>{const spoken=[];let cancels=0;globalThis.SpeechSynthesisUtterance=class{constructor(text){this.text=text;}};globalThis.speechSynthesis={getVoices:()=>voices,speak:u=>spoken.push(u),cancel:()=>{cancels++;},speaking:false,pending:false};try{assert.equal(speakEnglish('Reverse Crunches, 15 repetitions'),true);assert.equal(speakEnglish('Three',{},()=>{},'cue'),false);assert.equal(spoken.length,1);assert.equal(cancels,1);spoken[0].onend();assert.equal(speakEnglish('Go!',{},()=>{},'cue'),true);assert.equal(cancels,1);assert.equal(spoken[1].text,'Go!');}finally{cancelSpeech();delete globalThis.speechSynthesis;delete globalThis.SpeechSynthesisUtterance;}});
