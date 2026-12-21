(() => {
  const english = document.documentElement.lang === 'en';
  const $ = (s) => document.querySelector(s);
  const icon = (id) => `<svg aria-hidden="true"><use href="#${id}"/></svg>`;
  const escapeHTML = (s) =>
    String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const image = (src, alt = '') => `<img loading="lazy" src="${src}" alt="${escapeHTML(alt)}">`;
  const { cards, topics, images, lumiSample, ui } = JSON.parse($('#guide-data').textContent);
  const modal = $('#modal'),
    content = $('#dialogContent');

  // Deep links from QR codes, the Android shortcut and legacy Services pages.
  function revealAnchor(hash) {
    const target = document.getElementById(hash.slice(1));
    if (target === null) return;
    if (target.id === 'android') $('#android-steps').open = true;
    if (target instanceof HTMLDetailsElement) target.open = true;
  }
  revealAnchor(location.hash);
  window.addEventListener('hashchange', () => revealAnchor(location.hash));
  document.addEventListener('click', (e) => {
    const link = e.target.closest('a[href^="#"]');
    if (link) revealAnchor(link.hash);
  });

  // The selection lasts only for the current page view.
  let topic = 0,
    mode = '',
    sampleTopic;
  const selected = new Set();
  function show(name, title, html) {
    mode = name;
    modal.className = name;
    $('#dialogTitle').textContent = title;
    content.innerHTML = html;
    if (!modal.open) modal.showModal();
    modal.scrollTop = 0;
    $('#dismiss').focus({ preventScroll: true });
  }
  $('#dismiss').onclick = () => modal.close();
  modal.addEventListener('click', (e) => {
    if (e.target === modal) {
      const b = modal.getBoundingClientRect();
      if (e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom)
        modal.close();
    }
  });
  modal.onclose = () => {
    mode = '';
    content.replaceChildren();
  };
  const heartLabel = (id) =>
    english
      ? (selected.has(id) ? 'Remove picture: ' : 'Select picture: ') + cards[id][0]
      : '「' + cards[id][0] + '」' + (selected.has(id) ? 'を記録から外す' : 'を記録に追加');
  const choice = (id) =>
    `<button class="love" data-love="${id}" aria-pressed="${selected.has(id)}" aria-label="${escapeHTML(heartLabel(id))}">${icon('heart')}</button>`;
  function card(id) {
    const [name, url] = cards[id];
    return `<article class="scene"><button data-info="${id}">${image(url)}<span>${escapeHTML(name)
      .split(/(?<=、)/)
      .map((part) => `<i>${part}</i>`)
      .join('')}</span></button>${choice(id)}</article>`;
  }
  function feature(i, example = topics[i]) {
    topic = i;
    sampleTopic = example;
    syncLanguage();
    const t = topics[i];
    document
      .querySelectorAll('[data-topic]')
      .forEach((b, k) => b.setAttribute('aria-pressed', String(k === i)));
    $('#feature').innerHTML = `<div class="scenes">${t.scenes.map(card).join('')}</div>`;
    $('#related').innerHTML = escapeHTML(t.link) + ' ' + icon('down');
    $('#playPicture').innerHTML = image(t.art, t.playTitle);
    $('#playCard').innerHTML = `<h3>${escapeHTML(t.playTitle)}</h3><p>${escapeHTML(t.hint)}</p>`;
    updateSelection();
  }
  function topicOf(id) {
    return topics.findIndex((t) => t.scenes.includes(id));
  }
  function info(id) {
    const i = topicOf(id),
      t = topics[i];
    const detail = cards[id][2];
    const back =
      mode === 'favorites'
        ? '<button class="link" data-action="album">' + ui.returnToPicks + '</button>'
        : '';
    const preview = !back
      ? '<button class="link" data-action="sample" ' +
        (selected.has(id) ? '' : 'hidden') +
        '>' +
        ui.previewAction +
        '</button>'
      : '';
    show(
      'detail',
      cards[id][0],
      `<div class="center"><div class="large">${image(cards[id][1])}${choice(id)}</div>
 <b>${escapeHTML(detail.title)}</b><p>${escapeHTML(detail.description)}</p>
 <div class="actions">${back}${preview}<button class="btn primary" data-to-play="${i}">${escapeHTML(t.link)} ${icon('arrow')}</button></div></div>`,
    );
  }
  function currentExample() {
    if (selected.size) return cards[[...selected].at(-1)][2];
    return sampleTopic.sample || cards[sampleTopic.cover][2];
  }
  function updateSelection() {
    const n = selected.size;
    document.querySelectorAll('[data-love]').forEach((b) => {
      const id = +b.dataset.love;
      b.setAttribute('aria-pressed', String(selected.has(id)));
      b.setAttribute('aria-label', heartLabel(id));
    });
    $('#previewShortcut').hidden = !n;
    $('#previewShortcut .tiny').textContent = n > 3 ? ui.previewLimit : ui.selectionNote;
    const back = modal.querySelector('.detail [data-action="album"]');
    if (back) back.hidden = !n;
    const preview = modal.querySelector('.detail [data-action="sample"]');
    if (preview) preview.hidden = !selected.has(+modal.querySelector('[data-love]').dataset.love);
    const count = english ? (n === 1 ? '1 picture' : n + ' pictures') : n + '枚';
    const savedLabel = english ? ui.saved + ' (' + n + ')' : ui.saved + ' ' + count;
    $('#saved').setAttribute('aria-label', savedLabel);
    $('#saved span').textContent = savedLabel;
    $('#badge').textContent = n > 3 ? (english ? '3 of ' + count : count + '中3枚') : n ? count : ui.eg;
    $('#albumTitle').textContent = ui.today;
    const t = currentExample();
    $('#reply').textContent = t.reply;
    const pictures = n
      ? `<div class="thumbs">${[...selected]
          .slice(-3)
          .map((id) => image(cards[id][1], cards[id][0]))
          .join('')}</div>`
      : image(sampleTopic.sample ? images[sampleTopic.art] : cards[sampleTopic.cover][1]);
    const review = n
      ? `<button class="inline" data-action="album">${ui.review.replace('{n}', n)}</button>`
      : '';
    $('#album').innerHTML = pictures + '<p>' + escapeHTML(t.note) + '</p>' + review;
    $('.journal a').textContent = n ? ui.change : ui.choose;
    $('.journal a').hidden = n === Object.keys(cards).length;
    $('#sample').innerHTML = (n ? ui.previewAction : ui.sample) + ' ' + icon('arrow');
  }
  function album() {
    show(
      'favorites',
      ui.saved,
      `<div class="scenes">${[...selected].map(card).join('')}</div><p class="tiny center">${ui.unsave}</p>
 <div class="tray"><button class="btn" data-go="discover" ${selected.size === Object.keys(cards).length ? 'hidden' : ''}>${ui.change}</button><button class="btn primary" data-action="sample">${ui.makeSample}</button></div>`,
    );
  }
  function sheet(sharedExample = null) {
    const t = sharedExample || currentExample();
    const ids = selected.size ? [...selected].slice(-3) : sampleTopic.scenes;
    const shared = !!sharedExample || (!selected.size && !!sampleTopic.sample);
    const illustrations = shared
      ? ''
      : `<h4>${selected.size ? ui.selected : ui.recent}</h4><div class="thumbs">${ids.map((i) => `<figure>${image(cards[i][1])}<figcaption>${escapeHTML(cards[i][0])}</figcaption></figure>`).join('')}</div>`;
    const count = sharedExample ? 0 : selected.size;
    show(
      'sheet',
      ui.book,
      `
 <p class="tiny center">${ui.fictional}${count > 1 ? ui.noteSource : ''}${count > 3 ? ui.lastThree : ''}</p>
 <article class="paper">
 <div class="paperHead"><div><small>${ui.audience}</small><h3>${ui.child}</h3></div>${image(images.lumi)}</div>
 ${illustrations}
 <h4>${shared ? escapeHTML(t.title) : ui.home}</h4><p>${escapeHTML(t.note)}</p>
 <h4>${ui.helps}</h4><p>${escapeHTML(t.tip)}</p>
 ${shared ? `<h4>${ui.replyLabel}</h4><p>${escapeHTML(t.reply)}</p>` : ''}</article>
 <div class="actions"><button class="btn primary" data-go="get">${ui.create} ${icon('arrow')}</button></div>`,
    );
  }

  const buddyButtons = [...document.querySelectorAll('#buddy [data-buddy]')];
  function chat(key) {
    $('#buddy').dataset.current = key;
    for (const button of buddyButtons)
      button.setAttribute('aria-pressed', String(button.dataset.buddy === key));
    for (const panel of document.querySelectorAll('[data-chat]')) panel.hidden = panel.dataset.chat !== key;
    syncLanguage();
  }
  // LUMI leads to a shared family/teacher example without replacing the three picture topics.
  function selectBuddy(key) {
    const i = topics.findIndex((t) => t.buddy === key);
    if (i >= 0) feature(i);
    else feature(topic, { buddy: key, art: 'lumi', sample: lumiSample });
    chat(key);
  }
  for (const button of buddyButtons)
    button.onclick = () => {
      const key = button.dataset.buddy;
      const url = new URL(location.href);
      url.searchParams.set('buddy', key);
      url.hash = 'buddy';
      history.replaceState(history.state, '', url);
      selectBuddy(key);
    };
  $('#buddySample').onclick = () => sheet(lumiSample);
  function go(id) {
    if (modal.open) modal.close();
    if (location.hash !== '#' + id) location.hash = id;
    else document.getElementById(id).scrollIntoView({ block: 'start' });
  }
  $('#topicTabs').innerHTML = topics
    .map((t, i) => `<button data-topic="${i}" aria-controls="feature">${escapeHTML(t.name)}</button>`)
    .join('');
  $('#sample').onclick = () => sheet();
  $('#saved').onclick = album;
  $('#screens').onclick = () =>
    show(
      'screens',
      ui.appScreens,
      `<div class="phones"><figure><figcaption>${ui.findPictures}</figcaption>${image(images.discover, ui.listAlt)}</figure><figure><figcaption>${ui.learnMore}</figcaption>${image(images.explain, ui.developmentAlt)}</figure></div><div class="actions"><button class="btn primary" data-go="get">${ui.get}</button></div>`,
    );
  document.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    const d = b.dataset;
    if ('topic' in d) feature(+d.topic);
    if ('love' in d) {
      const id = +d.love;
      if (!selected.delete(id)) selected.add(id);
      updateSelection();
      if (mode === 'favorites') {
        if (!selected.size) modal.close();
        else {
          b.closest('article').remove();
          modal.querySelector('[data-go="discover"]').hidden = false;
        }
      }
    }
    if ('info' in d) info(+d.info);
    if ('toPlay' in d) {
      feature(+d.toPlay);
      go('play');
    }
    if (d.go) go(d.go);
    if (d.action === 'album') album();
    if (d.action === 'sample') sheet();
  });
  // Old gallery links now open the two screenshots in the app preview.
  function openScreens() {
    if (['#app-screen-0', '#app-screen-1'].includes(location.hash)) $('#screens').click();
  }
  window.addEventListener('hashchange', openScreens);
  openScreens();

  // Open the corresponding section and buddy in the other language.
  const languages = document.querySelectorAll('a.brand-language');
  const otherPage = english ? '../index.html' : 'en/index.html';
  function syncLanguage() {
    const section = location.hash;
    const buddy = $('#buddy').dataset.current;
    const collection =
      section === '#discover' || section === '#play' || section === '#wv-play' || section === '#wv-discover';
    const record =
      section === '#record' || section === '#partners' || section === '#wv-share' || section === '#wv-record';
    const key = collection ? topics[topic].buddy : record ? sampleTopic.buddy : buddy;
    const defaultView = buddy === 'mimo' && topic === 0 && sampleTopic.buddy === 'mimo';
    const query = key && !defaultView ? '?buddy=' + key : '';
    for (const language of languages) language.href = otherPage + query + section;
  }
  window.addEventListener('hashchange', syncLanguage);
  const initialBuddy = new URLSearchParams(location.search).get('buddy');
  if (buddyButtons.some((b) => b.dataset.buddy === initialBuddy)) selectBuddy(initialBuddy);
  else {
    // The collection opens on sitting. Keep Mimo and the book example as the introduction.
    feature(
      0,
      topics.find((t) => t.buddy === 'mimo'),
    );
    chat('mimo');
  }
})();
