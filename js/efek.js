// Efek tampilan. Tidak menyentuh data aplikasi.
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  // Bagian halaman publik muncul saat digulir
  const target = document.querySelectorAll('.section-intro, .public-card, .role-card, .photo-strip, .public-bottom-cta');
  const lihat = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add('tampil');
      lihat.unobserve(e.target);
    });
  }, { threshold: 0.15 });
  target.forEach((el, i) => {
    el.classList.add('muncul');
    el.style.transitionDelay = `${(i % 3) * 90}ms`;
    lihat.observe(el);
  });

  // Riak pada tombol
  document.addEventListener('pointerdown', (e) => {
    const btn = e.target.closest('.btn, .cat-pill, .demo-btn');
    if (!btn || btn.disabled) return;
    const r = btn.getBoundingClientRect();
    const riak = document.createElement('span');
    riak.className = 'riak';
    riak.style.left = `${e.clientX - r.left}px`;
    riak.style.top = `${e.clientY - r.top}px`;
    btn.appendChild(riak);
    setTimeout(() => riak.remove(), 500);
  });

  // Foto barang terbang ke keranjang (klik kartu atau konfirmasi varian)
  let asal = null;
  document.addEventListener('click', (e) => {
    const img = e.target.closest('.menu-card:not(.disabled)')?.querySelector('img');
    if (img) asal = { src: img.src, r: img.getBoundingClientRect() };
  }, true);
  const total = document.getElementById('totalQty');
  if (total) {
    let sebelum = 0;
    new MutationObserver(() => {
      const kini = parseInt(total.textContent, 10) || 0;
      if (kini > sebelum && asal) {
        const tuju = total.getBoundingClientRect();
        const bayang = new Image();
        bayang.src = asal.src;
        bayang.alt = '';
        bayang.className = 'terbang';
        Object.assign(bayang.style, { left: `${asal.r.left}px`, top: `${asal.r.top}px`, width: `${asal.r.width}px`, height: `${asal.r.height}px` });
        document.body.appendChild(bayang);
        bayang.animate(
          [{ transform: 'none', opacity: 1 }, { transform: `translate(${tuju.left - asal.r.left - asal.r.width / 2}px, ${tuju.top - asal.r.top - asal.r.height / 2}px) scale(.15)`, opacity: 0.3 }],
          { duration: 550, easing: 'cubic-bezier(.5,-0.2,.7,1)' }
        ).onfinish = () => bayang.remove();
      }
      sebelum = kini;
    }).observe(total, { childList: true });
  }
})();
