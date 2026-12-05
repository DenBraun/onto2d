// The sound of the drops. Every drop is a voice: two tones in unison for the
// first two fields and one an octave above for the third, whose waves turn
// twice as fast. The pitch follows the frequency of the drop's waves, with the
// intervals stretched so that sizes can be told apart by ear; drops of one
// size ring one note. A drop that is stretched sounds brighter and louder.

const HOME = 196; // hertz of a drop at the preferred charge
const STRETCH = 4; // power of the frequency ratio that sets the pitch ratio
const VOICES = 10;
const SMOOTH = 0.09; // seconds in which a voice follows its drop

function impulse(context, seconds) {
  const length = Math.floor(seconds * context.sampleRate);
  const buffer = context.createBuffer(2, length, context.sampleRate);
  for (let channel = 0; channel < 2; channel += 1) {
    const data = buffer.getChannelData(channel);
    let low = 0;
    for (let k = 0; k < length; k += 1) {
      low += 0.25 * (2 * Math.random() - 1 - low);
      data[k] = low * Math.exp(-3.2 * k / length);
    }
  }
  return buffer;
}

/**
 * @param {{frequency: number}} preferred the node of the preferred charge
 */
export function createSound(preferred) {
  let context = null;
  let master = null, wet = null;
  const voices = new Map(); // drop id -> voice

  const pitchOf = (frequency) => HOME * Math.min(1.9, Math.max(0.55, (Math.abs(frequency) / preferred.frequency) ** STRETCH));

  function build() {
    context = new AudioContext();
    master = context.createGain();
    master.gain.value = 0;
    const limiter = context.createDynamicsCompressor();
    limiter.threshold.value = -16;
    limiter.ratio.value = 6;
    wet = context.createGain();
    wet.gain.value = 0.42;
    const hall = context.createConvolver();
    hall.buffer = impulse(context, 3.2);
    wet.connect(hall).connect(master);
    master.connect(limiter).connect(context.destination);
  }

  function voiceFor(drop, now) {
    const tones = [0.997, 1.003, 2].map((ratio, index) => {
      const oscillator = context.createOscillator();
      oscillator.type = "sine";
      const gain = context.createGain();
      gain.gain.value = index === 2 ? 0.3 : 0.5;
      oscillator.connect(gain);
      oscillator.frequency.value = ratio * pitchOf(drop.frequency);
      oscillator.start(now);
      return { oscillator, gain, ratio };
    });
    const level = context.createGain();
    level.gain.value = 0;
    const pan = context.createStereoPanner();
    for (const tone of tones) tone.gain.connect(level);
    level.connect(pan);
    pan.connect(master);
    pan.connect(wet);
    return { tones, level, pan };
  }

  function silence(voice, now) {
    voice.level.gain.setTargetAtTime(0, now, 0.12);
    for (const tone of voice.tones) tone.oscillator.stop(now + 1);
  }

  // A short tone that glides from one pitch to another and dies away.
  function note({ from, to, glide, level, decay, pan = 0 }) {
    const now = context.currentTime;
    const oscillator = context.createOscillator();
    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(from, now);
    oscillator.frequency.exponentialRampToValueAtTime(to, now + glide);
    const gain = context.createGain();
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(level, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(1e-4, now + decay);
    const place = context.createStereoPanner();
    place.pan.value = pan;
    oscillator.connect(gain).connect(place);
    place.connect(master);
    place.connect(wet);
    oscillator.start(now);
    oscillator.stop(now + decay + 0.05);
  }

  const sound = {
    on: false,

    /** Must be called from a gesture of the player. */
    async start() {
      if (!context) build();
      await context.resume();
      master.gain.setTargetAtTime(0.8, context.currentTime, 0.4);
      sound.on = true;
    },

    stop() {
      if (!context) return;
      master.gain.setTargetAtTime(0, context.currentTime, 0.15);
      sound.on = false;
    },

    /** The window was hidden or shown. */
    rest(hidden) {
      if (!context || !sound.on) return;
      if (hidden) context.suspend();
      else context.resume();
    },

    /**
     * The drops of a reading. `halfWidth` is half the width of the window in
     * the lengths of the drops.
     */
    update(drops, halfWidth) {
      if (!context || !sound.on) return;
      const now = context.currentTime;
      // The largest drops sing; a drop that sings already keeps its voice before an equal one gets it.
      const loudest = [...drops].sort((a, b) => (voices.has(b.id) - voices.has(a.id)) || b.size - a.size).slice(0, VOICES);
      const alive = new Set(loudest.map((drop) => drop.id));
      for (const [id, voice] of voices) {
        if (alive.has(id)) continue;
        silence(voice, now);
        voices.delete(id);
      }
      const crowd = 1 / Math.sqrt(Math.max(1, loudest.length / 3));
      for (const drop of loudest) {
        if (!voices.has(drop.id)) voices.set(drop.id, voiceFor(drop, now));
        const voice = voices.get(drop.id);
        const pitch = pitchOf(drop.frequency);
        const stretch = Math.min(0.8, Math.max(0, drop.elongation));
        for (const tone of voice.tones) tone.oscillator.frequency.setTargetAtTime(tone.ratio * pitch, now, SMOOTH);
        voice.tones[2].gain.gain.setTargetAtTime(0.3 + 0.9 * stretch, now, SMOOTH);
        voice.level.gain.setTargetAtTime(0.11 * crowd * Math.min(1.5, Math.sqrt(drop.size)) * (1 + 0.8 * stretch), now, SMOOTH);
        voice.pan.pan.setTargetAtTime(Math.max(-0.8, Math.min(0.8, drop.x / halfWidth)), now, SMOOTH);
      }
    },

    /** What happened to the drops, as the tracker reports it. */
    play(event, halfWidth) {
      if (!context || !sound.on) return;
      const pan = Math.max(-0.8, Math.min(0.8, event.drop.x / halfWidth));
      const pitch = pitchOf(event.drop.frequency);
      if (event.type === "split") note({ from: 2.6 * pitch, to: 2 * pitch, glide: 0.09, level: 0.16, decay: 0.9, pan });
      if (event.type === "merge") note({ from: 0.72 * pitchOf(event.other.frequency), to: 0.5 * pitchOf(event.other.frequency), glide: 0.22, level: 0.22, decay: 1.1, pan });
      if (event.type === "appear") note({ from: 3 * pitch, to: 2 * pitch, glide: 0.05, level: 0.05, decay: 0.3, pan });
    }
  };
  return sound;
}
