// ====================================================================
// LineService.gs（通知ON/OFF対応版）
// ====================================================================

const LineService = {

  // ------------------------------------------------------------
  // 共通送信ゲート
  //   - Config.NOTIFY_ENABLED=false のときは送信せずログのみ
  // ------------------------------------------------------------
  send(messages, replyToken, userId) {

    // 通知OFFなら送信せずにログだけ残す
    if (!Config.NOTIFY_ENABLED) {
      Logger.log("[LINE通知OFF] " + JSON.stringify({
        replyToken, userId, messages,
      }));
      return;
    }

    const url = replyToken
      ? "https://api.line.me/v2/bot/message/reply"
      : "https://api.line.me/v2/bot/message/push";

    const payload = replyToken
      ? { replyToken, messages }
      : { to: userId, messages };

    UrlFetchApp.fetch(url, {
      method: "post",
      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer " + Config.LINE_ACCESS_TOKEN
      },
      payload: JSON.stringify(payload),
      muteHttpExceptions: true
    });
  },

  // ------------------------------------------------------------
  // ★ reply（1通テキスト）
  //   第3引数は後方互換用（無視される）
  // ------------------------------------------------------------
  replyText(replyToken, text, _token) {
    this.send([{ type: "text", text }], replyToken, null);
  },

  // ------------------------------------------------------------
  // ★ push（1通テキスト）
  //   第3引数は後方互換用（無視される）
  // ------------------------------------------------------------
  pushText(userId, text, _token) {
    this.send([{ type: "text", text }], null, userId);
  },

  // ------------------------------------------------------------
  // ★ LINEの画像（バイナリ）取得
  // ------------------------------------------------------------
  getImageBlob(messageId, token) {
    const url = `https://api-data.line.me/v2/bot/message/${messageId}/content`;

    const res = UrlFetchApp.fetch(url, {
      method: "get",
      headers: {
        Authorization: "Bearer " + token
      },
      muteHttpExceptions: true
    });

    const status = res.getResponseCode();

    if (status !== 200) {
      const body = res.getContentText();
      throw new Error(`LINE Blob Fetch Failed: status=${status}, body=${body}`);
    }

    return res.getBlob();
  }
};
