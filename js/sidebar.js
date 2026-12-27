// Sidebar responsif khusus HP.
// Memindahkan elemen navigasi asli agar fungsi yang sudah ada tetap berjalan.
(() => {
  const mobileMedia = window.matchMedia('(max-width: 767px)');
  const headers = document.querySelectorAll('.public-header, .topbar');

  headers.forEach((header, index) => {
    const brand = header.querySelector('.public-brand, .topbar-brand');
    const movableNodes = [
      header.querySelector('.public-nav, .kasir-nav-tabs'),
      header.querySelector('.topbar-right'),
    ].filter(Boolean);

    if (!brand || movableNodes.length === 0) return;

    // Penanda untuk mengembalikan navigasi ke posisi desktop semula.
    const placeholders = movableNodes.map((node) => {
      const marker = document.createComment('mobile-sidebar-position');
      node.parentNode.insertBefore(marker, node);
      return { node, marker };
    });

    const panel = document.createElement('aside');
    panel.className = 'mobile-sidebar';
    panel.id = `mobile-sidebar-${index + 1}`;
    panel.setAttribute('aria-label', 'Menu navigasi');
    panel.setAttribute('aria-hidden', 'true');

    const panelHeader = document.createElement('div');
    panelHeader.className = 'mobile-sidebar-header';

    const panelTitle = document.createElement('strong');
    panelTitle.textContent = 'Menu Navigasi';

    const closeButton = document.createElement('button');
    closeButton.type = 'button';
    closeButton.className = 'mobile-sidebar-close';
    closeButton.setAttribute('aria-label', 'Tutup menu');
    closeButton.textContent = '×';

    panelHeader.append(panelTitle, closeButton);
    panel.appendChild(panelHeader);

    const overlay = document.createElement('button');
    overlay.type = 'button';
    overlay.className = 'mobile-sidebar-overlay';
    overlay.setAttribute('aria-label', 'Tutup menu');
    overlay.tabIndex = -1;

    document.body.append(overlay, panel);

    const isBrandLink = brand.tagName === 'A';

    function openSidebar() {
      if (!mobileMedia.matches) return;

      panel.classList.add('is-open');
      overlay.classList.add('is-visible');
      panel.setAttribute('aria-hidden', 'false');
      document.body.classList.add('mobile-sidebar-open');
      brand.setAttribute('aria-expanded', 'true');
      closeButton.focus({ preventScroll: true });
    }

    function closeSidebar() {
      panel.classList.remove('is-open');
      overlay.classList.remove('is-visible');
      panel.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('mobile-sidebar-open');
      brand.setAttribute('aria-expanded', 'false');
    }

    function toggleSidebar() {
      if (panel.classList.contains('is-open')) {
        closeSidebar();
      } else {
        openSidebar();
      }
    }

    brand.addEventListener('click', (event) => {
      if (!mobileMedia.matches) return;

      // Logo halaman publik tetap menjadi tautan Beranda di desktop.
      if (isBrandLink) event.preventDefault();

      toggleSidebar();
    });

    // Dukungan keyboard untuk logo dashboard yang bukan elemen tautan.
    if (!isBrandLink) {
      brand.addEventListener('keydown', (event) => {
        if (!mobileMedia.matches) return;

        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          toggleSidebar();
        }
      });
    }

    closeButton.addEventListener('click', closeSidebar);
    overlay.addEventListener('click', closeSidebar);

    // Tutup sidebar setelah pengguna memilih menu atau tombol aksi.
    panel.addEventListener('click', (event) => {
      if (
        event.target.closest(
          '.public-nav a, .kasir-nav-tabs .tab-btn, .topbar-right button'
        )
      ) {
        closeSidebar();
      }
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && panel.classList.contains('is-open')) {
        closeSidebar();
      }
    });

    function syncResponsiveNavigation() {
      if (mobileMedia.matches) {
        header.classList.add('mobile-sidebar-ready');

        brand.setAttribute('aria-controls', panel.id);
        brand.setAttribute('aria-expanded', 'false');

        if (!isBrandLink) {
          brand.setAttribute('role', 'button');
          brand.setAttribute('tabindex', '0');
        }

        // Pindahkan elemen navigasi asli ke sidebar.
        placeholders.forEach(({ node }) => {
          if (node.parentNode !== panel) panel.appendChild(node);
        });
      } else {
        closeSidebar();
        header.classList.remove('mobile-sidebar-ready');

        brand.removeAttribute('aria-controls');
        brand.removeAttribute('aria-expanded');

        if (!isBrandLink) {
          brand.removeAttribute('role');
          brand.removeAttribute('tabindex');
        }

        // Kembalikan navigasi ke posisi semula di desktop.
        placeholders.forEach(({ node, marker }) => {
          if (marker.parentNode && node.parentNode !== marker.parentNode) {
            marker.parentNode.insertBefore(node, marker);
          }
        });
      }
    }

    syncResponsiveNavigation();

    if (typeof mobileMedia.addEventListener === 'function') {
      mobileMedia.addEventListener('change', syncResponsiveNavigation);
    } else {
      mobileMedia.addListener(syncResponsiveNavigation);
    }
  });
})();
