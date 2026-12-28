/** Two soft notes: which speaker is in use, and your match coming into the call. */
export function chime() {
  const a = new AudioContext();
  for (const [hz, wait] of [[523, 0], [784, 0.28]]) {
    const o = a.createOscillator();
    const g = a.createGain();
    const t = a.currentTime + wait;
    o.frequency.value = hz;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.12, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.9);
    o.connect(g).connect(a.destination);
    o.start(t);
    o.stop(t + 1);
  }
  window.setTimeout(() => void a.close(), 1600);
}
