import {W, N} from './basa.js';
// Tujuh kodon pertama gen beta-globin manusia (HBB), untai pengode 5′→3′.
const GEN = 'ATGGTGCATCTGACTCCTGAG', NN = GEN.length, NK = NN / 3;
const KOMPLEMEN = {A: 'T', T: 'A', G: 'C', C: 'G'}, PASANG = {A: 'U', U: 'A', G: 'C', C: 'G'};
const CETAKAN = [...GEN].map(b => KOMPLEMEN[b]).join(''), MRNA = GEN.replaceAll('T', 'U');
const KODON = Array.from({length: NK}, (_, i) => MRNA.slice(i * 3, i * 3 + 3));
const SIFAT = {nonpolar: ['Nonpolar', '#f3cf96'], polar: ['Polar', '#a6e3c4'], basa: ['Basa', '#a9c4ff'], asam: ['Asam', '#ffa39b']};
const AA = {AUG: ['Met', 'metionin', 'nonpolar'], GUG: ['Val', 'valin', 'nonpolar'], CAU: ['His', 'histidin', 'basa'], CUG: ['Leu', 'leusin', 'nonpolar'],
  ACU: ['Thr', 'treonin', 'polar'], CCU: ['Pro', 'prolin', 'nonpolar'], GAG: ['Glu', 'asam glutamat', 'asam']};
// Pilihan tRNA tiap langkah. Yang benar selalu ada, sisanya pengecoh dari gen yang sama.
const PILIHAN = [null, ['CAU', 'GUG', 'ACU'], ['CAU', 'CUG', 'GAG'], ['CCU', 'GUG', 'CUG'], ['ACU', 'CCU', 'CAU'], ['CUG', 'ACU', 'CCU'], ['GUG', 'GAG', 'CAU']];
const URUTAN = ['pertama', 'kedua', 'ketiga'];
const X0 = 130, DX = 33, KX = 400, LK = 108, YM = 372; // KX: tengah situs P, LK: lebar satu kodon
const jepit = (v, a, b) => Math.min(b, Math.max(a, v)), halus = t => t * t * (3 - 2 * t);
const petak = (b, x, y, u = 29) => `<g transform="translate(${x} ${y})"><rect x="${-u / 2}" y="${-u / 2}" width="${u}" height="${u}" rx="${u * .24}" fill="${W[b]}"/><text y="${u * .25}" text-anchor="middle" font-size="${u * .68}" font-weight="800" fill="#1c0c13">${b}</text></g>`;
const teks = (t, x, y, o = '') => `<text x="${x}" y="${y}" fill="#f8eee0" font-size="19" ${o}>${t}</text>`;
const bola = (k, x, y, r = 24) => `<g transform="translate(${x} ${y})"><circle r="${r}" fill="${SIFAT[AA[k][2]][1]}" stroke="#1c0c13" stroke-width="3"/><text y="6" text-anchor="middle" font-size="${r * .74}" font-weight="700" fill="#1c0c13">${AA[k][0]}</text></g>`;

// tRNA: titik (0,0) di tengah antikodon. Antikodon ditulis 3′→5′ supaya sejajar dengan kodon.
const trna = (k, x, y, {asam = true, s = 1, o = 1} = {}) => `<g transform="translate(${x} ${y}) scale(${s})" opacity="${o}">
  <path d="M-46 -20Q-46 -62 -16 -72V-112Q-16 -122 0 -122T16 -112V-72Q46 -62 46 -20Z" fill="#d9cbc6" stroke="#1c0c13" stroke-width="3"/>
  ${[...k].map((b, i) => petak(PASANG[b], (i - 1) * 31, 0)).join('')}${asam ? bola(k, 0, -140) : ''}</g>`;

export class Dogma {
  constructor(svg, pesan, ubah) { Object.assign(this, {svg, pesan, ubah, bawa: new Map(), tahap: 0}); addEventListener('resize', () => this.gambar()); this.ke_(0); }
  ke_(tahap) { this.tahap = tahap; this.p = 0; this.k = 0; this.f = 0; this.sibuk = false; this.bawa.clear(); this.gambar(); this.ubah(); }
  aksi(a) { this.ke_(a === 'lanjut' ? this.tahap + 1 : a === 'awal' ? 0 : this.tahap); }

