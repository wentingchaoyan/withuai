# HugMap homepages

## Routes and maintenance

- `/` (`index.html`) is the Japanese service-led homepage.
- `/en/` (`en/index.html`) is the equivalent English homepage.
- `/services.html` and `/en/services.html` redirect to the corresponding homepages. JavaScript preserves query parameters and fragments; a meta refresh and a visible link provide a fallback.
- Story, News and Contact remain separate pages. Their logo and Services links return to the homepage in the same language.
- Edit both HTML files when changing homepage copy or links. The homepage uses the same navigation and header layout as Story, News and Contact. The selection count stays with the pictures in the collection. Update their canonical/hreflang metadata and `sitemap.xml` if routes change.
- Shared homepage presentation and progressive enhancement are in `assets/css/home.css` and `assets/js/home.js`. No build step is required; existing GitHub Pages deployment remains unchanged.

## Content and images

- The first screen introduces the service from a parent’s perspective. Four questions link to the buddy, collection, play and Support Book sections. The closing message leads to the app links.
- Consultations live in the four `data-chat` blocks in each HTML page. Source FAQ identifiers are in the comments above them. Use `?buddy=lumi#buddy` to preview LUMI with the solo heart pose. The home and preschool example is fictional.
- Each page contains its localized topics, nine pictures, example notes and button labels in `#guide-data`. The initial collection is sitting. The initial consultation and note use Mimo. Selecting a buddy also changes the activity unless the buddy is LUMI, who has a dedicated shared note.
- The heart selection lives in memory. Refreshing or changing language clears it. The Support Book previews the last three selections and uses the most recent example for its text. Opening LUMI’s example preserves the selection.
- The two languages share files under `assets/images/home/guide/`. The existing app screenshots open together from the download section. The two featured parent quotes are followed by a disclosure for the remaining testimonials. Additional features are under `#more-features` in the FAQ.
- Both homepages link directly to the HugMap App Store listing. The Android shortcut and QR codes open the instructions at `#android` for Google Group membership, Play opt-in, then installation. The fixed shortcut follows the device when recognized. Keep the two platform links usable without JavaScript.
- The Android group is attached to the closed track named HugMap Germany Pilot. As of 2026-12-19 all 178 Google Play country and region entries are targeted. Keep the group and opt-in instructions for this closed test.
- Desktop QR codes in `assets/images/app/qr-*.svg` encode the App Store URL and the two localized production URLs ending in `#android`. Check the decoded values if the links change. Keep legacy `#buddy-access`, `#public-app` and `#wv-start` anchors working.
- FAQ, legal pages and existing app authentication routes remain in place.

## Local verification

Run `python3 -m http.server 8765 --bind 127.0.0.1` from the repository, then open `/` and `/en/`.

Check at desktop, tablet and mobile widths, including 320px:
- navigation and Japanese/English switching;
- native menu and disclosure controls, including keyboard operation;
- buddy selection, the three picture books and LUMI’s example in both languages;
- heart selection, play and Support Book previews, and the Android QR destination;
- old Services redirects with a query and `#more-features`;
- all images and local links;
- no horizontal overflow, including English copy;
- white background with OS dark mode enabled.

## Picture books

- The homepages introduce Mimo, Luke, Gen and LUMI before the collection. Mimo, Luke and Gen link to the corresponding picture book. “Story” remains the company story; “絵本” / “Picture books” leads to `/stories/` / `/en/stories/`.
- The Japanese shelf links to `/stories/hello-{mimo,luke,gen}/`; the English shelf and homepage link to `/en/stories/hello-{mimo,luke,gen}/`. English editions translate narration, bubbles, afterwords, alt text and controls, and provide a Japanese reading link.
- Book sources remain in the sibling `hugmap-stories` repository. `stories/source-manifest.json` records the imported revision. Only rendered HTML, CSS, JS and referenced illustrations are published here; production prompts and discarded artwork are excluded.
- Published illustrations are WebP conversions at quality 90, with original dimensions and composition. After importing future source updates, preserve the local shelf/home links and canonical URLs; Mimo’s original link to `mouikkai` is replaced with Luke because that book is not hosted here.
- Entry styling lives in `assets/css/storybooks.css`. English editions reuse the Japanese artwork and book CSS; `en/stories/intro-english.css` adjusts English typography and `intro-story.js` localizes controls. Mimo’s small base stylesheet lives in `stories/base.css`.
- `assets/images/home/gen.webp` is a quality-90 WebP copy of the existing approved `assets/images/persona/usagi.png`.

