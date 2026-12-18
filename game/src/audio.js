/* Tiny WebAudio synth: no files, no network. Every sound is a few
   oscillators with an envelope, tuned warm like gamelan-ish plucks. */
'use strict';
LD.audio = (function () {
  let ctx = null;
  let muted = false;

  function ensure() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function tone(freq, dur, type, gain, slideTo, delay) {
    if (muted) return;
    const ac = ensure();
    if (!ac) return;
    const t0 = ac.currentTime + (delay || 0);
    const osc = ac.createOscillator();
    const env = ac.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    env.gain.setValueAtTime(0.0001, t0);
    env.gain.exponentialRampToValueAtTime(gain || 0.12, t0 + 0.015);
    env.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(env).connect(ac.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  function noise(dur, gain, delay) {
    if (muted) return;
    const ac = ensure();
    if (!ac) return;
    const t0 = ac.currentTime + (delay || 0);
    const len = Math.max(1, Math.floor(ac.sampleRate * dur));
    const buf = ac.createBuffer(1, len, ac.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ac.createBufferSource();
    src.buffer = buf;
    const env = ac.createGain();
    env.gain.value = gain || 0.08;
    const filter = ac.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 1400;
    src.connect(filter).connect(env).connect(ac.destination);
    src.start(t0);
  }

  const scale = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];

  return {
    unlock: function () { ensure(); },
    toggleMute: function () { muted = !muted; return muted; },
    isMuted: function () { return muted; },
    deal: function () { noise(0.09, 0.05); tone(880, 0.08, 'triangle', 0.04, 1320); },
    pick: function () { tone(659.25, 0.09, 'triangle', 0.07, 987.77); },
    snap: function () { noise(0.07, 0.11); tone(196, 0.14, 'sine', 0.16, 98); },
    spell: function () {
      tone(1046.5, 0.28, 'sine', 0.09, 1567.98);
      tone(1567.98, 0.34, 'sine', 0.06, 2093, 0.07);
    },
    hit: function () { noise(0.13, 0.14); tone(146.83, 0.2, 'square', 0.07, 73.42); },
    hurt: function () { tone(220, 0.26, 'sawtooth', 0.08, 110); },
    die: function () { tone(392, 0.4, 'triangle', 0.1, 130.81); noise(0.2, 0.06, 0.03); },
    heal: function () { scale.slice(0, 3).forEach((f, i) => tone(f, 0.3, 'sine', 0.08, null, i * 0.09)); },
    coin: function () { tone(1318.5, 0.12, 'square', 0.045, 1760); },
    turn: function () { tone(440, 0.16, 'triangle', 0.08, 659.25); },
    win: function () {
      scale.concat([1318.5]).forEach((f, i) => tone(f, 0.5, 'triangle', 0.11, null, i * 0.13));
      noise(0.5, 0.03, 0.2);
    },
    lose: function () {
      [392, 329.63, 261.63, 196].forEach((f, i) => tone(f, 0.55, 'triangle', 0.1, null, i * 0.22));
    },
    draft: function () { scale.slice(2).forEach((f, i) => tone(f, 0.36, 'sine', 0.09, null, i * 0.1)); }
  };
})();
