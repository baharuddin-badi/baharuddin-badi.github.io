export const W = {A: '#5fce8b', T: '#ff7a6b', G: '#ffc64d', C: '#62aefc', U: '#d48bf2'};
export const N = {A: 'Adenin', T: 'Timin', G: 'Guanin', C: 'Sitosin', U: 'Urasil'};
const purin = b => b === 'A' || b === 'G', ikatan = b => 'GC'.includes(b) ? 3 : 2;
// Cetakan ditulis 3′→5′ dari kiri, jadi untai baru terbaca 5′→3′ dari kiri.
const SOAL = ['TACGGA', 'TACAAG', 'TACCGT', 'TACTTC'];
const ASAM = {AUG: 'metionin', CCU: 'prolin', UUC: 'fenilalanin', GCA: 'alanin', AAG: 'lisin'};
const X0 = 165, DX = 114, YA = 92, YB = 356, YBAKI = 520;

function bentuk(b, balik = false) {
  // Titik (0,0) adalah tempat basa menempel pada gula. Basa memanjang ke bawah.
  const s = balik ? -1 : 1, hex = y => `M0 ${s * y}L31 ${s * (y + 16)}V${s * (y + 48)}L0 ${s * (y + 64)}L-31 ${s * (y + 48)}V${s * (y + 16)}Z`;
  const cincin = purin(b) ? `<path d="M0 0L26 ${s * 17}L17 ${s * 50}H-17L-26 ${s * 17}Z"/><path d="${hex(42)}"/>` : `<path d="${hex(0)}"/>`;
  return `<g fill="${W[b]}" stroke="#1c0c13" stroke-width="3" stroke-linejoin="round">${cincin}</g>
    <text y="${s * (purin(b) ? 74 : 32) + 10}" text-anchor="middle" font-size="29" font-weight="800" fill="#1c0c13">${b}</text>`;
}
const panjang = b => purin(b) ? 106 : 64;

