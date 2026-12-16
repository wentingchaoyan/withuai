// L2 is the filter, L3 the section. Different L1 sources can belong to one section.
const isJapanese = document.documentElement.lang === "ja";
const topicOf = row => row.category_l2 || row.category_l1 || (isJapanese ? "その他" : "Other");
const headingOf = row => row.category_l3 || topicOf(row);
const topicNav = document.getElementById("topics");
let activeTopic = null;
function relatedLabels(row) {
  if (!row.related_topics?.length) return "";
  const label = isJapanese ? "関連タグ" : "Related topics";
  return `<div class="related-labels"><b>${label}</b> ${row.related_topics.map(esc).join(" · ")}</div>`;
}
function searchRows() {
  const q = qtext.toLowerCase();
  return DATA.filter(x => (!activePersona || activePersona === x.persona) &&
    (!q || [x.question, x.answer, topicOf(x), headingOf(x), ...(x.related_topics || [])].some(s => (s || "").toLowerCase().includes(q))));
}
function filteredRows(rows = searchRows()) {
  return activeTopic === null ? rows : rows.filter(x =>
    topicOf(x) === activeTopic || x.related_topics?.includes(activeTopic));
}
function renderTopics(rows) {
  const counts = new Map();
  if (activePersona) {
    // Keep the master order even if a search matches secondary topics only.
    for (const x of DATA) if (x.persona === activePersona) counts.set(topicOf(x), 0);
    for (const x of rows) {
      for (const label of [topicOf(x), ...(x.related_topics || [])]) {
        counts.set(label, counts.get(label) + 1);
      }
    }
    for (const [label, n] of counts) if (!n) counts.delete(label);
  }
  if (!counts.has(activeTopic)) activeTopic = null;
  topicNav.replaceChildren();
  topicNav.hidden = counts.size < 2;
  if (topicNav.hidden) return;
  for (const [label, count] of [[null, rows.length], ...counts]) {
    const button = document.createElement("button");
    button.type = "button";
    button.setAttribute("aria-pressed", String(activeTopic === label));
    button.textContent = label ?? (isJapanese ? "すべて" : "All");
    const total = document.createElement("span");
    total.textContent = count;
    button.append(total);
    button.onclick = () => {
      activeTopic = label;
      shown = 40;
      render();
      topicNav.querySelector('[aria-pressed="true"]')?.focus({preventScroll:true});
    };
    topicNav.append(button);
  }
}
function render() {
  const candidates = searchRows();
  renderTopics(candidates);
  const rows = filteredRows(candidates);
  const who = activePersona ? META[activePersona][0] : "";
  document.getElementById("count").innerHTML = `<b>${rows.length}</b> ${isJapanese ? "件のQ&A" : "Q&A"}` +
    (who ? (isJapanese ? `（${esc(who)}）` : ` (${esc(who)})`) : "");
  const related = [];
  const sections = new Map();
  for (const x of rows) {
    if (activeTopic !== null && topicOf(x) !== activeTopic) {
      related.push(x);
      continue;
    }
    const key = JSON.stringify([x.persona, topicOf(x), headingOf(x)]);
    if (!sections.has(key)) sections.set(key, []);
    sections.get(key).push(x);
  }
  // Keep whole headings together, including ones spanning the page boundary.
  let html = "", visible = 0;
  if (related.length) {
    sections.set("related", related);
    const main = rows.length - related.length;
    document.getElementById("count").append(isJapanese
      ? ` 主な質問 ${main}問・関連 ${related.length}問`
      : ` · ${main} main, ${related.length} related`);
  }
  for (const items of sections.values()) {
    if (activePersona !== "feeding_oral" && visible >= shown) break;
    const heading = items === related
      ? (isJapanese ? "関連する質問" : "Related questions")
      : headingOf(items[0]);
    html += `<section class="gsec${items === related ? " related" : ""}"><h3 class="gh">${esc(heading)}<small>${items.length}${isJapanese ? "問" : ""}</small></h3>${items.map(card).join("")}</section>`;
    visible += items.length;
  }
  const remaining = rows.length - visible;
  if (remaining) {
    const label = isJapanese ? `もっと見る（残り ${remaining} 件）` : `Show more (${remaining} remaining)`;
    html += `<button class="morebtn" type="button" onclick="loadMore()">${label}</button>`;
  }
  document.getElementById("list").innerHTML = html || `<div class="count">${isJapanese ? "該当するQ&Aがありません" : "No matching Q&A found"}</div>`;
  if (typeof syncPocketButtons === "function") syncPocketButtons();
  return visible;
}
function loadMore() {
  shown += 40;
  const visible = render();
  window.HugMapAnalytics?.track("load_more", {visible_count:visible, total_count:filteredRows().length});
}