  panel() {
    const kunci = `<div class="kunci">${Object.values(SIFAT).map(([n, c]) => `<span><i style="background:${c}"></i>${n}</span>`).join('')}</div>`;
    if (this.tahap === 0) {
      const n = Math.floor(this.p), usai = n >= NN;
      return `<h2>Transkripsi: DNA ke mRNA</h2><p>${usai
        ? 'mRNA selesai. Urutannya sama dengan untai pengode, hanya T diganti U. Di sel manusia, mRNA dipotong dan disambung dulu sebelum keluar dari inti.'
        : 'RNA polimerase membuka DNA, membaca untai cetakan dari 3′ ke 5′, dan menyusun mRNA dari 5′ ke 3′.'}</p>
        <dl><dt>Gen</dt><dd>beta-globin</dd><dt>Tersalin</dt><dd>${n} dari ${NN} basa</dd></dl>${usai ? '<button data-aksi="lanjut">Lanjut ke translasi</button>' : ''}`;
    }
    if (this.tahap === 1) {
      const usai = this.k >= NK - 1, k = KODON[this.k + 1];
      return `<h2>Translasi: mRNA ke protein</h2><p>${usai
        ? 'Tujuh asam amino sudah tersambung. Ribosom sebenarnya terus membaca sampai kodon stop UAA.'
        : 'Ribosom membaca tiga basa sekaligus. Cari tRNA yang antikodonnya berpasangan dengan kodon di situs A.'}</p>
        <dl>${usai ? '' : `<dt>Kodon di situs A</dt><dd>${k}</dd>`}<dt>Asam amino</dt><dd>${this.k + 1} dari ${NK}</dd></dl>${kunci}${usai ? '<button data-aksi="lanjut">Lihat hasilnya</button>' : ''}`;
    }
    return `<h2>Dari gen ke protein</h2><p>Setiap tiga basa menentukan satu asam amino. Rantai lengkapnya melipat menjadi beta-globin, salah satu bagian hemoglobin.</p>
      <p style="margin-top:8px">Pada anemia sel sabit, kodon ketujuh berubah dari GAG menjadi GUG, sehingga glutamat diganti valin.</p>${kunci}
      <button data-aksi="hemoglobin">Lihat hemoglobin 3D</button> <button data-aksi="awal">Ulangi dari DNA</button>`;
  }
  petunjuk(kamera) {
    const c = kamera ? 'Cubit' : 'Seret';
    return this.tahap === 0 ? `${c} RNA polimerase${kamera ? ', lalu geser' : ''} ke kanan sepanjang DNA.`
      : this.tahap === 1 ? (kamera ? 'Cubit sebuah tRNA, bawa ke situs A, lalu lepaskan.' : 'Seret sebuah tRNA ke situs A pada ribosom.')
      : 'Baca tiap kolom dari atas ke bawah: DNA, mRNA, lalu asam amino.';
  }

