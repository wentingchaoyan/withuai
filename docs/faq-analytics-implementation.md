# HugMap FAQ 計測仕様

## 目的

FAQのPVだけでなく、利用者が必要な回答を見つけ、読み、HugMapアプリへの次の行動につながったかを確認する。

検索内容は発達・健康に関するセンシティブ情報になり得るため、入力された検索語そのものは送信しない。氏名、メールアドレス、子どもの情報などの個人情報もイベントパラメータに含めない。

## 日英のWeb計測

本番の https://withuai.com/ で「同意する」を選んだ後だけ、共通スクリプト
`assets/js/hugmap-analytics.js` が既存のGA4ウェブストリーム `G-K4L57BBLM7` を読み込む。
選択は同じブラウザの日英ページで共通。ページ末尾のCookie設定から変更できる。
計測するのは日英トップ、共通ヘッダーのあるページと日英FAQ一覧、旧日本語一覧、日英FAQ個別記事。転送専用の旧URLは転送先だけで計測する。絵本本文、認証ページは対象外。フォーム、写真、URLのハッシュ、検索語はカスタムイベントに含めない。
広告リンクは utm_source, utm_medium, utm_campaign, utm_content, utm_id に施策名や媒体名だけを設定する。

- GA4でホスト名を withuai.com に絞り、ページとスクリーンで閲覧数、イベントで `app_store_click` を見る。人数はユーザー数、延べクリック数はイベント数を使う。
- `site_language` は ja または en。ボタンの `placement` は header, download, trial_hero, trial_join。ページ内移動やテスト版リンク、FAQ内の `app_cta_click` は含めない。
- App Store Connect の「獲得 → キャンペーン」で下記の流入元ごとに初回ダウンロードを確認する。Webのボタン、QR、Safariバナー用メタタグは共通。QRとバナーはGA4のクリックに含まれず、同意範囲も異なるため、両者を一対一で照合できない。
- Appleの集計条件は https://developer.apple.com/help/app-store-connect-analytics/acquisition/campaign-links/ を参照。
- Search Console の https://withuai.com/ で検索パフォーマンスを開き、ページで /en/ を含むURLを絞り込む。英語FAQ一覧は /hugmap_faq_public_v1_en.html 。

## TikTokプロフィールからの流入

| プロフィール | 設定するURL | App Store Connect のキャンペーン |
|---|---|---|
| @withu_hugmap | `https://withuai.com/?utm_source=tiktok&utm_medium=social&utm_campaign=profile_ja` | `tiktok_profile_ja` |
| @hugmap_withu_en | `https://withuai.com/en/?utm_source=tiktok&utm_medium=social&utm_campaign=profile_en` | `tiktok_profile_en` |

GA4「トラフィック獲得」でセッションの参照元 / メディアを `tiktok / social` に絞り、セッションのキャンペーン別にセッション数と `app_store_click` を確認する。
同意後にサイト内で言語を切り替えた場合も、元のプロフィールの識別子を引き継ぐ。リンクを共有する複数の投稿は区別できない。
FAQを経由しない場合は上記の固定値を使う。未定義のTikTokキャンペーンは `withuai_web` とする。

## 2027年冬のサイト流入

日英ともに、広告のリンク先はそれぞれ https://withuai.com/ と https://withuai.com/en/ 。
Instagram限定の広告の「URLパラメータ」欄には次を使う。広告名や個人情報は入れない。

```text
utm_source=instagram&utm_medium=paid_social&utm_campaign=hugmap_2027winter&utm_id={{campaign.id}}&utm_content={{ad.id}}
```

| 用途 | utm_source | utm_medium | Apple ct |
|---|---|---|---|
| Instagram広告 | instagram | paid_social | ig_paid_2027winter |
| Instagram通常投稿 | instagram | social | ig_organic |
| イベント | event | qr | local_event |
| 支援者からの紹介 | partner | referral | partner_referral |
| その他、タグなし | | | withuai_web |

FAQを経由しない場合は固定のctを渡す。有料Instagramは期間中、広告や言語にかかわらず同一ct。
次期施策で分ける場合は `store-campaign.js` と同名のQR画像を一緒に変更する。
同意後はサイト内の同一タブのページ遷移時に30分間引き継ぎ、外部・直接の再訪、新しいUTM、拒否で更新または解除する。
同意前は現在のURLのUTMだけでリンクを決定し、GA4は読み込まない。

日英トップでバディ、成長コレクション、サポートブックの各見出しが50%以上、連続1秒表示されたら、
それぞれ `buddy_view`, `collection_view`, `supportbook_view` を1ページにつき各1回送る。
`buddy_select` は表示中と異なるバディボタンを選んだときだけ送る。どのバディかは送らない。

GA4の探索では行を「セッションの手動広告コンテンツ」と「Web site language」、列を上記4イベントと
`page_view` と `app_store_click`、値をセッション数にする。参照元とメディアでInstagram広告を選ぶ。
閲覧セッションのうち各イベントが発生した数を比較する。同一セッションで言語を切り替えると両言語の行に含まれる。
広告単位の初回ダウンロード数に按分しない。

## 質問別の流入とダウンロード（2026年12月27日以降）

- GA4の探索は行「コンテンツ グループ」(content_group)、列「イベント名」、値「セッション」。グループの先頭が `faq_` のものに絞り、イベント名は `^(faq_open|faq_pocket_open|app_cta_click|app_store_click)$`。検索やSNS別に見る場合は「セッションの参照元 / メディア」を追加する。コンテンツ グループは標準項目なのでカスタム定義は不要。
- 詳細を開くか一覧で回答を展開すると `faq_open`、日本語ポーチから再表示すると `faq_pocket_open`、アプリ案内は `app_cta_click`、実際にAppleへ進むリンクは `app_store_click`。詳細のタイトルには質問文の代わりに公開IDを設定。GA4が記録するのはWeb上の行動で、インストール完了ではない。
- 同意があるタブ内の最後に開いた質問を30分間引き継ぐ。複数回答が開いているときは押した回答内の案内を優先。質問のない共通案内は直前の質問に紐付く。新しい外部訪問・新規UTM・拒否で解除。URLの任意のfaq値や検索入力は使わない。言語は質問を開いた言語。保存不可のブラウザではページをまたげない。
- 例は `FAQ-W144` → `faq_ja_w144` / `faq_en_w144`。IDのFAQ-を除き英小文字にし、ハイフンは下線にする。Appleのctはこの値に、既知の流入だけ末尾に `_ttja` / `_tten`（TikTok日英）、`_ig`（Instagram通常）、`_igw27`（同冬広告）、`_event`、`_partner` を追加。従来の流入別集計には該当の末尾も含める。質問別集計は同じ質問の各キャンペーンを確認し、非表示分を0とみなさない。FAQを経由しなければ従来のctのまま。
- App Store Connect のキャンペーンで上記ctの初回ダウンロードを確認。リンク利用後24時間以内の初回ダウンロードが対象で、複数リンクは直近のものに帰属。5人以上の初回ダウンロード、開始後24時間以上、指定期間の指標ごとの閾値5が必要。GA4と個人単位では照合しない。
- ストアボタン、Safari用メタタグ、端末内で生成するQRに同じctを設定。QRの読み込み失敗時は既存の媒体別QRに戻る。Androidのテスト参加は対象外。
- 再生成後はリポジトリ直下で jsdom を利用できる状態で `node scripts/test-faq-attribution.cjs` を実行。外部にイベントを送らずに検証する。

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
