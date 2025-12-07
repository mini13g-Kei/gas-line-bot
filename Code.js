// ================================================================
// Code.gs（メインエントリーポイント・通知ON/OFF対応版）
// ================================================================

// push test

function doPost(e) {
  try {
    if (!e || !e.postData || !e.postData.contents) {
      throw new Error("postData が空です");
    }

    const json   = JSON.parse(e.postData.contents);
    const events = json.events || [];

    if (!events.length) {
      return ContentService
        .createTextOutput("OK")
        .setMimeType(ContentService.MimeType.TEXT);
    }

    const event = events[0];

    PropertiesService.getScriptProperties()
      .setProperty("LAST_EVENT_DEBUG", JSON.stringify(event));

    if (event.type === "message") {
      const msg        = event.message;
      const userId     = event.source.userId;
      const replyToken = event.replyToken;

      // ① 即時返信（通知ONのときだけ）
      try {
        let quickText = "メッセージを受信しました。";

        if (msg.type === "text") {
          quickText = "受信: " + msg.text;
        } else if (msg.type === "image") {
          quickText = "画像を受信しました。解析を開始します。";
        }

        LineService.replyText(replyToken, quickText);

      } catch (err) {
        Logger.log("Quick reply error: " + err);
      }

      // ② 本処理
      try {
        handleMessage(event);
      } catch (err) {
        Utils.notifyError(userId, "MainFlow", err);
      }
    }

    return ContentService
      .createTextOutput("OK")
      .setMimeType(ContentService.MimeType.TEXT);

  } catch (err) {
    Logger.log("doPost Error: " + err);
    return ContentService
      .createTextOutput("ERROR")
      .setMimeType(ContentService.MimeType.TEXT);
  }
}

// -----------------------------------------------------
// メッセージ dispatcher
// -----------------------------------------------------
function handleMessage(event) {
  const msg    = event.message;
  const userId = event.source.userId;

  function notifyStep(step, text) {
    DebugService.step(userId, step, text);
  }

  notifyStep(1, "処理開始");

  let goal       = null;
  let inputText  = null;
  let blob       = null;
  let imageUrl   = null;
  let ocrText    = null;
  let resultJson = null;

  // ---------------------- Step2：Goal判定 ----------------------
  try {
    if (msg.type === "text") {
      inputText = msg.text;
      goal      = LlmService.detectGoal(inputText);
    } else if (msg.type === "image") {
      goal = "unknown";
    }
    notifyStep(2, `Goal判定 → ${goal}`);
  } catch (err) {
    DebugService.error(userId, 2, err);
    return;
  }

  // ---------------------- Step3：画像保存 ----------------------
  if (msg.type === "image") {
    try {
      notifyStep(3, "画像取得開始");

      blob = LineService.getImageBlob(msg.id, Config.LINE_ACCESS_TOKEN);
      if (!blob) throw new Error("getImageBlob が null");

      notifyStep(3, "画像取得成功");

      if (goal === "goal1") {
        imageUrl = DriveService.saveIncomingImageCalendar(blob);
      } else {
        imageUrl = DriveService.saveIncomingReceipt(blob);
      }

      notifyStep(3, `Drive保存完了: ${imageUrl}`);

    } catch (err) {
      DebugService.error(userId, 3, err);
      return;
    }
  }

  // ---------------------- Step4：OCR ----------------------
  try {
    notifyStep(4, "OCR開始");

    if (msg.type === "text") {
      ocrText = msg.text;
    } else {
      ocrText = OcrService.runOcr(blob);
    }

    notifyStep(4, `OCR完了（文字数:${ocrText.length}）`);

  } catch (err) {
    DebugService.error(userId, 4, err);
    return;
  }

  // ---------------------- Step5：Gemini解析 ----------------------
  try {
    notifyStep(5, "Gemini解析開始");

    if (goal === "unknown") {
      goal = LlmService.detectGoal(ocrText);
      notifyStep(5, `Goal再判定 → ${goal}`);

      if (goal === "unknown") {
        notifyStep(5, "Goal再判定も不可 → 中断");
        return;
      }
    }

    resultJson = LlmService.extractGoalData(ocrText, goal);

    notifyStep(5, `Gemini解析成功 target=${resultJson.target}`);

  } catch (err) {
    DebugService.error(userId, 5, err);
    return;
  }

  // ---------------------- Step6：カレンダー or 家計簿 ----------------------
  try {
    if (resultJson.target === "calendar") {
      notifyStep(6, "カレンダー登録開始");
      CalendarService.createEvents(resultJson.events, imageUrl);
      notifyStep(6, "📅 カレンダー登録完了");
    }

    if (resultJson.target === "kakeibo") {
      notifyStep(6, "家計簿登録開始");

      resultJson.data.imageUrl = imageUrl || "";
      KakeiboService.appendToSheet(resultJson.data);

      notifyStep(6, "💰 家計簿に登録完了");
    }

  } catch (err) {
    DebugService.error(userId, 6, err);
    return;
  }

  // ---------------------- Step7：DEBUG ----------------------
  try {
    const debugText = "【DEBUG】\n" + JSON.stringify(resultJson, null, 2);
    Logger.log(debugText);

    if (Config.NOTIFY_ENABLED) {
      LineService.pushText(userId, debugText);
    }
  } catch (err) {
    DebugService.error(userId, 7, err);
  }
}