  gambar() {
    const sempit = innerWidth <= 700, px = X0 + (this.p - 1) * DX;
    // Di layar sempit, bidang pandang diperkecil supaya hurufnya tetap terbaca.
    const vb = !sempit ? [0, 0, 900, 600] : this.tahap === 0 ? [jepit(px - 230, -10, 440), 40, 470, 370] : this.tahap === 1 ? [96, 60, 600, 540] : [100, 50, 700, 440];
    this.svg.setAttribute('viewBox', vb.join(' '));
    this.svg.innerHTML = [this.transkripsi, this.translasi, this.hasil][this.tahap].call(this) + '<g class="bawaan"></g>';
    this.gambarBawaan();
  }
  transkripsi() {
    const p = this.p, x = i => X0 + i * DX, cx = x(p - 1), xa = x(0) - 34, xb = x(NN - 1) + 26;
    const buka = i => p >= NN ? 0 : halus(jepit(1.5 - Math.abs(i - (p - 1.5)) / 3.2, 0, 1)) * (p > 0 ? 1 : .001);
    const yp = i => 190 - 48 * buka(i), yr = i => p >= NN ? 340 : 274 + 66 * halus(jepit((p - 4 - i) / 4, 0, 1));
    const garis = (y, n, w) => `<polyline points="${Array.from({length: n}, (_, i) => `${x(i)},${y(i)}`).join(' ')}" fill="none" stroke="${w}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round" opacity=".55"/>`;
    const n = Math.min(NN, Math.floor(p + 1e-6));
    let s = p >= NN ? '' : `<ellipse cx="${cx}" cy="214" rx="112" ry="104" fill="#a3213f" opacity=".82"/>${teks('RNA polimerase', cx, 100, 'text-anchor="middle" font-weight="700"')}`;
    s += garis(yp, NN, '#cdbfc0') + garis(() => 236, NN, '#cdbfc0') + (n ? garis(yr, n, W.U) : '');
    for (let i = 0; i < NN; i++) {
      if (buka(i) < .15) s += `<path d="M${x(i)} ${yp(i) + 14}V222" stroke="#fff" stroke-width="3"/>`;
      s += petak(GEN[i], x(i), yp(i)) + petak(CETAKAN[i], x(i), 236);
      if (i < n) s += petak(MRNA[i], x(i), yr(i));
    }
    const u = 'text-anchor="end" font-weight="700"';
    s += teks('5′', xa + 10, 197, u) + teks('3′', xb, 197, 'font-weight="700"') + teks('3′', xa + 10, 243, u) + teks('5′', xb, 243, 'font-weight="700"');
    if (p >= NN) s += teks('Untai pengode', x(0) - 14, 158) + teks('Untai cetakan', x(0) - 14, 276);
    if (n) s += teks('5′', xa + 10, yr(0) + 7, u) + (p >= NN ? teks('3′', xb, 347, 'font-weight="700"') : '') + teks('mRNA', x(0) - 14, yr(0) + 42);
    if (!this.p) s += `<g stroke="#f8eee0" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M${cx + 126} 336H${cx + 196}M${cx + 180} 322L${cx + 196} 336L${cx + 180} 350"/></g>${teks('Geser ke kanan', cx + 210, 343)}`;
    return s;
  }
  translasi() {
    const e = halus(this.f), k = this.k, x = i => KX + (i - k - e) * LK, usai = k >= NK - 1;
    const pindah = this.sibuk, akhir = pindah ? k + 1 : k; // pemegang rantai setelah ikatan peptida terbentuk
    let s = `<path d="M${KX - 150} 344Q${KX - 175} 120 ${KX + 54} 112T${KX + 258} 344Z" fill="#6b2a45"/><rect x="${KX - 120}" y="346" width="348" height="82" rx="38" fill="#8d3a58"/>`;
    s += teks('Ribosom', KX + 70, 98, 'font-weight="700"');
    s += teks('Situs P', KX, 416, 'text-anchor="middle"') + teks('Situs A', KX + LK, 416, 'text-anchor="middle"');
    if (!pindah && !usai) s += `<rect class="slot" x="${KX + LK - 50}" y="166" width="100" height="188" rx="18" fill="#ffffff12" stroke="#f8eee0" stroke-width="2.5" stroke-dasharray="7 8"/>`;
    s += `<path d="M${Math.max(20, x(0) - 60)} ${YM}H${x(NK - 1) + 60}" stroke="${W.U}" stroke-width="9" stroke-linecap="round" opacity=".55"/>`;
    KODON.forEach((c, i) => [...c].forEach((b, j) => { const q = x(i) + (j - 1) * 31; if (q > 10) s += petak(b, q, YM); }));
    s += teks('3′', x(NK - 1) + 68, YM + 7, 'font-weight="700"') + (x(0) - 78 > 0 ? teks('5′', x(0) - 64, YM + 7, 'text-anchor="end" font-weight="700"') : '');
    s += trna(KODON[k], x(k), YM - 34, {asam: false, o: pindah ? 1 - e : 1});
    if (pindah) s += trna(KODON[k + 1], x(k + 1), YM - 34, {asam: false});
    // Rantai: asam amino terbaru menempel pada tRNA, yang lama berderet ke kiri atas.
    const t = Array.from({length: akhir + 1}, (_, i) => { const j = akhir - i; return [x(akhir) - 45 * j, YM - 174 - 34 * Math.min(j, 3) - (j % 2 ? 0 : 9 * Math.min(j, 1))]; });
    s += `<polyline points="${t.map(q => q.join()).join(' ')}" fill="none" stroke="#f8eee0" stroke-width="6"/>` + t.map((q, i) => bola(KODON[i], ...q)).join('');
    if (!usai) s += PILIHAN[k + 1].map((c, i) => trna(c, this.xPilih(i), 580, {s: .84})).join('');
    return s;
  }
  xPilih(i) { return KX + LK / 2 + (i - 1) * 150; }
  hasil() {
    const L = 102, x = i => 190 + i * L, baris = [[130, 'DNA'], [240, 'mRNA'], [370, 'Protein']];
    let s = baris.map(([y, n]) => teks(n, 122, y + 7, 'text-anchor="end" font-weight="700"')).join('');
    s += `<path d="M${x(0)} 370H${x(NK - 1)}" stroke="#f8eee0" stroke-width="6"/>`;
    KODON.forEach((c, i) => {
      [...c].forEach((b, j) => { s += petak(CETAKAN[i * 3 + j], x(i) + (j - 1) * 30, 130, 28) + petak(b, x(i) + (j - 1) * 30, 240, 28); });
      for (const y of [158, 268]) s += `<path d="M${x(i)} ${y}v${y === 158 ? 48 : 58}m-7 -8l7 8l7 -8" stroke="#f8eee0" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity=".7"/>`;
      s += bola(c, x(i), 370, 32) + teks(AA[c][1].replace('asam ', ''), x(i), 428, 'text-anchor="middle"');
    });
    return s + teks('Untai cetakan, 3′ ke 5′', x(0) - 44, 100) + `<rect x="${x(6) - 50}" y="106" width="100" height="336" rx="18" fill="none" stroke="#ffc64d" stroke-width="3"/>` + teks('Kodon ke-7', x(6), 468, 'text-anchor="middle" font-weight="700"');
  }

