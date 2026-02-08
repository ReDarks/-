(() => {
  const drawer = document.getElementById('drawer');
  const drawerOpen = document.getElementById('drawerOpen');
  const drawerClose = document.getElementById('drawerClose');
  const drawerBackdrop = document.getElementById('drawerBackdrop');
  const toc = document.getElementById('toc');

  const viewer = document.getElementById('viewer');
  const viewerImg = document.getElementById('viewerImg');
  const viewerClose = document.getElementById('viewerClose');

  const openGallery = document.getElementById('openGallery');

  const sections = Array.from(document.querySelectorAll('figure.shot[id^="s"]'))
    .map((fig) => {
      const id = fig.id;
      const img = fig.querySelector('img');
      const title = img?.getAttribute('alt') || id;
      const src = img?.getAttribute('src') || '';
      return { id, title, src };
    });

  function setDrawer(open) {
    if (!drawer) return;
    drawer.classList.toggle('open', open);
    drawer.setAttribute('aria-hidden', open ? 'false' : 'true');
    document.body.classList.toggle('no-scroll', open);
  }

  drawerOpen?.addEventListener('click', () => setDrawer(true));
  drawerClose?.addEventListener('click', () => setDrawer(false));
  drawerBackdrop?.addEventListener('click', () => setDrawer(false));

  // Build TOC
  if (toc) {
    const frag = document.createDocumentFragment();
    sections.forEach(({ id, title }) => {
      const a = document.createElement('a');
      a.href = `#${id}`;
      a.className = 'toc__item';
      a.textContent = title;
      a.addEventListener('click', () => setDrawer(false));
      frag.appendChild(a);
    });
    toc.appendChild(frag);
  }

  // Image viewer
  function openViewer(src, alt) {
    if (!viewer || !viewerImg) return;
    viewerImg.src = src;
    viewerImg.alt = alt || '';
    if (typeof viewer.showModal === 'function') {
      viewer.showModal();
    } else {
      viewer.setAttribute('open', '');
    }
  }
  function closeViewer() {
    if (!viewer) return;
    if (typeof viewer.close === 'function') viewer.close();
    else viewer.removeAttribute('open');
  }

  viewerClose?.addEventListener('click', closeViewer);
  viewer?.addEventListener('click', (e) => {
    // close on backdrop tap
    const rect = viewerImg?.getBoundingClientRect();
    if (!rect) return;
    const inside = e.clientX >= rect.left && e.clientX <= rect.right && e.clientY >= rect.top && e.clientY <= rect.bottom;
    if (!inside) closeViewer();
  });

  // Click any image to view
  document.querySelectorAll('figure.shot img').forEach((img) => {
    img.addEventListener('click', () => {
      openViewer(img.currentSrc || img.src, img.alt);
    });
  });

  // "Смотреть как галерею" – открыть первую страницу в просмотрщике
  openGallery?.addEventListener('click', () => {
    const first = document.querySelector('#content figure.shot img') || document.querySelector('#s1 img');
    if (first) openViewer(first.currentSrc || first.src, first.alt);
  });

  // Improve anchor scrolling offset (topbar height)
  const topbar = document.querySelector('.topbar');
  const topbarH = () => (topbar ? topbar.getBoundingClientRect().height : 0);
  function fixAnchorScroll() {
    if (!location.hash) return;
    const el = document.querySelector(location.hash);
    if (!el) return;
    const y = el.getBoundingClientRect().top + window.pageYOffset - topbarH() - 12;
    window.scrollTo({ top: y, behavior: 'instant' });
  }
  window.addEventListener('hashchange', () => {
    // Let browser jump first, then correct
    setTimeout(fixAnchorScroll, 0);
  });
})();
