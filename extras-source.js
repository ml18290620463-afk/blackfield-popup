// Audio, loaded on the first gesture so the engine never touches an AudioContext during startup.
// paper-sound and paper-music are plain Web Audio with no dependencies, so this bundle stays small.
import { PaperSound, SURFACES } from './lib/paper-sound.js';
import { FeltPianoPlayer } from './lib/paper-music.js';

SURFACES.sand = { ...SURFACES.path, bedHz: 650, resHz: [320, 700], lpHz: 1100, grain: 0.1, knock: 0 };
// A phone speaker rolls off below ~300 Hz and these chords sit at 87-262 Hz, so at the desktop mix the score is inaudible
// on a handset. Touch devices get the same piece an octave up, a slightly brighter hammer and a louder bus.
const phone = matchMedia('(pointer: coarse)').matches;
const lift = phone ? 12 : 0;
const sound = new PaperSound({ volume: 0.28 });
const music = new FeltPianoPlayer({ bpm: 48, gain: phone ? 0.9 : 0.22, warmth: phone ? 0.7 : 1, bars: [
  { chord: [48, 55, 59], bass: [], melody: [] }, { chord: [45, 52, 60], bass: [], melody: [] },
  { chord: [41, 48, 57], bass: [], melody: [] }, { chord: [43, 50, 59], bass: [], melody: [] },
].map((bar) => ({ chord: bar.chord.map((m) => m + lift), bass: bar.bass, melody: bar.melody })) });

let audible = false, audioRequest = 0, audioError = null, lastSide = 0;

async function resume() {
  const ctx = sound.unlock();
  if (!ctx) throw new Error('当前环境无法创建音频上下文');
  // iOS 17+ keeps Web Audio silent while the ringer switch is off unless the session is declared as playback.
  if (navigator.audioSession) { try { navigator.audioSession.type = 'playback'; } catch (e) { /* unsupported value */ } }
  if (ctx.state !== 'running') await ctx.resume();
  music.unlock(ctx);
}

/** Turns the paper sound and the felt piano on or off; returns the audible state that actually resulted. */
async function setEnabled(on, { H = null, soft = false } = {}) {
  const request = ++audioRequest;
  audible = !!on; audioError = null;
  sound.setMuted(!audible); music.setMuted(!audible);
  if (H) H.audio = sound;
  if (!audible) return false;
  try {
    await resume();
    if (request !== audioRequest || !audible) return audible;
    sound.setMuted(false); music.setMuted(false);
    if (soft) {
      const g = sound.chain.master.gain;
      g.cancelScheduledValues(sound.ctx.currentTime); g.setValueAtTime(0, sound.ctx.currentTime);
      g.linearRampToValueAtTime(0.855 * 2 * sound.volume, sound.ctx.currentTime + 2.0);
    } else sound.flap({ size: 0.3 });
    await music.start();
  } catch (error) {
    if (request === audioRequest) { audioError = String(error); audible = false; }
  } finally {
    if (!soft || !audible) sound.setMuted(!audible);
    music.setMuted(!audible);
  }
  return audible;
}

/** Per frame: the score swells toward the colour side, and one page-turn sounds when the view crosses over. */
function frame({ mood, side, hidden }) {
  if (side !== lastSide && audible) sound.flap({ size: 0.25 });
  lastSide = side;
  if (music.chain && audible && !hidden) music.chain.master.gain.setTargetAtTime((phone ? 0.55 : 0.10) + (phone ? 0.45 : 0.12) * Math.max(0, Math.min(1, mood)), music.ctx.currentTime, 0.8);
}

function setHidden(hidden) { sound.setMuted(!audible || hidden); music.setMuted(!audible || hidden); }

async function resumeAudio() {
  if (!audible || !sound.ctx || sound.ctx.state === 'running') return;
  await sound.ctx.resume();
  music.unlock(sound.ctx);
}

function state() {
  return { state: sound.ctx ? sound.ctx.state : 'locked', volume: sound.volume, musicGain: music.chain ? music.chain.master.gain.value : null, error: audioError };
}

window.__bfExtras = { sound, music, setEnabled, frame, setHidden, resume: resumeAudio, state };