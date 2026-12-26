// Run from the repository root with jsdom available. No requests are sent.
const fs = require('node:fs');
const assert = require('node:assert/strict');
const {JSDOM} = require('jsdom');
const read = path => fs.readFileSync(path, 'utf8');
const base = 'https://withuai.com/';
const preference = 'withu.analytics.v1';
const faqKey = 'withu.faq.v1';
const events = (w, name) => (w.dataLayer || []).filter(a => a[0] === 'event' && a[1] === name).map(a => a[2]);
const snapshot = w => Object.fromEntries(Object.entries(w.sessionStorage));
function load(path, {consent='yes', query='', state={}, referrer=base, mobile=false}={}) {
  const {window:w} = new JSDOM(read(path), {url:base+path+query, referrer, runScripts:'dangerously'});
  if (mobile) Object.defineProperty(w.navigator,'userAgent',{value:'iPhone'});
  if (consent) w.localStorage.setItem(preference, consent);
  for (const [k,v] of Object.entries(state)) w.sessionStorage.setItem(k,v);
  const d = w.document;
  d.addEventListener('click', e => { if (e.target.closest('a')) e.preventDefault(); });
  for (const name of ['store-campaign','site-chrome','hugmap-analytics']) {
    const script = d.querySelector('script[src*="'+name+'.js"]');
    if (!script && name==='site-chrome') continue;
    assert.ok(script, path+' '+name);
    Object.defineProperty(d,'currentScript',{value:script,configurable:true});
    w.eval(read('assets/js/'+name+'.js'));
  }
  d.dispatchEvent(new w.Event('DOMContentLoaded'));
  return w;
}
function verifyStore(path, state, expected, code, options={}) {
  const w = load(path,{state, mobile:true, ...options});
  const d = w.document;
  assert.equal(w.WithUStore.token,expected);
  for (const selector of ['#public-app a','.header-download']) {
    const link=d.querySelector(selector);
    assert.equal(new URL(link.href).searchParams.get('ct'),expected);
    link.click();
  }
  assert.ok(d.querySelector('meta[name="apple-itunes-app"]').content.includes('ct='+expected+'&'));
  if (options.consent !== 'no') {
    const clicks = events(w,'app_store_click');
    assert.equal(clicks.length,2);
    for (const e of clicks) {
      assert.equal(e.faq_code, code);
      assert.equal(e.content_group, code ? expected.split('_tt')[0] : undefined);
    }
  } else assert.equal(w.dataLayer,undefined);
  d.querySelector('.withu-consent button').click();
  assert.equal(w.sessionStorage.getItem(faqKey),null);
  assert.ok(!d.querySelector('#public-app a').href.includes('ct=faq_'));
  w.close();
}
for(const lang of ['ja','en']) {
  const prefix=lang==='ja'?'':'en/';
  const home=prefix+'index.html';
  const index='hugmap_faq_public_v1'+(prefix?'_en':'')+'.html';
  const rows=JSON.parse(read(index).match(/const DATA = (\[.*?\]);\s*const META/s)[1]);
  const seen=new Set();
  for (const {faq_code:code} of rows) {
    const page=read(prefix+'faq/'+code.toLowerCase()+'.html');
    assert.match(code,/^FAQ-[A-Z]{1,8}-?\d{2,3}[a-z]?$/);
    assert.ok(page.includes('name="hugmap-faq" content="'+code+'"'));
    assert.ok(page.includes('data-placement="faq_detail" href="/'+prefix+'#wv-start"'));
    for (const src of ['store-campaign.js?v=3','hugmap-analytics.js?v=4']) assert.equal(page.split(src).length,2);
    const id='faq_'+lang+'_'+code.slice(4).toLowerCase().replace('-','_');
    assert.ok(!seen.has(id) && id.length+8<=30);
    seen.add(id);
  }
  const detail=prefix+'faq/faq-w144.html';
  const w=load(detail,{consent:null,query:'?q=private&faq=FAQ-Z123#private',referrer:'https://www.google.com/'});
  assert.equal(w.dataLayer,undefined);
  assert.equal(w.sessionStorage.length,0);
  w.document.querySelector('.withu-consent button:last-child').click();
  assert.equal(events(w,'faq_open').length,1);
  assert.equal(events(w,'faq_open')[0].faq_code,'FAQ-W144');
  assert.ok(!JSON.stringify(w.dataLayer).includes('private'));
  assert.ok(!JSON.stringify(w.dataLayer).includes(w.document.title));
  w.document.querySelector('a.cta').click();
  assert.equal(events(w,'app_cta_click').length,1);
  const state=snapshot(w);
  w.close();
  verifyStore(home,state,'faq_'+lang+'_w144','FAQ-W144');
  verifyStore(home,state,'withuai_web',undefined,{referrer:'https://example.com/'});
  verifyStore(home,state,'withuai_web',undefined,{consent:'no'});
  verifyStore(home,{[faqKey]:JSON.stringify({code:'FAQ-W144',lang,expires:1})},'withuai_web');
  verifyStore(home,state,'ig_organic',undefined,{query:'?utm_source=instagram&utm_medium=social'});
  for(const list of (prefix?[index]:[index,'faq.html'])) {
    const a=load(list,{query:'?utm_source=tiktok&utm_medium=social&utm_campaign=profile_'+lang});
    const [first,second]=a.document.querySelectorAll('.qa');
    first.querySelector('.q').click();
    second.querySelector('.q').click();
    second.querySelector('.q').click();
    assert.equal(events(a,'faq_open').length,2);
    const cta=first.querySelector('.cta a');
    assert.equal(cta.href,base+prefix+'#wv-start');
    cta.click();
    const code=first.dataset.code;
    assert.equal(events(a,'app_cta_click').length,1);
    assert.equal(events(a,'app_cta_click')[0].faq_code,code);
    verifyStore(home,snapshot(a),'faq_'+lang+'_'+code.slice(4).toLowerCase().replace('-','_')+'_tt'+lang,code);
    a.close();
  }
  console.log(lang,rows.length,'details, list, CTA, consent, session, store links, channel attribution OK');
}
