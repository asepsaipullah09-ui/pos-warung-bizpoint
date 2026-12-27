// Sidebar responsif khusus HP.
// Tombol hamburger menjadi satu-satunya pemicu buka/tutup sidebar.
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

    // Buat tombol hamburger terpisah dari logo dan judul.
    const toggleButton = document.createElement('button');
    toggleButton.type = 'button';
    toggleButton.className = 'mobile-sidebar-toggle';
    toggleButton.setAttribute('aria-label', 'Buka menu navigasi');
    toggleButton.setAttribute('aria-controls', panel.id);
    toggleButton.setAttribute('aria-expanded', 'false');

    for (let line = 0; line < 3; line += 1) {
      const span = document.createElement('span');
      span.className = 'mobile-sidebar-toggle-line';
      span.setAttribute('aria-hidden', 'true');
      toggleButton.appendChild(span);
    }

    brand.insertAdjacentElement('afterend', toggleButton);

    const overlay = document.createElement('button');
    overlay.type = 'button';
    overlay.className = 'mobile-sidebar-overlay';
    overlay.setAttribute('aria-label', 'Tutup menu');
    overlay.tabIndex = -1;

    document.body.append(overlay, panel);

    function setToggleState(isOpen) {
      toggleButton.classList.toggle('is-active', isOpen);
      toggleButton.setAttribute('aria-expanded', String(isOpen));
      toggleButton.setAttribute(
        'aria-label',
        isOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'
      );
    }

    function openSidebar() {
      if (!mobileMedia.matches) return;

      panel.classList.add('is-open');
      overlay.classList.add('is-visible');
      panel.setAttribute('aria-hidden', 'false');
      document.body.classList.add('mobile-sidebar-open');
      setToggleState(true);
      closeButton.focus({ preventScroll: true });
    }

    function closeSidebar({ restoreFocus = false } = {}) {
      panel.classList.remove('is-open');
      overlay.classList.remove('is-visible');
      panel.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('mobile-sidebar-open');
      setToggleState(false);

      if (restoreFocus && mobileMedia.matches) {
        toggleButton.focus({ preventScroll: true });
      }
    }

    function toggleSidebar() {
      if (panel.classList.contains('is-open')) {
        closeSidebar({ restoreFocus: true });
      } else {
        openSidebar();
      }
    }

    // Hanya tombol hamburger yang membuka atau menutup sidebar.
    toggleButton.addEventListener('click', toggleSidebar);
    closeButton.addEventListener('click', () => {
      closeSidebar({ restoreFocus: true });
    });
    overlay.addEventListener('click', () => {
      closeSidebar({ restoreFocus: true });
    });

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
        closeSidebar({ restoreFocus: true });
      }
    });

    function syncResponsiveNavigation() {
      if (mobileMedia.matches) {
        header.classList.add('mobile-sidebar-ready');
        toggleButton.removeAttribute('aria-hidden');

        // Pindahkan elemen navigasi asli ke sidebar.
        placeholders.forEach(({ node }) => {
          if (node.parentNode !== panel) panel.appendChild(node);
        });
      } else {
        closeSidebar();
        header.classList.remove('mobile-sidebar-ready');
        toggleButton.setAttribute('aria-hidden', 'true');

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
