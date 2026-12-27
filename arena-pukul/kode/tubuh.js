// Pelacak tubuh untuk satu atau dua pemain. Gambar kamera diolah di perangkat ini, tidak direkam dan tidak dikirim.
const WASM = 'pustaka/vision_wasm_internal.wasm.bin', MODEL = 'pustaka/pose_landmarker_lite.task';
const UKURAN = {[WASM]: 2885339, [MODEL]: 5777746};

async function ambil(url, lapor) {
  const kotak = await globalThis.caches?.open('arena-motorik-1').catch(() => null), ada = await kotak?.match(url).catch(() => null);
  if (ada) { lapor(UKURAN[url]); return ada.arrayBuffer(); }
  const r = await fetch(url); if (!r.ok) throw new Error(`${url}: ${r.status}`);
  const isi = [], baca = r.body.getReader(); let n = 0;
  for (;;) { const {done, value} = await baca.read(); if (done) break; isi.push(value); lapor(n += value.length); }
  if (n !== UKURAN[url]) throw new Error('unduhan tidak lengkap');
  const b = new Blob(isi); await kotak?.put(url, new Response(b)).catch(() => {}); return b.arrayBuffer();
}

// Saringan One Euro: halus saat tangan diam, cepat saat memukul.
class Saring {
  constructor(dasar, beta) { this.dasar = dasar; this.beta = beta; this.x = null; this.dx = 0; }
  isi(x, dt) {
    if (this.x === null) return this.x = x;
    const a = f => { const r = 2 * Math.PI * f * dt; return r / (r + 1); }, d = (x - this.x) / dt;
    this.dx += (d - this.dx) * a(1.5); return this.x += (x - this.x) * a(this.dasar + this.beta * Math.abs(this.dx));
  }
  ulang() { this.x = null; this.dx = 0; }
}
const tanganBaru = () => ({x: 0, y: 0, lihat: -1e9, sx: new Saring(1.8, 1.6), sy: new Saring(1.8, 1.6)});
const pemainBaru = () => ({lihat: -1e9, cx: 0, cy: 0, skala: 0, jx: 0, jy: 0, t: 0, titik: null, tangan: [tanganBaru(), tanganBaru()]});

