# HugMap FAQ 計測仕様

## 目的

FAQのPVだけでなく、利用者が必要な回答を見つけ、読み、HugMapアプリへの次の行動につながったかを確認する。

検索内容は発達・健康に関するセンシティブ情報になり得るため、入力された検索語そのものは送信しない。氏名、メールアドレス、子どもの情報などの個人情報もイベントパラメータに含めない。

## 日英のWeb計測

本番の https://withuai.com/ で「同意する」を選んだ後だけ、共通スクリプト
`assets/js/hugmap-analytics.js` が既存のGA4ウェブストリーム `G-K4L57BBLM7` を読み込む。
選択は同じブラウザの日英ページで共通。ページ末尾のCookie設定から変更できる。
計測するのは日英トップ、共通ヘッダーのあるページと日英FAQ一覧。FAQ個別記事や絵本本文、認証ページは対象外。フォーム、写真、URLのハッシュ、検索語はカスタムイベントに含めない。
広告リンクは utm_source, utm_medium, utm_campaign, utm_content, utm_id に施策名や媒体名だけを設定する。

- GA4でホスト名を withuai.com に絞り、ページとスクリーンで閲覧数、イベントで `app_store_click` を見る。人数はユーザー数、延べクリック数はイベント数を使う。
- `site_language` は ja または en。ボタンの `placement` は header, download, trial_hero, trial_join。ページ内移動やテスト版リンク、FAQ内の `app_cta_click` は含めない。
- App Store Connect の「獲得 → キャンペーン」で `withuai_web` の初回ダウンロードを確認する。Webのボタン、QR、Safariバナーは共通。QRとバナーはGA4のクリックに含まれず、同意範囲も異なるため、両者を一対一で照合できない。
- Appleの集計条件は https://developer.apple.com/help/app-store-connect-analytics/acquisition/campaign-links/ を参照。
- Search Console の https://withuai.com/ で検索パフォーマンスを開き、ページで /en/ を含むURLを絞り込む。英語FAQ一覧は /hugmap_faq_public_v1_en.html 。

## 日本語FAQのイベント

| イベント | 発火条件 | 主なパラメータ |
|---|---|---|
| `faq_open` | 閉じている回答を開く | `faq_code`, `persona`, `category_l1`, `category_l2`, `category_l3` |
| `persona_select` | 先生・分野タイルを選択／解除 | `persona`, `result_count` |
| `faq_search` | 検索入力後700ms経過 | `query_length`, `result_count`, `persona` |
| `search_no_results` | 検索結果が0件 | `query_length`, `persona` |
| `app_cta_click` | アプリCTAをクリック | `placement`, `faq_code`, `persona` |
| `source_link_click` | 回答の出典リンクをクリック | `faq_code`, `persona`, `source_domain` |
| `load_more` | 「もっと見る」をクリック | `visible_count`, `total_count` |
| `faq_feedback` | 「役に立った／立たなかった」 | `faq_code`, `persona`, `helpful` |
| `faq_recommendation` | 任意のおすすめ検索を実行 | `result_count` |
| `faq_pocket_add` | FAQをWebポーチへ保存 | `faq_code` |
| `faq_pocket_remove` | FAQをWebポーチから削除 | `faq_code` |
| `faq_pocket_open` | WebポーチからFAQを再表示 | `faq_code` |
| `scroll_depth` | 50%／90%へ初めて到達 | `percent` |

`faq_search` と `search_no_results` には検索語を含めない。おすすめ検索で選んだ年齢、気になる場面、診断・特性も送信しない。`source_domain` はリンク先ドメインのみとし、完全なURLは送らない。

## GA4側の設定

GA4の「カスタム定義」で、分析に使う次のイベントパラメータをイベントスコープのカスタムディメンションとして登録する。

- `faq_code`
- `persona`
- `category_l1`
- `category_l2`
- `category_l3`
- `placement`
- `helpful`
- `percent`

`app_cta_click` は主要イベント（キーイベント）の候補とする。`faq_open` は件数が多くなるため、通常イベントのまま利用する。