- Keep the three self-introduction books as evergreen destination pages. Everyday episodes and play ideas can be adapted for social posts; the homepage does not need a continuously growing episode feed. Update the books when character settings or content change, rather than duplicating each social post on the site.

- Homepage `team.webp` now uses the Mimo reference update (built-in imagegen): retain the seated group composition, match the approved seated Mimo (`exec-4bc04379-c849-4c90-bb41-ba4f1777bcb9.png`) with a smooth broad head, no cheek protrusion, and brown feet, with body `#FED304`, shirt `#F4F1F0`, collar/mark `#FF511B`. The generated group is exported on white as 700×466 WebP; image generation can introduce small line changes in the other characters.

- Group line-weight refinement (built-in imagegen): use seated Mimo’s thin warm-brown contour as the reference for all characters, including the pocket mascot. Preserve head shapes, poses and composition; reduce heavy outer borders and inner strokes, retaining solid pupils.

- Pocket outline refinement (built-in imagegen): change only the pocket mascot’s outer and handle strokes toward warm reddish brown `#B64D25`, retaining fine lines, orange fill and white facial features.

## English-language family pilot landing page (historical setup)

- `/en/try-hugmap/` is a focused English-language page for parents of preschool children, with no Germany residency requirement. German translation is deferred.
- Uses existing canonical artwork and screenshots; no copied assets or invented testimonials.
- English buddy story afterwords link to the pilot page.
- `family-pilot.css` and `family-pilot.js` are isolated from the main homepage.
- The form now collects email, device, child age and optional interests (multiple selections), with required consent for trial follow-up (no marketing opt-in).
- Uses a direct link to the official Google Form; the embedded form has been removed to keep the LP focused. No custom POST endpoint, local storage, or simulated success message. Google handles validation and the received confirmation; the LP does not infer submission from iframe load.
- Owner: `admin@withuai.com`. Form editor: https://docs.google.com/forms/d/1zBb2S4CmdaHZsQSaKoZFuA7F9x9NQoGTp1CUo4Tz1-w/edit
- Respondent form: https://docs.google.com/forms/d/e/1FAIpQLSfZWrNlx3L-2yHphMtoVzj9O7GYlbsu5bLE8ygA-bFizg3-FQ/viewform?hl=en
- Private linked response spreadsheet: https://docs.google.com/spreadsheets/d/1qCYQzQYn16eS-z0hKdkWo1xPnd3Xo-jiS2K0hvXvNSI/edit
- Email uses a required short-answer field with email validation. Device, child age and trial-contact consent are required; interests are optional. Google login is not required, response summaries are not shared, and marketing consent is not bundled with trial follow-up.
- Form is published and the sheet is linked, but this LP is still local until deployed. No real or synthetic requests were submitted during setup. Verify a controlled test response in the sheet before external recruitment.
- Follow-up remains manual: review responses, confirm trial language/device/conditions, then arrange app access separately. No automatic invitation emails or app entitlements are created. Track invited/started separately; count actual non-test unique requests, not clicks.
- No analytics are connected yet. A button click must not be counted as a completed registration.
- `noindex,follow` is intentional during review. No sitemap entry during review. The Japanese homepage links to the Japanese form; the English homepage links to the pilot LP, which links to the English form.
- Before distribution: verify app availability in participants’ countries, devices/languages, pricing/timing, enquiry handling and privacy information; translate the approved copy into German.

