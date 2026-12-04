"""Render the bilingual news indexes from their shared article data."""
import json
import re
from html import escape
from pathlib import Path
ROOT = Path(__file__).resolve().parents[1]
articles = json.loads((ROOT / 'assets/data/news.json').read_text())['articles']
months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
for lang, file in [('ja', 'news/index.html'), ('en', 'en/news/index.html')]:
    cards = []
    for a in articles:
        c = a[lang]
        parts = a['date'].split('-')
        date = parts[0] + ('年' if lang == 'ja' else '')
        if len(parts) > 1:
            date = f'{parts[0]}年{int(parts[1])}月' if lang == 'ja' else f'{months[int(parts[1])-1]} {parts[0]}'
        image = ''
        if a.get('image'):
            caption = a.get('imageCaption', {}).get(lang)
            caption_html = f'<figcaption>{escape(caption)}</figcaption>' if caption else ''
            image = f'<figure class="news-photo"><img src="{escape(a["image"])}" alt="{escape(c["title"])}" width="{a.get("imageWidth", 1200)}" height="{a.get("imageHeight", 900)}" loading="lazy">{caption_html}</figure>'
        gallery = ''
        if a.get('photos'):
            figures = ''.join(f'<figure class="news-photo"><img src="{escape(photo["src"])}" alt="{escape(photo["caption"][lang])}" width="{photo["width"]}" height="{photo["height"]}" loading="lazy"><figcaption>{escape(photo["caption"][lang])}</figcaption></figure>' for photo in a['photos'])
            gallery = f'<div class="news-gallery">{figures}</div>'
        card_class = 'news-card news-card-gallery' if gallery else 'news-card'
        category = a.get('category', {}).get(lang, '採択実績' if lang == 'ja' else 'Programme selection')
        links = ''.join(f'<li><a href="{escape(l["url"])}" target="_blank" rel="noopener noreferrer">{escape(l[lang])}<span aria-hidden="true"> ↗</span></a></li>' for l in a.get('links', []))
        cards.append(f'''<article class="{card_class}" id="{escape(a['id'])}">
                    {image}<div class="news-content"><div class="news-meta"><time datetime="{a['date']}">{date}</time><span class="news-category">{category}</span></div>
                    <h2>{escape(c['title'])}</h2><p>{escape(c['summary'])}</p>
                    {f'<ul class="news-sources">{links}</ul>' if links else ''}</div>{gallery}</article>''')
    path = ROOT / file
    html = path.read_text()
    html = re.sub(r'(<div class="news-grid">).*?(\n                </div>\n            </div>\n        </section>)', lambda m:m[1]+'\n                    '+'\n\n                    '.join(cards)+m[2], html, flags=re.S)
    prefix = '../' if lang == 'ja' else '../../'
    if 'assets/css/news.css' not in html:
        html = html.replace('</head>', f'<link rel="stylesheet" href="{prefix}assets/css/news.css?v=20261204">\n</head>')
    subtitle = '採択実績と、国内外での活動をお届けします。' if lang == 'ja' else 'Programme selections and updates from our work in Japan and abroad.'
    if 'class="news-intro"' not in html:
        html = re.sub(r'(<h1>.*?</h1>)', r'\1\n                <p class="news-intro">'+subtitle+'</p>', html, count=1)
    path.write_text(html)