  titik(x, y) { return new DOMPoint(x, y).matrixTransform(this.svg.getScreenCTM().inverse()); }
  turun(id, x, y) {
    const q = this.titik(x, y);
    if (this.tahap === 0 && this.p < NN) {
      const cx = X0 + (this.p - 1) * DX;
      if (Math.hypot((q.x - cx) / 130, (q.y - 214) / 125) < 1) this.bawa.set(id, {jenis: 'pol', beda: q.x - cx});
    } else if (this.tahap === 1 && !this.sibuk && this.k < NK - 1 && q.y > 425) {
      const i = [0, 1, 2].find(i => Math.abs(q.x - this.xPilih(i)) < 74);
      if (i !== undefined) { this.bawa.set(id, {jenis: 'trna', c: PILIHAN[this.k + 1][i], x: q.x, y: q.y}); this.gambarBawaan(); }
    }
  }
  gerak(id, x, y) {
    const d = this.bawa.get(id); if (!d) return; const q = this.titik(x, y);
    if (d.jenis === 'trna') { d.x = q.x; d.y = q.y; return this.gambarBawaan(); }
    // Polimerase hanya bisa maju, dan paling jauh satu basa tiap langkah supaya tidak melompat.
    const n = Math.floor(this.p), tuju = (q.x - d.beda - X0) / DX + 1;
    this.p = jepit(Math.max(this.p, Math.min(tuju, this.p + 1)), 0, NN);
    if (this.p > NN - .3) { this.p = NN; this.bawa.clear(); }
    this.gambar(); if (Math.floor(this.p) !== n) this.ubah();
  }
  dekat(d) { return Math.abs(d.x - KX - LK) < 95 && d.y > 130 && d.y < 425; }
  gambarBawaan() {
    const semua = [...this.bawa.values()].filter(d => d.jenis === 'trna'), kena = semua.some(d => this.dekat(d));
    this.svg.querySelector('.bawaan').innerHTML = semua.map(d => {
      const t = this.dekat(d) ? .65 : 0, y = d.y + 66;
      return trna(d.c, d.x + (KX + LK - d.x) * t, y + (YM - 34 - y) * t);
    }).join('');
    const s = this.svg.querySelector('.slot'); s?.setAttribute('fill', kena ? '#ffc64d40' : '#ffffff12'); s?.setAttribute('stroke', kena ? '#ffc64d' : '#f8eee0');
  }
  naik(id) {
    const d = this.bawa.get(id); if (!d) return; this.bawa.delete(id); if (d.jenis !== 'trna') return;
    this.gambarBawaan(); if (!this.dekat(d) || this.sibuk) return;
    const kodon = KODON[this.k + 1];
    if (d.c === kodon) return this.translokasi();
    const i = [...kodon].findIndex((b, j) => b !== d.c[j]), b = kodon[i];
    this.pesan(`Belum cocok. Basa ${URUTAN[i]} kodon adalah ${b}, sedangkan antikodon ini membawa ${PASANG[d.c[i]]}. ${N[b]} berpasangan dengan ${N[PASANG[b]].toLowerCase()}.`, 6500);
  }
  translokasi() {
    this.sibuk = true; this.f = 0; this.gambar();
    const lama = matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : 900, t0 = performance.now() + 450, tahap = this.tahap;
    const langkah = t => {
      if (!this.sibuk || this.tahap !== tahap) return;
      this.f = jepit((t - t0) / lama, 0, 1);
      if (this.f >= 1) { this.k++; this.f = 0; this.sibuk = false; this.gambar(); return this.ubah(); }
      this.gambar(); requestAnimationFrame(langkah);
    };
    requestAnimationFrame(langkah);
  }
}
