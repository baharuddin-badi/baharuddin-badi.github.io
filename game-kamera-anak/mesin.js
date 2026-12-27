// Mesin bersama: kamera dan tangan, tombol yang bisa dipukul, serta suara.
// Gambar kamera diolah di perangkat ini, tidak direkam dan tidak dikirim.
const WASM = 'pustaka/vision_wasm_internal.wasm.bin', MODEL = 'pustaka/hand_landmarker.task';
const UKURAN = {[WASM]: 2885339, [MODEL]: 7819105};
export const $ = s => document.querySelector(s);
export const acak = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
export const kocok = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = acak(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const tunggu = ms => new Promise(r => setTimeout(r, ms));

async function ambil(url, lapor) {
  const kotak = await globalThis.caches?.open('game-kamera-1').catch(() => null), ada = await kotak?.match(url).catch(() => null);
  if (ada) { lapor(UKURAN[url]); return ada.arrayBuffer(); }
  const r = await fetch(url); if (!r.ok) throw new Error(`${url}: ${r.status}`);
  const isi = [], baca = r.body.getReader(); let n = 0;
  for (;;) { const {done, value} = await baca.read(); if (done) break; isi.push(value); lapor(n += value.length); }
  if (n !== UKURAN[url]) throw new Error('unduhan tidak lengkap');
  const b = new Blob(isi); await kotak?.put(url, new Response(b)).catch(() => {}); return b.arrayBuffer();
}

export class Kamera {
  constructor(video) { this.video = video; this.tangan = new Map(); this.urut = 0; this.ms = 0; this.hidup = false; }
  async mulai(lapor) {
    if (!navigator.mediaDevices?.getUserMedia || !globalThis.DecompressionStream) throw Object.assign(new Error('tidak didukung'), {name: 'TidakDidukung'});
    const aliran = await navigator.mediaDevices.getUserMedia({video: {width: {ideal: 640}, height: {ideal: 480}, facingMode: 'user'}, audio: false});
    try {
      this.video.srcObject = aliran; await this.video.play();
      if (!this.model) {
        const n = {}, total = UKURAN[WASM] + UKURAN[MODEL], hitung = u => v => { n[u] = v; lapor(((n[WASM] || 0) + (n[MODEL] || 0)) / total); };
        const [w, m, {HandLandmarker}] = await Promise.all([ambil(WASM, hitung(WASM)), ambil(MODEL, hitung(MODEL)), import('./pustaka/vision_bundle.mjs')]);
        const wasm = await new Response(new Blob([w]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
        const url = URL.createObjectURL(new Blob([wasm], {type: 'application/wasm'}));
        const buat = delegate => HandLandmarker.createFromOptions({wasmLoaderPath: 'pustaka/vision_wasm_internal.js', wasmBinaryPath: url},
          {baseOptions: {modelAssetBuffer: new Uint8Array(m.slice(0)), delegate}, runningMode: 'VIDEO', numHands: 2, minHandDetectionConfidence: .4, minTrackingConfidence: .4});
        this.model = await buat('GPU').catch(() => buat('CPU'));
      }
    } catch (e) { aliran.getTracks().forEach(t => t.stop()); throw e; }
    this.hidup = true; this.putar();
  }
  putar() {
    if (!this.hidup) return;
    const v = this.video, kini = performance.now();
    if (v.videoWidth && v.currentTime !== this.akhir && kini - (this.lacak || 0) > Math.min(70, this.ms * .8)) {
      this.akhir = v.currentTime;
      const h = this.model.detectForVideo(v, kini); this.lacak = performance.now(); this.ms = this.ms * .9 + (this.lacak - kini) * .1;
      this.proses(h.landmarks, kini);
    }
    requestAnimationFrame(() => this.putar());
  }
  // Tengah telapak tiap tangan dalam piksel layar (dicerminkan), beserta kecepatannya.
  proses(semua, t = performance.now()) {
    const vw = this.video.videoWidth || 640, vh = this.video.videoHeight || 480, s = Math.max(innerWidth / vw, innerHeight / vh), dipakai = new Set();
    for (const lm of semua) {
      const p = i => ({x: innerWidth / 2 - (lm[i].x - .5) * vw * s, y: innerHeight / 2 + (lm[i].y - .5) * vh * s});
      const q = [0, 5, 9, 13, 17].map(p), x = q.reduce((a, b) => a + b.x, 0) / 5, y = q.reduce((a, b) => a + b.y, 0) / 5, r = Math.hypot(q[0].x - q[2].x, q[0].y - q[2].y);
      let id, dekat = innerWidth * .4;
      for (const [k, h] of this.tangan) { const d = Math.hypot(h.x - x, h.y - y); if (!dipakai.has(k) && d < dekat) { dekat = d; id = k; } }
      if (!id) this.tangan.set(id = 't' + ++this.urut, {x, y, r, v: 0, t, lahir: t});
      dipakai.add(id);
      const h = this.tangan.get(id), dt = Math.max(.008, (t - h.t) / 1000), gerak = Math.hypot(x - h.x, y - h.y);
      const a = Math.min(.9, .3 + gerak / 110), lx = h.x, ly = h.y;
      h.x += (x - h.x) * a; h.y += (y - h.y) * a; h.r += (r - h.r) * .2; h.t = t;
      if (t > h.lahir) h.v = h.v * .4 + Math.hypot(h.x - lx, h.y - ly) / dt * .6;
    }
    for (const [k, h] of this.tangan) if (t - h.t > 350) this.tangan.delete(k);
  }
}

/* Tombol .kena bisa ditekan dengan tangan.
   data-cara="pukul": langsung kena bila tangan datang dengan cepat, atau bila diam sebentar di atasnya.
   lainnya: tangan harus diam di atasnya, supaya tidak tertekan tanpa sengaja. */
export class Sasaran {
  constructor() { this.ingat = new Map(); }
  periksa(tangan, kini = performance.now()) {
    const tombol = [...document.querySelectorAll('button.kena')].filter(b => !b.disabled && b.offsetParent !== null);
    for (const b of this.ingat.keys()) if (!tombol.includes(b)) { b.style.removeProperty('--isi'); this.ingat.delete(b); }
    for (const b of tombol) {
      const k = b.getBoundingClientRect(), pukul = b.dataset.cara === 'pukul';
      let i = this.ingat.get(b); if (!i) this.ingat.set(b, i = {luar: new Set(), sejak: 0});
      let kena = null;
      for (const [id, h] of tangan) {
        const m = pukul && innerWidth > 700 ? Math.min(h.r * .35, k.width * .07) : 0, dalam = h.x > k.left - m && h.x < k.right + m && h.y > k.top - m && h.y < k.bottom + m;
        if (!dalam) i.luar.add(id); else if (i.luar.has(id)) kena = h; // harus datang dari luar tombol
      }
      if (!kena) { i.sejak = 0; b.style.setProperty('--isi', 0); continue; }
      i.sejak ||= kini;
      const lama = pukul ? 450 : 850, f = Math.min(1, (kini - i.sejak) / lama); b.style.setProperty('--isi', f);
      if (f >= 1 || (pukul && kena.v > innerWidth * .45)) { this.ingat.delete(b); b.style.setProperty('--isi', 0); b.click(); }
    }
  }
}

export const suara = {
  nyala: true,
  siap() { this.c ??= new AudioContext(); this.c.resume(); },
  nada(f, mulai = 0, lama = .16, {jenis = 'triangle', keras = .22, ke = f} = {}) {
    if (!this.nyala || !this.c) return;
    const t = this.c.currentTime + mulai, o = this.c.createOscillator(), g = this.c.createGain();
    o.type = jenis; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(ke, t + lama);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(keras, t + .012); g.gain.exponentialRampToValueAtTime(.0001, t + lama);
    o.connect(g).connect(this.c.destination); o.start(t); o.stop(t + lama + .02);
  },
  desis(lama = .09, keras = .5) {
    if (!this.nyala || !this.c) return;
    const n = this.c.sampleRate * lama, b = this.c.createBuffer(1, n, this.c.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2;
    const s = this.c.createBufferSource(), g = this.c.createGain(), f = this.c.createBiquadFilter();
    s.buffer = b; g.gain.value = keras; f.type = 'lowpass'; f.frequency.value = 1800; s.connect(f).connect(g).connect(this.c.destination); s.start();
  },
  pukul() { this.desis(); this.nada(170, 0, .16, {jenis: 'sine', keras: .6, ke: 55}); },
  benar() { [523, 659, 784, 1047].forEach((f, i) => this.nada(f, .08 + i * .08, .2)); },
  salah() { this.nada(330, .08, .2, {ke: 260}); this.nada(247, .26, .3, {ke: 185}); },
  tangkap(n) { this.nada(420 * 2 ** ((n % 10) / 12), 0, .12, {jenis: 'sine', keras: .35, ke: 840 * 2 ** ((n % 10) / 12)}); },
  ikat() { [392, 523, 659].forEach((f, i) => this.nada(f, i * .06, .22)); },
  lonceng() { [1047, 2093, 3140].forEach((f, i) => this.nada(f, 0, .7 - i * .15, {jenis: 'sine', keras: .2 - i * .05})); },
  detik() { this.nada(880, 0, .05, {jenis: 'square', keras: .05}); },
  menang() { [523, 523, 523, 698, 880, 1047].forEach((f, i) => this.nada(f, [0, .12, .24, .36, .5, .66][i], i > 4 ? .6 : .18)); },
  berkas: new Map(), giliran: 0, sumber: [],
  ambil(id) { return fetch(`suara/${id}.mp3`).then(r => { if (!r.ok) throw new Error(id); return r.arrayBuffer(); }).then(b => this.c.decodeAudioData(b)); },
  muat(id) {
    if (!this.berkas.has(id)) this.berkas.set(id, this.ambil(id).catch(() => tunggu(250).then(() => this.ambil(id))).catch(() => (this.berkas.delete(id), null)));
    return this.berkas.get(id);
  },
  diam() { this.giliran++; this.sumber.forEach(s => { try { s.stop(); } catch {} }); this.sumber = []; globalThis.speechSynthesis?.cancel(); },
  // Putar rekaman Kak Ceria berurutan. Mengembalikan lamanya (detik). Bila rekaman tidak ada, peramban yang membacakan.
  async main(ids, teks, tunda = 0) {
    this.diam(); if (!this.nyala || !this.c) return 0;
    const g = this.giliran, b = await Promise.all(ids.map(i => this.muat(i))); if (g !== this.giliran || !this.nyala) return 0;
    if (b.some(x => !x)) { this.ucap(teks); return teks.length * .07; }
    let t = this.c.currentTime + .03 + tunda; const awal = t;
    for (const x of b) { const s = this.c.createBufferSource(); s.buffer = x; s.connect(this.c.destination); s.start(t); this.sumber.push(s); t += x.duration + .07; }
    return t - awal + tunda;
  },
  ucap(teks) {
    if (!('speechSynthesis' in window)) return;
    speechSynthesis.cancel(); if (!this.nyala) return;
    const u = new SpeechSynthesisUtterance(teks.replace(/\p{Extended_Pictographic}|\uFE0F/gu, ''));
    u.lang = 'id-ID'; const v = speechSynthesis.getVoices().filter(v => /^id/i.test(v.lang)); u.voice = v.find(x => /google/i.test(x.name)) || v[0] || null;
    u.rate = .95; u.pitch = 1.1; speechSynthesis.speak(u);
  },
};

export function gambarTangan(c, tangan, emoji, miring = false) {
  for (const h of tangan.values()) {
    const u = Math.max(56, Math.min(150, innerWidth * .2, h.r * 1.25)); c.save(); c.translate(h.x, h.y); if (miring && h.x < innerWidth / 2) c.scale(-1, 1);
    c.font = `${u}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(emoji, 0, 0); c.restore();
  }
}
export class Percik {
  constructor() { this.a = []; }
  sebar(x, y, warna, n = 26) { for (let i = 0; i < n; i++) { const s = Math.random() * 6.28, v = 160 + Math.random() * 420; this.a.push({x, y, vx: Math.cos(s) * v, vy: Math.sin(s) * v - 160, u: 7 + Math.random() * 12, w: warna[i % warna.length], h: 1, p: Math.random() * 6}); } }
  gambar(c, dt) {
    this.a = this.a.filter(p => (p.h -= dt * 1.15) > 0);
    for (const p of this.a) { p.vy += 900 * dt; p.x += p.vx * dt; p.y += p.vy * dt; c.save(); c.globalAlpha = Math.min(1, p.h * 2); c.translate(p.x, p.y); c.rotate(p.p + p.h * 7); c.fillStyle = p.w; c.fillRect(-p.u / 2, -p.u / 3, p.u, p.u * .66); c.restore(); }
  }
}
// Kanvas penuh layar dengan satu putaran gambar per bingkai.
export function putarKanvas(k, gambar) {
  const c = k.getContext('2d'); let t0 = performance.now();
  const f = t => { const d = Math.min(2, devicePixelRatio), w = Math.round(innerWidth * d), h = Math.round(innerHeight * d); if (k.width !== w || k.height !== h) { k.width = w; k.height = h; }
    c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, innerWidth, innerHeight); gambar(c, Math.min(.05, Math.max(0, (t - t0) / 1000)), t); t0 = t; requestAnimationFrame(f); };
  requestAnimationFrame(f);
}
// Layar awal: memilih kamera atau sentuhan. Mengembalikan true bila kamera menyala.
export function pasangKamera(kamera, tombol, pesan) {
  tombol.onclick = async () => {
    suara.siap(); if (kamera.hidup) return; tombol.disabled = true; const asli = tombol.textContent;
    try {
      tombol.textContent = 'Menyiapkan…'; await kamera.mulai(p => tombol.textContent = p < 1 ? `Mengunduh ${Math.round(p * 100)}%` : 'Menyiapkan…');
      document.body.classList.add('kamera'); tombol.textContent = 'Kamera sudah menyala'; pesan.textContent = 'Mundur satu langkah sampai kedua tanganmu terlihat.'; return;
    } catch (e) {
      console.error(e); tombol.textContent = asli;
      pesan.textContent = {NotAllowedError: 'Kamera belum diizinkan. Minta bantuan orang dewasa untuk mengizinkannya di sebelah alamat situs.', NotFoundError: 'Kamera tidak ditemukan. Kamu tetap bisa main dengan mouse atau sentuhan.',
        NotReadableError: 'Kamera sedang dipakai aplikasi lain. Tutup dulu, lalu coba lagi.', TidakDidukung: 'Peramban ini belum bisa memakai kamera. Coba Chrome atau Safari terbaru.'}[e.name] || 'Kamera gagal disiapkan. Periksa internet, lalu coba lagi.';
    }
    tombol.disabled = false;
  };
}
export function pasangBisu(b) { b.onclick = () => { suara.nyala = !suara.nyala; b.textContent = suara.nyala ? '🔊' : '🔇'; b.setAttribute('aria-label', suara.nyala ? 'Matikan suara' : 'Nyalakan suara'); if (!suara.nyala) suara.diam(); }; }