export class Tubuh {
  constructor(video) { this.video = video; this.jumlah = 2; this.pemain = [pemainBaru(), pemainBaru()]; this.hidup = false; this.ms = 0; this.saatPutus = () => {}; }
  async mulai(lapor) {
    if (!navigator.mediaDevices?.getUserMedia || !globalThis.DecompressionStream) throw Object.assign(new Error('tidak didukung'), {name: 'TidakDidukung'});
    const aliran = await navigator.mediaDevices.getUserMedia({video: {width: {ideal: 960}, height: {ideal: 540}, frameRate: {ideal: 30}, facingMode: 'user'}, audio: false});
    try {
      this.video.srcObject = aliran; await this.video.play();
      if (!this.model) {
        const n = {}, total = UKURAN[WASM] + UKURAN[MODEL], hitung = u => v => { n[u] = v; lapor(((n[WASM] || 0) + (n[MODEL] || 0)) / total); };
        const [w, m, {PoseLandmarker}] = await Promise.all([ambil(WASM, hitung(WASM)), ambil(MODEL, hitung(MODEL)), import('../pustaka/vision_bundle.mjs')]);
        const wasm = await new Response(new Blob([w]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
        const url = URL.createObjectURL(new Blob([wasm], {type: 'application/wasm'}));
        const buat = delegate => PoseLandmarker.createFromOptions({wasmLoaderPath: 'pustaka/vision_wasm_internal.js', wasmBinaryPath: url},
          {baseOptions: {modelAssetBuffer: new Uint8Array(m.slice(0)), delegate}, runningMode: 'VIDEO', numPoses: 2, minPoseDetectionConfidence: .5, minPosePresenceConfidence: .5, minTrackingConfidence: .5});
        this.model = await buat('GPU').catch(() => buat('CPU'));
      }
    } catch (e) { aliran.getTracks().forEach(t => t.stop()); throw e; }
    aliran.getVideoTracks()[0].addEventListener('ended', () => { this.hidup = false; this.saatPutus(); });
    this.hidup = true; this.putar();
  }
  putar() {
    if (!this.hidup) return;
    const v = this.video, kini = performance.now();
    if (!document.hidden && v.videoWidth && v.currentTime !== this.akhir && kini - (this.lacak || 0) > Math.min(60, this.ms * .7)) {
      this.akhir = v.currentTime;
      try { const h = this.model.detectForVideo(v, kini); this.lacak = performance.now(); this.ms = this.ms * .9 + (this.lacak - kini) * .1; this.proses(h.landmarks, kini); this.gagal = 0; }
      catch (e) { if (++this.gagal > 30) { console.error(e); this.hidup = false; this.saatPutus(); return; } }
    }
    requestAnimationFrame(() => this.putar());
  }
  // Letak tangan dihitung terhadap bahu dan ukuran badan, sehingga jangkauan anak kecil dan dewasa sama adilnya.
  proses(semua, t = performance.now()) {
    const asp = (this.video.videoWidth || 960) / (this.video.videoHeight || 540), orang = [];
    for (const lm of semua) {
      const p = i => ({x: (1 - lm[i].x) * asp, y: lm[i].y, v: lm[i].visibility ?? 1}), a = p(11), b = p(12), c = p(23), d = p(24);
      if (Math.min(a.v, b.v) < .5) continue;
      const cx = (a.x + b.x) / 2, cy = (a.y + b.y) / 2, badan = Math.min(c.v, d.v) > .5 ? Math.hypot((c.x + d.x) / 2 - cx, (c.y + d.y) / 2 - cy) * .72 : 0;
      const skala = Math.max(Math.hypot(a.x - b.x, a.y - b.y), badan); if (skala < .035) continue;
      if (orang.some(o => Math.hypot(o.cx - cx, o.cy - cy) < .5 * Math.max(o.skala, skala))) continue; // orang yang sama terbaca dua kali
      orang.push({cx, cy, skala, p});
    }
    orang.sort((a, b) => b.skala - a.skala);
    let pasang = [null, null];
    if (this.jumlah === 1) pasang[0] = orang.sort((a, b) => this.jarak(0, a, t) - this.jarak(0, b, t))[0] || null;
    else if (orang.length > 1) pasang = orang.slice(0, 2).sort((a, b) => a.cx - b.cx);
    else if (orang.length) { const o = orang[0], j0 = this.jarak(0, o, t), j1 = this.jarak(1, o, t); pasang[j0 === j1 ? (o.cx < asp / 2 ? 0 : 1) : j0 < j1 ? 0 : 1] = o; }
    pasang.forEach((o, i) => o && this.isi(this.pemain[i], o, t));
  }
  jarak(i, o, t) { const p = this.pemain[i]; return t - p.lihat < 1200 ? Math.hypot(p.cx - o.cx, p.cy - o.cy) : 9; }
  isi(p, o, t) {
    const baru = t - p.lihat > 1500, dt = Math.min(.12, Math.max(.008, (t - p.t) / 1000)), k = s => 1 - Math.exp(-dt / s);
    p.cx = o.cx; p.cy = o.cy;
    // Titik acuan mengikuti badan perlahan: melangkah ke samping tetap menambah jangkauan.
    if (baru) { p.skala = o.skala; p.jx = o.cx; p.jy = o.cy; } else { p.skala += (o.skala - p.skala) * k(o.skala > p.skala ? .5 : 2.5); p.jx += (o.cx - p.jx) * k(1.6); p.jy += (o.cy - p.jy) * k(1.6); }
    p.t = p.lihat = t; p.titik = [];
    [[13, 15], [14, 16]].forEach(([siku, gelang], i) => {
      const s = o.p(siku), g = o.p(gelang), h = p.tangan[i]; if (g.v < .35 || g.y > 1.12) return;
      const f = s.v > .35 ? .28 : 0, x = g.x + (g.x - s.x) * f, y = g.y + (g.y - s.y) * f; p.titik.push([x, y]);
      if (t - h.lihat > 300) { h.sx.ulang(); h.sy.ulang(); }
      const R = p.skala * 1.7, dth = Math.min(.12, Math.max(.008, (t - h.lihat) / 1000)); h.x = h.sx.isi((x - p.jx) / R, dth); h.y = h.sy.isi((y - p.jy) / R, dth); h.lihat = t;
    });
  }
  ada(i, t = performance.now()) { return this.hidup && t - this.pemain[i].lihat < 450; }
  terlaluDekat(i) { return this.pemain[i].skala > .36; }
  angkatTangan(i, t = performance.now()) { return this.ada(i, t) && this.pemain[i].tangan.every(h => t - h.lihat < 350 && h.y < -.45); }
}
