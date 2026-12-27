// Pelacakan tangan (MediaPipe). Gambar kamera diolah di peramban, tidak dikirim ke server.
// Semua berkas disajikan dari situs ini sendiri, lalu disimpan peramban untuk kunjungan berikutnya.
const WASM = 'pustaka/vision_wasm_internal.wasm.bin', MODEL = 'pustaka/hand_landmarker.task';
const UKURAN = {[WASM]: 2885339, [MODEL]: 7819105}, SIMPANAN = 'kamera-molekuler-1';
export const TOTAL_MB = Math.round((UKURAN[WASM] + UKURAN[MODEL]) / 1e6);

async function ambil(url, lapor) {
  const kotak = await globalThis.caches?.open(SIMPANAN).catch(() => null);
  const ada = await kotak?.match(url).catch(() => null);
  if (ada) { lapor(UKURAN[url]); return ada.arrayBuffer(); }
  const r = await fetch(url); if (!r.ok) throw new Error(`${url}: ${r.status}`);
  const potongan = [], baca = r.body.getReader(); let n = 0;
  for (;;) { const {done, value} = await baca.read(); if (done) break; potongan.push(value); n += value.length; lapor(n); }
  if (n !== UKURAN[url]) throw new Error(`${url}: unduhan tidak lengkap`);
  const b = new Blob(potongan); await kotak?.put(url, new Response(b)).catch(() => {});
  return b.arrayBuffer();
}
const bukaGzip = b => new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
const TULANG = [[0,1,2,3,4],[0,5,6,7,8],[5,9,10,11,12],[9,13,14,15,16],[13,17,18,19,20],[0,17]];
const jarak = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

const LEPAS = 75;

// Saringan One Euro: kuat saat tangan diam (menghapus getaran), ringan saat bergerak cepat (tidak tertinggal).
class Saring {
  isi(x, t) {
    if (this.x === undefined) { this.x = this.m = x; this.v = 0; this.t = t; return x; }
    const dt = Math.min(.1, Math.max(.004, (t - this.t) / 1000)), a = f => 1 / (1 + 1 / (2 * Math.PI * f * dt));
    this.v += ((x - this.m) / dt - this.v) * a(1.6); this.m = x; this.t = t;
    return this.x += (x - this.x) * a(1.3 + .014 * Math.abs(this.v));
  }
}

