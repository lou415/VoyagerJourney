// Web Audio API sound synthesis — no audio files required.
// All functions are no-ops when sound is disabled or the browser blocks autoplay.

let _ctx: AudioContext | null = null;
let _enabled = false;

function ctx(): AudioContext | null {
  if (!_enabled) return null;
  if (!_ctx) _ctx = new AudioContext();
  if (_ctx.state === 'suspended') _ctx.resume();
  return _ctx;
}

export function setSoundEnabled(on: boolean) {
  _enabled = on;
}

export function getSoundEnabled() {
  return _enabled;
}

// Soft click: short sine burst at 880 Hz
export function playClick() {
  const c = ctx();
  if (!c) return;

  const osc  = c.createOscillator();
  const gain = c.createGain();
  osc.connect(gain);
  gain.connect(c.destination);

  osc.type = 'sine';
  osc.frequency.setValueAtTime(880, c.currentTime);
  osc.frequency.exponentialRampToValueAtTime(440, c.currentTime + 0.08);

  gain.gain.setValueAtTime(0.08, c.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.12);

  osc.start(c.currentTime);
  osc.stop(c.currentTime + 0.12);
}

// Selection confirm: two-tone ding (523 Hz → 659 Hz)
export function playSelect() {
  const c = ctx();
  if (!c) return;

  [[523, 0], [659, 0.07]].forEach(([freq, delay]) => {
    const osc  = c.createOscillator();
    const gain = c.createGain();
    osc.connect(gain);
    gain.connect(c.destination);

    const t = c.currentTime + delay;
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, t);

    gain.gain.setValueAtTime(0.06, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.18);

    osc.start(t);
    osc.stop(t + 0.18);
  });
}

// Subtle ambient hum: low-frequency drone that fades in over ~2s
let _ambientNodes: { osc: OscillatorNode; gain: GainNode } | null = null;

export function startAmbient() {
  const c = ctx();
  if (!c || _ambientNodes) return;

  const osc  = c.createOscillator();
  const gain = c.createGain();
  osc.connect(gain);
  gain.connect(c.destination);

  osc.type = 'sine';
  osc.frequency.setValueAtTime(55, c.currentTime);       // A1 — deep hum

  gain.gain.setValueAtTime(0, c.currentTime);
  gain.gain.linearRampToValueAtTime(0.018, c.currentTime + 2);

  osc.start(c.currentTime);
  _ambientNodes = { osc, gain };
}

export function stopAmbient() {
  if (!_ambientNodes || !_ctx) return;
  const { gain, osc } = _ambientNodes;
  const t = _ctx.currentTime;
  gain.gain.linearRampToValueAtTime(0, t + 0.5);
  osc.stop(t + 0.5);
  _ambientNodes = null;
}