- Chat demo uses the two supplied Consult/Luke screenshots in `assets/images/pilot/`. Review status is explicitly scoped to the shown answer. Screens are unmodified; the Consult example contains the supplied profile name/avatar. Review those before public distribution.

- Pilot examples: the hero uses the park group artwork. How it works shows one illustrated example per buddy (Mimo: a choice of book/ball; Luke: thicker spoon handle; Gen: rolling a ball). Existing story assets are referenced directly, without duplicate image files. Actual consultation screenshots remain below.

- LP visual cleanup: unboxed illustrated examples and buddy profiles; no decorative arrows or repeated mid-page trial links. Trial entry points are the hero and the closing section. Screenshot enlargement and book links remain functional. Removed the unused screenshot-switcher script include.

## Park group artwork — 2026-10-27

- Japanese and English homepage heroes and Open Graph images use `assets/images/home/team-park.webp`. The English trial LP hero uses the same asset.
- Source: approved chat artwork `exec-02d1c480-f1bf-481e-a618-568daf3f7d3a.png`: Mimo on a park bench, Luke blowing bubbles, LUMI watching, and Gen holding a yellow ball, with sparse grass. Exported as 1536×1024 WebP.
- The previous `team.webp` remains available. LP artwork uses responsive width and intrinsic height to preserve the full composition on mobile.

## Japanese early-access form (historical) — 2026-10-28

- Editor: https://docs.google.com/forms/d/1jmquuM19WS68cNR_Nte_a7jwysvyNNNMOu0Tat7I6UA/edit
- Respondent: https://docs.google.com/forms/d/e/1FAIpQLSdENyPs5MUOpU_b3fl_a73ss76PDeeH_n2lgcozPALKYtyI9Q/viewform?hl=ja
- Copied from the English form; Japanese questions/options/consent and confirmation message. Published for anyone with the link; respondent sign-in is not required. Response summaries remain private.
- Required: email, device, child age, contact consent. Interests are optional checkboxes. No diagnosis or preferred-language question.
- Japanese homepage uses the Japanese form; English LP retains its original English form.
- Country analytics are not enabled on these landing pages. Existing FAQ GA4 configuration can be considered separately, with the appropriate privacy notice/consent setup. Aggregate estimated country, page views and application-link clicks separately from actual form responses; never send email or form answers to analytics. IP-derived country is not verified residence.

## Homepage hierarchy and early access (historical) — 2026-10-28

- Japanese and English homepages prioritize early access, with the released App Store app retained as a secondary option. Header and footer navigation omit the picture-book index; buddy cards retain individual story links.
- Six secondary functions appear as short list items (two columns on desktop, one on mobile). Repeated founder and feature explanations are consolidated.
- The trial LP combines buddy introductions with play examples. The answer screenshot is prominent; the buddy chooser is expandable. The final Google Form action includes email/install guidance without a redundant “Before you join” block.
- English Mimo, Luke and Gen afterwords link directly to the English Google Form and describe invite-only iOS/Android access without restricting applicants to Germany.
- Shared favicon uses the supplied orange pocket mark, white facial features and opening, and a transparent exterior. The original PNG is embedded in the SVG to preserve the artwork.

## Shared site navigation — 2026-12-19

- The Japanese and English home, story, contact, news index and detail, picture book index and English trial page all use `#brand-header`. The book readers keep their reading controls.
- Use one `<with-u-header page="…"></with-u-header>` inside `#brand-header`. Load `assets/js/site-chrome.js` synchronously in the head. The component generates both menus from one link list before first paint. Language links preserve the corresponding page and news article ID. The English-only trial page links to the Japanese home.
- Keep the logo, navigation spacing, language link, orange download button, mobile menu and scroll shadow in `assets/css/site-chrome.css`. The current page uses an orange underline. Keep the header on system fonts to prevent movement when web fonts load.
- `assets/js/site-chrome.js` handles the menu and shortcuts. Without JavaScript the shortcut links to the matching home page at `#wv-start`. On Android it targets `#android`. On iPhone and iPad it opens the App Store.
