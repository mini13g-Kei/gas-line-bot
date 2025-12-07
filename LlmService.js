// ====================================================================
// LlmService.gs (Gemini 2.5 Flash + JSON整形 安定版)
// ====================================================================

const LlmService = {

  // ----------------------------
  // Goal判定
  // ----------------------------
  detectGoal(text) {
    const prompt = `
あなたは分類器です。
以下のテキストは保育園のお便り（Goal1）とレシート（Goal2）のどちらですか？

Goal1 = 行事・提出物などの予定
Goal2 = 金額・日付が主体の支出

必ず "goal1" または "goal2" のどちらかのみ返してください。

テキスト:
${text}
`;

    const res = this.callGemini(prompt).trim().toLowerCase();

    if (res.includes("goal1") || res.includes("1")) return "goal1";
    if (res.includes("goal2") || res.includes("2")) return "goal2";

    return "unknown";
  },


  // ----------------------------
  // Goal別 データ抽出
  // ----------------------------
  extractGoalData(ocrText, goal) {

    let prompt = "";

    // -------------------------------------------
    // Goal1（カレンダー）
    // -------------------------------------------
    if (goal === "goal1") {
      prompt = `
次のOCRテキストから保育園イベント情報を抽出してください。

必ず以下の形式の JSON を返します（説明文・コードブロック禁止）：

{
  "target": "calendar",
  "events": [
    {
      "title": "タイトル",
      "date": "YYYY-MM-DD",
      "time": "HH:MM" または null,
      "type": "event" または "deadline",
      "notes": "概要メモ"
    }
  ]
}

【重要ルール】

■ 複数の候補日・複数の日時が含まれている場合：
　→ 候補日は予定として登録しない  
　→ 返信期限・提出期限などの「アクション」だけを抽出して 1 件返す

■ 返信期限がある場合：
　→ type: "deadline"

■ 時刻は HH:MM 形式に変換（9時→09:00、午後3時→15:00）

■ 年が無い場合は "MM-DD" でもよい（後で補正します）

テキスト:
${ocrText}
`;
    }


    // -------------------------------------------
    // Goal2（家計簿）
    // -------------------------------------------
    if (goal === "goal2") {
  prompt = `
以下のOCRテキストを解析して、家計簿情報を抽出してください。
結果は JSON のみ返してください（コードブロック禁止）。

【絶対ルール：店名抽出】
・「店名」は「店舗の名称」を返してください。
・「住所」「◯◯店」「◯◯市」「◯◯県」などの地名情報は店名に含めない。
・「◯◯店」と書かれている場合でも、メーカー名やブランド名が上にある場合はそちらを優先。
   例：  
      レシート上部に「バースデイ」  
      途中に「春日井店」 → 店名は「バースデイ」
・英語表記（Birthday）などがある場合は日本語表記を優先。

【抽出項目】
{
  "target": "kakeibo",
  "data": {
    "date": "YYYY-MM-DD",    ← レシートの購入日
    "store": "店名",         ← ブランド名/店名のみ。所在地は含めない。
    "totalAmount": 1234,     ← 支払金額（数字のみ）
    "category": "分類名"     ← 以下のカテゴリから最適なものを選択
  }
}

【カテゴリ一覧】
家賃
医療費
電気ガス
水道
ガソリン（灯油含）
ETC
通信費
保育料
食費
外食
日用品
ドラッグストア
コンビニ
お出かけ
衣服
雑費

【注意点】
・金額は合計金額（クレジット支払なら最終支払額）を使用。
・日にちが複数書かれている場合は「購入日」を使う。
・日付に年がない場合は「直近の未来の日付に補正」するため、MM/DD形式で返してよい。

テキスト:
${ocrText}
`;
}



    // Gemini呼び出し
    const raw = this.callGemini(prompt);

    // JSON整形
    const cleaned = this.cleanJSON(raw);

    return JSON.parse(cleaned);
  },



  // ----------------------------
  // JSON整形：``` や周囲の余計な文字を除去
  // ----------------------------
  cleanJSON(text) {
    return text
      .replace(/```json/gi, "")
      .replace(/```/g, "")
      .replace(/^[^{]*/, "")   // JSON前のゴミ除去
      .replace(/[^}]*$/, "")   // JSON後のゴミ除去
      .trim();
  },


  // ----------------------------
  // Gemini 2.5 Flash 呼び出し
  // ----------------------------
  callGemini(prompt) {

    const url =
      `https://generativelanguage.googleapis.com/v1/models/gemini-2.5-flash:generateContent?key=${Config.GEMINI_API_KEY}`;

    const payload = {
      contents: [{ parts: [{ text: prompt }] }],
    };

    const response = UrlFetchApp.fetch(url, {
      method: "post",
      contentType: "application/json",
      payload: JSON.stringify(payload),
      muteHttpExceptions: true
    });

    const data = JSON.parse(response.getContentText());

    return data.candidates?.[0]?.content?.parts?.[0]?.text || "{}";
  }

};
