/* Pembaca karya: halaman 1..bebas terbuka; sisanya terenkripsi (AES-GCM, kunci dari kode akses). */
window.Pembaca = (function () {
  const B = window.BACA;
  const $ = s => document.querySelector(s);
  const lacak = (n, d) => { try { window.gtag && gtag("event", n, d || {}); } catch (e) {} };
  const dariB64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
  const SIMPAN = "bsh-kode";

  let kunci = null, karya = null, info = null, cur = 0, cache = new Map(), seen = new Set(), arah = 1, onAkses = null;

  async function turunkan(kode) {
    const bahan = await crypto.subtle.importKey("raw", new TextEncoder().encode(kode), "PBKDF2", false, ["deriveKey"]);
    return crypto.subtle.deriveKey({ name: "PBKDF2", salt: dariB64(B.garam), iterations: B.iter, hash: "SHA-256" },
      bahan, { name: "AES-GCM", length: 256 }, false, ["decrypt"]);
  }
  async function buka(k, data) {
    return crypto.subtle.decrypt({ name: "AES-GCM", iv: data.slice(0, 12) }, k, data.slice(12));
  }
  async function cobaKode(kode) {
    try {
      const k = await turunkan(kode);
      const t = new TextDecoder().decode(await buka(k, dariB64(B.cek)));
      if (t !== "BSH-OK") return false;
      kunci = k; try { localStorage.setItem(SIMPAN, kode); } catch (e) {}
      return true;
    } catch (e) { return false; }
  }
  // kode yang pernah dimasukkan di peramban ini
  const pulih = (async () => { try { const k = localStorage.getItem(SIMPAN); if (k && !(await cobaKode(k))) localStorage.removeItem(SIMPAN); } catch (e) {} })();

  const bebas = i => i < B.bebas;
  async function url(i) {
    const kk = karya.id + ":" + i;                       // kunci cache: karya + halaman (bukan nomor halaman saja)
    if (cache.has(kk)) return cache.get(kk);
    const nama = `assets/baca/${karya.id}/p${String(i + 1).padStart(2, "0")}`;
    let u;
    const ext = B.ext || "jpg";
    if (bebas(i)) u = nama + "." + ext;
    else {
      if (!kunci) return null;
      const r = await fetch(nama + ".enc"); if (!r.ok) throw new Error("gagal");
      const jelas = await buka(kunci, new Uint8Array(await r.arrayBuffer()));
      u = URL.createObjectURL(new Blob([jelas], { type: "image/" + (ext === "jpg" ? "jpeg" : ext) }));
    }
    cache.set(kk, u); return u;
  }

  /* ---------- tampilan ---------- */
  const el = document.createElement("div");
  el.className = "reader"; el.id = "reader"; el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "true");
  el.innerHTML = `
    <div class="rbar">
      <div class="rtitle"><small id="rSeri"></small><b id="rJudul"></b></div>
      <div class="rcount" id="rCount"></div>
      <button class="rbtn" id="rZoom" aria-label="Perbesar halaman" title="Perbesar (atau klik dua kali halaman)">＋</button>
      <button class="rbtn" id="rFs" aria-label="Layar penuh">⤢</button>
      <button class="rbtn" id="rX" aria-label="Tutup">✕</button>
    </div>
    <div class="rstage" id="rStage">
      <button class="rnav l" id="rPrev" aria-label="Halaman sebelumnya">←</button>
      <div class="rpage" id="rPage"><div class="im fit" id="rImg"></div><div class="rload" id="rLoad"></div></div>
      <div class="rhint" id="rHint">Geser untuk melihat bagian lain · klik dua kali untuk kembali</div>
      <div class="rlock" id="rLock" hidden>
        <div class="rlock-card">
          <div class="rlock-ic">🔒</div>
          <h3>Lanjutkan membaca</h3>
          <p>Halaman 1–${B.bebas} bisa dibaca bebas. Masukkan <b>kode akses</b> untuk membuka halaman <span id="rSisa"></span>.</p>
          <form id="rForm" autocomplete="off">
            <input id="rKode" type="password" inputmode="numeric" maxlength="20" placeholder="••••••" aria-label="Kode akses">
            <button class="btn btn-acc" type="submit" id="rOk">Buka</button>
          </form>
          <div class="rerr" id="rErr" aria-live="polite"></div>
          <button class="rlink" id="rMinta">Belum punya kode? Minta akses →</button>
          <button class="rlink" id="rBalik">← Kembali ke halaman ${B.bebas}</button>
        </div>
      </div>
      <button class="rnav r" id="rNext" aria-label="Halaman berikutnya">→</button>
    </div>
    <div class="rstrip" id="rStrip"></div>`;
  document.body.appendChild(el);

  function strip() {
    $("#rStrip").innerHTML = Array.from({ length: info.n }, (_, i) =>
      `<button data-hal="${i}" class="${i === cur ? "on" : ""} ${!bebas(i) && !kunci ? "kunci" : ""}" aria-label="Halaman ${i + 1}">${!bebas(i) && !kunci ? "🔒" : i + 1}</button>`).join("");
    const on = $("#rStrip .on"); on && on.scrollIntoView({ block: "nearest", inline: "center" });
  }

  /* ---------- perbesar (zoom) & geser ---------- */
  const ZOOM = 2.5;
  let zoom = 1, zx = 0, zy = 0;
  function terapZoom() {
    const r = $("#rPage").getBoundingClientRect(), mx = r.width * (zoom - 1) / 2, my = r.height * (zoom - 1) / 2;
    zx = Math.max(-mx, Math.min(mx, zx)); zy = Math.max(-my, Math.min(my, zy));
    $("#rImg").style.transform = zoom > 1 ? `translate(${zx}px,${zy}px) scale(${zoom})` : "";
    el.classList.toggle("zoom", zoom > 1);
    $("#rZoom").textContent = zoom > 1 ? "－" : "＋";
    $("#rZoom").setAttribute("aria-label", zoom > 1 ? "Perkecil halaman" : "Perbesar halaman");
  }
  function aturZoom(z, cx = 0, cy = 0) {           // cx, cy: titik relatif ke tengah halaman
    zoom = z; zx = -cx * (z - 1); zy = -cy * (z - 1); terapZoom();
    if (z > 1) { petunjuk("Geser untuk melihat bagian lain · " + (sentuh ? "ketuk" : "klik") + " dua kali untuk kembali"); lacak("perbesar_halaman", { item_id: karya && karya.id }); }
  }
  const sentuh = matchMedia("(pointer:coarse)").matches;
  function petunjuk(t, ms = 2400) { const h = $("#rHint"); h.textContent = t; h.classList.add("show"); clearTimeout(h._t); h._t = setTimeout(() => h.classList.remove("show"), ms); }
  function titik(e) { const r = $("#rPage").getBoundingClientRect(); return [e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2]; }
  $("#rPage").addEventListener("dblclick", e => { if ($("#rPage").classList.contains("dim")) return; zoom > 1 ? aturZoom(1) : aturZoom(ZOOM, ...titik(e)); });
  $("#rZoom").onclick = () => zoom > 1 ? aturZoom(1) : aturZoom(ZOOM);
  let tarik = null;
  $("#rPage").addEventListener("pointerdown", e => { if (zoom <= 1) return; tarik = { x: e.clientX, y: e.clientY, zx, zy }; el.classList.add("geser"); $("#rPage").setPointerCapture(e.pointerId); });
  $("#rPage").addEventListener("pointermove", e => { if (!tarik) return; zx = tarik.zx + e.clientX - tarik.x; zy = tarik.zy + e.clientY - tarik.y; terapZoom(); });
  const lepas = () => { tarik = null; el.classList.remove("geser"); };
  $("#rPage").addEventListener("pointerup", lepas); $("#rPage").addEventListener("pointercancel", lepas);

  async function ke(i) {
    i = Math.max(0, Math.min(info.n - 1, i));
    if (zoom > 1) aturZoom(1);
    arah = i >= cur ? 1 : -1; cur = i;
    $("#rCount").textContent = `${i + 1} / ${info.n}`;
    $("#rPrev").disabled = i === 0; $("#rNext").disabled = i === info.n - 1;
    strip();
    if (!bebas(i) && !kunci) { $("#rLock").hidden = false; $("#rPage").classList.add("dim"); $("#rSisa").textContent = `${B.bebas + 1}–${info.n}`; setTimeout(() => $("#rKode").focus(), 50); return; }
    $("#rLock").hidden = true; $("#rPage").classList.remove("dim");
    $("#rLoad").classList.add("on");
    try {
      const id = karya.id, u = await url(i);
      if (cur !== i || karya.id !== id) return;
      const img = $("#rImg");
      img.classList.remove("in-l", "in-r"); void img.offsetWidth;
      img.style.backgroundImage = `url(${u})`;
      img.classList.add(arah > 0 ? "in-r" : "in-l");
      if (!seen.has(karya.id + ":" + i)) { seen.add(karya.id + ":" + i); lacak("baca_halaman", { item_id: karya.id, halaman: i + 1 }); }
      [i + 1, i + 2].forEach(j => j < info.n && (bebas(j) || kunci) && url(j).then(v => { if (v) new Image().src = v; }).catch(() => {}));
    } catch (e) { $("#rImg").style.backgroundImage = ""; }
    $("#rLoad").classList.remove("on");
  }

  function ukur() {
    if (!info) return;
    const s = $("#rStage").getBoundingClientRect(), r = info.w / info.h;
    let w = s.width - (innerWidth < 700 ? 24 : 150), h = s.height - 24;
    if (w / h > r) w = h * r; else h = w / r;
    Object.assign($("#rPage").style, { width: w + "px", height: h + "px" });
  }

  async function mulai(p, hal, aksesCb) {
    karya = p; info = B.karya[p.id]; onAkses = aksesCb; if (!info) return false;
    await pulih;
    $("#rSeri").textContent = p.seri || ""; $("#rJudul").textContent = p.judul;
    el.classList.add("open"); document.body.style.overflow = "hidden";
    $("#rImg").style.backgroundImage = "";               // jangan tampilkan sisa halaman karya sebelumnya
    cur = -1; ukur(); ke(hal || 0);
    setTimeout(() => petunjuk((sentuh ? "Ketuk" : "Klik") + " dua kali halaman, atau tombol ＋, untuk memperbesar", 3200), 900);
    lacak("baca_buka", { item_id: p.id, item_name: p.judul });
    return true;
  }
  function tutup() { aturZoom(1); el.classList.remove("open"); if (document.fullscreenElement) document.exitFullscreen(); }

  $("#rPrev").onclick = () => ke(cur - 1); $("#rNext").onclick = () => ke(cur + 1);
  $("#rX").onclick = tutup;
  $("#rFs").onclick = () => document.fullscreenElement ? document.exitFullscreen() : el.requestFullscreen && el.requestFullscreen();
  $("#rBalik").onclick = () => ke(B.bebas - 1);
  $("#rMinta").onclick = () => onAkses && onAkses(karya);
  $("#rStrip").addEventListener("click", e => { const b = e.target.closest("[data-hal]"); if (b) ke(+b.dataset.hal); });
  $("#rForm").addEventListener("submit", async e => {
    e.preventDefault();
    const v = $("#rKode").value.trim(); if (!v) return;
    $("#rOk").disabled = true; $("#rErr").textContent = "Memeriksa…";
    const ok = await cobaKode(v);
    $("#rOk").disabled = false;
    if (ok) { $("#rErr").textContent = ""; $("#rKode").value = ""; lacak("kode_akses_benar", { item_id: karya.id }); ke(cur); }
    else { $("#rErr").textContent = "Kode belum tepat. Coba lagi."; $("#rKode").select(); lacak("kode_akses_salah", { item_id: karya.id });
      const c = $(".rlock-card"); c.classList.remove("shake"); void c.offsetWidth; c.classList.add("shake"); }
  });
  document.addEventListener("keydown", e => {
    if (!el.classList.contains("open")) return;
    e.stopPropagation();
    if (e.target.tagName === "INPUT") { if (e.key === "Escape") tutup(); return; }
    if (e.key === "ArrowRight" || e.key === "PageDown") ke(cur + 1);
    if (e.key === "ArrowLeft" || e.key === "PageUp") ke(cur - 1);
    if (e.key === "+" || e.key === "=") aturZoom(ZOOM);
    if (e.key === "-" || e.key === "0") aturZoom(1);
    if (e.key === "Escape") zoom > 1 ? aturZoom(1) : tutup();
  }, true);
  let tx = null;
  $("#rStage").addEventListener("touchstart", e => tx = e.touches[0].clientX, { passive: true });
  $("#rStage").addEventListener("touchend", e => { if (tx === null || zoom > 1) return; const dx = e.changedTouches[0].clientX - tx; if (Math.abs(dx) > 45) ke(cur + (dx < 0 ? 1 : -1)); tx = null; });
  addEventListener("resize", () => { ukur(); if (zoom > 1) terapZoom(); });

  return { mulai, tutup, punya: id => !!B.karya[id], info: id => B.karya[id], terbuka: () => !!kunci, siap: pulih, get aktif() { return el.classList.contains("open"); } };
})();
