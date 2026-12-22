/* Register before the parser reaches the header so the first frame has the right links. */
(() => {
  const root = new URL('../../', document.currentScript.src);
  const english = document.documentElement.lang === 'en';
  const home = new URL(english ? 'en/' : './', root);
  const android = /Android/i.test(navigator.userAgent);
  const appleMobile = /iPhone|iPad|iPod/i.test(navigator.userAgent)
    || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

  const paths = {
    home: 'index.html',
    story: 'story.html',
    news: 'news/index.html',
    article: 'news/detail.html',
    contact: 'contact.html',
    books: 'stories/index.html',
    trial: 'index.html', // The English pilot has no Japanese counterpart.
  };

  function navigation(page) {
    const alternate = new URL(paths[page] || paths.home, english ? root : new URL('en/', root));
    const article = new URLSearchParams(location.search).get('id');
    if (page === 'article' && article) alternate.searchParams.set('id', article);
    const links = [
      ['features', paths.home + '#wv-discover', english ? 'Features' : '機能紹介'],
      ['story', paths.story, english ? 'Our story' : '私たちについて'],
      ['news', paths.news, english ? 'News' : 'お知らせ'],
      ['contact', paths.contact, english ? 'Contact' : 'お問い合わせ'],
    ];
    return links.map(([key, path, label]) =>
      `<a data-page="${key}" href="${new URL(path, home)}">${label}</a>`
    ).join('') + `<a class="brand-language" href="${alternate}" lang="${english ? 'ja' : 'en'}">${english ? '日本語' : 'English'}</a>`;
  }

  function download(page) {
    const label = android
      ? (english ? 'How to join the beta' : 'Android版の入手方法')
      : (english ? 'Get HugMap' : 'ダウンロード');
    const section = android ? '#android' : '#wv-start';
    const href = appleMobile ? `https://apps.apple.com/app/apple-store/id6743437199?pt=126644483&ct=${window.WithUStore?.token || 'withuai_web'}&mt=8`
      : (page === 'home' ? section : new URL(paths.home + section, home));
    return `<a class="header-download" href="${href}" ${appleMobile ? `aria-label="${label} · App Store"` : ''}>
      <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4"/></svg>${label}
    </a>`;
  }

  class WithUHeader extends HTMLElement {
    connectedCallback() {
      const page = this.getAttribute('page');
      const links = navigation(page);
      this.innerHTML = `<div class="brand-bar">
        <a class="brand-logo" href="${new URL(paths.home, home)}" aria-label="With U home"><img src="${new URL('assets/images/logo/logo.svg', root)}" alt="With U" width="95" height="40"></a>
        <nav class="brand-desktop" aria-label="${english ? 'Main navigation' : 'メインナビゲーション'}">${links}</nav>
        ${download(page)}
        <details class="brand-menu">
          <summary>${english ? 'Menu' : 'メニュー'}</summary>
          <nav aria-label="${english ? 'Mobile navigation' : 'モバイルナビゲーション'}">${links}</nav>
        </details>
      </div>`;

      this.events = new AbortController();
      const { signal } = this.events;
      const header = this.closest('header');
      const menu = this.querySelector('.brand-menu');
      const updateCurrent = () => {
        let current = page === 'article' ? 'news' : page;
        if (page === 'home' && location.hash === '#wv-discover') current = 'features';
        for (const link of this.querySelectorAll('[data-page]')) {
          if (link.dataset.page === current) link.setAttribute('aria-current', 'page');
          else link.removeAttribute('aria-current');
        }
      };
      updateCurrent();
      window.addEventListener('hashchange', updateCurrent, { signal });
      const updateShadow = () => header.classList.toggle('scrolled', window.scrollY > 50);
      updateShadow();
      window.addEventListener('scroll', updateShadow, { passive: true, signal });
      document.addEventListener('click', event => {
        if (!menu.contains(event.target) || event.target.closest('a')) menu.open = false;
      }, { signal });
      document.addEventListener('keydown', event => {
        if (event.key === 'Escape' && menu.open) {
          menu.open = false;
          menu.querySelector('summary').focus();
        }
      }, { signal });
    }

    disconnectedCallback() {
      this.events.abort();
    }
  }
  customElements.define('with-u-header', WithUHeader);

  if (android) {
    document.addEventListener('DOMContentLoaded', () => {
      for (const action of document.querySelectorAll('.store-actions > .android-action')) {
        action.parentElement.prepend(action);
      }
    });
  }
})();
