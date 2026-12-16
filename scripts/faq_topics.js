// L2 is the filter, L3 the section. Different L1 sources can belong to one section.
const isJapanese = document.documentElement.lang === "ja";
const topicOf = row => row.category_l2 || row.category_l1 || (isJapanese ? "その他" : "Other");
const headingOf = row => row.category_l3 || topicOf(row);
const topicNav = document.getElementById("topics");
let activeTopic = null;
function searchRows() {
  const q = qtext.toLowerCase();
  return DATA.filter(x => (!activePersona || activePersona === x.persona) &&
    (!q || [x.question, x.answer, topicOf(x), headingOf(x)].some(s => (s || "").toLowerCase().includes(q))));
}
function filteredRows(rows = searchRows()) {
  return activeTopic === null ? rows : rows.filter(x => topicOf(x) === activeTopic);
}
function renderTopics(rows) {
  const counts = new Map();
  if (activePersona) {
    for (const x of rows) counts.set(topicOf(x), (counts.get(topicOf(x)) || 0) + 1);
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
  const sections = new Map();
  for (const x of rows) {
    const key = JSON.stringify([x.persona, topicOf(x), headingOf(x)]);
    if (!sections.has(key)) sections.set(key, []);
    sections.get(key).push(x);
  }
  // Keep whole headings together, including ones spanning the page boundary.
  let html = "", visible = 0;
  for (const items of sections.values()) {
    if (visible >= shown) break;
    html += `<section class="gsec"><h3 class="gh">${esc(headingOf(items[0]))}<small>${items.length}${isJapanese ? "問" : ""}</small></h3>${items.map(card).join("")}</section>`;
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
