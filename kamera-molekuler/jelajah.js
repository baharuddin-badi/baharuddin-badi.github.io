import * as T from './pustaka/three.module.min.js';
const B = {A: '#5fce8b', T: '#ff7a6b', G: '#ffc64d', C: '#62aefc'};
const U = {C: '#b9aeb0', N: '#5b8dff', O: '#ff5d55', P: '#ff9f3f', S: '#ffd84d', FE: '#ff6a2b'};
const NB = {A: 'Adenin', T: 'Timin', G: 'Guanin', C: 'Sitosin'};
const AA = {ALA:'Alanin',ARG:'Arginin',ASN:'Asparagin',ASP:'Asam aspartat',CYS:'Sistein',GLN:'Glutamin',GLU:'Asam glutamat',GLY:'Glisin',HIS:'Histidin',ILE:'Isoleusin',LEU:'Leusin',LYS:'Lisin',MET:'Metionin',PHE:'Fenilalanin',PRO:'Prolin',SER:'Serin',THR:'Treonin',TRP:'Triptofan',TYR:'Tirosin',VAL:'Valin'};
const HELIKS = '#ff7a6b', LAIN = '#d9cbc6';
const wHeliks = {nama: 'Warna heliks', kunci: [['Heliks', HELIKS], ['Bagian lain', LAIN]]};
export const MOLEKUL = {
  '1BNA': {nama: 'DNA', judul: 'DNA bentuk B', jenis: 'dna',
    isi: 'Dua untai berlawanan arah saling melilit. Basa berada di dalam, sedangkan gula dan fosfat membentuk tulang punggung di luar.',
    data: [['Pasangan basa', '12'], ['Diameter', 'sekitar 2 nm'], ['Urutan', 'CGCGAATTCGCG']],
    warna: [{nama: 'Warna basa', kunci: [...Object.entries(B).map(([k, c]) => [NB[k], c]), ['Gula-fosfat', '#cdbfc0']]},
      {nama: 'Warna unsur', kunci: [['Karbon', U.C], ['Nitrogen', U.N], ['Oksigen', U.O], ['Fosforus', U.P]]}]},
  '1A3N': {nama: 'Hemoglobin', judul: 'Hemoglobin manusia', jenis: 'protein',
    isi: 'Protein pengangkut oksigen di sel darah merah. Setiap rantai membawa satu heme, dan besi di tengah heme mengikat satu molekul O₂.',
    data: [['Rantai', '2 alfa + 2 beta'], ['Gugus heme', '4'], ['Keadaan', 'tanpa oksigen']],
    rantai: {A: ['Alfa 1', '#ff7a6b'], B: ['Beta 1', '#62aefc'], C: ['Alfa 2', '#ffab8a'], D: ['Beta 2', '#9fd0ff']}, warna: []},
  '3I40': {nama: 'Insulin', judul: 'Insulin manusia', jenis: 'protein',
    isi: 'Hormon penurun gula darah. Dua rantai pendek disatukan oleh jembatan disulfida.',
    data: [['Rantai A', '21 asam amino'], ['Rantai B', '30 asam amino'], ['Disulfida', '3']],
    rantai: {A: ['Rantai A', '#ffc64d'], B: ['Rantai B', '#5fce8b']}, warna: []},
};
for (const m of Object.values(MOLEKUL)) if (m.rantai) m.warna = [{nama: 'Warna rantai', kunci: Object.values(m.rantai)}, wHeliks];

function baca(teks) {
  const atom = [], heliks = [], ss = [];
  for (const l of teks.split('\n')) {
    const r = l.slice(0, 6).trim();
    if (r === 'ENDMDL') break;
    if (r === 'HELIX') heliks.push([l[19], +l.slice(21, 25), +l.slice(33, 37)]);
    if (r === 'SSBOND') ss.push([l[15] + +l.slice(17, 21), l[29] + +l.slice(31, 35)]);
    if ((r === 'ATOM' || r === 'HETATM') && ' A'.includes(l[16])) {
      const res = l.slice(17, 20).trim(); if (res === 'HOH') continue;
      const nama = l.slice(12, 16).trim();
      atom.push({nama, res, rantai: l[21], no: +l.slice(22, 26), het: r === 'HETATM', el: l.slice(76, 78).trim() || nama[0],
        p: new T.Vector3(+l.slice(30, 38), +l.slice(38, 46), +l.slice(46, 54))});
    }
  }
  return {atom, heliks, ss};
}

