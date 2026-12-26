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

  const token = campaign();
  function remember(consent) {
    try {
      if (consent === 'yes' && token !== fallback) {
        sessionStorage.setItem(key, JSON.stringify({token, expires: Date.now() + 30 * 60 * 1000}));
      } else sessionStorage.removeItem(key);
    } catch { /* Direct store links still work. */ }
  }
  window.WithUStore = {token, remember};
  const banner = document.querySelector('meta[name="apple-itunes-app"]');
  if (banner) banner.content = banner.content.replace('ct=' + fallback, 'ct=' + token);

  function updateLinks() {
    for (const link of document.querySelectorAll('a[href^="https://apps.apple.com/"]')) {
      const url = new URL(link.href);
      if (!url.pathname.endsWith('/id6743437199') || url.searchParams.get('pt') !== '126644483') continue;
      url.searchParams.set('ct', token);
      link.href = url.href;
    }
    const qr = document.querySelector('#public-app img');
    if (qr && token !== fallback) qr.src = '/assets/images/app/qr-ios-' + token + '.svg';
  }
  document.addEventListener('DOMContentLoaded', updateLinks, {once:true});
})();
