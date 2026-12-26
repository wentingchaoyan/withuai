/* Shared by the public Japanese and English pages. No Google tag until opt-in. */
(() => {
  'use strict';
  if (location.origin !== 'https://withuai.com' || window.HugMapAnalytics) return;
  const id = 'G-K4L57BBLM7';
  const preference = 'withu.analytics.v1';
  const lang = document.documentElement.lang === 'en' ? 'en' : 'ja';
  const english = lang === 'en';
  const detail = document.querySelector('meta[name="hugmap-faq"]')?.content;
  let enabled = false;
  let initialized = false;

  // Preserve marketing attribution without including search terms, fragments or form data.
  function pageContext() {
    const page = new URL(location.origin + location.pathname.replace(/\/index\.html$/, '/'));
    const query = new URLSearchParams(location.search);
    for (const key of ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_id']) {
      const value = query.get(key);
      if (value && /^[\p{L}\p{N} _.-]{1,100}$/u.test(value)) page.searchParams.set(key, value);
    }
    return {
      page_location: page.href,
      page_referrer: document.referrer ? new URL(document.referrer).origin : '',
      page_title: detail ? 'HugMap FAQ ' + detail : document.title,
      ...(detail ? window.WithUStore?.question : {}),
      site_language: lang
    };
  }

  function start() {
    if (enabled) return;
    enabled = true;
    window['ga-disable-' + id] = false;
    if (initialized) {
      window.gtag('consent', 'update', { analytics_storage: 'granted' });
      return;
    }
    initialized = true;
    if (detail) window.WithUStore?.selectFaq(detail);
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('consent', 'default', {
      analytics_storage: 'granted', ad_storage: 'denied',
      ad_user_data: 'denied', ad_personalization: 'denied'
    });
    window.gtag('js', new Date());
    window.gtag('config', id, {
      ...pageContext(), allow_google_signals: false, allow_ad_personalization_signals: false
    });
    const script = document.createElement('script');
    script.async = true;
    script.referrerPolicy = 'origin';
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + id;
    document.head.appendChild(script);
    if (detail) track('faq_open', {faq_code:detail, placement:'faq_detail'});
  }

  function stop() {
    enabled = false;
    window['ga-disable-' + id] = true;
    if (initialized) window.gtag('consent', 'update', { analytics_storage: 'denied' });
    for (const key of ['_ga', '_ga_' + id.slice(2)]) {
      document.cookie = key + '=; Max-Age=0; Path=/; Secure';
      document.cookie = key + '=; Max-Age=0; Path=/; Domain=withuai.com; Secure';
    }
  }

  function track(name, params = {}) {
    if (!enabled) return;
    if (['faq_open','faq_pocket_open','app_cta_click'].includes(name) && params.faq_code) {
      window.WithUStore?.selectFaq(params.faq_code);
    }
    const values = { send_to: id, site_language: lang };
    const question = window.WithUStore?.question;
    if (question && (name === 'app_store_click' || name === 'app_cta_click' || params.faq_code === question.faq_code)) {
      Object.assign(values, question);
    }
    for (const [key, value] of Object.entries(params)) {
      if (value == null || value === '') continue;
      values[key] = typeof value === 'string' ? value.slice(0, 100) : value;
    }
    window.gtag('event', name, values);
  }
  window.HugMapAnalytics = {
    track,
    openAnswer(code) { track('faq_open', {faq_code:code, placement:'faq_answer'}); }
  };

  // A heading must stay in the usable viewport for one continuous second.
  const watched = new Map();
  const seen = new Set();
  const observer = 'IntersectionObserver' in window && new IntersectionObserver(entries => {
    for (const entry of entries) {
      const heading = entry.target;
      const feature = watched.get(heading);
      if (!feature) continue;
      clearTimeout(feature.timer);
      if (!enabled || document.hidden || entry.intersectionRatio < 0.5) continue;
      feature.timer = setTimeout(() => {
        if (!enabled || document.hidden || seen.has(feature.name)) return;
        seen.add(feature.name);
        observer.unobserve(heading);
        track(feature.name);
      }, 1000);
    }
  }, {threshold: 0.5, rootMargin: '-80px 0px 0px 0px'});

  for (const [selector, name] of [
    ['#buddyTitle', 'buddy_view'],
    ['#discover h2', 'collection_view'],
    ['#recordTitle', 'supportbook_view']
  ]) {
    const heading = document.querySelector(selector);
    if (heading) watched.set(heading, {name});
  }

  function monitor() {
    if (!observer) return;
    observer.disconnect();
    for (const [heading, feature] of watched) {
      clearTimeout(feature.timer);
      if (enabled && !document.hidden && !seen.has(feature.name)) observer.observe(heading);
    }
  }
  document.addEventListener('visibilitychange', monitor);
  document.addEventListener('click', event => {
    const choice = event.target.closest('#buddy button[data-buddy]');
    if (!choice || choice.getAttribute('aria-pressed') === 'true') return;
    // No child profile, selected pictures, questions or free text.
    track('buddy_select');
  }, true);

  // Only direct store links count. Desktop jumps to #wv-start and TestFlight don't.
  function storeClick(event) {
    const link = event.target.closest('a[href]');
    if (!link) return;
    if (link.matches('[data-app-cta], [data-pocket-app]')) {
      track('app_cta_click', {
        placement:link.dataset.placement || 'faq_pocket',
        faq_code:detail || link.closest('.qa')?.dataset.code,
        persona:link.dataset.persona
      });
      return;
    }
    if (link.origin !== 'https://apps.apple.com' || !link.pathname.endsWith('/id6743437199')) return;
    const placement = link.closest('header') ? 'header' :
      link.closest('#public-app') ? 'download' : link.closest('.hero') ? 'trial_hero' : 'trial_join';
    track('app_store_click', {
      placement, link_id: lang + '_' + placement, link_domain: link.hostname, link_url: link.href
    });
  }
  document.addEventListener('click', storeClick, true);
  document.addEventListener('auxclick', e => { if (e.button === 1) storeClick(e); }, true);

  const settings = document.createElement('button');
  settings.type = 'button';
  settings.className = 'withu-settings';
  settings.textContent = english ? 'Cookie settings' : 'Cookie設定';
  const panel = document.createElement('aside');
  panel.className = 'withu-consent';
  panel.setAttribute('aria-label', settings.textContent);
  panel.innerHTML = '<p></p><div><button type="button"></button><button type="button"></button></div>';
  panel.querySelector('p').textContent = english
    ? 'May we use Google Analytics cookies to measure visits, feature views and clicks?'
    : 'ページや機能の閲覧、クリックを計測するため、Google アナリティクスのCookieを使用してもよいですか？';
  const [decline, allow] = panel.querySelectorAll('button');
  decline.textContent = english ? 'Decline' : '同意しない';
  allow.textContent = english ? 'Allow' : '同意する';
  const css = document.createElement('link');
  css.rel = 'stylesheet';
  css.href = '/assets/css/analytics.css?v=1';
  document.head.append(css);
  (document.querySelector('#brand-footer .brand-legal') || document.body).append(settings);
  document.body.append(panel);
  function apply(value) {
    window.WithUStore?.remember(value);
    panel.hidden = value === 'yes' || value === 'no';
    if (value === 'yes') start();
    else if (enabled || value === 'no') stop();
    monitor();
  }
  function choose(value) {
    try { localStorage.setItem(preference, value); } catch { /* current page only */ }
    apply(value);
  }
  settings.onclick = () => { panel.hidden = false; decline.focus({preventScroll:true}); };
  decline.onclick = () => choose('no');
  allow.onclick = () => choose('yes');
  window.addEventListener('storage', e => { if (e.key === preference || e.key === null) apply(e.newValue); });
  function sync() {
    try { apply(localStorage.getItem(preference)); } catch { panel.hidden = false; }
  }
  window.addEventListener('pageshow', e => { if (e.persisted) sync(); });
  sync();
})();