export class Basa {
  constructor(svg, pesan, ubah) { Object.assign(this, {svg, pesan, ubah, rna: false, no: 0, bawa: new Map()}); this.mulai(false); }
  get cetakan() { return SOAL[this.no % SOAL.length]; }
  pasangan(b) { return {A: this.rna ? 'U' : 'T', T: 'A', G: 'C', C: 'G'}[b]; }
  get selesai() { return this.isi.every(Boolean); }
  mulai(rna) { this.rna = rna; this.isi = Array(6).fill(null); this.bawa.clear(); this.gambar(); this.ubah(); }
  aksi() { this.no++; this.mulai(this.rna); }
  panel() {
    const jadi = this.isi.filter(Boolean).length, h = this.isi.reduce((s, b) => s + (b ? ikatan(b) : 0), 0);
    const untai = this.isi.map(b => b || '·').join('');
    let akhir = '';
    if (this.selesai) akhir = (this.rna
      ? `<p>Dibaca tiga basa sekaligus: <b>${untai.slice(0, 3)}</b> menjadi ${ASAM[untai.slice(0, 3)]}, <b>${untai.slice(3)}</b> menjadi ${ASAM[untai.slice(3)]}.</p>`
      : `<p>Untai baru lengkap. Pasangan G–C lebih kuat karena memiliki tiga ikatan hidrogen.</p>`) + '<button>Urutan berikutnya</button>';
    return `<h2>${this.rna ? 'Transkripsi: DNA ke mRNA' : 'Replikasi: menyalin DNA'}</h2>
      <p>${this.rna ? 'RNA memakai urasil (U) sebagai pengganti timin. Adenin pada cetakan berpasangan dengan U.' : 'Basa besar (purin) selalu bertemu basa kecil (pirimidin), sehingga lebar DNA tetap sama.'}</p>
      <dl><dt>Terpasang</dt><dd>${jadi} dari 6</dd><dt>Ikatan hidrogen</dt><dd>${h}</dd><dt>Untai baru</dt><dd>5′-${untai}-3′</dd></dl>${akhir}`;
  }
  gambar() {
    const baki = ['A', this.rna ? 'U' : 'T', 'G', 'C'], x = i => X0 + i * DX;
    const rangka = (y, a, b, nama) => `<path d="M${X0 - 45} ${y}H${x(5) + 45}" stroke="#cdbfc0" stroke-width="13" stroke-linecap="round"/>
      <g fill="#f8eee0" font-size="21" font-weight="700"><text x="${X0 - 62}" y="${y + 7}" text-anchor="end">${a}</text><text x="${x(5) + 62}" y="${y + 7}">${b}</text></g>
      <text x="${X0 - 45}" y="${nama[1]}" fill="#f8eee0" font-size="17">${nama[0]}</text>`;
    let s = rangka(YA, '3′', '5′', ['Untai cetakan DNA', YA - 22]) + rangka(YB, '5′', '3′', [this.rna ? 'mRNA baru' : 'Untai DNA baru', YB + 32]);
    [...this.cetakan].forEach((b, i) => {
      s += `<g transform="translate(${x(i)} ${YA})">${bentuk(b)}</g>`;
      const p = this.isi[i], yb = YA + panjang(b);
      if (p) {
        const n = ikatan(p), ya = YB - panjang(p);
        s += `<g transform="translate(${x(i)} ${YB})">${bentuk(p, true)}</g>`;
        for (let k = 0; k < n; k++) { const dx = (k - (n - 1) / 2) * 13; s += `<path d="M${x(i) + dx} ${yb + 2}V${ya - 2}" stroke="#fff" stroke-width="4" stroke-dasharray="5 6"/>`; }
      } else s += `<rect class="slot" data-i="${i}" x="${x(i) - 33}" y="${yb + 18}" width="66" height="${YB - yb - 30}" rx="16" fill="#ffffff12" stroke="#f8eee0" stroke-width="2.5" stroke-dasharray="7 8"/>`;
    });
    baki.forEach((b, i) => {
      const bx = 225 + i * 150;
      s += `<g class="ambil" transform="translate(${bx} ${YBAKI + 66 - (purin(b) ? 0 : 21)})">${bentuk(b, true)}</g><text x="${bx + 42}" y="${YBAKI + 20}" fill="#f8eee0" font-size="18">${N[b]}</text>`;
    });
    this.svg.innerHTML = s + '<g id="bawaan"></g>'; this.baki = baki;
  }
  ke(x, y) { return new DOMPoint(x, y).matrixTransform(this.svg.getScreenCTM().inverse()); }
  turun(id, x, y) {
    const p = this.ke(x, y); if (p.y < YBAKI - 65) return;
    const i = this.baki.findIndex((_, i) => Math.abs(p.x - 245 - i * 150) < 75); if (i < 0) return;
    this.bawa.set(id, {b: this.baki[i], x: p.x, y: p.y}); this.gambarBawaan();
  }
  gerak(id, x, y) { const d = this.bawa.get(id); if (!d) return; const p = this.ke(x, y); d.x = p.x; d.y = p.y; this.gambarBawaan(); }
  // Slot kosong terdekat dengan basa yang dibawa, atau -1.
  tujuan(d) {
    if (d.y < YA + 20 || d.y > YB + 60) return -1;
    let b = -1, j = 74;
    // Slot yang sudah dipilih dipertahankan sampai basa jelas berpindah.
    if (d.slot >= 0 && !this.isi[d.slot] && Math.abs(d.x - X0 - d.slot * DX) < 78) return d.slot;
    this.isi.forEach((v, i) => { const k = Math.abs(d.x - X0 - i * DX); if (!v && k < j) { j = k; b = i; } });
    return b;
  }
  gambarBawaan() {
    const semua = [...this.bawa.values()], sasaran = semua.map(d => d.slot = this.tujuan(d));
    this.svg.querySelector('#bawaan').innerHTML = semua.map((d, n) => {
      const i = sasaran[n], tarik = i < 0 ? 0 : .6; // basa tertarik ke slot terdekat
      const x = d.x + (X0 + i * DX - d.x) * tarik, y = d.y + panjang(d.b) / 2, ys = y + (YB - y) * tarik;
      return `<g transform="translate(${x} ${ys}) scale(1.08)">${bentuk(d.b, true)}</g>`;
    }).join('');
    this.svg.querySelectorAll('.slot').forEach(e => { const p = sasaran.includes(+e.dataset.i); e.setAttribute('fill', p ? '#ffc64d40' : '#ffffff12'); e.setAttribute('stroke', p ? '#ffc64d' : '#f8eee0'); });
  }
  naik(id) {
    const d = this.bawa.get(id); if (!d) return; this.bawa.delete(id); this.gambarBawaan();
    const i = this.tujuan(d); if (i < 0) return;
    const c = this.cetakan[i];
    if (d.b === this.pasangan(c)) { this.isi[i] = d.b; this.gambar(); this.ubah(); return; }
    this.pesan(purin(d.b) && purin(c) ? `${N[c]} dan ${N[d.b]} sama-sama purin. Keduanya terlalu besar untuk celah ini.`
      : !purin(d.b) && !purin(c) ? `${N[c]} dan ${N[d.b]} sama-sama pirimidin. Keduanya terlalu kecil sehingga tidak saling menjangkau.`
      : `Ukuran ${N[c]} dan ${N[d.b]} cocok, tetapi pola ikatan hidrogennya tidak. Coba basa lain.`);
  }
}
