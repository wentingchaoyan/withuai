-- Add the three approved speech FAQs in Japanese and English.
-- Apply to the canonical FAQ database before the next database-backed site build.
-- Existing FAQs, supervision status and unrelated records are not changed.
BEGIN;
SET LOCAL lock_timeout = '5s';
DO $$ BEGIN
  IF (SELECT count(*) FROM public.faq WHERE faq_code='FAQ-L003'
      AND language_code IN ('ja','en') AND is_deleted_flag=false
      AND faq_category_id IS NOT NULL) <> 2 THEN
    RAISE EXCEPTION 'Expected Japanese and English FAQ-L003 category templates';
  END IF;
END $$;
WITH additions AS (
 SELECT * FROM jsonb_to_recordset($speech_faq$[
  {
    "faq_code": "FAQ-L005",
    "persona": "st",
    "question": "発音の間違いには、どんな種類がありますか？",
    "answer": "例えば「さかな」が「たかな」「しゃかな」になるように別の音に変わる場合、子音が抜けて「あかな」になる場合、文字では表しにくい音に歪む場合があります。同じ聞こえ方でも背景は異なり、音だけで原因は決まりません。年齢や使っている言語、会話の伝わりやすさも合わせて見ます。気になる言葉と実際の聞こえ方を記録しておくと、相談時に役立ちます。",
    "is_supervised": false,
    "origin": "Speech FAQ additions 2026-12-14",
    "source_urls": [
      "https://www.asha.org/practice-portal/clinical-topics/articulation-and-phonology/",
      "https://www.nise.go.jp/wp-content/uploads/2025/09/g-10.pdf"
    ],
    "category_l1": "発達・学び",
    "category_l2": "ことば・コミュニケーション",
    "category_l3": "発音・滑舌・声",
    "language_code": "ja"
  },
  {
    "faq_code": "FAQ-L006",
    "persona": "st",
    "question": "発音の難しさは、舌の動きと聞こえのどちらが原因ですか？",
    "answer": "発音の誤りだけでは判断できません。「音が聞こえる」「音の違いが分かる」「口や舌を動かして音を作れる」「言葉の中で使える」は、それぞれ確認が必要です。一音なら言えても、会話では難しいこともあります。言語聴覚士などが聞き分けや発音中の動きを評価し、聴力も確認します。複数の要因が重なることもあり、家庭で二つに仕分ける必要はありません。",
    "is_supervised": false,
    "origin": "Speech FAQ additions 2026-12-14",
    "source_urls": [
      "https://www.asha.org/practice-portal/clinical-topics/articulation-and-phonology/"
    ],
    "category_l1": "発達・学び",
    "category_l2": "ことば・コミュニケーション",
    "category_l3": "発音・滑舌・声",
    "language_code": "ja"
  },
  {
    "faq_code": "FAQ-L007",
    "persona": "st",
    "question": "発音するとき、舌が盛り上がったり、口が片側に寄ったりするのが気になります。",
    "answer": "舌の盛り上がり、舌や顎の左右へのずれ、舌が歯の間に出るなどの特徴が見られることがあります。ただし、見た目だけで発音の問題や原因は決まりません。専門家は、どの音で起こるか、音の歪みや息の流れを合わせて確認します。気になる場合は、普段話しているときの様子を相談時に伝えましょう。形を整えるための練習が必要かどうかも、評価して判断します。",
    "is_supervised": false,
    "origin": "Speech FAQ additions 2026-12-14",
    "source_urls": [
      "https://www.asha.org/practice-portal/clinical-topics/articulation-and-phonology/",
      "https://www.jstage.jst.go.jp/article/jjlp1960/39/1/39_1_9/_article/-char/ja/"
    ],
    "category_l1": "発達・学び",
    "category_l2": "ことば・コミュニケーション",
    "category_l3": "発音・滑舌・声",
    "language_code": "ja"
  },
  {
    "faq_code": "FAQ-L005",
    "persona": "st",
    "question": "What kinds of speech sound errors might I notice?",
    "answer": "A child may replace one sound with another, leave a sound out, or produce a distorted sound that is hard to write down. In English, examples include saying “wabbit” for “rabbit” or “poon” for “spoon.” An example alone does not identify the cause or show whether support is needed. Age, language, dialect, and how easily others understand the child all matter. Noting examples can help when seeking advice.",
    "is_supervised": false,
    "origin": "Speech FAQ additions 2026-12-14",
    "source_urls": [
      "https://www.asha.org/practice-portal/clinical-topics/articulation-and-phonology/",
      "https://www.nise.go.jp/wp-content/uploads/2025/09/g-10.pdf"
    ],
    "category_l1": "Development & Learning",
    "category_l2": "Speech & Communication",
    "category_l3": "Pronunciation, Articulation & Voice",
    "language_code": "en"
  },
  {
    "faq_code": "FAQ-L006",
    "persona": "st",
    "question": "Is my child’s speech difficulty related to hearing or mouth movements?",
    "answer": "Speech errors alone cannot tell us. Hearing sounds, telling sounds apart, making them, and using them in words are different abilities. A child may say a sound on its own but find it difficult in conversation. A speech-language pathologist assesses speech perception and production, and hearing is checked as part of the assessment process. More than one factor may contribute; families do not need to identify the cause themselves.",
    "is_supervised": false,
    "origin": "Speech FAQ additions 2026-12-14",
    "source_urls": [
      "https://www.asha.org/practice-portal/clinical-topics/articulation-and-phonology/"
    ],
    "category_l1": "Development & Learning",
    "category_l2": "Speech & Communication",
    "category_l3": "Pronunciation, Articulation & Voice",
    "language_code": "en"
  },
  {
    "faq_code": "FAQ-L007",
    "persona": "st",
    "question": "My child’s tongue bunches up or their jaw shifts to one side when speaking. Should I be concerned?",
    "answer": "Some children’s tongues bunch up or move between their teeth, or their jaws shift to one side during speech. Appearance alone does not establish a speech problem or its cause. A clinician considers which sounds are affected, how they sound, and where the air flows. Mention what you notice during everyday talking at an assessment. Whether any practice is needed should depend on that assessment.",
    "is_supervised": false,
    "origin": "Speech FAQ additions 2026-12-14",
    "source_urls": [
      "https://www.asha.org/practice-portal/clinical-topics/articulation-and-phonology/",
      "https://www.jstage.jst.go.jp/article/jjlp1960/39/1/39_1_9/_article/-char/ja/"
    ],
    "category_l1": "Development & Learning",
    "category_l2": "Speech & Communication",
    "category_l3": "Pronunciation, Articulation & Voice",
    "language_code": "en"
  }
]$speech_faq$::jsonb)
 AS r(faq_code text, language_code text, question text, answer text,
      category_l1 text, category_l2 text, category_l3 text, origin text, source_urls text[])
)
INSERT INTO public.faq (
 id, faq_code, language_code, persona, audience, domain, faq_type, life_stages,
 origin, is_supervised, region_scope, language_scope, condition_scope,
 category_l1, category_l2, category_l3, faq_category_id, question, answer,
 translation_status, source_urls, category_stage_id, is_deleted_flag, created_at, updated_at
)
SELECT gen_random_uuid(), r.faq_code, r.language_code, t.persona, t.audience,
 t.domain, t.faq_type, t.life_stages, r.origin, false, t.region_scope,
 t.language_scope, t.condition_scope, r.category_l1, r.category_l2, r.category_l3,
 t.faq_category_id, r.question, r.answer, 'reviewed_pending_resupervision',
 r.source_urls, NULL, false, now(), now()
FROM additions r
JOIN public.faq t ON t.faq_code='FAQ-L003' AND t.language_code=r.language_code
 AND t.is_deleted_flag=false;
DO $$ BEGIN
 IF (SELECT count(*) FROM public.faq WHERE faq_code IN ('FAQ-L005','FAQ-L006','FAQ-L007') AND language_code IN ('ja','en') AND is_deleted_flag=false AND is_supervised=false) <> 6 THEN
  RAISE EXCEPTION 'Expected six active, unreviewed speech FAQ rows';
 END IF;
END $$;
COMMIT;
