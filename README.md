// Sonic Lab audio engine
//
// What this actually does: builds a real-time Web Audio graph per track —
// source -> low-shelf (bass boost) -> 8-band peaking EQ -> gain -> panner
// -> analyser -> master bus -> speakers/headphones/bluetooth (whatever the
// OS is currently routing audio to).
//
// What this can't do: exceed the physical limits of the output hardware.
// A cheap earbud driver will still sound like a cheap earbud driver. What
// this DOES do is make sure the signal reaching that driver is clean,
// balanced, and not needlessly quiet or muddy — which is the biggest lever
// software actually has over perceived quality.

const EQ_BANDS = [60, 150, 400, 1000, 2400, 6000, 12000, 16000];

export class Track {
  constructor(context, masterBus, { label = 'Track' } = {}) {
    this.context = context;
    this.label = label;
    this.buffer = null;
    this.sourceNode = null;
    this.startedAt = 0;
    this.pausedAt = 0;
    this.isPlaying = false;

    // --- Build the processing chain (created once, reused per playback) ---
    this.bassBoost = context.createBiquadFilter();
    this.bassBoost.type = 'lowshelf';
    this.bassBoost.frequency.value = 120;
    this.bassBoost.gain.value = 0; // dB, user-controlled

    this.eqFilters = EQ_BANDS.map((freq) => {
      const filter = context.createBiquadFilter();
      filter.type = 'peaking';
      filter.frequency.value = freq;
      filter.Q.value = 1.1;
      filter.gain.value = 0;
      return filter;
    });

    this.gainNode = context.createGain();
    this.gainNode.gain.value = 0.85;

    this.panNode = context.createStereoPanner();
    this.panNode.pan.value = 0;

    this.analyser = context.createAnalyser();
    this.analyser.fftSize = 256;

    // Chain them together: bassBoost -> eq[0] -> eq[1] ... -> gain -> pan -> analyser -> master
    const chain = [this.bassBoost, ...this.eqFilters, this.gainNode, this.panNode, this.analyser];
    for (let i = 0; i < chain.length - 1; i++) {
      chain[i].connect(chain[i + 1]);
    }
    this.analyser.connect(masterBus);

    this.entryNode = this.bassBoost; // where a new source connects in
  }

  async loadFile(file) {
    const arrayBuffer = await file.arrayBuffer();
    this.buffer = await this.context.decodeAudioData(arrayBuffer);
    this.pausedAt = 0;
  }

  play() {
    if (!this.buffer || this.isPlaying) return;
    this.sourceNode = this.context.createBufferSource();
    this.sourceNode.buffer = this.buffer;
    this.sourceNode.connect(this.entryNode);
    this.sourceNode.onended = () => {
      if (this.isPlaying) {
        // Natural end of track (not a manual stop/pause)
        this.isPlaying = false;
        this.pausedAt = 0;
        this.onEnded && this.onEnded();
      }
    };
    const offset = this.pausedAt % this.buffer.duration;
    this.sourceNode.start(0, offset);
    this.startedAt = this.context.currentTime - offset;
    this.isPlaying = true;
  }

  pause() {
    if (!this.isPlaying) return;
    this.pausedAt = this.context.currentTime - this.startedAt;
    this.sourceNode.onended = null;
    this.sourceNode.stop();
    this.sourceNode = null;
    this.isPlaying = false;
  }

  stop() {
    if (this.sourceNode) {
      this.sourceNode.onended = null;
      try { this.sourceNode.stop(); } catch (e) { /* already stopped */ }
      this.sourceNode = null;
    }
    this.isPlaying = false;
    this.pausedAt = 0;
  }

  getCurrentTime() {
    if (!this.isPlaying) return this.pausedAt;
    return this.context.currentTime - this.startedAt;
  }

  setVolume(value) {
    this.gainNode.gain.setTargetAtTime(value, this.context.currentTime, 0.01);
  }

  setPan(value) {
    this.panNode.pan.setTargetAtTime(value, this.context.currentTime, 0.01);
  }

  setBassBoost(db) {
    this.bassBoost.gain.setTargetAtTime(db, this.context.currentTime, 0.01);
  }

  setEqBand(index, db) {
    this.eqFilters[index].gain.setTargetAtTime(db, this.context.currentTime, 0.01);
  }

  getWaveform() {
    const data = new Uint8Array(this.analyser.frequencyBinCount);
    this.analyser.getByteTimeDomainData(data);
    return data;
  }
}

export class AudioEngine {
  constructor() {
    this.context = new (window.AudioContext || window.webkitAudioContext)();

    // Master bus: everything passes through a limiter before it hits the
    // real output. This is the key "quality, not loudness" move — a
    // limiter stops peaks from clipping/distorting on cheap hardware,
    // instead of just cranking gain.
    this.masterGain = this.context.createGain();
    this.masterGain.gain.value = 0.9;

    this.limiter = this.context.createDynamicsCompressor();
    this.limiter.threshold.value = -6;
    this.limiter.knee.value = 4;
    this.limiter.ratio.value = 12;
    this.limiter.attack.value = 0.002;
    this.limiter.release.value = 0.15;

    this.masterAnalyser = this.context.createAnalyser();
    this.masterAnalyser.fftSize = 512;

    this.masterGain.connect(this.limiter);
    this.limiter.connect(this.masterAnalyser);
    this.masterAnalyser.connect(this.context.destination);

    this.tracks = [];
  }

  async resume() {
    if (this.context.state === 'suspended') {
      await this.context.resume();
    }
  }

  addTrack(label) {
    const track = new Track(this.context, this.masterGain, { label });
    this.tracks.push(track);
    return track;
  }

  removeTrack(track) {
    track.stop();
    this.tracks = this.tracks.filter((t) => t !== track);
  }

  setMasterVolume(value) {
    this.masterGain.gain.setTargetAtTime(value, this.context.currentTime, 0.01);
  }

  getMasterLevel() {
    const data = new Uint8Array(this.masterAnalyser.frequencyBinCount);
    this.masterAnalyser.getByteFrequencyData(data);
    return data;
  }
}

export { EQ_BANDS };
