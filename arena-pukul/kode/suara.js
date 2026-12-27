// Musik, efek, dan suara pemandu. Musik mengecil otomatis saat pemandu berbicara.
const tunggu = ms => new Promise(r => setTimeout(r, ms));
export const suara = {
  nyala: true, berkas: new Map(), sumber: [], giliran: 0, lagu: null,
  siap() {
    if (!this.c) {
      this.c = new AudioContext(); this.utama = this.c.createDynamicsCompressor(); this.induk = this.c.createGain(); this.musikG = this.c.createGain(); this.efekG = this.c.createGain();
      this.musikG.gain.value = .42; this.efekG.gain.value = .85; this.musikG.connect(this.induk); this.efekG.connect(this.induk); this.induk.connect(this.utama).connect(this.c.destination);
    }
    this.c.resume();
  },
  bisu(ya) { this.nyala = !ya; if (this.c) this.induk.gain.setTargetAtTime(ya ? 0 : 1, this.c.currentTime, .03); },
  ambil(id) { return fetch(`suara/${id}.mp3`).then(r => { if (!r.ok) throw new Error(id); return r.arrayBuffer(); }).then(b => this.c.decodeAudioData(b)); },
  muat(id) { if (!this.berkas.has(id)) this.berkas.set(id, this.ambil(id).catch(() => tunggu(300).then(() => this.ambil(id))).catch(e => { console.warn('suara', id, e); this.berkas.delete(id); return null; })); return this.berkas.get(id); },
  async efek(id, keras = 1, nada = 1) { if (!this.c) return; const b = await this.muat(id); if (!b) return; const s = this.c.createBufferSource(), g = this.c.createGain(); s.buffer = b; s.playbackRate.value = nada; g.gain.value = keras; s.connect(g).connect(this.efekG); s.start(); },
  async musik(id) {
    if (!this.c) return; const minta = this.minta = {}; const b = id && await this.muat(id); if (minta !== this.minta) return; const t = this.c.currentTime;
    if (this.lagu) { const l = this.lagu; l.g.gain.setTargetAtTime(0, t, .25); l.s.stop(t + 1.2); this.lagu = null; }
    if (b) { const s = this.c.createBufferSource(), g = this.c.createGain(); s.buffer = b; s.loop = true; g.gain.value = 1; s.connect(g).connect(this.musikG); s.start(); this.lagu = {s, g, id}; }
  },
  diam() { this.giliran++; this.sumber.forEach(s => { try { s.stop(); } catch {} }); this.sumber = []; },
  // Putar beberapa klip pemandu berurutan. Mengembalikan lamanya dalam detik.
  async ucap(...ids) {
    if (!this.c) return 0; this.diam(); const g = this.giliran, b = (await Promise.all(ids.map(i => this.muat(i)))).filter(Boolean); if (g !== this.giliran) return 0;
    let t = this.c.currentTime + .04; const awal = t;
    for (const x of b) { const s = this.c.createBufferSource(); s.buffer = x; s.connect(this.induk); s.start(t); this.sumber.push(s); t += x.duration + .05; }
    const m = this.musikG.gain; m.cancelScheduledValues(awal); m.setTargetAtTime(.16, awal, .06); m.setTargetAtTime(.42, t, .25); return t - awal;
  },
  nada(f, mulai = 0, lama = .16, keras = .18, ke = f, jenis = 'triangle') {
    if (!this.c) return; const t = this.c.currentTime + mulai, o = this.c.createOscillator(), g = this.c.createGain();
    o.type = jenis; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(ke, t + lama); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(keras, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + lama);
    o.connect(g).connect(this.efekG); o.start(t); o.stop(t + lama + .02);
  },
  poin(i, n) { const d = (i ? 587 : 523) * 2 ** (Math.min(n, 8) / 12); this.nada(d, 0, .14); this.nada(d * 1.5, .07, .2); },
  salah() { this.nada(210, 0, .22, .22, 120, 'square'); },
  detik() { this.nada(990, 0, .07, .16, 990, 'square'); },
};
document.addEventListener('visibilitychange', () => { if (suara.c) document.hidden ? suara.c.suspend() : suara.c.resume(); });
