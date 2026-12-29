import { useEffect, useId, useRef, useState } from 'react';

import '../../styles/legacy/sidebar.css';

export default function ResponsiveSidebar({
  headerClassName = 'topbar',
  brand,
  navigation,
  actions,
}) {
  const [isOpen, setIsOpen] = useState(false);
  const sidebarId = useId();
  const toggleRef = useRef(null);
  const closeRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return undefined;

    document.body.classList.add('mobile-sidebar-open');

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
        toggleRef.current?.focus({ preventScroll: true });
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    closeRef.current?.focus({ preventScroll: true });

    return () => {
      document.body.classList.remove('mobile-sidebar-open');
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  useEffect(() => {
    const media = window.matchMedia('(min-width: 768px)');

    const handleResize = (event) => {
      if (event.matches) setIsOpen(false);
    };

    media.addEventListener('change', handleResize);

    return () => {
      media.removeEventListener('change', handleResize);
    };
  }, []);

  function openSidebar() {
    setIsOpen(true);
  }

  function closeSidebar(restoreFocus = false) {
    setIsOpen(false);

    if (restoreFocus) {
      toggleRef.current?.focus({ preventScroll: true });
    }
  }

  return (
    <>
      <header className={headerClassName}>
        {brand}

        <button
          ref={toggleRef}
          type="button"
          className="mobile-sidebar-toggle"
          aria-label={isOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
          aria-controls={sidebarId}
          aria-expanded={isOpen}
          onClick={() =>
            isOpen ? closeSidebar(true) : openSidebar()
          }
        >
          <span className="mobile-sidebar-toggle-line" aria-hidden="true" />
          <span className="mobile-sidebar-toggle-line" aria-hidden="true" />
          <span className="mobile-sidebar-toggle-line" aria-hidden="true" />
        </button>

        {navigation}

        {actions}
      </header>

      <button
        type="button"
        className={`mobile-sidebar-overlay ${
          isOpen ? 'is-visible' : ''
        }`}
        aria-label="Tutup menu navigasi"
        tabIndex={-1}
        onClick={() => closeSidebar(true)}
      />

      <aside
        id={sidebarId}
        className={`mobile-sidebar ${isOpen ? 'is-open' : ''}`}
        aria-label="Menu navigasi"
        aria-hidden={!isOpen}
      >
        <div className="mobile-sidebar-header">
          <strong>Menu Navigasi</strong>

          <button
            ref={closeRef}
            type="button"
            className="mobile-sidebar-close"
            aria-label="Tutup menu"
            onClick={() => closeSidebar(true)}
            tabIndex={isOpen ? 0 : -1}
          >
            &times;
          </button>
        </div>

        {navigation && (
          <div
            className="mobile-sidebar-navigation"
            onClick={() => closeSidebar()}
          >
            {navigation}
          </div>
        )}

        {actions && (
          <div
            className="mobile-sidebar-actions"
            onClick={() => closeSidebar()}
          >
            {actions}
          </div>
        )}
      </aside>
    </>
  );
}