export class Pelacak {
  constructor(video, kanvas, penunjuk) {
    Object.assign(this, {video, kanvas, penunjuk, tangan: new Map(), jalan: false, ms: 0, ringan: false, n: 0});
    this.c = kanvas.getContext('2d');
  }
  async muatModel(lapor) {
    const dapat = {}, hitung = u => n => { dapat[u] = n; lapor(((dapat[WASM] || 0) + (dapat[MODEL] || 0)) / (UKURAN[WASM] + UKURAN[MODEL])); };
    const [wasm, model, {HandLandmarker}] = await Promise.all([ambil(WASM, hitung(WASM)).then(bukaGzip), ambil(MODEL, hitung(MODEL)), import('./pustaka/vision_bundle.mjs')]);
    const url = URL.createObjectURL(new Blob([wasm], {type: 'application/wasm'}));
    const buat = delegate => HandLandmarker.createFromOptions({wasmLoaderPath: 'pustaka/vision_wasm_internal.js', wasmBinaryPath: url},
      {baseOptions: {modelAssetBuffer: new Uint8Array(model.slice(0)), delegate}, runningMode: 'VIDEO', numHands: 2});
    try { return await buat('GPU'); } catch (e) { console.warn('GPU tidak tersedia, memakai CPU', e); return await buat('CPU'); }
  }
  async mulai(lapor = () => {}) {
    const aliran = await navigator.mediaDevices.getUserMedia({video: {width: {ideal: this.ringan ? 640 : 1280}, height: {ideal: this.ringan ? 360 : 720}, facingMode: 'user'}, audio: false});
    try {
      this.video.srcObject = aliran; await this.video.play();
      this.model ??= await this.muatModel(lapor);
    } catch (e) { aliran.getTracks().forEach(t => t.stop()); throw e; }
    this.jalan = true; this.tAkhir = -1; this.n = 0; this.putar();
  }
  berhenti() {
    this.jalan = false; this.video.srcObject?.getTracks().forEach(t => t.stop()); this.video.srcObject = null;
    for (const id of this.tangan.keys()) this.lepas(id);
    this.c.clearRect(0, 0, this.kanvas.width, this.kanvas.height);
  }
  putar() {
    if (!this.jalan) return;
    // Mode ringan memberi jeda di antara pelacakan supaya gambar 3D tetap lancar.
    const jeda = this.ringan ? Math.min(90, this.ms * 1.6) : 0;
    if (this.video.currentTime !== this.tAkhir && this.video.videoWidth && performance.now() - (this.tLacak || 0) >= jeda) {
      this.tAkhir = this.video.currentTime;
      const t = performance.now(), h = this.model.detectForVideo(this.video, t);
      this.tLacak = performance.now();
      const ms = this.tLacak - t; this.n++;
      if (this.n > 5) this.ms = this.ms ? this.ms * .92 + ms * .08 : ms; // bingkai awal selalu lambat, jadi dilewati
      if (this.n === 60 && this.ms > 45 && !this.ringan) this.saatLambat?.();
      this.proses(h.landmarks, h.handedness.map(x => x[0].categoryName), t);
    }
    this.gambar();
    requestAnimationFrame(() => this.putar());
  }
  // Koordinat kamera (0..1) ke piksel layar: dicerminkan dan mengikuti object-fit: cover.
  keLayar(p) {
    const vw = this.video.videoWidth || 1280, vh = this.video.videoHeight || 720, s = Math.max(innerWidth / vw, innerHeight / vh);
    return {x: innerWidth / 2 - (p.x - .5) * vw * s, y: innerHeight / 2 + (p.y - .5) * vh * s};
  }
  // Pasangkan tangan dengan yang terlihat sebelumnya menurut jarak, bukan label kiri/kanan yang kadang tertukar.
  cocokkan(daftar) {
    const batas = daftar.length === 1 && this.tangan.size === 1 ? 900 : 380; // satu tangan: boleh melompat jauh
    const calon = [], hasil = Array(daftar.length), dipakai = new Set();
    daftar.forEach((p, i) => { for (const [id, h] of this.tangan) calon.push([jarak(p[9], h.p[9]), i, id]); });
    for (const [d, i, id] of calon.sort((x, y) => x[0] - y[0])) if (d < batas && !hasil[i] && !dipakai.has(id)) { hasil[i] = id; dipakai.add(id); }
    return daftar.map((_, i) => hasil[i] || 't' + (this.urut = (this.urut || 0) + 1));
  }
  proses(semua, _sisi, t = performance.now()) {
    const mentah = semua.map(lm => lm.map(q => this.keLayar(q))), ids = this.cocokkan(mentah);
    mentah.forEach((m, i) => {
      const id = ids[i], lm = semua[i];
      let h = this.tangan.get(id); if (!h) this.tangan.set(id, h = {cubit: false, saring: m.map(() => [new Saring(), new Saring()])});
      const p = h.p = m.map((q, n) => ({x: h.saring[n][0].isi(q.x, t), y: h.saring[n][1].isi(q.y, t)}));
      h.t = t;
      // Rasio cubit memakai kedalaman (z), supaya tangan yang miring tidak dikira mencubit.
      const vw = this.video.videoWidth || 1280, vh = this.video.videoHeight || 720;
      const d3 = (a, b) => Math.hypot((lm[a].x - lm[b].x) * vw, (lm[a].y - lm[b].y) * vh, ((lm[a].z || 0) - (lm[b].z || 0)) * vw);
      const r0 = d3(4, 8) / (d3(0, 9) || 1); h.r = h.r === undefined ? r0 : h.r + (r0 - h.r) * .55;
      // Cubitan baru dianggap lepas bila jari terbuka jelas selama LEPAS milidetik.
      if (h.cubit && h.r > .5) h.buka ??= t; else h.buka = undefined;
      const kini = h.cubit ? !(h.buka !== undefined && t - h.buka >= LEPAS) : h.r < .28;
      const w0 = h.cubit || kini ? 1 : Math.min(1, Math.max(0, (.6 - h.r) / .3));
      const w = h.w = h.w === undefined ? w0 : h.w + (w0 - h.w) * (w0 === 1 ? .35 : .12);
      if (h.buka === undefined || !h.cubit) { h.x = p[8].x + (p[4].x - p[8].x) * w / 2; h.y = p[8].y + (p[4].y - p[8].y) * w / 2; }
      const el = document.elementFromPoint(h.x, h.y)?.closest('button');
      if (h.sorot !== el) { h.sorot?.classList.remove('sorot'); el?.classList.add('sorot'); h.sorot = el; }
      if (kini && !h.cubit) { if (el) el.click(); else { h.pegang = true; this.penunjuk.turun(id, h.x, h.y); } }
      else if (!kini && h.cubit) { 
        // Membuka jari menggeser titik pegangan, jadi pakai posisi sesaat sebelum jari mulai terbuka.
        const j = h.jejak?.findLast(q => q.t <= h.buka - 130) || h.jejak?.[0];
        if (h.pegang && j) this.penunjuk.gerak(id, j.x, j.y);
        h.pegang = false; h.buka = undefined; h.jejak = null; this.penunjuk.naik(id);
      }
      else if (!kini || h.pegang) this.penunjuk.gerak(id, h.x, h.y);
      if (kini) { (h.jejak ??= []).push({t, x: h.x, y: h.y}); if (h.jejak.length > 40) h.jejak.shift(); }
      h.cubit = kini;
    });
    // Saat memegang sesuatu, beri waktu lebih lama bila tangan hilang sesaat dari kamera.
    for (const [id, h] of this.tangan) if (t - h.t > (h.pegang ? 600 : 250)) this.lepas(id);
  }
  lepas(id) { this.tangan.get(id)?.sorot?.classList.remove('sorot'); this.penunjuk.naik(id); this.tangan.delete(id); }
  gambar() {
    const d = devicePixelRatio, k = this.kanvas, c = this.c;
    if (k.width !== innerWidth * d || k.height !== innerHeight * d) { k.width = innerWidth * d; k.height = innerHeight * d; }
    c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, innerWidth, innerHeight); c.lineCap = c.lineJoin = 'round';
    // Kerangka digambar mengikuti laju layar, meluncur di antara dua gambar kamera.
    const t = performance.now(), a = 1 - Math.exp(-Math.min(60, t - (this.tg || t)) / 16); this.tg = t;
    for (const h of this.tangan.values()) {
      const luncur = (q, z) => q ? {x: q.x + (z.x - q.x) * a, y: q.y + (z.y - q.y) * a} : {x: z.x, y: z.y};
      h.g = h.p.map((z, i) => luncur(h.g?.[i], z)); h.k = luncur(h.k, h);
      c.strokeStyle = '#f8eee05c'; c.lineWidth = 2.5;
      for (const j of TULANG) { c.beginPath(); j.forEach((n, i) => c[i ? 'lineTo' : 'moveTo'](h.g[n].x, h.g[n].y)); c.stroke(); }
      c.beginPath(); c.arc(h.k.x, h.k.y, h.cubit ? 11 : 17, 0, 7); c.lineWidth = 4; c.strokeStyle = c.fillStyle = h.cubit ? '#ffc64d' : '#f8eee0';
      c[h.cubit ? 'fill' : 'stroke']();
    }
  }
}