export class Jelajah {
  constructor(kanvas, pesan) {
    Object.assign(this, {kanvas, pesan, id: '1BNA', warna: 0, cache: {}, titik: [], pegang: new Map(), diam: 0, sisa: {x: 0, y: 0, z: 0}});
    this.r = new T.WebGLRenderer({canvas: kanvas, alpha: true, antialias: true});
    this.adegan = new T.Scene(); this.kam = new T.PerspectiveCamera(35, 1, 1, 1000);
    this.adegan.add(new T.HemisphereLight('#fff4ea', '#5b2238', 1.9));
    const a = new T.DirectionalLight('#ffffff', 2.6); a.position.set(3, 5, 6); this.adegan.add(a);
    const b = new T.DirectionalLight('#ff9db0', 1.3); b.position.set(-5, -1, -4); this.adegan.add(b);
    this.g = new T.Group(); this.adegan.add(this.g);
    this.cincin = new T.Mesh(new T.SphereGeometry(1, 20, 14), new T.MeshBasicMaterial({color: '#fff', transparent: true, opacity: .45, depthTest: false}));
    this.cincin.visible = false;
    addEventListener('resize', () => this.ukur()); this.ukur();
    const tenang = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let t0 = 0; const ulang = t => {
      const dt = Math.min(50, t - t0); t0 = t;
      if (document.body.dataset.mode === 'jelajah') {
        this.luncurkan(dt);
        if (!this.pegang.size && !tenang && t - this.diam > 2500) this.g.rotateOnWorldAxis(new T.Vector3(0, 1, 0), dt * .00025);
        this.r.render(this.adegan, this.kam);
      }
      requestAnimationFrame(ulang);
    }; requestAnimationFrame(ulang);
  }
  ukur() {
    const w = innerWidth, h = innerHeight, sempit = w <= 900;
    this.r.setPixelRatio(Math.min(this.ringan ? 1 : 2, devicePixelRatio)); this.r.setSize(w, h, false);
    this.kam.aspect = w / h; this.kam.setViewOffset(w, h, sempit ? 0 : -140, sempit ? h * .1 : 12, w, h); this.sesuaikan();
  }
  pakaiRingan() { this.ringan = true; this.ukur(); }
  sesuaikan() {
    const R = this.radius || 30, setengah = Math.tan(T.MathUtils.degToRad(17.5));
    this.kam.position.z = R / setengah / Math.min(innerWidth > 900 ? .82 : .55, this.kam.aspect * .85); this.kam.updateProjectionMatrix();
  }
  async muat(id, warna) {
    const baru = id !== this.idTampil; this.id = id; this.warna = warna;
    if (!this.cache[id]) {
      try {
        const r = await fetch(`data/${id}.pdb`); if (!r.ok) throw new Error(r.status);
        this.cache[id] = baca(await r.text());
      } catch (e) { this.pesan('Struktur belum bisa dimuat. Periksa koneksi internet, lalu pilih lagi molekulnya.', 9000); return; }
    }
    if (this.id !== id) return;
    this.g.traverse(o => { if (o !== this.cincin && o.isMesh) { o.geometry.dispose(); o.material.dispose(); } });
    this.g.clear(); this.titik = []; this.terpilih = null;
    const m = MOLEKUL[id], d = this.cache[id];
    const atom = m.rantai ? d.atom.filter(a => m.rantai[a.rantai]) : d.atom;
    const pusat = new T.Vector3(); atom.forEach(a => pusat.add(a.p)); pusat.divideScalar(atom.length);
    this.pusat = pusat; this.radius = Math.max(...atom.map(a => a.p.distanceTo(pusat)));
    m.jenis === 'dna' ? this.dna(atom) : this.protein(m, d, atom);
    this.g.add(this.cincin); this.cincin.visible = false;
    if (baru) { this.sisa = {x: 0, y: 0, z: 0}; this.g.scale.setScalar(1); this.g.quaternion.identity(); if (m.jenis === 'dna') { this.g.rotateOnWorldAxis(new T.Vector3(1, 0, 0), -Math.PI / 2); this.g.rotateOnWorldAxis(new T.Vector3(0, 0, 1), -.3); } this.sesuaikan(); }
    this.idTampil = id;
  }
  mat() { return new T.MeshStandardMaterial({roughness: .38, metalness: .04}); }
  bolaBatang(atom, warna, rBola, rBatang) {
    const o = new T.Object3D(), bola = new T.InstancedMesh(new T.SphereGeometry(1, 18, 12), this.mat(), atom.length);
    const c = new T.Color(), ps = atom.map(a => a.p.clone().sub(this.pusat)), pasang = [];
    ps.forEach((p, i) => {
      o.position.copy(p); o.quaternion.identity(); o.scale.setScalar(rBola(atom[i])); o.updateMatrix(); bola.setMatrixAt(i, o.matrix); bola.setColorAt(i, c.set(warna(atom[i])));
      for (let j = i + 1; j < ps.length; j++) { const d = p.distanceTo(ps[j]); if (d > .8 && d < (atom[i].el === 'FE' || atom[j].el === 'FE' ? 2.3 : atom[i].el === 'S' && atom[j].el === 'S' ? 2.2 : 1.9)) pasang.push([i, j]); }
    });
    // Tiap ikatan dibagi dua supaya warnanya mengikuti atom di kedua ujung.
    const batang = new T.InstancedMesh(new T.CylinderGeometry(1, 1, 1, 10), this.mat(), pasang.length * 2), Y = new T.Vector3(0, 1, 0);
    pasang.forEach(([i, j], k) => [[i, j], [j, i]].forEach(([a, b], s) => {
      const arah = ps[b].clone().sub(ps[a]), n = arah.length() / 2;
      o.position.copy(ps[a]).addScaledVector(arah, .25); o.quaternion.setFromUnitVectors(Y, arah.normalize()); o.scale.set(rBatang, n, rBatang);
      o.updateMatrix(); batang.setMatrixAt(k * 2 + s, o.matrix); batang.setColorAt(k * 2 + s, c.set(warna(atom[a])));
    }));
    bola.frustumCulled = batang.frustumCulled = false; this.g.add(bola, batang); return ps;
  }
  dna(atom) {
    const tulang = a => /['*P]/.test(a.nama);
    const warna = a => this.warna ? U[a.el] || '#fff' : tulang(a) ? '#cdbfc0' : B[a.res[1]] || '#fff';
    atom = atom.filter(a => /^D[ATGC]$/.test(a.res));
    const ps = this.bolaBatang(atom, warna, a => a.el === 'P' ? .62 : .42, .2);
    atom.forEach((a, i) => this.titik.push({p: ps[i], r: .9, nama: tulang(a) ? 'Tulang punggung gula-fosfat' : NB[a.res[1]],
      rinci: `Nukleotida ${a.no}, untai ${a.rantai}`}));
  }
  protein(m, d, atom) {
    const S = 8;
    for (const [r, [nr, wr]] of Object.entries(m.rantai)) {
      const ca = atom.filter(a => a.rantai === r && a.nama === 'CA' && !a.het), ps = ca.map(a => a.p.clone().sub(this.pusat));
      const hel = ca.map(a => d.heliks.some(([x, i, j]) => x === r && a.no >= i && a.no <= j) ? 1 : 0);
      const kurva = new T.CatmullRomCurve3(ps), n = (ps.length - 1) * S, geo = new T.TubeGeometry(kurva, n, 1, 10);
      // getPointAt memakai panjang busur, jadi parameter residu dicari kembali lewat getUtoTmapping.
      const pos = geo.attributes.position, warna = new Float32Array(pos.count * 3), v = new T.Vector3(), c = new T.Color();
      for (let i = 0; i <= n; i++) {
        const q = kurva.getPointAt(i / n), f = kurva.getUtoTmapping(i / n) * (ps.length - 1), k = Math.min(ps.length - 1, Math.floor(f)), t = f - k;
        const h = hel[k] * (1 - t) + (hel[k + 1] ?? hel[k]) * t, jari = .42 + .5 * h;
        c.set(this.warna ? (h > .5 ? HELIKS : LAIN) : wr);
        for (let j = 0; j <= 10; j++) { const x = i * 11 + j; v.fromBufferAttribute(pos, x).sub(q).multiplyScalar(jari).add(q); pos.setXYZ(x, v.x, v.y, v.z); c.toArray(warna, x * 3); }
      }
      geo.setAttribute('color', new T.BufferAttribute(warna, 3));
      const mt = this.mat(); mt.vertexColors = true; mt.side = T.DoubleSide; this.g.add(new T.Mesh(geo, mt));
      for (const k of [0, ps.length - 1]) { // tutup kedua ujung tabung
        const tutup = new T.Mesh(new T.SphereGeometry(.42 + .5 * hel[k], 16, 12), this.mat());
        tutup.material.color.set(this.warna ? (hel[k] ? HELIKS : LAIN) : wr); tutup.position.copy(ps[k]); this.g.add(tutup);
      }
      ca.forEach((a, i) => this.titik.push({p: ps[i], r: 1.5, nama: AA[a.res] || a.res, rinci: `Nomor ${a.no}, ${nr.toLowerCase()}`}));
    }
    const heme = atom.filter(a => a.res === 'HEM');
    if (heme.length) {
      const ps = this.bolaBatang(heme, a => a.el === 'C' ? '#c9344f' : U[a.el] || '#fff', a => a.el === 'FE' ? 1.2 : .4, .24);
      heme.forEach((a, i) => this.titik.push({p: ps[i], r: 1.5, nama: a.el === 'FE' ? 'Besi (Fe)' : 'Heme', rinci: a.el === 'FE' ? 'Tempat O₂ terikat' : m.rantai[a.rantai][0]}));
    }
    const ada = new Map(atom.filter(a => a.res === 'CYS').map(a => [a.rantai + a.no + a.nama, a]));
    for (const [x, y] of d.ss) {
      const s = ['CA', 'CB', 'SG'].flatMap(n => [ada.get(x + n), ada.get(y + n)]);
      if (s.some(a => !a)) continue;
      const ps = this.bolaBatang(s, a => a.el === 'S' ? '#fff3b0' : LAIN, a => a.el === 'S' ? .65 : .32, .26);
      s.forEach((a, i) => a.el === 'S' && this.titik.push({p: ps[i], r: 1.3, nama: 'Jembatan disulfida', rinci: `Sistein ${x} dan ${y}`}));
    }
  }
  kenali(x, y) {
    this.cincin.visible = false; if (this.pegang.size) return null;
    this.g.updateMatrixWorld(); const v = new T.Vector3(); let b = null, nilai = 1e9;
    for (const t of this.titik) {
      v.copy(t.p).applyMatrix4(this.g.matrixWorld); const z = v.distanceTo(this.kam.position); v.project(this.kam);
      const sx = (v.x + 1) / 2 * innerWidth, sy = (1 - v.y) / 2 * innerHeight, j = Math.hypot(sx - x, sy - y);
      const n = j * .6 + z - (t === this.terpilih ? 6 : 0); // yang sedang ditunjuk tidak mudah tergantikan
      if (j < 24 && n < nilai) { nilai = n; b = {...t, asal: t, x: sx, y: sy}; }
    }
    this.terpilih = b?.asal;
    if (b) { this.cincin.visible = true; this.cincin.position.copy(b.p); this.cincin.scale.setScalar(b.r); this.diam = performance.now(); }
    return b;
  }
  zoom(f) { this.sisa.z += Math.log(f); this.diam = performance.now(); }
  // Gerakan ditabung lalu dijalankan bertahap tiap bingkai, sehingga molekul meluncur dan tidak tersentak.
  luncurkan(dt) {
    const s = this.sisa, a = 1 - Math.exp(-dt / 75); if (Math.abs(s.x) + Math.abs(s.y) + Math.abs(s.z) < 1e-5) return;
    this.g.rotateOnWorldAxis(new T.Vector3(0, 1, 0), s.x * a); this.g.rotateOnWorldAxis(new T.Vector3(1, 0, 0), s.y * a);
    this.g.scale.setScalar(Math.min(5, Math.max(.4, this.g.scale.x * Math.exp(s.z * a))));
    s.x -= s.x * a; s.y -= s.y * a; s.z -= s.z * a;
  }
  turun(id, x, y) { this.pegang.set(id, {x, y}); this.cincin.visible = false; }
  naik(id) { if (this.pegang.delete(id)) this.diam = performance.now(); }
  gerak(id, x, y) {
    const s = this.pegang.get(id); if (!s) return;
    // Zona diam: geseran di bawah 3 piksel dianggap getaran tangan.
    const g = Math.hypot(x - s.x, y - s.y); if (g <= 3) return;
    x = s.x + (x - s.x) * (1 - 3 / g); y = s.y + (y - s.y) * (1 - 3 / g);
    const lain = [...this.pegang].find(([k]) => k !== id)?.[1];
    if (lain) {
      const d0 = Math.hypot(s.x - lain.x, s.y - lain.y), d1 = Math.hypot(x - lain.x, y - lain.y);
      if (d0 > 20 && d1 > 20) this.zoom(d1 / d0);
    } else {
      this.sisa.x += (x - s.x) * .008; this.sisa.y += (y - s.y) * .008;
    }
    s.x = x; s.y = y;
  }
}
