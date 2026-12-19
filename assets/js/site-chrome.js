/* Shared navigation for all public With U pages. */
(() => {
  const header = document.getElementById('brand-header');
  if (!header) return;
  const menu = header.querySelector('.brand-menu');
  // The static link always reaches the download section in the current language.
  const shortcut = header.querySelector('.header-download');
  const android = /Android/i.test(navigator.userAgent);
  const appleMobile = /iPhone|iPad|iPod/i.test(navigator.userAgent)
    || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  if (shortcut && android) {
    shortcut.hash = 'android';
    shortcut.textContent = shortcut.dataset.androidLabel;
    for (const group of document.querySelectorAll('.store-actions')) {
      group.prepend(group.querySelector('.android-action'));
    }
  } else if (shortcut && appleMobile) {
    shortcut.href = 'https://apps.apple.com/jp/app/hugmap/id6743437199';
    shortcut.setAttribute('aria-label', shortcut.textContent.trim() + ' · App Store');
  }

  // Keep the selected article when switching between news translations.
  const article = new URLSearchParams(location.search).get('id');
  if (article && document.querySelector('.news-detail')) {
    for (const link of header.querySelectorAll('.brand-language')) {
      link.search = new URLSearchParams({ id: article }).toString();
    }
  }

  let scheduled = false;
  const update = () => { header.classList.toggle('scrolled', window.scrollY > 50); scheduled = false; };
  update();
  window.addEventListener('scroll', () => {
    if (!scheduled) { scheduled = true; requestAnimationFrame(update); }
  }, { passive: true });
  document.addEventListener('click', event => {
    if (menu && !menu.contains(event.target)) menu.open = false;
  });
  menu?.querySelectorAll('a').forEach(link => link.addEventListener('click', () => { menu.open = false; }));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu?.open) {
      menu.open = false;
      menu.querySelector('summary').focus();
    }
  });
})();
