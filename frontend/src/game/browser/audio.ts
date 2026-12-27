// Keep the soft attack and leave headroom for overlapping cues.
const motionGain = 10 ** (3 / 20),
  rewardGain = 10 ** (2 / 20);
let sound = true,
  audio: AudioContext;
export function mute(value: boolean) {
  sound = !value;
}
let friction: AudioBuffer,
  lastSlide = -Infinity;
export function audioReady() {
  if (!sound || !window.AudioContext) return false;
  audio ??= new AudioContext();
  if (audio.state === "suspended") audio.resume();
  return true;
}
export function slideSound(kind: string = "slide") {
  if (!audioReady()) return;
  const t = audio.currentTime;
  if (kind === "drag" && t - lastSlide < 0.105) return;
  lastSlide = t;
  if (!friction) {
    friction = audio.createBuffer(
      1,
      Math.floor(audio.sampleRate * 0.32),
      audio.sampleRate,
    );
    const samples = friction.getChannelData(0);
    for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
  }
  const [length, start, end, volume] = {
    slide: [0.19, 620, 260, 0.105],
    drag: [0.15, 510, 320, 0.065],
    stop: [0.13, 310, 150, 0.12],
  }[kind]!;
  const src = audio.createBufferSource(),
    filter = audio.createBiquadFilter(),
    amp = audio.createGain();
  src.buffer = friction;
  filter.type = "lowpass";
  filter.Q.value = -4;
  filter.frequency.setValueAtTime(start, t);
  filter.frequency.exponentialRampToValueAtTime(end, t + length);
  amp.gain.setValueAtTime(0, t);
  amp.gain.linearRampToValueAtTime(volume * motionGain, t + 0.035);
  amp.gain.exponentialRampToValueAtTime(0.0001, t + length);
  src.connect(filter).connect(amp).connect(audio.destination);
  src.start(t, Math.random() * 0.05, length);
}
// One rounded rising pop for a color match, with no sharp attack.
export function matchSound() {
  if (!audioReady()) return;
  const t = audio.currentTime,
    osc = audio.createOscillator(),
    amp = audio.createGain();
  osc.type = "sine";
  osc.frequency.setValueAtTime(330, t);
  osc.frequency.exponentialRampToValueAtTime(494, t + 0.105);
  osc.frequency.exponentialRampToValueAtTime(523.25, t + 0.16);
  amp.gain.setValueAtTime(0, t);
  amp.gain.linearRampToValueAtTime(0.036 * rewardGain, t + 0.04);
  amp.gain.linearRampToValueAtTime(0.028 * rewardGain, t + 0.13);
  amp.gain.exponentialRampToValueAtTime(0.0001, t + 0.36);
  osc.connect(amp).connect(audio.destination);
  osc.start(t);
  osc.stop(t + 0.37);
}
export function victorySound() {
  if (!audioReady()) return;
  const t = audio.currentTime + 0.07;
  for (const [i, f] of [392, 493.88, 587.33, 783.99, 987.77].entries()) {
    const at = t + i * 0.09,
      osc = audio.createOscillator(),
      amp = audio.createGain();
    osc.type = "sine";
    osc.frequency.value = f;
    amp.gain.setValueAtTime(0, at);
    amp.gain.linearRampToValueAtTime(0.042 * rewardGain, at + 0.04);
    amp.gain.exponentialRampToValueAtTime(0.0001, at + 0.52);
    osc.connect(amp).connect(audio.destination);
    osc.start(at);
    osc.stop(at + 0.55);
  }
}
