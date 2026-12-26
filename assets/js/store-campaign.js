// Only a fixed campaign token goes to Apple. Never forward ad IDs or the query string.
(() => {
  'use strict';
  if (location.origin !== 'https://withuai.com') return;
  const fallback = 'withuai_web';
  const key = 'withu.store-source.v1';
  const tokens = ['ig_paid_2027winter', 'ig_organic', 'tiktok_profile_ja', 'tiktok_profile_en', 'local_event', 'partner_referral'];
  const params = new URLSearchParams(location.search);
  const source = (params.get('utm_source') || '').toLowerCase();
  const medium = (params.get('utm_medium') || '').toLowerCase();
  const tagged = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_id', 'utm_content'].some(k => params.has(k));
  const internal = document.referrer.startsWith(location.origin + '/');
  function campaign() {
    if (['instagram', 'ig'].includes(source)) {
      if (['paid_social', 'paid-social', 'paid', 'cpc'].includes(medium)) return 'ig_paid_2027winter';
      if (['social', 'organic_social', 'organic', 'bio'].includes(medium)) return 'ig_organic';
    }
    if (source === 'tiktok' && medium === 'social') {
      const name = (params.get('utm_campaign') || '').toLowerCase();
      if (name === 'profile_ja') return 'tiktok_profile_ja';
      if (name === 'profile_en') return 'tiktok_profile_en';
    }
    if (['event', 'local_event'].includes(source)) return 'local_event';
    if (['partner', 'partner_referral'].includes(source)) return 'partner_referral';
    // A new tagged visit, a direct visit or another referring site supersedes the old source.
    if (tagged || !internal) return fallback;
    try {
      const entry = JSON.parse(sessionStorage.getItem(key));
      if (localStorage.getItem('withu.analytics.v1') === 'yes' &&
          entry && tokens.includes(entry.token) && Date.now() < entry.expires) return entry.token;
    } catch { /* Source is limited to the landing page when storage is unavailable. */ }
    return fallback;
  }

  // Only publisher-supplied FAQ IDs, never search terms or values from the URL.
  const faqKey = 'withu.faq.v1';
  const lifetime = 30 * 60 * 1000;
  const channel = campaign();
  const suffix = {ig_paid_2027winter:'igw27', ig_organic:'ig', tiktok_profile_ja:'ttja',
    tiktok_profile_en:'tten', local_event:'event', partner_referral:'partner'};
  const valid = code => /^FAQ-[A-Z]{1,8}-?\d{2,3}[a-z]?$/.test(code);
  function previousFaq() {
    try {
      if (localStorage.getItem('withu.analytics.v1') !== 'yes') return null;
      const entry = JSON.parse(sessionStorage.getItem(faqKey));
      if (entry && valid(entry.code) && ['ja','en'].includes(entry.lang) &&
          Date.now() < entry.expires && entry.expires <= Date.now() + lifetime) return entry;
    } catch { /* No cross-page attribution without storage. */ }
    return null;
  }
  let faq = internal && !tagged ? previousFaq() : null;
  let consented = false;
  let timer;
  function group(entry) {
    return 'faq_' + entry.lang + '_' + entry.code.slice(4).toLowerCase().replace('-', '_');
  }
  function token() {
    if (!faq) return channel;
    return group(faq) + (suffix[channel] ? '_' + suffix[channel] : '');
  }
  function saveFaq(entry) {
    faq = entry;
    clearTimeout(timer);
    try {
      if (faq) sessionStorage.setItem(faqKey, JSON.stringify(faq));
      else sessionStorage.removeItem(faqKey);
    } catch { /* This page only. */ }
    if (faq) timer = setTimeout(() => saveFaq(null), Math.max(0,faq.expires - Date.now()));
    updateLinks();
  }
  function selectFaq(code) {
    if (!consented || !valid(code)) return;
    saveFaq({code, lang: document.documentElement.lang === 'en' ? 'en' : 'ja', expires:Date.now() + lifetime});
  }
  function remember(consent) {
    consented = consent === 'yes';
    try {
      if (consented && channel !== fallback) {
        sessionStorage.setItem(key, JSON.stringify({token:channel, expires: Date.now() + lifetime}));
      } else sessionStorage.removeItem(key);
    } catch { /* Direct store links still work. */ }
    saveFaq(consented && faq && faq.expires > Date.now() ? faq : null);
  }
  window.WithUStore = {
    get token() { return token(); },
    get question() {
      return faq && {faq_code:faq.code, faq_language:faq.lang, content_group:group(faq)};
    },
    remember, selectFaq
  };
  const banner = document.querySelector('meta[name="apple-itunes-app"]');
  const bannerTemplate = banner?.content;
  let qrToken;
  function updateLinks() {
    const current = token();
    if (banner) banner.content = bannerTemplate.replace('ct=' + fallback, 'ct=' + current);
    for (const link of document.querySelectorAll('a[href^="https://apps.apple.com/"]')) {
      const url = new URL(link.href);
      if (!url.pathname.endsWith('/id6743437199') || url.searchParams.get('pt') !== '126644483') continue;
      url.searchParams.set('ct', current);
      link.href = url.href;
    }
    const qr = document.querySelector('#public-app img');
    if (!qr || qrToken === current) return;
    qrToken = current;
    // Render on device. No third-party QR service receives the question or browser data.
    qr.src = '/assets/images/app/qr-ios' + (channel === fallback ? '' : '-' + channel) + '.svg';
    if (!faq) return;
    const href = document.querySelector('#public-app a[href^="https://apps.apple.com/"]')?.href;
    if (href) import('./faq-qr.mjs').then(({qrImage}) => {
      if (qrToken === current) qr.src = qrImage(href);
    }).catch(() => { /* Keep the working channel QR if the module fails to load. */ });
  }
  if (banner) banner.content = bannerTemplate.replace('ct=' + fallback, 'ct=' + token());
  document.addEventListener('DOMContentLoaded', updateLinks, {once:true});
  window.addEventListener('pageshow', event => {
    if (event.persisted) faq = previousFaq();
  });
})();
